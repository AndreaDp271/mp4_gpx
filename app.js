"use strict";

/* ---------------------------------------------------------------------- */
/* i18n — auto-detects the browser language (with a manual override,      */
/* persisted), covers every user-facing string. Only it/en are curated;   */
/* anything else falls back to English rather than guessing.              */
/* ---------------------------------------------------------------------- */

const SUPPORTED_LANGS = ["it", "en"];
const LANG_KEY = "gpxVideoSyncLang";

const I18N = {
  it: {
    meta: {
      pageTitle: "GPX / Video Sync",
      description: "Sincronizza una traccia GPX con un video interamente nel browser: ritaglio, correzione dell'orario o traccia GPS incorporata (CAMM), senza caricare nulla su un server.",
    },
    header: {
      subtitle: "Allinea una traccia GPX (Garmin, Strava, telefono...) a un video: ritagliala sulla sua durata, correggi l'orario nei metadati del video, o incorpora il GPS direttamente nel file MP4 — come fanno GoPro e Insta360. Tutto nel tuo browser: nessun file lascia il tuo computer.",
      themeToggleLabel: "Cambia tema chiaro/scuro",
    },
    step1: {
      title: "Video",
      filePrompt: "Scegli un file .mp4…",
      startLabel: "Inizio video (UTC, ISO 8601)",
      durationLabel: "Durata video (secondi, o mm:ss / hh:mm:ss)",
    },
    step2: {
      title: "Traccia GPX",
      filePrompt: "Scegli un file .gpx…",
    },
    step3: {
      title: "Anteprima",
      hint: "In rosa il tratto coperto dal video, sulla mappa e sul profilo altimetrico. Riproduci il video: se la posizione sulla mappa non coincide con quello che vedi, correggi l'offset.",
      offsetLabel: "Offset di sincronizzazione (secondi)",
      rateLabel: "Velocità video",
      rateNormal: "1× (normale)",
      sphere: "Vista 360°: trascina l'immagine per girarti, rotella per lo zoom",
      sphereCanvas: "Vista 360° del video: trascina o usa le frecce per girarti, + e - per lo zoom",
      sphereFullscreen: "Vista 360° a schermo intero (sì/no)",
    },
    tools: {
      title: "Strumenti video (facoltativi)",
      hint: "Ritaglia i lati dell'inquadratura, accorcia il video o togli l'audio. La zona scurita nell'anteprima qui sopra è quella che verrà eliminata. Il video viene ricodificato sul tuo computer: può volerci parecchio per file lunghi. Usa questi strumenti prima di incorporare il GPS: le tracce dati già presenti nel video (es. telemetria GoPro) vanno perse.",
      spherical: "Questo è un video 360°: gli strumenti qui sotto eliminano i metadati 360 e il risultato verrebbe riprodotto come un normale video piatto. Per tagliarlo usa il software della fotocamera (es. Insta360 Studio) prima dell'esportazione. Ritaglio del GPX, correzione dell'orario e incorporazione del GPS funzionano invece normalmente.",
      left: "Taglia a sinistra", right: "Taglia a destra", top: "Taglia sopra", bottom: "Taglia sotto",
      trimStart: "Inizia da (secondi o mm:ss)", trimEnd: "Finisci a (secondi o mm:ss)",
      useCurrent: "Usa il punto attuale del video",
      mute: "Togli l'audio (es. rumore del vento)",
      btn: "Elabora video", cancel: "Annulla", progress: "Avanzamento",
      download: "Scarica video elaborato", use: "Usa questo video per la sincronizzazione",
      size: (v) => `Dimensioni: ${v.from} → ${v.to} pixel`,
      working: (v) => `Elaborazione in corso… ${v.percent}% (lascia aperta questa scheda)`,
      canceled: "Elaborazione annullata.",
      done: (v) => `Fatto: ${v.width}×${v.height}, ${v.duration} s, ${v.mb} MB.`,
    },
    step4: {
      title: "Sincronizza e scarica",
      crop: {
        title: "Ritaglia il GPX",
        hintHtml: "La scelta più semplice: produce un <code>.gpx</code> più piccolo, tagliato esattamente sulla finestra del video, con un punto interpolato a inizio e fine.",
        btn: "Ritaglia GPX",
        download: "Scarica GPX ritagliato",
      },
      fix: {
        title: "Correggi l'orario del video",
        hint: 'Il GPX resta intero, senza alcun ritaglio. Viene invece corretto il "creation time" nei metadati del container MP4, in modo che l\'inizio del video combaci con l\'inizio + offset impostati sopra.',
        btn: "Correggi orario video",
        download: "Scarica video con orario corretto",
      },
      embed: {
        title: "Incorpora il GPS nel video",
        hint: 'Aggiunge al video una traccia dati "CAMM" (lo standard aperto di Google usato anche da Insta360/Ricoh, riconosciuto nativamente da Mapillary) con i punti GPS della finestra selezionata. Video e audio non vengono ricodificati, e il file GPX resta intero e non modificato.',
        btn: "Incorpora traccia GPS (CAMM)",
        download: "Scarica video con GPS incorporato",
      },
    },
    footer: {
      text: "Video e GPX vengono letti ed elaborati interamente nel browser: nessun file lascia il tuo computer. Solo la mappa richiede una connessione internet, per scaricare le mattonelle (tile) di OpenStreetMap/Esri e la libreria Leaflet.",
    },
    status: {
      readingVideoMeta: "Lettura dei metadati MP4 in corso…",
      mvhdDetected: (v) => `Rilevato dal container MP4: inizio ${v.start}, durata ${v.duration} s.`,
      editListWarning: (v) => `\nAttenzione: trovate edit-list con offset non nullo (${v.offsets} unità) — l'inizio effettivo potrebbe differire leggermente.`,
      mvhdFallbackDuration: (v) => `mvhd non leggibile: durata (${v.duration} s) presa dal player. Inserisci l'inizio manualmente.`,
      mvhdNoDate: (v) => `Durata ${v.duration} s. Il file non contiene la data di ripresa (tipico dei video esportati da un editor): inserisci l'inizio manualmente.`,
      mvhdUnreadable: "Impossibile leggere mvhd. Inserisci inizio e durata manualmente.",
      readingGpx: "Lettura del GPX in corso…",
      gpxLoaded: (v) => `${v.count} trackpoint, dal ${v.first} al ${v.last}.`,
      cropSuccess: (v) => `${v.cropped} punti nel ritaglio (di cui ${v.interpolated} interpolati ai bordi), da ${v.first} a ${v.last} — durata ${v.duration} s.`,
      fixSuccess: (v) => `Creation time del video corretto a ${v.correctedStart} (arrotondato al secondo, come richiesto dal formato MP4). Il file GPX resta intero e non modificato.`,
      buildingCamm: "Costruzione della traccia CAMM in corso…",
      embedSuccess: (v) => `Traccia CAMM aggiunta con ${v.count} punti GPS (da ${v.start} a ${v.end}). Video e audio originali non sono stati ricodificati, e il file GPX resta intero e non modificato.`,
    },
    hint: {
      filenameCandidate: (v) => `Nome file suggerisce (ora locale della camera): <strong>${v.localStr}</strong> — se il fuso non è UTC, converti manualmente e correggi il campo "Inizio video" sopra.`,
    },
    error: {
      generic: (v) => `Errore: ${v.message}`,
      noTrackpoints: "Nessun trackpoint con timestamp trovato nel file.",
      gpxInvalid: (v) => `GPX non valido: ${v.message}`,
      invalidStartDuration: "Inizio video e/o durata non validi: inizio in formato ISO 8601 (es. 2026-09-05T10:30:14.000Z), durata in secondi.",
      noPointsInWindowCrop: "Nessun punto trovato nella finestra indicata: controlla inizio/durata/offset.",
      cropFailed: (v) => `Errore durante il ritaglio: ${v.message}`,
      invalidVideoStart: "Inizio video non valido: usa formato ISO 8601 (es. 2026-09-05T10:30:14.000Z).",
      noMvhdForFix: "Metadati mvhd non disponibili per questo video: impossibile correggere l'orario senza ricodificarlo.",
      dateOutOfRange: "Data fuori dall'intervallo rappresentabile nei metadati MP4 di questo file.",
      noMvhdForEmbed: "Metadati mvhd non disponibili per questo video: impossibile incorporare la traccia GPS.",
      noGpxLoaded: "Carica prima un file GPX.",
      noPointsInWindowEmbed: "Nessun punto GPX trovato nella finestra del video: controlla inizio/durata/offset.",
      moovNotFoundSimple: "Box 'moov' non trovato.",
      moovNotFoundAnalyze: "Box 'moov' non trovato: il file potrebbe non essere un MP4 valido o è ancora in fase di scrittura.",
      fragmentedMp4: "MP4 frammentato (box 'mvex'): l'incorporazione del GPS non è supportata. Passalo prima dagli strumenti video, che lo riscrivono in formato normale.",
      brokenEnd: "Il file non termina con un box MP4 completo (registrazione interrotta?): accodare la traccia GPS lo corromperebbe. Passalo prima dagli strumenti video.",
      invalidTrim: "Taglio non valido: la fine deve essere dopo l'inizio ed entro la durata del video.",
      toolsNothing: "Niente da fare: sposta almeno un cursore, imposta un taglio o togli l'audio.",
      toolsUnsupported: "Questo browser non supporta WebCodecs: usa una versione recente di Chrome o Edge.",
      toolsCodec: "Questo browser non riesce a decodificare o ricodificare il video. Prova con Chrome o Edge aggiornati.",
      toolsAudio: "L'audio di questo video non può essere convertito dal browser. Spunta \"Togli l'audio\" per procedere senza.",
    },
    warn: {
      windowOutsideGpx: (v) =>
        `Attenzione: la finestra video (${v.windowStart} → ${v.windowEnd}) esce dall'intervallo coperto dal GPX ` +
        `(${v.gpxFirst} → ${v.gpxLast}). Procedo comunque, ma il ritaglio potrebbe risultare incompleto.`,
    },
    offsetHint: {
      text: (v) => `Disallineamento video/GPX: ${v.duration}`,
      correctedSuffix: (v) => ` — inizio video corretto: ${v.iso}`,
    },
    map: {
      streetLayer: "Mappa",
      satelliteLayer: "Satellite",
      startTooltip: "Inizio",
      endTooltip: "Fine",
    },
  },

  en: {
    meta: {
      pageTitle: "GPX / Video Sync",
      description: "Sync a GPX track with a video entirely in your browser: crop it, fix the video's timestamp, or embed GPS as a CAMM track — nothing is ever uploaded to a server.",
    },
    header: {
      subtitle: "Align a GPX track (Garmin, Strava, phone...) with a video: crop it to the video's duration, fix the timestamp in the video's own metadata, or embed the GPS straight into the MP4 file — the way GoPro and Insta360 do. All in your browser: no file ever leaves your computer.",
      themeToggleLabel: "Toggle light/dark theme",
    },
    step1: {
      title: "Video",
      filePrompt: "Choose an .mp4 file…",
      startLabel: "Video start (UTC, ISO 8601)",
      durationLabel: "Video duration (seconds, or mm:ss / hh:mm:ss)",
    },
    step2: {
      title: "GPX track",
      filePrompt: "Choose a .gpx file…",
    },
    step3: {
      title: "Preview",
      hint: "The stretch covered by the video is pink, on the map and on the elevation profile. Play the video: if the position on the map doesn't match what you see, adjust the offset.",
      offsetLabel: "Sync offset (seconds)",
      rateLabel: "Playback speed",
      rateNormal: "1× (normal)",
      sphere: "360° view: drag the picture to look around, scroll to zoom",
      sphereCanvas: "360° view of the video: drag or use the arrow keys to look around, + and - to zoom",
      sphereFullscreen: "Toggle full-screen 360° view",
    },
    tools: {
      title: "Video tools (optional)",
      hint: "Crop the sides of the frame, shorten the video, or remove the audio. The darkened area in the preview above is what gets removed. The video is re-encoded on your computer, which can take a while for long files. Use these tools before embedding GPS: data tracks already in the video (e.g. GoPro telemetry) are lost.",
      spherical: "This is a 360° video: the tools below strip its 360 metadata, so the result would play as an ordinary flat video. To trim it, use the camera's own software (e.g. Insta360 Studio) before exporting. Cropping the GPX, fixing the timestamp and embedding GPS all work normally.",
      left: "Crop left", right: "Crop right", top: "Crop top", bottom: "Crop bottom",
      trimStart: "Start at (seconds or mm:ss)", trimEnd: "End at (seconds or mm:ss)",
      useCurrent: "Use the video's current position",
      mute: "Remove audio (e.g. wind noise)",
      btn: "Process video", cancel: "Cancel", progress: "Progress",
      download: "Download processed video", use: "Use this video for syncing",
      size: (v) => `Size: ${v.from} → ${v.to} pixels`,
      working: (v) => `Processing… ${v.percent}% (keep this tab open)`,
      canceled: "Processing canceled.",
      done: (v) => `Done: ${v.width}×${v.height}, ${v.duration} s, ${v.mb} MB.`,
    },
    step4: {
      title: "Sync and download",
      crop: {
        title: "Crop the GPX",
        hintHtml: "The simplest choice: produces a smaller <code>.gpx</code>, cut exactly to the video's window, with an interpolated point at the start and end.",
        btn: "Crop GPX",
        download: "Download cropped GPX",
      },
      fix: {
        title: "Fix the video's timestamp",
        hint: 'The GPX stays whole, no cropping at all. Instead, the "creation time" in the MP4 container\'s metadata gets corrected, so the video\'s start matches the start + offset set above.',
        btn: "Fix video timestamp",
        download: "Download video with fixed timestamp",
      },
      embed: {
        title: "Embed GPS in the video",
        hint: 'Adds a "CAMM" data track to the video (the open standard Google defined, also used by Insta360/Ricoh, read natively by Mapillary) with the GPS points from the selected window. Video and audio are not re-encoded, and the GPX file stays whole and unmodified.',
        btn: "Embed GPS track (CAMM)",
        download: "Download video with embedded GPS",
      },
    },
    footer: {
      text: "Video and GPX are read and processed entirely in your browser: no file ever leaves your computer. Only the map needs an internet connection, to fetch OpenStreetMap/Esri tiles and the Leaflet library.",
    },
    status: {
      readingVideoMeta: "Reading MP4 metadata…",
      mvhdDetected: (v) => `Detected from the MP4 container: start ${v.start}, duration ${v.duration} s.`,
      editListWarning: (v) => `\nWarning: found edit lists with a non-zero offset (${v.offsets} units) — the actual start may differ slightly.`,
      mvhdFallbackDuration: (v) => `mvhd unreadable: duration (${v.duration} s) taken from the player. Enter the start manually.`,
      mvhdNoDate: (v) => `Duration ${v.duration} s. The file has no recording date (typical of videos exported from an editor): enter the start manually.`,
      mvhdUnreadable: "Unable to read mvhd. Enter start and duration manually.",
      readingGpx: "Reading GPX…",
      gpxLoaded: (v) => `${v.count} trackpoints, from ${v.first} to ${v.last}.`,
      cropSuccess: (v) => `${v.cropped} points in the crop (${v.interpolated} of which interpolated at the edges), from ${v.first} to ${v.last} — duration ${v.duration} s.`,
      fixSuccess: (v) => `Video creation time fixed to ${v.correctedStart} (rounded to the nearest second, as the MP4 format requires). The GPX file stays whole and unmodified.`,
      buildingCamm: "Building the CAMM track…",
      embedSuccess: (v) => `CAMM track added with ${v.count} GPS points (from ${v.start} to ${v.end}). The original video and audio were not re-encoded, and the GPX file stays whole and unmodified.`,
    },
    hint: {
      filenameCandidate: (v) => `Filename suggests (camera's local time): <strong>${v.localStr}</strong> — if the timezone isn't UTC, convert it manually and fix the "Video start" field above.`,
    },
    error: {
      generic: (v) => `Error: ${v.message}`,
      noTrackpoints: "No timestamped trackpoint found in the file.",
      gpxInvalid: (v) => `Invalid GPX: ${v.message}`,
      invalidStartDuration: "Invalid video start and/or duration: start must be ISO 8601 (e.g. 2026-09-05T10:30:14.000Z), duration in seconds.",
      noPointsInWindowCrop: "No point found in the given window: check start/duration/offset.",
      cropFailed: (v) => `Error while cropping: ${v.message}`,
      invalidVideoStart: "Invalid video start: use ISO 8601 format (e.g. 2026-09-05T10:30:14.000Z).",
      noMvhdForFix: "mvhd metadata unavailable for this video: can't fix the timestamp without re-encoding it.",
      dateOutOfRange: "Date outside the range representable in this file's MP4 metadata.",
      noMvhdForEmbed: "mvhd metadata unavailable for this video: can't embed the GPS track.",
      noGpxLoaded: "Load a GPX file first.",
      noPointsInWindowEmbed: "No GPX point found in the video's window: check start/duration/offset.",
      moovNotFoundSimple: "'moov' box not found.",
      moovNotFoundAnalyze: "'moov' box not found: the file might not be a valid MP4, or it's still being written.",
      fragmentedMp4: "Fragmented MP4 ('mvex' box): embedding GPS isn't supported. Run it through the video tools first, which rewrite it as a regular MP4.",
      brokenEnd: "The file doesn't end on a complete MP4 box (interrupted recording?): appending the GPS track would corrupt it. Run it through the video tools first.",
      invalidTrim: "Invalid trim: the end must come after the start and within the video's duration.",
      toolsNothing: "Nothing to do: move at least one slider, set a trim, or remove the audio.",
      toolsUnsupported: "This browser doesn't support WebCodecs: use a recent version of Chrome or Edge.",
      toolsCodec: "This browser can't decode or re-encode this video. Try an up-to-date Chrome or Edge.",
      toolsAudio: "The browser can't convert this video's audio. Tick \"Remove audio\" to go ahead without it.",
    },
    warn: {
      windowOutsideGpx: (v) =>
        `Warning: the video window (${v.windowStart} → ${v.windowEnd}) falls outside the range covered by the GPX ` +
        `(${v.gpxFirst} → ${v.gpxLast}). Proceeding anyway, but the crop may come out incomplete.`,
    },
    offsetHint: {
      text: (v) => `Video/GPX misalignment: ${v.duration}`,
      correctedSuffix: (v) => ` — corrected video start: ${v.iso}`,
    },
    map: {
      streetLayer: "Map",
      satelliteLayer: "Satellite",
      startTooltip: "Start",
      endTooltip: "End",
    },
  },
};

