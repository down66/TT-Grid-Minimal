const STORAGE_KEY = 'grid_minimal_studio_v1';
const THEME_BACKUP_KEY = 'grid_minimal_tt_theme_backup_v1';
const GRID_THEME_NAME = 'Grid Minimal · TT';
const BOOT_SIG = '/* @grid-minimal-bootstrap-v2 */';
const HOST_ID = 'grid-minimal-studio-host';
const STYLE_ID = 'grid-minimal-studio-vars';
const EXT_ITEM_ID = 'grid-minimal-ext-entry';
const PANEL_ID = 'grid-minimal-extension-panel';

function buildBootstrapCss(mode) {
  const isDay = mode === 'day';
  const bg = isDay ? '#f5f5f7' : '#161618';
  const card = isDay ? '#ffffff' : '#212124';
  const bar = isDay ? '#ffffff' : '#252529';
  const fg = isDay ? '#16161a' : '#e5e5ea';
  const bd = isDay ? 'rgba(20,22,26,.07)' : 'rgba(255,255,255,.07)';
  return `${BOOT_SIG}
html,body,#sheld,#chat{background:${bg}!important;color:${fg}!important}
.mes{background:${card}!important;border-color:${bd}!important;box-shadow:none!important}
#top-bar{background:transparent!important;box-shadow:none!important;border:none!important}
#form_sheld,#send_form{background:transparent!important;border:none!important;box-shadow:none!important}
#nonQRFormItems{background:${bar}!important;border:1px solid ${bd}!important;border-radius:26px!important}
@keyframes gridBootHold{from{opacity:0;pointer-events:none}to{opacity:1}}
html:not([data-grid-mode]) #top-settings-holder{animation:gridBootHold .85s step-end backwards}`;
}

export async function restoreNativeTTTheme() {
  const w = window,
    d = w.document;
  let ctx;
  try {
    ctx = w.SillyTavern?.getContext?.();
  } catch (_) {}
  const pu = ctx?.powerUserSettings;
  let backup = null;
  try {
    backup = JSON.parse(w.localStorage.getItem(THEME_BACKUP_KEY) || 'null');
  } catch (_) {}
  if (!pu) return false;
  if (backup && typeof backup === 'object') {
    const keys = [
      'theme',
      'theme_fallback',
      'custom_css',
      'main_text_color',
      'italics_text_color',
      'underline_text_color',
      'quote_text_color',
      'blur_tint_color',
      'chat_tint_color',
      'user_mes_blur_tint_color',
      'bot_mes_blur_tint_color',
      'shadow_color',
      'border_color',
      'fast_ui_mode',
      'waifuMode',
      'noShadows',
      'movingUI',
    ];
    for (const k of keys) {
      if (Object.prototype.hasOwnProperty.call(backup, k) && backup[k] !== undefined) {
        pu[k] = backup[k];
      }
    }
  } else if (String(pu.custom_css || '').startsWith(BOOT_SIG)) {
    pu.custom_css = '';
  }
  const cs = d.getElementById('custom-style');
  if (cs && typeof pu.custom_css === 'string') cs.textContent = pu.custom_css;
  const cssInput = d.getElementById('customCSS');
  if (cssInput && 'value' in cssInput) cssInput.value = pu.custom_css || '';
  const themeSel = d.getElementById('themes');
  if (themeSel && 'value' in themeSel && pu.theme) themeSel.value = pu.theme;
  try {
    ctx?.saveSettingsDebounced?.();
  } catch (_) {}
  return true;
}

export async function onGridMinimalDisable() {
  try {
    await restoreNativeTTTheme();
  } catch (_) {}
  try {
    window.__gridThemeStudio?.destroy?.();
  } catch (_) {}
}

