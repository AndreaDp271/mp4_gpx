// End-to-end check in the installed Chrome, on synthetic videos.
// Run from the repo root:  npm i --no-save playwright-core && node tests/e2e.mjs [output dir]
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { chromium } from "playwright-core";

const MIME = { html: "text/html", js: "text/javascript", css: "text/css", woff2: "font/woff2", svg: "image/svg+xml", png: "image/png", webmanifest: "application/manifest+json" };
const server = createServer(async (req, res) => {
  const path = req.url === "/" ? "/index.html" : req.url;
  try {
    const body = await readFile(new URL(".." + path, import.meta.url));
    res.writeHead(200, { "Content-Type": MIME[path.split(".").pop()] }).end(body);
  } catch { res.writeHead(404).end(); }
}).listen(0);
const outDir = process.argv[2];
if (outDir) await mkdir(outDir, { recursive: true });

const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({ locale: "it-IT", viewport: { width: 1280, height: 1500 } });
const pageErrors = [];
page.on("pageerror", (e) => pageErrors.push(e.message));
await page.goto(`http://localhost:${server.address().port}/`);

// 4 s, 640x360, sides red/blue (20% each) and green centre, plus a tone. mvhd date: 2026-09-05T10:00:00Z.
const makeVideo = (fastStart) => page.evaluate(async (fastStart) => {
  const MB = await loadMediabunny();
  const canvas = new OffscreenCanvas(640, 360);
  const ctx = canvas.getContext("2d");
  const output = new MB.Output({ format: new MB.Mp4OutputFormat({ fastStart }), target: new MB.BufferTarget() });
  const video = new MB.CanvasSource(canvas, { codec: "avc", bitrate: 1e6 });
  const audio = new MB.AudioBufferSource({ codec: "opus", bitrate: 64000 });
  output.addVideoTrack(video, { frameRate: 25 });
  output.addAudioTrack(audio);
  await output.start();
  const tone = new AudioBuffer({ length: 4 * 48000, sampleRate: 48000 });
  tone.getChannelData(0).forEach((_, i, a) => { a[i] = Math.sin(i / 20) / 4; });
  await audio.add(tone);
  for (let i = 0; i < 100; i++) {
    ctx.fillStyle = "#0f0"; ctx.fillRect(0, 0, 640, 360);
    ctx.fillStyle = "#f00"; ctx.fillRect(0, 0, 128, 360);
    ctx.fillStyle = "#00f"; ctx.fillRect(512, 0, 128, 360);
    if (i >= 50) { ctx.fillStyle = "#fff"; ctx.fillRect(0, 300, 640, 60); } // white strip from 2 s on
    await video.add(i / 25, 1 / 25);
  }
  await output.finalize();
  const raw = new Blob([output.target.buffer]);
  const { mvhd } = await analyzeVideo(new File([raw], "x.mp4"));
  const dated = withCreationTime(raw, mvhd, new Date("2026-09-05T10:00:00Z"));
  return Array.from(new Uint8Array(await dated.arrayBuffer()));
}, fastStart).then(Buffer.from);

// Everything the assertions need to know about a produced file.
const inspect = (selector) => page.evaluate(async (selector) => {
  const MB = await loadMediabunny();
  const blob = await (await fetch(document.querySelector(selector).href)).blob();
  const input = new MB.Input({ source: new MB.BlobSource(blob), formats: MB.ALL_FORMATS });
  const video = await input.getPrimaryVideoTrack();
  const audio = await input.getPrimaryAudioTrack();
  const hash = async (track) => {
    const parts = [];
    for await (const p of new MB.EncodedPacketSink(track).packets()) parts.push(p.data, new Float64Array([p.timestamp]));
    const digest = await crypto.subtle.digest("SHA-256", await new Blob(parts).arrayBuffer());
    return Array.from(new Uint8Array(digest)).join();
  };
  const el = document.createElement("video"); // the browser's own player must accept it too
  el.muted = true;
  el.src = URL.createObjectURL(blob);
  const seek = (s) => new Promise((ok, ko) => { el.onseeked = ok; el.onerror = () => ko(new Error(el.error.message)); el.currentTime = s; });
  await seek(0.4);
  const c = new OffscreenCanvas(el.videoWidth, el.videoHeight).getContext("2d");
  const pixel = (x, y = 100) => { c.drawImage(el, 0, 0); return Array.from(c.getImageData(x, y, 1, 1).data.slice(0, 3)); };
  const at04 = pixel(180, 330);
  await seek(0.6);
  const at06 = pixel(180, 330);
  const { mvhd } = await analyzeVideo(new File([blob], "x.mp4"));
  return {
    width: el.videoWidth, height: el.videoHeight, duration: el.duration,
    at04, at06, left: pixel(4), right: pixel(el.videoWidth - 5),
    created: mvhd.creationDate && mvhd.creationDate.toISOString(),
    hasAudio: !!audio, videoHash: await hash(video), audioHash: audio && await hash(audio),
    bytes: Array.from(new Uint8Array(await blob.arrayBuffer())),
  };
}, selector);
const save = (name, info) => outDir && writeFile(`${outDir}/${name}`, Buffer.from(info.bytes));