function detectBrowserLang() {
  const candidates = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || "en"]);
  for (const l of candidates) {
    const base = String(l).slice(0, 2).toLowerCase();
    if (SUPPORTED_LANGS.includes(base)) return base;
  }
  return "en";
}

function getStoredLang() {
  try { return localStorage.getItem(LANG_KEY); } catch (e) { return null; }
}
function setStoredLang(value) {
  try {
    if (value) localStorage.setItem(LANG_KEY, value);
    else localStorage.removeItem(LANG_KEY);
  } catch (e) { /* private browsing / storage disabled — choice just won't persist */ }
}

let currentLang = (() => {
  const stored = getStoredLang();
  return SUPPORTED_LANGS.includes(stored) ? stored : detectBrowserLang();
})();

/** Resolves a dot-path key (e.g. "step1.title") in the current language, falling back to English. */
function t(key, vars) {
  const path = key.split(".");
  let node = I18N[currentLang];
  for (const seg of path) node = node && node[seg];
  if (node === undefined) {
    node = I18N.en;
    for (const seg of path) node = node && node[seg];
  }
  if (node === undefined) return key;
  return typeof node === "function" ? node(vars || {}) : node;
}

/** Applies every data-i18n(-placeholder|-title|-html) element from the current language, plus <title>/meta. */
function applyStaticTranslations() {
  document.documentElement.lang = currentLang;
  document.title = t("meta.pageTitle");
  const descMeta = document.querySelector('meta[name="description"]');
  if (descMeta) descMeta.setAttribute("content", t("meta.description"));

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    el.textContent = t(el.getAttribute("data-i18n"));
  });
  document.querySelectorAll("[data-i18n-html]").forEach((el) => {
    el.innerHTML = t(el.getAttribute("data-i18n-html"));
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    el.placeholder = t(el.getAttribute("data-i18n-placeholder"));
  });
  document.querySelectorAll("[data-i18n-title]").forEach((el) => {
    const label = t(el.getAttribute("data-i18n-title"));
    el.title = label;
    el.setAttribute("aria-label", label);
  });

  // These two mirror the chosen file's name once one is picked, so the generic sweep above
  // must not clobber them — only show the translated prompt while nothing is loaded yet.
  if (!currentVideoFile) videoFileName.textContent = t("step1.filePrompt");
  if (!gpxDocText) gpxFileName.textContent = t("step2.filePrompt");
}

/* ---------------------------------------------------------------------- */
/* Theme toggle (persisted override on top of the OS light/dark setting)  */
/* ---------------------------------------------------------------------- */

