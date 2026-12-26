/* Engine defaults, mirrored from qml/engine/engine_defaults/*.json in the VNgine repo.
   Keep in sync when the engine defaults change. */

window.ENGINE_VERSION = { version: "0.5", release: "0-prealpha" };

/* gameFormat in qml/engine/components/Constants.js: the "format" a game.json has to carry. */
window.GAME_FORMAT = 1;

window.ENGINE_DEFAULTS = {
  textbox: {
    style: {
      position: "bottom",
      height: 0.25,
      margin: { left: 0, right: 0, top: 0, bottom: 0 },
      padding: { left: 24, right: 24, top: 24, bottom: 24 },
      background: { color: "#000000", opacity: 0.7 },
      border: { width: 0, color: "#000000", opacity: 1 },
      radius: 0
    }
  },
  choice: {
    style: {
      grid: {
        columns: 1,
        spacing: 16,
        width: 0.8,
        margin: { left: 0, right: 0, top: 0, bottom: 0 },
        padding: { left: 0, right: 0, top: 0, bottom: 0 },
        background: { color: "#000000", opacity: 0 },
        border: { width: 0, color: "#000000", opacity: 1 },
        radius: 0
      },
      option: {
        min_height: 0,
        padding: { left: 24, right: 24, top: 16, bottom: 16 },
        background: { color: "#000000", opacity: 0.7 },
        border: { width: 0, color: "#000000", opacity: 1 },
        radius: 0,
        text: { color: null }
      }
    }
  },
  hud: {
    style: { background: { color: "#000000", opacity: 0.7 } }
  }
};

/* The five audio channels the engine always defines, mirrored from audioChannels in
   qml/engine/components/Constants.js. A manifest's audio_channels block can only override
   label, default and hidden on these; any other channel key is ignored with a warning.
   Same order as the engine, which is also the order of the sliders on the settings page. */
window.AUDIO_CHANNELS = [
  { key: "music",      label: "Music",         defaultVolume: 80,  hidden: false },
  { key: "voice",      label: "Voice",         defaultVolume: 100, hidden: true  },
  { key: "sfx",        label: "Sound effects", defaultVolume: 80,  hidden: false },
  { key: "ambience",   label: "Ambience",      defaultVolume: 80,  hidden: false },
  { key: "text_sfx",   label: "Text sounds",   defaultVolume: 40,  hidden: true  }
];

/* How long a fade takes when a command has no fade_duration, in milliseconds, mirrored from
   defaultAudioFadeDurations in qml/engine/components/Constants.js. musicCrossfade is for the
   play action of audio_music, musicFade for every other action, ambience included. */
window.AUDIO_FADE_DURATIONS = { musicCrossfade: 800, musicFade: 800 };

/* How the engine shows a language code on the settings page, mirrored from languageNames in
   qml/engine/components/Constants.js. A code that is not listed is shown as the code itself. */
window.LANGUAGE_NAMES = {
  cs: "Čeština",
  da: "Dansk",
  de: "Deutsch",
  en: "English",
  es: "Español",
  et: "Eesti",
  fi: "Suomi",
  fr: "Français",
  hu: "Magyar",
  it: "Italiano",
  ja: "日本語",
  ko: "한국어",
  nb: "Norsk bokmål",
  nl: "Nederlands",
  pl: "Polski",
  pt: "Português",
  ru: "Русский",
  sv: "Svenska",
  tr: "Türkçe",
  uk: "Українська",
  zh: "中文"
};

/* Device profiles for the previews, given as the portrait (short × long) resolution.
   Silica's Theme.pixelRatio scales against a 540 px wide reference screen, so the
   generators derive it as shortSide / 540 rather than hard-coding a number.
   The game screen itself is landscape (GameScreen.qml forces Orientation.Landscape). */
window.PIXEL_RATIO_REFERENCE = 540;

window.DEVICE_PROFILES = [
  { id: "xperia10iii", label: "Xperia 10 III — 1080×2520",      width: 1080, height: 2520 },
  { id: "jolla-c2",    label: "Jolla C2 — 720×1600",            width: 720,  height: 1600 },
  { id: "xperia-xa2",  label: "Xperia XA2 — 1080×1920",         width: 1080, height: 1920 },
  { id: "jolla2026",   label: "Jolla Phone (2026) — 1080×1920", width: 1032, height: 2272 },
  { id: "base",        label: "Reference — 540×960",            width: 540,  height: 960 },
  { id: "custom",      label: "Custom…",                        width: 1080, height: 2340, custom: true }
];

/* Approximate Silica Theme constants, in reference pixels (pixelRatio 1.0, a 540 px wide
   screen). The engine never hard-codes these — QML reads Theme.* — so they exist only so a
   preview can put things roughly where Silica would. Correct them against a device if a
   preview ever looks visibly wrong. */
window.SILICA_THEME = {
  fontSizeTiny:        16,
  fontSizeExtraSmall:  18,
  fontSizeSmall:       20,
  fontSizeMedium:      24,
  fontSizeLarge:       32,
  fontSizeExtraLarge:  48,
  paddingSmall:         4,
  paddingMedium:        8,
  paddingLarge:        16,
  horizontalPageMargin: 24,
  itemSizeExtraSmall:  63,
  itemSizeSmall:       80,
  itemSizeMedium:     100,
  itemSizeLarge:      128
};