const gpx = (from, to) => '<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="t" xmlns="http://www.topografix.com/GPX/1/1"><trk><trkseg>' +
  Array.from({ length: to - from + 1 }, (_, i) => from + i).map((s) =>
    `<trkpt lat="${45 + s / 1e4}" lon="12"><ele>${50 + s}</ele><time>${new Date(Date.UTC(2026, 8, 5, 10, 0, s)).toISOString()}</time></trkpt>`
  ).join("") + "</trkseg></trk></gpx>";
const setVideo = async (buffer) => {
  await page.setInputFiles("#videoInput", { name: "ride.mp4", mimeType: "video/mp4", buffer });
  await page.waitForFunction(() => durationInput.value && videoPreview.readyState >= 1);
};
const setGpx = async (text) => {
  await page.setInputFiles("#gpxInput", { name: "ride.gpx", mimeType: "application/gpx+xml", buffer: Buffer.from(text) });
  await page.waitForSelector("#gpxStatus.ok");
};
const status = (id) => page.textContent(id);
const isGreen = ([r, g, b]) => g > 150 && r < 90 && b < 90;

try {
  const normal = await makeVideo(false);
  const faststart = await makeVideo("in-memory");
  assert(faststart.indexOf("moov") < faststart.indexOf("mdat"), "fixture must really be faststart");

  // --- GPX crop: valid XML, and points exactly on the window's edges are kept
  await setVideo(normal);
  assert.equal(await page.inputValue("#startInput"), "2026-09-05T10:00:00.000Z");
  await setGpx(gpx(0, 10));
  await page.fill("#durationInput", "4");
  await page.click("#cropBtn");
  const cropped = await page.evaluate(async () => (await fetch(downloadBtn.href)).text());
  assert.equal(cropped.match(/<\?xml/g).length, 1, "one XML declaration");
  assert.equal(cropped.match(/<trkpt/g).length, 5);

  // --- editing an input withdraws the stale result
  await page.fill("#offsetInput", "1");
  assert(await page.isHidden("#downloadBtn"));
  await page.fill("#offsetInput", "0");

  // --- CAMM: both layouts, with the original samples untouched
  for (const [name, fixture] of [["normal", normal], ["faststart", faststart]]) {
    await setVideo(fixture);
    await page.click("#fixVideoBtn");
    const before = await inspect("#fixVideoDownloadBtn");
    await page.click("#embedBtn");
    await page.waitForSelector("#embedStatus.ok");
    const after = await inspect("#embedDownloadBtn");
    assert.equal(after.videoHash, before.videoHash, `${name}: video samples`);
    assert.equal(after.audioHash, before.audioHash, `${name}: audio samples`);
    assert(Buffer.from(after.bytes).includes("camm"));
    await save(`camm-${name}.mp4`, after);
  }
  await setGpx(gpx(2, 10)); // GPX starting 2 s into the video
  await page.click("#embedBtn");
  await page.waitForSelector("#embedStatus.ok");
  const late = await inspect("#embedDownloadBtn");
  assert(Buffer.from(late.bytes).includes("elst"));
  await save("camm-late.mp4", late);

  // --- 360° videos get a warning in the tools: XMP uuid box (V1) and sv3d in stsd (V2)
  assert(await page.isHidden("#sphericalWarning"));
  const box = (type, content) => {
    const head = Buffer.alloc(8);
    head.writeUInt32BE(8 + content.length);
    head.write(type, 4, "latin1");
    return Buffer.concat([head, content]);
  };
  const spherical = Buffer.concat([normal, box("uuid", Buffer.from("ffcc8263f8554a938814587a02521fdd", "hex"))]);
  const moovAt = spherical.lastIndexOf("moov") - 4; // moov is the last box, so it can simply grow
  assert.equal(moovAt + normal.readUInt32BE(moovAt), normal.length);
  spherical.writeUInt32BE(spherical.length - moovAt, moovAt);
  await setVideo(spherical);
  await page.waitForSelector("#sphericalWarning", { state: "visible" });
  // --- and a view to look around in: green ahead, red on the far left, the white strip (from 2 s) below
  await page.waitForSelector("#sphereCanvas", { state: "visible" });
  await page.evaluate(() => new Promise((ok) => { videoPreview.onseeked = ok; videoPreview.currentTime = 3; }));
  const centre = () => page.evaluate(() => {
    drawSphere(true);
    const c = new OffscreenCanvas(sphereCanvas.width, sphereCanvas.height).getContext("2d");
    c.drawImage(sphereCanvas, 0, 0);
    return Array.from(c.getImageData(sphereCanvas.width / 2, sphereCanvas.height / 2, 1, 1).data.slice(0, 3));
  });
  assert(isGreen(await centre()), `ahead: ${await centre()}`);
  await page.focus("#sphereCanvas");
  for (let i = 0; i < 14; i++) await page.keyboard.press("ArrowDown");
  assert((await centre()).every((v) => v > 200), `below: ${await centre()}`);
  for (let i = 0; i < 14; i++) await page.keyboard.press("ArrowUp");
  await page.locator("#sphereCanvas").scrollIntoViewIfNeeded();
  const area = await page.locator("#sphereCanvas").boundingBox();
  const turn = 2.5 / (1.4 / area.height); // pixels for 2.5 rad
  await page.mouse.move(area.x + 20, area.y + 20);
  await page.mouse.down();
  await page.mouse.move(area.x + 20 + turn, area.y + 20, { steps: 5 });
  await page.mouse.up();
  const [r, g] = await centre();
  assert(r > 150 && g < 90, `far left: ${await centre()}`);
  const inline = area.height;
  await page.click("#sphereFullscreen");
  await page.waitForFunction((h) => document.fullscreenElement && sphereCanvas.clientHeight > h * 1.5 &&
    sphereCanvas.clientWidth === innerWidth, inline);
  assert((await centre())[0] > 150, "same view in full screen");
  assert(await page.isVisible("#videoPreview"), "controls stay available");
  await page.click("#sphereFullscreen");
  await page.waitForFunction((h) => !document.fullscreenElement && Math.abs(sphereCanvas.clientHeight - h) < 2, inline);
  await page.uncheck("#sphereToggle");
  assert(await page.isHidden("#sphereFullscreen"));
  assert(await page.isHidden("#sphereCanvas"));
  await page.check("#sphereToggle");
  await setVideo(normal);
  assert(await page.isHidden("#sphereCanvas"));
  assert(await page.isHidden("#sphericalWarning"), "gone with an ordinary video");
  const stsd = box("stsd", Buffer.concat([Buffer.alloc(8), box("hvc1", box("sv3d", Buffer.alloc(0)))]));
  assert(await page.evaluate((b) => parseMoovBuffer(new Uint8Array(b).buffer).spherical, [...stsd]));

  // --- video tools: crop the sides, trim, mute
  await setVideo(normal);
  await page.fill("#crop-left", "22");
  await page.fill("#crop-right", "22");
  await page.fill("#trimStart", "1.5");
  assert(await page.isVisible("#cropOverlay"));
  if (outDir) await page.screenshot({ path: `${outDir}/ui.png`, fullPage: true });
  await page.click("#toolsBtn");
  await page.waitForSelector("#toolsStatus.ok, #toolsStatus.error", { timeout: 60000 });
  assert(await page.isVisible("#toolsUseBtn"), await status("#toolsStatus"));
  const edited = await inspect("#toolsDownloadBtn");
  await save("edited.mp4", edited);
  assert.deepEqual([edited.width, edited.height], [360, 360]);
  assert(isGreen(edited.left) && isGreen(edited.right), `sides gone: ${edited.left} / ${edited.right}`);
  assert(Math.abs(edited.duration - 2.5) < 0.1, `duration ${edited.duration}`);
  assert(isGreen(edited.at04) && edited.at06[0] > 200, `the 2 s mark must land at 0.5 s: ${edited.at04} / ${edited.at06}`);
  assert(edited.hasAudio);
  await page.click("#toolsUseBtn");
  await page.waitForFunction(() => videoFileName.textContent === "ride_edit.mp4" && durationInput.value);
  assert.equal(await page.inputValue("#startInput"), "2026-09-05T10:00:01.500Z", "start follows the trim exactly");
  assert.equal(await page.inputValue("#crop-left"), "0");

  // --- mute alone copies the video as it is
  await page.check("#muteInput");
  await page.click("#toolsBtn");
  await page.waitForSelector("#toolsStatus.ok, #toolsStatus.error", { timeout: 60000 });
  const muted = await inspect("#toolsDownloadBtn");
  assert.equal(muted.hasAudio, false);
  assert.equal(muted.videoHash, edited.videoHash);

  // --- bad trim, and cancel
  await page.fill("#trimStart", "99");
  await page.click("#toolsBtn");
  assert.match(await status("#toolsStatus"), /Taglio non valido/);
  await page.fill("#trimStart", "1");
  await page.evaluate(() => { toolsBtn.click(); toolsCancelBtn.click(); });
  await page.waitForFunction(() => !toolsRun);
  assert.match(await status("#toolsStatus"), /annullata/);

  assert.deepEqual(pageErrors, []);
  console.log("ok");
} finally {
  await browser.close();
  server.close();
}