(function initThemeToggle() {
  const THEME_KEY = "gpxVideoSyncTheme";
  const toggle = document.getElementById("themeToggle");
  const iconUse = document.getElementById("themeToggleIconUse");

  function getStored() {
    try { return localStorage.getItem(THEME_KEY); } catch (e) { return null; }
  }
  function setStored(value) {
    try {
      if (value) localStorage.setItem(THEME_KEY, value);
      else localStorage.removeItem(THEME_KEY);
    } catch (e) { /* private browsing / storage disabled — theme just won't persist */ }
  }
  function isDarkNow() {
    const stored = getStored();
    if (stored === "dark") return true;
    if (stored === "light") return false;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  }
  function apply() {
    const stored = getStored();
    if (stored === "dark" || stored === "light") {
      document.documentElement.setAttribute("data-theme", stored);
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
    // Icon shows the mode a click would switch TO, not the current one.
    iconUse.setAttribute("href", isDarkNow() ? "#icon-sun" : "#icon-moon");
  }

  toggle.addEventListener("click", () => {
    setStored(isDarkNow() ? "light" : "dark");
    apply();
  });

  apply();
})();

/* ---------------------------------------------------------------------- */
/* MP4 box parsing (client-side, no upload — reads only small slices)     */
/* ---------------------------------------------------------------------- */

const CONTAINER_TYPES = new Set([
  "moov", "trak", "mdia", "udta", "edts", "minf", "stbl", "meta", "moof", "traf", "mvex",
]);

const MP4_EPOCH_OFFSET_SECONDS = Date.UTC(1904, 0, 1) / 1000;

async function readSlice(file, start, length) {
  const blob = file.slice(start, start + length);
  return blob.arrayBuffer();
}

function readBoxHeader(dv, offset, limit) {
  if (offset + 8 > limit) return null;
  let size = dv.getUint32(offset);
  const type = String.fromCharCode(
    dv.getUint8(offset + 4), dv.getUint8(offset + 5),
    dv.getUint8(offset + 6), dv.getUint8(offset + 7)
  );
  let headerLen = 8;
  if (size === 1) {
    if (offset + 16 > limit) return null;
    const hi = dv.getUint32(offset + 8);
    const lo = dv.getUint32(offset + 12);
    size = hi * 4294967296 + lo;
    headerLen = 16;
  } else if (size === 0) {
    size = limit - offset;
  }
  if (size < headerLen) return null;
  return { type, offset, size, headerLen };
}

/** Reads the top-level box header at `offset`; `openEnded` marks a size-0 box, which runs to the end of the file. */
async function readTopLevelBox(file, offset) {
  const dv = new DataView(await readSlice(file, offset, 16));
  const box = readBoxHeader(dv, 0, dv.byteLength);
  if (!box) return null;
  const openEnded = dv.getUint32(0) === 0;
  return { ...box, offset, openEnded, size: openEnded ? file.size - offset : box.size };
}

/** Scan top-level boxes of the file until `targetType` is found. Only reads box headers. */
async function findTopLevelBox(file, targetType) {
  let offset = 0;
  while (offset < file.size) {
    const box = await readTopLevelBox(file, offset);
    if (!box) break;
    if (box.type === targetType) {
      return { offset: offset + box.headerLen, size: box.size - box.headerLen, boxOffset: offset };
    }
    offset += box.size;
  }
  return null;
}

/** True if new boxes can be appended: the last box is complete and has an explicit size. */
async function canAppendBoxes(file) {
  let offset = 0;
  while (offset < file.size) {
    const box = await readTopLevelBox(file, offset);
    if (!box || box.openEnded) return false;
    offset += box.size;
  }
  return offset === file.size;
}

function parseMvhd(dv, pos, headerLen) {
  let p = pos + headerLen;
  const version = dv.getUint8(p);
  p += 4; // version (1 byte) + flags (3 bytes)
  const creationTimeOffset = p; // relative to the moov buffer — kept so creation_time can be patched in place later
  const creationTimeSize = version === 1 ? 8 : 4;
  let creationTime, timescale, duration;
  if (version === 1) {
    creationTime = Number(dv.getBigUint64(p)); p += 8;
    p += 8; // modification_time
    timescale = dv.getUint32(p); p += 4;
    duration = Number(dv.getBigUint64(p)); p += 8;
  } else {
    creationTime = dv.getUint32(p); p += 4;
    p += 4; // modification_time
    timescale = dv.getUint32(p); p += 4;
    duration = dv.getUint32(p); p += 4;
  }
  // 0 means "not set" (common in editor exports), not a video shot in 1904.
  const creationDate = creationTime ? new Date((MP4_EPOCH_OFFSET_SECONDS + creationTime) * 1000) : null;
  return { creationDate, timescale, duration, durationSeconds: duration / timescale, creationTimeOffset, creationTimeSize };
}

function parseElstFirstOffset(dv, pos, headerLen) {
  let p = pos + headerLen;
  const version = dv.getUint8(p);
  p += 4;
  const count = dv.getUint32(p); p += 4;
  if (count === 0) return 0;
  let mediaTime;
  if (version === 1) {
    p += 8;
    mediaTime = Number(dv.getBigInt64(p));
  } else {
    p += 4;
    mediaTime = dv.getInt32(p);
  }
  return mediaTime;
}

function walkBoxes(dv, start, end, onBox) {
  let offset = start;
  while (offset < end) {
    const box = readBoxHeader(dv, offset, end);
    if (!box) break;
    onBox(box);
    offset += box.size;
  }
}

/** 360° metadata: an `sv3d` box in the sample description (Spherical Video V2) or Google's XMP `uuid` box (V1). */
function isSphericalBox(dv, box) {
  const start = box.offset + box.headerLen;
  const end = box.offset + box.size;
  if (box.type === "uuid") return start + 4 <= end && dv.getUint32(start) === 0xffcc8263;
  if (box.type !== "stsd") return false;
  for (let p = start; p + 4 <= end; p++) if (dv.getUint32(p) === 0x73763364) return true; // "sv3d"
  return false;
}

/** Parses an in-memory `moov` buffer and extracts mvhd, any non-zero edit-list offsets and whether the video is 360°. */
function parseMoovBuffer(buf) {
  const dv = new DataView(buf);
  let mvhd = null;
  const editOffsets = [];
  let spherical = false;

  function walkRecursive(start, end) {
    walkBoxes(dv, start, end, (box) => {
      if (box.type === "mvhd") {
        mvhd = parseMvhd(dv, box.offset, box.headerLen);
      } else if (box.type === "elst") {
        try {
          const off = parseElstFirstOffset(dv, box.offset, box.headerLen);
          if (off !== 0) editOffsets.push(off);
        } catch (e) { /* ignore malformed elst */ }
      } else if (box.offset + box.size <= end && isSphericalBox(dv, box)) {
        spherical = true;
      }
      if (CONTAINER_TYPES.has(box.type)) {
        walkRecursive(box.offset + box.headerLen, box.offset + box.size);
      }
    });
  }

  walkRecursive(0, buf.byteLength);
  return { mvhd, editOffsets, spherical };
}

/** Tries to pull a YYYYMMDDHHMMSS timestamp out of a camera filename (DJI/GoPro style). */
function filenameCandidate(name) {
  const m = name.match(/(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})/);
  if (!m) return null;
  const [, y, mo, d, h, mi, s] = m.map(Number);
  return { year: y, month: mo, day: d, hour: h, minute: mi, second: s };
}

async function analyzeVideo(file) {
  const moovBox = await findTopLevelBox(file, "moov");
  if (!moovBox) {
    throw new Error(t("error.moovNotFoundAnalyze"));
  }
  const moovBuf = await readSlice(file, moovBox.offset, moovBox.size);
  const { mvhd, editOffsets, spherical } = parseMoovBuffer(moovBuf);
  if (mvhd) {
    // Absolute offset in the original file where creation_time lives, for in-place patching.
    mvhd.creationTimeFileOffset = moovBox.offset + mvhd.creationTimeOffset;
  }
  return { mvhd, editOffsets, spherical, filenameCandidate: filenameCandidate(file.name) };
}

/* ---------------------------------------------------------------------- */
/* GPX parsing / cropping                                                 */
/* ---------------------------------------------------------------------- */

const GPX_NS = "http://www.topografix.com/GPX/1/1";

function parseGpxText(text) {
  const doc = new DOMParser().parseFromString(text, "application/xml");
  const errNode = doc.querySelector("parsererror");
  if (errNode) throw new Error(t("error.gpxInvalid", { message: errNode.textContent.slice(0, 200) }));
  return doc;
}

function getChildNS(el, ns, localName) {
  for (const child of el.children) {
    if (child.namespaceURI === ns && child.localName === localName) return child;
  }
  return null;
}

/** Collects numeric leaf fields under <extensions>, keyed by "namespaceURI|localName". */
function getLeafNumericFields(extEl) {
  const map = {};
  if (!extEl) return map;
  const walk = (el) => {
    if (el.children.length === 0) {
      const v = parseFloat(el.textContent);
      if (!Number.isNaN(v)) {
        map[`${el.namespaceURI || ""}|${el.localName}`] = v;
      }
    } else {
      for (const child of el.children) walk(child);
    }
  };
  for (const child of extEl.children) walk(child);
  return map;
}

function parseTrkpt(trkptEl) {
  const lat = parseFloat(trkptEl.getAttribute("lat"));
  const lon = parseFloat(trkptEl.getAttribute("lon"));
  const timeEl = getChildNS(trkptEl, GPX_NS, "time");
  if (!timeEl) return null;
  const time = new Date(timeEl.textContent.trim());
  if (Number.isNaN(time.getTime())) return null;
  const eleEl = getChildNS(trkptEl, GPX_NS, "ele");
  const ele = eleEl ? parseFloat(eleEl.textContent) : null;
  const extEl = getChildNS(trkptEl, GPX_NS, "extensions");
  const ext = getLeafNumericFields(extEl);
  return { el: trkptEl, lat, lon, time, ele, ext };
}

function formatIso(date) {
  return date.toISOString().replace(/(\.\d{3})\d*Z$/, "$1Z");
}

function formatNumber(key, value) {
  const localName = key.split("|")[1];
  if (localName === "hr" || localName === "cad") {
    return String(Math.round(value));
  }
  return String(Math.round(value * 1e6) / 1e6);
}

/** Builds an interpolated <trkpt> at time `t`, cloning the extension structure of the nearer point. */
function interpolatePoint(doc, a, b, t) {
  const totalMs = b.time - a.time;
  const frac = totalMs === 0 ? 0 : (t - a.time) / totalMs;
  const lerp = (x, y) => x + (y - x) * frac;

  const trkpt = doc.createElementNS(GPX_NS, "trkpt");
  trkpt.setAttribute("lat", String(lerp(a.lat, b.lat)));
  trkpt.setAttribute("lon", String(lerp(a.lon, b.lon)));

  if (a.ele !== null && b.ele !== null) {
    const eleEl = doc.createElementNS(GPX_NS, "ele");
    eleEl.textContent = String(Math.round(lerp(a.ele, b.ele) * 100) / 100);
    trkpt.appendChild(eleEl);
  }

  const timeEl = doc.createElementNS(GPX_NS, "time");
  timeEl.textContent = formatIso(t);
  trkpt.appendChild(timeEl);

  const template = Math.abs(t - a.time) <= Math.abs(b.time - t) ? a : b;
  const templateExtEl = getChildNS(template.el, GPX_NS, "extensions");
  if (templateExtEl) {
    const clone = templateExtEl.cloneNode(true);
    const walk = (el) => {
      if (el.children.length === 0) {
        const key = `${el.namespaceURI || ""}|${el.localName}`;
        if (key in a.ext && key in b.ext) {
          el.textContent = formatNumber(key, lerp(a.ext[key], b.ext[key]));
        }
      } else {
        for (const child of el.children) walk(child);
      }
    };
    for (const child of clone.children) walk(child);
    trkpt.appendChild(clone);
  }

  return trkpt;
}

/**
 * Crops every <trkseg> in the document to [startTime, endTime], inserting an
 * interpolated boundary point wherever the window cuts through a segment's
 * own time range. Segments/tracks left empty are removed.
 */