(() => {
  const w = window;
  const d = w.document;
  try {
    w.__gridThemeStudio?.destroy?.();
  } catch (_) {}

  const DEFAULTS = {
    mode: 'day',
    syncTheme: true,
    header: true,
    archive: true,
    bubble: true,
    lowPower: false,
    reduceMotion: false,
    avatarStyle: 'threads',
    avatarSize: 40,
    inputStyle: 'float',
    wallpaper: 'grid',
    material: 'solid',
    glassOpacity: 78,
    glassBlur: 12,
    entryMode: 'menu',
    fabX: 1,
    fabY: 0.22,
    fabParked: true,
    chatSize: 16,
    chatLh: 1.72,
    chatWeight: 400,
    chatColorMode: 'auto',
    chatColorNight: '#e5e5ea',
    chatColorDay: '#16161a',
    qtPreset: 'pill',
    qtSizeFollow: false,
    qtSize: 15.5,
    qtWeight: 400,
    qtItalic: false,
    qtColorMode: 'auto',
    qtColorNight: '#b8b8c0',
    qtColorDay: '#2c2c34',
    qtBgMode: 'auto',
    qtBgNight: '#2c2c30',
    qtBgDay: '#f1f2f6',
    emStyle: 'italic',
    emSizeFollow: true,
    emSize: 15.5,
    emColorMode: 'auto',
    emColorNight: '#a0a0a8',
    emColorDay: '#6e6e78',
    bqSize: 15,
    bqColorMode: 'auto',
    bqColorNight: '#98989f',
    bqColorDay: '#5c5c66',
  };

  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, Number.isFinite(Number(v)) ? Number(v) : lo));
  const isHex = (s) => /^#[0-9a-fA-F]{6}$/.test(String(s || ''));

  function loadCfg() {
    try {
      const r = JSON.parse(w.localStorage.getItem(STORAGE_KEY) || 'null');
      if (r && typeof r === 'object')
        return {
          ...DEFAULTS,
          ...r,
          mode: ['night', 'day', 'auto'].includes(r.mode) ? r.mode : 'day',
          syncTheme: r.syncTheme !== false,
          avatarStyle: ['threads', 'ins', 'circle', 'square'].includes(r.avatarStyle) ? r.avatarStyle : 'threads',
          avatarSize: clamp(r.avatarSize ?? 40, 34, 48),
          inputStyle: r.inputStyle === 'dock' ? 'dock' : 'float',
          wallpaper: r.wallpaper === 'tt' ? 'tt' : 'grid',
          material: r.material === 'glass' ? 'glass' : 'solid',
          glassOpacity: clamp(r.glassOpacity ?? 78, 40, 96),
          glassBlur: clamp(r.glassBlur ?? 12, 0, 24),
          entryMode: ['float', 'menu'].includes(r.entryMode) ? r.entryMode : 'menu',
          chatSize: clamp(r.chatSize ?? 16, 12, 22),
          chatLh: clamp(r.chatLh ?? 1.72, 1.4, 2.2),
          chatWeight: [400, 450, 500].includes(Number(r.chatWeight)) ? Number(r.chatWeight) : 400,
          qtPreset: ['pill', 'threads', 'pure', 'outline'].includes(r.qtPreset) ? r.qtPreset : 'pill',
          qtSizeFollow: Boolean(r.qtSizeFollow),
          qtSize: clamp(r.qtSize ?? 15.5, 12, 22),
          qtWeight: [400, 500, 600, 700].includes(Number(r.qtWeight)) ? Number(r.qtWeight) : 400,
          qtItalic: Boolean(r.qtItalic),
          emStyle: r.emStyle === 'normal' ? 'normal' : 'italic',
          emSizeFollow: r.emSizeFollow !== false,
          emSize: clamp(r.emSize ?? 15.5, 12, 21),
          bqSize: clamp(r.bqSize ?? 15, 12, 20),
        };
    } catch (_) {}
    return { ...DEFAULTS };
  }

  let cfg = loadCfg(),
    dead = false,
    activeTab = 'ui';
  const saveCfg = () => {
    try {
      w.localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
    } catch (_) {}
  };
  const sysLightMq = w.matchMedia('(prefers-color-scheme: light)');
  const resolveMode = () => (cfg.mode === 'auto' ? (sysLightMq.matches ? 'day' : 'night') : cfg.mode);

  const SMART_PALETTES = {
    night: {
      main_text_color: 'rgba(229, 229, 234, 1)',
      italics_text_color: 'rgba(160, 160, 168, 1)',
      underline_text_color: 'rgba(209, 209, 214, 1)',
      quote_text_color: 'rgba(184, 184, 192, 1)',
      blur_tint_color: 'rgba(28, 28, 30, 1)',
      chat_tint_color: 'rgba(22, 22, 24, 1)',
      user_mes_blur_tint_color: 'rgba(33, 33, 36, 1)',
      bot_mes_blur_tint_color: 'rgba(33, 33, 36, 1)',
      shadow_color: 'rgba(0, 0, 0, 0.28)',
      border_color: 'rgba(50, 50, 54, 1)',
      vars: {
        '--SmartThemeBodyColor': '#e5e5ea',
        '--SmartThemeEmColor': '#a0a0a8',
        '--SmartThemeUnderlineColor': '#d1d1d6',
        '--SmartThemeQuoteColor': '#b8b8c0',
        '--SmartThemeBlurTintColor': '#1c1c1e',
        '--SmartThemeChatTintColor': '#161618',
        '--SmartThemeUserMesBlurTintColor': '#212124',
        '--SmartThemeBotMesBlurTintColor': '#212124',
        '--SmartThemeFastUIBGColor': '#1c1c1e',
        '--SmartThemeShadowColor': 'rgba(0, 0, 0, 0.28)',
        '--SmartThemeBorderColor': '#323236',
      },
    },
    day: {
      main_text_color: 'rgba(22, 22, 26, 1)',
      italics_text_color: 'rgba(110, 110, 120, 1)',
      underline_text_color: 'rgba(44, 44, 52, 1)',
      quote_text_color: 'rgba(44, 44, 52, 1)',
      blur_tint_color: 'rgba(245, 245, 247, 1)',
      chat_tint_color: 'rgba(245, 245, 247, 1)',
      user_mes_blur_tint_color: 'rgba(255, 255, 255, 1)',
      bot_mes_blur_tint_color: 'rgba(255, 255, 255, 1)',
      shadow_color: 'rgba(20, 22, 26, 0.08)',
      border_color: 'rgba(230, 232, 239, 1)',
      vars: {
        '--SmartThemeBodyColor': '#16161a',
        '--SmartThemeEmColor': '#6e6e78',
        '--SmartThemeUnderlineColor': '#2c2c34',
        '--SmartThemeQuoteColor': '#2c2c34',
        '--SmartThemeBlurTintColor': '#f5f5f7',
        '--SmartThemeChatTintColor': '#f5f5f7',
        '--SmartThemeUserMesBlurTintColor': '#ffffff',
        '--SmartThemeBotMesBlurTintColor': '#ffffff',
        '--SmartThemeFastUIBGColor': '#f5f5f7',
        '--SmartThemeShadowColor': 'rgba(20, 22, 26, 0.08)',
        '--SmartThemeBorderColor': '#e6e8ef',
      },
    },
  };

  function buildVarsCss(c, effMode) {
    const isDay = effMode === 'day';
    const pickCol = (mKey, dKey, nKey, dDef, nDef, autoVar) =>
      c[mKey] === 'custom' ? (isDay ? (isHex(c[dKey]) ? c[dKey] : dDef) : isHex(c[nKey]) ? c[nKey] : nDef) : autoVar;
    const chatCol = pickCol(
      'chatColorMode',
      'chatColorDay',
      'chatColorNight',
      '#16161a',
      '#e5e5ea',
      'var(--text-primary)',
    );
    const defQtFg =
      c.qtPreset === 'threads' || c.qtPreset === 'pure' ? (isDay ? '#14161a' : '#f2f2f7') : 'var(--qt-fg)';
    const qtCol = pickCol('qtColorMode', 'qtColorDay', 'qtColorNight', '#2c2c34', '#b8b8c0', defQtFg);
    let qtBg = 'transparent',
      qtBd = 'none',
      qtPad = '0',
      qtMar = '0',
      qtRad = '0',
      qtDeco = 'none';
    if (c.qtPreset === 'pill') {
      qtBg = pickCol('qtBgMode', 'qtBgDay', 'qtBgNight', '#f1f2f6', '#2c2c30', 'var(--qt-bg)');
      qtPad = '2px 6px';
      qtMar = '0 2px';
      qtRad = '6px';
    } else if (c.qtPreset === 'threads') {
      qtDeco = 'underline dashed var(--qt-line)';
    } else if (c.qtPreset === 'outline') {
      qtBd = '1px solid var(--divider-strong)';
      qtPad = '1px 6px';
      qtMar = '0 2px';
      qtRad = '6px';
    }
    const emCol = pickCol('emColorMode', 'emColorDay', 'emColorNight', '#6e6e78', '#a0a0a8', 'var(--em-fg)');
    const bqCol = pickCol('bqColorMode', 'bqColorDay', 'bqColorNight', '#5c5c66', '#98989f', 'var(--text-secondary)');
    return `:root[data-grid-mode]{--avatar-size:${c.avatarSize}px;--chat-font-size:${c.chatSize}px;--chat-line-height:${c.chatLh};--chat-font-weight:${c.chatWeight};--chat-text-color:${chatCol};--quote-talk-font-size:${c.qtSizeFollow ? 'inherit' : c.qtSize + 'px'};--quote-talk-color:${qtCol};--quote-talk-bg:${qtBg};--quote-talk-border:${qtBd};--quote-talk-radius:${qtRad};--quote-talk-padding:${qtPad};--quote-talk-margin:${qtMar};--quote-talk-weight:${c.qtWeight};--quote-talk-style:${c.qtItalic ? 'italic' : 'normal'};--quote-talk-deco:${qtDeco};--em-font-style:${c.emStyle};--em-font-size:${c.emSizeFollow ? 'inherit' : c.emSize + 'px'};--em-text-color:${emCol};--blockquote-font-size:${c.bqSize}px;--blockquote-color:${bqCol}}`;
  }

  function mount() {
    if (dead) return;
    d.getElementById(HOST_ID)?.remove();
    const host = d.createElement('div');
    host.id = HOST_ID;
    const shadow = host.attachShadow({ mode: 'open' });

    shadow.innerHTML = `<style>
:host{
  all:initial;
  position:fixed;
  inset:0;
  width:0;
  height:0;
  z-index:3005;
  text-shadow:none!important;
  font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","PingFang SC","HarmonyOS Sans SC","Microsoft YaHei",sans-serif;
  --ease:cubic-bezier(.2,0,0,1);
  --spring:cubic-bezier(.22,1.06,.36,1);
  --morph:cubic-bezier(.32,.72,0,1);
  --bg:#161618;
  --card:#1f2024;
  --surf:#28292f;
  --surf2:#32333b;
  --ink:#f2f2f7;
  --ink-fg:#14161a;
  --sub:#9a9aa4;
  --muted:#6e6e77;
  --line:rgba(255,255,255,.078);
  --isl-shadow:0 3px 12px -3px rgba(0,0,0,.34),0 1px 2px rgba(0,0,0,.18);
  --cc-shadow:0 10px 28px -6px rgba(0,0,0,.42),0 2px 6px rgba(0,0,0,.2);
  --av-plus-svg:url("data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 12'%3E%3Cpath d='M6 2.6v6.8M2.6 6h6.8' stroke='%2314161A' stroke-width='1.95' stroke-linecap='round'/%3E%3C/svg%3E");
  /* Restrained Tiimo Macaron Pastels (Night) */
  --mac-sky-bg:#1e2938;--mac-sky-bd:rgba(122,184,255,.24);--mac-sky-fg:#b6d8ff;
  --mac-mint-bg:#1c2c25;--mac-mint-bd:rgba(110,212,162,.24);--mac-mint-fg:#b2ebd0;
  --mac-rose-bg:#312024;--mac-rose-bd:rgba(255,138,148,.26);--mac-rose-fg:#ffc2c7;
  --mac-apricot-bg:#2f271c;--mac-apricot-bd:rgba(246,194,118,.25);--mac-apricot-fg:#fae0b8;
  --mac-lav-bg:#262336;--mac-lav-bd:rgba(178,164,255,.24);--mac-lav-fg:#d8d0ff;
  --dot-sky:rgba(126,188,255,.16);
  --dot-mint:rgba(114,216,166,.16);
  --dot-lav:rgba(182,166,255,.17);
  --dot-apricot:rgba(248,196,124,.17);
  --dot-rose:rgba(255,146,158,.16);
  --dot-butter:rgba(246,214,122,.17);
}
:host([light]){
  --bg:#f5f5f7;
  --card:#ffffff;
  --surf:#f1f2f6;
  --surf2:#e5e7ef;
  --ink:#15161a;
  --ink-fg:#ffffff;
  --sub:#5c5e68;
  --muted:#8e909a;
  --line:rgba(20,22,30,.072);
  --isl-shadow:0 3px 12px -3px rgba(20,24,36,.068),0 1px 2px rgba(20,24,36,.032);
  --cc-shadow:0 10px 28px -6px rgba(20,24,36,.11),0 2px 6px rgba(20,24,36,.04);
  --av-plus-svg:url("data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 12'%3E%3Cpath d='M6 2.6v6.8M2.6 6h6.8' stroke='%23FFFFFF' stroke-width='1.95' stroke-linecap='round'/%3E%3C/svg%3E");
  /* Restrained Tiimo Macaron Pastels (Day) */
  --mac-sky-bg:#eaf4ff;--mac-sky-bd:rgba(76,148,238,.2);--mac-sky-fg:#1f4e8c;
  --mac-mint-bg:#e8f7ef;--mac-mint-bd:rgba(58,176,118,.2);--mac-mint-fg:#1b5e3c;
  --mac-rose-bg:#fdecec;--mac-rose-bd:rgba(228,96,108,.22);--mac-rose-fg:#8f2430;
  --mac-apricot-bg:#fef4e4;--mac-apricot-bd:rgba(224,158,64,.22);--mac-apricot-fg:#7c4d12;
  --mac-lav-bg:#f0edff;--mac-lav-bd:rgba(132,110,236,.2);--mac-lav-fg:#43328a;
  --dot-sky:#e3f1ff;
  --dot-mint:#e1f6eb;
  --dot-lav:#ece7ff;
  --dot-apricot:#fdeed9;
  --dot-rose:#fde6ea;
  --dot-butter:#fdf4d7;
}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
[hidden]{display:none!important}
button,input{font:inherit;color:inherit}
button{appearance:none;background:none;border:none;padding:0;cursor:pointer;user-select:none;touch-action:manipulation}

.face{
  position:relative;
  width:28px;
  height:28px;
  flex:none;
  overflow:visible;
  display:grid;
  place-items:center;
}
.face-clip{
  position:relative;
  width:100%;
  height:100%;
  border-radius:50%;
  overflow:hidden;
  background:var(--surf);
  color:var(--sub);
  border:1.25px solid var(--line);
  display:grid;
  place-items:center;
  font-size:11.5px;
  font-weight:650;
}
.face-clip img{
  position:absolute;
  inset:0;
  width:100%;
  height:100%;
  object-fit:cover;
  border-radius:inherit;
}
.face[data-av="threads"]::after{
  content:"";
  position:absolute;
  right:-2px;
  bottom:-2px;
  width:11px;
  height:11px;
  border-radius:50%;
  background:var(--ink) var(--av-plus-svg) center/7px 7px no-repeat;
  border:1.75px solid var(--isl-cur-bg,var(--card));
  box-sizing:content-box;
  pointer-events:none;
  z-index:2;
}
.face[data-av="ins"]{
  padding:1.6px;
  border-radius:50%;
  background:linear-gradient(45deg,#f09433,#e6683c,#dc2743,#cc2366,#bc1888);
}
.face[data-av="ins"] .face-clip{border:1.6px solid var(--isl-cur-bg,var(--card))}
.face[data-av="square"] .face-clip{border-radius:8px}
/* One shell, four sizes. Keep list gestures native and reserve the header for swipes. */
/* =========================================================
   Grid Minimal 3.1 · Multi-Size Airy Dynamic Island
   - Zero background dimming (#dismiss-layer transparent)
   - Image 5 symmetrical dual-avatar resident capsule
   - Image 1 multi-size live morphs + Video 1/2 spring motion
   - Image 2/3/4 generous whitespace & minimal copy
   ========================================================= */
:host([choosing]){z-index:3010}
#dismiss-layer{
  position:fixed;
  inset:0;
  z-index:5;
  background:transparent!important;
  backdrop-filter:none!important;
  -webkit-backdrop-filter:none!important;
  touch-action:none;
}

#island{
  --isl-bg:#1d1e23;
  --isl-cur-bg:var(--isl-bg);
  --isl-well:#27282f;
  --isl-well-hv:#31333c;
  --isl-in:#222329;
  --isl-ink:#f4f4f6;
  --isl-sub:#9d9ea8;
  --isl-muted:#6d6e78;
  --isl-line:rgba(255,255,255,.075);
  --isl-btn:#f4f4f6;
  --isl-btn-fg:#15161a;
  --isl-ok:#22c55e;
  --isl-ok-bg:rgba(34,197,94,.15);
  --isl-ok-fg:#86efac;
  --isl-blue:#60a5fa;
  --isl-blue-bg:rgba(96,165,250,.15);
  --isl-danger:#fb7185;
  --isl-danger-bg:rgba(251,113,133,.14);
  --isl-sh:0 8px 26px -6px rgba(0,0,0,.38),0 2px 6px rgba(0,0,0,.2);
  --isl-open-sh:0 24px 56px -14px rgba(0,0,0,.52),0 4px 14px rgba(0,0,0,.24);

  position:fixed;
  left:50%;
  top:8px;
  transform:translateX(-50%);
  z-index:8;
  pointer-events:auto;
  background:var(--isl-bg);
  color:var(--isl-ink);
  border:1px solid var(--isl-line);
  width:var(--isl-idle-w,min(88vw,356px));
  height:56px;
  border-radius:28px;
  overflow:hidden;
  box-shadow:var(--isl-sh);
  isolation:isolate;
  font:500 14px/1.4 -apple-system,BlinkMacSystemFont,"SF Pro Text","PingFang SC","HarmonyOS Sans SC","Microsoft YaHei",sans-serif;
  -webkit-text-size-adjust:100%;
  text-size-adjust:100%;
  transition:
    width .34s var(--spring),
    height .34s var(--morph),
    border-radius .28s var(--ease),
    background-color .22s var(--ease),
    border-color .22s var(--ease),
    box-shadow .26s var(--ease);
}

:host([light]) #island{
  --isl-bg:#ffffff;
  --isl-cur-bg:#ffffff;
  --isl-well:#f4f4f6;
  --isl-well-hv:#eaeaf0;
  --isl-in:#ffffff;
  --isl-ink:#18181b;
  --isl-sub:#71717a;
  --isl-muted:#a1a1aa;
  --isl-line:rgba(24,24,27,.065);
  --isl-btn:#18181b;
  --isl-btn-fg:#ffffff;
  --isl-ok:#16a34a;
  --isl-ok-bg:#eaf8ef;
  --isl-ok-fg:#15803d;
  --isl-blue:#2563eb;
  --isl-blue-bg:#edf3ff;
  --isl-danger:#e11d48;
  --isl-danger-bg:#fff1f3;
  --isl-sh:0 6px 22px -6px rgba(20,24,36,.09),0 1px 4px rgba(20,24,36,.04);
  --isl-open-sh:0 22px 54px -14px rgba(20,24,36,.15),0 3px 12px rgba(20,24,36,.045);
  color-scheme:light;
}

/* Multi-Size Live States (Image 1) */
#island[data-size="compact"]{--isl-idle-w:min(78vw,298px)}
#island[data-size="wide"]{--isl-idle-w:min(92vw,394px)}
#island[data-state="typing"]{width:min(92vw,396px);height:58px;border-color:rgba(59,130,246,.32)}
#island[data-state="done"]{width:min(82vw,332px);height:54px;border-color:rgba(22,163,74,.32)}
#island[data-state="notice"]{width:min(95vw,422px);height:58px;border-color:var(--signal,rgba(24,24,27,.18))}

/* Expanded Floating Card (Image 4 Generous Proportions + Dynamic Self-Expanding Height) */
#island[data-open]{
  width:min(calc(100vw - 20px),432px);
  height:var(--isl-open-h,436px);
  max-height:min(83dvh,672px);
  border-radius:28px;
  box-shadow:var(--isl-open-sh);
}

#island svg{
  width:18px;
  height:18px;
  stroke:currentColor;
  stroke-width:1.8;
  fill:none;
  stroke-linecap:round;
  stroke-linejoin:round;
  flex-shrink:0;
}

/* Resident Pill (#mini — Exact Image 5 Symmetrical Dual-Avatar Layout) */
#mini,#surface{
  position:absolute;
  inset:0;
  min-width:0;
  transition:opacity .16s var(--ease),visibility .16s,transform .24s var(--spring);
}
#mini{
  display:flex;
  align-items:center;
  justify-content:center;
  padding:0 14px;
  gap:10px;
  height:100%;
  user-select:none;
  touch-action:none;
}
#island[data-open] #mini{
  opacity:0;
  visibility:hidden;
  pointer-events:none;
  transform:translateY(-8px) scale(.97);
}
#surface[aria-hidden="true"]{
  opacity:0;
  visibility:hidden;
  pointer-events:none;
  transform:translateY(8px) scale(.985);
}

#back-chip{
  width:32px;
  height:32px;
  border-radius:50%;
  background:var(--isl-well);
  color:var(--isl-ink);
  display:grid;
  place-items:center;
  flex:none;
}
#mini-core{
  flex:1;
  min-width:0;
  height:100%;
  display:flex;
  align-items:center;
  justify-content:center;
  gap:14px;
}
#mini-char,#mini-user{
  width:36px;
  height:36px;
  border-radius:50%;
  padding:0;
  display:grid;
  place-items:center;
  flex:none;
  transition:transform .15s var(--ease);
}
#mini-char:active,#mini-user:active{transform:scale(.92)}
#mini-char .face,#mini-user .face{width:36px;height:36px}
#mini-char .face-clip,#mini-user .face-clip{font-size:13px;border-width:1.5px}

#slot-stage{
  min-width:0;
  max-width:210px;
  display:flex;
  flex-direction:column;
  align-items:center;
  justify-content:center;
  text-align:center;
  cursor:pointer;
}
#now-title{
  font-size:14.5px;
  font-weight:620;
  color:var(--isl-ink);
  letter-spacing:-.01em;
  max-width:100%;
  overflow:hidden;
  text-overflow:ellipsis;
  white-space:nowrap;
}
#now-detail{
  font-size:12px;
  font-weight:460;
  color:var(--isl-sub);
  margin-top:1.5px;
  max-width:100%;
  overflow:hidden;
  text-overflow:ellipsis;
  white-space:nowrap;
  font-variant-numeric:tabular-nums;
}
#island[data-state="typing"] #now-title{color:var(--isl-blue)}
#island[data-state="done"] #now-title{color:var(--isl-ok)}

#status-mark{
  width:28px;
  height:28px;
  border-radius:50%;
  display:grid;
  place-items:center;
  background:var(--isl-well);
  color:var(--signal,var(--isl-ok));
  flex:none;
}
#typing-wave{
  display:inline-flex;
  align-items:center;
  gap:2.5px;
  height:14px;
  flex:none;
}
#typing-wave i{
  display:block;
  width:2.5px;
  border-radius:99px;
  background:var(--isl-blue);
  animation:islWave .82s ease-in-out infinite alternate;
}
#typing-wave i:nth-child(1){height:6px}
#typing-wave i:nth-child(2){height:12px;animation-delay:.14s}
#typing-wave i:nth-child(3){height:14px;animation-delay:.28s}
#typing-wave i:nth-child(4){height:8px;animation-delay:.2s}
@keyframes islWave{from{transform:scaleY(.4);opacity:.45}to{transform:scaleY(1);opacity:1}}

#stop-pill{
  width:30px;
  height:30px;
  border-radius:50%;
  background:var(--isl-btn);
  color:var(--isl-btn-fg);
  display:grid;
  place-items:center;
  flex:none;
}
#stop-pill span{
  width:8px;
  height:8px;
  border-radius:2px;
  background:currentColor;
  display:block;
}

/* =========================================================
   Expanded Surface (#surface — Airy Minimalist Card)
   ========================================================= */
#surface{
  position:relative;
  inset:auto;
  height:auto;
  width:100%;
  display:flex;
  flex-direction:column;
  padding:18px 20px 14px;
  gap:13px;
}

/* Upper Swipe Zone (#isl-head) */
#isl-head{
  display:flex;
  align-items:center;
  justify-content:space-between;
  min-height:30px;
  flex:none;
  user-select:none;
  touch-action:none;
  cursor:grab;
}
#isl-title-btn{
  display:inline-flex;
  align-items:center;
  gap:5px;
  font-size:18px;
  font-weight:680;
  color:var(--isl-ink);
  letter-spacing:-.02em;
  padding:2px 4px 2px 0;
  border-radius:10px;
}
#isl-title-btn svg{
  width:15px;
  height:15px;
  color:var(--isl-sub);
  transition:transform .18s var(--ease);
}
#isl-title-btn[aria-expanded="true"] svg{transform:rotate(180deg)}

.isl-head-actions{
  display:flex;
  align-items:center;
  gap:6px;
}
.isl-icon-btn{
  width:32px;
  height:32px;
  border-radius:50%;
  color:var(--isl-ink);
  display:grid;
  place-items:center;
  transition:background-color .14s,transform .12s;
}
.isl-icon-btn:hover{background:var(--isl-well)}
.isl-icon-btn:active{transform:scale(.92)}
.isl-icon-btn[aria-pressed="true"]{
  background:var(--isl-btn);
  color:var(--isl-btn-fg);
}

/* Minimal Collapsible Module Strip (Toggled by tapping Title v) */
#isl-mod-strip{
  display:flex;
  align-items:center;
  gap:4px;
  background:var(--isl-well);
  padding:3.5px;
  border-radius:99px;
  overflow-x:auto;
  scrollbar-width:none;
  flex:none;
}
#isl-mod-strip::-webkit-scrollbar{display:none}
#isl-mod-strip button{
  flex:1;
  height:28px;
  padding:0 10px;
  border-radius:99px;
  font-size:12.5px;
  font-weight:580;
  color:var(--isl-sub);
  white-space:nowrap;
  transition:background-color .14s,color .14s;
}
#isl-mod-strip button.active{
  background:var(--isl-in);
  color:var(--isl-ink);
  font-weight:650;
  box-shadow:0 1px 3px rgba(0,0,0,.06);
}

/* Lower Swipe Zone (#isl-stage) */
#isl-stage{
  position:relative;
  display:flex;
  flex-direction:column;
  gap:14px;
  min-height:0;
  touch-action:pan-y;
}
.isl-slide-l{animation:islSlideL .21s var(--spring) both}
.isl-slide-r{animation:islSlideR .21s var(--spring) both}
@keyframes islSlideL{from{opacity:.32;transform:translateX(16px)}to{opacity:1;transform:none}}
@keyframes islSlideR{from{opacity:.32;transform:translateX(-16px)}to{opacity:1;transform:none}}

/* Minimal Bottom Dots (Image 1 & Image 4 — Zero Verbose Text) */
#isl-dots{
  display:flex;
  align-items:center;
  justify-content:center;
  gap:6px;
  padding-top:2px;
  flex:none;
}
#isl-dots button{
  width:6px;
  height:6px;
  border-radius:99px;
  background:var(--isl-muted);
  opacity:.38;
  transition:width .2s var(--spring),opacity .16s,background-color .16s;
}
#isl-dots button.active{
  width:6px;
  background:var(--isl-ink);
  opacity:1;
}

/* Shared Airy Components Inside #isl-stage (Images 2, 3, 4) */
.isl-well{
  background:var(--isl-well);
  border-radius:18px;
  padding:14px 16px;
  display:flex;
  flex-direction:column;
  gap:10px;
}
.isl-well.tight{padding:6px 12px;gap:0}

.isl-scroll{
  overflow-y:auto;
  overflow-x:hidden;
  overscroll-behavior:contain;
  touch-action:pan-y;
  scrollbar-width:thin;
  display:flex;
  flex-direction:column;
}
.isl-scroll::-webkit-scrollbar{width:3px}
.isl-scroll::-webkit-scrollbar-thumb{background:var(--isl-line);border-radius:99px}

.isl-sec-head{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:8px;
}
.isl-sec-head strong{
  font-size:13.5px;
  font-weight:650;
  color:var(--isl-ink);
}
.isl-link-btn{
  display:inline-flex;
  align-items:center;
  gap:3px;
  font-size:12.5px;
  font-weight:540;
  color:var(--isl-sub);
}
.isl-link-btn:hover{color:var(--isl-ink)}
.isl-link-btn svg{width:14px;height:14px}

.isl-pill-btn{
  height:32px;
  padding:0 13px;
  border-radius:99px;
  background:var(--isl-well);
  color:var(--isl-ink);
  font-size:12.5px;
  font-weight:590;
  display:inline-flex;
  align-items:center;
  justify-content:center;
  gap:5px;
  white-space:nowrap;
  transition:background-color .14s,transform .12s;
}
.isl-pill-btn:hover{background:var(--isl-well-hv)}
.isl-pill-btn:active{transform:scale(.96)}
.isl-pill-btn.primary{
  background:var(--isl-btn);
  color:var(--isl-btn-fg);
  font-weight:630;
}
.isl-pill-btn.ok{
  background:var(--isl-ok-bg);
  color:var(--isl-ok-fg);
}
.isl-pill-btn.danger{
  background:var(--isl-danger-bg);
  color:var(--isl-danger);
}

/* Image 3 "Invite Teammates" Composite Pill Input + Dark Action Button */
.isl-combo-bar{
  display:flex;
  align-items:center;
  gap:8px;
}
.isl-input-pill{
  flex:1;
  min-width:0;
  height:38px;
  padding:0 14px;
  border-radius:99px;
  border:1px solid var(--isl-line);
  background:var(--isl-in);
  color:var(--isl-ink);
  font-size:13px;
  outline:none;
}
.isl-input-pill:focus{border-color:var(--isl-sub)}

.isl-textarea{
  width:100%;
  min-height:118px;
  max-height:210px;
  padding:12px 14px;
  border-radius:16px;
  border:1px solid transparent;
  background:var(--isl-well);
  color:var(--isl-ink);
  font:inherit;
  font-size:13px;
  line-height:1.62;
  resize:none;
  outline:none;
}
.isl-textarea:focus{
  background:var(--isl-in);
  border-color:var(--isl-line);
}

/* Clean Rows & Minimal Switch */
.isl-row{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:10px;
  min-height:44px;
}
.isl-row+.isl-row{border-top:1px solid var(--isl-line)}
.isl-row-title{
  flex:1;
  min-width:0;
  font-size:13.5px;
  font-weight:530;
  color:var(--isl-ink);
  overflow:hidden;
  text-overflow:ellipsis;
  white-space:nowrap;
  text-align:left;
}
.isl-row-title.off{color:var(--isl-muted)}
.isl-row-meta{
  font-size:12px;
  color:var(--isl-sub);
  font-variant-numeric:tabular-nums;
  white-space:nowrap;
}

.isl-sw{
  width:38px;
  height:22px;
  border-radius:99px;
  background:rgba(128,128,138,.28);
  padding:2px;
  display:inline-flex;
  align-items:center;
  flex:none;
  transition:background-color .15s;
}
.isl-sw::after{
  content:"";
  width:18px;
  height:18px;
  border-radius:50%;
  background:#fff;
  box-shadow:0 1px 2px rgba(0,0,0,.16);
  transition:transform .17s var(--spring);
}
.isl-sw[aria-checked="true"]{background:var(--isl-btn)}
:host(:not([light])) .isl-sw[aria-checked="true"]{background:var(--isl-blue)}
.isl-sw[aria-checked="true"]::after{transform:translateX(16px)}

/* Native-Synced Invisible Select Wrapper */
.isl-pick{
  position:relative;
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:8px;
  min-height:44px;
  cursor:pointer;
}
.isl-pick+.isl-pick{border-top:1px solid var(--isl-line)}
.isl-pick select{
  position:absolute;
  inset:0;
  width:100%;
  height:100%;
  opacity:0;
  cursor:pointer;
  font-size:15px;
}
.isl-pick-val{
  display:inline-flex;
  align-items:center;
  justify-content:flex-end;
  gap:5px;
  font-size:13.5px;
  font-weight:580;
  color:var(--isl-ink);
  max-width:70%;
  min-width:0;
}
.isl-pick-val>span{
  overflow:hidden;
  text-overflow:ellipsis;
  white-space:nowrap;
}

/* =========================================================
   Image 4 Character Layout Components
   ========================================================= */
.char-hero{
  display:flex;
  align-items:center;
  gap:15px;
}
.char-portrait{
  width:82px;
  height:96px;
  border-radius:18px;
  overflow:hidden;
  background:var(--isl-well);
  flex:none;
  position:relative;
  display:grid;
  place-items:center;
  font-size:22px;
  font-weight:650;
  color:var(--isl-sub);
}
.char-portrait img{
  position:absolute;
  inset:0;
  width:100%;
  height:100%;
  object-fit:cover;
}
.char-summary{
  flex:1;
  min-width:0;
  display:flex;
  flex-direction:column;
  align-items:flex-start;
  gap:6px;
}
.char-name{
  font-size:19px;
  font-weight:700;
  color:var(--isl-ink);
  letter-spacing:-.02em;
  max-width:100%;
  overflow:hidden;
  text-overflow:ellipsis;
  white-space:nowrap;
}
.char-bio{
  font-size:13px;
  line-height:1.52;
  color:var(--isl-sub);
  display:-webkit-box;
  -webkit-line-clamp:2;
  -webkit-box-orient:vertical;
  overflow:hidden;
}
.persona-mini-pill{
  margin-top:2px;
  height:30px;
  padding:0 10px 0 5px;
  border-radius:99px;
  border:1px solid var(--isl-line);
  background:var(--isl-in);
  display:inline-flex;
  align-items:center;
  gap:6px;
  font-size:12px;
  font-weight:560;
  color:var(--isl-ink);
  max-width:100%;
}
.persona-mini-pill .mini-av{
  width:20px;
  height:20px;
  border-radius:50%;
  overflow:hidden;
  background:var(--isl-well);
  display:grid;
  place-items:center;
  font-size:10px;
  flex:none;
  position:relative;
}
.persona-mini-pill .mini-av img{
  position:absolute;
  inset:0;
  width:100%;
  height:100%;
  object-fit:cover;
}
.persona-mini-pill svg{width:13px;height:13px;color:var(--isl-sub)}

.greet-stepper{
  display:inline-flex;
  align-items:center;
  gap:8px;
  font-size:12.5px;
  color:var(--isl-sub);
  font-variant-numeric:tabular-nums;
}
.greet-stepper button{
  width:24px;
  height:24px;
  border-radius:50%;
  display:grid;
  place-items:center;
  color:var(--isl-sub);
}
.greet-stepper button:hover{background:var(--isl-in);color:var(--isl-ink)}
.greet-stepper svg{width:14px;height:14px}

.greet-text{
  font-size:13px;
  line-height:1.66;
  color:var(--isl-ink);
  opacity:.88;
  display:-webkit-box;
  -webkit-line-clamp:4;
  -webkit-box-orient:vertical;
  overflow:hidden;
  white-space:pre-line;
}

.char-grid-3{
  display:grid;
  grid-template-columns:repeat(3,minmax(0,1fr));
  gap:10px;
}
.char-tile{
  display:flex;
  flex-direction:column;
  gap:6px;
  text-align:left;
  min-width:0;
}
.char-tile-box{
  position:relative;
  width:100%;
  aspect-ratio:1/1.04;
  border-radius:16px;
  overflow:hidden;
  background:var(--isl-well);
  display:grid;
  place-items:center;
  font-size:20px;
  font-weight:650;
  color:var(--isl-sub);
}
.char-tile-box img{
  position:absolute;
  inset:0;
  width:100%;
  height:100%;
  object-fit:cover;
}
.char-tile-check{
  position:absolute;
  top:7px;
  right:7px;
  width:22px;
  height:22px;
  border-radius:50%;
  background:#ffffff;
  color:#18181b;
  display:grid;
  place-items:center;
  box-shadow:0 2px 6px rgba(0,0,0,.18);
}
.char-tile-check svg{width:13px;height:13px;stroke-width:2.5}
.char-tile-star{
  position:absolute;
  top:6px;
  left:6px;
  width:22px;
  height:22px;
  border-radius:50%;
  background:rgba(20,20,24,.42);
  color:#fff;
  font-size:11px;
  display:grid;
  place-items:center;
}
.char-tile-star.on{color:#facc15}
.char-tile-name{
  font-size:12.5px;
  font-weight:580;
  color:var(--isl-ink);
  overflow:hidden;
  text-overflow:ellipsis;
  white-space:nowrap;
  padding-left:2px;
}

/* Inline Floating Popover (Anti-Ping-Pong Picker inside Island) */
.isl-popover{
  background:var(--isl-in);
  border:1px solid var(--isl-line);
  border-radius:18px;
  padding:6px;
  box-shadow:0 16px 38px -10px rgba(0,0,0,.16);
  display:flex;
  flex-direction:column;
  gap:2px;
  max-height:196px;
  overflow-y:auto;
}
.isl-pop-item{
  padding:8px 10px;
  border-radius:12px;
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:8px;
  text-align:left;
}
.isl-pop-item:hover{background:var(--isl-well)}
.isl-pop-item.active{background:var(--isl-well)}

/* Image 3 Directory List Rows (Personas / Saved API Profiles / Tools) */
.isl-list-item{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:10px;
  padding:8px 4px;
}
.isl-list-item+.isl-list-item{border-top:1px solid var(--isl-line)}
.isl-li-left{
  display:flex;
  align-items:center;
  gap:10px;
  min-width:0;
  flex:1;
  text-align:left;
}
.isl-li-av{
  width:38px;
  height:38px;
  border-radius:50%;
  overflow:hidden;
  background:var(--isl-well);
  display:grid;
  place-items:center;
  font-size:13px;
  font-weight:650;
  color:var(--isl-sub);
  flex:none;
  position:relative;
}
.isl-li-av img{
  position:absolute;
  inset:0;
  width:100%;
  height:100%;
  object-fit:cover;
}
.isl-li-txt{
  min-width:0;
  display:flex;
  flex-direction:column;
  gap:1.5px;
}
.isl-li-name{
  font-size:13.5px;
  font-weight:620;
  color:var(--isl-ink);
  display:flex;
  align-items:center;
  gap:6px;
}
.isl-li-sub{
  font-size:12px;
  color:var(--isl-sub);
  overflow:hidden;
  text-overflow:ellipsis;
  white-space:nowrap;
}
.isl-tag{
  font-size:11px;
  font-weight:580;
  padding:1.5px 7px;
  border-radius:99px;
  background:var(--isl-well);
  color:var(--isl-sub);
  white-space:nowrap;
}
.isl-tag.ok{background:var(--isl-ok-bg);color:var(--isl-ok-fg)}
.isl-tag.blue{background:var(--isl-blue-bg);color:var(--isl-blue)}

.isl-mode-dot{
  width:10px;
  height:10px;
  border-radius:50%;
  background:var(--isl-ok);
  flex:none;
}
.isl-mode-dot.const{background:var(--isl-blue)}

.isl-seg{
  display:inline-flex;
  background:var(--isl-well);
  padding:3px;
  border-radius:99px;
  gap:2px;
}
.isl-seg button{
  height:27px;
  padding:0 11px;
  border-radius:99px;
  font-size:12px;
  font-weight:580;
  color:var(--isl-sub);
  white-space:nowrap;
}
.isl-seg button.active{
  background:var(--isl-in);
  color:var(--isl-ink);
  font-weight:650;
  box-shadow:0 1px 2px rgba(0,0,0,.06);
}

@media(max-width:360px){
  #surface{padding:15px 15px 12px}
  #mini-core{gap:9px}
  .char-portrait{width:72px;height:86px}
}

/*
   Sub-Page Container (#library: Appearance & Archive/Records)
   Sits BELOW top bar just like all other TT pages!
   ========================================================= */
#library{
  position:fixed;
  top:var(--topBarBlockSize,58px);
  left:0;
  right:0;
  bottom:0;
  height:calc(var(--doc-height,100dvh) - var(--topBarBlockSize,58px));
  width:100vw;
  z-index:2;
  background:var(--bg);
  color:var(--ink);
  overflow:hidden;
  overscroll-behavior:none;
  pointer-events:auto;
}
#library[open] .book{animation:pageIn .19s var(--ease) both}
#library[leaving] .book{animation:pageOut .14s ease-in both}
@keyframes pageIn{from{opacity:0;transform:translate3d(0,8px,0)}to{opacity:1;transform:none}}
@keyframes pageOut{from{opacity:1;transform:none}to{opacity:0;transform:translate3d(0,6px,0)}}
@keyframes tabIn{from{opacity:.35;transform:translateX(-4px)}to{opacity:1;transform:none}}

.book{
  width:min(100%,680px);
  height:100%;
  max-height:100%;
  margin:0 auto;
  padding:8px clamp(12px,3.5vw,20px) 0;
  color:var(--ink);
  background:var(--bg);
  display:flex;
  flex-direction:column;
  gap:10px;
  overflow:hidden;
  overscroll-behavior:none;
}
.book header,.tools-row,.identity,.history-line{display:flex;align-items:center;gap:8px}
.book>header{flex:none;min-height:36px;justify-content:space-between;padding:0 2px}
.book header strong{font-size:16.5px;font-weight:680;letter-spacing:-.02em}
.sq{display:grid;place-items:center;flex:none;border-radius:50%;width:34px;height:34px;background:var(--surf);color:var(--sub);font-size:13px}
.sq:active{background:var(--surf2);color:var(--ink)}
.sq svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.book header #quick-toggle{color:var(--ink)}
.book>.seg{flex:none;gap:3px;background:var(--surf);border-radius:13px;padding:3px}
.book>.seg button{height:34px;font-weight:600;font-size:13.5px;border-radius:10px}
.book>.seg button.active{background:var(--card);color:var(--ink);box-shadow:0 1px 3px rgba(0,0,0,.08)}

.scroller{
  min-height:0;
  flex:1;
  overflow-y:auto;
  overflow-x:hidden;
  overscroll-behavior-y:contain;
  overflow-wrap:anywhere;
  touch-action:pan-y pinch-zoom;
  scrollbar-width:none;
  padding:0 0 calc(22px + env(safe-area-inset-bottom,0px));
}
.scroller:not([hidden]),.pane.active{animation:tabIn .16s var(--ease)}
.scroller::-webkit-scrollbar{display:none}

.icon-btn{height:32px;padding:0 12px;border-radius:99px;background:var(--surf);color:var(--sub);font-size:12px;font-weight:600;display:inline-flex;align-items:center;justify-content:center;gap:4px;transition:transform 120ms var(--ease)}
.icon-btn:active{transform:scale(.94);background:var(--surf2);color:var(--ink)}

.preview-wrap{padding:0 0 6px;flex-shrink:0}
.pv-card{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:11px 12px;display:grid;grid-template-columns:auto 1fr;gap:0 9px;align-items:start}
.pv-av{position:relative;width:38px;height:38px;border-radius:50%;background:linear-gradient(135deg,#7b8494,#3d424d);flex-shrink:0;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700;font-size:13px}
.pv-av[data-av="threads"]::after{content:"";position:absolute;right:-2px;bottom:-2px;width:13px;height:13px;border-radius:50%;background:var(--ink) var(--av-plus-svg) center/7.5px 7.5px no-repeat;border:2px solid var(--card);box-sizing:content-box}
.pv-av[data-av="ins"]{padding:2px;background:linear-gradient(45deg,#f09433,#e6683c,#dc2743,#cc2366,#bc1888)}
.pv-av[data-av="ins"] span{width:100%;height:100%;border-radius:50%;background:#484d58;border:2px solid var(--card);display:flex;align-items:center;justify-content:center}
.pv-av[data-av="square"]{border-radius:10px}
.pv-head{display:flex;align-items:center;justify-content:space-between;padding-bottom:6px;margin-bottom:6px;border-bottom:1px solid var(--line);font-size:12px}
.pv-name{font-weight:600;color:var(--ink)}
.pv-meta{font-size:10.5px;color:var(--muted)}
.pv-body{grid-column:1/-1;padding-top:4px;word-break:break-word}
.pv-q{display:inline}
.pv-q:before,.pv-q:after{content:none}
.pv-bq{margin:6px 0 0;border-left:3px solid var(--muted);border-radius:0 7px 7px 0;background:var(--surf);padding:6px 10px}

.tabs{display:flex;gap:12px;justify-content:space-around;padding:0 0 1px;margin:0 0 10px;border-bottom:1px solid var(--line)}
.tab{position:relative;flex:1;height:34px;font-size:13px;font-weight:580;color:var(--sub);white-space:nowrap}
.tab.active{color:var(--ink)}
.tab.active::after{content:"";position:absolute;bottom:-1px;left:16%;right:16%;height:2px;background:var(--ink);border-radius:4px}

.body{display:block}
.pane{display:none;flex-direction:column;gap:0}
.pane.active{display:flex}
.group{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:12px;margin-bottom:10px;display:flex;flex-direction:column;gap:10px}
.row{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:7px}
.lbl{font-size:13.5px;font-weight:600;color:var(--ink);display:flex;align-items:center;gap:6px}
.lbl .sub{display:none}
.sub{font-size:12px;font-weight:500;color:var(--sub);line-height:1.55}
.seg{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:3px;background:var(--surf);padding:3px;border-radius:11px}
.seg button{height:32px;border-radius:8.5px;font-size:12px;font-weight:580;color:var(--sub);padding:0 5px;white-space:nowrap;transition:transform 115ms var(--ease),background-color 140ms var(--ease)}
.seg button.active{background:var(--ink);color:var(--ink-fg)}
.seg button:active{transform:scale(.96)}
.seg[data-bind="avatarStyle"],.seg[data-bind="qtPreset"]{grid-template-columns:1fr 1fr;grid-auto-flow:row}
.stepper{display:inline-flex;align-items:center;gap:4px;margin-left:auto;flex-wrap:wrap}
.step-btn{width:29px;height:29px;border-radius:8px;background:var(--surf);color:var(--ink);font-size:14px;font-weight:600;display:inline-flex;align-items:center;justify-content:center}
.step-btn:active{transform:scale(.9);background:var(--surf2)}
.val{min-width:44px;text-align:center;font-size:12px;font-weight:600;font-variant-numeric:tabular-nums;color:var(--sub)}
.chip{height:28px;padding:0 10px;border-radius:99px;font-size:11.5px;font-weight:600;background:var(--surf);color:var(--sub)}
.chip.active{background:var(--ink);color:var(--ink-fg)}
.chip:active{transform:scale(.94)}
input[type="range"]{appearance:none;-webkit-appearance:none;width:100%;height:24px;background:transparent;margin:0;cursor:pointer;touch-action:pan-y}
input[type="range"]::-webkit-slider-runnable-track{height:5px;border-radius:99px;background:var(--surf2)}
input[type="range"]::-webkit-slider-thumb{-webkit-appearance:none;width:18px;height:18px;border-radius:50%;background:var(--ink);border:2px solid var(--card);box-shadow:0 1px 4px rgba(0,0,0,.25);margin-top:-6.5px}
input[type="range"]:disabled{opacity:.36;pointer-events:none}
.swatches{display:flex;align-items:center;gap:7px;flex-wrap:wrap;flex-basis:100%}
.sw{width:24px;height:24px;border-radius:50%;border:2px solid var(--line);position:relative}
.sw.active{outline:2px solid var(--ink);outline-offset:1.5px}
.color-pick{position:relative;width:26px;height:26px;border-radius:50%;overflow:hidden;border:1.5px dashed var(--muted);display:inline-flex;align-items:center;justify-content:center;font-size:11px;color:var(--sub)}
.color-pick input{position:absolute;inset:-6px;width:38px;height:38px;opacity:0;cursor:pointer}
.row>.seg{margin-left:auto;max-width:100%}
.controls .row{min-height:34px;font-size:13px;flex-wrap:nowrap}
.controls .row+.row{min-height:41px;border-top:1px solid var(--line);padding-top:7px}
.switch{width:42px;height:25px;background:var(--surf2);padding:3px;border-radius:16px;flex:none}
.switch::after{display:block;width:19px;height:19px;content:"";border-radius:50%;background:var(--card);transition:transform .17s var(--ease);box-shadow:0 1px 3px rgba(0,0,0,.14)}
.switch[aria-checked="true"]{background:var(--ink)}
.switch[aria-checked="true"]::after{transform:translateX(17px)}
.switch:disabled{opacity:.45}
.footer-actions{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:2px 0 8px}

#material-demo{padding:10px;border-radius:12px;background:radial-gradient(ellipse at 15% 0%,#bdcfe3 10%,transparent 60%),linear-gradient(120deg,#6684a5 30%,#425176 31%,#b6b0cd 68%,#ebd2bd 69%)}
#material-demo>div{padding:10px 12px;border-radius:10px;color:var(--ink);background:var(--grid-glass-color);-webkit-backdrop-filter:var(--grid-blur);backdrop-filter:var(--grid-blur);font-size:13px;line-height:1.5}
#glass-controls{display:grid;gap:8px}
#glass-controls label{font-size:13px}
#glass-controls output{font-size:12px;color:var(--sub);font-variant-numeric:tabular-nums}

/* Archive & History Styles */
.identity{justify-content:center;padding:6px 0;gap:9px;font-size:14px}
.identity .face{width:38px;height:38px}
.identity .face-clip{font-size:15px}
.cut{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.stats{display:grid;grid-template-columns:1fr 1fr;gap:1px;border-radius:13px;overflow:hidden;background:var(--line)}
.stats div{background:var(--card);padding:10px 5px;text-align:center;font-size:11px;color:var(--sub)}
.stats b{display:block;font-size:16px;color:var(--ink);margin-bottom:4px;font-variant-numeric:tabular-nums}
#since{font-size:14px;line-height:20px}
.tools-row>button{flex:1;background:var(--surf);height:37px;font-size:13px;font-weight:600;border-radius:12px}
.tools-row>button.primary{background:var(--ink);color:var(--ink-fg)}
#searchrow{flex:none;gap:5px}
#find{background:var(--card);border:1px solid var(--line);width:100%;min-width:0;flex:1;padding:9px 12px;font-size:16px;border-radius:13px;outline-color:var(--sub)}
#find::placeholder{font-size:13px}
#searchrow button{background:var(--card)}
#notice,#calinfo,#hint{font-size:12px;color:var(--sub);line-height:1.5;text-align:center;overflow-wrap:anywhere}
#notice:empty,#hint:empty{display:none}
#days{display:grid;grid-template-columns:repeat(7,1fr);text-align:center;gap:3px 0;font-size:12px}
#days span{display:grid;place-items:center;height:27px;width:27px;margin:auto;border-radius:50%;font-variant-numeric:tabular-nums}
#days .lit{background:var(--ink);color:var(--ink-fg)}
#days .today{outline:1px solid var(--sub);outline-offset:1px}
#month{font-size:14px;font-weight:600}
.history-line{background:var(--card);margin-bottom:7px;border-radius:15px;padding:4px 6px 4px 10px;border:1px solid transparent}
.history-line.current{border-color:var(--muted)}
.history-line .go{text-align:left;min-width:0;flex:1;padding:8px 0;display:grid;gap:6px;font-size:13px}
.history-line .mini{color:var(--sub);font-size:11px}
.history-line .summary{color:var(--sub);font-size:12px;line-height:1.5;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.pin{color:var(--sub);font-size:11px;padding:9px 7px;background:var(--surf);border-radius:10px}
.pin[aria-pressed="true"]{background:var(--ink);color:var(--ink-fg)}

/* Edge Floating Launcher (#fab) */
#fab{
  position:fixed;left:0;top:0;z-index:9;width:40px;height:40px;border-radius:14px;
  background:var(--card);color:var(--ink);border:1px solid var(--line);box-shadow:var(--isl-shadow);
  display:flex;align-items:center;justify-content:center;pointer-events:auto;touch-action:none;
  transition:transform 220ms var(--spring),opacity 180ms var(--ease);
}
#fab:active{transform:scale(.91)}
#fab svg{width:18px;height:18px;pointer-events:none}
#fab.parked-r{transform:translateX(22px);opacity:.78}
#fab.parked-l{transform:translateX(-22px);opacity:.78}

@media(max-width:355px){
  .book{padding-inline:10px}
  .group{padding:10px}
  .tabs{gap:4px}
  .tab{font-size:12px}
  .seg button{font-size:11.5px}
}
@media(max-height:460px){
  .preview-wrap{display:none}
}
:host([quiet]) *,:host([quiet]) *::before,:host([quiet]) *::after{
  transition:none!important;
  animation:none!important;
}
</style>

<div id="dismiss-layer" hidden></div>
<nav id="island" aria-label="Grid 灵动岛">
  <div id="mini">
    <button id="back-chip" type="button" aria-label="返回聊天" hidden></button>
    <div id="mini-core">
      <button id="mini-char" type="button" aria-label="角色"><span class="face char"><span class="face-clip"></span></span></button>
      <span id="status-mark" hidden></span>
      <span id="typing-wave" hidden><i></i><i></i><i></i><i></i></span>
      <div id="slot-stage" role="button" tabindex="0" aria-label="展开灵动岛">
        <strong id="now-title"></strong>
        <span id="now-detail"></span>
      </div>
      <button id="mini-user" type="button" aria-label="人设"><span class="face user"><span class="face-clip"></span></span></button>
    </div>
    <button id="stop-pill" type="button" aria-label="停止生成" hidden><span></span></button>
  </div>
  <div id="surface" inert aria-hidden="true">
    <div id="isl-head">
      <button id="isl-title-btn" type="button" aria-expanded="false">
        <strong id="isl-title-txt">角色</strong>
        <span id="isl-title-chev"></span>
      </button>
      <div class="isl-head-actions">
        <button id="isl-edit-btn" class="isl-icon-btn" type="button" aria-label="展开编辑" aria-pressed="false"></button>
        <button id="isl-fold-btn" class="isl-icon-btn" type="button" aria-label="收起"></button>
      </div>
    </div>
    <div id="isl-mod-strip" hidden></div>
    <div id="isl-stage"></div>
    <div id="isl-dots" hidden></div>
  </div>
</nav>
<section id="library" aria-label="Grid Minimal" hidden>
  <div class="book">
    <header>
      <strong id="lib-heading">外观与排版</strong>
      <div class="tools-row">
        <button id="quick-toggle" class="sq" type="button" title="切换日夜"></button>
        <button class="sq" id="dismiss" type="button" aria-label="返回聊天" title="返回聊天">
          <svg viewBox="0 0 24 24"><path d="m6 6 12 12M6 18 18 6"/></svg>
        </button>
      </div>
    </header>
    <div class="seg" id="archive-seg">
      <button type="button" id="profileTab">档案</button>
      <button type="button" id="historyTab">记录</button>
    </div>
    <button id="groupMore" class="icon-btn" type="button" hidden>读取全部群聊摘要</button>
    <div id="notice" role="status"></div>

    <section id="profile" class="scroller">
      <div class="group">
        <div class="identity">
          <span class="face char"><span class="face-clip"></span></span>
          <strong class="cut" id="who"></strong>
          <span class="face user"><span class="face-clip"></span></span>
        </div>
        <div class="stats">
          <div><b id="duration">—</b>相伴天数</div>
          <div><b id="sessions">—</b>对话数</div>
          <div><b id="since">—</b>最早消息</div>
          <div><b id="total">—</b>累计消息</div>
        </div>
        <div class="tools-row">
          <button class="primary" id="newchat" type="button">＋ 新建对话</button>
          <button class="manage" type="button">管理记录</button>
        </div>
      </div>
      <div class="group">
        <div class="row">
          <button class="sq" id="prev" type="button" aria-label="上个月">‹</button>
          <button id="month" type="button" title="回到本月"></button>
          <button class="sq" id="next" type="button" aria-label="下个月">›</button>
        </div>
        <div id="days"></div>
        <div id="calinfo"></div>
        <div class="tools-row"><button id="scan" type="button">同步全部日期</button></div>
      </div>
    </section>

    <div id="searchrow" class="tools-row" hidden>
      <input id="find" type="search" placeholder="搜索标题或末条消息" aria-label="搜索记录"/>
      <button id="refresh" type="button" style="flex:0 0 48px">刷新</button>
      <button class="manage" type="button" style="flex:0 0 48px">管理</button>
    </div>
    <section id="history" class="scroller" hidden>
      <div id="hint"></div>
      <div id="entries"></div>
    </section>

    <section id="appearance" class="scroller" hidden>
      <div class="preview-wrap">
        <div class="pv-card">
          <div class="pv-av" id="pv-av" data-av="threads"><span>林</span></div>
          <div class="pv-head"><span class="pv-name">林川</span><span class="pv-meta">#101 · 实时预览</span></div>
          <div class="pv-body" id="pv-body">沿着海岸走了很久，远处的灯塔终于亮了。<q class="pv-q" id="pv-q">“再走一会儿吧。”</q> <em id="pv-em">潮水快退了。</em><div class="pv-bq" id="pv-bq">夜色安静，窗外晚风轻拂。</div></div>
        </div>
      </div>
      <div class="tabs" role="tablist">
        <button type="button" class="tab active" data-tab="ui">界面</button>
        <button type="button" class="tab" data-tab="text">正文</button>
        <button type="button" class="tab" data-tab="extra">引用</button>
      </div>
      <div class="body">
        <div class="pane active" data-pane="ui">
          <div class="group">
            <div class="lbl">主题日夜模式</div>
            <div class="seg" data-bind="mode">
              <button type="button" data-val="night">夜间</button>
              <button type="button" data-val="day">日间</button>
              <button type="button" data-val="auto">自动</button>
            </div>
          </div>
          <div class="group">
            <div class="lbl">聊天背景</div>
            <div class="seg" data-bind="wallpaper">
              <button type="button" data-val="grid">跟随日夜</button>
              <button type="button" data-val="tt">酒馆壁纸</button>
            </div>
            <div class="sub" id="wallpaper-note"></div>
          </div>
          <div class="group">
            <div class="lbl">消息卡片</div>
            <div class="seg" data-bind="material">
              <button type="button" data-val="solid">纯色</button>
              <button type="button" data-val="glass">毛玻璃</button>
            </div>
            <div id="glass-controls">
              <div id="material-demo"><div>薄雾散去，远处的灯塔亮了。</div></div>
              <label class="row" for="rng-glassOpacity">底色浓度<output id="val-glassOpacity"></output></label>
              <input id="rng-glassOpacity" type="range" min="40" max="96" step="1"/>
              <label class="row" for="rng-glassBlur">模糊强度<output id="val-glassBlur"></output></label>
              <input id="rng-glassBlur" type="range" min="0" max="24" step="1"/>
              <div class="sub" id="glass-note"></div>
            </div>
          </div>
          <div class="group">
            <div class="lbl">头像处理方式</div>
            <div class="seg" data-bind="avatarStyle">
              <button type="button" data-val="threads">Threads (+)</button>
              <button type="button" data-val="ins">故事环</button>
              <button type="button" data-val="circle">极简纯圆</button>
              <button type="button" data-val="square">圆角方标</button>
            </div>
            <div class="row">
              <span class="sub">头像尺寸</span>
              <div class="stepper">
                <button type="button" class="step-btn" data-step="avatarSize:-1">−</button>
                <span class="val" id="val-avatarSize">40px</span>
                <button type="button" class="step-btn" data-step="avatarSize:1">+</button>
              </div>
            </div>
            <input type="range" id="rng-avatarSize" min="34" max="48" step="1"/>
          </div>
          <div class="group">
            <div class="lbl">底部输入框样式</div>
            <div class="seg" data-bind="inputStyle">
              <button type="button" data-val="float">悬浮胶囊</button>
              <button type="button" data-val="dock">底部贴合</button>
            </div>
          </div>
          <div class="group controls">
            <div class="row"><span>原生主题防冲突（防开屏闪屏）</span><button role="switch" type="button" class="switch" aria-label="原生主题防冲突" data-option="syncTheme"></button></div>
            <div class="row"><span>灵动岛顶栏</span><button role="switch" type="button" class="switch" aria-label="灵动岛顶栏" data-option="header"></button></div>
            <div class="row"><span>档案与记录</span><button role="switch" type="button" class="switch" aria-label="档案与记录" data-option="archive"></button></div>
            <div class="row"><span>发送气泡动画</span><button role="switch" type="button" class="switch" aria-label="发送气泡动画" data-option="bubble"></button></div>
            <div class="row"><span>减少动效</span><button role="switch" type="button" class="switch" aria-label="减少动效" data-option="reduceMotion"></button></div>
            <div class="row"><span>省电模式</span><button role="switch" type="button" class="switch" aria-label="省电模式" data-option="lowPower"></button></div>
            <span class="sub">原生主题防冲突会备份原酒馆主题并同步底色，消除启动时旧主题闪烁与 CSS 叠加 BUG；关闭或停用扩展时自动恢复原主题。</span>
          </div>
          <div class="group">
            <div class="lbl">设置面板入口</div>
            <div class="seg" data-bind="entryMode">
              <button type="button" data-val="float">加贴边按钮</button>
              <button type="button" data-val="menu">仅顶栏 + 菜单</button>
            </div>
            <span class="sub">点头像或下拉打开预设，点插头打开连接，点四格打开工具。展开后可在顶部分页栏左右滑动。</span>
          </div>
        </div>

        <div class="pane" data-pane="text">
          <div class="group">
            <div class="row"><span class="lbl">正文字体大小</span><div class="stepper"><button type="button" class="step-btn" data-step="chatSize:-0.5">−</button><span class="val" id="val-chatSize">16px</span><button type="button" class="step-btn" data-step="chatSize:0.5">+</button></div></div>
            <input type="range" id="rng-chatSize" min="12" max="22" step="0.5"/>
            <div class="row"><span class="lbl">正文行高 (行距)</span><div class="stepper"><button type="button" class="step-btn" data-step="chatLh:-0.02">−</button><span class="val" id="val-chatLh">1.72</span><button type="button" class="step-btn" data-step="chatLh:0.02">+</button></div></div>
            <input type="range" id="rng-chatLh" min="1.4" max="2.2" step="0.02"/>
            <div class="row"><span class="sub">正文字重</span><div class="seg" data-bind="chatWeight" style="width:200px"><button type="button" data-val="400">常规</button><button type="button" data-val="450">适中</button><button type="button" data-val="500">加粗</button></div></div>
            <div class="row"><span class="sub">正文字色 (当前模式)</span><div class="swatches" id="sw-chatColor"><button type="button" class="chip" data-auto="chatColor">跟随默认</button><button type="button" class="sw" data-col="#f2f2f7" style="background:#f2f2f7"></button><button type="button" class="sw" data-col="#d1d1d6" style="background:#d1d1d6"></button><button type="button" class="sw" data-col="#ebe3d5" style="background:#ebe3d5"></button><button type="button" class="sw" data-col="#16161a" style="background:#16161a"></button><label class="color-pick" title="自定义颜色">+<input type="color" id="pick-chatColor"/></label></div></div>
          </div>
          <div class="group">
            <div class="lbl">“” 对话引号样式</div>
            <div class="seg" data-bind="qtPreset"><button type="button" data-val="pill">胶囊底色</button><button type="button" data-val="threads">虚线着重</button><button type="button" data-val="pure">纯净高亮</button><button type="button" data-val="outline">细线描边</button></div>
            <div class="row"><span class="lbl">对话字号</span><div class="stepper"><button type="button" class="chip" id="btn-qtFollow">跟随正文</button><button type="button" class="step-btn" data-step="qtSize:-0.5">−</button><span class="val" id="val-qtSize">15.5px</span><button type="button" class="step-btn" data-step="qtSize:0.5">+</button></div></div>
            <input type="range" id="rng-qtSize" min="12" max="22" step="0.5"/>
            <div class="row"><span class="sub">对话字重与斜体</span><div style="display:flex;gap:5px;align-items:center"><div class="seg" data-bind="qtWeight" style="width:186px"><button type="button" data-val="400">400</button><button type="button" data-val="500">500</button><button type="button" data-val="600">600</button><button type="button" data-val="700">粗</button></div><button type="button" class="chip" id="btn-qtItalic">斜体</button></div></div>
            <div class="row"><span class="sub">对话字色</span><div class="swatches" id="sw-qtColor"><button type="button" class="chip" data-auto="qtColor">默认</button><button type="button" class="sw" data-col="#ffffff" style="background:#fff"></button><button type="button" class="sw" data-col="#b8b8c0" style="background:#b8b8c0"></button><button type="button" class="sw" data-col="#e6c89c" style="background:#e6c89c"></button><button type="button" class="sw" data-col="#a8c7fa" style="background:#a8c7fa"></button><button type="button" class="sw" data-col="#14161a" style="background:#14161a"></button><label class="color-pick" title="自定义对话字色">+<input type="color" id="pick-qtColor"/></label></div></div>
            <div class="row" id="row-qtBg"><span class="sub">胶囊底色</span><div class="swatches" id="sw-qtBg"><button type="button" class="chip" data-auto="qtBg">默认</button><button type="button" class="sw" data-col="#2c2c30" style="background:#2c2c30"></button><button type="button" class="sw" data-col="#34302c" style="background:#34302c"></button><button type="button" class="sw" data-col="#f1f2f6" style="background:#f1f2f6"></button><button type="button" class="sw" data-col="#ebe6dc" style="background:#ebe6dc"></button><label class="color-pick" title="自定义胶囊底色">+<input type="color" id="pick-qtBg"/></label></div></div>
          </div>
        </div>

        <div class="pane" data-pane="extra">
          <div class="group">
            <div class="row"><span class="lbl">*斜体 / 心理动作描写*</span><div class="seg" data-bind="emStyle" style="width:146px"><button type="button" data-val="italic">斜体</button><button type="button" data-val="normal">强制正体</button></div></div>
            <div class="row"><span class="sub">斜体字号</span><div class="stepper"><button type="button" class="chip" id="btn-emFollow">跟随正文</button><button type="button" class="step-btn" data-step="emSize:-0.5">−</button><span class="val" id="val-emSize">跟随</span><button type="button" class="step-btn" data-step="emSize:0.5">+</button></div></div>
            <input type="range" id="rng-emSize" min="12" max="21" step="0.5"/>
            <div class="row"><span class="sub">斜体字色</span><div class="swatches" id="sw-emColor"><button type="button" class="chip" data-auto="emColor">跟随默认</button><button type="button" class="sw" data-col="#a0a0a8" style="background:#a0a0a8"></button><button type="button" class="sw" data-col="#7d7d87" style="background:#7d7d87"></button><button type="button" class="sw" data-col="#c4b5a5" style="background:#c4b5a5"></button><label class="color-pick" title="自定义斜体颜色">+<input type="color" id="pick-emColor"/></label></div></div>
          </div>
          <div class="group">
            <div class="row"><span class="lbl">&gt; 引用块 / 旁白卡片</span><div class="stepper"><button type="button" class="step-btn" data-step="bqSize:-0.5">−</button><span class="val" id="val-bqSize">15px</span><button type="button" class="step-btn" data-step="bqSize:0.5">+</button></div></div>
            <input type="range" id="rng-bqSize" min="12" max="20" step="0.5"/>
            <div class="row"><span class="sub">旁白字色</span><div class="swatches" id="sw-bqColor"><button type="button" class="chip" data-auto="bqColor">跟随默认</button><button type="button" class="sw" data-col="#98989f" style="background:#98989f"></button><button type="button" class="sw" data-col="#d1d1d6" style="background:#d1d1d6"></button><button type="button" class="sw" data-col="#5c5c66" style="background:#5c5c66"></button><label class="color-pick" title="自定义旁白颜色">+<input type="color" id="pick-bqColor"/></label></div></div>
          </div>
        </div>
      </div>
      <div class="footer-actions">
        <button type="button" class="icon-btn" id="restore-tt-theme">恢复原酒馆主题</button>
        <button type="button" class="icon-btn" id="reset-all">恢复默认外观</button>
      </div>
    </section>
  </div>
</section>

<button id="fab" type="button" title="Grid 主题与排版设置" aria-label="打开主题设置">
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 3.5a8.5 8.5 0 0 0 0 17Z" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="8.5"/></svg>
</button>`;

    const $ = (sel) => shadow.querySelector(sel);
    const root = d.documentElement,
      island = $('#island'),
      dismissLayer = $('#dismiss-layer'),
      lib = $('#library'),
      fab = $('#fab');
    const holder = d.getElementById('top-settings-holder');
    const preset = d.getElementById('left-nav-panel');
    const apiPane = d.getElementById('rm_api_block');
    const scroll = preset?.querySelector('.scrollableInner');

    let expanded = false,
      libOpen = false,
      openMenu = '',

      frame = 0,
      pending = 0,
      lastKey = '',
      model = null,
      loading = false;
    let month = new Date(),
      days = new Set(),
      pins = new Set(),
      detail = '',
      controller = null;
    const unsub = [];

    const motion = w.matchMedia('(prefers-reduced-motion: reduce)');
    const quiet = () => cfg.lowPower || cfg.reduceMotion || motion.matches;

    let minuteTimer = 0,
      panelTimer = 0,
      closeTimer = 0,

      sendFrame = 0,
      searchTimer = 0,
      alertTimer = 0,
      doneTimer = 0,

      backdropRaf = 0,
      themeSaveTimer = 0;
    const played = new WeakSet();

    const put = (id, value) => {
      const n = $('#' + id);
      if (n && n.textContent !== String(value)) n.textContent = value;
    };
    const strip = (v) => String(v ?? '').replace(/\.jsonl$/i, '');

    const current = () => {
      let ctx;
      try {
        ctx = w.SillyTavern?.getContext?.();
      } catch (_) {}
      const c = ctx || {},
        group = c.groupId != null && c.groupId !== '';
      const subject = group
        ? c.groups?.find((g) => String(g.id) === String(c.groupId))
        : c.characters?.[c.characterId];
      const id = strip(c.getCurrentChatId?.() ?? c.chatId);
      const key = subject ? (group ? 'group:' + c.groupId : 'char:' + (subject.avatar || c.characterId)) : '';
      return {
        c,
        group,
        subject,
        id,
        key,
        token: JSON.stringify([key, id]),
        name: subject?.name || 'Grid Minimal',
        user: c.name1 || '我',
      };
    };

    /* =========================================================
       1. Native Theme Bridge & Day/Night Consistency Guard
       ========================================================= */
    let lastSavedThemeMode = '',
      applyingNativeGuard = false;

    function syncSmartThemeInlineVars(effMode) {
      const pal = SMART_PALETTES[effMode] || SMART_PALETTES.night;
      for (const [k, v] of Object.entries(pal.vars)) {
        if (root.style.getPropertyValue(k) !== v) root.style.setProperty(k, v);
      }
      root.style.setProperty('color-scheme', effMode === 'day' ? 'light' : 'dark');
      // Clean snapshotted inline backgroundColor on mounted TT CodeMirror wrappers
      d.querySelectorAll('.tt-codemirror-editor').forEach((el) => {
        if (el.style.backgroundColor) el.style.removeProperty('background-color');
      });
    }

    function syncNativeThemeBridge(effMode) {
      syncSmartThemeInlineVars(effMode);
      if (!cfg.syncTheme) return;
      const { c } = current();
      const pu = c.powerUserSettings;
      if (!pu) return;

      applyingNativeGuard = true;
      try {
        const curCss = String(pu.custom_css || '');
        const isGridOwned = pu.theme === GRID_THEME_NAME || curCss.startsWith(BOOT_SIG);
        if (!isGridOwned) {
          try {
            const snap = {
              theme: pu.theme,
              theme_fallback: pu.theme_fallback,
              custom_css: pu.custom_css,
              main_text_color: pu.main_text_color,
              italics_text_color: pu.italics_text_color,
              underline_text_color: pu.underline_text_color,
              quote_text_color: pu.quote_text_color,
              blur_tint_color: pu.blur_tint_color,
              chat_tint_color: pu.chat_tint_color,
              user_mes_blur_tint_color: pu.user_mes_blur_tint_color,
              bot_mes_blur_tint_color: pu.bot_mes_blur_tint_color,
              shadow_color: pu.shadow_color,
              border_color: pu.border_color,
              fast_ui_mode: pu.fast_ui_mode,
              waifuMode: pu.waifuMode,
              noShadows: pu.noShadows,
              movingUI: pu.movingUI,
            };
            w.localStorage.setItem(THEME_BACKUP_KEY, JSON.stringify(snap));
          } catch (_) {}
        }

        const pal = SMART_PALETTES[effMode] || SMART_PALETTES.night;
        const bootCss = buildBootstrapCss(effMode);
        let dirty = false;

        for (const k of [
          'main_text_color',
          'italics_text_color',
          'underline_text_color',
          'quote_text_color',
          'blur_tint_color',
          'chat_tint_color',
          'user_mes_blur_tint_color',
          'bot_mes_blur_tint_color',
          'shadow_color',
          'border_color',
        ]) {
          if (pu[k] !== pal[k]) {
            pu[k] = pal[k];
            dirty = true;
          }
        }
        if (pu.custom_css !== bootCss) {
          pu.custom_css = bootCss;
          dirty = true;
        }
        if (pu.waifuMode) {
          pu.waifuMode = false;
          d.body.classList.remove('waifuMode');
          dirty = true;
        }
        if (pu.movingUI) {
          pu.movingUI = false;
          d.body.classList.remove('movingUI');
          dirty = true;
        }
        if (!pu.fast_ui_mode) {
          pu.fast_ui_mode = true;
          d.body.classList.add('no-blur');
          dirty = true;
        }
        if (pu.theme !== GRID_THEME_NAME) {
          pu.theme = GRID_THEME_NAME;
          dirty = true;
        }
        if (pu.theme_fallback !== GRID_THEME_NAME) {
          pu.theme_fallback = GRID_THEME_NAME;
          dirty = true;
        }

        const cs = d.getElementById('custom-style');
        if (cs && cs.textContent !== bootCss) cs.textContent = bootCss;
        const cssInput = d.getElementById('customCSS');
        if (cssInput && 'value' in cssInput && cssInput.value !== bootCss) cssInput.value = bootCss;

        if (dirty || lastSavedThemeMode !== effMode) {
          lastSavedThemeMode = effMode;
          w.clearTimeout(themeSaveTimer);
          themeSaveTimer = w.setTimeout(async () => {
            if (dead || !cfg.syncTheme) return;
            try {
              const themePayload = {
                name: GRID_THEME_NAME,
                blur_strength: pu.blur_strength ?? 10,
                main_text_color: pal.main_text_color,
                italics_text_color: pal.italics_text_color,
                underline_text_color: pal.underline_text_color,
                quote_text_color: pal.quote_text_color,
                blur_tint_color: pal.blur_tint_color,
                chat_tint_color: pal.chat_tint_color,
                user_mes_blur_tint_color: pal.user_mes_blur_tint_color,
                bot_mes_blur_tint_color: pal.bot_mes_blur_tint_color,
                shadow_color: pal.shadow_color,
                shadow_width: pu.shadow_width ?? 2,
                border_color: pal.border_color,
                font_scale: pu.font_scale ?? 1,
                fast_ui_mode: true,
                waifuMode: false,
                avatar_style: pu.avatar_style ?? 0,
                chat_display: pu.chat_display ?? 0,
                toastr_position: pu.toastr_position || 'toast-top-center',
                noShadows: Boolean(pu.noShadows),
                chat_width: pu.chat_width ?? 50,
                timer_enabled: Boolean(pu.timer_enabled),
                timestamps_enabled: Boolean(pu.timestamps_enabled),
                timestamp_model_icon: Boolean(pu.timestamp_model_icon),
                mesIDDisplay_enabled: Boolean(pu.mesIDDisplay_enabled),
                hideChatAvatars_enabled: Boolean(pu.hideChatAvatars_enabled),
                message_token_count_enabled: Boolean(pu.message_token_count_enabled),
                message_ttft_enabled: Boolean(pu.message_ttft_enabled),
                message_token_rate_enabled: Boolean(pu.message_token_rate_enabled),
                message_cache_enabled: Boolean(pu.message_cache_enabled),
                expand_message_actions: Boolean(pu.expand_message_actions),
                enableZenSliders: Boolean(pu.enableZenSliders),
                enableLabMode: Boolean(pu.enableLabMode),
                hotswap_enabled: Boolean(pu.hotswap_enabled),
                custom_css: bootCss,
                bogus_folders: Boolean(pu.bogus_folders),
                zoomed_avatar_magnification: Boolean(pu.zoomed_avatar_magnification),
                reduced_motion: Boolean(pu.reduced_motion),
                compact_input_area: Boolean(pu.compact_input_area),
                show_swipe_num_all_messages: Boolean(pu.show_swipe_num_all_messages),
                click_to_edit: Boolean(pu.click_to_edit),
                media_display: pu.media_display || 'list',
              };
              await w.fetch('/api/themes/save', {
                method: 'POST',
                headers: c.getRequestHeaders?.() || { 'Content-Type': 'application/json' },
                body: JSON.stringify(themePayload),
              });
              const themeSel = d.getElementById('themes');
              if (themeSel && 'options' in themeSel) {
                if (!Array.from(themeSel.options).some((o) => o.value === GRID_THEME_NAME)) {
                  const opt = d.createElement('option');
                  opt.value = GRID_THEME_NAME;
                  opt.textContent = GRID_THEME_NAME;
                  themeSel.appendChild(opt);
                }
                themeSel.value = GRID_THEME_NAME;
              }
            } catch (_) {}
            try {
              c.saveSettingsDebounced?.();
            } catch (_) {}
          }, 260);
        }
      } finally {
        applyingNativeGuard = false;
      }
    }

    function watchCustomStyleShield() {
      let csNode = null;
      const csObs = new w.MutationObserver(() => {
        if (dead || !cfg.syncTheme || applyingNativeGuard) return;
        const cs = d.getElementById('custom-style');
        if (cs && !String(cs.textContent || '').startsWith(BOOT_SIG)) {
          syncNativeThemeBridge(resolveMode());
        }
      });
      const attach = () => {
        const next = d.getElementById('custom-style');
        if (next === csNode) return;
        csNode = next;
        csObs.disconnect();
        if (csNode) csObs.observe(csNode, { childList: true, characterData: true, subtree: true });
      };
      attach();
      const headObs = new w.MutationObserver(attach);
      headObs.observe(d.head, { childList: true });
      unsub.push(() => {
        csObs.disconnect();
        headObs.disconnect();
        w.clearTimeout(themeSaveTimer);
      });
    }

    /* =========================================================
       2. Dynamic Island Telemetry, Morphing & Gestures
       ========================================================= */
    let statsCache = { sig: '', floors: 0, wordsText: '0 字', tokenText: '', lastChars: 0 };

    const CHAR_PRESET_BIND_KEY = 'grid_char_preset_bind_v1';
    const API_STATIONS_KEY = 'grid_api_stations_v1';

    function fmtNum(n) {
      if (n >= 10000) return (n / 10000).toFixed(1).replace(/\.0$/, '') + 'w';
      if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
      return String(n);
    }

    function escHtml(s) {
      return String(s ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    function computeChatStats(x) {
      const chat = Array.isArray(x.c.chat) ? x.c.chat : [];
      const len = chat.length;
      const lastMes = len ? String(chat[len - 1]?.mes || '') : '';
      const sig = x.token + ':' + len + ':' + lastMes.length;
      if (statsCache.sig === sig) return statsCache;
      let chars = 0, tokens = 0, tokenCounted = 0;
      for (let i = 0; i < len; i++) {
        const m = chat[i];
        if (!m || m.is_system) continue;
        const txt = String(m.mes || '');
        chars += txt.replace(/\s+/g, '').length;
        const tk = Number(m.extra?.token_count);
        if (Number.isFinite(tk) && tk > 0) {
          tokens += tk;
          tokenCounted++;
        }
      }
      const lastChars = lastMes.replace(/\s+/g, '').length;
      statsCache = {
        sig,
        floors: len,
        wordsText: fmtNum(chars) + ' 字',
        tokenText: tokenCounted > 0 ? fmtNum(tokens) + ' tok' : '',
        lastChars,
      };
      return statsCache;
    }

    function activePresetLabel() {
      const sel = d.getElementById('settings_preset_openai');
      const val = sel?.selectedOptions?.[0]?.textContent?.trim() || sel?.value || '';
      return val && val !== 'undefined' ? val : '';
    }

    const PAGE_LABELS = {
      'left-nav-panel': '预设',
      'rm_api_block': 'API',
      'WorldInfo': '世界书',
      'rm_extensions_block': '扩展',
      'PersonaManagement': '人设',
      'right-nav-panel': '角色',
      'AdvancedFormatting': '格式',
      'Backgrounds': '背景',
      'user-settings-block': '设置',
    };

    function getOpenPageLabel() {
      if (libOpen) return pageShown === 'appearance' ? '外观' : '记录';
      const openDrawer = holder?.querySelector(':scope > .drawer > .drawer-content.openDrawer:not(.pinnedOpen)');
      if (!openDrawer) return '';
      return PAGE_LABELS[openDrawer.id] || '返回';
    }

    function setAvatarStyleAttr() {
      const av = cfg.avatarStyle || 'threads';
      for (const n of shadow.querySelectorAll('.face')) {
        if (n.dataset.av !== av) n.dataset.av = av;
      }
    }

    function avatar(kind, name, src) {
      const av = cfg.avatarStyle || 'threads';
      for (const n of shadow.querySelectorAll('.face.' + kind)) {
        n.dataset.av = av;
        const clip = n.querySelector('.face-clip') || n;
        const value = name + '|' + (src || '');
        if (n.dataset.key === value) continue;
        n.dataset.key = value;
        clip.textContent = Array.from(name || '·')[0] || '·';
        if (src) {
          const img = d.createElement('img');
          img.alt = '';
          img.onerror = () => img.remove();
          img.src = src;
          clip.append(img);
        }
      }
    }

    const paths = {
      chev: 'm6 9 6 6 6-6',
      left: 'm15 18-6-6 6-6',
      right: 'm9 6 6 6-6 6',
      back: 'm14 5-7 7 7 7',
      close: 'M6 6l12 12M18 6L6 18',
      edit: 'm4 16.5 11.8-11.8a1.6 1.6 0 0 1 2.3 0l1.2 1.2a1.6 1.6 0 0 1 0 2.3L7.5 20H4zM13.5 6.5l4 4',
      plus: 'M12 5v14M5 12h14',
      check: 'm4.5 12.5 4.8 4.8L19.5 7',
      refresh: 'M20 11a8 8 0 1 0 2 5.3M20 4v7h-7',
      warn: 'M12 3 2 20h20zM12 9v5m0 3v.2',
      info: 'M12 7v.5m0 4V17M21 12a9 9 0 1 0-18 0 9 9 0 1 0 18 0',
    };
    const symbol = (key) => '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' + (paths[key] || '') + '"/></svg>';
    const native = (id) => d.getElementById(id);

    /* =========================================================
       2A. Resident Dynamic Island Multi-Size Status Engine
       ========================================================= */
    let typing = false,
      doneInfo = null,
      toastInfo = null,
      lastSlotSig = '',
      idleAltSlot = false;

    function resolveCharThumbUrl(c, avatarFile) {
      if (!avatarFile || avatarFile === 'none') return '';
      if (/^(?:https?:|data:|blob:|\/)/i.test(avatarFile)) return avatarFile;
      try {
        if (typeof c?.getThumbnailUrl === 'function') return c.getThumbnailUrl('avatar', avatarFile);
      } catch (_) {}
      return '/characters/' + encodeURIComponent(avatarFile);
    }

    function resolvePersonaThumbUrl(c, personaId) {
      if (!personaId) return '';
      if (/^(?:https?:|data:|blob:|\/)/i.test(personaId)) return personaId;
      const domImg = d.querySelector(`#user_avatar_block .avatar-container[data-avatar-id="${CSS.escape(personaId)}"] img`);
      if (domImg?.getAttribute('src')) return domImg.getAttribute('src');
      try {
        if (typeof c?.getThumbnailUrl === 'function') return c.getThumbnailUrl('persona', personaId);
      } catch (_) {}
      return '/User Avatars/' + encodeURIComponent(personaId);
    }

    function renderIslandState(animate = true) {
      if (dead || !cfg.header) return;
      const x = current(),
        page = getOpenPageLabel(),
        name = x.key ? x.name + ' · ' + x.user : 'Grid Minimal',
        clock = cfg.lowPower ? '' : new Date().toTimeString().slice(0, 5),
        st = computeChatStats(x);

      let title = name,
        detail = page ? `${page}  ·  ${clock || ''}`.replace(/\s+·\s+$/, '') : (clock || (st.floors ? st.floors + ' 楼' : '')),
        stateName = 'idle',
        sizeMode = 'normal',
        tone = '',
        glyph = '';

      if (toastInfo) {
        stateName = 'notice';
        tone = toastInfo.tone;
        glyph = tone === 'mint' ? 'check' : tone === 'lav' ? 'info' : 'warn';
        title = toastInfo.text;
        detail = typing ? '正在输入 ···' : name;
      } else if (typing) {
        stateName = 'typing';
        title = x.name;
        detail = '正在输入 ···';
      } else if (doneInfo) {
        stateName = 'done';
        tone = 'mint';
        glyph = 'check';
        title = '回复完成';
        detail = doneInfo.floor + ' 楼  ·  ' + fmtNum(doneInfo.chars) + ' 字';
      } else if (idleAltSlot && x.key) {
        sizeMode = 'wide';
        const pr = activePresetLabel();
        title = [st.floors + ' 楼', st.tokenText || st.wordsText].filter(Boolean).join(' · ');
        detail = pr || clock;
      }

      island.dataset.state = stateName;
      island.dataset.size = sizeMode;
      island.style.setProperty(
        '--signal',
        ({ mint: '#16a34a', rose: '#e11d48', apricot: '#d97706', lav: '#6366f1' })[tone] || '#2563eb',
      );

      $('#back-chip').hidden = !page;
      $('#mini-char').hidden = !!glyph;
      $('#mini-user').hidden = !!glyph || typing;
      $('#status-mark').hidden = !glyph;
      $('#typing-wave').hidden = !typing || !!glyph;
      $('#stop-pill').hidden = !typing;

      const sig = [title, detail, stateName, sizeMode, glyph].join('|');
      if (sig === lastSlotSig) return;
      lastSlotSig = sig;
      $('#status-mark').innerHTML = glyph ? symbol(glyph) : '';
      put('now-title', title);
      put('now-detail', detail);
      $('#now-detail').hidden = !detail;

      if (animate && !quiet() && !openMenu) {
        $('#slot-stage').animate?.(
          [
            { opacity: 0.12, transform: 'translateY(8px)' },
            { opacity: 1, transform: 'none' },
          ],
          { duration: 210, easing: 'cubic-bezier(.22,1,.36,1)' },
        );
      }
    }

    /* =========================================================
       2B. Self-Expanding All-In-Island Modules & st-mate Bridges
       Modules: char (角色) | persona (人设) | preset (预设) | api (API) | world (世界书) | style (外观)
       ========================================================= */
    const MODULES = [
      { id: 'char', title: '角色', subs: 2 },
      { id: 'persona', title: '人设', subs: 2 },
      { id: 'preset', title: '预设', subs: 2 },
      { id: 'api', title: 'API', subs: 2 },
      { id: 'world', title: '世界书', subs: 2 },
      { id: 'style', title: '外观', subs: 2 },
    ];
    const decks = MODULES.map((m) => m.id);

    const islUI = {
      sub: { char: 0, persona: 0, preset: 0, api: 0, world: 0, style: 0 },
      deep: { char: false, persona: false, preset: false, api: false, world: false, style: false },
      stripOpen: false,
      slideDir: '',
      lastRightMod: 'char',
      // Character state
      greetIdx: 0,
      greetCharKey: '',
      charPersonaPop: false,
      charEditField: 'description',
      charQuery: '',
      charFilter: 'all',
      // Persona state
      editingPersonaId: '',
      personaPop: false,
      personaQuery: '',
      // Preset state
      onlyActiveEntries: false,
      editingPromptId: '',
      presetScrollTop: 0,
      // API state
      stationDraft: { name: '', source: 'custom', url: '', key: '', model: '' },
      // Worldbook state
      activeBookName: '',
      loadedBookName: '',
      loadedBookData: null,
      loadingBook: false,
      editingLoreUid: '',
      worldQuery: '',
    };

    let watchPanel = null,
      panelFrame = 0,
      releaseTimer = 0,
      worldInfoModPromise = null,
      cachedWorldInfoMod = null,
      lastSyncedBindToken = '';

    /* --- Character <-> Preset Auto-Binding (st-mate feature) --- */
    function loadCharPresetBindings() {
      try {
        const raw = JSON.parse(w.localStorage.getItem(CHAR_PRESET_BIND_KEY) || '{}');
        return raw && typeof raw === 'object' ? raw : {};
      } catch (_) {
        return {};
      }
    }
    function saveCharPresetBindings(map) {
      try {
        w.localStorage.setItem(CHAR_PRESET_BIND_KEY, JSON.stringify(map));
      } catch (_) {}
    }
    function getBoundPresetForKey(entityKey) {
      if (!entityKey) return '';
      return String(loadCharPresetBindings()[entityKey] || '').trim();
    }
    function toggleBindCurrentPresetToChar() {
      const x = current(),
        pr = activePresetLabel();
      if (!x.key || !pr) return;
      const map = loadCharPresetBindings();
      if (map[x.key] === pr) {
        delete map[x.key];
        saveCharPresetBindings(map);
        pushIslandToast('lav', '已解除角色预设绑定', 2000);
      } else {
        map[x.key] = pr;
        saveCharPresetBindings(map);
        pushIslandToast('mint', `已绑定预设 · ${pr}`, 2200);
      }
      schedulePanel();
    }
    function syncBoundPresetForActiveChat(x) {
      if (!x.key || x.token === lastSyncedBindToken) return;
      lastSyncedBindToken = x.token;
      const target = getBoundPresetForKey(x.key);
      if (!target) return;
      const sel = native('settings_preset_openai');
      if (!sel || !sel.options?.length) return;
      const curLabel = activePresetLabel();
      if (curLabel === target) return;
      const idx = Array.from(sel.options).findIndex(
        (o) => o.textContent.trim() === target || o.value === target,
      );
      if (idx >= 0 && sel.selectedIndex !== idx) {
        sel.selectedIndex = idx;
        sel.dispatchEvent(new w.Event('change', { bubbles: true }));
      }
    }

    /* --- Saved API Stations & /api/secrets Integration (st-mate feature) --- */
    const SOURCE_META = {
      custom: { label: '自定义 OpenAI', modelSel: '#model_custom_select', urlSel: '#custom_api_url_text', secretKey: 'api_key_custom', field: 'custom_model' },
      openrouter: { label: 'OpenRouter', modelSel: '#model_openrouter_select', urlSel: '', secretKey: 'api_key_openrouter', field: 'openrouter_model' },
      makersuite: { label: 'Google AI Studio', modelSel: '#model_google_select', urlSel: '#openai_reverse_proxy', secretKey: 'api_key_makersuite', field: 'google_model' },
      vertexai: { label: 'Vertex AI', modelSel: '#model_vertexai_select', urlSel: '#openai_reverse_proxy', secretKey: 'api_key_vertexai', field: 'vertexai_model' },
      claude: { label: 'Claude', modelSel: '#model_claude_select', urlSel: '#openai_reverse_proxy', secretKey: 'api_key_claude', field: 'claude_model' },
      openai: { label: 'OpenAI', modelSel: '#model_openai_select', urlSel: '#openai_reverse_proxy', secretKey: 'api_key_openai', field: 'openai_model' },
      deepseek: { label: 'DeepSeek', modelSel: '#model_deepseek_select', urlSel: '#openai_reverse_proxy', secretKey: 'api_key_deepseek', field: 'deepseek_model' },
      siliconflow: { label: 'SiliconFlow', modelSel: '#model_siliconflow_select', urlSel: '', secretKey: 'api_key_siliconflow', field: 'siliconflow_model' },
      xai: { label: 'xAI Grok', modelSel: '#model_xai_select', urlSel: '#openai_reverse_proxy', secretKey: 'api_key_xai', field: 'xai_model' },
      moonshot: { label: 'Moonshot Kimi', modelSel: '#model_moonshot_select', urlSel: '#openai_reverse_proxy', secretKey: 'api_key_moonshot', field: 'moonshot_model' },
    };

    function readCurrentHostApi() {
      const srcSel = native('chat_completion_source');
      const source = srcSel?.value || 'custom';
      const meta = SOURCE_META[source] || {
        label: srcSel?.selectedOptions?.[0]?.textContent?.trim() || source,
        modelSel: `select[id*="${source}"]`,
        urlSel: '#openai_reverse_proxy',
        secretKey: 'api_key_' + source,
      };
      let model = '';
      if (source === 'custom' && native('custom_model_id')?.value?.trim()) {
        model = native('custom_model_id').value.trim();
      }
      if (!model) {
        const form = Array.from(apiPane?.querySelectorAll('#openai_api form[data-source]') || []).find((f) =>
          f.dataset.source.split(',').map((v) => v.trim()).includes(source),
        );
        const mSel = (meta.modelSel && d.querySelector(meta.modelSel)) || form?.querySelector('select[id^=model_]:not([multiple]),select[id$=_model]:not([multiple])');
        model = mSel?.value || mSel?.selectedOptions?.[0]?.textContent?.trim() || '';
      }
      const urlInp = meta.urlSel ? d.querySelector(meta.urlSel) : null;
      const url = urlInp?.value?.trim() || '';
      return { source, sourceLabel: meta.label, model, url };
    }

    function loadSavedStations() {
      let list = [];
      try {
        const raw = JSON.parse(w.localStorage.getItem(API_STATIONS_KEY) || '[]');
        if (Array.isArray(raw)) list = raw;
      } catch (_) {}
      // Auto-capture current connection if empty
      if (!list.length) {
        const cur = readCurrentHostApi();
        if (cur.source || cur.model) {
          list.push({
            id: 'st_' + Date.now(),
            name: cur.sourceLabel || '当前连接',
            source: cur.source,
            url: cur.url,
            model: cur.model,
            secretId: '',
          });
          saveStationsList(list);
        }
      }
      return list;
    }

    function saveStationsList(list) {
      try {
        w.localStorage.setItem(API_STATIONS_KEY, JSON.stringify(list));
      } catch (_) {}
    }

    async function applySavedStation(st) {
      if (!st) return;
      const x = current(),
        oai = x.c?.chatCompletionSettings,
        meta = SOURCE_META[st.source] || SOURCE_META.custom;

      const mainSel = native('main_api');
      if (mainSel && mainSel.value !== 'openai') {
        mainSel.value = 'openai';
        mainSel.dispatchEvent(new w.Event('change', { bubbles: true }));
      }

      if (meta.urlSel && st.url !== undefined) {
        const uInp = d.querySelector(meta.urlSel);
        if (uInp) {
          uInp.value = st.url || '';
          uInp.dispatchEvent(new w.Event('input', { bubbles: true }));
        }
      }

      const srcSel = native('chat_completion_source');
      if (srcSel && st.source && srcSel.value !== st.source) {
        srcSel.value = st.source;
        srcSel.dispatchEvent(new w.Event('change', { bubbles: true }));
      }

      if (st.model) {
        if (oai && meta.field) oai[meta.field] = st.model;
        if (st.source === 'custom' && native('custom_model_id')) {
          const cInp = native('custom_model_id');
          cInp.value = st.model;
          cInp.dispatchEvent(new w.Event('input', { bubbles: true }));
        }
        const mSel = meta.modelSel ? d.querySelector(meta.modelSel) : null;
        if (mSel) {
          if (!Array.from(mSel.options).some((o) => o.value === st.model)) {
            mSel.append(new w.Option(st.model, st.model));
          }
          mSel.value = st.model;
          mSel.dispatchEvent(new w.Event('change', { bubbles: true }));
        }
      }

      if (st.secretId && meta.secretKey && typeof w.fetch === 'function') {
        try {
          const headers = x.c?.getRequestHeaders?.() || { 'Content-Type': 'application/json' };
          await w.fetch('/api/secrets/rotate', {
            method: 'POST',
            headers,
            body: JSON.stringify({ key: meta.secretKey, id: st.secretId }),
          });
        } catch (_) {}
      }

      native('api_button_openai')?.click();
      pushIslandToast('mint', `已切换 · ${st.name}`, 2200);
      schedulePanel();
    }

    /* --- Persona Reader & Multi-Remark Manager (st-mate + native ST) --- */
    function readPersonasState(x) {
      const pu = x.c?.powerUserSettings || w.power_user || {};
      const personas = pu.personas && typeof pu.personas === 'object' ? pu.personas : {};
      const descs = pu.persona_descriptions && typeof pu.persona_descriptions === 'object' ? pu.persona_descriptions : {};
      const domSelected = d.querySelector('#user_avatar_block .avatar-container.selected')?.getAttribute('data-avatar-id') || '';
      const activeId = String(x.c?.user_avatar || w.user_avatar || pu.user_avatar || domSelected || '').trim();
      const charAvatar = String(x.subject?.avatar || '').trim();

      const ids = new Set([...Object.keys(personas), ...Object.keys(descs)]);
      for (const node of d.querySelectorAll('#user_avatar_block .avatar-container[data-avatar-id]')) {
        ids.add(node.getAttribute('data-avatar-id'));
      }

      const list = [];
      for (const id of ids) {
        if (!id) continue;
        const rec = descs[id] || {};
        const domName = d.querySelector(`#user_avatar_block .avatar-container[data-avatar-id="${CSS.escape(id)}"] .ch_name`)?.textContent?.trim();
        const name = String(personas[id] || domName || x.user || id.replace(/\.[^.]+$/, '')).trim();
        const title = String(rec.title || '').trim();
        const description = id === activeId && native('persona_description')
          ? String(native('persona_description').value ?? rec.description ?? '')
          : String(rec.description ?? '');
        const conns = Array.isArray(rec.connections) ? rec.connections : [];
        const boundToChar = Boolean(charAvatar && conns.some((c) => c?.type === 'character' && c.id === charAvatar));
        list.push({
          id,
          name,
          title,
          description,
          position: rec.position ?? 0,
          boundToChar,
          active: id === activeId,
          thumb: resolvePersonaThumbUrl(x.c, id),
        });
      }
      if (!list.length) {
        list.push({
          id: activeId || 'default.png',
          name: x.user || '我',
          title: '',
          description: native('persona_description')?.value || '',
          position: 0,
          boundToChar: false,
          active: true,
          thumb: '',
        });
      }
      return { list, activeId: activeId || list[0].id, pu };
    }

    function selectPersonaById(id) {
      if (!id) return;
      const tile = d.querySelector(`#user_avatar_block .avatar-container[data-avatar-id="${CSS.escape(id)}"]`);
      if (tile) {
        tile.click();
      } else {
        const x = current(),
          pu = x.c?.powerUserSettings;
        if (pu) {
          pu.user_avatar = id;
          if (pu.personas?.[id]) x.c.name1 = pu.personas[id];
          x.c?.saveSettingsDebounced?.();
        }
      }
      islUI.editingPersonaId = id;
      w.setTimeout(() => {
        refreshBar(false);
        schedulePanel();
      }, 40);
    }

    function toggleBindPersonaToCurrentChar(personaId) {
      const x = current(),
        pu = x.c?.powerUserSettings,
        charAvatar = String(x.subject?.avatar || '').trim();
      if (!pu || !charAvatar || !personaId) return;
      pu.persona_descriptions ||= {};
      const rec = (pu.persona_descriptions[personaId] ||= { description: '', position: 0, connections: [] });
      rec.connections = Array.isArray(rec.connections) ? rec.connections : [];
      const idx = rec.connections.findIndex((c) => c?.type === 'character' && c.id === charAvatar);
      if (idx >= 0) {
        rec.connections.splice(idx, 1);
      } else {
        // Remove char binding from other personas first
        for (const other of Object.values(pu.persona_descriptions)) {
          if (Array.isArray(other?.connections)) {
            other.connections = other.connections.filter((c) => !(c?.type === 'character' && c.id === charAvatar));
          }
        }
        rec.connections.push({ type: 'character', id: charAvatar });
      }
      x.c?.saveSettingsDebounced?.();
      schedulePanel();
    }

    /* --- Character Greetings, V1+V2 Safe Save & Bookshelf Reader (st-mate feature) --- */
    function readCharProfile(x) {
      const ch = x.subject;
      if (!ch || x.group) {
        return {
          valid: false,
          isGroup: x.group,
          name: x.name,
          avatar: '',
          thumb: '',
          bio: x.group ? '群聊会话' : '未选择角色',
          description: '',
          personality: '',
          world: '',
          greetings: [],
        };
      }
      const data = ch.data && typeof ch.data === 'object' ? ch.data : {};
      const firstMes = String(ch.first_mes ?? data.first_mes ?? '');
      const alts = Array.isArray(data.alternate_greetings) ? data.alternate_greetings.map((g) => String(g ?? '')) : [];
      const greetings = [firstMes, ...alts].filter((g, idx) => idx === 0 || g.trim().length > 0);
      const rawNote = String(data.creator_notes || ch.creatorcomment || ch.personality || data.personality || ch.description || data.description || '').trim();
      const firstLine = rawNote.split(/\r?\n/).find((l) => l.trim()) || '点击右上编辑角色设定与绑定';
      return {
        valid: true,
        chid: x.c.characterId,
        charObj: ch,
        name: String(ch.name || data.name || x.name),
        avatar: String(ch.avatar || ''),
        thumb: resolveCharThumbUrl(x.c, ch.avatar),
        bio: firstLine.replace(/^\s*[#>*\-]+\s*/, '').slice(0, 72),
        description: String(ch.description ?? data.description ?? ''),
        personality: String(ch.personality ?? data.personality ?? ''),
        firstMes,
        alts,
        greetings: greetings.length ? greetings : ['（暂无开场白）'],
        world: String(data.extensions?.world || '').trim(),
      };
    }

    function formatGreetingPreview(raw, charName, userName) {
      return String(raw || '')
        .replace(/\{\{char\}\}/gi, charName || '角色')
        .replace(/\{\{user\}\}/gi, userName || '你')
        .replace(/<[^>]+>/g, '')
        .trim();
    }

    async function switchCharacterGreeting(deltaOrIdx, absolute = false) {
      const x = current(),
        prof = readCharProfile(x);
      if (!prof.valid || !prof.greetings.length) return;
      if (islUI.greetCharKey !== x.key) {
        islUI.greetCharKey = x.key;
        const chat0 = x.c.chat?.[0];
        islUI.greetIdx = Number.isInteger(chat0?.swipe_id) ? clamp(chat0.swipe_id, 0, prof.greetings.length - 1) : 0;
      }
      const total = prof.greetings.length;
      islUI.greetIdx = absolute
        ? clamp(deltaOrIdx, 0, total - 1)
        : (islUI.greetIdx + deltaOrIdx + total) % total;

      // Live replace Floor #1 when chat is right at the opening floor!
      const chat = x.c.chat;
      if (Array.isArray(chat) && chat.length === 1 && chat[0] && !chat[0].is_user) {
        const chosen = formatGreetingPreview(prof.greetings[islUI.greetIdx], prof.name, x.user) || prof.greetings[islUI.greetIdx];
        chat[0].swipes = prof.greetings.slice();
        chat[0].swipe_id = islUI.greetIdx;
        chat[0].mes = chosen;
        try {
          if (typeof x.c.updateMessageBlock === 'function') {
            x.c.updateMessageBlock(0, chat[0]);
          } else {
            const domMes = d.querySelector('#chat .mes[mesid="0"] .mes_text');
            if (domMes) domMes.textContent = chosen;
          }
          await x.c.saveChatConditional?.();
        } catch (_) {}
      }
      schedulePanel();
    }

    async function saveCharacterEdits(patch) {
      const x = current(),
        prof = readCharProfile(x),
        ch = prof.charObj;
      if (!prof.valid || !ch) return;
      if (ch.shallow) {
        pushIslandToast('apricot', '角色数据尚在加载，请稍后再试', 2400);
        return;
      }
      const data = ch.data && typeof ch.data === 'object' ? ch.data : {};
      const nextName = patch.name !== undefined ? (String(patch.name).trim() || prof.name) : prof.name;
      const nextDesc = patch.description !== undefined ? String(patch.description) : prof.description;
      const nextPers = patch.personality !== undefined ? String(patch.personality) : prof.personality;
      const nextFirst = patch.first_mes !== undefined ? String(patch.first_mes) : prof.firstMes;
      const nextWorld = patch.world !== undefined ? String(patch.world).trim() : prof.world;

      const payload = {
        avatar: prof.avatar,
        name: nextName,
        description: nextDesc,
        personality: nextPers,
        scenario: String(ch.scenario ?? data.scenario ?? ''),
        first_mes: nextFirst,
        mes_example: String(ch.mes_example ?? data.mes_example ?? ''),
        creatorcomment: String(data.creator_notes ?? ch.creatorcomment ?? ''),
        data: {
          ...data,
          name: nextName,
          description: nextDesc,
          personality: nextPers,
          first_mes: nextFirst,
          extensions: {
            ...(data.extensions || {}),
            world: nextWorld,
          },
        },
      };

      ch.name = nextName;
      ch.description = nextDesc;
      ch.personality = nextPers;
      ch.first_mes = nextFirst;
      ch.data = payload.data;

      if (typeof w.fetch === 'function' && prof.avatar) {
        try {
          const headers = x.c?.getRequestHeaders?.() || { 'Content-Type': 'application/json' };
          await w.fetch('/api/characters/merge-attributes', {
            method: 'POST',
            headers,
            body: JSON.stringify(payload),
          });
        } catch (_) {}
      }
      pushIslandToast('mint', '已保存角色设定', 2000);
      refreshBar(false);
      schedulePanel();
    }

    function readCharacterLibrary(x) {
      const chars = Array.isArray(x.c?.characters) ? x.c.characters : [];
      const bs = x.c?.extensionSettings?.jingdu_bookshelf || {};
      const favMap = bs.favorites && typeof bs.favorites === 'object' ? bs.favorites : {};
      const folders = Array.isArray(bs.organizer?.folders) ? bs.organizer.folders : [];
      const assigns = bs.organizer?.assignments && typeof bs.organizer.assignments === 'object' ? bs.organizer.assignments : {};

      const items = chars.map((ch, idx) => {
        if (!ch) return null;
        const av = String(ch.avatar || '');
        const fav = Boolean(ch.fav || ch.data?.extensions?.fav || favMap[av] || favMap['char:' + av]);
        return {
          chid: idx,
          avatar: av,
          name: String(ch.name || av.replace(/\.[^.]+$/, '') || '角色'),
          thumb: resolveCharThumbUrl(x.c, av),
          lastChat: Number(ch.date_last_chat || 0),
          added: Number(ch.date_added || 0),
          fav,
          folderId: assigns[av] || assigns['char:' + av] || '',
          active: !x.group && String(x.c.characterId) === String(idx),
        };
      }).filter(Boolean);

      const recent = items.slice().sort((a, b) => Number(b.active) - Number(a.active) || b.lastChat - a.lastChat || b.added - a.added);
      return { items, recent, folders };
    }

    function toggleCharFavorite(avatarFile, chid) {
      const x = current();
      if (!x.c) return;
      x.c.extensionSettings ||= {};
      const bs = (x.c.extensionSettings.jingdu_bookshelf ||= { favorites: {}, pinned: [], organizer: { folders: [], assignments: {} } });
      bs.favorites ||= {};
      const cur = Boolean(bs.favorites[avatarFile]);
      if (cur) delete bs.favorites[avatarFile];
      else bs.favorites[avatarFile] = true;
      const ch = x.c.characters?.[chid];
      if (ch) ch.fav = !cur;
      x.c.saveSettingsDebounced?.();
      schedulePanel();
    }

    /* --- Worldbook Direct Module Loader & Editor (st-mate feature) --- */
    async function getWorldInfoModule() {
      if (cachedWorldInfoMod) return cachedWorldInfoMod;
      if (w.__gridMockWorldInfo) return (cachedWorldInfoMod = w.__gridMockWorldInfo);
      worldInfoModPromise ||= import('/scripts/world-info.js')
        .then((m) => (cachedWorldInfoMod = m || null))
        .catch(() => (worldInfoModPromise = null));
      return worldInfoModPromise;
    }

    function listWorldBookNames(x) {
      const mod = cachedWorldInfoMod || w.__gridMockWorldInfo;
      if (Array.isArray(mod?.world_names) && mod.world_names.length) return mod.world_names.slice();
      const sel = native('world_info') || native('character_world');
      if (sel?.options?.length) {
        return Array.from(sel.options)
          .map((o) => o.textContent.trim())
          .filter((n) => n && !/^[-—\s]*none/i.test(n) && n !== '未选择');
      }
      const prof = readCharProfile(x);
      return prof.world ? [prof.world] : [];
    }

    function listActiveGlobalBooks() {
      const mod = cachedWorldInfoMod || w.__gridMockWorldInfo;
      if (Array.isArray(mod?.selected_world_info)) return mod.selected_world_info.slice();
      const sel = native('world_info');
      if (!sel) return [];
      return Array.from(sel.selectedOptions || []).map((o) => o.textContent.trim()).filter(Boolean);
    }

    async function ensureWorldBookLoaded(bookName) {
      if (!bookName) {
        islUI.loadedBookName = '';
        islUI.loadedBookData = null;
        return null;
      }
      if (islUI.loadedBookName === bookName && islUI.loadedBookData) return islUI.loadedBookData;
      islUI.loadingBook = true;
      const mod = await getWorldInfoModule();
      let data = null;
      try {
        if (typeof mod?.loadWorldInfo === 'function') {
          data = await mod.loadWorldInfo(bookName);
        } else if (typeof w.fetch === 'function') {
          const headers = current().c?.getRequestHeaders?.() || { 'Content-Type': 'application/json' };
          const res = await w.fetch('/api/worldinfo/get', {
            method: 'POST',
            headers,
            body: JSON.stringify({ name: bookName }),
          });
          if (res.ok) data = await res.json();
        }
      } catch (_) {}
      islUI.loadingBook = false;
      if (data && typeof data === 'object') {
        data.entries ||= {};
        islUI.loadedBookName = bookName;
        islUI.loadedBookData = data;
      }
      return data;
    }

    async function persistLoadedWorldBook() {
      const name = islUI.loadedBookName,
        data = islUI.loadedBookData;
      if (!name || !data) return;
      const mod = await getWorldInfoModule();
      try {
        if (typeof mod?.saveWorldInfo === 'function') {
          await mod.saveWorldInfo(name, data, true);
        } else if (typeof w.fetch === 'function') {
          const headers = current().c?.getRequestHeaders?.() || { 'Content-Type': 'application/json' };
          await w.fetch('/api/worldinfo/edit', {
            method: 'POST',
            headers,
            body: JSON.stringify({ name, data }),
          });
        }
      } catch (_) {}
    }

    /* =========================================================
       2C. Dynamic Height Measurement & Island Lifecycle
       ========================================================= */
    function measureAndSyncIslandHeight() {
      if (!openMenu) {
        island.style.removeProperty('--isl-open-h');
        return;
      }
      const surf = $('#surface');
      const naturalH = surf.offsetHeight || surf.scrollHeight;
      const maxH = Math.min(w.innerHeight * 0.83, 672);
      const targetH = Math.max(200, Math.min(Math.ceil(naturalH), Math.floor(maxH)));
      island.style.setProperty('--isl-open-h', targetH + 'px');
    }

    function schedulePanel() {
      if (!openMenu || panelFrame || d.hidden) return;
      panelFrame = w.requestAnimationFrame(() => {
        panelFrame = 0;
        if (openMenu) refreshPanel();
      });
    }

    function setOpenMenu(next, forcedSub = null, dir = '') {
      if (!cfg.header || !decks.includes(next)) next = '';
      if (openMenu === 'preset') {
        const sc = $('#isl-preset-entries');
        if (sc) islUI.presetScrollTop = sc.scrollTop;
      }
      w.clearTimeout(releaseTimer);
      watchPanel?.disconnect();
      w.cancelAnimationFrame(panelFrame);
      panelFrame = 0;

      if (openMenu === next && forcedSub === null) return;
      const prevMenu = openMenu;
      openMenu = next;
      if (next && forcedSub !== null) islUI.sub[next] = forcedSub;
      if (dir) islUI.slideDir = dir;
      if (next && next !== prevMenu) {
        islUI.charPersonaPop = false;
        islUI.personaPop = false;
        if (next === 'char' || next === 'persona') islUI.lastRightMod = next;
      }

      host.toggleAttribute('choosing', !!next);
      root.toggleAttribute('data-grid-deck', !!next);
      dismissLayer.hidden = !next;
      $('#surface').inert = !next;
      $('#mini').inert = !!next;
      $('#surface').setAttribute('aria-hidden', String(!next));

      if (!next) {
        islUI.stripOpen = false;
        delete island.dataset.open;
        island.style.removeProperty('--isl-open-h');
        releaseTimer = w.setTimeout(() => {
          $('#isl-stage').replaceChildren();
        }, quiet() ? 0 : 320);
        renderIslandState(false);
        return;
      }

      island.dataset.open = next;
      refreshPanel();

      if (next === 'preset' || next === 'api') {
        const target = next === 'preset' ? preset : apiPane;
        if (target && watchPanel) {
          watchPanel.observe(target, {
            subtree: true,
            childList: true,
            characterData: true,
            attributes: true,
            attributeFilter: ['disabled', 'selected', 'class', 'aria-checked'],
          });
        }
      }
    }

    /* =========================================================
       2D. Render All 6 Minimalist Self-Expanding Modules
       ========================================================= */
    function refreshPanel() {
      if (!openMenu) return;
      const modMeta = MODULES.find((m) => m.id === openMenu) || MODULES[0];
      const sub = islUI.sub[openMenu] || 0;
      const isDeep = Boolean(islUI.deep[openMenu]);

      // 1. Header bar
      put('isl-title-txt', modMeta.title);
      $('#isl-title-chev').innerHTML = symbol('chev');
      $('#isl-title-btn').setAttribute('aria-expanded', String(islUI.stripOpen));
      $('#isl-fold-btn').innerHTML = symbol('close');

      const editBtn = $('#isl-edit-btn');
      const supportsDeep = ['char', 'persona', 'preset'].includes(openMenu) && sub === 0;
      editBtn.hidden = !supportsDeep;
      if (supportsDeep) {
        editBtn.innerHTML = symbol('edit');
        editBtn.setAttribute('aria-pressed', String(isDeep));
      }

      // 2. Optional collapsible top module strip
      const stripEl = $('#isl-mod-strip');
      stripEl.hidden = !islUI.stripOpen;
      if (islUI.stripOpen) {
        stripEl.innerHTML = MODULES.map(
          (m) => `<button type="button" class="${m.id === openMenu ? 'active' : ''}" data-isl-mod="${m.id}">${m.title}</button>`,
        ).join('');
      }

      // 3. Stage content
      const x = current();
      const stage = $('#isl-stage');
      const dirCls = islUI.slideDir;
      islUI.slideDir = '';
      stage.className = dirCls;

      if (openMenu === 'char') renderCharStage(stage, x, sub, isDeep);
      else if (openMenu === 'persona') renderPersonaStage(stage, x, sub, isDeep);
      else if (openMenu === 'preset') renderPresetStage(stage, x, sub, isDeep);
      else if (openMenu === 'api') renderApiStage(stage, x, sub);
      else if (openMenu === 'world') renderWorldStage(stage, x, sub);
      else renderStyleStage(stage, x, sub);

      // 4. Minimal bottom dots (Image 4 style — no text explanations!)
      const dotsEl = $('#isl-dots');
      dotsEl.hidden = modMeta.subs <= 1;
      if (modMeta.subs > 1) {
        dotsEl.innerHTML = Array.from({ length: modMeta.subs }, (_, i) =>
          `<button type="button" class="${i === sub ? 'active' : ''}" data-isl-sub="${i}" aria-label="分页 ${i + 1}"></button>`,
        ).join('');
      }

      measureAndSyncIslandHeight();
    }

    /* --- MODULE 1: 角色 (Exact Image 4 Layout + Self-Expanding Edit + Library) --- */
    function renderCharStage(stage, x, sub, isDeep) {
      const prof = readCharProfile(x);
      const libData = readCharacterLibrary(x);
      const pState = readPersonasState(x);
      const activeP = pState.list.find((p) => p.active) || pState.list[0];

      if (sub === 1) {
        // Sub-view 2: Character Library Gallery
        const q = islUI.charQuery.trim().toLowerCase();
        const filtered = libData.items.filter((it) => {
          if (islUI.charFilter === 'fav' && !it.fav) return false;
          if (islUI.charFilter.startsWith('folder:') && it.folderId !== islUI.charFilter) return false;
          if (q && !it.name.toLowerCase().includes(q)) return false;
          return true;
        });

        stage.innerHTML = `
          <div class="isl-combo-bar">
            <input id="isl-char-q" class="isl-input-pill" type="search" value="${escHtml(islUI.charQuery)}" placeholder="搜索角色..." />
            <button type="button" class="isl-pill-btn primary" data-act="import-char">导入</button>
          </div>
          <div style="display:flex;gap:6px;overflow-x:auto;scrollbar-width:none">
            <button type="button" class="isl-pill-btn ${islUI.charFilter === 'all' ? 'primary' : ''}" style="height:28px;font-size:12px" data-c-flt="all">全部 ${libData.items.length}</button>
            <button type="button" class="isl-pill-btn ${islUI.charFilter === 'fav' ? 'primary' : ''}" style="height:28px;font-size:12px" data-c-flt="fav">收藏</button>
            ${libData.folders.map((f) => `<button type="button" class="isl-pill-btn ${islUI.charFilter === f.id ? 'primary' : ''}" style="height:28px;font-size:12px" data-c-flt="${escHtml(f.id)}">${escHtml(f.name)}</button>`).join('')}
          </div>
          <div class="isl-scroll" style="max-height:368px">
            <div class="char-grid-3">
              ${filtered.map((it) => `
                <button type="button" class="char-tile" data-pick-chid="${it.chid}">
                  <div class="char-tile-box">
                    <span>${escHtml(Array.from(it.name)[0] || '·')}</span>
                    ${it.thumb ? `<img src="${escHtml(it.thumb)}" alt="" onerror="this.remove()" />` : ''}
                    ${it.active ? `<span class="char-tile-check">${symbol('check')}</span>` : ''}
                    <span class="char-tile-star ${it.fav ? 'on' : ''}" data-star-av="${escHtml(it.avatar)}" data-star-chid="${it.chid}">★</span>
                  </div>
                  <span class="char-tile-name">${escHtml(it.name)}</span>
                </button>
              `).join('') || '<div style="grid-column:1/-1;padding:24px 0;text-align:center;color:var(--isl-sub);font-size:13px">暂无角色</div>'}
            </div>
          </div>
        `;
        return;
      }

      // Sub-view 1: Exact Image 4 Layout!
      if (islUI.greetCharKey !== x.key) {
        islUI.greetCharKey = x.key;
        const chat0 = x.c.chat?.[0];
        islUI.greetIdx = Number.isInteger(chat0?.swipe_id) ? clamp(chat0.swipe_id, 0, Math.max(0, prof.greetings.length - 1)) : 0;
      }
      const gTotal = Math.max(1, prof.greetings.length);
      const gIdx = clamp(islUI.greetIdx, 0, gTotal - 1);
      const greetPreview = prof.valid
        ? formatGreetingPreview(prof.greetings[gIdx], prof.name, activeP?.name || x.user)
        : '选择角色后即可在此预览或切换开场白。';
      const pLabel = activeP ? (activeP.title ? `${activeP.name} · ${activeP.title}` : activeP.name) : x.user;

      const heroHTML = `
        <div class="char-hero">
          <div class="char-portrait">
            <span>${escHtml(Array.from(prof.name || '·')[0])}</span>
            ${prof.thumb ? `<img src="${escHtml(prof.thumb)}" alt="" onerror="this.remove()" />` : ''}
          </div>
          <div class="char-summary">
            <strong class="char-name">${escHtml(prof.name)}</strong>
            <div class="char-bio">${escHtml(prof.bio)}</div>
            <button type="button" class="persona-mini-pill" data-act="tog-char-persona">
              <span class="mini-av">
                <span>${escHtml(Array.from(activeP?.name || '我')[0])}</span>
                ${activeP?.thumb ? `<img src="${escHtml(activeP.thumb)}" alt="" onerror="this.remove()" />` : ''}
              </span>
              <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escHtml(pLabel)}</span>
              ${symbol('chev')}
            </button>
          </div>
        </div>
      `;

      const popHTML = islUI.charPersonaPop ? `
        <div class="isl-popover">
          ${pState.list.map((p) => `
            <div class="isl-pop-item ${p.active ? 'active' : ''}">
              <button type="button" style="flex:1;display:flex;align-items:center;gap:8px;min-width:0;text-align:left" data-pick-persona="${escHtml(p.id)}">
                <span class="isl-li-av" style="width:26px;height:26px;font-size:11px">
                  <span>${escHtml(Array.from(p.name)[0])}</span>
                  ${p.thumb ? `<img src="${escHtml(p.thumb)}" alt="" onerror="this.remove()" />` : ''}
                </span>
                <span style="font-size:12.5px;font-weight:580;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escHtml(p.name)}${p.title ? ` · ${escHtml(p.title)}` : ''}</span>
              </button>
              ${prof.valid ? `<button type="button" class="isl-tag ${p.boundToChar ? 'ok' : ''}" data-bind-p-char="${escHtml(p.id)}">${p.boundToChar ? '已绑' : '绑定'}</button>` : ''}
            </div>
          `).join('')}
        </div>
      ` : '';

      if (!isDeep) {
        const top3 = libData.recent.slice(0, 3);
        stage.innerHTML = `
          ${heroHTML}
          ${popHTML}
          <div class="isl-well">
            <div class="isl-sec-head">
              <strong>开场白</strong>
              <div class="greet-stepper">
                <button type="button" data-greet-step="-1" aria-label="上一条">${symbol('left')}</button>
                <span>${gIdx + 1} / ${gTotal}</span>
                <button type="button" data-greet-step="1" aria-label="下一条">${symbol('right')}</button>
              </div>
            </div>
            <div class="greet-text">${escHtml(greetPreview || '（空）')}</div>
          </div>
          ${top3.length ? `
            <div style="display:flex;flex-direction:column;gap:9px">
              <div class="isl-sec-head">
                <strong>最近角色</strong>
                <button type="button" class="isl-link-btn" data-isl-sub="1"><span>角色库</span>${symbol('right')}</button>
              </div>
              <div class="char-grid-3">
                ${top3.map((it) => `
                  <button type="button" class="char-tile" data-pick-chid="${it.chid}">
                    <div class="char-tile-box">
                      <span>${escHtml(Array.from(it.name)[0] || '·')}</span>
                      ${it.thumb ? `<img src="${escHtml(it.thumb)}" alt="" onerror="this.remove()" />` : ''}
                      ${it.active ? `<span class="char-tile-check">${symbol('check')}</span>` : ''}
                    </div>
                    <span class="char-tile-name">${escHtml(it.name)}</span>
                  </button>
                `).join('')}
              </div>
            </div>
          ` : ''}
        `;
        return;
      }

      // Stage-2 Self-Expanded Deep Character Edit inside Island!
      const books = listWorldBookNames(x);
      const presetSel = native('settings_preset_openai');
      const presetNames = presetSel ? Array.from(presetSel.options).map((o) => o.textContent.trim()).filter(Boolean) : [];
      const boundPr = getBoundPresetForKey(x.key);
      const fieldVal = islUI.charEditField === 'personality'
        ? prof.personality
        : islUI.charEditField === 'first_mes'
          ? prof.firstMes
          : prof.description;

      stage.innerHTML = `
        <div class="isl-scroll" style="max-height:510px;gap:12px">
          ${heroHTML}
          ${popHTML}
          <div class="isl-well tight">
            <label class="isl-row">
              <span class="isl-row-meta">名称</span>
              <input id="isl-ch-name" type="text" value="${escHtml(prof.name)}" style="border:none;background:none;text-align:right;font-size:13.5px;font-weight:600;color:var(--isl-ink);outline:none;width:65%" />
            </label>
            <label class="isl-pick">
              <span class="isl-row-meta">角色世界书</span>
              <span class="isl-pick-val"><span>${escHtml(prof.world || '未绑定')}</span>${symbol('chev')}</span>
              <select id="isl-ch-world">
                <option value="">未绑定</option>
                ${books.map((b) => `<option value="${escHtml(b)}" ${b === prof.world ? 'selected' : ''}>${escHtml(b)}</option>`).join('')}
              </select>
            </label>
            <label class="isl-pick">
              <span class="isl-row-meta">专属预设</span>
              <span class="isl-pick-val"><span>${escHtml(boundPr || '跟随全局')}</span>${symbol('chev')}</span>
              <select id="isl-ch-preset">
                <option value="">跟随全局</option>
                ${presetNames.map((p) => `<option value="${escHtml(p)}" ${p === boundPr ? 'selected' : ''}>${escHtml(p)}</option>`).join('')}
              </select>
            </label>
          </div>

          <div style="display:flex;align-items:center;justify-content:space-between">
            <div class="isl-seg">
              <button type="button" class="${islUI.charEditField === 'description' ? 'active' : ''}" data-ch-fld="description">设定</button>
              <button type="button" class="${islUI.charEditField === 'personality' ? 'active' : ''}" data-ch-fld="personality">性格</button>
              <button type="button" class="${islUI.charEditField === 'first_mes' ? 'active' : ''}" data-ch-fld="first_mes">首楼</button>
            </div>
            <span class="isl-row-meta">${fieldVal.length} 字</span>
          </div>

          <textarea id="isl-ch-text" class="isl-textarea" placeholder="输入角色设定...">${escHtml(fieldVal)}</textarea>

          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
            <button type="button" class="isl-pill-btn" data-act="open-native-char">原生页</button>
            <button type="button" class="isl-pill-btn primary" data-act="save-char-edit">保存</button>
          </div>
        </div>
      `;
    }

    /* --- MODULE 2: 人设 (Quick Switch + Self-Expanded Edit + Image 3 Directory) --- */
    function renderPersonaStage(stage, x, sub, isDeep) {
      const pState = readPersonasState(x);
      if (!islUI.editingPersonaId || !pState.list.some((p) => p.id === islUI.editingPersonaId)) {
        islUI.editingPersonaId = pState.activeId;
      }
      const curP = pState.list.find((p) => p.id === islUI.editingPersonaId) || pState.list[0];

      if (sub === 1) {
        // Sub-view 2: Image 3 "Invite Teammates" Style Directory & Quick Create
        const q = islUI.personaQuery.trim().toLowerCase();
        const filtered = pState.list.filter((p) => !q || `${p.name} ${p.title} ${p.description}`.toLowerCase().includes(q));

        stage.innerHTML = `
          <div class="isl-combo-bar">
            <input id="isl-p-query" class="isl-input-pill" type="text" value="${escHtml(islUI.personaQuery)}" placeholder="搜索或输入新人设名..." />
            <button type="button" class="isl-pill-btn primary" data-act="create-persona">新建</button>
          </div>
          <div class="isl-scroll" style="max-height:360px">
            ${filtered.map((p) => `
              <div class="isl-list-item">
                <button type="button" class="isl-li-left" data-pick-persona="${escHtml(p.id)}">
                  <span class="isl-li-av">
                    <span>${escHtml(Array.from(p.name)[0] || '·')}</span>
                    ${p.thumb ? `<img src="${escHtml(p.thumb)}" alt="" onerror="this.remove()" />` : ''}
                  </span>
                  <span class="isl-li-txt">
                    <span class="isl-li-name">
                      <span>${escHtml(p.name)}</span>
                      ${p.title ? `<span class="isl-tag">${escHtml(p.title)}</span>` : ''}
                    </span>
                    <span class="isl-li-sub">${escHtml(p.description.replace(/\s+/g, ' ').slice(0, 40) || '暂无描述')}</span>
                  </span>
                </button>
                <div style="display:flex;align-items:center;gap:6px;flex:none">
                  ${p.active ? '<span style="font-size:12px;font-weight:620;color:var(--isl-ok)">当前</span>' : ''}
                  <button type="button" class="isl-icon-btn" style="width:28px;height:28px" data-edit-persona="${escHtml(p.id)}">${symbol('edit')}</button>
                </div>
              </div>
            `).join('')}
          </div>
        `;
        return;
      }

      // Sub-view 1: Current Persona Card (Quick Preview <-> Deep Editor)
      const headHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px">
          <div style="display:flex;align-items:center;gap:12px;min-width:0">
            <span class="isl-li-av" style="width:48px;height:48px;font-size:16px">
              <span>${escHtml(Array.from(curP.name)[0] || '·')}</span>
              ${curP.thumb ? `<img src="${escHtml(curP.thumb)}" alt="" onerror="this.remove()" />` : ''}
            </span>
            <div style="min-width:0;display:flex;flex-direction:column;gap:2px">
              <div style="display:flex;align-items:baseline;gap:6px">
                <strong style="font-size:17px;font-weight:680;color:var(--isl-ink)">${escHtml(curP.name)}</strong>
                ${curP.title ? `<span style="font-size:12.5px;color:var(--isl-sub)">${escHtml(curP.title)}</span>` : ''}
              </div>
              <span class="isl-row-meta">${curP.description.length} 字${curP.boundToChar ? ' · 已绑当前角色' : ''}</span>
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:6px;flex:none">
            ${curP.active
              ? `<span class="isl-tag ok">当前</span>`
              : `<button type="button" class="isl-pill-btn primary" style="height:28px;padding:0 11px;font-size:12px" data-pick-persona="${escHtml(curP.id)}">启用</button>`}
            <button type="button" class="isl-icon-btn" style="background:var(--isl-well);width:30px;height:30px" data-act="tog-p-pop">${symbol('chev')}</button>
          </div>
        </div>
      `;

      const popHTML = islUI.personaPop ? `
        <div class="isl-popover">
          ${pState.list.map((p) => `
            <button type="button" class="isl-pop-item ${p.id === curP.id ? 'active' : ''}" data-pick-persona="${escHtml(p.id)}">
              <span style="display:flex;align-items:center;gap:8px;min-width:0">
                <span class="isl-li-av" style="width:26px;height:26px;font-size:11px">
                  <span>${escHtml(Array.from(p.name)[0])}</span>
                  ${p.thumb ? `<img src="${escHtml(p.thumb)}" alt="" onerror="this.remove()" />` : ''}
                </span>
                <span style="font-size:12.5px;font-weight:580;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escHtml(p.name)}${p.title ? ` (${escHtml(p.title)})` : ''}</span>
              </span>
              ${p.active ? '<span class="isl-mode-dot"></span>' : ''}
            </button>
          `).join('')}
        </div>
      ` : '';

      if (!isDeep) {
        stage.innerHTML = `
          ${headHTML}
          ${popHTML}
          <div class="isl-well" style="cursor:pointer" data-act="expand-deep">
            <div class="greet-text" style="-webkit-line-clamp:4">${escHtml(curP.description || '点击此处输入用户人设描述...')}</div>
          </div>
        `;
        return;
      }

      const posSel = native('persona_description_position');
      const posOpts = posSel?.options?.length
        ? Array.from(posSel.options).map((o) => ({ val: o.value, label: o.textContent.trim(), sel: o.selected }))
        : [
            { val: '0', label: '提示词管理器中', sel: true },
            { val: '2', label: '角色定义之前', sel: false },
            { val: '3', label: '角色定义之后', sel: false },
          ];

      stage.innerHTML = `
        <div class="isl-scroll" style="max-height:500px;gap:12px">
          ${headHTML}
          ${popHTML}
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
            <input id="isl-p-name" class="isl-input-pill" style="height:35px" type="text" value="${escHtml(curP.name)}" placeholder="名称" />
            <input id="isl-p-remark" class="isl-input-pill" style="height:35px" type="text" value="${escHtml(curP.title)}" placeholder="备注 (区分同名)" />
          </div>
          <textarea id="isl-p-desc" class="isl-textarea" placeholder="人设设定内容...">${escHtml(curP.description)}</textarea>
          <div class="isl-well tight">
            <label class="isl-pick">
              <span class="isl-row-meta">插入位置</span>
              <span class="isl-pick-val"><span>${escHtml(posOpts.find((o) => o.sel)?.label || posOpts[0].label)}</span>${symbol('chev')}</span>
              <select id="isl-p-pos">
                ${posOpts.map((o) => `<option value="${escHtml(o.val)}" ${o.sel ? 'selected' : ''}>${escHtml(o.label)}</option>`).join('')}
              </select>
            </label>
            ${x.subject && !x.group ? `
              <div class="isl-row">
                <span class="isl-row-meta">绑定至当前角色 (${escHtml(x.name)})</span>
                <button type="button" class="isl-sw" role="switch" aria-checked="${curP.boundToChar}" data-bind-p-char="${escHtml(curP.id)}"></button>
              </div>
            ` : ''}
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
            <div style="display:flex;gap:6px">
              <button type="button" class="isl-pill-btn" data-act="dup-persona">复制</button>
              <button type="button" class="isl-pill-btn" data-act="open-native-persona">原生页</button>
            </div>
            <button type="button" class="isl-pill-btn primary" data-act="save-persona">保存</button>
          </div>
        </div>
      `;
    }

    /* --- MODULE 3: 预设 (Preset Switch + Auto-Bind + Scrollable Inline-Editable Entries + Params) --- */
    function renderPresetStage(stage, x, sub, isDeep) {
      const main = native('main_api');
      const isOai = !main || main.value === 'openai';
      const picker = isOai ? native('settings_preset_openai') : null;
      const curName = activePresetLabel() || '默认预设';
      const boundPr = getBoundPresetForKey(x.key);
      const isBoundHere = Boolean(x.key && boundPr && boundPr === curName);

      if (sub === 1) {
        // Sub-view 2: Clean Generation Parameters (st-mate quick tiers!)
        const oai = x.c?.chatCompletionSettings || {};
        const curCtx = Number(native('openai_max_context')?.value || oai.openai_max_context || 65536);
        const curMax = Number(native('openai_max_tokens')?.value || oai.openai_max_tokens || 4096);
        const curTemp = Number(native('temp_openai')?.value || oai.temp_openai || 0.85);
        const streamOn = native('stream_toggle') ? native('stream_toggle').checked : oai.stream_openai !== false;

        const ctxTiers = [
          ['32K', 32768],
          ['64K', 65536],
          ['128K', 128000],
          ['200K', 200000],
          ['1M', 1000000],
        ];
        const maxTiers = [
          ['2K', 2048],
          ['4K', 4096],
          ['8K', 8192],
          ['16K', 16384],
        ];

        stage.innerHTML = `
          <div class="isl-well">
            <div class="isl-sec-head">
              <strong>上下文</strong>
              <span class="isl-row-meta">${curCtx.toLocaleString()}</span>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              ${ctxTiers.map(([lbl, val]) => `<button type="button" class="isl-pill-btn ${Math.abs(curCtx - val) < 1500 ? 'primary' : ''}" style="flex:1;height:30px;padding:0 8px;background:${Math.abs(curCtx - val) < 1500 ? '' : 'var(--isl-in)'}" data-set-ctx="${val}">${lbl}</button>`).join('')}
            </div>
          </div>

          <div class="isl-well">
            <div class="isl-sec-head">
              <strong>回复上限</strong>
              <span class="isl-row-meta">${curMax.toLocaleString()}</span>
            </div>
            <div style="display:flex;gap:6px">
              ${maxTiers.map(([lbl, val]) => `<button type="button" class="isl-pill-btn ${Math.abs(curMax - val) < 300 ? 'primary' : ''}" style="flex:1;height:30px;padding:0 8px;background:${Math.abs(curMax - val) < 300 ? '' : 'var(--isl-in)'}" data-set-max="${val}">${lbl}</button>`).join('')}
            </div>
          </div>

          <div class="isl-well tight">
            <div class="isl-row" style="flex-direction:column;align-items:stretch;justify-content:center;gap:6px;padding:10px 0">
              <div style="display:flex;justify-content:space-between">
                <span class="isl-row-title">温度</span>
                <span class="isl-row-meta" id="isl-temp-val">${curTemp.toFixed(2)}</span>
              </div>
              <input id="isl-temp-rng" type="range" min="0" max="2" step="0.05" value="${curTemp}" />
            </div>
            <div class="isl-row">
              <span class="isl-row-title">流式输出</span>
              <button type="button" class="isl-sw" role="switch" aria-checked="${streamOn}" data-act="tog-stream"></button>
            </div>
          </div>
        `;
        return;
      }

      // Sub-view 1: Preset Switcher + Actions + Scrollable Entries Well
      const opts = picker?.options?.length
        ? Array.from(picker.options).map((o, idx) => `<option value="${escHtml(o.value)}" ${idx === picker.selectedIndex ? 'selected' : ''}>${escHtml(o.label || o.textContent)}</option>`).join('')
        : `<option>${escHtml(curName)}</option>`;

      const listDom = isOai ? native('completion_prompt_manager_list') : null;
      const domRows = listDom
        ? Array.from(listDom.querySelectorAll('li.completion_prompt_manager_prompt')).filter(
            (r) =>
              !r.closest('.bai-bai-preset-global-library,.bai-bai-preset-global-library-list,.ui-sortable-helper,.sortable-ghost') &&
              !r.querySelector('.bai-bai-preset-favorite-row-marker'),
          )
        : [];

      let enabledCount = 0;
      const parsedRows = domRows.map((row, idx) => {
        const toggle = row.querySelector('.prompt-manager-toggle-action,.prompt_manager_prompt_controls .fa-toggle-on,.prompt_manager_prompt_controls .fa-toggle-off');
        const enabled = !row.classList.contains('completion_prompt_manager_prompt_disabled') && !toggle?.classList.contains('fa-toggle-off');
        if (enabled) enabledCount++;
        const cell = row.querySelector('.completion_prompt_manager_prompt_name');
        const label = cell?.dataset.pmName || cell?.textContent?.trim() || '条目';
        const pmId = row.dataset.pmIdentifier || cell?.dataset.pmIdentifier || String(idx);
        const tk = row.querySelector('.prompt_manager_prompt_tokens')?.textContent?.trim() || '';
        return { row, toggle, enabled, label, pmId, tk, idx };
      });

      const visibleRows = islUI.onlyActiveEntries ? parsedRows.filter((r) => r.enabled) : parsedRows;
      const promptsArr = Array.isArray(x.c?.chatCompletionSettings?.prompts) ? x.c.chatCompletionSettings.prompts : [];

      stage.innerHTML = `
        <div class="isl-well" style="padding:12px 15px;gap:10px">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
            <label class="isl-pick" style="min-height:28px;flex:1;min-width:0">
              <strong style="font-size:16px;font-weight:680;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escHtml(curName)}</strong>
              ${symbol('chev')}
              <select id="isl-pick-preset" ${picker ? '' : 'disabled'}>${opts}</select>
            </label>
            ${x.key ? `<button type="button" class="isl-tag ${isBoundHere ? 'ok' : ''}" style="padding:4px 9px" data-act="bind-preset-char">${isBoundHere ? '已绑角色' : '绑角色'}</button>` : ''}
          </div>
          <div style="display:flex;gap:6px">
            <button type="button" class="isl-pill-btn primary" style="flex:1;height:32px" data-preset-op="update">保存</button>
            <button type="button" class="isl-pill-btn" style="flex:1;height:32px;background:var(--isl-in)" data-preset-op="import">导入</button>
            <button type="button" class="isl-pill-btn" style="flex:1;height:32px;background:var(--isl-in)" data-preset-op="export">导出</button>
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:8px">
          <div class="isl-sec-head">
            <strong>条目 <span style="font-weight:500;color:var(--isl-sub);font-size:12px;margin-left:4px">${enabledCount} / ${parsedRows.length}</span></strong>
            <button type="button" class="isl-link-btn" data-act="tog-only-active">${islUI.onlyActiveEntries ? '全部' : '仅启用'}</button>
          </div>

          <div id="isl-preset-entries" class="isl-well tight isl-scroll" style="max-height:${isDeep ? '360px' : '226px'}">
            ${visibleRows.map((item) => {
              const isEd = islUI.editingPromptId === item.pmId;
              const promptObj = promptsArr.find((p) => p && String(p.identifier) === String(item.pmId));
              return `
                <div style="display:flex;flex-direction:column;border-bottom:1px solid var(--isl-line)">
                  <div class="isl-row" style="border-top:none">
                    <button type="button" class="isl-row-title ${item.enabled ? '' : 'off'}" data-pm-edit="${escHtml(item.pmId)}" data-pm-idx="${item.idx}">${escHtml(item.label)}</button>
                    ${item.tk ? `<span class="isl-row-meta">${escHtml(item.tk)}</span>` : ''}
                    <button type="button" class="isl-sw" role="switch" aria-checked="${item.enabled}" data-pm-tog="${item.idx}"></button>
                  </div>
                  ${isEd && promptObj ? `
                    <div style="padding:0 0 10px;display:flex;flex-direction:column;gap:7px">
                      <textarea class="isl-textarea" style="background:var(--isl-in);min-height:96px" data-pm-ta="${escHtml(item.pmId)}">${escHtml(promptObj.content || '')}</textarea>
                      <div style="display:flex;justify-content:flex-end;gap:6px">
                        <button type="button" class="isl-pill-btn" style="height:27px;font-size:11.5px" data-pm-native="${item.idx}">原生框</button>
                        <button type="button" class="isl-pill-btn primary" style="height:27px;font-size:11.5px" data-pm-save="${escHtml(item.pmId)}">完成</button>
                      </div>
                    </div>
                  ` : ''}
                </div>
              `;
            }).join('') || '<div style="padding:18px 4px;text-align:center;color:var(--isl-sub);font-size:12.5px">暂无可显示条目</div>'}
          </div>
        </div>
      `;

      const sc = $('#isl-preset-entries');
      if (sc && islUI.presetScrollTop) sc.scrollTop = islUI.presetScrollTop;
    }

    /* --- MODULE 4: API (Saved Profiles + Source/Model + Connect + Custom Setup) --- */
    function renderApiStage(stage, x, sub) {
      const stations = loadSavedStations();
      const curHost = readCurrentHostApi();

      if (sub === 1) {
        // Sub-view 2: Save / Add Station & Secret Key
        const dft = islUI.stationDraft;
        const srcSel = native('chat_completion_source');
        const srcOpts = srcSel?.options?.length
          ? Array.from(srcSel.options).map((o) => ({ val: o.value, label: o.textContent.trim() }))
          : Object.entries(SOURCE_META).map(([k, v]) => ({ val: k, label: v.label }));
        const curSrc = dft.source || curHost.source || 'custom';

        stage.innerHTML = `
          <div class="isl-well tight">
            <label class="isl-row">
              <span class="isl-row-meta">名称</span>
              <input id="isl-st-name" type="text" value="${escHtml(dft.name)}" placeholder="如：主力 OpenRouter" style="border:none;background:none;text-align:right;font-size:13px;color:var(--isl-ink);outline:none;width:68%" />
            </label>
            <label class="isl-pick">
              <span class="isl-row-meta">来源</span>
              <span class="isl-pick-val"><span>${escHtml(srcOpts.find((s) => s.val === curSrc)?.label || curSrc)}</span>${symbol('chev')}</span>
              <select id="isl-st-src">
                ${srcOpts.map((s) => `<option value="${escHtml(s.val)}" ${s.val === curSrc ? 'selected' : ''}>${escHtml(s.label)}</option>`).join('')}
              </select>
            </label>
            <label class="isl-row">
              <span class="isl-row-meta">地址</span>
              <input id="isl-st-url" type="url" value="${escHtml(dft.url || curHost.url)}" placeholder="https://.../v1 (官方直连可留空)" style="border:none;background:none;text-align:right;font-size:13px;color:var(--isl-ink);outline:none;width:72%" />
            </label>
            <label class="isl-row">
              <span class="isl-row-meta">密钥</span>
              <input id="isl-st-key" type="password" value="${escHtml(dft.key)}" placeholder="留空则沿用已存密钥" style="border:none;background:none;text-align:right;font-size:13px;color:var(--isl-ink);outline:none;width:68%" />
            </label>
            <label class="isl-row">
              <span class="isl-row-meta">模型</span>
              <input id="isl-st-model" type="text" value="${escHtml(dft.model || curHost.model)}" placeholder="如 claude-3-7-sonnet" style="border:none;background:none;text-align:right;font-size:13px;color:var(--isl-ink);outline:none;width:68%" />
            </label>
          </div>
          <button type="button" class="isl-pill-btn primary" style="width:100%;height:40px" data-act="save-new-station">保存并连接</button>
        `;
        return;
      }

      // Sub-view 1: Quick Saved Stations + Live Source / Model / Connect
      const mainSel = native('main_api');
      const isOai = !mainSel || mainSel.value === 'openai';
      const srcSel = isOai ? native('chat_completion_source') : null;
      const form = Array.from(apiPane?.querySelectorAll('#openai_api form[data-source]') || []).find((f) =>
        f.dataset.source.split(',').map((v) => v.trim()).includes(srcSel?.value),
      );
      const modelSel = form?.querySelector('select[id^=model_]:not([multiple]),select[id$=_model]:not([multiple])');
      const statusTxt = (isOai && apiPane?.querySelector('#openai_api .online_status_text')?.textContent?.trim()) || '';
      const isOnline = /valid|connected|online|已连接|成功/i.test(statusTxt) || Boolean(curHost.model);

      const renderSelectOpts = (sel, fallback) =>
        sel?.options?.length
          ? Array.from(sel.options).map((o, i) => `<option value="${escHtml(o.value)}" ${i === sel.selectedIndex ? 'selected' : ''}>${escHtml(o.label || o.textContent)}</option>`).join('')
          : `<option>${escHtml(fallback)}</option>`;

      stage.innerHTML = `
        <div style="display:flex;flex-direction:column;gap:7px">
          <div class="isl-sec-head">
            <strong>配置</strong>
            <div style="display:flex;gap:10px">
              <button type="button" class="isl-link-btn" data-act="snap-station">存当前</button>
              <button type="button" class="isl-link-btn" data-isl-sub="1">新建 ${symbol('plus')}</button>
            </div>
          </div>
          <div class="isl-scroll" style="max-height:132px">
            ${stations.map((st) => {
              const matched = st.source === curHost.source && (!st.model || st.model === curHost.model);
              return `
                <div class="isl-list-item" style="padding:7px 2px">
                  <button type="button" class="isl-li-left" data-apply-st="${escHtml(st.id)}">
                    <span class="isl-mode-dot" style="background:${matched ? 'var(--isl-ok)' : 'var(--isl-muted)'}"></span>
                    <span class="isl-li-txt">
                      <span class="isl-li-name">${escHtml(st.name)}</span>
                      <span class="isl-li-sub">${escHtml(st.model || st.source)}</span>
                    </span>
                  </button>
                  <div style="display:flex;align-items:center;gap:6px">
                    ${matched ? '<span style="font-size:12px;font-weight:600;color:var(--isl-ok)">当前</span>' : ''}
                    ${stations.length > 1 ? `<button type="button" class="isl-icon-btn" style="width:24px;height:24px;color:var(--isl-muted)" data-del-st="${escHtml(st.id)}">${symbol('close')}</button>` : ''}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <div class="isl-well tight">
          <label class="isl-pick">
            <span class="isl-row-meta">接口</span>
            <span class="isl-pick-val"><span>${escHtml(mainSel?.selectedOptions?.[0]?.textContent?.trim() || '聊天补全')}</span>${symbol('chev')}</span>
            <select id="isl-api-main" ${mainSel ? '' : 'disabled'}>${renderSelectOpts(mainSel, '聊天补全')}</select>
          </label>
          <label class="isl-pick">
            <span class="isl-row-meta">来源</span>
            <span class="isl-pick-val"><span>${escHtml(curHost.sourceLabel || 'OpenRouter')}</span>${symbol('chev')}</span>
            <select id="isl-api-src" ${srcSel ? '' : 'disabled'}>${renderSelectOpts(srcSel, curHost.sourceLabel)}</select>
          </label>
          <label class="isl-pick">
            <span class="isl-row-meta">模型</span>
            <span class="isl-pick-val"><span>${escHtml(curHost.model || '选择模型')}</span>${symbol('chev')}</span>
            <select id="isl-api-model" ${modelSel ? '' : 'disabled'}>${renderSelectOpts(modelSel, curHost.model || '选择模型')}</select>
          </label>
        </div>

        <div style="display:flex;gap:8px">
          <button type="button" class="isl-pill-btn" style="height:40px;padding:0 14px" data-act="open-native-api">完整页</button>
          <button type="button" class="isl-pill-btn primary" style="flex:1;height:40px" data-act="connect-api">
            <span>连接</span>
            ${statusTxt ? `<span style="font-size:11px;opacity:.75;font-weight:450">· ${escHtml(isOnline ? '已就绪' : statusTxt.slice(0, 10))}</span>` : ''}
          </button>
        </div>
      `;
    }

    /* --- MODULE 5: 世界书 (Active Books + Direct Entry Mode/Switch/Edit) --- */
    function renderWorldStage(stage, x, sub) {
      getWorldInfoModule().then(() => {
        if (openMenu === 'world' && !islUI.loadedBookData && !islUI.loadingBook) {
          const prof = readCharProfile(x);
          const names = listWorldBookNames(x);
          const target = islUI.activeBookName || prof.world || listActiveGlobalBooks()[0] || names[0] || '';
          if (target) {
            islUI.activeBookName = target;
            ensureWorldBookLoaded(target).then(() => schedulePanel());
          }
        }
      });

      const prof = readCharProfile(x);
      const allBooks = listWorldBookNames(x);
      const globalActives = listActiveGlobalBooks();
      const curBook = islUI.activeBookName || prof.world || globalActives[0] || allBooks[0] || '';

      if (curBook && islUI.loadedBookName !== curBook && !islUI.loadingBook) {
        ensureWorldBookLoaded(curBook).then(() => schedulePanel());
      }

      if (sub === 1) {
        // Sub-view 2: Global Active Books Multi-Toggle & New Entry
        stage.innerHTML = `
          <div class="isl-sec-head">
            <strong>全局启用世界书</strong>
            <button type="button" class="isl-link-btn" data-act="open-native-world">原生页 ${symbol('right')}</button>
          </div>
          <div class="isl-well tight isl-scroll" style="max-height:290px">
            ${allBooks.map((b) => {
              const on = globalActives.includes(b) || prof.world === b;
              return `
                <div class="isl-row">
                  <button type="button" class="isl-row-title" data-pick-wbook="${escHtml(b)}">
                    ${escHtml(b)}
                    ${prof.world === b ? '<span class="isl-tag ok" style="margin-left:6px">角色书</span>' : ''}
                  </button>
                  <button type="button" class="isl-sw" role="switch" aria-checked="${on}" data-tog-gbook="${escHtml(b)}"></button>
                </div>
              `;
            }).join('') || '<div style="padding:18px;text-align:center;color:var(--isl-sub);font-size:13px">暂无世界书</div>'}
          </div>
          ${curBook ? `<button type="button" class="isl-pill-btn primary" style="width:100%;height:38px" data-act="add-wi-entry">在《${escHtml(curBook)}》新建条目</button>` : ''}
        `;
        return;
      }

      // Sub-view 1: Selected Book Entries + Inline Edit
      const entriesObj = islUI.loadedBookData?.entries || {};
      const entries = Object.entries(entriesObj).map(([k, v]) => ({
        uid: String(v?.uid ?? k),
        rawKey: k,
        comment: String(v?.comment || (Array.isArray(v?.key) ? v.key[0] : '') || '未命名条目'),
        keys: Array.isArray(v?.key) ? v.key.join(', ') : '',
        content: String(v?.content || ''),
        constant: Boolean(v?.constant),
        enabled: !v?.disable,
        depth: Number(v?.depth ?? 4),
      }));

      const isCharBook = Boolean(prof.valid && curBook && prof.world === curBook);

      stage.innerHTML = `
        <div class="isl-well" style="padding:11px 15px">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
            <label class="isl-pick" style="min-height:28px;flex:1;min-width:0">
              <strong style="font-size:15.5px;font-weight:670;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escHtml(curBook || '未选择世界书')}</strong>
              ${symbol('chev')}
              <select id="isl-wi-book">
                ${allBooks.map((b) => `<option value="${escHtml(b)}" ${b === curBook ? 'selected' : ''}>${escHtml(b)}</option>`).join('')}
              </select>
            </label>
            ${prof.valid && curBook ? `<button type="button" class="isl-tag ${isCharBook ? 'ok' : ''}" style="padding:4px 9px" data-act="bind-wi-char">${isCharBook ? '已绑角色' : '绑角色'}</button>` : ''}
          </div>
        </div>

        <div class="isl-well tight isl-scroll" style="max-height:310px">
          ${entries.map((en) => {
            const isEd = islUI.editingLoreUid === en.rawKey;
            return `
              <div style="display:flex;flex-direction:column;border-bottom:1px solid var(--isl-line)">
                <div class="isl-row" style="border-top:none">
                  <button type="button" class="isl-mode-dot ${en.constant ? 'const' : ''}" title="切换蓝灯常驻 / 绿灯关键词" data-wi-mode="${escHtml(en.rawKey)}"></button>
                  <button type="button" class="isl-row-title ${en.enabled ? '' : 'off'}" data-wi-edit="${escHtml(en.rawKey)}">${escHtml(en.comment)}</button>
                  <span class="isl-row-meta" style="max-width:86px;overflow:hidden;text-overflow:ellipsis">${escHtml(en.constant ? '常驻' : en.keys)}</span>
                  <button type="button" class="isl-sw" role="switch" aria-checked="${en.enabled}" data-wi-tog="${escHtml(en.rawKey)}"></button>
                </div>
                ${isEd ? `
                  <div style="padding:2px 0 11px;display:flex;flex-direction:column;gap:7px">
                    <input class="isl-input-pill" style="height:33px;border-radius:11px" type="text" value="${escHtml(en.comment)}" placeholder="条目标题" data-wi-title="${escHtml(en.rawKey)}" />
                    <input class="isl-input-pill" style="height:33px;border-radius:11px" type="text" value="${escHtml(en.keys)}" placeholder="触发关键词 (逗号分隔)" data-wi-keys="${escHtml(en.rawKey)}" />
                    <textarea class="isl-textarea" style="background:var(--isl-in);min-height:92px" data-wi-content="${escHtml(en.rawKey)}">${escHtml(en.content)}</textarea>
                    <div style="display:flex;justify-content:flex-end">
                      <button type="button" class="isl-pill-btn primary" style="height:28px;font-size:12px" data-wi-save="${escHtml(en.rawKey)}">保存</button>
                    </div>
                  </div>
                ` : ''}
              </div>
            `;
          }).join('') || `<div style="padding:22px 6px;text-align:center;color:var(--isl-sub);font-size:12.5px">${islUI.loadingBook ? '正在读取条目...' : '暂无条目'}</div>`}
        </div>
      `;
    }

    /* --- MODULE 6: 外观 (Clean Theme, Typography & Low-Frequency Native Drawers) --- */
    function renderStyleStage(stage, x, sub) {
      if (sub === 1) {
        const drawersList = [
          ['扩展管理', 'extensions-settings-button'],
          ['正则与格式', 'advanced-formatting-button'],
          ['聊天背景', 'backgrounds-button'],
          ['全局设置', 'user-settings-button'],
        ];
        stage.innerHTML = `
          <div class="isl-well tight">
            ${drawersList.map(([lbl, hid]) => `
              <button type="button" class="isl-row" data-open-holder="${hid}">
                <span class="isl-row-title">${lbl}</span>
                <span style="color:var(--isl-sub)">${symbol('right')}</span>
              </button>
            `).join('')}
          </div>
        `;
        return;
      }

      stage.innerHTML = `
        <div class="isl-well tight">
          <div class="isl-row">
            <span class="isl-row-title">主题</span>
            <div class="isl-seg">
              <button type="button" class="${cfg.mode === 'day' ? 'active' : ''}" data-set-mode="day">浅色</button>
              <button type="button" class="${cfg.mode === 'night' ? 'active' : ''}" data-set-mode="night">深色</button>
              <button type="button" class="${cfg.mode === 'auto' ? 'active' : ''}" data-set-mode="auto">自动</button>
            </div>
          </div>
          <div class="isl-row">
            <span class="isl-row-title">字号</span>
            <div style="display:flex;align-items:center;gap:8px">
              <button type="button" class="isl-pill-btn" style="width:30px;height:28px;padding:0;background:var(--isl-in)" data-font-delta="-0.5">−</button>
              <span class="isl-row-meta" style="min-width:38px;text-align:center">${cfg.chatSize}px</span>
              <button type="button" class="isl-pill-btn" style="width:30px;height:28px;padding:0;background:var(--isl-in)" data-font-delta="0.5">+</button>
            </div>
          </div>
          <div class="isl-row">
            <span class="isl-row-title">卡片</span>
            <div class="isl-seg">
              <button type="button" class="${cfg.material === 'solid' ? 'active' : ''}" data-set-mat="solid">纯色</button>
              <button type="button" class="${cfg.material === 'glass' ? 'active' : ''}" data-set-mat="glass">毛玻璃</button>
            </div>
          </div>
          <div class="isl-row">
            <span class="isl-row-title">对话</span>
            <div class="isl-seg">
              <button type="button" class="${cfg.qtPreset === 'pill' ? 'active' : ''}" data-set-qt="pill">胶囊</button>
              <button type="button" class="${cfg.qtPreset === 'threads' ? 'active' : ''}" data-set-qt="threads">虚线</button>
              <button type="button" class="${cfg.qtPreset === 'pure' ? 'active' : ''}" data-set-qt="pure">纯净</button>
            </div>
          </div>
        </div>

        <div class="isl-well tight">
          <button type="button" class="isl-row" data-act="open-records">
            <span class="isl-row-title">聊天记录与日历</span>
            <span style="color:var(--isl-sub)">${symbol('right')}</span>
          </button>
          <button type="button" class="isl-row" data-act="open-appearance">
            <span class="isl-row-title">细致排版与配色</span>
            <span style="color:var(--isl-sub)">${symbol('right')}</span>
          </button>
        </div>
      `;
    }

    function refreshBar(animate = false) {
      if (dead || d.hidden) return;
      const x = current(),
        c = x.c;
      syncBoundPresetForActiveChat(x);
      const name = x.key ? `${x.name} · ${x.user}` : 'Grid Minimal';
      put('who', name);
      setAvatarStyleAttr();
      let charSrc = '',
        userSrc = '';
      try {
        if (x.key && !x.group && x.subject?.avatar && x.subject.avatar !== 'none') {
          charSrc = resolveCharThumbUrl(c, x.subject.avatar);
        }
        const file = c.user_avatar || c.userAvatar || w.user_avatar;
        userSrc =
          d.querySelector('#user_avatar_block .selected img')?.src ||
          (file && resolvePersonaThumbUrl(c, file)) ||
          d.querySelector('#chat .mes[is_user="true"] .avatar img')?.src ||
          '';
      } catch (_) {}
      avatar('char', x.name, charSrc);
      avatar('user', x.user, userSrc);
      clockTick(false);
      renderIslandState(animate);
      if (openMenu) schedulePanel();
      if (lastKey !== x.token) {
        lastKey = x.token;
        if (libOpen && !lib.hasAttribute('leaving') && $('#appearance').hidden) {
          $('#find').value = '';
          loadBook();
        }
      }
    }

    function clockTick(shouldRender = true) {
      w.clearTimeout(minuteTimer);
      if (dead || d.hidden || !cfg.header) return;
      if (shouldRender && !openMenu && !typing && !toastInfo && !doneInfo) {
        renderIslandState(false);
      }
      if (!cfg.lowPower) {
        minuteTimer = w.setTimeout(() => clockTick(true), 60020 - (Date.now() % 60000));
      }
    }

    function generation(type, opts, dryRun) {
      if (dryRun || type === 'quiet') return;
      w.clearTimeout(alertTimer);
      w.clearTimeout(doneTimer);
      toastInfo = null;
      doneInfo = null;
      typing = true;
      renderIslandState(true);
    }

    function finishGeneration() {
      const wasTyping = typing;
      typing = false;
      if (wasTyping && cfg.header && !d.hidden) {
        const x = current();
        const st = computeChatStats(x);
        if (st.floors > 0) {
          doneInfo = { floor: st.floors, chars: st.lastChars };
          w.clearTimeout(doneTimer);
          doneTimer = w.setTimeout(() => {
            doneInfo = null;
            renderIslandState(true);
          }, 2600);
        }
      }
      renderIslandState(true);
    }

    function pushIslandToast(tone, rawText, duration = 3200) {
      if (!cfg.header || d.hidden) return;
      const cleaned = String(rawText || '').replace(/\s+/g, ' ').trim();
      const text = cleaned ? (cleaned.length > 30 ? cleaned.slice(0, 29) + '…' : cleaned) : '通知';
      toastInfo = { tone, text };
      w.clearTimeout(alertTimer);
      renderIslandState(true);
      alertTimer = w.setTimeout(() => {
        toastInfo = null;
        renderIslandState(true);
      }, duration);
    }

    function showError(msg) {
      pushIslandToast('rose', msg || '连接或生成出现错误', 3600);
    }

    function resetStatus() {
      w.clearTimeout(alertTimer);
      w.clearTimeout(doneTimer);
      toastInfo = null;
      doneInfo = null;
      typing = false;
      renderIslandState(false);
    }

    /* =========================================================
       3. Backdrop, Material & Options
       ========================================================= */
    let backdropModule,
      backdropKey = '';
    function syncBackdrop(force = false) {
      w.cancelAnimationFrame(backdropRaf);
      backdropRaf = w.requestAnimationFrame(() => {
        backdropRaf = 0;
        if (dead || !d.getElementById('bg1')) return;
        const key = resolveMode() + '/' + cfg.wallpaper;
        if (!force && backdropKey === key) return;
        backdropKey = key;
        backdropModule ??= import('/scripts/window-backdrop.js').catch(() => null);
        backdropModule.then((mod) => {
          if (!dead && key === backdropKey) mod?.applyWindowBackdrop?.();
        });
      });
    }

    function syncMaterial() {
      const glass = cfg.material === 'glass';
      const blur = cfg.lowPower ? 0 : cfg.glassBlur;
      root.style.setProperty('--grid-glass-opacity', String(cfg.glassOpacity / 100));
      root.style.setProperty('--grid-blur', blur && glass ? 'blur(' + blur + 'px)' : 'none');
      $('#glass-controls').hidden = !glass;
      $('#rng-glassBlur').disabled = cfg.lowPower;
      for (const key of ['glassBlur', 'glassOpacity']) {
        $('#rng-' + key).value = cfg[key];
        put('val-' + key, key === 'glassBlur' ? blur + ' px' : cfg[key] + '%');
      }
      put(
        'wallpaper-note',
        cfg.wallpaper === 'grid'
          ? '自动切换浅灰和深灰底色。'
          : root.classList.contains('tt-oled-background')
            ? '请先在 TT 关闭 OLED 纯黑背景。'
            : '使用酒馆背景页选中的图片，保留聊天锁定。',
      );
      put(
        'glass-note',
        cfg.lowPower
          ? '省电模式下仅保留透明度。'
          : cfg.wallpaper === 'grid'
            ? '示例使用渐变底图。选择酒馆壁纸后，聊天里能看到模糊效果。'
            : '底色越浓，文字越清晰。模糊设为 0 可只保留透明度。',
      );
    }

    function updateOptions() {
      const effMode = resolveMode(),
        isDay = effMode === 'day';
      root.dataset.gridHeader = cfg.header ? 'floating' : 'plain';
      root.dataset.gridMotion = quiet() ? 'quiet' : 'normal';
      host.toggleAttribute('quiet', quiet());

      island.hidden = !cfg.header;


      if (!cfg.header) setOpenMenu('');

      const recTile = $('#pod-records');
      if (recTile) recTile.hidden = !cfg.archive;


      $('#profileTab').hidden = $('#historyTab').hidden = !cfg.archive;
      $('#archive-seg').hidden = !cfg.archive || pageShown === 'appearance';

      const panel = d.getElementById(PANEL_ID);
      panel?.querySelectorAll('button').forEach((b, i) => {
        if (i) b.hidden = !cfg.archive;
      });
      for (const btn of shadow.querySelectorAll('[data-option]')) {
        btn.setAttribute('aria-checked', String(Boolean(cfg[btn.dataset.option])));
        btn.disabled = btn.dataset.option === 'bubble' && quiet();
        if (btn.disabled) btn.setAttribute('aria-checked', 'false');
      }

      const modeButton = $('#cc-mode');
      if (modeButton) modeButton.innerHTML = symbol(isDay?'moon':'sun') + (isDay?'夜间':'日间');

      const meta = d.querySelector('meta[name="theme-color"]');
      const tint = isDay ? '#f5f5f7' : '#161618';
      if (meta && meta.content !== tint) meta.content = tint;

      setAvatarStyleAttr();
      syncMaterial();
      syncBackdrop();
      setTools(expanded);
      clockTick(true);
    }

    function configureOptions() {
      shadow.querySelectorAll('[data-option]').forEach(
        (btn) =>
          (btn.onclick = async () => {
            const key = btn.dataset.option;
            cfg[key] = !cfg[key];
            if (key === 'syncTheme' && !cfg.syncTheme) {
              await restoreNativeTTTheme();
            }
            if (key === 'archive' && !cfg.archive) {
              stopRead();
              model = null;
              $('#entries').replaceChildren();
              if (libOpen && pageShown !== 'appearance') fadeTab('appearance');
            }
            if (key === 'header') {
              expanded = false;
              drawerState();
            }
            saveCfg();
            applyTheme();
          }),
      );
    }

    /* =========================================================
       4. Native Drawers, Preset Rail & Non-Modal Subpages
       ========================================================= */
    function animateSend(id) {
      if (dead || d.hidden || !cfg.bubble || quiet() || !Number.isInteger(Number(id))) return;
      const x = current(),
        index = Number(id);
      if (!x.c.chat?.[index]?.is_user || index !== x.c.chat.length - 1) return;
      const chat = d.getElementById('chat');
      if (!chat || chat.dataset.ttChatBootstrap === 'true') return;
      const message = x.c.chat[index];
      if (played.has(message)) return;
      w.cancelAnimationFrame(sendFrame);
      let left = 10;
      function run() {
        sendFrame = 0;
        if (dead || d.hidden || quiet() || !cfg.bubble || current().token !== x.token || played.has(message)) return;
        const node = chat.querySelector(':scope > .mes[mesid="' + index + '"]');
        if (!node || chat.dataset.ttChatBootstrap === 'true') {
          if (--left > 0) sendFrame = w.requestAnimationFrame(run);
          return;
        }
        if (node.getAttribute('is_user') === 'false' || !node.animate) return;
        played.add(message);
        node.animate(
          [
            { transform: 'translateY(11px) scale(.985)', opacity: 0.25, transformOrigin: '50% 100%' },
            { transform: 'translateY(0) scale(1)', opacity: 1, transformOrigin: '50% 100%' },
          ],
          { duration: 235, easing: 'cubic-bezier(.2,.78,.25,1)' },
        );
      }
      sendFrame = w.requestAnimationFrame(run);
    }

    function setTools(open) {
      expanded = !!open;
      root.dataset.gridTools = expanded || !cfg.header ? 'on' : 'off';
    }

    let switchingPanel = false,
      queuedToggle = null,
      previous = null;
    function freePrevious() {
      previous?.removeAttribute('data-grid-previous');
      previous = null;
    }

    function drawerState() {
      const visible = !!holder?.querySelector('.drawer-content.openDrawer,.drawer-icon.openIcon');
      if (visible && libOpen) {
        closeBookImmediate();
      }
      syncRail();
      if (visible) {
        switchingPanel = false;
        freePrevious();
        w.clearTimeout(panelTimer);
        const next = queuedToggle;
        queuedToggle = null;
        if (next === 'close') {
          closeNative();
          setTools(false);
          return;
        }
        root.setAttribute('data-grid-panel', '');
        setTools(true);
        if (next?.isConnected && !next.querySelector('.openIcon')) next.click();
      } else if (root.hasAttribute('data-grid-panel')) {
        if (!switchingPanel) {
          root.removeAttribute('data-grid-panel');
          setTools(false);
        }
      }
    }

    function beforeToggle(e) {
      const toggle = e.target.closest?.('.drawer-toggle');
      if (!toggle || !holder?.contains(toggle)) return;
      if (switchingPanel && previous?.parentElement === toggle.parentElement && !e.isTrusted) return;
      if (switchingPanel && e.isTrusted) {
        queuedToggle = toggle;
        e.preventDefault();
        e.stopImmediatePropagation();
        return;
      }
      const switching =
        holder.querySelector('.drawer-content.openDrawer:not(.pinnedOpen)') && !toggle.querySelector('.openIcon');
      switchingPanel = Boolean(switching);
      freePrevious();
      w.clearTimeout(panelTimer);
      if (switchingPanel) {
        previous = holder.querySelector('.drawer-content.openDrawer:not(.pinnedOpen)');
        previous.setAttribute('data-grid-previous', w.getComputedStyle(previous).display);
        panelTimer = w.setTimeout(() => {
          switchingPanel = false;
          queuedToggle = null;
          freePrevious();
          drawerState();
        }, 550);
      }
    }

    function closeNative() {
      if (!holder) return;
      queuedToggle = switchingPanel ? 'close' : null;
      switchingPanel = false;
      freePrevious();
      w.clearTimeout(panelTimer);
      if (queuedToggle === 'close')
        panelTimer = w.setTimeout(() => {
          queuedToggle = null;
        }, 600);
      root.removeAttribute('data-grid-panel');
      if (!holder.querySelector('.openDrawer.pinnedOpen')) setTools(false);
      holder.querySelectorAll(':scope>.drawer>.drawer-content.openDrawer:not(.pinnedOpen)').forEach((panel) => {
        panel.parentElement.querySelector(':scope>.drawer-toggle>.drawer-icon')?.click();
      });
    }

    function returnToChat() {
      setOpenMenu('');
      if (libOpen) closeSidebar();
      closeNative();
      renderIslandState(false);
    }

    const floatingPicker = '.select2-dropdown,.ui-autocomplete,[role="listbox"],[role="menu"],dialog[open]';
    const popupTargets =
      floatingPicker +
      ',.select2-container,.popup,.ui-widget,[data-popper-placement],#toast-container,#shadow_popup,#world_popup,.text_pole';

    function onEscape(e) {
      if (e.key !== 'Escape') return;
      if (openMenu) {
        e.preventDefault();
        setOpenMenu('');
        return;
      }
      if (libOpen && !e.defaultPrevented) {
        e.preventDefault();
        closeSidebar();
        return;
      }
      if (
        expanded &&
        !e.defaultPrevented &&
        !e.target.closest?.('.select2-container,.select2-dropdown,dialog,.popup,[role="listbox"]') &&
        !d.querySelector('.select2-container--open,dialog[open],[aria-expanded="true"][aria-haspopup="listbox"]')
      ) {
        closeNative();
        setTools(false);
      }
    }

    // Sub-page navigation memory (Appearance & Archive/Records)
    const navKey = 'grid.sidebar.v1';
    let resumePage = 'profile',
      pageShown = '',
      bookKey = '',
      search = '',
      pageLimit = 50;
    const offsets = { profile: 0, history: 0, ui: 0, text: 0, extra: 0 };
    try {
      const nav = JSON.parse(w.sessionStorage.getItem(navKey));
      if (['profile', 'history', 'appearance'].includes(nav?.page)) resumePage = nav.page;
      if (['ui', 'text', 'extra'].includes(nav?.tab)) activeTab = nav.tab;
      for (const key of ['ui', 'text', 'extra']) offsets[key] = clamp(nav?.[key], 0, 100000);
    } catch (_) {}

    function rememberPage() {
      if (!libOpen || !pageShown) return;
      const key = pageShown === 'appearance' ? activeTab : pageShown;
      if (key !== 'history' || !loading) offsets[key] = Math.max(0, $('#' + pageShown).scrollTop);
      if (pageShown === 'history') search = $('#find').value;
      try {
        const { ui, text, extra } = offsets;
        w.sessionStorage.setItem(navKey, JSON.stringify({ page: pageShown, tab: activeTab, ui, text, extra }));
      } catch (_) {}
    }

    function restorePage() {
      if (!pageShown || !libOpen) return;
      const key = pageShown === 'appearance' ? activeTab : pageShown;
      $('#' + pageShown).scrollTop = offsets[key];
    }

    function selectPane(tab) {
      activeTab = tab;
      shadow.querySelectorAll('.tab').forEach((t) => t.classList.toggle('active', t.dataset.tab === tab));
      shadow.querySelectorAll('.pane').forEach((p) => p.classList.toggle('active', p.dataset.pane === tab));
    }
    selectPane(activeTab);

    let archivePage = resumePage === 'history' ? 'history' : 'profile';

    function fadeTab(page) {
      rememberPage();
      resumePage = pageShown = page;
      const appearance = page === 'appearance',
        profile = page === 'profile';
      $('#archive-seg').hidden = appearance || !cfg.archive;
      put('lib-heading', appearance ? '外观与排版' : '档案与记录');
      if (!appearance) archivePage = page;
      $('#profile').hidden = !profile;
      $('#history').hidden = $('#searchrow').hidden = page !== 'history';
      $('#appearance').hidden = !appearance;
      $('#notice').hidden = appearance;
      $('#groupMore').hidden = appearance || !model?.more;
      for (const [id, name] of [
        ['profileTab', 'profile'],
        ['historyTab', 'history'],
      ]) {
        $('#' + id).classList.toggle('active', name === page);
        $('#' + id).setAttribute('aria-pressed', String(name === page));
      }
      if (!appearance && (!model || model.token !== current().token)) loadBook();
      if (appearance) syncSheetUI();
      restorePage();
      renderIslandState(false);
    }

    function openSidebar(page) {
      setOpenMenu('');
      if (dead) return;
      if (!cfg.archive) page = 'appearance';
      w.clearTimeout(closeTimer);
      lib.removeAttribute('leaving');
      if (!libOpen) {
        closeNative();
        setTools(false);
        libOpen = true;
        lib.hidden = false;
        lib.setAttribute('open', '');
        root.setAttribute('data-grid-library', '');
        refreshBar(false);
      }
      fadeTab(page);
      syncRail();
    }

    function closeBookImmediate() {
      rememberPage();
      pageShown = '';
      w.clearTimeout(closeTimer);
      w.clearTimeout(searchTimer);
      lib.removeAttribute('leaving');
      lib.removeAttribute('open');
      lib.hidden = true;
      libOpen = false;
      root.removeAttribute('data-grid-library');
      stopRead();
      model = null;
      days.clear();
      $('#entries').replaceChildren();
      $('#find').value = '';
      syncRail();
    }

    function closeSidebar() {
      if (!libOpen || lib.hasAttribute('leaving')) return;
      stopRead();
      if (quiet()) {
        closeBookImmediate();
        return;
      }
      lib.setAttribute('leaving', '');
      closeTimer = w.setTimeout(closeBookImmediate, 145);
    }

    function openSheet() {
      openSidebar('appearance');
    }
    function openBook(profile) {
      openSidebar(profile ? 'profile' : 'history');
    }

    const sideNodes = [];
    const positions = { entries: 0, generation: 0, advanced: 0 };
    let side = null,
      section = 'entries';
    const nativeToggle = (panel) => panel?.parentElement?.querySelector(':scope > .drawer-toggle');

    function launch(panel) {
      if (!panel) return;
      setOpenMenu('');
      if (libOpen) closeBookImmediate();
      if (switchingPanel) {
        queuedToggle = nativeToggle(panel);
        return;
      }
      if (!panel.classList.contains('openDrawer')) nativeToggle(panel)?.click();
    }

    function addUI(parent, cls, html, first = true) {
      const node = d.createElement('div');
      node.className = cls;
      node.innerHTML = html;
      if (first) parent.prepend(node);
      else parent.append(node);
      sideNodes.push(node);
      return node;
    }

    function initRail() {
      if (!holder || !preset || !apiPane || !scroll) return;
      const veil = addUI(holder, 'grid-veil', '', false);
      veil.onclick = () => {
        if (side) nativeToggle(side)?.click();
      };
      const top = addUI(
        apiPane,
        'grid-switch',
        '<strong>API 连接</strong><button type="button" aria-label="关闭"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M6 18L18 6"/></svg></button>',
      );
      top.lastChild.onclick = () => nativeToggle(apiPane)?.click();
      const tabs = addUI(
        preset,
        'grid-categories',
        '<button type="button" data-cat="entries">条目</button><button type="button" data-cat="generation">生成参数</button><button type="button" data-cat="advanced">高级</button>',
      );
      const presetBox = preset.querySelector('#openai_api-presets > div');
      if (presetBox) {
        const actions = addUI(
          presetBox,
          'grid-actions',
          '<button type="button" aria-label="更多预设操作" aria-expanded="false">•••</button>',
        );
        actions.firstChild.onclick = () => {
          const on = presetBox.toggleAttribute('data-actions');
          actions.firstChild.setAttribute('aria-expanded', String(on));
        };
        unsub.push(() => presetBox.removeAttribute('data-actions'));
      }
      function select(next) {
        if (preset.dataset.gridCat) positions[section] = scroll.scrollTop;
        section = next;
        preset.dataset.gridCat = next;
        for (const btn of tabs.children) btn.setAttribute('aria-pressed', String(btn.dataset.cat === next));
        scroll.scrollTop = positions[next];
      }
      select(section);
      tabs.onclick = (e) => {
        if (e.target.dataset.cat) select(e.target.dataset.cat);
      };
      const main = d.getElementById('main_api');
      const syncType = () =>
        preset.toggleAttribute(
          'data-grid-completion',
          main?.value === 'openai' && !!preset.querySelector('#completion_prompt_manager'),
        );
      main?.addEventListener('change', syncType);
      syncType();
      const picker = d.getElementById('settings_preset_openai');
      const resetScroll = () => {
        positions.entries = 0;
        if (section === 'entries') scroll.scrollTop = 0;
        renderIslandState(false);
      };
      picker?.addEventListener('change', resetScroll);
      unsub.push(() => {
        main?.removeEventListener('change', syncType);
        picker?.removeEventListener('change', resetScroll);
        sideNodes.forEach((n) => n.remove());
        delete preset.dataset.gridCat;
        preset.removeAttribute('data-grid-completion');
        root.removeAttribute('data-grid-side');
      });
    }

    function syncRail() {
      if (switchingPanel && !holder?.querySelector('.drawer-content.openDrawer')) return;
      side = cfg.header && apiPane?.matches('.openDrawer:not(.pinnedOpen)') ? apiPane : null;
      root.toggleAttribute('data-grid-side', !!side);
      island.hidden = !cfg.header || !!side;


      if (preset?.matches('.openDrawer')) {
        preset.toggleAttribute(
          'data-grid-completion',
          d.getElementById('main_api')?.value === 'openai' && !!preset.querySelector('#completion_prompt_manager'),
        );
      }
      if (side) setOpenMenu('');
      renderIslandState(false);
    }

    /* =========================================================
       5. Dynamic Island Dual-Zone Gestures & Event Controller
       ========================================================= */
    function initIslandAndCC() {
      $('#back-chip').innerHTML = symbol('back');

      watchPanel = new w.MutationObserver(() => schedulePanel());
      const onHostChange = (e) => {
        if (openMenu && (apiPane?.contains(e.target) || preset?.contains(e.target))) schedulePanel();
      };
      d.addEventListener('change', onHostChange, true);
      unsub.push(() => {
        w.clearTimeout(releaseTimer);
        watchPanel?.disconnect();
        w.cancelAnimationFrame(panelFrame);
        d.removeEventListener('change', onHostChange, true);
      });

      // Resident pill actions
      $('#back-chip').onclick = returnToChat;
      $('#mini-char').onclick = (e) => {
        e.stopPropagation();
        setOpenMenu('char', 0);
      };
      $('#mini-user').onclick = (e) => {
        e.stopPropagation();
        setOpenMenu('persona', 0);
      };
      $('#slot-stage').onclick = () => {
        if (toastInfo) {
          toastInfo = null;
          renderIslandState(true);
          return;
        }
        setOpenMenu(islUI.lastRightMod || 'char', 0);
      };
      $('#stop-pill').onclick = (e) => {
        e.stopPropagation();
        const c = current().c;
        if (typeof c.stopGeneration === 'function') c.stopGeneration();
        else native('mes_stop')?.click();
      };

      // Expanded Header actions
      $('#isl-title-btn').onclick = () => {
        islUI.stripOpen = !islUI.stripOpen;
        refreshPanel();
      };
      $('#isl-edit-btn').onclick = () => {
        if (!openMenu) return;
        islUI.deep[openMenu] = !islUI.deep[openMenu];
        refreshPanel();
      };
      dismissLayer.onclick = $('#isl-fold-btn').onclick = () => setOpenMenu('');

      for (const el of [island, dismissLayer]) {
        for (const evt of ['mousedown', 'touchstart']) {
          el.addEventListener(evt, (e) => e.stopPropagation(), { passive: true });
        }
      }

      /* --- Unified Touch + Mouse Pointer Gesture Helper --- */
      function bindSwipeZone(zone, onHorizontal, onVertical = null) {
        let start = null,
          swallowClick = false;

        const begin = (x, y, time, target) => {
          if (target?.closest?.('input,textarea,select')) {
            start = null;
            return;
          }
          start = { x, y, time };
        };

        const finish = (x, y, time, ev) => {
          const s = start;
          start = null;
          if (!s) return;
          const dx = x - s.x,
            dy = y - s.y;
          if (Math.hypot(dx, dy) < 16 || time - s.time > 800) return;

          if (Math.abs(dx) >= 36 && Math.abs(dx) > 1.65 * Math.abs(dy)) {
            if (ev.cancelable) ev.preventDefault();
            swallowClick = true;
            onHorizontal(dx);
          } else if (onVertical && Math.abs(dy) >= 36 && Math.abs(dy) > 1.85 * Math.abs(dx)) {
            if (ev.cancelable) ev.preventDefault();
            swallowClick = true;
            onVertical(dy);
          }
        };

        zone.addEventListener('touchstart', (e) => {
          swallowClick = false;
          if (e.touches.length === 1) begin(e.touches[0].clientX, e.touches[0].clientY, e.timeStamp, e.target);
        }, { passive: true });

        zone.addEventListener('touchend', (e) => {
          if (e.changedTouches.length) finish(e.changedTouches[0].clientX, e.changedTouches[0].clientY, e.timeStamp, e);
        }, { passive: false });

        zone.addEventListener('pointerdown', (e) => {
          if (e.pointerType === 'touch') return;
          swallowClick = false;
          begin(e.clientX, e.clientY, e.timeStamp, e.target);
        });

        zone.addEventListener('pointerup', (e) => {
          if (e.pointerType === 'touch') return;
          finish(e.clientX, e.clientY, e.timeStamp, e);
        });

        zone.addEventListener('click', (e) => {
          if (swallowClick) {
            e.preventDefault();
            e.stopImmediatePropagation();
            swallowClick = false;
          }
        }, true);
      }

      // 1) Resident Pill Swipe:
      //    Swipe Right -> Open Functional Page (Persona / Character)
      //    Swipe Left  -> Open API / Preset
      //    Pull Down   -> Open Preset
      //    Swipe Up    -> Roll telemetry slot
      bindSwipeZone(
        $('#mini'),
        (dx) => {
          if (dx > 0) setOpenMenu('persona', 0, 'isl-slide-r');
          else setOpenMenu('api', 0, 'isl-slide-l');
        },
        (dy) => {
          if (dy > 0) setOpenMenu('preset', 0);
          else {
            idleAltSlot = !idleAltSlot;
            renderIslandState(true);
          }
        },
      );

      // 2) Upper Header Zone Horizontal Swipe -> Switch Top-Level Modules!
      bindSwipeZone(
        $('#isl-head'),
        (dx) => {
          if (!openMenu) return;
          const idx = decks.indexOf(openMenu);
          const nextIdx = (idx + (dx < 0 ? 1 : -1) + decks.length) % decks.length;
          setOpenMenu(decks[nextIdx], null, dx < 0 ? 'isl-slide-l' : 'isl-slide-r');
        },
        (dy) => {
          if (dy < 0) setOpenMenu('');
        },
      );

      // 3) Middle/Lower Body Zone Horizontal Swipe -> Switch Sub-Pages within Current Module!
      bindSwipeZone($('#isl-stage'), (dx) => {
        if (!openMenu) return;
        const modMeta = MODULES.find((m) => m.id === openMenu);
        if (!modMeta || modMeta.subs <= 1) return;
        const curSub = islUI.sub[openMenu] || 0;
        const nextSub = (curSub + (dx < 0 ? 1 : -1) + modMeta.subs) % modMeta.subs;
        islUI.sub[openMenu] = nextSub;
        islUI.slideDir = dx < 0 ? 'isl-slide-l' : 'isl-slide-r';
        refreshPanel();
      });

      /* --- Delegated Clicks Inside Expanded Surface --- */
      $('#surface').addEventListener('click', async (e) => {
        const t = e.target;

        const modBtn = t.closest('[data-isl-mod]');
        if (modBtn) {
          islUI.stripOpen = false;
          const targetMod = modBtn.dataset.islMod;
          const dir = decks.indexOf(targetMod) >= decks.indexOf(openMenu) ? 'isl-slide-l' : 'isl-slide-r';
          setOpenMenu(targetMod, null, dir);
          return;
        }

        const subBtn = t.closest('[data-isl-sub]');
        if (subBtn && openMenu) {
          const nextSub = Number(subBtn.dataset.islSub);
          islUI.slideDir = nextSub >= (islUI.sub[openMenu] || 0) ? 'isl-slide-l' : 'isl-slide-r';
          islUI.sub[openMenu] = nextSub;
          refreshPanel();
          return;
        }

        // Star favorite on character card
        const starEl = t.closest('[data-star-av]');
        if (starEl) {
          e.stopPropagation();
          toggleCharFavorite(starEl.dataset.starAv, Number(starEl.dataset.starChid));
          return;
        }

        // Select character card
        const chTile = t.closest('[data-pick-chid]');
        if (chTile) {
          const chid = Number(chTile.dataset.pickChid);
          const x = current();
          try {
            if (typeof x.c?.selectCharacterById === 'function') {
              await x.c.selectCharacterById(chid, { switchMenu: false });
            } else {
              d.querySelector(`.character_select[chid="${chid}"], .character_select[data-chid="${chid}"]`)?.click();
            }
          } catch (_) {}
          islUI.sub.char = 0;
          refreshBar(true);
          schedulePanel();
          return;
        }

        const cFlt = t.closest('[data-c-flt]');
        if (cFlt) {
          islUI.charFilter = cFlt.dataset.cFlt;
          refreshPanel();
          return;
        }

        const gStep = t.closest('[data-greet-step]');
        if (gStep) {
          await switchCharacterGreeting(Number(gStep.dataset.greetStep));
          return;
        }

        const chFld = t.closest('[data-ch-fld]');
        if (chFld) {
          islUI.charEditField = chFld.dataset.chFld;
          refreshPanel();
          return;
        }

        // Persona interactions
        const pickP = t.closest('[data-pick-persona]');
        if (pickP) {
          islUI.charPersonaPop = false;
          islUI.personaPop = false;
          selectPersonaById(pickP.dataset.pickPersona);
          return;
        }

        const bindPChar = t.closest('[data-bind-p-char]');
        if (bindPChar) {
          e.stopPropagation();
          toggleBindPersonaToCurrentChar(bindPChar.dataset.bindPChar);
          return;
        }

        const editP = t.closest('[data-edit-persona]');
        if (editP) {
          islUI.editingPersonaId = editP.dataset.editPersona;
          islUI.sub.persona = 0;
          islUI.deep.persona = true;
          islUI.slideDir = 'isl-slide-r';
          refreshPanel();
          return;
        }

        // Preset prompt entries interactions
        const pmTog = t.closest('[data-pm-tog]');
        if (pmTog) {
          const listDom = native('completion_prompt_manager_list');
          const rows = listDom ? Array.from(listDom.querySelectorAll('li.completion_prompt_manager_prompt')).filter((r) => !r.closest('.bai-bai-preset-global-library,.bai-bai-preset-global-library-list')) : [];
          const row = rows[Number(pmTog.dataset.pmTog)];
          const toggle = row?.querySelector('.prompt-manager-toggle-action,.prompt_manager_prompt_controls .fa-toggle-on,.prompt_manager_prompt_controls .fa-toggle-off');
          const sc = $('#isl-preset-entries');
          if (sc) islUI.presetScrollTop = sc.scrollTop;
          toggle?.click();
          schedulePanel();
          return;
        }

        const pmEdit = t.closest('[data-pm-edit]');
        if (pmEdit) {
          const id = pmEdit.dataset.pmEdit;
          const x = current();
          const hasInline = Array.isArray(x.c?.chatCompletionSettings?.prompts) && x.c.chatCompletionSettings.prompts.some((p) => p && String(p.identifier) === String(id));
          if (hasInline) {
            islUI.editingPromptId = islUI.editingPromptId === id ? '' : id;
            const sc = $('#isl-preset-entries');
            if (sc) islUI.presetScrollTop = sc.scrollTop;
            refreshPanel();
          } else {
            const listDom = native('completion_prompt_manager_list');
            const row = listDom?.querySelectorAll('li.completion_prompt_manager_prompt')?.[Number(pmEdit.dataset.pmIdx)];
            row?.querySelector('.prompt-manager-edit-action,.fa-pencil')?.click();
          }
          return;
        }

        const pmSave = t.closest('[data-pm-save]');
        if (pmSave) {
          const id = pmSave.dataset.pmSave;
          const ta = shadow.querySelector(`[data-pm-ta="${CSS.escape(id)}"]`);
          const x = current();
          const pObj = x.c?.chatCompletionSettings?.prompts?.find((p) => p && String(p.identifier) === String(id));
          if (pObj && ta) {
            pObj.content = ta.value;
            x.c?.saveSettingsDebounced?.();
          }
          islUI.editingPromptId = '';
          refreshPanel();
          return;
        }

        const pmNat = t.closest('[data-pm-native]');
        if (pmNat) {
          const listDom = native('completion_prompt_manager_list');
          const row = listDom?.querySelectorAll('li.completion_prompt_manager_prompt')?.[Number(pmNat.dataset.pmNative)];
          if (row) {
            launch(preset);
            w.setTimeout(() => row.querySelector('.prompt-manager-edit-action,.fa-pencil')?.click(), 120);
          }
          return;
        }

        const prOp = t.closest('[data-preset-op]');
        if (prOp) {
          native(prOp.dataset.presetOp + '_oai_preset')?.click();
          return;
        }

        const setCtx = t.closest('[data-set-ctx]');
        if (setCtx) {
          const val = Number(setCtx.dataset.setCtx);
          const x = current();
          if (x.c?.chatCompletionSettings) {
            x.c.chatCompletionSettings.max_context_unlocked = true;
            x.c.chatCompletionSettings.openai_max_context = val;
          }
          const unlock = native('oai_max_context_unlocked');
          if (unlock && !unlock.checked) unlock.click();
          const inp = native('openai_max_context');
          if (inp) {
            inp.max = String(Math.max(val, Number(inp.max || 0)));
            inp.value = String(val);
            inp.dispatchEvent(new w.Event('input', { bubbles: true }));
            inp.dispatchEvent(new w.Event('change', { bubbles: true }));
          }
          x.c?.saveSettingsDebounced?.();
          refreshPanel();
          return;
        }

        const setMax = t.closest('[data-set-max]');
        if (setMax) {
          const val = Number(setMax.dataset.setMax);
          const x = current();
          if (x.c?.chatCompletionSettings) x.c.chatCompletionSettings.openai_max_tokens = val;
          const inp = native('openai_max_tokens');
          if (inp) {
            inp.max = String(Math.max(val, Number(inp.max || 0)));
            inp.value = String(val);
            inp.dispatchEvent(new w.Event('input', { bubbles: true }));
            inp.dispatchEvent(new w.Event('change', { bubbles: true }));
          }
          x.c?.saveSettingsDebounced?.();
          refreshPanel();
          return;
        }

        // API Station clicks
        const applySt = t.closest('[data-apply-st]');
        if (applySt) {
          const st = loadSavedStations().find((s) => s.id === applySt.dataset.applySt);
          await applySavedStation(st);
          return;
        }

        const delSt = t.closest('[data-del-st]');
        if (delSt) {
          const next = loadSavedStations().filter((s) => s.id !== delSt.dataset.delSt);
          saveStationsList(next);
          refreshPanel();
          return;
        }

        // Worldbook clicks
        const pickWb = t.closest('[data-pick-wbook]');
        if (pickWb) {
          islUI.activeBookName = pickWb.dataset.pickWbook;
          islUI.sub.world = 0;
          await ensureWorldBookLoaded(islUI.activeBookName);
          refreshPanel();
          return;
        }

        const togGb = t.closest('[data-tog-gbook]');
        if (togGb) {
          const bName = togGb.dataset.togGbook;
          const sel = native('world_info');
          if (sel) {
            const opt = Array.from(sel.options).find((o) => o.textContent.trim() === bName);
            if (opt) {
              opt.selected = !opt.selected;
              sel.dispatchEvent(new w.Event('change', { bubbles: true }));
            }
          }
          const mod = cachedWorldInfoMod || w.__gridMockWorldInfo;
          if (Array.isArray(mod?.selected_world_info)) {
            const i = mod.selected_world_info.indexOf(bName);
            if (i >= 0) mod.selected_world_info.splice(i, 1);
            else mod.selected_world_info.push(bName);
          }
          refreshPanel();
          return;
        }

        const wiTog = t.closest('[data-wi-tog]');
        if (wiTog && islUI.loadedBookData?.entries) {
          const en = islUI.loadedBookData.entries[wiTog.dataset.wiTog];
          if (en) {
            en.disable = !en.disable;
            await persistLoadedWorldBook();
            refreshPanel();
          }
          return;
        }

        const wiMode = t.closest('[data-wi-mode]');
        if (wiMode && islUI.loadedBookData?.entries) {
          const en = islUI.loadedBookData.entries[wiMode.dataset.wiMode];
          if (en) {
            en.constant = !en.constant;
            await persistLoadedWorldBook();
            refreshPanel();
          }
          return;
        }

        const wiEdit = t.closest('[data-wi-edit]');
        if (wiEdit) {
          const k = wiEdit.dataset.wiEdit;
          islUI.editingLoreUid = islUI.editingLoreUid === k ? '' : k;
          refreshPanel();
          return;
        }

        const wiSave = t.closest('[data-wi-save]');
        if (wiSave && islUI.loadedBookData?.entries) {
          const k = wiSave.dataset.wiSave;
          const en = islUI.loadedBookData.entries[k];
          if (en) {
            const tInp = shadow.querySelector(`[data-wi-title="${CSS.escape(k)}"]`);
            const kInp = shadow.querySelector(`[data-wi-keys="${CSS.escape(k)}"]`);
            const cInp = shadow.querySelector(`[data-wi-content="${CSS.escape(k)}"]`);
            if (tInp) en.comment = tInp.value.trim();
            if (kInp) en.key = kInp.value.split(/[,，]/).map((s) => s.trim()).filter(Boolean);
            if (cInp) en.content = cInp.value;
            await persistLoadedWorldBook();
          }
          islUI.editingLoreUid = '';
          refreshPanel();
          return;
        }

        // Style & Drawer Quick Actions
        const setMode = t.closest('[data-set-mode]');
        if (setMode) {
          cfg.mode = setMode.dataset.setMode;
          saveCfg();
          applyTheme();
          refreshPanel();
          return;
        }
        const fontDelta = t.closest('[data-font-delta]');
        if (fontDelta) {
          cfg.chatSize = clamp(Number((cfg.chatSize + Number(fontDelta.dataset.fontDelta)).toFixed(1)), 12, 22);
          saveCfg();
          applyTheme();
          refreshPanel();
          return;
        }
        const setMat = t.closest('[data-set-mat]');
        if (setMat) {
          cfg.material = setMat.dataset.setMat;
          saveCfg();
          applyTheme();
          refreshPanel();
          return;
        }
        const setQt = t.closest('[data-set-qt]');
        if (setQt) {
          cfg.qtPreset = setQt.dataset.setQt;
          saveCfg();
          applyTheme();
          refreshPanel();
          return;
        }
        const openH = t.closest('[data-open-holder]');
        if (openH) {
          launch(native(openH.dataset.openHolder)?.querySelector(':scope > .drawer-content'));
          return;
        }

        // Named Actions
        const actBtn = t.closest('[data-act]');
        if (!actBtn) return;
        const act = actBtn.dataset.act;

        if (act === 'tog-char-persona') {
          islUI.charPersonaPop = !islUI.charPersonaPop;
          refreshPanel();
        } else if (act === 'tog-p-pop') {
          islUI.personaPop = !islUI.personaPop;
          refreshPanel();
        } else if (act === 'expand-deep' && openMenu) {
          islUI.deep[openMenu] = true;
          refreshPanel();
        } else if (act === 'import-char') {
          (native('character_import_button') || native('external_import_button') || native('add_character_button'))?.click();
        } else if (act === 'open-native-char') {
          launch(native('right-nav-panel'));
        } else if (act === 'save-char-edit') {
          const nameVal = $('#isl-ch-name')?.value;
          const textVal = $('#isl-ch-text')?.value ?? '';
          const worldVal = $('#isl-ch-world')?.value ?? '';
          const prVal = $('#isl-ch-preset')?.value ?? '';
          const x = current();
          if (x.key) {
            const map = loadCharPresetBindings();
            if (prVal) map[x.key] = prVal;
            else delete map[x.key];
            saveCharPresetBindings(map);
          }
          await saveCharacterEdits({
            name: nameVal,
            world: worldVal,
            [islUI.charEditField]: textVal,
          });
          islUI.deep.char = false;
          refreshPanel();
        } else if (act === 'save-persona') {
          const x = current(),
            pState = readPersonasState(x),
            id = islUI.editingPersonaId || pState.activeId,
            pu = pState.pu;
          const nVal = $('#isl-p-name')?.value?.trim() || '我';
          const rVal = $('#isl-p-remark')?.value?.trim() || '';
          const dVal = $('#isl-p-desc')?.value ?? '';
          if (pu.personas) pu.personas[id] = nVal;
          pu.persona_descriptions ||= {};
          pu.persona_descriptions[id] ||= { description: '', position: 0 };
          pu.persona_descriptions[id].title = rVal;
          pu.persona_descriptions[id].description = dVal;
          if (id === pState.activeId) {
            x.c.name1 = nVal;
            const natTa = native('persona_description');
            if (natTa) {
              natTa.value = dVal;
              natTa.dispatchEvent(new w.Event('input', { bubbles: true }));
            }
          }
          x.c?.saveSettingsDebounced?.();
          islUI.deep.persona = false;
          pushIslandToast('mint', `已保存 · ${nVal}`, 2000);
          refreshBar(false);
          refreshPanel();
        } else if (act === 'create-persona') {
          const nameInp = $('#isl-p-query')?.value?.trim() || '新人设';
          const x = current(),
            pu = x.c?.powerUserSettings;
          if (native('create_dummy_persona')) {
            native('create_dummy_persona').click();
          } else if (pu) {
            const newId = 'persona_' + Date.now() + '.png';
            pu.personas ||= {};
            pu.persona_descriptions ||= {};
            pu.personas[newId] = nameInp;
            pu.persona_descriptions[newId] = { title: '', description: '', position: 0, connections: [] };
            pu.user_avatar = newId;
            x.c.name1 = nameInp;
            x.c?.saveSettingsDebounced?.();
            islUI.editingPersonaId = newId;
            islUI.personaQuery = '';
            islUI.sub.persona = 0;
            islUI.deep.persona = true;
          }
          refreshBar(false);
          refreshPanel();
        } else if (act === 'dup-persona') {
          if (native('duplicate_persona')) {
            native('duplicate_persona').click();
          } else {
            const x = current(),
              pState = readPersonasState(x),
              cur = pState.list.find((p) => p.id === islUI.editingPersonaId);
            if (cur && pState.pu) {
              const nid = 'persona_' + Date.now() + '.png';
              pState.pu.personas[nid] = cur.name;
              pState.pu.persona_descriptions[nid] = {
                title: (cur.title ? cur.title + ' · ' : '') + '副本',
                description: cur.description,
                position: cur.position,
                connections: [],
              };
              islUI.editingPersonaId = nid;
              x.c?.saveSettingsDebounced?.();
            }
          }
          refreshPanel();
        } else if (act === 'open-native-persona') {
          launch(native('PersonaManagement'));
        } else if (act === 'bind-preset-char') {
          toggleBindCurrentPresetToChar();
        } else if (act === 'tog-only-active') {
          islUI.onlyActiveEntries = !islUI.onlyActiveEntries;
          islUI.presetScrollTop = 0;
          refreshPanel();
        } else if (act === 'tog-stream') {
          const st = native('stream_toggle');
          if (st) st.click();
          else if (current().c?.chatCompletionSettings) {
            current().c.chatCompletionSettings.stream_openai = !current().c.chatCompletionSettings.stream_openai;
          }
          refreshPanel();
        } else if (act === 'snap-station') {
          const cur = readCurrentHostApi();
          const list = loadSavedStations();
          list.unshift({
            id: 'st_' + Date.now(),
            name: `${cur.sourceLabel} · ${(cur.model || '默认').slice(0, 18)}`,
            source: cur.source,
            url: cur.url,
            model: cur.model,
            secretId: '',
          });
          saveStationsList(list);
          pushIslandToast('mint', '已保存当前连接配置', 2000);
          refreshPanel();
        } else if (act === 'save-new-station') {
          const name = $('#isl-st-name')?.value?.trim() || '自定义连接';
          const source = $('#isl-st-src')?.value || 'custom';
          let url = $('#isl-st-url')?.value?.trim() || '';
          const rawKey = $('#isl-st-key')?.value?.trim() || '';
          const model = $('#isl-st-model')?.value?.trim() || '';
          if (source === 'custom' && url && !/\/v\d+(?:beta)?\/?$/i.test(url)) {
            url = url.replace(/\/+$/, '') + '/v1';
          }
          let secretId = '';
          const meta = SOURCE_META[source] || SOURCE_META.custom;
          if (rawKey && meta.secretKey && typeof w.fetch === 'function') {
            try {
              const headers = current().c?.getRequestHeaders?.() || { 'Content-Type': 'application/json' };
              const res = await w.fetch('/api/secrets/write', {
                method: 'POST',
                headers,
                body: JSON.stringify({ key: meta.secretKey, value: rawKey, label: name }),
              });
              if (res.ok) {
                const js = await res.json().catch(() => null);
                secretId = js?.id || '';
              }
            } catch (_) {}
          }
          const station = { id: 'st_' + Date.now(), name, source, url, model, secretId };
          const list = loadSavedStations();
          list.unshift(station);
          saveStationsList(list);
          islUI.stationDraft = { name: '', source, url: '', key: '', model: '' };
          islUI.sub.api = 0;
          await applySavedStation(station);
        } else if (act === 'connect-api') {
          const btn = native('api_button_openai');
          if (btn) btn.click();
          else launch(apiPane);
          w.setTimeout(() => schedulePanel(), 180);
        } else if (act === 'open-native-api') {
          launch(apiPane);
        } else if (act === 'bind-wi-char') {
          const curBook = islUI.activeBookName;
          const prof = readCharProfile(current());
          if (prof.valid) {
            await saveCharacterEdits({ world: prof.world === curBook ? '' : curBook });
          }
        } else if (act === 'add-wi-entry' && islUI.loadedBookData) {
          const entries = (islUI.loadedBookData.entries ||= {});
          const uid = String(Date.now() % 100000);
          entries[uid] = {
            uid: Number(uid),
            key: [],
            keysecondary: [],
            comment: '新条目',
            content: '',
            constant: false,
            selective: true,
            order: 100,
            position: 0,
            disable: false,
            depth: 4,
          };
          await persistLoadedWorldBook();
          islUI.sub.world = 0;
          islUI.editingLoreUid = uid;
          refreshPanel();
        } else if (act === 'open-native-world') {
          launch(native('WorldInfo'));
        } else if (act === 'open-records') {
          openSidebar(archivePage);
        } else if (act === 'open-appearance') {
          openSheet();
        }
      });

      /* --- Delegated Select & Input Changes Inside Expanded Surface --- */
      $('#surface').addEventListener('change', async (e) => {
        const t = e.target;
        if (t.id === 'isl-pick-preset') {
          const src = native('settings_preset_openai');
          if (src && t.selectedIndex >= 0) {
            src.selectedIndex = t.selectedIndex;
            src.dispatchEvent(new w.Event('change', { bubbles: true }));
            islUI.presetScrollTop = 0;
            schedulePanel();
          }
        } else if (t.id === 'isl-api-main') {
          const src = native('main_api');
          if (src) {
            src.selectedIndex = t.selectedIndex;
            src.dispatchEvent(new w.Event('change', { bubbles: true }));
            schedulePanel();
          }
        } else if (t.id === 'isl-api-src') {
          const src = native('chat_completion_source');
          if (src) {
            src.selectedIndex = t.selectedIndex;
            src.dispatchEvent(new w.Event('change', { bubbles: true }));
            schedulePanel();
          }
        } else if (t.id === 'isl-api-model') {
          const srcSel = native('chat_completion_source');
          const form = Array.from(apiPane?.querySelectorAll('#openai_api form[data-source]') || []).find((f) =>
            f.dataset.source.split(',').map((v) => v.trim()).includes(srcSel?.value),
          );
          const mSel = form?.querySelector('select[id^=model_]:not([multiple]),select[id$=_model]:not([multiple])');
          if (mSel) {
            mSel.selectedIndex = t.selectedIndex;
            mSel.dispatchEvent(new w.Event('change', { bubbles: true }));
            schedulePanel();
          }
        } else if (t.id === 'isl-st-src') {
          islUI.stationDraft.source = t.value;
          refreshPanel();
        } else if (t.id === 'isl-p-pos') {
          const posSel = native('persona_description_position');
          if (posSel) {
            posSel.value = t.value;
            posSel.dispatchEvent(new w.Event('change', { bubbles: true }));
          }
          refreshPanel();
        } else if (t.id === 'isl-wi-book') {
          islUI.activeBookName = t.value;
          islUI.editingLoreUid = '';
          await ensureWorldBookLoaded(t.value);
          refreshPanel();
        }
      });

      $('#surface').addEventListener('input', (e) => {
        const t = e.target;
        if (t.id === 'isl-char-q') {
          const pos = t.selectionStart;
          islUI.charQuery = t.value;
          refreshPanel();
          const box = $('#isl-char-q');
          if (box) {
            box.focus();
            box.setSelectionRange(pos, pos);
          }
        } else if (t.id === 'isl-p-query') {
          const pos = t.selectionStart;
          islUI.personaQuery = t.value;
          refreshPanel();
          const box = $('#isl-p-query');
          if (box) {
            box.focus();
            box.setSelectionRange(pos, pos);
          }
        } else if (t.id === 'isl-temp-rng') {
          const val = Number(t.value);
          put('isl-temp-val', val.toFixed(2));
          const x = current();
          if (x.c?.chatCompletionSettings) x.c.chatCompletionSettings.temp_openai = val;
          const nat = native('temp_openai');
          if (nat) {
            nat.value = String(val);
            nat.dispatchEvent(new w.Event('input', { bubbles: true }));
          }
        } else if (t.id === 'isl-st-name') islUI.stationDraft.name = t.value;
        else if (t.id === 'isl-st-url') islUI.stationDraft.url = t.value;
        else if (t.id === 'isl-st-key') islUI.stationDraft.key = t.value;
        else if (t.id === 'isl-st-model') islUI.stationDraft.model = t.value;
      });

      // Toast / Popup Notification Integration into Dynamic Island
      const extractToastSummary = (node) => {
        const title = node.querySelector?.('.toast-title')?.textContent?.trim() || '';
        const msg = node.querySelector?.('.toast-message')?.textContent?.trim() || '';
        if (title && msg) return `${title}：${msg}`;
        return msg || title || node.textContent?.trim() || '';
      };

      const toastObs = new w.MutationObserver((changes) => {
        if (d.hidden || !cfg.header) return;
        for (const c of changes) {
          for (const n of c.addedNodes) {
            if (!(n instanceof w.HTMLElement)) continue;
            const txt = extractToastSummary(n);
            if (n.matches('.toast-error')) return showError(txt);
            if (n.matches('.toast-warning')) return pushIslandToast('apricot', txt, 3200);
            if (n.matches('.toast-success')) return pushIslandToast('mint', txt, 2400);
            if (n.matches('.toast-info')) return pushIslandToast('lav', txt, 2600);
          }
        }
      });

      let toastBox = null;
      function watchToastContainer() {
        const next = d.getElementById('toast-container');
        if (toastBox === next) return;
        toastBox = next;
        toastObs.disconnect();
        if (toastBox) toastObs.observe(toastBox, { childList: true });
      }
      const bodyWatch = new w.MutationObserver(watchToastContainer);
      bodyWatch.observe(d.body, { childList: true });
      watchToastContainer();

      // Expose island open helper on __gridThemeStudio for easy external/preview control
      host._openIsland = (mod = 'char', sub = 0, deep = false) => {
        if (decks.includes(mod)) islUI.deep[mod] = Boolean(deep);
        setOpenMenu(mod, sub);
      };
      host._setIdleAlt = (alt) => {
        idleAltSlot = Boolean(alt);
        renderIslandState(true);
      };

      unsub.push(() => {
        toastObs.disconnect();
        bodyWatch.disconnect();
        w.clearTimeout(alertTimer);
        w.clearTimeout(doneTimer);
      });
    }

    /* =========================================================
       6. Lifecycle, Event Subscriptions & Layout Clearance
       ========================================================= */
    function activity() {
      if (d.hidden) {
        w.clearTimeout(minuteTimer);
        w.clearTimeout(alertTimer);
        w.clearTimeout(doneTimer);

        toastInfo = doneInfo = null;
        w.cancelAnimationFrame(sendFrame);
        sendFrame = 0;
        setOpenMenu('');
      } else {
        refreshBar(false);
        ensureExtMenuItem();
        installPanel();
      }
    }

    function bindEvents() {
      const { c } = current(),
        events = c.eventTypes || c.event_types;
      for (const type of [
        'GENERATION_STARTED',
        'GENERATION_ENDED',
        'GENERATION_STOPPED',
        'GENERATION_ERROR',
        'CHAT_CHANGED',
        'CHARACTER_EDITED',
        'PERSONA_CHANGED',
        'APP_READY',
        'MESSAGE_SENT',
        'MESSAGE_RECEIVED',
        'USER_MESSAGE_RENDERED',
      ]) {
        const key = events?.[type];
        const callback =
          {
            GENERATION_STARTED: generation,
            GENERATION_ENDED: finishGeneration,
            GENERATION_STOPPED: () => {
              typing = false;
              renderIslandState(true);
            },
            GENERATION_ERROR: () => {
              typing = false;
              showError();
            },
            CHAT_CHANGED: () => {

              resetStatus();
              syncNativeThemeBridge(resolveMode());
              refreshBar(false);
            },
            APP_READY: () => {
              syncNativeThemeBridge(resolveMode());
              refreshBar(false);
            },
            MESSAGE_RECEIVED: () => renderIslandState(false),
            USER_MESSAGE_RENDERED: (id) => {
              animateSend(id);
              renderIslandState(false);
            },
            MESSAGE_SENT: (id) => {
              animateSend(id);
              renderIslandState(false);
            },
          }[type] || (() => refreshBar(false));
        if (key && c.eventSource?.on) {
          c.eventSource.on(key, callback);
          unsub.push(() => c.eventSource.removeListener?.(key, callback));
        }
      }
    }

    function initTT() {
      initRail();
      initIslandAndCC();
      watchCustomStyleShield();
      installPanel();
      configureOptions();
      watchDrawers();
      refreshBar(false);
      clearance();
      const meta = d.querySelector('meta[name="theme-color"]'),
        old = meta?.content;
      holder?.addEventListener('click', beforeToggle, true);
      d.addEventListener('keydown', onEscape);
      d.addEventListener('visibilitychange', activity);
      motion.addEventListener?.('change', updateOptions);
      unsub.push(() => {
        freePrevious();
        if (meta && old) meta.content = old;
        w.clearTimeout(minuteTimer);
        w.clearTimeout(panelTimer);
        w.clearTimeout(closeTimer);

        w.clearTimeout(searchTimer);
        w.cancelAnimationFrame(sendFrame);
        w.cancelAnimationFrame(backdropRaf);
        holder?.removeEventListener('click', beforeToggle, true);
        d.removeEventListener('keydown', onEscape);
        d.removeEventListener('visibilitychange', activity);
        motion.removeEventListener?.('change', updateOptions);
        ['data-grid-header', 'data-grid-motion', 'data-grid-panel', 'data-grid-library'].forEach((k) =>
          root.removeAttribute(k),
        );
      });
      let attempts = 0,
        timer;
      function connect() {
        if (dead) return;
        if (current().c.eventSource?.on) {
          bindEvents();
          syncNativeThemeBridge(resolveMode());
          refreshBar(false);
          return;
        }
        if (++attempts < 8) timer = w.setTimeout(connect, 500 * attempts);
      }
      connect();
      unsub.push(() => w.clearTimeout(timer));
    }

    const drawers = new w.MutationObserver(drawerState);
    function watchDrawers() {
      if (!holder) return;
      drawers.disconnect();
      for (const node of holder.querySelectorAll(
        ':scope>.drawer>.drawer-content,:scope>.drawer>.drawer-toggle>.drawer-icon',
      ))
        drawers.observe(node, { attributes: true, attributeFilter: ['class'] });
      drawerState();
    }
    const changed = new w.MutationObserver(watchDrawers);
    if (holder) changed.observe(holder, { childList: true });

    function outside(e) {
      if (
        !expanded ||
        e.composedPath().includes(host) ||
        holder?.contains(e.target) ||
        e.target.closest?.(popupTargets)
      )
        return;
      if (switchingPanel) closeNative();
      if (!holder?.querySelector('.drawer-content.openDrawer')) setTools(false);
    }
    d.addEventListener('pointerdown', outside, true);

    function protectPicker(e) {
      if (!root.hasAttribute('data-grid-panel') || holder?.contains(e.target)) return;
      if (e.target.closest?.(floatingPicker) && !e.target.closest('.select2-results,.popup,.ui-widget')) {
        e.stopPropagation();
      }
    }
    for (const type of ['touchstart', 'mousedown']) {
      d.body.addEventListener(type, protectPicker, { passive: true });
      unsub.push(() => d.body.removeEventListener(type, protectPicker));
    }

    function personaTap(e) {
      const tile = e.target.closest?.('#user_avatar_block .avatar-container');
      if (!tile || quiet() || e.target.closest('button,input,a,[draggable="true"]:not(img)')) return;
      tile.animate?.(
        [{ transform: 'scale(1)' }, { transform: 'scale(.974)', offset: 0.36 }, { transform: 'scale(1)' }],
        { duration: 185, easing: 'ease-out' },
      );
    }
    holder?.addEventListener('click', personaTap, true);
    unsub.push(() => holder?.removeEventListener('click', personaTap, true));

    function clearance() {
      if (dead || frame) return;
      frame = w.requestAnimationFrame(() => {
        frame = 0;
        if (dead) return;
        const form = d.getElementById('form_sheld');
        const val = Math.max(72, (form?.offsetHeight || 0) + 12) + 'px';
        if (root.style.getPropertyValue('--grid-clearance') !== val) {
          const chat = d.getElementById('chat');
          const atEnd =
            cfg.inputStyle === 'float' &&
            chat &&
            chat.scrollTop > 0 &&
            chat.scrollHeight - chat.clientHeight - chat.scrollTop <= 2 &&
            d.activeElement?.id === 'send_textarea';
          root.style.setProperty('--grid-clearance', val);
          if (atEnd) chat.scrollTop = chat.scrollHeight;
        }
      });
    }
    const sizes = w.ResizeObserver ? new w.ResizeObserver(clearance) : null;
    const form = d.getElementById('form_sheld');
    if (form) sizes?.observe(form);

    /* =========================================================
       7. Archive Calendar & Chat Records
       ========================================================= */
    function stamp(v) {
      if (!v) return 0;
      if (typeof v === 'number' || /^\d{10,13}$/.test(v)) {
        const ms = Number(v);
        return ms < 1e11 ? ms * 1000 : ms;
      }
      const s = String(v);
      const parsed = Date.parse(s);
      if (Number.isFinite(parsed)) return parsed;
      const m = s.match(
        /(\d{4})[-/年](\d{1,2})[-/月](\d{1,2})(?:[日 @T-]+(\d{1,2})[:-](\d{1,2})(?:[:-](\d{1,2}))?)?/,
      );
      return m ? +new Date(+m[1], m[2] - 1, +m[3], +m[4] || 0, +m[5] || 0, +m[6] || 0) : 0;
    }
    const pad = (n) => String(n).padStart(2, '0');
    function ymd(v) {
      const t = new Date(v);
      return t.getFullYear() + '-' + pad(t.getMonth() + 1) + '-' + pad(t.getDate());
    }
    function addDays(messages, target = days) {
      for (const msg of messages || []) {
        const ts = stamp(msg?.send_date || msg?.timestamp || msg?.date);
        if (ts > 0 && Number.isFinite(+new Date(ts))) target.add(ymd(ts));
      }
    }
    function calendar() {
      const yr = month.getFullYear(),
        mo = month.getMonth(),
        box = $('#days');
      put('month', yr + ' 年 ' + (mo + 1) + ' 月');
      const first = new Date(yr, mo, 1),
        end = new Date(yr, mo + 1, 0).getDate();
      const today = ymd(Date.now());
      box.replaceChildren();
      const cell = (t) => {
        const n = d.createElement('span');
        n.textContent = t;
        box.append(n);
        return n;
      };
      for (const day of '一二三四五六日') cell(day).className = 'sub';
      for (let i = 0; i < (first.getDay() + 6) % 7; i++) cell('');
      for (let i = 1; i <= end; i++) {
        const s = ymd(new Date(yr, mo, i)),
          n = cell(i);
        if (days.has(s)) n.classList.add('lit');
        if (s === today) n.classList.add('today');
      }
      const earliest = [...days].sort()[0];
      put('since', earliest || '—');
      put(
        'duration',
        earliest ? Math.max(1, Math.round((Date.parse(today) - Date.parse(earliest)) / 86400000) + 1) : '—',
      );
      put('calinfo', detail);
    }
    function stats() {
      const rows = model?.rows || [];
      const valid = model?.complete && rows.every((r) => r.count != null);
      put('sessions', model?.complete ? rows.length : '—');
      put('total', valid ? rows.reduce((n, r) => n + r.count, 0).toLocaleString() : '—');
      calendar();
    }
    function stopRead() {
      pending++;
      controller?.abort();
      controller = null;
    }
    function nativeAction(id) {
      const btn = d.getElementById(id);
      if (!btn) {
        put('notice', '请在 TT 的聊天菜单中操作');
        return;
      }
      closeBookImmediate();
      btn.click();
    }

    $('#profileTab').onclick = () => fadeTab('profile');
    $('#historyTab').onclick = () => fadeTab('history');
    $('#dismiss').onclick = closeSidebar;
    $('#groupMore').onclick = () => loadBook(true);
    $('#newchat').onclick = () => nativeAction('option_start_new_chat');
    shadow.querySelectorAll('.manage').forEach((b) => (b.onclick = () => nativeAction('option_select_chat')));
    $('#refresh').onclick = () => loadBook();
    $('#find').oninput = () => {
      offsets.history = 0;
      pageLimit = 50;
      $('#history').scrollTop = 0;
      w.clearTimeout(searchTimer);
      searchTimer = w.setTimeout(renderList, 90);
    };
    $('#prev').onclick = () => {
      month = new Date(month.getFullYear(), month.getMonth() - 1, 1);
      calendar();
    };
    $('#next').onclick = () => {
      month = new Date(month.getFullYear(), month.getMonth() + 1, 1);
      calendar();
    };
    $('#month').onclick = () => {
      month = new Date();
      calendar();
    };

    async function post(path, body, x, signal) {
      const r = await w.fetch(path, {
        method: 'POST',
        headers: x.c.getRequestHeaders?.() || { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal,
      });
      if (!r.ok) throw Error('TT ' + r.status);
      const data = await r.json();
      if (!data || data.error) throw Error('TT data');
      return data;
    }
    const fresh = (version, x) => !dead && libOpen && pending === version && current().token === x.token;
    function formatRow(raw, x) {
      const id = strip(raw.file_name || raw.file_id),
        active = id === x.id;
      const chat = active && Array.isArray(x.c.chat) ? x.c.chat : null;
      const last = chat?.[chat.length - 1];
      const num = raw.message_count ?? raw.chat_items;
      const count = chat?.length || (num != null && num !== '' && Number.isFinite(+num) ? +num : null);
      const preview = String(last?.mes || raw.preview_message || raw.mes || raw.preview || raw.last_message || '')
        .slice(0, 220)
        .replace(/\s+/g, ' ')
        .trim();
      return {
        id,
        active,
        count,
        preview,
        ts: stamp(last?.send_date) || stamp(raw.last_mes) || stamp(raw.date) || stamp(id),
      };
    }
    async function loadBook(all = false) {
      if (!cfg.archive || d.hidden || !libOpen) return;
      if (model && model.key === current().key) rememberPage();
      $('#groupMore').hidden = true;
      stopRead();
      const version = pending,
        x = current();
      controller = new w.AbortController();
      const signal = controller.signal;
      model = { ...x, rows: [], complete: false };
      loading = !!x.key;
      $('#entries').replaceChildren();
      $('#hint').textContent = '';
      put('notice', x.key ? '正在读取对话列表…' : '请先打开角色或群聊');
      days.clear();
      pins = new Set();
      if (bookKey !== x.key) {
        bookKey = x.key;
        offsets.profile = offsets.history = 0;
        search = '';
        pageLimit = 50;
        month = new Date();
      }
      $('#find').value = search;
      $('#newchat').disabled = !x.key;
      $('#scan').disabled = true;
      detail = x.key ? '相伴天数和日历暂按当前对话统计' : '请先打开角色或群聊';
      stats();
      const messages = x.key ? x.c.chat || [] : [];
      for (let k = 0; k < messages.length; k += 400) {
        if (k) await new Promise((done) => w.setTimeout(done, 0));
        if (!fresh(version, x)) return;
        addDays(messages.slice(k, k + 400));
      }
      stats();
      loading = !!x.key;
      renderList();
      put('notice', x.key ? '正在读取对话列表…' : '请先打开角色或群聊');
      if (!x.key) return;
      try {
        const a = JSON.parse(w.localStorage.getItem('grid.pins.' + x.key));
        if (Array.isArray(a)) pins = new Set(a);
      } catch (_) {}
      let raw = [],
        failedCount = 0;
      try {
        if (x.group) {
          const ids = [...new Set([x.id, ...[...(x.subject.chats || [])].reverse()].filter(Boolean))];
          const limit = all ? ids.length : cfg.lowPower ? 0 : 10;
          for (const [index, id] of ids.entries()) {
            if (index >= limit) {
              raw.push({ file_name: id });
              continue;
            }
            if (!fresh(version, x)) return;
            try {
              const r = await post('/api/chats/group/info', { id }, x, signal);
              raw.push({ ...r, file_name: r.file_name || id });
            } catch (_) {
              failedCount++;
              raw.push({ file_name: id });
            }
          }
        } else {
          if (!x.subject.avatar) throw Error('avatar');
          const data = await post(
            '/api/characters/chats',
            { avatar_url: x.subject.avatar, ch_name: x.name },
            x,
            signal,
          );
          raw = Object.values(data);
        }
        if (!fresh(version, x)) return;
        model.complete = true;
        $('#groupMore').hidden =
          $('#appearance').hidden === false || !x.group || all || x.subject.chats?.length <= (cfg.lowPower ? 0 : 10);
        model.more = x.group && !all && x.subject.chats?.length > (cfg.lowPower ? 0 : 10);
        put('notice', failedCount ? '部分群聊摘要暂不可用' : '');
      } catch (_) {
        if (!fresh(version, x)) return;
        put('notice', '未能读取全部记录，可刷新或点「管理」打开 TT 原生列表');
      }
      const rows = new Map();
      for (const r of raw)
        if (r?.file_name || r?.file_id) {
          const row = formatRow(r, x);
          rows.set(row.id, row);
        }
      if (x.id && !rows.has(x.id)) rows.set(x.id, formatRow({ file_name: x.id }, x));
      model.rows = [...rows.values()];
      loading = false;
      if (model.complete) restoreCalendar();
      renderList();
      stats();
      if (pageShown === 'history') restorePage();
    }

    function renderList() {
      const list = $('#entries'),
        query = $('#find').value.trim().toLowerCase();
      list.replaceChildren();
      const rows = (model?.rows || [])
        .filter((r) => !query || (r.id + ' ' + r.preview).toLowerCase().includes(query))
        .sort((a, b) => Number(pins.has(b.id)) - Number(pins.has(a.id)) || b.ts - a.ts || b.id.localeCompare(a.id));
      put('hint', loading || rows.length || !model?.key ? '' : query ? '没有匹配的记录' : '还没有对话');
      let cursor = 0;
      function more() {
        const batch = rows.slice(cursor, cursor + (cursor ? 50 : pageLimit));
        cursor += batch.length;
        for (const r of batch) {
          const line = d.createElement('div');
          line.className = 'history-line' + (r.active ? ' current' : '');
          line.innerHTML =
            '<button type="button" class="go"><strong class="cut"></strong><span class="mini"></span><span class="summary"></span></button><button type="button" class="pin"></button>';
          const go = line.firstChild,
            pin = line.lastChild;
          go.firstChild.textContent = r.id;
          go.title = r.id;
          go.children[1].textContent = [
            r.active ? '当前' : '',
            r.ts ? ymd(r.ts) : '',
            r.count != null ? r.count + ' 条' : '',
          ]
            .filter(Boolean)
            .join(' · ');
          go.lastChild.textContent = r.preview;
          go.onclick = () => switchTo(r);
          pin.textContent = pins.has(r.id) ? '取消置顶' : '置顶';
          pin.setAttribute('aria-pressed', String(pins.has(r.id)));
          pin.onclick = () => {
            if (pins.has(r.id)) pins.delete(r.id);
            else pins.add(r.id);
            try {
              w.localStorage.setItem('grid.pins.' + model.key, JSON.stringify([...pins]));
            } catch (_) {
              put('notice', '置顶仅在本次打开期间有效');
            }
            renderList();
          };
          list.append(line);
        }
        if (cursor < rows.length) {
          const btn = d.createElement('button');
          btn.type = 'button';
          btn.className = 'icon-btn';
          btn.textContent = '显示更多';
          btn.onclick = () => {
            btn.remove();
            pageLimit = cursor + 50;
            more();
          };
          list.append(btn);
        }
      }
      more();
    }

    let switching = false;
    async function switchTo(r) {
      const x = current();
      if (switching || !model || model.token !== x.token) {
        refreshBar(false);
        return;
      }
      if (r.active) {
        closeBookImmediate();
        return;
      }
      if (d.body.matches('[data-generating="true"],[data-swiping="true"]')) {
        put('notice', '请等本次生成结束后再切换');
        return;
      }
      const run = x.group ? x.c.openGroupChat : x.c.openCharacterChat;
      if (typeof run !== 'function') {
        nativeAction('option_select_chat');
        return;
      }
      switching = true;
      closeBookImmediate();
      try {
        await run.apply(x.c, x.group ? [x.c.groupId, r.id] : [r.id]);
      } catch (_) {
        if (!dead) {
          openBook(false);
          put('notice', '切换失败，请从「管理」打开记录');
        }
      } finally {
        switching = false;
        refreshBar(false);
      }
    }

    const dateCache = new Map();
    const archiveKey = (x, r) => JSON.stringify([x.key, r.id]);
    const revision = (r) => (r.ts && r.count != null ? String(r.ts) + '/' + r.count : '');
    function getCached(x, r) {
      const found = dateCache.get(archiveKey(x, r));
      return found && found.version === revision(r) ? found.days : null;
    }
    function remember(x, r, values) {
      const version = revision(r);
      if (!version) return;
      dateCache.set(archiveKey(x, r), { version, days: [...values] });
      if (dateCache.size > 500) dateCache.delete(dateCache.keys().next().value);
    }
    function restoreCalendar() {
      let missing = 0;
      for (const r of model.rows) {
        if (r.active && model.c.chat?.length) continue;
        const values = getCached(model, r);
        if (values) values.forEach((v) => days.add(v));
        else missing++;
      }
      detail = missing
        ? '已统计 ' + days.size + ' 个聊天日，还有 ' + missing + ' 个对话待同步'
        : '已统计 ' + days.size + ' 个聊天日';
      $('#scan').textContent = missing ? '同步剩余日期' : '日期已同步';
      $('#scan').disabled = !missing;
    }
    $('#scan').onclick = async () => {
      if (!model || loading || !model.complete || current().token !== model.token) return;
      const x = model,
        version = pending,
        signal = controller.signal;
      $('#scan').disabled = true;
      let i = 0,
        failedCount = 0;
      for (const r of x.rows) {
        if (!fresh(version, x) || d.hidden) return;
        detail = '正在读取 ' + ++i + ' / ' + x.rows.length + '，关闭页面可停止';
        put('calinfo', detail);
        if ((r.active && x.c.chat?.length) || getCached(x, r)) continue;
        try {
          const data = await (x.group
            ? post('/api/chats/group/get', { id: r.id }, x, signal)
            : post('/api/chats/get', { ch_name: x.name, avatar_url: x.subject.avatar, file_name: r.id }, x, signal));
          if (!fresh(version, x)) return;
          if (!Array.isArray(data)) throw Error('messages');
          const values = new Set();
          for (let start = 0; start < data.length; start += 400) {
            if (start) await new Promise((done) => w.setTimeout(done, 0));
            if (!fresh(version, x) || d.hidden) return;
            addDays(data.slice(start, start + 400), values);
          }
          values.forEach((v) => days.add(v));
          remember(x, r, values);
        } catch (_) {
          failedCount++;
        }
        await new Promise((done) => w.setTimeout(done, cfg.lowPower ? 64 : 16));
      }
      if (!fresh(version, x)) return;
      detail = '已统计 ' + days.size + ' 个聊天日' + (failedCount ? '，' + failedCount + ' 个对话未能读取' : '');
      calendar();
      $('#scan').disabled = !failedCount;
      $('#scan').textContent = failedCount ? '重试未读日期' : '日期已同步';
    };

    /* =========================================================
       8. Extension Settings Panel, FAB & Appearance Controls
       ========================================================= */
    function installPanel() {
      const mountPoint = d.getElementById('extensions_settings2') || d.getElementById('extensions_settings');
      if (!mountPoint || d.getElementById(PANEL_ID)) return;
      const panel = d.createElement('div');
      panel.id = PANEL_ID;
      panel.className = 'extension_container';
      panel.innerHTML =
        '<div class="inline-drawer"><div class="inline-drawer-toggle inline-drawer-header"><b>Grid Minimal · TT</b><div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div></div><div class="inline-drawer-content"><div class="grid-actions"><button type="button" class="menu_button">外观与排版</button><button type="button" class="menu_button">角色档案</button><button type="button" class="menu_button">聊天记录</button></div></div></div>';
      const [style, archive, history] = panel.querySelectorAll('button');
      style.onclick = openSheet;
      archive.onclick = () => openBook(true);
      history.onclick = () => openBook(false);
      mountPoint.append(panel);
    }

    function cleanupTT() {
      closeBookImmediate();
      drawers.disconnect();
      changed.disconnect();
      sizes?.disconnect();
      w.cancelAnimationFrame(frame);
      unsub.forEach((f) => {
        try {
          f();
        } catch (_) {}
      });
      d.removeEventListener('pointerdown', outside, true);
      root.removeAttribute('data-grid-tools');
      root.style.removeProperty('--grid-clearance');
    }

    let drag = null,
      ignoreClick = false;
    function placeFab(x, y) {
      if (dead || fab.hidden) return;
      const vv = w.visualViewport,
        l = vv?.offsetLeft || 0,
        t = vv?.offsetTop || 0;
      const W = vv?.width || w.innerWidth,
        H = vv?.height || w.innerHeight;
      const maxX = Math.max(8, W - 48),
        maxY = Math.max(8, H - 56);
      const px = x != null ? clamp(x, l + 8, l + maxX) : cfg.fabX > 0.5 ? l + maxX : l + 8;
      const py =
        y != null ? clamp(y, t + 8, t + maxY) : clamp(t + 8 + (maxY - 8) * (cfg.fabY ?? 0.22), t + 8, t + maxY);
      fab.style.left = px + 'px';
      fab.style.top = py + 'px';
      const onRight = px - l + 20 >= W / 2;
      fab.classList.toggle('parked-r', Boolean(cfg.fabParked && !drag && onRight));
      fab.classList.toggle('parked-l', Boolean(cfg.fabParked && !drag && !onRight));
    }
    fab.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || drag) return;
      ignoreClick = false;
      const r = fab.getBoundingClientRect();
      drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, ox: r.left, oy: r.top, moved: false };
      fab.setPointerCapture(e.pointerId);
    });
    fab.addEventListener('pointermove', (e) => {
      if (drag?.id !== e.pointerId) return;
      const dx = e.clientX - drag.sx,
        dy = e.clientY - drag.sy;
      if (!drag.moved && Math.hypot(dx, dy) < 6) return;
      drag.moved = true;
      fab.classList.remove('parked-r', 'parked-l');
      placeFab(drag.ox + dx, drag.oy + dy);
    });
    const endDrag = (e) => {
      if (drag?.id !== e.pointerId) return;
      const moved = drag.moved,
        r = fab.getBoundingClientRect();
      drag = null;
      if (moved) {
        ignoreClick = true;
        const vv = w.visualViewport,
          W = vv?.width || w.innerWidth,
          H = vv?.height || w.innerHeight;
        cfg.fabX = r.left + 20 >= W / 2 ? 1 : 0;
        cfg.fabY = clamp((r.top - (vv?.offsetTop || 0) - 8) / Math.max(1, H - 64), 0.05, 0.92);
        cfg.fabParked = true;
        saveCfg();
        placeFab();
      }
    };
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((ev) => fab.addEventListener(ev, endDrag));
    fab.addEventListener('click', () => {
      if (ignoreClick) {
        ignoreClick = false;
        return;
      }
      openSheet();
    });

    function syncColorGroup(prefix, modeKey, dayKey, nightKey, isDay) {
      const box = $('#sw-' + prefix);
      if (!box) return;
      const isAuto = cfg[modeKey] !== 'custom',
        curHex = (isDay ? cfg[dayKey] : cfg[nightKey] || '').toLowerCase();
      box.querySelector('[data-auto]')?.classList.toggle('active', isAuto);
      box
        .querySelectorAll('.sw')
        .forEach((b) => b.classList.toggle('active', !isAuto && (b.dataset.col || '').toLowerCase() === curHex));
      const picker = $('#pick-' + prefix);
      if (picker && isHex(curHex)) picker.value = curHex;
    }

    function syncSheetUI() {
      const effMode = resolveMode(),
        isDay = effMode === 'day';
      const toggle = $('#quick-toggle');
      toggle.setAttribute('aria-label', isDay ? '切到夜间' : '切到日间');
      toggle.innerHTML =
        '<svg viewBox="0 0 24 24">' +
        (isDay
          ? '<path d="M20 14A9 9 0 0 1 10 4a8.5 8.5 0 1 0 10 10Z"/>'
          : '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>') +
        '</svg>';
      shadow.querySelectorAll('.seg[data-bind]').forEach((seg) => {
        const val = String(cfg[seg.dataset.bind]);
        seg.querySelectorAll('button').forEach((b) => b.classList.toggle('active', b.dataset.val === val));
      });
      $('#val-avatarSize').textContent = cfg.avatarSize + 'px';
      $('#rng-avatarSize').value = cfg.avatarSize;
      $('#val-chatSize').textContent = cfg.chatSize + 'px';
      $('#rng-chatSize').value = cfg.chatSize;
      $('#val-chatLh').textContent = Number(cfg.chatLh).toFixed(2);
      $('#rng-chatLh').value = cfg.chatLh;
      $('#btn-qtFollow').classList.toggle('active', cfg.qtSizeFollow);
      $('#val-qtSize').textContent = cfg.qtSizeFollow ? '跟随' : cfg.qtSize + 'px';
      $('#rng-qtSize').value = cfg.qtSize;
      $('#rng-qtSize').disabled = cfg.qtSizeFollow;
      $('#btn-qtItalic').classList.toggle('active', cfg.qtItalic);
      $('#row-qtBg').style.display = cfg.qtPreset === 'pill' ? 'flex' : 'none';
      $('#btn-emFollow').classList.toggle('active', cfg.emSizeFollow);
      $('#val-emSize').textContent = cfg.emSizeFollow ? '跟随' : cfg.emSize + 'px';
      $('#rng-emSize').value = cfg.emSize;
      $('#rng-emSize').disabled = cfg.emSizeFollow;
      $('#val-bqSize').textContent = cfg.bqSize + 'px';
      $('#rng-bqSize').value = cfg.bqSize;
      syncColorGroup('chatColor', 'chatColorMode', 'chatColorDay', 'chatColorNight', isDay);
      syncColorGroup('qtColor', 'qtColorMode', 'qtColorDay', 'qtColorNight', isDay);
      syncColorGroup('qtBg', 'qtBgMode', 'qtBgDay', 'qtBgNight', isDay);
      syncColorGroup('emColor', 'emColorMode', 'emColorDay', 'emColorNight', isDay);
      syncColorGroup('bqColor', 'bqColorMode', 'bqColorDay', 'bqColorNight', isDay);

      const pvAv = $('#pv-av');
      pvAv.dataset.av = cfg.avatarStyle;
      pvAv.style.width = pvAv.style.height = Math.min(44, cfg.avatarSize) + 'px';
      const pvBody = $('#pv-body');
      pvBody.style.fontSize = cfg.chatSize + 'px';
      pvBody.style.lineHeight = cfg.chatLh;
      pvBody.style.fontWeight = cfg.chatWeight;
      pvBody.style.color =
        cfg.chatColorMode === 'custom' ? (isDay ? cfg.chatColorDay : cfg.chatColorNight) : 'var(--ink)';
      const pvQ = $('#pv-q');
      const defQtCol =
        cfg.qtPreset === 'threads' || cfg.qtPreset === 'pure'
          ? isDay
            ? '#14161a'
            : '#f2f2f7'
          : isDay
            ? '#2c2c34'
            : '#b8b8c0';
      pvQ.style.fontSize = cfg.qtSizeFollow ? 'inherit' : cfg.qtSize + 'px';
      pvQ.style.fontWeight = cfg.qtWeight;
      pvQ.style.fontStyle = cfg.qtItalic ? 'italic' : 'normal';
      pvQ.style.color = cfg.qtColorMode === 'custom' ? (isDay ? cfg.qtColorDay : cfg.qtColorNight) : defQtCol;
      pvQ.style.background =
        cfg.qtPreset === 'pill'
          ? cfg.qtBgMode === 'custom'
            ? isDay
              ? cfg.qtBgDay
              : cfg.qtBgNight
            : isDay
              ? '#f1f2f6'
              : '#2c2c30'
          : 'transparent';
      pvQ.style.border = cfg.qtPreset === 'outline' ? '1px solid var(--line)' : 'none';
      pvQ.style.padding = cfg.qtPreset === 'pill' || cfg.qtPreset === 'outline' ? '2px 6px' : '0';
      pvQ.style.borderRadius = cfg.qtPreset === 'pill' || cfg.qtPreset === 'outline' ? '6px' : '0';
      pvQ.style.textDecoration =
        cfg.qtPreset === 'threads' ? 'underline dashed ' + (isDay ? '#b4b6c2' : 'rgba(255,255,255,.28)') : 'none';
      pvQ.style.textUnderlineOffset = '4px';
      const pvEm = $('#pv-em');
      pvEm.style.fontStyle = cfg.emStyle;
      pvEm.style.fontSize = cfg.emSizeFollow ? 'inherit' : cfg.emSize + 'px';
      pvEm.style.color =
        cfg.emColorMode === 'custom' ? (isDay ? cfg.emColorDay : cfg.emColorNight) : isDay ? '#6e6e78' : '#a0a0a8';
      const pvBq = $('#pv-bq');
      pvBq.style.fontSize = cfg.bqSize + 'px';
      pvBq.style.color = cfg.bqColorMode === 'custom' ? (isDay ? cfg.bqColorDay : cfg.bqColorNight) : 'var(--sub)';
    }

    function ensureExtMenuItem() {
      const menu = d.getElementById('extensionsMenu');
      if (!menu || d.getElementById(EXT_ITEM_ID)) return;
      const item = d.createElement('div');
      item.id = EXT_ITEM_ID;
      item.className = 'list-group-item flex-container flexGap5 interactable';
      item.tabIndex = 0;
      item.innerHTML =
        '<div class="fa-solid fa-sliders extensionsMenuExtensionButton"></div><span>Grid 外观与排版</span>';
      item.addEventListener('click', (e) => {
        e.stopPropagation();
        menu.style.display = 'none';
        openSheet();
      });
      menu.prepend(item);
    }

    function syncEntryMode() {
      fab.hidden = cfg.entryMode !== 'float';
      if (!fab.hidden) placeFab();
      ensureExtMenuItem();
    }

    function applyTheme() {
      if (dead) return;
      const effMode = resolveMode();
      root.setAttribute('data-grid-mode', effMode);
      root.setAttribute('data-grid-avatar', cfg.avatarStyle);
      root.setAttribute('data-grid-input', cfg.inputStyle);
      root.dataset.gridWallpaper = cfg.wallpaper;
      root.dataset.gridMaterial = cfg.material;
      let st = d.getElementById(STYLE_ID);
      if (!st) {
        st = d.createElement('style');
        st.id = STYLE_ID;
        d.head.appendChild(st);
      }
      const nextCss = buildVarsCss(cfg, effMode);
      if (st.textContent !== nextCss) st.textContent = nextCss;
      host.toggleAttribute('light', effMode === 'day');
      syncNativeThemeBridge(effMode);
      updateOptions();
      syncEntryMode();
      syncSheetUI();
      renderIslandState(false);
    }

    shadow.querySelectorAll('.tab').forEach((btn) =>
      btn.addEventListener('click', () => {
        rememberPage();
        selectPane(btn.dataset.tab);
        restorePage();
      }),
    );
    $('#quick-toggle').addEventListener('click', () => {
      cfg.mode = resolveMode() === 'day' ? 'night' : 'day';
      saveCfg();
      applyTheme();
    });
    $('#restore-tt-theme').addEventListener('click', async () => {
      cfg.syncTheme = false;
      saveCfg();
      await restoreNativeTTTheme();
      applyTheme();
      pushIslandToast('mint', '已恢复原酒馆主题配置', 2600);
    });
    $('#reset-all').addEventListener('click', () => {
      cfg = { ...DEFAULTS, entryMode: cfg.entryMode };
      saveCfg();
      applyTheme();
    });
    shadow.querySelectorAll('.seg[data-bind]').forEach((seg) =>
      seg.addEventListener('click', (e) => {
        const b = e.target.closest('button[data-val]');
        if (!b) return;
        const k = seg.dataset.bind,
          v = b.dataset.val;
        cfg[k] = k === 'chatWeight' || k === 'qtWeight' ? Number(v) : v;
        if (k === 'qtPreset') {
          if (v === 'threads' && cfg.qtWeight < 600) cfg.qtWeight = 600;
          if (v === 'pill' && cfg.qtWeight === 600) cfg.qtWeight = 400;
        }
        saveCfg();
        applyTheme();
      }),
    );
    const RANGES = {
      glassOpacity: [40, 96],
      glassBlur: [0, 24],
      avatarSize: [34, 48],
      chatSize: [12, 22],
      chatLh: [1.4, 2.2],
      qtSize: [12, 22],
      emSize: [12, 21],
      bqSize: [12, 20],
    };
    Object.keys(RANGES).forEach((k) => {
      const rng = $('#rng-' + k);
      if (k === 'glassOpacity' || k === 'glassBlur') rng?.addEventListener('change', saveCfg);
      rng?.addEventListener('input', () => {
        cfg[k] = Number(Number(rng.value).toFixed(2));
        if (k === 'glassOpacity' || k === 'glassBlur') {
          syncMaterial();
          return;
        }
        saveCfg();
        applyTheme();
      });
    });
    shadow.querySelectorAll('[data-step]').forEach((btn) =>
      btn.addEventListener('click', () => {
        const [k, dStr] = btn.dataset.step.split(':'),
          [lo, hi] = RANGES[k];
        if (k === 'qtSize' && cfg.qtSizeFollow) cfg.qtSizeFollow = false;
        if (k === 'emSize' && cfg.emSizeFollow) cfg.emSizeFollow = false;
        cfg[k] = clamp(Number((Number(cfg[k]) + Number(dStr)).toFixed(2)), lo, hi);
        saveCfg();
        applyTheme();
      }),
    );
    $('#btn-qtFollow').addEventListener('click', () => {
      cfg.qtSizeFollow = !cfg.qtSizeFollow;
      saveCfg();
      applyTheme();
    });
    $('#btn-qtItalic').addEventListener('click', () => {
      cfg.qtItalic = !cfg.qtItalic;
      saveCfg();
      applyTheme();
    });
    $('#btn-emFollow').addEventListener('click', () => {
      cfg.emSizeFollow = !cfg.emSizeFollow;
      saveCfg();
      applyTheme();
    });
    const bindCol = (p, mK, dK, nK) => {
      $('#sw-' + p)?.addEventListener('click', (e) => {
        if (e.target.closest('[data-auto]')) {
          cfg[mK] = 'auto';
          saveCfg();
          applyTheme();
          return;
        }
        const sw = e.target.closest('.sw[data-col]');
        if (sw) {
          cfg[mK] = 'custom';
          cfg[resolveMode() === 'day' ? dK : nK] = sw.dataset.col;
          saveCfg();
          applyTheme();
        }
      });
      $('#pick-' + p)?.addEventListener('input', (e) => {
        cfg[mK] = 'custom';
        cfg[resolveMode() === 'day' ? dK : nK] = e.target.value;
        saveCfg();
        applyTheme();
      });
    };
    bindCol('chatColor', 'chatColorMode', 'chatColorDay', 'chatColorNight');
    bindCol('qtColor', 'qtColorMode', 'qtColorDay', 'qtColorNight');
    bindCol('qtBg', 'qtBgMode', 'qtBgDay', 'qtBgNight');
    bindCol('emColor', 'emColorMode', 'emColorDay', 'emColorNight');
    bindCol('bqColor', 'bqColorMode', 'bqColorDay', 'bqColorNight');

    const onSysScheme = () => {
      if (cfg.mode === 'auto') applyTheme();
    };
    const onResize = () => {
      if (!drag) placeFab();
      clearance();
      renderIslandState(false);
    };
    const onDocDown = (e) => {
      if (e.target?.closest?.('#extensionsMenuButton')) ensureExtMenuItem();
    };
    d.addEventListener('pointerdown', onDocDown, true);
    sysLightMq.addEventListener?.('change', onSysScheme);
    w.addEventListener('resize', onResize);
    w.visualViewport?.addEventListener('resize', onResize);

    d.body.appendChild(host);
    initTT();
    applyTheme();
    placeFab();

    function destroy() {
      root.removeAttribute('data-grid-deck');
      if (dead) return;
      dead = true;
      cleanupTT();
      d.getElementById(PANEL_ID)?.remove();
      w.removeEventListener('pagehide', onHide);
      host.remove();
      d.getElementById(STYLE_ID)?.remove();
      d.getElementById(EXT_ITEM_ID)?.remove();
      root.style.removeProperty('--grid-glass-opacity');
      root.style.removeProperty('--grid-blur');
      root.removeAttribute('data-grid-material');
      root.removeAttribute('data-grid-wallpaper');
      root.removeAttribute('data-grid-library');
      backdropModule?.then((mod) => mod?.applyWindowBackdrop?.());
      ['data-grid-mode', 'data-grid-avatar', 'data-grid-input'].forEach((a) => root.removeAttribute(a));
      d.removeEventListener('pointerdown', onDocDown, true);
      sysLightMq.removeEventListener?.('change', onSysScheme);
      w.removeEventListener('resize', onResize);
      w.visualViewport?.removeEventListener('resize', onResize);
      if (w.__gridThemeStudio === api) delete w.__gridThemeStudio;
    }

    const api = {
      open: openSheet,
      close: closeSidebar,
      destroy,
      apply: applyTheme,
      restoreTheme: restoreNativeTTTheme,
    };
    w.__gridThemeStudio = api;
    function onHide(event) {
      if (!event.persisted) destroy();
    }
    w.addEventListener('pagehide', onHide);
  }

  if (d.readyState === 'loading' || !d.body) d.addEventListener('DOMContentLoaded', mount, { once: true });
  else mount();
})();