function cropGpxDoc(doc, startTime, endTime) {
  const stats = { originalPoints: 0, croppedPoints: 0, interpolatedPoints: 0 };

  const trksegs = Array.from(doc.getElementsByTagNameNS(GPX_NS, "trkseg"));
  let firstTime = null;
  let lastTime = null;

  for (const trkseg of trksegs) {
    const trkptEls = Array.from(trkseg.getElementsByTagNameNS(GPX_NS, "trkpt"));
    const points = trkptEls.map(parseTrkpt).filter(Boolean);
    points.sort((p, q) => p.time - q.time);
    stats.originalPoints += points.length;

    if (points.length === 0 || points[points.length - 1].time < startTime || points[0].time > endTime) {
      trkseg.remove();
      continue;
    }

    const newPoints = [];

    const findBracket = (t) => {
      for (let i = 0; i < points.length - 1; i++) {
        if (points[i].time <= t && t <= points[i + 1].time) return [points[i], points[i + 1]];
      }
      return null;
    };

    const hasPointAt = (t) => points.some((p) => p.time.getTime() === t.getTime());

    if (startTime > points[0].time && !hasPointAt(startTime)) {
      const bracket = findBracket(startTime);
      if (bracket) {
        newPoints.push({ node: interpolatePoint(doc, bracket[0], bracket[1], startTime), time: startTime });
        stats.interpolatedPoints++;
      }
    }

    for (const p of points) {
      if (p.time >= startTime && p.time <= endTime) {
        newPoints.push({ node: p.el, time: p.time });
      }
    }

    if (endTime < points[points.length - 1].time && !hasPointAt(endTime)) {
      const bracket = findBracket(endTime);
      if (bracket) {
        newPoints.push({ node: interpolatePoint(doc, bracket[0], bracket[1], endTime), time: endTime });
        stats.interpolatedPoints++;
      }
    }

    if (newPoints.length === 0) {
      trkseg.remove();
      continue;
    }

    while (trkseg.firstChild) trkseg.removeChild(trkseg.firstChild);
    for (const np of newPoints) trkseg.appendChild(np.node);

    stats.croppedPoints += newPoints.length;
    const segFirst = newPoints[0].time;
    const segLast = newPoints[newPoints.length - 1].time;
    if (firstTime === null || segFirst < firstTime) firstTime = segFirst;
    if (lastTime === null || segLast > lastTime) lastTime = segLast;
  }

  // Drop now-empty <trk> elements
  for (const trk of Array.from(doc.getElementsByTagNameNS(GPX_NS, "trk"))) {
    if (trk.getElementsByTagNameNS(GPX_NS, "trkpt").length === 0) trk.remove();
  }

  const metaTime = doc.querySelector("metadata > time") ||
    (() => {
      const meta = Array.from(doc.getElementsByTagNameNS(GPX_NS, "metadata"))[0];
      return meta ? getChildNS(meta, GPX_NS, "time") : null;
    })();
  if (metaTime && firstTime) metaTime.textContent = formatIso(firstTime);

  return { stats, firstTime, lastTime };
}

function serializeGpx(doc) {
  const xml = new XMLSerializer().serializeToString(doc);
  // Chrome already emits the declaration when the source had one; a second one makes the file invalid.
  return xml.startsWith("<?xml") ? xml : '<?xml version="1.0" encoding="UTF-8"?>\n' + xml;
}

/* ---------------------------------------------------------------------- */
/* CAMM track embedding (Camera Motion Metadata — same open format Google */
/* defined for Street View, natively read by Mapillary/Insta360/etc.)     */
/* Adds a GPS-only ('MIN_GPS') camm track built from the full GPX, without */
/* re-encoding or moving any existing sample. When 'moov' is the last box   */
/* it is replaced at the file's tail; otherwise (faststart) the old one is */
/* renamed to 'free' in place and the new one is appended, so every        */
/* existing sample offset stays valid in both cases.                       */
/* ---------------------------------------------------------------------- */

function concatBytes(parts) {
  let total = 0;
  for (const p of parts) total += p.byteLength;
  const out = new Uint8Array(total);
  let offset = 0;
  for (const p of parts) {
    out.set(p instanceof Uint8Array ? p : new Uint8Array(p), offset);
    offset += p.byteLength;
  }
  return out;
}

function beU16(n) { const b = new Uint8Array(2); new DataView(b.buffer).setUint16(0, n, false); return b; }
function beU32(n) { const b = new Uint8Array(4); new DataView(b.buffer).setUint32(0, n >>> 0, false); return b; }
function beU64(n) { const b = new Uint8Array(8); new DataView(b.buffer).setBigUint64(0, BigInt(Math.round(n)), false); return b; }
function leU16(n) { const b = new Uint8Array(2); new DataView(b.buffer).setUint16(0, n, true); return b; }
function leF64(n) { const b = new Uint8Array(8); new DataView(b.buffer).setFloat64(0, n, true); return b; }
function fourcc(type) { const b = new Uint8Array(4); for (let i = 0; i < 4; i++) b[i] = type.charCodeAt(i); return b; }

/** Builds a standard 32-bit-size ISO BMFF box; big enough for everything this app writes. */
function mkBox(type, contentParts) {
  const content = concatBytes(contentParts);
  return concatBytes([beU32(8 + content.length), fourcc(type), content]);
}

/** One CAMM sample, type 5 "MIN_GPS": reserved(2) + type(2) + lat/lon/alt as little-endian float64. */
function buildCammMinGpsSample(lat, lon, ele) {
  return concatBytes([new Uint8Array(2), leU16(5), leF64(lat), leF64(lon), leF64(ele == null ? -1 : ele)]);
}

function buildCammStsd() {
  const sampleEntry = mkBox("camm", [new Uint8Array(6), beU16(1)]); // reserved(6) + data_reference_index(1)
  return mkBox("stsd", [beU32(0), beU32(1), sampleEntry]);
}

/** Run-length-compresses consecutive equal deltas, as stts requires. */
function buildCammStts(deltas) {
  const entries = [];
  for (const d of deltas) {
    if (entries.length && entries[entries.length - 1].delta === d) entries[entries.length - 1].count++;
    else entries.push({ count: 1, delta: d });
  }
  const parts = [beU32(0), beU32(entries.length)];
  for (const e of entries) parts.push(beU32(e.count), beU32(e.delta));
  return mkBox("stts", parts);
}

/** All samples are written contiguously as a single chunk. */
function buildCammStsc(sampleCount) {
  return mkBox("stsc", [beU32(0), beU32(1), beU32(1), beU32(sampleCount), beU32(1)]);
}

function buildCammStsz(sampleSize, sampleCount) {
  return mkBox("stsz", [beU32(0), beU32(sampleSize), beU32(sampleCount)]);
}

function buildCammCo64(chunkOffset) {
  return mkBox("co64", [beU32(0), beU32(1), beU64(chunkOffset)]);
}

function buildCammStbl(sampleCount, sampleSize, chunkOffset, deltas) {
  return mkBox("stbl", [
    buildCammStsd(),
    buildCammStts(deltas),
    buildCammStsc(sampleCount),
    buildCammStsz(sampleSize, sampleCount),
    buildCammCo64(chunkOffset),
  ]);
}

function buildCammDinf() {
  const urlBox = mkBox("url ", [beU32(1)]); // version 0, flags=1 ("self-contained": data is in this file)
  return mkBox("dinf", [mkBox("dref", [beU32(0), beU32(1), urlBox])]);
}

function buildCammHdlr() {
  const name = new TextEncoder().encode("CameraMetadataMotionHandler\0");
  return mkBox("hdlr", [beU32(0), beU32(0), fourcc("camm"), new Uint8Array(12), name]);
}

/** Version-1 (64-bit) mdhd; language 21956 is the packed ISO-639-2 code for "und" (undetermined). */
function buildCammMdhd(timescale, duration, creationTime, modificationTime) {
  return mkBox("mdhd", [
    beU32(0x01000000),
    beU64(creationTime), beU64(modificationTime),
    beU32(timescale), beU64(duration),
    beU16(21956), beU16(0),
  ]);
}

/** Version-0 tkhd with an identity matrix and zero width/height, matching a non-visual track. */
function buildCammTkhd(trackId, creationTime, modificationTime) {
  const parts = [
    beU32(0),
    beU32(creationTime), beU32(modificationTime),
    beU32(trackId), beU32(0),
    beU32(0xFFFFFFFF), // duration unknown/indeterminate, as recommended by the spec
    beU32(0), beU32(0),
    beU16(0), beU16(0), beU16(0), beU16(0),
  ];
  for (const v of [0x00010000, 0, 0, 0, 0x00010000, 0, 0, 0, 0x40000000]) parts.push(beU32(v));
  parts.push(beU32(0), beU32(0)); // width, height
  return mkBox("tkhd", parts);
}

/** Edit list that delays the track by `delay`: used when the GPX starts after the video does. */
function buildCammEdts(delay, duration) {
  const rate = beU32(0x00010000);
  return mkBox("edts", [mkBox("elst", [
    beU32(0), beU32(2),
    beU32(delay), beU32(0xFFFFFFFF), rate, // media_time -1: empty edit
    beU32(duration), beU32(0), rate,
  ])]);
}

function buildCammTrak({ trackId, movieTimescale, startDelaySeconds, mediaTimescale, sampleCount, sampleSize, chunkOffset, deltas, creationTime, modificationTime }) {
  const mediaDuration = deltas.reduce((a, b) => a + b, 0);
  const tkhd = buildCammTkhd(trackId, creationTime, modificationTime);
  const mdhd = buildCammMdhd(mediaTimescale, mediaDuration, creationTime, modificationTime);
  const hdlr = buildCammHdlr();
  const minf = mkBox("minf", [buildCammDinf(), buildCammStbl(sampleCount, sampleSize, chunkOffset, deltas)]);
  const toMovie = (seconds) => Math.round(seconds * movieTimescale);
  const edts = startDelaySeconds > 0
    ? [buildCammEdts(toMovie(startDelaySeconds), toMovie(mediaDuration / mediaTimescale))]
    : [];
  return mkBox("trak", [tkhd, ...edts, mkBox("mdia", [mdhd, hdlr, minf])]);
}

/** Scans a moov buffer for the highest existing track_ID, so the new camm track gets an unused one. */
function findMaxTrackId(moovBuf) {
  const dv = new DataView(moovBuf);
  let maxId = 0;
  function walk(start, end) {
    walkBoxes(dv, start, end, (box) => {
      if (box.type === "tkhd") {
        let p = box.offset + box.headerLen;
        const version = dv.getUint8(p);
        p += 4 + (version === 1 ? 16 : 8);
        maxId = Math.max(maxId, dv.getUint32(p));
      }
      if (CONTAINER_TYPES.has(box.type)) walk(box.offset + box.headerLen, box.offset + box.size);
    });
  }
  walk(0, moovBuf.byteLength);
  return maxId;
}

/**
 * Builds {t (seconds from windowStart), lat, lon, ele} samples covering [windowStart, windowEnd],
 * boundary-interpolated exactly like cropGpxDoc — so the embedded track and a cropped-GPX export
 * always agree on what the video's "position at time t" is.
 */
function buildCammSamplesFromGpx(points, windowStart, windowEnd) {
  if (points.length === 0) return [];

  const findBracket = (t) => {
    for (let i = 0; i < points.length - 1; i++) {
      if (points[i].time <= t && t <= points[i + 1].time) return [points[i], points[i + 1]];
    }
    return null;
  };
  const lerp = (a, b, t) => {
    const totalMs = b.time - a.time;
    const frac = totalMs === 0 ? 0 : (t - a.time) / totalMs;
    return {
      time: t,
      lat: a.lat + (b.lat - a.lat) * frac,
      lon: a.lon + (b.lon - a.lon) * frac,
      ele: a.ele != null && b.ele != null ? a.ele + (b.ele - a.ele) * frac : null,
    };
  };

  const raw = [];
  if (windowStart <= points[0].time) {
    raw.push(points[0]);
  } else {
    const bracket = findBracket(windowStart);
    if (bracket) raw.push(lerp(bracket[0], bracket[1], windowStart));
  }
  for (const p of points) {
    if (p.time > windowStart && p.time < windowEnd) raw.push(p);
  }
  if (windowEnd >= points[points.length - 1].time) {
    raw.push(points[points.length - 1]);
  } else {
    const bracket = findBracket(windowEnd);
    if (bracket) raw.push(lerp(bracket[0], bracket[1], windowEnd));
  }

  const startMs = windowStart.getTime();
  const samples = [];
  for (const p of raw) {
    const t = (p.time.getTime() - startMs) / 1000;
    if (samples.length && t <= samples[samples.length - 1].t) continue; // dedupe/monotonic guard
    samples.push({ t, lat: p.lat, lon: p.lon, ele: p.ele });
  }
  return samples;
}

/** Assembles the final MP4 Blob: existing media bytes untouched, then the new camm mdat, then the enlarged moov. */
async function buildCammEmbedBlob(file, moovBox, moovBuf, movieTimescale, maxTrackId, samples) {
  const moovIsLast = moovBox.offset + moovBox.size === file.size;
  if (!moovIsLast && !(await canAppendBoxes(file))) throw new Error(t("error.brokenEnd"));

  const moovDv = new DataView(moovBuf);
  walkBoxes(moovDv, 0, moovBuf.byteLength, (box) => {
    if (box.type === "mvex") throw new Error(t("error.fragmentedMp4"));
    if (box.type === "mvhd") moovDv.setUint32(box.offset + box.size - 4, maxTrackId + 2); // next_track_ID
  });

  const mediaTimescale = Math.max(1000, movieTimescale);
  const deltas = samples.map((s, i) =>
    i + 1 < samples.length ? Math.round((samples[i + 1].t - s.t) * mediaTimescale) : 0
  );
  const sampleBytesList = samples.map((s) => buildCammMinGpsSample(s.lat, s.lon, s.ele));
  const sampleSize = sampleBytesList[0].length; // always 28 bytes (fixed-size MIN_GPS payload)
  const mdatContent = concatBytes(sampleBytesList);

  const camMdatStart = moovIsLast ? moovBox.boxOffset : file.size;
  const camMdatDataStart = camMdatStart + 8;

  const trak = buildCammTrak({
    trackId: maxTrackId + 1,
    movieTimescale,
    startDelaySeconds: samples[0].t,
    mediaTimescale,
    sampleCount: samples.length,
    sampleSize,
    chunkOffset: camMdatDataStart,
    deltas,
    creationTime: 0,
    modificationTime: 0,
  });

  const newMdatBox = mkBox("mdat", [mdatContent]);
  const newMoovBox = mkBox("moov", [moovBuf, trak]);
  const existing = moovIsLast
    ? [file.slice(0, moovBox.boxOffset)]
    : [file.slice(0, moovBox.boxOffset + 4), fourcc("free"), file.slice(moovBox.boxOffset + 8)];

  return new Blob([...existing, newMdatBox, newMoovBox], { type: file.type || "video/mp4" });
}

/* ---------------------------------------------------------------------- */
/* Position lookup (used by the map's live marker while the video plays)  */
/* ---------------------------------------------------------------------- */

/** Index i such that points[i].time <= t <= points[i+1].time, clamped to the array's range. */
function findBracketIndex(points, t) {
  if (t <= points[0].time) return 0;
  if (t >= points[points.length - 1].time) return points.length - 2;
  let lo = 0, hi = points.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (points[mid].time <= t) lo = mid; else hi = mid;
  }
  return lo;
}

/** Linearly interpolated {lat, lon} at time `t`, clamped to the track's own time range. */
function positionAtTime(points, t) {
  if (!points || points.length === 0) return null;
  if (points.length === 1) return { lat: points[0].lat, lon: points[0].lon };
  const i = findBracketIndex(points, t);
  const a = points[i], b = points[i + 1];
  const totalMs = b.time - a.time;
  const frac = totalMs === 0 ? 0 : Math.max(0, Math.min(1, (t - a.time) / totalMs));
  return { lat: a.lat + (b.lat - a.lat) * frac, lon: a.lon + (b.lon - a.lon) * frac };
}

/* ---------------------------------------------------------------------- */
/* Duration parsing (accepts seconds, mm:ss, hh:mm:ss)                    */
/* ---------------------------------------------------------------------- */

function parseDurationSeconds(str) {
  str = str.trim();
  if (!str) return NaN;
  if (!str.includes(":")) return parseFloat(str);
  const parts = str.split(":").map(Number);
  if (parts.some(Number.isNaN)) return NaN;
  let seconds = 0;
  for (const part of parts) seconds = seconds * 60 + part;
  return seconds;
}

/* ---------------------------------------------------------------------- */
/* UI wiring                                                              */
/* ---------------------------------------------------------------------- */

const videoInput = document.getElementById("videoInput");
const videoFileName = document.getElementById("videoFileName");
const videoStatus = document.getElementById("videoStatus");
const videoPreview = document.getElementById("videoPreview");
const startInput = document.getElementById("startInput");
const durationInput = document.getElementById("durationInput");
const offsetInput = document.getElementById("offsetInput");
const filenameCandidateEl = document.getElementById("filenameCandidate");
const offsetHintEl = document.getElementById("offsetHint");
const playbackRateSelect = document.getElementById("playbackRateSelect");
const langSelect = document.getElementById("langSelect");

const gpxInput = document.getElementById("gpxInput");
const gpxFileName = document.getElementById("gpxFileName");
const gpxStatus = document.getElementById("gpxStatus");

const previewSection = document.getElementById("step-preview");

const cropBtn = document.getElementById("cropBtn");
const cropStatus = document.getElementById("cropStatus");
const downloadBtn = document.getElementById("downloadBtn");
const fixVideoBtn = document.getElementById("fixVideoBtn");
const fixVideoStatus = document.getElementById("fixVideoStatus");
const fixVideoDownloadBtn = document.getElementById("fixVideoDownloadBtn");
const embedBtn = document.getElementById("embedBtn");
const embedStatus = document.getElementById("embedStatus");
const embedDownloadBtn = document.getElementById("embedDownloadBtn");
const timelineEl = document.getElementById("timeline");
const profilePath = document.getElementById("profilePath");
const profileWindow = document.getElementById("profileWindow");
const profileCursor = document.getElementById("profileCursor");
const timelineFullStart = document.getElementById("timelineFullStart");
const timelineFullEnd = document.getElementById("timelineFullEnd");

let gpxDocText = null; // raw text, re-parsed fresh on each crop so repeated crops don't compound mutations
let gpxPointsRange = null; // {first: Date, last: Date}
let gpxAllPoints = null; // sorted [{time, lat, lon, ...}] across the whole GPX, used by the map
let currentVideoFile = null;
let currentVideoObjectUrl = null;
let currentVideoMvhd = null; // {creationDate, timescale, duration, durationSeconds, creationTimeFileOffset, creationTimeSize}, or null if unreadable

function setStatus(el, text, kind) {
  el.textContent = text;
  el.className = "status" + (kind ? " " + kind : "");
}

function updateCropButtonState() {
  cropBtn.disabled = !(gpxDocText && startInput.value.trim() && durationInput.value.trim());
}

function updateFixVideoButtonState() {
  fixVideoBtn.disabled = !(
    currentVideoFile &&
    currentVideoMvhd &&
    currentVideoMvhd.creationTimeFileOffset != null &&
    getCorrectedVideoStart()
  );
}

function updateEmbedButtonState() {
  embedBtn.disabled = !(
    currentVideoFile &&
    currentVideoMvhd &&
    currentVideoMvhd.creationTimeFileOffset != null &&
    gpxAllPoints &&
    getWindowFromInputs()
  );
}

/** Points a download link at `blob`, releasing whatever it offered before. */
function offerDownload(link, blob, name) {
  if (link.href) URL.revokeObjectURL(link.href);
  link.href = URL.createObjectURL(blob);
  link.download = name;
  link.hidden = false;
}

/** Results built from previous inputs no longer match what's on screen: withdraw them. */
function clearExports() {
  for (const link of [downloadBtn, fixVideoDownloadBtn, embedDownloadBtn]) link.hidden = true;
  for (const el of [cropStatus, fixVideoStatus, embedStatus]) setStatus(el, "");
}

function refreshAll() {
  updateCropButtonState();
  updateFixVideoButtonState();
  updateEmbedButtonState();
  updateWindowHighlight();
  updateTimelineBar();
  updateOffsetHint();
  syncLiveMarkerFromVideo();
}

/** Copy of an MP4 with `creation_time` overwritten in place (whole seconds, as the format requires); null if out of range. */
function withCreationTime(file, mvhd, date) {
  const { creationTimeFileOffset: offset, creationTimeSize: size } = mvhd;
  const rawValue = date ? Math.round(date.getTime() / 1000 - MP4_EPOCH_OFFSET_SECONDS) : 0;
  if (rawValue < 0 || (size === 4 && rawValue > 0xFFFFFFFF)) return null;
  const patch = size === 8 ? beU64(rawValue) : beU32(rawValue);
  return new Blob([file.slice(0, offset), patch, file.slice(offset + size)], { type: "video/mp4" });
}

/** Formats a signed duration in seconds as e.g. "-2 min 15.0 s" or "1 h 3 min 2.5 s" (units kept language-neutral). */
function formatDurationHuman(totalSeconds) {
  const sign = totalSeconds < 0 ? "-" : "";
  let s = Math.abs(totalSeconds);
  const h = Math.floor(s / 3600); s -= h * 3600;
  const m = Math.floor(s / 60); s -= m * 60;
  const parts = [];
  if (h) parts.push(`${h} h`);
  if (h || m) parts.push(`${m} min`);
  parts.push(`${s.toFixed(1)} s`);
  return sign + parts.join(" ");
}

/** Live readout of the offset field: how big the video/GPX misalignment is, and the resulting corrected video start. */
function updateOffsetHint() {
  const offsetSeconds = parseFloat(offsetInput.value) || 0;
  let text = t("offsetHint.text", { duration: formatDurationHuman(offsetSeconds) });
  const correctedStart = getCorrectedVideoStart();
  if (correctedStart) {
    text += t("offsetHint.correctedSuffix", { iso: formatIso(correctedStart) });
  }
  offsetHintEl.textContent = text;
}

/** Reads start+offset from the form; returns the offset-corrected start Date, or null if incomplete/invalid. */
function getCorrectedVideoStart() {
  const startTime = new Date(startInput.value.trim());
  if (Number.isNaN(startTime.getTime())) return null;
  const offsetSeconds = parseFloat(offsetInput.value) || 0;
  return new Date(startTime.getTime() + offsetSeconds * 1000);
}

/** Reads start/duration/offset from the form; returns {start, end} Dates, or null if incomplete/invalid. */
function getWindowFromInputs() {
  const start = getCorrectedVideoStart();
  if (!start) return null;
  const durationSeconds = parseDurationSeconds(durationInput.value);
  if (Number.isNaN(durationSeconds) || durationSeconds <= 0) return null;
  const end = new Date(start.getTime() + durationSeconds * 1000);
  return { start, end };
}

/** Draws the ride's elevation over time (a flat band when the GPX has no elevation). */
function renderProfile(points) {
  const first = points[0].time;
  const span = (points[points.length - 1].time - first) || 1;
  const withEle = downsample(points.filter((p) => Number.isFinite(p.ele)), 1000);
  const eles = withEle.map((p) => p.ele);
  const min = Math.min(...eles), range = Math.max(...eles) - min;
  if (withEle.length < 2 || range === 0) {
    profilePath.setAttribute("d", "M0 60H1000V100H0Z");
    return;
  }
  const x = (p) => (((p.time - first) / span) * 1000).toFixed(1);
  const line = withEle.map((p) => `L${x(p)} ${(85 - ((p.ele - min) / range) * 75).toFixed(1)}`).join("");
  profilePath.setAttribute("d", `M${x(withEle[0])} 100${line}V100Z`);
}

/** Redraws the video's stretch on the profile, live as inputs change. */
function updateTimelineBar() {
  if (!gpxPointsRange) { timelineEl.hidden = true; return; }
  const win = getWindowFromInputs();
  if (!win) { timelineEl.hidden = true; return; }

  const fullSpan = (gpxPointsRange.last - gpxPointsRange.first) || 1; // single-point GPX
  const winStartPct = Math.max(0, Math.min(100, ((win.start - gpxPointsRange.first) / fullSpan) * 100));
  const winEndPct = Math.max(0, Math.min(100, ((win.end - gpxPointsRange.first) / fullSpan) * 100));
  profileWindow.setAttribute("x", winStartPct * 10);
  profileWindow.setAttribute("width", Math.max(5, (winEndPct - winStartPct) * 10));
  timelineFullStart.textContent = formatIso(gpxPointsRange.first);
  timelineFullEnd.textContent = formatIso(gpxPointsRange.last);
  timelineEl.hidden = false;
}

/* ---- Map (Leaflet + OpenStreetMap tiles; degrades quietly if unavailable) ---- */

const mapAvailable = typeof L !== "undefined";
let map = null;
let fullPolyline = null;
let windowPolyline = null;
let startMarker = null;
let endMarker = null;
let liveMarker = null;

function ensureMap() {
  if (!mapAvailable || map) return;
  map = L.map("map");

  const streetLayer = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  }).addTo(map);

  const satelliteLayer = L.tileLayer(
    "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    {
      maxZoom: 19,
      attribution: "Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics, and the GIS user community",
    }
  );

  // Dedicated pane between the base tiles (z 200) and our track/marker overlay (z 400),
  // so place-name labels sit on top of the imagery but under the GPX track and markers.
  map.createPane("satelliteLabelsPane");
  map.getPane("satelliteLabelsPane").style.zIndex = 350;
  map.getPane("satelliteLabelsPane").style.pointerEvents = "none";

  const satelliteLabels = L.tileLayer(
    "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}",
    { maxZoom: 19, pane: "satelliteLabelsPane" }
  );
  const satelliteWithLabels = L.layerGroup([satelliteLayer, satelliteLabels]);

  L.control.layers(
    { [t("map.streetLayer")]: streetLayer, [t("map.satelliteLayer")]: satelliteWithLabels },
    {},
    { position: "topright" }
  ).addTo(map);
}

function downsample(points, maxCount) {
  if (points.length <= maxCount) return points;
  const step = points.length / maxCount;
  const out = [];
  for (let i = 0; i < points.length; i += step) out.push(points[Math.floor(i)]);
  if (out[out.length - 1] !== points[points.length - 1]) out.push(points[points.length - 1]);
  return out;
}

function renderFullTrack(points) {
  previewSection.hidden = false; // shared with the video player, so show it even if the map itself can't load
  if (!mapAvailable) return;
  ensureMap();
  setTimeout(() => map.invalidateSize(), 0); // container was `hidden`, Leaflet needs a visible box to size itself

  const latlngs = downsample(points, 3000).map((p) => [p.lat, p.lon]);
  if (fullPolyline) map.removeLayer(fullPolyline);
  fullPolyline = L.polyline(latlngs, { color: "#9a9aa2", weight: 3, opacity: 0.8 }).addTo(map);
  map.fitBounds(fullPolyline.getBounds(), { padding: [20, 20] });
}

/** Redraws the accent-colored sub-track for the current start/duration/offset window. */
function updateWindowHighlight() {
  if (!mapAvailable || !map || !gpxAllPoints) return;

  if (windowPolyline) { map.removeLayer(windowPolyline); windowPolyline = null; }
  if (startMarker) { map.removeLayer(startMarker); startMarker = null; }
  if (endMarker) { map.removeLayer(endMarker); endMarker = null; }

  const win = getWindowFromInputs();
  if (!win) return;

  const within = gpxAllPoints.filter((p) => p.time >= win.start && p.time <= win.end);
  const startPos = positionAtTime(gpxAllPoints, win.start);
  const endPos = positionAtTime(gpxAllPoints, win.end);

  const latlngs = [];
  if (startPos) latlngs.push([startPos.lat, startPos.lon]);
  for (const p of within) latlngs.push([p.lat, p.lon]);
  if (endPos) latlngs.push([endPos.lat, endPos.lon]);
  if (latlngs.length < 2) return;

  windowPolyline = L.polyline(latlngs, { color: "#d6246e", weight: 5 }).addTo(map);
  if (startPos) {
    startMarker = L.circleMarker([startPos.lat, startPos.lon], {
      radius: 6, color: "#d6246e", fillColor: "#ffffff", fillOpacity: 1,
    }).addTo(map).bindTooltip(t("map.startTooltip"));
  }
  if (endPos) {
    endMarker = L.circleMarker([endPos.lat, endPos.lon], {
      radius: 6, color: "#d6246e", fillColor: "#d6246e", fillOpacity: 1,
    }).addTo(map).bindTooltip(t("map.endTooltip"));
  }
}

function updateLiveMarker(pos) {
  if (!mapAvailable || !map || !pos) return;
  if (!liveMarker) {
    liveMarker = L.marker([pos.lat, pos.lon], {
      icon: L.divIcon({ className: "map-marker", iconSize: [14, 14] }),
    }).addTo(map);
  } else {
    liveMarker.setLatLng([pos.lat, pos.lon]);
  }
}

/** Recomputes the live marker from the video's current playback position (even while paused) — used both by 'timeupdate' and whenever start/duration/offset change, so nudging the offset while paused on a frame moves the marker immediately. */
function syncLiveMarkerFromVideo() {
  if (!gpxAllPoints || videoPreview.hidden) return;
  const win = getWindowFromInputs();
  if (!win) return;
  const t = new Date(win.start.getTime() + videoPreview.currentTime * 1000);
  updateLiveMarker(positionAtTime(gpxAllPoints, t));
  const { first, last } = gpxPointsRange;
  const x = Math.max(0, Math.min(1000, ((t - first) / ((last - first) || 1)) * 1000));
  profileCursor.setAttribute("x1", x);
  profileCursor.setAttribute("x2", x);
}

videoPreview.addEventListener("timeupdate", syncLiveMarkerFromVideo);

playbackRateSelect.addEventListener("change", () => {
  videoPreview.playbackRate = parseFloat(playbackRateSelect.value) || 1;
});

/* ---- Language selector: "auto" tracks the browser language; a manual pick is persisted ---- */

langSelect.value = getStoredLang() || "auto";

langSelect.addEventListener("change", () => {
  const value = langSelect.value;
  setStoredLang(value === "auto" ? null : value);
  currentLang = value === "auto" ? detectBrowserLang() : value;
  applyStaticTranslations();
  updateOffsetHint();
  updateTimelineBar();
  updateCropPreview();
});

applyStaticTranslations();

videoInput.addEventListener("change", () => {
  if (videoInput.files[0]) loadVideo(videoInput.files[0]);
});

/** `knownStart` is the exact start (Date) of a video produced by the tools, whose metadata only hold whole seconds. */
async function loadVideo(file, knownStart) {
  currentVideoFile = file;
  currentVideoMvhd = null;
  videoFileName.textContent = file.name;
  setStatus(videoStatus, t("status.readingVideoMeta"));
  filenameCandidateEl.textContent = "";
  startInput.value = "";
  durationInput.value = "";
  clearExports();
  resetTools();
  sphericalWarning.hidden = true;
  Object.assign(sphereView, { spherical: false, yaw: 0, pitch: 0, fov: 1.4 });
  updateSphereView();

  if (currentVideoObjectUrl) URL.revokeObjectURL(currentVideoObjectUrl);
  currentVideoObjectUrl = URL.createObjectURL(file);
  videoPreview.src = currentVideoObjectUrl;
  videoPreview.playbackRate = parseFloat(playbackRateSelect.value) || 1;
  videoPreview.hidden = false;
  previewSection.hidden = false;
  toolsSection.hidden = false;

  try {
    const { mvhd, editOffsets, spherical, filenameCandidate: c } = await analyzeVideo(file);
    if (currentVideoFile !== file) return; // another video was picked meanwhile
    currentVideoMvhd = mvhd;
    sphericalWarning.hidden = !spherical;
    sphereView.spherical = spherical;
    updateSphereView();
    const start = knownStart || (mvhd && mvhd.creationDate);
    if (start) startInput.value = formatIso(start);

    if (mvhd && mvhd.durationSeconds > 0) {
      const duration = mvhd.durationSeconds.toFixed(3);
      durationInput.value = duration;
      let msg = start
        ? t("status.mvhdDetected", { start: formatIso(start), duration })
        : t("status.mvhdNoDate", { duration });
      if (editOffsets.length) msg += t("status.editListWarning", { offsets: editOffsets.join(", ") });
      setStatus(videoStatus, msg, start ? "ok" : "warn");
    } else {
      setStatus(videoStatus, t("status.mvhdUnreadable"), "warn");
      // Fall back to the browser's own decoder for the duration.
      const fillDuration = () => {
        if (currentVideoFile !== file || durationInput.value.trim() || !Number.isFinite(videoPreview.duration)) return;
        durationInput.value = videoPreview.duration.toFixed(3);
        setStatus(videoStatus, t("status.mvhdFallbackDuration", { duration: durationInput.value }), "warn");
        refreshAll();
      };
      if (videoPreview.readyState >= 1) fillDuration();
      else videoPreview.addEventListener("loadedmetadata", fillDuration, { once: true });
    }

    if (c) {
      const pad = (n) => String(n).padStart(2, "0");
      const localStr = `${c.year}-${pad(c.month)}-${pad(c.day)}T${pad(c.hour)}:${pad(c.minute)}:${pad(c.second)}`;
      filenameCandidateEl.innerHTML = t("hint.filenameCandidate", { localStr });
    }
  } catch (e) {
    if (currentVideoFile !== file) return;
    setStatus(videoStatus, t("error.generic", { message: e.message }), "error");
  }
  refreshAll();
}

gpxInput.addEventListener("change", async () => {
  const file = gpxInput.files[0];
  if (!file) return;
  gpxFileName.textContent = file.name;
  setStatus(gpxStatus, t("status.readingGpx"));
  clearExports();

  try {
    const text = await file.text();
    const doc = parseGpxText(text);
    const points = Array.from(doc.getElementsByTagNameNS(GPX_NS, "trkpt"))
      .map(parseTrkpt)
      .filter(Boolean)
      .sort((a, b) => a.time - b.time);

    if (points.length === 0) throw new Error(t("error.noTrackpoints"));

    gpxDocText = text;
    gpxAllPoints = points;
    gpxPointsRange = { first: points[0].time, last: points[points.length - 1].time };

    setStatus(
      gpxStatus,
      t("status.gpxLoaded", { count: points.length, first: formatIso(gpxPointsRange.first), last: formatIso(gpxPointsRange.last) }),
      "ok"
    );

    renderFullTrack(gpxAllPoints);
    renderProfile(gpxAllPoints);
    updateWindowHighlight();
    updateTimelineBar();
    syncLiveMarkerFromVideo();
  } catch (e) {
    gpxDocText = null;
    gpxAllPoints = null;
    gpxPointsRange = null;
    timelineEl.hidden = true;
    setStatus(gpxStatus, t("error.generic", { message: e.message }), "error");
  }
  updateCropButtonState();
  updateEmbedButtonState();
});

[startInput, durationInput, offsetInput].forEach((el) => el.addEventListener("input", () => {
  clearExports();
  refreshAll();
}));

updateOffsetHint();

cropBtn.addEventListener("click", () => {
  downloadBtn.hidden = true;

  const win = getWindowFromInputs();
  if (!win) {
    setStatus(cropStatus, t("error.invalidStartDuration"), "error");
    return;
  }
  const { start: windowStart, end: windowEnd } = win;

  if (gpxPointsRange && (windowStart < gpxPointsRange.first || windowEnd > gpxPointsRange.last)) {
    setStatus(
      cropStatus,
      t("warn.windowOutsideGpx", {
        windowStart: formatIso(windowStart),
        windowEnd: formatIso(windowEnd),
        gpxFirst: formatIso(gpxPointsRange.first),
        gpxLast: formatIso(gpxPointsRange.last),
      }),
      "warn"
    );
  }

  try {
    const doc = parseGpxText(gpxDocText);
    const { stats, firstTime, lastTime } = cropGpxDoc(doc, windowStart, windowEnd);

    if (stats.croppedPoints === 0) {
      setStatus(cropStatus, t("error.noPointsInWindowCrop"), "error");
      return;
    }

    const xmlText = serializeGpx(doc);
    const blob = new Blob([xmlText], { type: "application/gpx+xml" });
    const baseName = currentVideoFile ? currentVideoFile.name.replace(/\.[^.]+$/, "") : "video";
    offerDownload(downloadBtn, blob, `${baseName}_track.gpx`);

    const actualDuration = (lastTime - firstTime) / 1000;
    setStatus(
      cropStatus,
      t("status.cropSuccess", {
        cropped: stats.croppedPoints,
        interpolated: stats.interpolatedPoints,
        first: formatIso(firstTime),
        last: formatIso(lastTime),
        duration: actualDuration.toFixed(3),
      }),
      "ok"
    );
  } catch (e) {
    setStatus(cropStatus, t("error.cropFailed", { message: e.message }), "error");
  }
});

/**
 * Patches the video's own MP4 `creation_time` (in the mvhd box) to the offset-corrected
 * start time, in place, without re-encoding or touching the GPX. Since the field's byte
 * width doesn't change, every other offset in the file (stco/co64 sample tables included)
 * stays valid.
 */
fixVideoBtn.addEventListener("click", () => {
  fixVideoDownloadBtn.hidden = true;

  const correctedStart = getCorrectedVideoStart();
  if (!correctedStart) {
    setStatus(fixVideoStatus, t("error.invalidVideoStart"), "error");
    return;
  }
  if (!currentVideoFile || !currentVideoMvhd || currentVideoMvhd.creationTimeFileOffset == null) {
    setStatus(fixVideoStatus, t("error.noMvhdForFix"), "error");
    return;
  }

  const patchedBlob = withCreationTime(currentVideoFile, currentVideoMvhd, correctedStart);
  if (!patchedBlob) {
    setStatus(fixVideoStatus, t("error.dateOutOfRange"), "error");
    return;
  }
  offerDownload(fixVideoDownloadBtn, patchedBlob, `${currentVideoFile.name.replace(/\.[^.]+$/, "")}_synced.mp4`);

  setStatus(fixVideoStatus, t("status.fixSuccess", { correctedStart: formatIso(correctedStart) }), "ok");
});

/**
 * Adds a CAMM ('camm') GPS track to the video, built from the full GPX over the current
 * start/duration/offset window, without re-encoding video/audio and without touching the
 * GPX (see buildCammEmbedBlob).
 */
embedBtn.addEventListener("click", async () => {
  embedDownloadBtn.hidden = true;

  const win = getWindowFromInputs();
  if (!win) {
    setStatus(embedStatus, t("error.invalidStartDuration"), "error");
    return;
  }
  if (!currentVideoFile || !currentVideoMvhd || currentVideoMvhd.creationTimeFileOffset == null) {
    setStatus(embedStatus, t("error.noMvhdForEmbed"), "error");
    return;
  }
  if (!gpxAllPoints) {
    setStatus(embedStatus, t("error.noGpxLoaded"), "error");
    return;
  }

  setStatus(embedStatus, t("status.buildingCamm"));

  try {
    const samples = buildCammSamplesFromGpx(gpxAllPoints, win.start, win.end);
    if (samples.length < 2) {
      setStatus(embedStatus, t("error.noPointsInWindowEmbed"), "error");
      return;
    }

    const file = currentVideoFile;
    const moovBox = await findTopLevelBox(file, "moov");
    if (!moovBox) throw new Error(t("error.moovNotFoundSimple"));
    const moovBufOriginal = await readSlice(file, moovBox.offset, moovBox.size);
    const maxTrackId = findMaxTrackId(moovBufOriginal);

    const blob = await buildCammEmbedBlob(file, moovBox, moovBufOriginal, currentVideoMvhd.timescale, maxTrackId, samples);

    offerDownload(embedDownloadBtn, blob, `${file.name.replace(/\.[^.]+$/, "")}_camm.mp4`);

    setStatus(
      embedStatus,
      t("status.embedSuccess", { count: samples.length, start: formatIso(win.start), end: formatIso(win.end) }),
      "ok"
    );
  } catch (e) {
    setStatus(embedStatus, t("error.generic", { message: e.message }), "error");
  }
});

/* ---------------------------------------------------------------------- */
/* 360° preview: the video's frames drawn on a canvas as seen from inside  */
/* the sphere. The player shrinks to its control bar underneath.           */
/* ---------------------------------------------------------------------- */

const sphereCanvas = document.getElementById("sphereCanvas");
const sphereToggle = document.getElementById("sphereToggle");
const sphereView = { spherical: false, yaw: 0, pitch: 0, fov: 1.4 }; // radians; fov is vertical
let sphereGl = null; // {gl, uniform} once first needed; false where WebGL2 is missing

// shortcut: assumes a mono equirectangular frame, handle st3d/proj when stereo or cubemap files turn up
const SPHERE_VERTEX = `#version 300 es
out vec2 pos;
void main() {
  pos = vec2(gl_VertexID == 1 ? 3 : -1, gl_VertexID == 2 ? 3 : -1);
  gl_Position = vec4(pos, 0, 1);
}`;
const SPHERE_FRAGMENT = `#version 300 es
precision highp float;
in vec2 pos;
out vec4 color;
uniform sampler2D frame;
uniform vec4 view; // yaw, pitch, tan(fov / 2), aspect ratio
void main() {
  vec3 ray = normalize(vec3(pos.x * view.z * view.w, pos.y * view.z, 1));
  float c = cos(view.y), s = sin(view.y);
  ray = vec3(ray.x, ray.y * c + ray.z * s, ray.z * c - ray.y * s);
  float lon = atan(ray.x, ray.z) + view.x;
  float lat = asin(clamp(ray.y, -1.0, 1.0));
  color = vec4(texture(frame, vec2(lon / 6.28318531 + 0.5, 0.5 - lat / 3.14159265)).rgb, 1);
}`;

function initSphereGl() {
  const gl = sphereCanvas.getContext("webgl2");
  if (!gl) return false;
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, SPHERE_VERTEX], [gl.FRAGMENT_SHADER, SPHERE_FRAGMENT]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return false;
  gl.useProgram(program);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); // no mipmaps: they'd draw a line at the ±180° seam
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return { gl, uniform: gl.getUniformLocation(program, "view") };
}

/** Draws the current view; `newFrame` also fetches the picture the player is showing. */
function drawSphere(newFrame) {
  if (sphereCanvas.hidden || !sphereGl) return;
  const { gl, uniform } = sphereGl;
  if (newFrame && videoPreview.readyState >= 2) {
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, videoPreview);
  }
  const width = Math.round(sphereCanvas.clientWidth * devicePixelRatio);
  const height = Math.round(sphereCanvas.clientHeight * devicePixelRatio);
  if (sphereCanvas.width !== width || sphereCanvas.height !== height) Object.assign(sphereCanvas, { width, height });
  gl.viewport(0, 0, width, height);
  gl.uniform4f(uniform, sphereView.yaw, sphereView.pitch, Math.tan(sphereView.fov / 2), width / height);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}

/** Shows the 360° view when the video is spherical, this browser can draw it and the user hasn't switched it off. */
function updateSphereView() {
  let available = sphereView.spherical && videoPreview.videoWidth > 0;
  if (available) {
    sphereGl ??= initSphereGl();
    available = !!sphereGl && videoPreview.videoWidth <= sphereGl.gl.getParameter(sphereGl.gl.MAX_TEXTURE_SIZE);
  }
  sphereToggle.parentElement.hidden = !available;
  sphereCanvas.hidden = !(available && sphereToggle.checked);
  // The player's own button would show the flat frame: #sphereFullscreen replaces it.
  if (sphereCanvas.hidden) videoPreview.removeAttribute("controlslist");
  else videoPreview.setAttribute("controlslist", "nofullscreen");
  drawSphere(true);
}

function turnSphere(yaw, pitch, zoom = 1) {
  sphereView.yaw = (sphereView.yaw + yaw) % (2 * Math.PI);
  sphereView.pitch = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, sphereView.pitch + pitch));
  sphereView.fov = Math.max(0.5, Math.min(2.1, sphereView.fov * zoom));
  drawSphere();
}

sphereToggle.addEventListener("change", updateSphereView);

// The whole box goes full screen, so that the canvas and the player's controls stay together.
const sphereFullscreenBtn = document.getElementById("sphereFullscreen");
sphereFullscreenBtn.hidden = !document.fullscreenEnabled; // e.g. iPhone
function toggleSphereFullscreen() {
  const change = document.fullscreenElement ? document.exitFullscreen() : sphereCanvas.parentElement.requestFullscreen();
  change.catch(() => {}); // refused by the browser: the view simply stays as it is
}
sphereFullscreenBtn.addEventListener("click", toggleSphereFullscreen);
sphereCanvas.addEventListener("dblclick", toggleSphereFullscreen);
for (const type of ["loadedmetadata", "loadeddata", "seeked"]) videoPreview.addEventListener(type, updateSphereView);
new ResizeObserver(() => drawSphere()).observe(sphereCanvas);
sphereCanvas.addEventListener("webglcontextlost", (e) => e.preventDefault());
sphereCanvas.addEventListener("webglcontextrestored", () => { sphereGl = null; updateSphereView(); });
if (videoPreview.requestVideoFrameCallback) {
  const onFrame = () => { drawSphere(true); videoPreview.requestVideoFrameCallback(onFrame); };
  videoPreview.requestVideoFrameCallback(onFrame);
} else {
  videoPreview.addEventListener("timeupdate", () => drawSphere(true));
}

sphereCanvas.addEventListener("pointerdown", (e) => sphereCanvas.setPointerCapture(e.pointerId));
sphereCanvas.addEventListener("pointermove", (e) => {
  if (!sphereCanvas.hasPointerCapture(e.pointerId)) return;
  const perPixel = sphereView.fov / sphereCanvas.clientHeight; // the scene follows the pointer
  turnSphere(-e.movementX * perPixel, e.movementY * perPixel);
});
sphereCanvas.addEventListener("wheel", (e) => {
  e.preventDefault();
  turnSphere(0, 0, e.deltaY > 0 ? 1.1 : 1 / 1.1);
}, { passive: false });
sphereCanvas.addEventListener("keydown", (e) => {
  const move = {
    ArrowLeft: [-0.1, 0], ArrowRight: [0.1, 0], ArrowUp: [0, 0.1], ArrowDown: [0, -0.1],
    "+": [0, 0, 1 / 1.1], "-": [0, 0, 1.1],
  }[e.key];
  if (!move) return;
  e.preventDefault();
  turnSphere(...move);
});

/* ---------------------------------------------------------------------- */
/* Video tools: crop / trim / mute, re-encoded locally through WebCodecs   */
/* (vendor/mediabunny does the MP4 demuxing/muxing, loaded on first use)   */
/* ---------------------------------------------------------------------- */

const toolsSection = document.getElementById("step-tools");
const sphericalWarning = document.getElementById("sphericalWarning");
const cropOverlay = document.getElementById("cropOverlay");
const cropSliders = Object.fromEntries(
  ["left", "right", "top", "bottom"].map((side) => [side, document.getElementById(`crop-${side}`)])
);
const cropSizeEl = document.getElementById("cropSize");
const trimStartInput = document.getElementById("trimStart");
const trimEndInput = document.getElementById("trimEnd");
const muteInput = document.getElementById("muteInput");
const toolsBtn = document.getElementById("toolsBtn");
const toolsCancelBtn = document.getElementById("toolsCancelBtn");
const toolsProgress = document.getElementById("toolsProgress");
const toolsStatus = document.getElementById("toolsStatus");
const toolsDownloadBtn = document.getElementById("toolsDownloadBtn");
const toolsUseBtn = document.getElementById("toolsUseBtn");

let toolsRun = null; // {canceled, conversion} of the run in progress
let toolsResult = null; // {file, start} of the last finished run

/** Crop rectangle in video pixels, on even coordinates because encoders require them. */
function getCropRect() {
  const W = videoPreview.videoWidth, H = videoPreview.videoHeight;
  const px = (side, total) => Math.round((total * cropSliders[side].value) / 200) * 2;
  const left = px("left", W), top = px("top", H);
  return { left, top, width: W - left - px("right", W), height: H - top - px("bottom", H) };
}

/** Darkens the discarded area. The SVG letterboxes exactly like the video's `object-fit: contain`. */
function updateCropPreview() {
  const W = videoPreview.videoWidth, H = videoPreview.videoHeight;
  for (const slider of Object.values(cropSliders)) slider.nextElementSibling.textContent = `${slider.value}%`;
  if (!W) { cropOverlay.toggleAttribute("hidden", true); cropSizeEl.textContent = ""; return; }
  const { left, top, width, height } = getCropRect();
  cropOverlay.setAttribute("viewBox", `0 0 ${W} ${H}`);
  cropOverlay.firstElementChild.setAttribute(
    "d", `M0 0H${W}V${H}H0ZM${left} ${top}h${width}v${height}h${-width}Z`
  );
  cropOverlay.toggleAttribute("hidden", width === W && height === H); // SVG has no .hidden property
  cropSizeEl.textContent = t("tools.size", { from: `${W}×${H}`, to: `${width}×${height}` });
}

function clearToolsResult() {
  toolsDownloadBtn.hidden = true;
  toolsUseBtn.hidden = true;
  setStatus(toolsStatus, "");
}

function cancelTools() {
  if (!toolsRun) return;
  toolsRun.canceled = true;
  if (toolsRun.conversion) toolsRun.conversion.cancel();
}

function resetTools() {
  cancelTools();
  for (const slider of Object.values(cropSliders)) slider.value = 0;
  trimStartInput.value = "";
  trimEndInput.value = "";
  muteInput.checked = false;
  clearToolsResult();
}

videoPreview.addEventListener("loadedmetadata", updateCropPreview);
toolsSection.addEventListener("input", () => {
  if (!toolsRun) clearToolsResult();
  updateCropPreview();
});
for (const [buttonId, input] of [["trimStartNow", trimStartInput], ["trimEndNow", trimEndInput]]) {
  document.getElementById(buttonId).addEventListener("click", () => {
    input.value = videoPreview.currentTime.toFixed(3);
    if (!toolsRun) clearToolsResult();
  });
}

let mediabunnyPromise = null;
function loadMediabunny() {
  mediabunnyPromise ??= new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "vendor/mediabunny-1.66.8.min.js";
    script.onload = () => resolve(window.Mediabunny);
    script.onerror = () => { mediabunnyPromise = null; reject(new Error(script.src)); };
    document.head.append(script);
  });
  return mediabunnyPromise;
}

/** Private on-disk folder for results, so multi-GB videos don't have to fit in RAM; null where unavailable (e.g. file://). */
async function getWorkDir() {
  try {
    const root = await navigator.storage.getDirectory();
    return await root.getDirectoryHandle("video-tools", { create: true });
  } catch (e) {
    return null;
  }
}

/** Files are named after their creation time; a day is long enough not to pull one from under another open tab. */
async function removeOldResults() {
  const dir = await getWorkDir();
  if (!dir) return;
  for await (const name of dir.keys()) {
    if (Date.now() - parseInt(name, 10) > 24 * 3600 * 1000) await dir.removeEntry(name).catch(() => {});
  }
}
removeOldResults().catch(() => {});

async function processVideo(run, source, { crop, trim, mute, onProgress }) {
  const MB = await loadMediabunny();
  const input = new MB.Input({ source: new MB.BlobSource(source), formats: MB.ALL_FORMATS });
  const dir = await getWorkDir();
  const name = `${Date.now()}.mp4`;
  let writable = null;
  let finished = false;
  try {
    const track = await input.getPrimaryVideoTrack();
    if (!track) throw new Error(t("error.toolsCodec"));
    const handle = dir && await dir.getFileHandle(name, { create: true });
    writable = handle && await handle.createWritable();
    const target = writable ? new MB.StreamTarget(writable, { chunked: true }) : new MB.BufferTarget();
    const output = new MB.Output({ format: new MB.Mp4OutputFormat({ fastStart: false }), target });

    // Same bits per pixel as the source, so cropping doesn't visibly cost quality.
    const { averageBitrate } = await track.computePacketStats(300);
    const areaRatio = crop ? (crop.width * crop.height) / (videoPreview.videoWidth * videoPreview.videoHeight) : 1;
    const bitrate = Math.max(500000, Math.round(averageBitrate * areaRatio)) || 8000000;
    const reencode = crop || trim.start > 0; // otherwise packets are copied as they are

    const conversion = await MB.Conversion.init({
      input, output, trim,
      tracks: "primary",
      video: reencode ? { bitrate, ...(crop && { crop }) } : {},
      audio: mute ? { discard: true } : {},
      // Without this, copied audio keeps up to half a second from before the cut, hidden behind an edit list.
      ...(trim.start > 0 && { copy: { boundaryPolicy: "shrink" } }),
      showWarnings: false,
    });
    const lost = conversion.discardedTracks.filter((d) => d.reason !== "discarded_by_user").map((d) => d.track.type);
    if (lost.includes("video")) throw new Error(t("error.toolsCodec"));
    if (lost.includes("audio")) throw new Error(t("error.toolsAudio"));
    conversion.onProgress = onProgress;
    run.conversion = conversion;
    if (run.canceled) throw new Error(t("tools.canceled"));
    await conversion.execute();
    finished = true;
    return handle ? await handle.getFile() : new Blob([target.buffer], { type: "video/mp4" });
  } finally {
    input.dispose();
    if (!finished && writable) {
      await writable.abort().catch(() => {});
      await dir.removeEntry(name).catch(() => {});
    }
  }
}

toolsBtn.addEventListener("click", async () => {
  clearToolsResult();
  if (typeof VideoEncoder === "undefined") {
    setStatus(toolsStatus, t("error.toolsUnsupported"), "error");
    return;
  }
  const source = currentVideoFile;
  const total = videoPreview.duration;
  const start = trimStartInput.value.trim() ? parseDurationSeconds(trimStartInput.value) : 0;
  const end = trimEndInput.value.trim() ? parseDurationSeconds(trimEndInput.value) : total;
  // The end may exceed the duration by a rounding error when typed from the field above.
  if (!(start >= 0 && end > start && end <= total + 0.1)) {
    setStatus(toolsStatus, t(total ? "error.invalidTrim" : "error.toolsCodec"), "error");
    return;
  }
  const rect = getCropRect();
  const crop = rect.width < videoPreview.videoWidth || rect.height < videoPreview.videoHeight ? rect : null;
  const mute = muteInput.checked;
  if (!crop && !mute && start === 0 && end >= total) {
    setStatus(toolsStatus, t("error.toolsNothing"), "warn");
    return;
  }

  const videoStart = new Date(startInput.value.trim());
  const newStart = Number.isNaN(videoStart.getTime()) ? null : new Date(videoStart.getTime() + start * 1000);
  const run = (toolsRun = { canceled: false, conversion: null });
  const showProgress = (p) => {
    toolsProgress.value = p;
    setStatus(toolsStatus, t("tools.working", { percent: Math.floor(p * 100) }));
  };
  toolsBtn.disabled = true;
  toolsCancelBtn.hidden = false;
  toolsProgress.hidden = false;
  showProgress(0);

  try {
    const trim = { start, ...(end < total && { end }) };
    const raw = await processVideo(run, source, { crop, trim, mute, onProgress: showProgress });
    const { mvhd } = await analyzeVideo(new File([raw], source.name));
    if (run.canceled) throw new Error(t("tools.canceled"));
    const name = `${source.name.replace(/\.[^.]+$/, "")}_edit.mp4`;
    const file = new File([withCreationTime(raw, mvhd, newStart) || raw], name, { type: "video/mp4" });
    toolsResult = { file, start: newStart };
    offerDownload(toolsDownloadBtn, file, name);
    toolsUseBtn.hidden = false;
    setStatus(toolsStatus, t("tools.done", {
      width: rect.width, height: rect.height,
      duration: mvhd.durationSeconds.toFixed(3), mb: (file.size / 1e6).toFixed(1),
    }), "ok");
  } catch (e) {
    if (run.canceled) setStatus(toolsStatus, source === currentVideoFile ? t("tools.canceled") : "");
    else setStatus(toolsStatus, t("error.generic", { message: e.message }), "error");
  } finally {
    toolsRun = null;
    toolsBtn.disabled = false;
    toolsCancelBtn.hidden = true;
    toolsProgress.hidden = true;
  }
});

toolsCancelBtn.addEventListener("click", cancelTools);
toolsUseBtn.addEventListener("click", () => loadVideo(toolsResult.file, toolsResult.start));
