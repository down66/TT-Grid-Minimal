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
    scrollGuard: true,
    inputGesture: false,
    fullBleed: true,
    islandHeight: 68,
    avatarStyle: 'threads',
    avatarSize: 40,
    chatStyle: 'bubble',
    inputStyle: 'float',
    islandStyle: 'classic',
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
    chatWidth: 96,
    chatParaGap: 0.75,
    chatMesGap: 14,
    chatLetterSpace: 0,
    chatIndent: 0,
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
          syncTheme: true,
          archive: true,
          bubble: true,
          scrollGuard: r.scrollGuard !== false,
          inputGesture: Boolean(r.inputGesture),
          fullBleed: r.fullBleed !== false,
          avatarStyle: ['threads', 'ins', 'circle', 'square'].includes(r.avatarStyle) ? r.avatarStyle : 'threads',
          avatarSize: clamp(r.avatarSize ?? 40, 34, 48),
          chatStyle: ['bubble', 'snow', 'minimal'].includes(r.chatStyle) ? r.chatStyle : 'bubble',
          inputStyle: ['float', 'dock', 'podcast', 'minimal'].includes(r.inputStyle) ? r.inputStyle : (r.inputStyle === 'snow' ? 'podcast' : 'float'),
          islandStyle: ['classic', 'compact', 'podcast', 'minimal', 'duoglass'].includes(r.islandStyle) ? r.islandStyle : (r.islandStyle === 'snow' ? 'podcast' : 'classic'),
          wallpaper: r.wallpaper === 'tt' ? 'tt' : 'grid',
          material: r.material === 'glass' ? 'glass' : 'solid',
          glassOpacity: clamp(r.glassOpacity ?? 78, 40, 96),
          glassBlur: clamp(r.glassBlur ?? 12, 0, 24),
          entryMode: ['float', 'menu'].includes(r.entryMode) ? r.entryMode : 'menu',
          chatSize: clamp(r.chatSize ?? 16, 12, 22),
          chatLh: clamp(r.chatLh ?? 1.72, 1.4, 2.2),
          chatWeight: [400, 450, 500].includes(Number(r.chatWeight)) ? Number(r.chatWeight) : 400,
          chatWidth: clamp(r.chatWidth ?? 96, 70, 100),
          chatParaGap: clamp(r.chatParaGap ?? 0.75, 0.2, 1.8),
          chatMesGap: clamp(r.chatMesGap ?? 14, 4, 28),
          chatLetterSpace: clamp(r.chatLetterSpace ?? 0, -0.02, 0.12),
          chatIndent: Number(r.chatIndent) === 2 ? 2 : 0,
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
    return `:root[data-grid-mode]{--avatar-size:${c.avatarSize}px;--chat-font-size:${c.chatSize}px;--chat-line-height:${c.chatLh};--chat-font-weight:${c.chatWeight};--chat-mes-width:${c.chatWidth}%;--chat-para-gap:${c.chatParaGap}em;--chat-mes-gap:${c.chatMesGap}px;--chat-letter-spacing:${c.chatLetterSpace}em;--chat-text-indent:${c.chatIndent}em;--chat-text-color:${chatCol};--quote-talk-font-size:${c.qtSizeFollow ? 'inherit' : c.qtSize + 'px'};--quote-talk-color:${qtCol};--quote-talk-bg:${qtBg};--quote-talk-border:${qtBd};--quote-talk-radius:${qtRad};--quote-talk-padding:${qtPad};--quote-talk-margin:${qtMar};--quote-talk-weight:${c.qtWeight};--quote-talk-style:${c.qtItalic ? 'italic' : 'normal'};--quote-talk-deco:${qtDeco};--em-font-style:${c.emStyle};--em-font-size:${c.emSizeFollow ? 'inherit' : c.emSize + 'px'};--em-text-color:${emCol};--blockquote-font-size:${c.bqSize}px;--blockquote-color:${bqCol}}`;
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
  Grid Minimal 3.10.0 · Dynamic Island
   - Modeled strictly after bc394549.jpg:
     1) Single Unified 28px Rounded Card + Crisp Hairline Header Strip
     2) Detached Bottom Floating Capsule Dock with Circular Orbs & 2x3 Pager
     3) Subtle Timeline Group Connectors, Recessed Pill Controls & Go-Arrow Footer
     4) 100% Native Drawer Replacement (Zero Stuffed Native Panels, Zero Duplicates)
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
  /* Pure Neutral iOS Dark Grayscale (Zero Blue Tint! Exact iOS Dark HIG Grays) */
  --isl-bg:#242426;
  --isl-shell-bg:#1c1c1e;
  --isl-head-bg:transparent;
  --isl-well:#2c2c2e;
  --isl-well-hv:#3a3a3c;
  --isl-in:#1c1c1e;
  --isl-pill:#2c2c2e;
  --isl-pill-edge:rgba(255,255,255,.11);
  --isl-ink:#f5f5f5;
  --isl-sub:#9a9a9a;
  --isl-muted:#6e6e6e;
  --isl-line:rgba(255,255,255,.08);
  --isl-edge:rgba(255,255,255,.12);
  --isl-btn:linear-gradient(180deg,#48484a 0%,#3a3a3c 100%);
  --isl-btn-fg:#ffffff;
  --isl-btn-soft:linear-gradient(180deg,#303032 0%,#262628 100%);
  --isl-dock-bg:transparent;
  --isl-dock-edge:transparent;
  --isl-dock-btn:#2c2c2e;
  --isl-dock-btn-hv:#3a3a3c;
  --isl-dock-fg:#a1a1a1;
  --isl-dock-act:#3e3e40;
  --isl-dock-ring:rgba(255,255,255,.14);
  --isl-dock-act-fg:#f5f5f5;
  --isl-ok:#34c759;
  --isl-ok-bg:rgba(52,199,89,.16);
  --isl-ok-fg:#86efac;
  --isl-mint-bg:rgba(52,199,89,.15);
  --isl-mint-fg:#86efac;
  --isl-amber-bg:rgba(245,158,11,.14);
  --isl-amber-fg:#e9d5a1;
  --isl-blue:#a1a1a1;
  --isl-blue-bg:rgba(255,255,255,.08);
  --isl-rose-bg:rgba(220,160,175,.16);
  --isl-rose-fg:#e6b8c4;
  --isl-warn:#d8c49a;
  --isl-danger:#ff6961;
  --isl-danger-bg:rgba(255,105,97,.16);
  --isl-tab-active:#242426;
  --isl-wave:#f5f5f5;
  --isl-drag:#8ea89c;
  --isl-sh:0 8px 24px -6px rgba(0,0,0,.42),0 1px 4px rgba(0,0,0,.22);
  --isl-open-sh:0 20px 48px -12px rgba(0,0,0,.56),0 4px 14px rgba(0,0,0,.28),inset 0 1px 0 rgba(255,255,255,.06);
  --isl-dock-sh:0 8px 22px -6px rgba(0,0,0,.44),0 1px 4px rgba(0,0,0,.22);
  --isl-pop-sh:0 18px 40px -8px rgba(0,0,0,.6),0 3px 12px rgba(0,0,0,.3);

  position:fixed;
  left:50%;
  top:8px;
  transform:translateX(-50%);
  z-index:8;
  pointer-events:auto;
  width:var(--isl-idle-w,min(88vw,356px));
  height:46px;
  font:440 12.5px/1.45 -apple-system,BlinkMacSystemFont,"SF Pro Text","PingFang SC","HarmonyOS Sans SC","Microsoft YaHei",sans-serif;
  color:var(--isl-ink);
  -webkit-text-size-adjust:100%;
  text-size-adjust:100%;
  transition:
    width .34s cubic-bezier(.22,1,.36,1),
    height .34s cubic-bezier(.22,1,.36,1),
    top .32s cubic-bezier(.22,1,.36,1);
}

:host([light]) #island{
  /* Soft Snow-Porcelain & Silver Hairline Palette (图2 www.hrtloaf.com Exact Tone, Zero Black!) */
  --isl-tab-active:#ffffff;
  --isl-wave:#4c4e58;
  --isl-drag:#38a169;
  --isl-bg:#ffffff;
  --isl-shell-bg:linear-gradient(180deg,#f5f5f7 0%,#ededf0 100%);
  --isl-head-bg:transparent;
  --isl-well:#f6f6f8;
  --isl-well-hv:#ededf1;
  --isl-in:#ffffff;
  --isl-pill:#f7f7f9;
  --isl-pill-edge:rgba(160,162,174,.32);
  --isl-ink:#32333b;
  --isl-sub:#828490;
  --isl-muted:#a8aab4;
  --isl-line:rgba(155,158,170,.2);
  --isl-edge:rgba(155,158,170,.34);
  --isl-btn:linear-gradient(180deg,#646672 0%,#4d4f5a 100%);
  --isl-btn-fg:#ffffff;
  --isl-btn-soft:linear-gradient(180deg,#ffffff 0%,#f6f6f8 100%);
  --isl-dock-bg:transparent;
  --isl-dock-edge:transparent;
  --isl-dock-btn:#f7f7f9;
  --isl-dock-btn-hv:#efeff3;
  --isl-dock-fg:#868894;
  --isl-dock-act:#ffffff;
  --isl-dock-ring:rgba(148,151,164,.42);
  --isl-dock-act-fg:#2d2e36;
  --isl-ok:#22b55b;
  --isl-ok-bg:#eaf8ef;
  --isl-ok-fg:#1a7f42;
  --isl-mint-bg:#eaf8ef;
  --isl-mint-fg:#1d7a44;
  --isl-amber-bg:#f8f3e6;
  --isl-amber-fg:#8a6b2f;
  --isl-blue:#5b6e8c;
  --isl-blue-bg:#eef2f7;
  --isl-rose-bg:#f8eef2;
  --isl-rose-fg:#9e5a72;
  --isl-warn:#9a7b3c;
  --isl-danger:#c25260;
  --isl-danger-bg:#fcf0f2;
  --isl-sh:0 6px 20px -6px rgba(24,24,36,.09),0 1px 3px rgba(24,24,36,.04);
  --isl-open-sh:0 18px 44px -12px rgba(24,24,36,.14),0 3px 12px rgba(24,24,36,.05),inset 0 1px 0 rgba(255,255,255,.95);
  --isl-dock-sh:0 8px 20px -6px rgba(24,24,36,.12),0 1px 4px rgba(24,24,36,.05);
  --isl-pop-sh:0 16px 36px -8px rgba(24,24,36,.15),0 3px 10px rgba(24,24,36,.05);
  color-scheme:light;
}

:host([home-screen]) #island:not([data-open]){display:none!important}
:host([fullbleed]) #island:not([data-pill="minimal"]):not([data-pill="podcast"]){top:calc(8px + env(safe-area-inset-top,0px))}
:host([fullbleed]) #island[data-pill="podcast"]:not([data-open]),
:host([fullbleed]) #island[data-pill="minimal"]:not([data-open]){
  padding-top:env(safe-area-inset-top,0px);
  height:calc(76px + env(safe-area-inset-top,0px));
}
:host([fullbleed][light]) #island[data-pill="minimal"]:not([data-open])::after{
  height:calc(108px + env(safe-area-inset-top,0px));
}
#island[data-size="wide"]{--isl-idle-w:min(92vw,392px)}
#island[data-state="typing"]{width:min(92vw,394px);height:48px}
#island[data-state="done"]{width:min(82vw,332px);height:48px}
#island[data-state="notice"]{width:min(95vw,422px);height:48px}

#island[data-open]{
  width:min(calc(100vw - 20px),432px);
  height:min(var(--isl-open-dvh,68dvh),var(--isl-open-maxpx,720px));
  max-height:calc(100dvh - 16px);
}
#island[data-open]:not([data-kb]) #surface{height:100%}
#island[data-open]:not([data-kb]) #isl-card{flex:1 1 auto;min-height:0;max-height:100%!important}
#island[data-open]:not([data-kb]) #isl-stage{flex:1 1 auto;min-height:0}
#island[data-open]:not([data-kb]) :is(.wb-shell,.wb-sheet,.wb-mac-list,.wb-status-scroll,.wb4-scroll,.wbl-scroll,.wbe-list,.p-card,.p-finder,.p5-list,.api-page,.api-scroll,.api-lib-list,.gp,.gp-list,.identity-page,.profile-scroll,.char-lib-wrap,.char-lib-wrap .isl-scroll,#isl-stage>#appearance,.rec-page,.rec-scroll){
  flex:1 1 auto;min-height:0;max-height:none!important;
}
#island[data-open]:not([data-kb]) .p-card{height:100%}
#island[data-open]:not([data-kb]) .p-body{flex:1 1 auto;min-height:0}
#island[data-open]:not([data-kb]) .p-right-desc{max-height:none!important;flex:1 1 auto;min-height:0}

#island svg{
  width:16px;
  height:16px;
  stroke:currentColor;
  stroke-width:1.7;
  fill:none;
  stroke-linecap:round;
  stroke-linejoin:round;
  flex-shrink:0;
}

/* =========================================================
   1. Resident Pill (#mini — Symmetrical Dual-Avatar Capsule)
   ========================================================= */
#mini{
  position:absolute;
  inset:0;
  background:var(--isl-bg);
  border:1px solid var(--isl-edge);
  border-radius:999px;
  box-shadow:var(--isl-sh);
  display:flex;
  align-items:center;
  justify-content:center;
  padding:0 12px;
  gap:10px;
  user-select:none;
  touch-action:none;
  overflow:hidden;
  transition:
    opacity .18s ease,
    visibility .18s,
    transform .28s cubic-bezier(.22,1,.36,1);
}
#island[data-open] #mini{
  opacity:0;
  visibility:hidden;
  pointer-events:none;
  transform:translateY(-8px) scale(.94);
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
  gap:13px;
}
#mini-char,#mini-user{
  width:35px;
  height:35px;
  border-radius:50%;
  display:grid;
  place-items:center;
  flex:none;
  transition:transform .15s cubic-bezier(.22,1,.36,1);
}
#mini-char:active,#mini-user:active{transform:scale(.9)}
#mini-char .face,#mini-user .face{width:31px;height:31px}
#mini-char .face-clip,#mini-user .face-clip{font-size:13px;border-width:1.5px}

#slot-stage{
  min-width:0;
  max-width:214px;
  display:flex;
  flex-direction:column;
  align-items:center;
  justify-content:center;
  text-align:center;
  cursor:pointer;
}
#now-title{
  font-size:13.2px;
  font-weight:620;
  color:var(--isl-ink);
  letter-spacing:-.01em;
  max-width:100%;
  overflow:hidden;
  text-overflow:ellipsis;
  white-space:nowrap;
}
#now-detail{
  font-size:11px;
  font-weight:460;
  color:var(--isl-sub);
  margin-top:1px;
  max-width:100%;
  overflow:hidden;
  text-overflow:ellipsis;
  white-space:nowrap;
  font-variant-numeric:tabular-nums;
}
#island[data-state="done"] #now-title{color:var(--isl-ok)}

/* Compact Dual-Avatar Dynamic Island Style (图7 — Light & Dark Dual Support) */
#island[data-pill="compact"]:not([data-open]){
  width:min(74vw,246px);
  height:40px;
}
#island[data-pill="compact"]:not([data-open])[data-state="typing"],
#island[data-pill="compact"]:not([data-open])[data-state="notice"]{
  width:min(82vw,278px);
  height:40px;
}
#island[data-pill="compact"] #mini{
  padding:0 5px;
  gap:6px;
  background:#141416;
  border-color:rgba(255,255,255,.1);
  box-shadow:0 6px 20px -4px rgba(0,0,0,.44);
}
:host([light]) #island[data-pill="compact"] #mini{
  background:#ffffff;
  border-color:rgba(24,24,32,.09);
  box-shadow:0 5px 18px -4px rgba(24,24,36,.12),0 1px 3px rgba(24,24,36,.05);
}
#island[data-pill="compact"] #mini-core{
  justify-content:space-between;
  gap:8px;
}
#island[data-pill="compact"] #mini-char,
#island[data-pill="compact"] #mini-user{
  width:30px;
  height:30px;
}
#island[data-pill="compact"] #mini-char .face,
#island[data-pill="compact"] #mini-user .face{
  width:30px;
  height:30px;
}
#island[data-pill="compact"] #slot-stage{
  flex:1;
  flex-direction:row;
  align-items:center;
  justify-content:center;
  gap:7px;
  max-width:none;
}
#island[data-pill="compact"] #slot-stage::before{
  content:"";
  width:7px;
  height:7px;
  border-radius:50%;
  background:#22c55e;
  flex:none;
  box-shadow:0 0 0 2px rgba(34,197,94,.18);
}
#island[data-pill="compact"] #now-title{
  font-size:13px;
  font-weight:560;
  color:#f4f4f6;
}
:host([light]) #island[data-pill="compact"] #now-title{
  color:#202026;
}
#island[data-pill="compact"] #now-detail,
#island[data-pill="compact"] #typing-wave{
  display:none!important;
}
#island[data-pill="compact"][data-state="typing"] #mini-user{
  display:grid!important;
}

/* Podcast Minimal Top Bar Style (Centered for Smooth Downward Expand + True 20px Side Inset on #mini!) */
#island[data-pill="podcast"]:not([data-open]){
  left:50%;
  top:0;
  transform:translateX(-50%);
  width:100vw;
  max-width:100vw;
  height:66px;
  padding:0;
  background:linear-gradient(180deg,rgba(var(--top-surf-rgb),.96) 0%,rgba(var(--top-surf-rgb),.86) 46%,rgba(var(--top-surf-rgb),.48) 76%,rgba(var(--top-surf-rgb),0) 100%);
}
:host([light]) #island[data-pill="podcast"]:not([data-open]){
  background:linear-gradient(180deg,rgba(var(--top-surf-rgb),.98) 0%,rgba(var(--top-surf-rgb),.9) 48%,rgba(var(--top-surf-rgb),.52) 76%,rgba(var(--top-surf-rgb),0) 100%);
}
#island[data-pill="podcast"] #mini{
  padding:8px 20px 24px;
  gap:8px;
  align-items:flex-start;
  box-sizing:border-box;
  border-radius:0;
  background:transparent;
  border:none;
  box-shadow:none;
}
#island[data-pill="podcast"] #mini-core{
  height:32px;
  align-items:center;
  justify-content:space-between;
  gap:10px;
}
#island[data-pill="podcast"] #mini-char,
#island[data-pill="podcast"] #mini-user,
#island[data-pill="podcast"] #typing-wave,
#island[data-pill="podcast"] #stop-pill{
  display:none!important;
}
#island[data-pill="podcast"] #slot-stage{
  flex:1;
  max-width:none;
  flex-direction:row;
  align-items:center;
  justify-content:space-between;
  text-align:left;
  gap:12px;
  padding-right:34px;
  position:relative;
}
#island[data-pill="podcast"] #slot-stage::after{
  content:"";
  position:absolute;
  right:0;
  top:50%;
  transform:translateY(-50%);
  width:22px;
  height:14px;
  background:currentColor;
  color:#f4f2f4;
  opacity:.9;
  -webkit-mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M4 9h16M4 15h16' fill='none' stroke='%23000' stroke-width='1.5' stroke-linecap='round'/%3E%3C/svg%3E") center/18px no-repeat;
  mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M4 9h16M4 15h16' fill='none' stroke='%23000' stroke-width='1.5' stroke-linecap='round'/%3E%3C/svg%3E") center/18px no-repeat;
}
:host([light]) #island[data-pill="podcast"] #slot-stage::after{
  color:#1c1d24;
}
#island[data-pill="podcast"] #now-title{
  font:520 11.5px/1.2 ui-monospace,"SF Mono",Menlo,"PingFang SC",sans-serif;
  letter-spacing:.1em;
  color:#f6f4f6;
  text-shadow:0 1px 10px rgba(0,0,0,.65);
}
:host([light]) #island[data-pill="podcast"] #now-title{
  color:#1c1d24;
  text-shadow:0 0 8px rgba(255,255,255,.95);
}
#island[data-pill="podcast"] #now-detail{
  margin-top:0;
  font:450 11px/1.2 ui-monospace,"SF Mono",Menlo,"PingFang SC",sans-serif;
  letter-spacing:.06em;
  color:rgba(244,240,244,.82);
  text-shadow:0 1px 10px rgba(0,0,0,.65);
  flex:none;
}
:host([light]) #island[data-pill="podcast"] #now-detail{
  color:rgba(36,38,48,.78);
  text-shadow:0 0 8px rgba(255,255,255,.95);
}

/* Minimal Series Top Bar Style (Exact 图2: 44px Char Avatar without + badge + Green Dot + 15.5px Name/Online + 3x 42px Glass Circles) */
#min-acts{display:none;align-items:center;gap:9px;flex:none}
#min-acts button{
  width:42px;height:42px;border-radius:50%;
  background:rgba(255,255,255,.11);
  border:1px solid rgba(255,255,255,.18);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.16);
  backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);
  color:#f5f5f7;
  display:grid;place-items:center;
  transition:transform .14s ease,background-color .14s ease;
}
#min-acts button:active{transform:scale(.92);background:rgba(255,255,255,.2)}
#min-acts button svg{width:19px;height:19px;stroke-width:1.55}
:host([light]) #min-acts button{
  background:rgba(255,255,255,.82);
  border-color:rgba(20,22,32,.1);
  box-shadow:0 2px 8px rgba(20,22,32,.05);
  color:#1a1b22;
}
/* Body-Driven Top Surface Tokens (Top bar seamlessly matches active chatStyle canvas) */
:host{--top-surf-rgb:18,18,18;--top-surf-hex:#121212}
:host([light]){--top-surf-rgb:244,245,247;--top-surf-hex:#f4f5f7}
:host([data-chat-style="snow"]){--top-surf-rgb:11,12,16;--top-surf-hex:#0b0c10}
:host([light][data-chat-style="snow"]){--top-surf-rgb:247,248,250;--top-surf-hex:#f7f8fa}
:host([data-chat-style="minimal"]){--top-surf-rgb:22,23,26;--top-surf-hex:#16171a}
:host([light][data-chat-style="minimal"]){--top-surf-rgb:246,247,249;--top-surf-hex:#f6f7f9}

#island[data-pill="minimal"]:not([data-open]){
  left:50%;
  top:0;
  transform:translateX(-50%);
  width:100vw;
  max-width:100vw;
  height:76px;
  padding:0;
  background:linear-gradient(180deg,rgba(var(--top-surf-rgb),.92) 0%,rgba(var(--top-surf-rgb),.66) 58%,rgba(var(--top-surf-rgb),0) 100%);
}
:host([light]) #island[data-pill="minimal"]:not([data-open]){
  height:76px;
  background:transparent;
  border-bottom:none;
}
:host([light]) #island[data-pill="minimal"]:not([data-open])::after{
  content:"";
  position:absolute;
  left:0;
  right:0;
  top:0;
  height:108px;
  background:linear-gradient(180deg,rgba(var(--top-surf-rgb),1) 0%,rgba(var(--top-surf-rgb),.96) 46%,rgba(var(--top-surf-rgb),.7) 75%,rgba(var(--top-surf-rgb),0) 100%);
  pointer-events:none;
  z-index:-1;
}
#island[data-pill="minimal"] #mini{
  padding:12px 16px 16px;
  gap:12px;
  align-items:center;
  box-sizing:border-box;
  border-radius:0;
  background:transparent;
  border:none;
  box-shadow:none;
}
:host([light]) #island[data-pill="minimal"] #mini{
  padding:12px 16px 16px;
}
#island[data-pill="minimal"] #mini-core{
  justify-content:flex-start;
  gap:12px;
}
#island[data-pill="minimal"] #mini-char{
  position:relative;
  display:grid!important;
  width:44px;height:44px;
}
#island[data-pill="minimal"] #mini-char .face{width:44px;height:44px}
#island[data-pill="minimal"] #mini-char .face::after{display:none!important}
#island[data-pill="minimal"] #mini-char .face-clip{border-width:0}
#island[data-pill="minimal"] #mini-char::after{
  content:"";
  position:absolute;
  top:0;right:-1px;
  width:11px;height:11px;
  border-radius:50%;
  background:#7fe376;
  box-shadow:0 0 0 2.5px #18191c;
  pointer-events:none;
  z-index:2;
}
:host([light]) #island[data-pill="minimal"] #mini-char::after{
  background:#22c55e;
  box-shadow:0 0 0 2.5px #f6f7f9;
}
#island[data-pill="minimal"] #mini-user,
#island[data-pill="minimal"] #typing-wave,
#island[data-pill="minimal"] #stop-pill,
#island[data-pill="minimal"] #status-mark{
  display:none!important;
}
#island[data-pill="minimal"] #slot-stage{
  flex:1;
  max-width:none;
  align-items:flex-start;
  text-align:left;
  gap:2px;
}
#island[data-pill="minimal"] #now-title{
  font-size:15.5px;
  font-weight:620;
  line-height:1.25;
  color:#f7f7f9;
}
:host([light]) #island[data-pill="minimal"] #now-title{color:#16171c}
#island[data-pill="minimal"] #now-detail{
  margin-top:0;
  font-size:12px;
  font-weight:500;
  line-height:1.2;
  color:#80c975;
}
:host([light]) #island[data-pill="minimal"] #now-detail{color:#229855}
#island[data-pill="minimal"]:not([data-open]) #min-acts{display:inline-flex}

/* Dual Frosted-Glass Top Bar Style (图9 Enlarged: 48px Glass Circles) */
#duo-acts{display:none;align-items:center;justify-content:space-between;width:100%;flex:1}
#duo-acts button{
  width:48px;height:48px;border-radius:50%;
  background:rgba(255,255,255,.12);
  border:1px solid rgba(255,255,255,.24);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.28),0 4px 16px rgba(0,0,0,.22);
  backdrop-filter:blur(20px) saturate(145%);
  -webkit-backdrop-filter:blur(20px) saturate(145%);
  color:#ffffff;
  display:grid;place-items:center;
  transition:transform .14s ease,background-color .14s ease;
}
#duo-acts button:active{transform:scale(.92);background:rgba(255,255,255,.22)}
#duo-acts button svg{width:22px;height:22px;stroke-width:1.95}
:host([light]) #duo-acts button{
  background:rgba(255,255,255,.68);
  border-color:rgba(255,255,255,.9);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.95),0 4px 16px rgba(18,20,32,.1);
  color:#1a1b22;
}
#island[data-pill="duoglass"]:not([data-open]){
  left:50%;
  top:0;
  transform:translateX(-50%);
  width:100vw;
  max-width:100vw;
  height:70px;
  padding:0;
  background:transparent;
}
#island[data-pill="duoglass"]:not([data-open]) #mini{
  padding:11px 16px;
  border-radius:0;
  background:transparent;
  border:none;
  box-shadow:none;
}
#island[data-pill="duoglass"]:not([data-open]) #mini-core,
#island[data-pill="duoglass"]:not([data-open]) #min-acts,
#island[data-pill="duoglass"]:not([data-open]) #stop-pill,
#island[data-pill="duoglass"]:not([data-open]) #back-chip{
  display:none!important;
}
#island[data-pill="duoglass"]:not([data-open]) #duo-acts{display:flex}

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
  background:var(--isl-wave);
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
   2. Expanded Shell (#surface = #isl-card + Detached #isl-dock)
   ========================================================= */
#surface{
  position:relative;
  width:100%;
  display:flex;
  flex-direction:column;
  align-items:center;
  pointer-events:none;
}
#surface[aria-hidden="true"]{
  position:absolute;
  inset:0;
  opacity:0;
  visibility:hidden;
}
#surface[aria-hidden="true"] #isl-card{
  opacity:0;
  transform:translateY(-22px) scaleY(.86) scaleX(.96);
}
#surface[aria-hidden="true"] #isl-dock{
  opacity:0;
  transform:translateY(-16px) scale(.9);
}

/* Unified Gray-Shell Frame (图1 + 图2: Soft Gray Outer Shell -> Pure White Content Card -> Extended Gray Dock Tray) */
#isl-card{
  pointer-events:auto;
  position:relative;
  width:100%;
  background:var(--isl-shell-bg);
  border:1px solid var(--isl-edge);
  border-radius:22px;
  box-shadow:var(--isl-open-sh);
  display:flex;
  flex-direction:column;
  overflow:hidden;
  transform-origin:top center;
  opacity:1;
  transform:translateY(0) scale(1);
  transition:
    opacity .24s ease,
    transform .36s cubic-bezier(.22,1,.36,1);
}

/* Exact Browser-Tab Header Bar (图3: 3 Fading Micro-Dots + Concave-Fillet White Active Tab + Borderless Pill Inactive Tabs) */
#isl-head{
  display:flex;
  align-items:flex-end;
  justify-content:space-between;
  gap:6px;
  min-height:40px;
  padding:6px 10px 0 12px;
  background:transparent;
  border-bottom:none;
  user-select:none;
}
#isl-head::before{
  content:"";
  width:24px;
  height:6px;
  flex:none;
  align-self:center;
  margin-bottom:2px;
  background:
    radial-gradient(circle at 3px 3px,var(--isl-muted) 2.2px,transparent 2.5px),
    radial-gradient(circle at 11.5px 3px,color-mix(in srgb,var(--isl-muted) 65%,transparent) 2.2px,transparent 2.5px),
    radial-gradient(circle at 20px 3px,color-mix(in srgb,var(--isl-muted) 32%,transparent) 2.2px,transparent 2.5px);
}
#island[data-detail] #isl-head::before{display:none}
.isl-head-title{
  display:flex;
  align-items:center;
  gap:5px;
  min-width:0;
  height:26px;
  margin-bottom:4px;
  padding:0 4px 0 2px;
  background:transparent;
  border:none;
  position:relative;
}
/* When no sub-tabs (or in detail view), module title itself rises as the connected concave-fillet white tab */
#isl-head:has(#isl-subtabs[hidden]) .isl-head-title,
#island[data-detail] .isl-head-title{
  height:34px;
  margin-bottom:0;
  padding:0 12px 0 10px;
  background:var(--isl-bg);
  border-radius:11px 11px 0 0;
}
#isl-head:has(#isl-subtabs[hidden]) .isl-head-title::before,
#isl-head:has(#isl-subtabs[hidden]) .isl-head-title::after,
#island[data-detail] .isl-head-title::before,
#island[data-detail] .isl-head-title::after{
  content:"";
  position:absolute;
  bottom:0;
  width:8px;
  height:8px;
  pointer-events:none;
}
#isl-head:has(#isl-subtabs[hidden]) .isl-head-title::before{
  left:-8px;
  background:radial-gradient(circle at 0 0,transparent 7.8px,var(--isl-bg) 8px);
}
#island[data-detail] .isl-head-title::before{display:none!important}
#isl-head:has(#isl-subtabs[hidden]) .isl-head-title::after,
#island[data-detail] .isl-head-title::after{
  right:-8px;
  background:radial-gradient(circle at 8px 0,transparent 7.8px,var(--isl-bg) 8px);
}
#isl-head-orb{
  display:grid!important;
  place-items:center;
  width:14px;
  height:14px;
  background:transparent!important;
  border:none!important;
  color:var(--isl-sub)!important;
  flex:none;
}
#isl-head-orb svg{width:13px;height:13px;stroke-width:1.65}
#isl-title-txt{
  font-size:12px;
  font-weight:620;
  color:var(--isl-ink);
  letter-spacing:-.01em;
  line-height:1.2;
  white-space:nowrap;
}
#isl-title-meta{
  font-size:10px;
  font-weight:560;
  color:var(--isl-sub);
  padding:2px 6px;
  border-radius:6px;
  background:var(--isl-bg);
  max-width:68px;
  overflow:hidden;
  text-overflow:ellipsis;
  white-space:nowrap;
  font-variant-numeric:tabular-nums;
}

/* Browser Sub-Tabs (图3: Active tab rises with concave bottom fillets; inactive tabs are borderless recessed pills) */
#isl-subtabs{
  display:inline-flex;
  align-items:flex-end;
  gap:6px;
  margin-left:2px;
  margin-right:auto;
  min-width:0;
  overflow-x:auto;
  overflow-y:visible;
  padding:0 8px;
  scrollbar-width:none;
}
#isl-subtabs::-webkit-scrollbar{display:none}
#isl-subtabs[hidden]{display:none!important}
#isl-subtabs button{
  position:relative;
  height:24px;
  margin-bottom:5px;
  padding:0 10px;
  border-radius:8px;
  background:var(--isl-dock-btn);
  border:none;
  font-size:11.5px;
  font-weight:500;
  color:var(--isl-sub);
  white-space:nowrap;
  transition:background-color .15s ease,color .15s ease;
}
#isl-subtabs button:hover{color:var(--isl-ink);background:var(--isl-dock-btn-hv)}
#isl-subtabs button.active{
  height:34px;
  margin-bottom:0;
  padding:0 13px;
  border-radius:11px 11px 0 0;
  background:var(--isl-bg);
  color:var(--isl-ink);
  font-weight:640;
  z-index:2;
}
#isl-subtabs button.active::before,
#isl-subtabs button.active::after{
  content:"";
  position:absolute;
  bottom:0;
  width:8px;
  height:8px;
  pointer-events:none;
}
#isl-subtabs button.active::before{
  left:-8px;
  background:radial-gradient(circle at 0 0,transparent 7.8px,var(--isl-bg) 8px);
}
#isl-subtabs button.active::after{
  right:-8px;
  background:radial-gradient(circle at 8px 0,transparent 7.8px,var(--isl-bg) 8px);
}

.isl-head-actions{
  display:flex;
  align-items:center;
  gap:3px;
  flex:none;
  align-self:center;
  margin-bottom:2px;
}
.isl-icon-btn{
  width:24px;
  height:24px;
  border-radius:6px;
  color:var(--isl-sub);
  display:grid;
  place-items:center;
  transition:background-color .15s,color .15s,transform .14s;
}
.isl-icon-btn svg{width:13.5px;height:13.5px;stroke-width:1.65}
.isl-icon-btn:hover{background:var(--isl-dock-btn);color:var(--isl-ink)}
.isl-icon-btn:active{transform:scale(.92)}
.isl-icon-btn[aria-pressed="true"]{
  background:var(--isl-bg);
  color:var(--isl-ink);
}
#isl-fold-btn{
  position:relative;
  width:24px;
  height:24px;
  margin-left:1px;
  border-radius:7px;
  background:var(--isl-bg);
  border:none;
  color:var(--isl-sub);
  box-shadow:0 1px 2px rgba(0,0,0,.04);
}
#isl-fold-btn::before{display:none}
#isl-fold-btn:hover{color:var(--isl-ink)}
#isl-fold-btn svg{width:12.5px;height:12.5px;stroke-width:1.75}

/* Pure White Content Stage Inside Soft Gray Shell (图1 + 图2) */
#isl-stage{
  position:relative;
  margin:0 6px;
  padding:11px 12px 12px;
  background:var(--isl-bg);
  border-radius:14px 14px 18px 18px;
  box-shadow:0 1px 3px rgba(0,0,0,.035);
  display:flex;
  flex-direction:column;
  gap:9px;
  min-height:0;
  touch-action:pan-y;
}


/* =========================================================
   3. Integrated Bottom Dock Tray (#isl-dock — 图2 Porcelain Style, Zero Black!)
   ========================================================= */
#isl-dock{
  pointer-events:auto;
  position:relative;
  width:100%;
  padding:7px 9px 9px;
  background:transparent;
  border:none;
  box-shadow:none;
  display:flex;
  align-items:center;
  overflow-x:auto;
  overflow-y:hidden;
  scrollbar-width:none;
  -webkit-overflow-scrolling:touch;
  user-select:none;
  touch-action:pan-x;
  flex:none;
}
#isl-dock::-webkit-scrollbar{display:none}

#isl-dock-track{
  display:inline-flex;
  align-items:center;
  gap:5.5px;
  padding:0 1px;
}

.dock-orb{
  position:relative;
  height:27px;
  padding:0 10px;
  border-radius:999px;
  background:var(--isl-dock-btn);
  border:1px solid var(--isl-line);
  color:var(--isl-dock-fg,var(--isl-sub));
  display:inline-flex;
  align-items:center;
  justify-content:center;
  gap:4.5px;
  flex:none;
  white-space:nowrap;
  font-size:11.2px;
  font-weight:520;
  transition:
    background-color .16s ease,
    color .16s ease,
    border-color .16s ease,
    transform .15s cubic-bezier(.22,1,.36,1);
}
.dock-orb svg{
  width:12.5px;
  height:12.5px;
  stroke-width:1.62;
  flex:none;
}
@media(hover:hover) and (pointer:fine){
  .dock-orb:hover{
    background:var(--isl-dock-btn-hv);
    color:var(--isl-ink);
  }
}
.dock-orb:active{transform:scale(.95)}
.dock-orb.active{
  background:var(--isl-dock-act);
  border-color:var(--isl-dock-ring);
  color:var(--isl-dock-act-fg);
  font-weight:620;
  box-shadow:0 1px 2px rgba(0,0,0,.04);
}

#isl-dock-pager{display:none!important}

/* =========================================================
   4. Floating Rounded Dropdown Menu (#isl-float-menu)
   ========================================================= */
#isl-float-menu{
  position:absolute;
  left:12px;
  right:12px;
  top:56px;
  z-index:30;
  background:var(--isl-bg);
  border:1px solid var(--isl-edge);
  border-radius:22px;
  box-shadow:var(--isl-pop-sh);
  padding:8px;
  display:flex;
  flex-direction:column;
  gap:6px;
  animation:popIn .17s cubic-bezier(.22,1,.36,1) both;
}
@keyframes popIn{from{opacity:0;transform:translateY(-6px) scale(.97)}to{opacity:1;transform:none}}
.fm-head{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:8px;
  padding:2px 6px;
}
.fm-head strong{font-size:12px;color:var(--isl-sub);font-weight:630}
.fm-search{
  width:100%;
  height:33px;
  padding:0 12px;
  border-radius:99px;
  border:1px solid var(--isl-line);
  background:var(--isl-well);
  color:var(--isl-ink);
  font-size:12.5px;
  outline:none;
}
.fm-list{
  max-height:236px;
  overflow-y:auto;
  overscroll-behavior:contain;
  display:flex;
  flex-direction:column;
  gap:2px;
}
.fm-list::-webkit-scrollbar{width:3px}
.fm-list::-webkit-scrollbar-thumb{background:var(--isl-line);border-radius:99px}
.fm-item{
  width:100%;
  padding:8px 10px;
  border-radius:13px;
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:8px;
  text-align:left;
  transition:background-color .12s;
}
.fm-item:hover{background:var(--isl-well)}
.fm-item.active{background:var(--isl-well);font-weight:640}
.fm-item-main{
  min-width:0;
  flex:1;
  display:flex;
  flex-direction:column;
  align-items:flex-start;
  text-align:left;
  gap:1px;
}
.fm-item-title{
  font-size:13px;
  color:var(--isl-ink);
  overflow:hidden;
  text-overflow:ellipsis;
  white-space:nowrap;
}
.fm-item-sub{
  font-size:11px;
  color:var(--isl-sub);
  overflow:hidden;
  text-overflow:ellipsis;
  white-space:nowrap;
}

/* =========================================================
   5. Unified Inner Card Primitives (bc394549.jpg Craft)
   ========================================================= */
.isl-well{
  background:var(--isl-well);
  border-radius:18px;
  padding:11px 13px;
  display:flex;
  flex-direction:column;
  gap:8px;
}
.isl-well.tight{padding:3px 13px;gap:0}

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

/* bc394549.jpg Capsule Selector Trigger ("Sonnet 4.6 ⌄" style) */
.isl-sel-btn{
  height:35px;
  padding:0 11px 0 12px;
  border-radius:10px;
  background:var(--isl-in);
  border:1px solid var(--isl-edge);
  display:inline-flex;
  align-items:center;
  justify-content:space-between;
  gap:7px;
  font-size:12.8px;
  font-weight:560;
  color:var(--isl-ink);
  min-width:0;
  transition:background-color .14s,border-color .14s,transform .12s;
}
.isl-sel-btn:hover{background:var(--isl-well-hv)}
.isl-sel-btn:active{transform:scale(.98)}
.isl-sel-btn>span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.isl-sel-btn svg{width:14px;height:14px;color:var(--isl-sub)}

/* bc394549.jpg Bottom Action Row ("Publish [→]" + "( Sonnet 4.6 ⌄ )") */
.isl-footer-bar{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:8px;
  padding-top:2px;
}
.isl-go-btn{
  height:36px;
  padding:0 6px 0 13px;
  border-radius:999px;
  background:var(--isl-well);
  border:1px solid var(--isl-line);
  color:var(--isl-ink);
  font-size:12.8px;
  font-weight:650;
  display:inline-flex;
  align-items:center;
  gap:7px;
  white-space:nowrap;
  transition:background-color .15s,transform .12s;
}
.isl-go-btn:hover{background:var(--isl-well-hv)}
.isl-go-btn:active{transform:scale(.96)}
.isl-go-arrow{
  width:25px;
  height:24px;
  border-radius:8px;
  background:var(--isl-btn);
  color:var(--isl-btn-fg);
  display:grid;
  place-items:center;
}
.isl-go-arrow svg{width:13.5px;height:13.5px;stroke-width:2.2}

.isl-pill-btn{
  height:31px;
  padding:0 12px;
  border-radius:99px;
  background:var(--isl-well);
  color:var(--isl-ink);
  font-size:12px;
  font-weight:610;
  display:inline-flex;
  align-items:center;
  justify-content:center;
  gap:4.5px;
  white-space:nowrap;
  transition:background-color .14s,transform .12s;
}
.isl-pill-btn:hover{background:var(--isl-well-hv)}
.isl-pill-btn:active{transform:scale(.96)}
.isl-pill-btn.primary{background:var(--isl-btn);color:var(--isl-btn-fg);font-weight:650}
.isl-pill-btn.white{background:var(--isl-pill);border:1px solid var(--isl-pill-edge)}
.isl-pill-btn.mint{background:var(--isl-mint-bg);color:var(--isl-mint-fg)}
.isl-pill-btn.rose{background:var(--isl-rose-bg);color:var(--isl-rose-fg)}
.isl-pill-btn.danger{background:var(--isl-danger-bg);color:var(--isl-danger)}

/* Prompt Group Block (Screenshot 5 Group Toggle + bc394549.jpg Timeline Accent Line!) */
.grp-block{
  display:flex;
  flex-direction:column;
  gap:2px;
  margin-top:3px;
}
.grp-head-row{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:6px;
  padding:4px 3px;
}
.grp-mint-pill{
  display:inline-flex;
  align-items:center;
  gap:5px;
  height:25px;
  padding:0 9px;
  border-radius:8px;
  background:var(--isl-amber-bg);
  color:var(--isl-amber-fg);
  font-size:12px;
  font-weight:660;
  max-width:62%;
}
.grp-mint-pill.mint{
  background:var(--isl-mint-bg);
  color:var(--isl-mint-fg);
}
.grp-mint-pill span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.grp-mint-pill svg{width:12.5px;height:12.5px}
.grp-children{
  position:relative;
  padding-left:11px;
  margin-left:7px;
  border-left:1.5px solid var(--isl-line);
  display:flex;
  flex-direction:column;
  gap:1px;
}

/* Crisp Circle Checkbox */
.chk-circle{
  width:20px;
  height:20px;
  border-radius:50%;
  border:1.6px solid var(--isl-muted);
  background:transparent;
  color:transparent;
  display:grid;
  place-items:center;
  flex:none;
  transition:background-color .14s,border-color .14s,transform .12s;
}
.chk-circle:active{transform:scale(.9)}
.chk-circle svg{width:11.5px;height:11.5px;stroke-width:2.8}
.chk-circle.on{
  background:var(--isl-ok);
  border-color:var(--isl-ok);
  color:var(--isl-btn-fg);
}
.chk-circle.on.blue{
  background:var(--isl-blue);
  border-color:var(--isl-blue);
}

/* Compact Checklist Entry Row + Drag State */
.entry-item{
  display:flex;
  flex-direction:column;
  border-radius:11px;
}
.entry-line{
  display:flex;
  align-items:center;
  gap:7px;
  min-height:36px;
  padding:3px 5px;
  border-radius:10px;
  transition:background-color .12s,transform .12s;
}
.entry-line:hover{background:var(--isl-well)}
.entry-line.dragging{
  opacity:.55;
  background:var(--isl-well-hv);
  transform:scale(.98);
}
.entry-line.drop-row{
  box-shadow:inset 0 2px 0 var(--isl-blue);
}
.drag-grip{
  color:var(--isl-muted);
  font-size:12px;
  line-height:1;
  cursor:grab;
  user-select:none;
  padding:0 1px;
  opacity:.65;
}
.entry-title-btn{
  flex:1;
  min-width:0;
  text-align:left;
  font-size:12.9px;
  font-weight:550;
  color:var(--isl-ink);
  overflow:hidden;
  text-overflow:ellipsis;
  white-space:nowrap;
}
.entry-title-btn.off{color:var(--isl-muted)}
.entry-badge{
  font-size:10.5px;
  font-weight:610;
  padding:2px 6.5px;
  border-radius:6px;
  background:var(--isl-well);
  color:var(--isl-sub);
  font-variant-numeric:tabular-nums;
  white-space:nowrap;
}
.entry-badge.blue{background:var(--isl-blue-bg);color:var(--isl-blue)}
.entry-badge.mint{background:var(--isl-mint-bg);color:var(--isl-mint-fg)}
.entry-badge.rose{background:var(--isl-rose-bg);color:var(--isl-rose-fg)}
.entry-badge.amber{background:var(--isl-amber-bg);color:var(--isl-amber-fg)}

.entry-mini-act{
  width:24px;
  height:24px;
  border-radius:50%;
  color:var(--isl-sub);
  display:grid;
  place-items:center;
  flex:none;
}
.entry-mini-act:hover{background:var(--isl-well-hv);color:var(--isl-ink)}

.quick-tray{
  margin:2px 4px 6px;
  padding:7px 9px;
  border-radius:12px;
  background:var(--isl-well);
  display:flex;
  flex-wrap:wrap;
  align-items:center;
  gap:5px;
}

.entry-editor{
  margin:4px 2px 8px;
  padding:10px 11px;
  border-radius:15px;
  background:var(--isl-well);
  display:flex;
  flex-direction:column;
  gap:8px;
}

/* Form Controls */
.isl-combo-bar{
  display:flex;
  align-items:center;
  gap:6px;
}
.isl-input{
  width:100%;
  height:34px;
  padding:0 11px;
  border-radius:11px;
  border:1px solid var(--isl-line);
  background:var(--isl-in);
  color:var(--isl-ink);
  font:inherit;
  font-size:12.8px;
  outline:none;
  transition:border-color .15s;
}
.isl-input.pill{border-radius:999px}
.isl-input:focus{border-color:var(--isl-sub)}

.isl-textarea{
  width:100%;
  min-height:96px;
  max-height:220px;
  padding:9px 11px;
  border-radius:13px;
  border:1px solid var(--isl-line);
  background:var(--isl-in);
  color:var(--isl-ink);
  font:inherit;
  font-size:12.6px;
  line-height:1.56;
  resize:vertical;
  outline:none;
}
.isl-textarea.tall{min-height:190px;max-height:310px}
.isl-textarea:focus{border-color:var(--isl-sub)}

.isl-row{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:9px;
  min-height:38px;
}
.isl-row+.isl-row{border-top:1px solid var(--isl-line)}
.isl-row-lbl{
  font-size:12.4px;
  color:var(--isl-sub);
  white-space:nowrap;
}
.isl-row-val{
  display:inline-flex;
  align-items:center;
  justify-content:flex-end;
  gap:5px;
  font-size:12.8px;
  font-weight:600;
  color:var(--isl-ink);
  min-width:0;
  max-width:72%;
}
.isl-row-val>span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}

.isl-sw{
  width:36px;
  height:21px;
  border-radius:99px;
  background:rgba(128,128,128,.28);
  padding:2px;
  display:inline-flex;
  align-items:center;
  flex:none;
  transition:background-color .15s;
}
.isl-sw::after{
  content:"";
  width:17px;
  height:17px;
  border-radius:50%;
  background:#fff;
  box-shadow:0 1px 2px rgba(0,0,0,.18);
  transition:transform .17s cubic-bezier(.22,1,.36,1);
}
.isl-sw[aria-checked="true"]{background:var(--isl-ok)}
.isl-sw[aria-checked="true"]::after{transform:translateX(15px);background:var(--isl-btn-fg)}

.isl-seg{
  display:inline-flex;
  background:var(--isl-well);
  padding:2.5px;
  border-radius:10px;
  gap:2px;
  flex-wrap:wrap;
}
:host(:not([light])) .isl-well .isl-seg{background:rgba(0,0,0,.24)}
:host([light]) .isl-well .isl-seg{background:rgba(24,24,27,.06)}
.isl-seg button{
  height:24px;
  padding:0 8px;
  border-radius:8px;
  font-size:11.4px;
  font-weight:580;
  color:var(--isl-sub);
  white-space:nowrap;
  transition:background-color .14s,color .14s;
}
.isl-seg button.active{
  background:var(--isl-bg);
  color:var(--isl-ink);
  font-weight:660;
  box-shadow:0 1px 2px rgba(0,0,0,.08);
}

/* Directory Rows */
.dir-row{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:9px;
  padding:7px 4px;
}
.dir-row+.dir-row{border-top:1px solid var(--isl-line)}
.dir-left{
  flex:1;
  min-width:0;
  display:flex;
  align-items:center;
  gap:10px;
  text-align:left;
}
.dir-av{
  width:35px;
  height:35px;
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
.dir-av img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.dir-txt{min-width:0;flex:1;display:flex;flex-direction:column;gap:1px}
.dir-name{font-size:13px;font-weight:630;color:var(--isl-ink);display:flex;align-items:center;gap:5px}
.dir-sub{font-size:11.3px;color:var(--isl-sub);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.more-circle{
  width:28px;
  height:28px;
  border-radius:50%;
  border:1px solid var(--isl-line);
  color:var(--isl-sub);
  display:grid;
  place-items:center;
  flex:none;
}
.more-circle:hover{background:var(--isl-well);color:var(--isl-ink)}

/* Character & Wallpaper 3-Column Galleries */
.char-hero{display:flex;align-items:center;gap:13px}
.char-portrait{
  width:72px;
  height:86px;
  border-radius:16px;
  overflow:hidden;
  background:var(--isl-well);
  flex:none;
  position:relative;
  display:grid;
  place-items:center;
  font-size:20px;
  font-weight:650;
  color:var(--isl-sub);
}
.char-portrait img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.char-summary{flex:1;min-width:0;display:flex;flex-direction:column;align-items:flex-start;gap:5px}
.char-name{font-size:16.8px;font-weight:700;color:var(--isl-ink);max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.char-bio{font-size:12.2px;line-height:1.45;color:var(--isl-sub);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.bind-chip-row{display:flex;align-items:center;gap:5px;flex-wrap:wrap}
.mini-bind-pill{
  height:25px;
  padding:0 8px 0 7px;
  border-radius:99px;
  border:1px solid var(--isl-pill-edge);
  background:var(--isl-pill);
  display:inline-flex;
  align-items:center;
  gap:4px;
  font-size:11.2px;
  font-weight:580;
  color:var(--isl-ink);
  max-width:136px;
}
.mini-bind-pill span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mini-bind-pill svg{width:11px;height:11px;color:var(--isl-sub)}

/* Character Library Gallery (图6: Minimalist 2-Column Editorial Cards + Top Sort/Search/Import) */
.char-lib-wrap{display:flex;flex-direction:column;gap:8px;min-height:0;min-width:0}
.char-lib-top{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:0 2px;flex:none}
.char-lib-sel{appearance:none;-webkit-appearance:none;background:transparent url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath d='M4.5 6.5 8 10l3.5-3.5' fill='none' stroke='%23787a86' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") right 2px center/12px 12px no-repeat;border:none;padding:3px 18px 3px 2px;font:540 12.2px/1.3 inherit;color:var(--isl-ink);cursor:pointer;max-width:65%;text-overflow:ellipsis}
.char-lib-top-r{display:inline-flex;align-items:center;gap:4px;flex:none}
.char-lib-ico{width:28px;height:28px;border-radius:8px;background:transparent;color:var(--isl-ink);display:grid;place-items:center}
.char-lib-ico svg{width:15.5px;height:15.5px;stroke-width:1.6}
.char-lib-searchrow{display:flex;align-items:center;gap:6px}
.char-gal-2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;padding:1px}
.char-gal-card{position:relative;display:flex;flex-direction:column;align-items:stretch;background:var(--isl-well);border:none;border-radius:3px;padding:0;text-align:center;min-width:0;overflow:hidden;cursor:pointer;transition:transform .14s ease}
.char-gal-card:active{transform:scale(.985)}
.char-gal-card.active{box-shadow:inset 0 0 0 1.5px var(--isl-ink)}
.char-gal-img{position:relative;width:100%;aspect-ratio:4/4.45;border-radius:0;overflow:hidden;background:color-mix(in srgb,var(--isl-edge) 32%,var(--isl-bg));display:grid;place-items:center;font-size:22px;font-weight:500;color:var(--isl-muted)}
.char-gal-img img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center 18%;display:block}
.char-gal-heart{position:absolute;top:7px;right:7px;z-index:3;width:26px;height:26px;border-radius:50%;background:transparent;border:none;color:#ffffff;filter:drop-shadow(0 1px 3px rgba(0,0,0,.48));display:grid;place-items:center;padding:0}
.char-gal-heart svg{width:16px;height:16px;stroke-width:1.6}
.char-gal-heart.on{color:#18181b;filter:drop-shadow(0 1px 2px rgba(255,255,255,.65))}
.char-gal-heart.on svg{fill:currentColor}
.char-gal-meta{display:flex;flex-direction:column;align-items:center;justify-content:center;padding:8px 8px 10px;background:var(--isl-well);min-width:0}
.char-gal-name{font-size:12px;font-weight:480;line-height:1.3;color:var(--isl-ink);max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;letter-spacing:.01em}
.char-gal-sub{margin-top:2px;font-size:10.5px;font-weight:400;line-height:1.25;color:var(--isl-muted);max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
/* Character Details Page (图7: Minimalist Flat White Top Profile+Tags Card + Opening Greeting Card with Bottom Linear Icon Bar) */
.cd-top-card{background:var(--isl-bg);border:1px solid var(--isl-edge);border-radius:11px;padding:10px 11px;display:flex;flex-direction:column;gap:9px}
.cd-top-row{display:flex;align-items:center;gap:10px;min-width:0}
.cd-av{position:relative;width:40px;height:40px;border-radius:50%;overflow:hidden;background:var(--isl-well);border:1px solid var(--isl-line);display:grid;place-items:center;font-size:14px;font-weight:600;color:var(--isl-sub);flex:none}
.cd-av img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center 20%}
.cd-name-col{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.cd-name-lbl{font-size:10.6px;color:var(--isl-muted);font-weight:480}
#island .cd-name-inp{margin:0!important;padding:2px 0!important;height:24px!important;min-height:24px!important;background:transparent!important;border:none!important;border-radius:0!important;font-size:14.2px!important;font-weight:640!important;color:var(--isl-ink)!important;outline:none!important}
.cd-tags-box{display:flex;flex-direction:column;gap:6px;padding-top:8px;border-top:1px solid var(--isl-line)}
.cd-tags-list{display:flex;flex-wrap:wrap;gap:5px;align-items:center}
.cd-tag-chip{display:inline-flex;align-items:center;gap:4px;height:23px;padding:0 5px 0 8px;border-radius:6px;background:var(--isl-well);border:1px solid var(--isl-line);font-size:10.8px;color:var(--isl-sub)}
#island .cd-tag-chip button{width:15px!important;height:15px!important;min-height:15px!important;padding:0!important;border:none!important;background:transparent!important;color:var(--isl-muted)!important;font-size:12px!important;line-height:1;border-radius:50%;box-shadow:none!important}
.cd-tag-addrow{display:flex;align-items:center;gap:5px}
#island .cd-tag-inp{flex:1;min-width:0;height:26px!important;min-height:26px!important;margin:0!important;padding:0 9px!important;border-radius:7px!important;background:var(--isl-well)!important;border:1px solid var(--isl-line)!important;font-size:11.4px!important;color:var(--isl-ink)!important}
#island .cd-tag-btn{height:26px!important;min-height:26px!important;padding:0 10px!important;border-radius:7px!important;background:var(--isl-bg)!important;border:1px solid var(--isl-edge)!important;font-size:11px!important;font-weight:540!important;color:var(--isl-ink)!important;box-shadow:none!important}
.cd-greet-card{background:var(--isl-bg);border:1px solid var(--isl-edge);border-radius:11px;overflow:hidden;display:flex;flex-direction:column;min-width:0}
.cd-greet-head{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 11px;border-bottom:1px solid var(--isl-line)}
.cd-greet-head-l{display:flex;align-items:center;gap:8px;min-width:0}
.cd-greet-head-l .cd-av{width:32px;height:32px;font-size:12px}
.cd-greet-ttl{display:flex;flex-direction:column;min-width:0}
.cd-greet-ttl strong{font-size:12.4px;font-weight:620;color:var(--isl-ink);line-height:1.25}
.cd-greet-ttl span{font-size:10.4px;color:var(--isl-muted);line-height:1.25}
.cd-greet-head-r{display:flex;flex-direction:column;align-items:flex-end;font-size:10.4px;color:var(--isl-muted);font-variant-numeric:tabular-nums;flex:none}
.cd-greet-carousel{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scroll-behavior:smooth;scrollbar-width:none;-webkit-overflow-scrolling:touch}
.cd-greet-carousel::-webkit-scrollbar{display:none}
.cd-greet-slide{flex:0 0 100%;scroll-snap-align:center;min-width:0}
#island .cd-greet-slide textarea{margin:0!important;width:100%;height:clamp(175px,31dvh,285px)!important;padding:10px 12px!important;background:var(--isl-bg)!important;border:none!important;border-radius:0!important;font-size:12.8px!important;line-height:1.65!important;color:var(--isl-ink)!important;resize:none;outline:none!important}
.cd-greet-foot{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:6px 10px;border-top:1px solid var(--isl-line);background:var(--isl-bg)}
.cd-greet-pager{display:inline-flex;align-items:center;gap:4px;font-size:11px;color:var(--isl-sub);font-variant-numeric:tabular-nums}
#island .cd-ico-act{width:28px!important;height:28px!important;min-height:28px!important;padding:0!important;border:none!important;border-radius:7px!important;background:transparent!important;color:var(--isl-sub)!important;display:inline-flex!important;align-items:center;justify-content:center;box-shadow:none!important}
#island .cd-ico-act:disabled{opacity:.3;pointer-events:none}
#island .cd-ico-act.danger{color:var(--isl-danger)!important}
#island .cd-ico-act svg{width:15px;height:15px;stroke-width:1.6}
.cd-greet-acts{display:inline-flex;align-items:center;gap:3px}
#island .cd-save-pill{height:26px!important;min-height:26px!important;padding:0 11px!important;border-radius:7px!important;background:var(--isl-btn)!important;color:var(--isl-btn-fg)!important;border:none!important;font-size:11.2px!important;font-weight:560!important;margin-left:3px;box-shadow:none!important}

.url-preview{
  font-size:11px;
  line-height:1.4;
  color:var(--isl-sub);
  background:rgba(128,128,128,.1);
  padding:4px 8px;
  border-radius:8px;
  word-break:break-all;
  font-family:ui-monospace,SFMono-Regular,Menlo,monospace;
}

@media(max-width:360px){
  #isl-head{padding:6px 8px 0}
  #isl-stage{padding:10px 10px 11px}
  #isl-subtabs button{padding:0 7px;font-size:11.2px}
  .dock-orb{height:26px;padding:0 8.5px;font-size:11px}
  #isl-dock{padding:4px 7px 7px}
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
#isl-ear{
  position:relative;
  width:calc(100% - 32px);height:26px;padding:0 12px;flex:none;
  display:flex;align-items:center;gap:6px;pointer-events:auto;
  color:var(--isl-sub);background:var(--isl-well);border-radius:15px 15px 0 0;
  font-size:11.2px;line-height:1.3;font-weight:560;font-variant-numeric:tabular-nums;
}
/* Continue the strip behind the card corners without changing measured height. */
#isl-ear::before{
  content:"";
  position:absolute;
  top:100%;
  left:0;
  right:0;
  height:14px;
  background:inherit;
  border:none;
  pointer-events:none;
}
#isl-ear svg{width:13px;height:13px;flex:none}
#isl-ear-chat{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
#isl-ear-chat{flex:1}

#isl-ear-dot{height:7px;width:7px;border-radius:50%;background:var(--isl-muted);flex:none}
#isl-ear-dot[data-connected]{background:#14b56c}
#isl-ear-time{flex:none}
#isl-card{max-height:calc(min(90dvh,760px) - 34px)}
#isl-head{flex:none;gap:6px}
#isl-head-orb{padding:0}
#isl-head-orb:disabled{opacity:1;cursor:default}
#isl-head-orb[aria-pressed=true]{color:var(--isl-bg);background:var(--isl-ink)}
#isl-stage{overflow:auto;overscroll-behavior:contain}
#island[data-live],#island[data-live] #isl-card{transition:none}
#island[data-live] #isl-card{max-height:calc(min(90dvh,760px,var(--isl-visible-height,100dvh) - 18px) - 101px)}
#isl-wall{width:100%;height:34px;flex:none;background:var(--isl-well);color:var(--isl-ink)}
#isl-wall[aria-pressed=true]{color:var(--isl-bg);background:var(--isl-ink)}
#isl-ear{background:color-mix(in srgb,var(--isl-well) 92%,var(--isl-ink));border:none}
:host([light]) #isl-ear{background:#eaeaf0;color:#656573;border:none}
#island[data-live] #isl-stage{overflow:hidden;animation:none;padding:9px 12px 13px;gap:7px}
#isl-live-slot{width:100%;height:min(64dvh,560px);min-height:0;flex:1 1 auto;color:var(--isl-sub);text-align:center}
#isl-live-slot[data-short]{height:min(49dvh,402px)}
.isl-live-tools{display:flex;gap:9px;align-items:center;flex:none}
#isl-live-q{min-width:0;flex:1;height:34px;font-size:13px}
#isl-bind{height:34px;background:var(--isl-well);color:var(--isl-ink)}
#isl-bind[aria-pressed=true]{background:var(--isl-ink);color:var(--isl-bg)}
@media(max-width:390px){
 #isl-head{padding:5px 7px 0 8px;gap:4px}
 .isl-head-title{padding:0 8px 0 7px;gap:4px}
 #isl-title-txt{font-size:11.5px}
 #isl-subtabs button{padding-inline:7px;font-size:11px}
 #isl-title-meta{display:none}
}
@media(max-width:355px){
 #isl-head::before{display:none}
 #isl-subtabs button{padding-inline:6px}
 #isl-ear{padding-inline:9px;gap:4px;font-size:10.8px}
}


#island[data-live=left-nav-panel] #isl-stage{padding:12px 13px 13px}
@media(min-width:382px){#island[data-open=preset] #isl-title-meta:not([hidden]){display:block;font-size:10px;max-width:64px;padding-inline:5px}}
@media(min-width:370px){#island[data-open=api] #isl-title-meta:not([hidden]){display:block;max-width:76px}}

/* Shared page grid. Only the list or the form scrolls. */
#isl-detail-back{display:none}
#island[data-detail] #isl-head{padding-left:6px!important}
#island[data-detail] #isl-stage{border-top-left-radius:0!important}
#island[data-detail] .isl-head-title{cursor:pointer}
#island[data-detail] #isl-detail-back{display:grid;place-items:center;width:26px;height:26px;border:none;border-radius:8px;background:transparent;color:var(--isl-ink);margin-left:-4px}
#island[data-detail] #isl-detail-back:hover{background:var(--isl-well)}
#isl-detail-back svg{width:16px;height:16px;stroke-width:1.75}
#island[data-detail] :is(#isl-head-orb,#isl-title-meta,#isl-subtabs,#isl-edit-btn){display:none!important}
#island:has(.gp) #isl-stage{padding:12px 14px;overflow:hidden}
.gp{display:flex;flex-direction:column;min-height:0;min-width:0;gap:10px;color:var(--isl-ink);font-size:13px;line-height:1.5}
.gp :is(button,select,input,textarea){color:inherit;font:inherit;min-width:0;box-sizing:border-box}
.gp button,.gp select,.gp input:not([type=checkbox]),.gp textarea{border:1px solid var(--isl-edge);background:var(--isl-bg);border-radius:12px;padding:7px 10px}
.gp button{display:inline-flex;align-items:center;justify-content:center;flex:none;font-weight:600;min-height:34px;cursor:pointer;border-radius:20px;gap:5px}
.gp svg{width:16px;height:16px;flex:none}
.gp button:has(>svg):not(:has(span)){padding:0;width:27px;min-height:27px;border:0;background:transparent;color:var(--isl-sub)}
.gp button:active,.gp .soft,.gp button.active{color:var(--isl-ink);background:var(--isl-well)}
@media(hover:hover) and (pointer:fine){
  .gp button:hover,.fm-item:hover{color:var(--isl-ink);background:var(--isl-well)}
}
.gp button.active svg{fill:currentColor}
.gp button.active[data-gp=only]{background:var(--isl-ink);color:var(--isl-bg)}
.gp button.primary,.gp button.add{background:var(--isl-ink);color:var(--isl-bg);border:0;padding:0 12px;min-height:29px;font-size:11.8px}
.gp button.add{padding:0;border-radius:8px;min-height:26px;width:26px}
.gp button.add svg{width:15px;height:15px}
.gp-bar,.gp-row,.gp footer,.gw-meta,.gp-member{display:flex;align-items:center;gap:6px;flex:none;min-width:0}
.gp-bar>:is(select,input){flex:1;width:0;height:29px;font-size:12px;border-radius:8px;padding:0 9px}
.gp-bar select{background:var(--isl-well);font-weight:580;text-overflow:ellipsis}
.gp-bar.gp-search{gap:2px;border-bottom:1px solid var(--isl-line);padding-bottom:6px}
.gp-bar.gp-search input{font-size:11.5px;border-radius:8px;background:var(--isl-well);height:27px;border-color:transparent;margin-right:3px}
.gp-list,.gp-form{overflow:auto;overscroll-behavior:contain;min-height:0;scrollbar-width:thin;scrollbar-color:var(--isl-edge) transparent;overflow-anchor:none}
.gp-list{max-height:min(48dvh,394px);padding:0 1px 5px}
.gp.deep .gp-list,.gw .gp-list{max-height:min(65dvh,570px)}
.gp-row{min-height:33px;gap:4px;position:relative}
.gp-row[data-drop]{user-select:none;-webkit-touch-callout:none;-webkit-user-select:none;cursor:grab}
.gp-row.lifting{background:var(--isl-well);border-radius:9px;cursor:grabbing}
.gp-row.before{box-shadow:inset 0 2px var(--isl-drag)}
.gp-row.after{box-shadow:inset 0 -2px var(--isl-drag)}
.gp-row.muted .gp-name{color:var(--isl-sub);font-weight:400}
.gp-name,.gp-tag b,.gp-member small{white-space:nowrap;text-overflow:ellipsis;overflow:hidden;min-width:0}
.gp-name{flex:1;font-size:12px;font-weight:520;text-align:left}
.gp-row small,.gp-tag{font-size:10.2px;color:#10734b;background:#def7eb;border-radius:5px;padding:1.5px 5px;font-variant-numeric:tabular-nums}
.gp-row.muted small,.gp-tag.off{background:var(--isl-well);color:var(--isl-sub)}
.gp-anchor,.gp-row button.tick,.gp-row button[data-gp=collapse]{width:24px;min-height:28px;display:grid;place-items:center;color:var(--isl-sub);padding:0;background:none;border:0;font-size:0}
.gp-row button.tick:before,.gp-row button.round:before{content:"";grid-area:1/1;border:1px solid var(--isl-edge);border-radius:50%;width:15px;height:15px}
.gp-row button.tick:before{border-color:var(--isl-muted)}
.gp-row button.tick.on:before{background:var(--isl-ink);border-color:var(--isl-ink)}
.gp-row button.tick svg,.gp-row button.round svg{grid-area:1/1;width:12px;height:12px}
.gp-row button.tick.on svg{color:var(--isl-bg)}
.gp-row button.round{display:grid;place-items:center}
.gp-row button.round:before{width:22px;height:22px}
.gp-row.gp-heading{margin:7px 0 3px;min-height:38px}
.gp-heading:first-child{margin-top:0}

.gp-tag{display:flex;align-items:center;min-width:0;gap:5px;font-size:12px;padding:4px 8px}
.gp-tag svg{width:14px;height:14px}
.gp-count{margin-right:auto;font-size:11px;color:var(--isl-sub);font-variant-numeric:tabular-nums}
.gp button.green{color:#13ab72}
.gp h4{font-size:14px;margin:6px 0;overflow-wrap:anywhere}
.gp-empty{text-align:center;font-size:12px;color:var(--isl-sub);padding:12px 0}
.gp-actions,.gp-controls{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:10px 0}
.gp-actions button{border-radius:12px;min-height:42px}
.gp button.danger{color:#dc5056}
.gp-editor{display:flex;flex-direction:column;min-height:0;gap:7px}
.gp-form{padding:2px 1px}
/* Unified Compact Non-iOS Editor System (图5 EchoGpt Card + 图6 Worldbook Functional Layout) */
.ed-shell{display:flex;flex-direction:column;min-height:0;gap:7px;width:100%}
.ed-scroll{flex:1 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden;display:flex;flex-direction:column;gap:7px;padding:1px 1px 2px;scrollbar-width:thin}
.ed-row-2{display:flex;align-items:flex-end;gap:6px;flex-wrap:wrap}
.ed-row-3{display:flex;align-items:flex-end;gap:6px}
.ed-field{display:flex;flex-direction:column;gap:3px;min-width:0}
.ed-field.grow{flex:1 1 110px}
.ed-field.w-num{flex:0 0 68px}
.ed-lbl{font-size:10.4px;font-weight:560;color:var(--isl-sub);padding-left:2px;white-space:nowrap}
#island .ed-inp,#island .ed-sel{height:28px!important;min-height:28px!important;margin:0!important;padding:0 8px!important;border-radius:8px!important;background:var(--isl-well)!important;border:1px solid var(--isl-line)!important;color:var(--isl-ink)!important;font-size:11.8px!important;line-height:26px!important;font-weight:450!important;box-sizing:border-box;width:100%}
#island .ed-inp.num{text-align:center;font-variant-numeric:tabular-nums;padding:0 5px!important}
#island .ed-sel{padding-right:22px!important;appearance:none;-webkit-appearance:none;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath d='M4.5 6.5 8 10l3.5-3.5' fill='none' stroke='%238c8c96' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")!important;background-repeat:no-repeat!important;background-position:right 6px center!important;background-size:11px 11px!important}
.ed-adv{border:1px solid var(--isl-line);border-radius:9px;background:var(--isl-well);padding:0 8px}
.ed-adv summary{display:flex;align-items:center;justify-content:space-between;gap:6px;min-height:28px;font-size:11.2px;font-weight:540;color:var(--isl-sub);cursor:pointer;list-style:none}
.ed-adv summary::-webkit-details-marker{display:none}
.ed-adv summary svg{width:12px;height:12px;color:var(--isl-muted);transition:transform .16s ease}
.ed-adv[open] summary svg{transform:rotate(180deg)}
.ed-adv-body{display:flex;flex-direction:column;gap:6px;padding:2px 0 8px;border-top:1px solid var(--isl-line)}
.ed-keys-row.muted{opacity:.62}
.ed-seg{display:inline-flex;gap:2px;padding:2px;border-radius:8px;background:var(--isl-well);border:1px solid var(--isl-line);height:28px;align-items:center}
#island .ed-seg button{width:auto!important;height:22px!important;min-height:22px!important;padding:0 7px!important;border:1px solid transparent!important;border-radius:6px!important;background:transparent!important;color:var(--isl-sub)!important;font-size:10.6px!important;font-weight:540!important;display:inline-flex;align-items:center;gap:4px;white-space:nowrap;box-shadow:none!important}
#island .ed-seg button i{width:6px;height:6px;border-radius:50%;background:currentColor;opacity:.45;display:block;flex:none}
#island .ed-seg button.on{background:var(--isl-bg)!important;color:var(--isl-ink)!important;border-color:var(--isl-edge)!important;box-shadow:0 1px 2px rgba(0,0,0,.05)!important}
#island .ed-seg button.on.blue i{background:#3b82f6;opacity:1}
#island .ed-seg button.on.green i{background:#22c55e;opacity:1}
#island .ed-seg button.on.purple i{background:#8b5cf6;opacity:1}
.ed-rec-wrap{position:relative;display:flex;flex-direction:column;gap:3px}
#island .ed-multi-trig{width:100%!important;height:27px!important;min-height:27px!important;padding:0 8px!important;border-radius:8px!important;background:var(--isl-bg)!important;border:1px solid var(--isl-line)!important;color:var(--isl-ink)!important;font-size:11.2px!important;font-weight:480!important;display:flex;align-items:center;justify-content:space-between;gap:6px;box-shadow:none!important}
#island .ed-multi-trig>span{flex:1;text-align:left;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#island .ed-multi-trig svg{width:12px;height:12px;color:var(--isl-muted);flex:none}
.ed-multi-pop{margin-top:3px;padding:5px 7px;border-radius:9px;background:var(--isl-bg);border:1px solid var(--isl-edge);box-shadow:0 4px 14px rgba(0,0,0,.08);display:flex;flex-direction:column;gap:4px}
#island .ed-chk-opt{display:flex!important;align-items:center;gap:6px;min-height:24px;font-size:11.2px!important;font-weight:460!important;color:var(--isl-ink);cursor:pointer;margin:0}
#island .ed-chk-opt input[type=checkbox]{width:14px;height:14px;margin:0;accent-color:var(--isl-ink);flex:none}
/* 图5 Centerpiece: Borderless Clean Inset Writing Canvas (Zero Outline / Zero Bottom Mask — Fixes 图1!) */
.ed-scroll{display:flex;flex-direction:column;gap:7px;flex:1 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;scrollbar-width:thin}
.ed-body-card{display:flex;flex-direction:column;background:var(--isl-well);border:none;border-radius:10px;box-shadow:none;overflow:hidden;flex:1 1 auto;min-height:180px}
.ed-body-head{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:5px 8px;background:var(--isl-bg);border-bottom:1px solid var(--isl-line);flex:none}
.ed-body-ttl{font-size:11.2px;font-weight:600;color:var(--isl-ink);white-space:nowrap}
.ed-body-tools{display:inline-flex;align-items:center;gap:5px;min-width:0;flex-wrap:nowrap}
.ed-char-cnt{font-size:10.4px;color:var(--isl-muted);font-variant-numeric:tabular-nums;white-space:nowrap}
#island .ed-tool-pill{width:auto!important;height:22px!important;min-height:22px!important;padding:0 7px!important;border-radius:6px!important;background:var(--isl-well)!important;border:1px solid var(--isl-line)!important;color:var(--isl-sub)!important;font-size:10.5px!important;font-weight:500!important;display:inline-flex!important;align-items:center;justify-content:center;gap:3.5px;white-space:nowrap;flex:none;box-shadow:none!important}
#island .ed-tool-pill svg{width:11px;height:11px;stroke-width:1.7;flex:none}
#island .ed-textarea{display:block;flex:1 1 auto;width:100%;height:100%;margin:0!important;padding:10px 11px!important;border:none!important;border-radius:0!important;background:var(--isl-well)!important;color:var(--isl-ink)!important;font-size:12.8px!important;line-height:1.64!important;min-height:180px;resize:none;white-space:pre-wrap;outline:none;box-sizing:border-box}
.ed-shell.ed-full .ed-scroll>:not(.ed-body-card){display:none!important}
.ed-shell.ed-full .ed-textarea{height:clamp(260px,54dvh,460px)!important}
/* Compact Low-Height Bottom Action Bar (图5 + 图6 — Fixed Widths!) */
#island .ed-foot{display:flex;align-items:center;justify-content:space-between;gap:5px;padding:4px 1px 0!important;border-top:none!important;flex:none;min-height:28px}
.ed-foot-uid{font-size:10.2px;color:var(--isl-muted);font-variant-numeric:tabular-nums;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0;flex:0 1 auto}
.ed-foot-acts{display:inline-flex;align-items:center;gap:5px;flex:none}
#island .ed-btn{width:auto!important;height:26px!important;min-height:26px!important;min-width:0!important;padding:0 8px!important;border-radius:7px!important;background:var(--isl-bg)!important;border:1px solid var(--isl-edge)!important;color:var(--isl-ink)!important;font-size:11px!important;font-weight:540!important;display:inline-flex!important;align-items:center;justify-content:center;gap:3.5px;white-space:nowrap;flex:none;box-shadow:0 1px 2px rgba(0,0,0,.03)!important}
#island .ed-btn svg{width:11.5px;height:11.5px;stroke-width:1.7;flex:none}
#island .ed-btn.pri{background:var(--isl-btn)!important;color:var(--isl-btn-fg)!important;border-color:transparent!important;padding:0 12px!important}
#island .ed-btn.danger{color:var(--isl-danger)!important;border-color:color-mix(in srgb,var(--isl-danger) 30%,var(--isl-edge))!important}
.gp label{display:block;font-weight:600;font-size:13px}
.gp label:has(input[type=checkbox]){display:flex;align-items:center;gap:6px;font-size:12px;font-weight:500}
.gp .gp-member{min-height:37px}
.gp label input[type=checkbox]{accent-color:var(--isl-ink);width:16px;height:16px;flex:none}
.gp label :is(input:not([type=checkbox]),select,textarea){display:block;width:100%;font-size:14px;font-weight:400;line-height:1.65;background:var(--isl-well);padding:9px 12px;margin:6px 0 14px;border-color:transparent}
.gp label textarea{resize:vertical;height:clamp(190px,36dvh,360px);white-space:pre-wrap}
.gp summary{display:flex;align-items:center;justify-content:space-between;cursor:pointer;font-weight:600;font-size:12.5px;min-height:30px;list-style:none}
.gp summary::-webkit-details-marker{display:none}
.gp details[open] summary svg{transform:rotate(180deg)}
.gp-triggers{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:8px}
.gp footer{justify-content:space-between;border-top:1px solid var(--isl-line);padding-top:7px;gap:6px}
.gp footer button{min-width:58px;min-height:30px;padding:0 12px;font-size:12px;border-radius:999px}
.gp footer button.primary{min-width:86px;min-height:30px;padding:0 14px;font-size:12px;border-radius:999px}
.gw article{border-bottom:1px solid var(--isl-edge);padding-bottom:10px}
.gw article button.gp-name{display:block;text-align:left;border:0;background:none;padding:4px 0;flex:1}
.gw article summary{display:none}
.gw-meta{font-size:11px;color:var(--isl-sub);gap:6px;flex-wrap:wrap;padding-left:31px}
.gw-meta button{padding:3px 6px;background:var(--isl-well);min-height:27px;border:0;border-radius:6px;font-weight:500}
.gw-meta button:first-child{color:#10734b;background:#def7eb}
.gw-meta span:first-of-type{margin-left:auto}
.gw .gp-form{margin-top:12px}
.gp [hidden]{display:none!important}
@media(max-width:360px){
 #island:has(.gp) #isl-stage{padding:9px 10px}
 .gp-bar.gp-search button{width:29px}
 .gp-row{gap:2px}
 .gw-meta{padding-left:0}
}
@media(prefers-reduced-motion:reduce){
 #isl-dock-track,#isl-stage{animation:none!important}
}

#island .gp svg{width:13.5px;height:13.5px}
#island .gp button:is([data-gp=tools],[data-gp=menu]) svg{stroke-width:4}
#island .gp .gp-tag svg{width:14px;height:14px}
#island .gp button[data-gp=stars].active svg{fill:currentColor}
#island:has(.gp) #isl-card{max-height:calc(min(90dvh,760px) - 113px)}
#island .gp-row button.tick svg{width:11.5px;height:11.5px}
#island .gp-row button.tick:not(.on){color:transparent}
#island .gp .gp-member small:empty{display:none}
#island .gp label textarea,#island .gp input[type=search],#island .gp label input:not([type=checkbox]){font-size:13.5px}
#island .gp input[type=search]::placeholder{font-size:12px}
#island .gp .gp-form label{font-size:12.5px}
#island .gp-editor details[open]{padding-bottom:10px}
#island .gp .gp-form details input[type=checkbox]{margin:0}
#island .gp .gp-form details label:has(input[type=checkbox]){font-size:12px}
/* Worldbook 2-Layer Minimalist Browser Window (图2 + 图5 Style, Eliminates 3rd Nested Container, Larger Rows, Touch-Safe!) */
#island[data-open=world]:not([data-detail]) #isl-head{display:none!important}
#island[data-open=world]:not([data-detail]) #isl-stage{margin:0 7px;padding:6px 0 0!important;background:transparent!important;box-shadow:none!important;border-radius:0!important;overflow:hidden}
.wb-shell{display:flex;flex-direction:column;gap:6px;width:100%;min-height:0;min-width:0;background:transparent;color:var(--isl-ink)}
.wb-bar{display:flex;align-items:center;justify-content:space-between;gap:5px;padding:0 1px;background:transparent;border:none;flex:none}
.wb-nav-pills{display:inline-flex;align-items:center;gap:5px;min-width:0;flex:1}
#island .wb-nav-pills button{width:auto!important;height:29px;min-height:29px;padding:0 11px!important;border-radius:9px;background:transparent;border:1px solid transparent;color:var(--isl-sub);font-size:12px;font-weight:520;display:inline-flex!important;align-items:center;justify-content:center;gap:5px;white-space:nowrap;box-shadow:none;transition:background-color .14s,color .14s,border-color .14s}
#island .wb-nav-pills button svg{width:13px;height:13px;stroke-width:1.65;flex:none;color:var(--isl-muted)}
#island .wb-nav-pills button.on{background:var(--isl-bg);border-color:var(--isl-edge);color:var(--isl-ink);font-weight:620;box-shadow:0 1px 2px rgba(0,0,0,.04)}
#island .wb-nav-pills button.on svg{color:var(--isl-ink)}
/* Single Clean White Sheet (Layer 2 directly inside Outer Shell Layer 1) */
.wb-sheet{display:flex;flex-direction:column;min-height:0;min-width:0;background:var(--isl-bg);border:1px solid var(--isl-edge);border-radius:12px;overflow:hidden}
.wb-sheet-tools{display:flex;flex-direction:column;gap:6px;padding:8px 9px;background:var(--isl-bg);border-bottom:1px solid var(--isl-line);flex:none}
.wb-mac{display:flex;flex-direction:column;gap:6px;min-height:0;min-width:0}
.wb-mac-top{display:flex;align-items:center;gap:5px;flex:none;min-width:0}
.wb-mac-top input{flex:1;min-width:0;height:30px;padding:0 10px;border-radius:8px;background:var(--isl-well);border:1px solid var(--isl-line);color:var(--isl-ink);font-size:12.2px;outline:none}
#island .wb-book-trig{flex:1;min-width:0;height:31px;min-height:31px;padding:0 10px;border-radius:8px;background:var(--isl-well);border:1px solid var(--isl-edge);color:var(--isl-ink);font-size:12.4px;font-weight:580;display:inline-flex;align-items:center;justify-content:space-between;gap:6px;text-align:left}
#island .wb-book-trig>span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0;flex:1}
#island .wb-book-trig svg{width:12.5px;height:12.5px;color:var(--isl-sub);flex:none}
#island .wb-mac-btn{height:30px;min-height:30px;width:auto!important;padding:0 9px;border-radius:8px;background:var(--isl-bg);border:1px solid var(--isl-edge);color:var(--isl-ink);font-size:11.6px;font-weight:540;display:inline-flex;align-items:center;justify-content:center;gap:4px;white-space:nowrap;flex:none}
#island .wb-mac-btn.ico{width:30px!important;padding:0}
#island .wb-mac-btn.pri{background:var(--isl-btn);color:var(--isl-btn-fg);border-color:transparent}
#island .wb-mac-btn.danger{color:var(--isl-danger);border-color:color-mix(in srgb,var(--isl-danger) 35%,var(--isl-edge))}
#island .wb-mac-btn.active{background:var(--isl-well-hv);color:var(--isl-ink);border-color:var(--isl-muted)}
#island .wb-mac-btn svg{width:13.5px;height:13.5px;stroke-width:1.7}
.wb-multi-bar{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:5px 8px;border-radius:8px;background:var(--isl-well);border:1px solid var(--isl-line);font-size:11.4px;color:var(--isl-sub);flex:none}
.wb-multi-acts{display:inline-flex;align-items:center;gap:4px}
.wb-mac-thead{display:grid;grid-template-columns:minmax(0,1fr) 108px 44px;align-items:center;gap:6px;height:27px;padding:0 10px;background:var(--isl-well);border-bottom:1px solid var(--isl-line);font-size:10.8px;font-weight:600;color:var(--isl-sub);flex:none}
.wb-mac-thead.lib{grid-template-columns:minmax(0,1fr) 58px 48px}
.wb-mac-thead span:nth-child(n+2){border-left:1px solid var(--isl-line);padding-left:6px;white-space:nowrap}
.wb-mac-list{overflow-y:auto;max-height:min(48dvh,350px);overscroll-behavior:contain;scrollbar-width:thin}
.wb-mac-row{display:grid;grid-template-columns:minmax(0,1fr) 108px 44px;align-items:center;gap:6px;min-height:41px;padding:6px 10px;border-bottom:1px solid var(--isl-line);background:var(--isl-bg)}
.wb-mac-row.lib{grid-template-columns:minmax(0,1fr) 58px 48px}
.wb-mac-row:nth-child(even){background:color-mix(in srgb,var(--isl-well) 36%,var(--isl-bg))}
.wb-mac-row.selected{background:var(--isl-well-hv)!important}
@media(hover:hover) and (pointer:fine){
  .wb-mac-row:hover{background:var(--isl-well-hv)!important}
  #island .wb-mac-btn:hover,#island .wb-book-trig:hover{background:var(--isl-well-hv)}
  #island .wb-mac-editbtn:hover{background:var(--isl-well-hv)}
}
.wb-mac-row.off{opacity:.54}
.wb-mac-namecell{display:flex;align-items:flex-start;gap:7px;min-width:0}
#island .wb-mac-chk{width:18px;height:18px;min-height:18px;margin-top:2px;padding:0;border-radius:4.5px;border:1px solid var(--isl-muted);background:var(--isl-bg);color:transparent;display:inline-flex;align-items:center;justify-content:center;flex:none}
#island .wb-mac-chk.on{background:var(--isl-ink);border-color:var(--isl-ink);color:var(--isl-bg)}
#island .wb-mac-chk.del-on{background:var(--isl-danger);border-color:var(--isl-danger);color:#fff}
#island .wb-mac-chk svg{width:11.5px;height:11.5px;stroke-width:2.4}
#island .wb-mac-title{flex:1;min-width:0;width:auto!important;padding:1px 0;min-height:22px;border:none;background:transparent!important;display:flex;align-items:flex-start;justify-content:flex-start;gap:5px;text-align:left;font-size:12.8px;font-weight:500;line-height:1.42;color:var(--isl-ink);border-radius:4px}
#island .wb-mac-title span{min-width:0;overflow-wrap:anywhere;word-break:break-word;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
#island .wb-mac-title svg{width:13px;height:13px;margin-top:3px;color:var(--isl-muted);flex:none}
.wb-mac-col{font-size:11.4px;color:var(--isl-sub);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding-left:6px;font-variant-numeric:tabular-nums;display:flex;align-items:center;gap:4px;min-width:0}
.wb-mac-col.num{justify-content:flex-end;padding-left:2px}
#island .wb-mac-mode{height:21px;min-height:21px;width:auto!important;padding:0 6px;border-radius:5px;background:var(--isl-well);border:1px solid var(--isl-line);font-size:10.5px;font-weight:560;color:var(--isl-sub);flex:none}
#island .wb-mac-mode.const{color:#3b82f6;background:color-mix(in srgb,#3b82f6 11%,var(--isl-bg));border-color:color-mix(in srgb,#3b82f6 24%,transparent)}
#island .wb-mac-mode.kw{color:#16a34a;background:color-mix(in srgb,#22c55e 11%,var(--isl-bg));border-color:color-mix(in srgb,#22c55e 24%,transparent)}
.wb-mac-pos{font-size:11px;color:var(--isl-sub);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
#island .wb-mac-editbtn{height:24px;min-height:24px;width:auto!important;padding:0 8px;border-radius:6px;background:var(--isl-bg);border:1px solid var(--isl-edge);font-size:11px;font-weight:520;color:var(--isl-ink);white-space:nowrap}
.wb-mac-foot{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:6px 10px;background:var(--isl-well);border-top:1px solid var(--isl-line);font-size:11px;color:var(--isl-sub)}
.wb-mac-foot-r{display:inline-flex;align-items:center;gap:4px}
.wb-mac-tag{display:inline-block;padding:1.5px 6px;border-radius:5px;background:var(--isl-well);border:1px solid var(--isl-line);color:var(--isl-sub);font-size:10px;font-weight:540;white-space:nowrap}
.wb-mac-tag.on{color:var(--isl-ink);background:var(--isl-well-hv)}
.wb-mac-sec{padding:5px 10px;font-size:10.5px;font-weight:600;color:var(--isl-muted);background:var(--isl-well);border-bottom:1px solid var(--isl-line)}
/* Worldbook Custom Categorized Dropdown Popover */
.wb-book-pop{width:calc(100% - 14px)!important;max-height:270px;padding:6px!important;border-radius:14px!important}
.wb-book-pop-q{width:100%;height:30px;padding:0 10px;border-radius:8px;background:var(--isl-well);border:1px solid var(--isl-line);color:var(--isl-ink);font-size:12px;margin-bottom:5px;outline:none}
.wb-book-pop-sec{font-size:10.2px;font-weight:620;color:var(--isl-muted);padding:5px 6px 2px}
#island .wb-book-pop button{min-height:34px!important;padding:5px 8px!important;border-radius:8px!important;font-size:12.2px!important;gap:6px!important;justify-content:space-between!important}
#island .wb-book-pop button .wb-pop-l{display:inline-flex;align-items:center;gap:6px;min-width:0;flex:1;text-align:left}
#island .wb-book-pop button .wb-pop-l span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
/* Worldbook Status / Folders / Favorite Entries Vault Page (Directly inside 2-layer .wb-sheet) */
.wb-status-scroll{display:flex;flex-direction:column;gap:0;overflow-y:auto;max-height:min(54dvh,400px);padding:0;scrollbar-width:thin}
.wb-st-sec{padding:9px 10px;display:flex;flex-direction:column;gap:7px}
.wb-st-sec+.wb-st-sec{border-top:1px solid var(--isl-line)}
.wb-st-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
.wb-st-tile{display:flex;flex-direction:column;gap:2px;padding:7px 8px;border-radius:9px;background:var(--isl-well);border:1px solid var(--isl-line);min-width:0;text-align:left}
.wb-st-tile small{font-size:9.8px;color:var(--isl-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wb-st-tile strong{font-size:11.6px;font-weight:620;color:var(--isl-ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wb-st-quickbar{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap}
.wb-vault-dot{width:6px;height:6px;border-radius:50%;flex:none;display:inline-block;margin-right:4px}
.wb-vault-dot.blue{background:#3b82f6}
.wb-vault-dot.green{background:#22c55e}
.wb-st-head{display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:12px;font-weight:620;color:var(--isl-ink)}
.wb-st-head small{font-size:10.6px;font-weight:450;color:var(--isl-muted)}
.wb-st-row{display:flex;align-items:center;justify-content:space-between;gap:6px;min-height:28px;font-size:12px}
.wb-st-lbl{color:var(--isl-sub);font-size:11.4px;flex:none}
.wb-st-chips{display:flex;flex-wrap:wrap;gap:5px;min-width:0;flex:1;justify-content:flex-end}
#island .wb-st-chip{display:inline-flex;align-items:center;gap:4px;max-width:100%;height:25px;min-height:25px;padding:0 8px;border-radius:7px;background:var(--isl-well);border:1px solid var(--isl-line);color:var(--isl-ink);font-size:11.2px;font-weight:520;box-shadow:none}
#island .wb-st-chip span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:160px}
#island .wb-st-chip svg{width:11.5px;height:11.5px;color:var(--isl-sub);flex:none}
.wb-st-empty{font-size:11.2px;color:var(--isl-muted)}
.wb-folder-item{border:1px solid var(--isl-line);border-radius:9px;background:var(--isl-well);padding:7px 9px;display:flex;flex-direction:column;gap:6px}
.wb-folder-top{display:flex;align-items:center;justify-content:space-between;gap:6px}
.wb-folder-name{display:inline-flex;align-items:center;gap:5px;font-size:12px;font-weight:600;color:var(--isl-ink);min-width:0}
.wb-folder-name svg{width:13px;height:13px;color:var(--isl-sub);flex:none}
.wb-folder-acts{display:inline-flex;align-items:center;gap:4px}
#island .wb-mini-ico{width:24px;height:24px;min-height:24px;padding:0;border-radius:6px;background:var(--isl-bg);border:1px solid var(--isl-line);color:var(--isl-sub);display:inline-flex;align-items:center;justify-content:center}
#island .wb-mini-ico svg{width:12px;height:12px}
.wb-vault-list{display:flex;flex-direction:column;gap:5px}
.wb-vault-row{display:flex;align-items:center;gap:7px;padding:6px 8px;border-radius:8px;background:var(--isl-well);border:1px solid var(--isl-line)}
.wb-vault-row.off{opacity:.58}
.wb-vault-meta{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}
.wb-vault-ttl{font-size:12.2px;font-weight:580;color:var(--isl-ink);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.wb-vault-sub{font-size:10.4px;color:var(--isl-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
/* =====================================================================
   Worldbook v3.12 Redesign: 速览 (图4+图2) · 书库 (图1+P3) · 条目 (分类筛选)
   ===================================================================== */
.wb4-scroll,.wbl-scroll{display:flex;flex-direction:column;overflow-y:auto;overflow-x:hidden;max-height:min(56dvh,420px);scrollbar-width:thin;overscroll-behavior:contain}
.wb4-scroll>*,.wbl-scroll>*{flex:none}
/* 图4 Overview Top Dashboard */
.wb4-hero{padding:11px 12px 9px;display:flex;flex-direction:column;gap:9px;border-bottom:1px solid var(--isl-line);background:var(--isl-bg)}
.wb4-title-row{display:flex;align-items:center;justify-content:space-between;gap:8px}
.wb4-title-l{display:flex;align-items:center;gap:9px;min-width:0;flex:1}
.wb4-emblem{width:34px;height:34px;border-radius:10px;background:color-mix(in srgb,#f59e0b 14%,var(--isl-well));color:#d97706;display:grid;place-items:center;flex:none}
:host(:not([light])) .wb4-emblem{background:rgba(245,158,11,.16);color:#fbbf24}
.wb4-emblem svg{width:17px;height:17px;stroke-width:1.75}
.wb4-title-txt{display:flex;flex-direction:column;gap:1px;min-width:0}
.wb4-title-txt b{font-size:13.8px;font-weight:680;color:var(--isl-ink);line-height:1.22;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.wb4-title-txt small{font-size:10.8px;color:var(--isl-sub);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#island .wb4-add-btn{height:29px;min-height:29px;padding:0 11px;border-radius:9px;background:#18191e;border:1px solid #18191e;color:#ffffff;font-size:11.3px;font-weight:600;display:inline-flex;align-items:center;gap:4px;flex:none;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,.08)}
:host(:not([light])) #island .wb4-add-btn{background:#f2f3f7;border-color:#f2f3f7;color:#15161a}
#island .wb4-add-btn svg{width:12.5px;height:12.5px;stroke-width:2}
/* 图4 3-Column Rounded Metric Mini-Cards */
.wb4-metrics{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
.wb4-mcard{display:flex;align-items:center;gap:7px;padding:7px 8px;border-radius:11px;background:var(--isl-bg);border:1px solid var(--isl-line);min-width:0}
.wb4-mico{width:24px;height:24px;border-radius:7px;display:grid;place-items:center;flex:none}
.wb4-mico.g{background:rgba(22,163,74,.11);color:#16a34a}
.wb4-mico.b{background:rgba(37,99,235,.11);color:#2563eb}
.wb4-mico.p{background:rgba(139,92,246,.12);color:#7c3aed}
:host(:not([light])) .wb4-mico.g{background:rgba(34,197,94,.16);color:#4ade80}
:host(:not([light])) .wb4-mico.b{background:rgba(96,165,250,.16);color:#60a5fa}
:host(:not([light])) .wb4-mico.p{background:rgba(167,139,250,.18);color:#c4b5fd}
.wb4-mico svg{width:13px;height:13px;stroke-width:1.8}
.wb4-mtxt{display:flex;flex-direction:column;gap:1px;min-width:0}
.wb4-mtxt small{font-size:9.8px;color:var(--isl-muted);line-height:1.15;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wb4-mtxt b{font-size:11.4px;font-weight:650;color:var(--isl-ink);line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-variant-numeric:tabular-nums}
.wb4-search{position:relative;display:flex;align-items:center}
.wb4-search svg{position:absolute;left:10px;width:13px;height:13px;color:var(--isl-muted);pointer-events:none}
.wb4-search input{width:100%;height:31px;padding:0 10px 0 30px;border-radius:9px;background:var(--isl-well);border:1px solid transparent;color:var(--isl-ink);font-size:11.8px;outline:none;box-sizing:border-box}
.wb4-search input:focus{background:var(--isl-bg);border-color:var(--isl-edge)}
/* 图2 Collapsible Active Worldbook Tree + Multi-Book Simultaneous Entry List */
.wb2-groups{display:flex;flex-direction:column;padding:4px 0 8px}
.wb2-grp{display:flex;flex-direction:column;border-bottom:1px solid var(--isl-line)}
.wb2-grp:last-child{border-bottom:none}
.wb2-ghd{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:7px 11px;background:var(--isl-bg)}
#island .wb2-gtog{flex:1;min-width:0;padding:0;min-height:24px;border:none;background:transparent;display:flex;align-items:center;justify-content:flex-start;gap:6px;text-align:left;color:var(--isl-ink);font-size:12.5px;font-weight:640;box-shadow:none}
.wb2-chev{width:13px;height:13px;color:var(--isl-muted);transition:transform .16s ease;flex:none}
.wb2-grp.open .wb2-chev{transform:rotate(90deg)}
.wb2-gname{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.wb2-gcnt{height:18px;min-width:18px;padding:0 6px;border-radius:999px;background:var(--isl-well);color:var(--isl-sub);font-size:10.2px;font-weight:600;display:inline-flex;align-items:center;justify-content:center;flex:none;font-variant-numeric:tabular-nums}
.wb2-gacts{display:inline-flex;align-items:center;gap:4px;flex:none}
.wb2-entries{display:flex;flex-direction:column;padding:0 8px 7px 14px;gap:2px}
.wb2-erow{display:flex;align-items:center;gap:9px;padding:6px 7px;border-radius:10px;transition:background-color .12s}
.wb2-erow.off{opacity:.52}
#island .wb2-echk{width:16px;height:16px;min-height:16px;padding:0;border-radius:50%;border:1.5px solid var(--isl-muted);background:transparent;color:transparent;display:grid;place-items:center;flex:none;box-shadow:none}
#island .wb2-echk.on{background:var(--isl-ink);border-color:var(--isl-ink);color:var(--isl-bg)}
#island .wb2-echk svg{width:10px;height:10px;stroke-width:2.6}
.wb2-ebadge{width:26px;height:26px;border-radius:7px;display:grid;place-items:center;flex:none;font-size:10px;font-weight:700}
.wb2-ebadge.const{background:rgba(59,130,246,.12);color:#2563eb}
.wb2-ebadge.kw{background:rgba(34,197,94,.12);color:#16a34a}
.wb2-ebadge.vec{background:rgba(139,92,246,.13);color:#7c3aed}
:host(:not([light])) .wb2-ebadge.const{background:rgba(96,165,250,.18);color:#93c5fd}
:host(:not([light])) .wb2-ebadge.kw{background:rgba(74,222,128,.16);color:#86efac}
:host(:not([light])) .wb2-ebadge.vec{background:rgba(167,139,250,.2);color:#d8b4fe}
.wb2-ebadge svg{width:13.5px;height:13.5px;stroke-width:1.8}
#island .wb2-emain{flex:1;min-width:0;padding:0;border:none;background:transparent;display:flex;flex-direction:column;align-items:flex-start;gap:1.5px;text-align:left;box-shadow:none}
.wb2-ettl{font-size:12.3px;font-weight:580;color:var(--isl-ink);line-height:1.28;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.wb2-esub{font-size:10.5px;color:var(--isl-muted);line-height:1.25;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-variant-numeric:tabular-nums}
/* 书库 (Tab 2): Top Collapsible Drawers + 图1 Clean Table + P3 Structured Expand Card */
.wbl-folds{display:flex;flex-direction:column;border-bottom:1px solid var(--isl-line);background:var(--isl-bg)}
.wbl-fold{border-bottom:1px solid var(--isl-line)}
.wbl-fold:last-child{border-bottom:none}
.wbl-fold-hd{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:7px 11px}
#island .wbl-fold-trig{flex:1;min-width:0;padding:0;min-height:24px;border:none;background:transparent;display:flex;align-items:center;justify-content:flex-start;gap:6px;font-size:11.9px;font-weight:620;color:var(--isl-ink);text-align:left;box-shadow:none}
#island .wbl-fold-trig small{font-size:10.6px;font-weight:480;color:var(--isl-muted)}
.wbl-fold-body{padding:2px 11px 9px;display:flex;flex-direction:column;gap:6px}
.wbl-toolbar{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:8px 11px 6px;background:var(--isl-bg)}
.wbl-flt-strip{display:flex;align-items:center;gap:5px;overflow-x:auto;scrollbar-width:none;flex:1;min-width:0}
.wbl-flt-strip::-webkit-scrollbar{display:none}
#island .wbl-flt{height:25px;min-height:25px;padding:0 10px;border-radius:999px;background:var(--isl-bg);border:1px solid var(--isl-line);color:var(--isl-sub);font-size:11px;font-weight:530;display:inline-flex;align-items:center;gap:4px;flex:none;white-space:nowrap;box-shadow:none}
#island .wbl-flt.on{background:var(--isl-well-hv);border-color:transparent;color:var(--isl-ink);font-weight:630}
.wbl-colhead{display:flex;align-items:center;justify-content:space-between;padding:5px 12px;border-top:1px solid var(--isl-line);border-bottom:1px solid var(--isl-line);background:color-mix(in srgb,var(--isl-well) 55%,var(--isl-bg));font-size:10.5px;font-weight:560;color:var(--isl-muted)}
/* 图1 Table Rows */
.wbl-item{display:flex;flex-direction:column;border-bottom:1px solid var(--isl-line);background:var(--isl-bg)}
.wbl-item:last-child{border-bottom:none}
.wbl-row{display:flex;align-items:center;gap:9px;min-height:42px;padding:7px 11px}
.wbl-item.exp>.wbl-row{background:color-mix(in srgb,var(--isl-well) 60%,var(--isl-bg))}
#island .wbl-chk{width:18px;height:18px;min-height:18px;padding:0;border-radius:5px;border:1.4px solid var(--isl-edge);background:var(--isl-bg);color:transparent;display:grid;place-items:center;flex:none;box-shadow:none;transition:all .13s}
#island .wbl-chk.on{background:#16171c;border-color:#16171c;color:#ffffff}
:host(:not([light])) #island .wbl-chk.on{background:#f2f3f7;border-color:#f2f3f7;color:#15161a}
#island .wbl-chk.del{background:var(--isl-danger);border-color:var(--isl-danger);color:#ffffff}
#island .wbl-chk svg{width:11.5px;height:11.5px;stroke-width:2.5}
#island .wbl-main{flex:1;min-width:0;padding:0;border:none;background:transparent;display:flex;align-items:center;justify-content:space-between;gap:8px;text-align:left;box-shadow:none}
.wbl-name{font-size:12.6px;font-weight:560;color:var(--isl-ink);line-height:1.35;min-width:0;flex:1;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.wbl-right{display:inline-flex;align-items:center;gap:7px;flex:none}
/* 图1 Pastel Dot Status Pills */
.wbl-pill{height:21px;padding:0 8px;border-radius:999px;font-size:10.3px;font-weight:580;display:inline-flex;align-items:center;gap:4.5px;white-space:nowrap}
.wbl-pill i{width:5.5px;height:5.5px;border-radius:50%;background:currentColor;flex:none}
.wbl-pill.green{background:#e7f7ed;color:#187941}
.wbl-pill.blue{background:#e8f1fe;color:#1c62c6}
.wbl-pill.purple{background:#efeafe;color:#6340c9}
.wbl-pill.amber{background:#fef4df;color:#9a6408}
.wbl-pill.gray{background:var(--isl-well);color:var(--isl-muted)}
:host(:not([light])) .wbl-pill.green{background:rgba(34,197,94,.16);color:#6ee7b7}
:host(:not([light])) .wbl-pill.blue{background:rgba(96,165,250,.17);color:#93c5fd}
:host(:not([light])) .wbl-pill.purple{background:rgba(167,139,250,.18);color:#d8b4fe}
:host(:not([light])) .wbl-pill.amber{background:rgba(251,191,36,.16);color:#fcd34d}
/* 图1 Overlapping Bound Character Avatars */
.wbl-avs{display:inline-flex;align-items:center;flex:none}
.wbl-av{width:21px;height:21px;border-radius:50%;background:var(--isl-well);border:1.5px solid var(--isl-bg);overflow:hidden;display:grid;place-items:center;font-size:9.5px;font-weight:650;color:var(--isl-sub);margin-left:-6px;position:relative;flex:none}
.wbl-av:first-child{margin-left:0}
.wbl-av img{width:100%;height:100%;object-fit:cover;display:block}
/* P3 (图3) Structured Property & Action Card */
@keyframes wbP3In{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:none}}
.wb-p3-wrap{padding:4px 11px 11px;background:color-mix(in srgb,var(--isl-well) 45%,var(--isl-bg));animation:wbP3In .16s ease both}
.wb-p3-card{background:var(--isl-bg);border:1px solid var(--isl-edge);border-radius:14px;padding:11px 12px;display:flex;flex-direction:column;gap:9px;box-shadow:0 4px 14px rgba(18,22,34,.045)}
.wb-p3-hd{display:flex;align-items:flex-start;justify-content:space-between;gap:8px;padding-bottom:8px;border-bottom:1px solid var(--isl-line)}
.wb-p3-htxt{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1}
.wb-p3-htxt strong{font-size:13px;font-weight:660;color:var(--isl-ink);line-height:1.25;overflow-wrap:anywhere}
.wb-p3-htxt small{font-size:10.6px;color:var(--isl-muted)}
.wb-p3-props{display:flex;flex-direction:column;gap:8px}
.wb-p3-prop{display:flex;align-items:flex-start;gap:9px;min-width:0}
.wb-p3-pico{width:16px;height:16px;margin-top:2px;color:var(--isl-muted);flex:none;display:grid;place-items:center}
.wb-p3-pico svg{width:14.5px;height:14.5px;stroke-width:1.65}
.wb-p3-pbody{display:flex;flex-direction:column;gap:3px;min-width:0;flex:1}
.wb-p3-plbl{font-size:10.4px;color:var(--isl-muted);line-height:1.2}
.wb-p3-pval{display:flex;align-items:center;flex-wrap:wrap;gap:5px;font-size:11.6px;font-weight:540;color:var(--isl-ink);min-width:0}
.wb-p3-char{display:inline-flex;align-items:center;gap:6px;min-width:0}
.wb-p3-char-av{width:20px;height:20px;border-radius:50%;overflow:hidden;background:var(--isl-well);border:1px solid var(--isl-line);display:grid;place-items:center;font-size:9.5px;font-weight:600;color:var(--isl-sub);flex:none}
.wb-p3-char-av img{width:100%;height:100%;object-fit:cover;display:block}
#island .wb-p3-chip{height:23px;min-height:23px;padding:0 9px;border-radius:999px;background:var(--isl-well);border:1px solid var(--isl-line);color:var(--isl-ink);font-size:10.8px;font-weight:540;display:inline-flex;align-items:center;gap:4px;box-shadow:none}
#island .wb-p3-chip.on{background:color-mix(in srgb,#2563eb 11%,var(--isl-bg));border-color:color-mix(in srgb,#2563eb 28%,transparent);color:#2563eb;font-weight:620}
:host(:not([light])) #island .wb-p3-chip.on{color:#93c5fd}
.wb-p3-links{display:flex;align-items:center;flex-wrap:wrap;gap:4px 10px}
#island .wb-p3-link{height:23px;min-height:23px;padding:0 4px;border:none;background:transparent;color:var(--isl-ink);font-size:11.2px;font-weight:540;display:inline-flex;align-items:center;gap:4px;border-radius:6px;box-shadow:none}
#island .wb-p3-link:hover{background:var(--isl-well)}
#island .wb-p3-link svg{width:12.5px;height:12.5px;color:var(--isl-sub);stroke-width:1.7}
#island .wb-p3-link.danger{color:var(--isl-danger)}
#island .wb-p3-link.danger svg{color:var(--isl-danger)}
#island .wb-p3-cta{width:100%!important;height:33px;min-height:33px;padding:0 12px;border-radius:9px;background:var(--isl-bg);border:1px solid var(--isl-edge);color:var(--isl-ink);font-size:11.8px;font-weight:620;display:flex;align-items:center;justify-content:center;gap:6px;box-shadow:0 1px 2px rgba(0,0,0,.03)}
#island .wb-p3-cta:hover{background:var(--isl-well)}
#island .wb-p3-cta svg{width:13.5px;height:13.5px;stroke-width:1.85}
/* 条目页 (Tab 3): 图4 Underline Category Filter Strip + Vector Badge */
.wbe-cats{display:flex;align-items:center;gap:2px;padding:0 9px;border-bottom:1px solid var(--isl-line);overflow-x:auto;scrollbar-width:none;background:var(--isl-bg);flex:none}
.wbe-cats::-webkit-scrollbar{display:none}
#island .wbe-cat{position:relative;height:31px;min-height:31px;padding:0 9px;border:none;border-radius:0;background:transparent;color:var(--isl-sub);font-size:11.3px;font-weight:530;display:inline-flex;align-items:center;gap:4px;flex:none;white-space:nowrap;box-shadow:none}
#island .wbe-cat small{font-size:10px;color:var(--isl-muted);font-variant-numeric:tabular-nums}
#island .wbe-cat.on{color:var(--isl-ink);font-weight:650}
#island .wbe-cat.on::after{content:'';position:absolute;left:7px;right:7px;bottom:0;height:2px;border-radius:2px 2px 0 0;background:#2563eb}
:host(:not([light])) #island .wbe-cat.on::after{background:#60a5fa}
#island .wb-mac-mode.vec{color:#7c3aed;background:color-mix(in srgb,#8b5cf6 12%,var(--isl-bg));border-color:color-mix(in srgb,#8b5cf6 26%,transparent)}
:host(:not([light])) #island .wb-mac-mode.vec{color:#c4b5fd}
.gp-folder summary{font-size:12px;color:var(--isl-sub);border-bottom:1px solid var(--isl-edge)}
.gp-folder[open] summary svg{transform:none}
.gp-folder:not([open]) summary svg{transform:rotate(-90deg)}
.gp-folder .gp-row button.danger{font-weight:500;font-size:12px;min-height:30px;border:0}


/* Compact action menus and typing viewport */
#island .gp-total{flex:1;color:var(--isl-sub);font-size:11px;font-variant-numeric:tabular-nums;white-space:nowrap}
#island .gp-row.in-group{padding-left:8px}
#island .gp-heading .gp-tag{display:inline-flex;justify-content:flex-start;min-height:25px;width:auto;min-width:0;flex:0 1 auto;font-size:11.6px;line-height:1.35;font-weight:560;background:#def7eb;color:#10734b;border-radius:7px;padding:2.5px 8px;gap:5px}
#island .gp-heading .gp-tag.off{background:var(--isl-well);color:var(--isl-sub)}
#island .gp-heading .gp-tag svg{width:12.5px;height:12.5px;transform:none;fill:none;stroke:currentColor;stroke-width:1.8}
#island .gp-heading{padding-left:2px;gap:6px}
#island .gp-count{flex:none;padding:1.5px 6px;border-radius:6px;background:var(--isl-well);color:var(--isl-sub);font-size:10.4px;font-weight:480;line-height:1.35}
#island .gp-heading .gp-tag b{font-size:11.6px;font-weight:560}
#island .island-pop{z-index:20;position:absolute;width:min(182px,70%);padding:5px;border:1px solid var(--isl-edge);border-radius:16px;box-shadow:0 9px 28px #10102020,0 1px 4px #10102012;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;background:var(--isl-bg);color:var(--isl-ink);pointer-events:auto}
#island .island-pop :is(button,label){display:flex;align-items:center;justify-content:flex-start;gap:10px;width:100%;border:none;border-radius:10px;background:none;color:inherit;font-size:13px;font-weight:500;min-height:37px;padding:5px 10px}
#island .island-pop button.chosen{background:var(--isl-well)}
@media(hover:hover) and (pointer:fine){
  #island .island-pop button:hover{background:var(--isl-well)}
}
#island .island-pop button.danger{color:#e14e52;border-top:1px solid var(--isl-edge);border-radius:0;margin-top:4px}
#island .island-pop svg{color:inherit;flex:none}
#island .island-pop label select{font-size:13px;flex:1;margin:0;padding:3px 4px;min-width:0;background:var(--isl-well);border-radius:8px}
/* Glitch-free mobile keyboard mode (Fixes 图9 clipped inputs & black block flash!) */
#isl-kb-done{display:none;height:24px;padding:0 9px;border-radius:999px;background:var(--isl-bg);color:var(--isl-ink);font-size:11.5px;font-weight:600;box-shadow:0 1px 2px rgba(0,0,0,.05)}
#island[data-kb]{
  top:6px!important;
  height:min(var(--isl-kb-vh,calc(100dvh - 12px)),520px)!important;
  max-height:var(--isl-kb-vh,calc(100dvh - 12px))!important;
  transition:none!important;
}
#island[data-kb] #surface{height:100%}
#island[data-kb] #isl-ear,
#island[data-kb] .isl-dock-dots,
#island[data-kb] #isl-dock{
  display:none!important;
}
#island[data-kb] #isl-card{
  flex:1 1 auto;
  min-height:0;
  max-height:100%!important;
  transition:none!important;
}
#island[data-kb] #isl-kb-done{display:inline-flex;align-items:center;justify-content:center}
#island[data-kb] :is(#isl-edit-btn,#isl-fold-btn){display:none}
#island[data-kb] #isl-stage{
  flex:1 1 auto;
  min-height:0;
  max-height:none!important;
  padding:7px 9px 7px!important;
  margin:0 6px 6px!important;
  border-radius:12px;
  overflow-y:auto!important;
  -webkit-overflow-scrolling:touch;
}
#island[data-kb] :is(.gp,.gp-list,.gp-editor,.gp-form,.ed-shell,.ed-scroll,.identity-page,.profile-form,.profile-scroll,.wb-shell,.wb-sheet,.wb-mac-list,.api-page,.api-scroll,.p-card,.p-finder,.p-finder-body,.rec-page,.rec-scroll){
  flex:1 1 auto;
  min-height:0;
  max-height:none!important;
}
#island[data-kb="input"] :is(.gp-form,.ed-scroll,.profile-scroll){
  overflow-y:auto!important;
  padding-bottom:8px;
}
#island[data-kb="note"] .ed-scroll>:not(.ed-body-card),
#island[data-kb="note"] :is(.gp-editor details,.gp-form>label:not(:has(textarea))){display:none!important}
#island[data-kb="note"] :is(.ed-textarea,.gp-editor textarea,.identity-page textarea,.char-bio-input,.greet-card textarea){
  flex:1 1 auto;
  height:clamp(120px,calc(var(--isl-kb-vh,100dvh) - 134px),300px)!important;
  min-height:110px!important;
  margin:0!important;
  padding:8px 10px!important;
  font-size:13px!important;
  line-height:1.58!important;
}
#island[data-kb] :is(.gp footer,.identity-page footer,.ed-foot){padding-top:4px!important;gap:4px!important;min-height:26px}
#island[data-kb] :is(.gp footer,.identity-page footer) button{height:25px!important;min-height:25px!important;padding:0 9px!important;font-size:11px!important}
#island .gp-editor .gp-form{scroll-padding-block:10px}
#island .gp-editor :focus{outline-offset:-2px}
#island .preset-controls{overflow:hidden;gap:9px}
.setting-scroll,.profile-scroll{display:flex;flex-flow:column nowrap;min-height:0;min-width:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;scrollbar-width:thin;gap:10px}
/* 185015.png: Horizontal Metrics Summary Strip */
.pc-metrics{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;background:var(--isl-well);border-radius:13px;padding:9px 11px;flex:none}
.pc-metric{display:flex;flex-direction:column;gap:2px;min-width:0}
.pc-metric small{font-size:10.5px;font-weight:450;color:var(--isl-sub);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pc-metric b{font-size:13px;font-weight:650;color:var(--isl-ink);font-variant-numeric:tabular-nums;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
/* 185015.png: Quick Actions Row */
.pc-quick{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:0 2px;flex:none}
.pc-quick span{font-size:11.5px;color:var(--isl-sub);white-space:nowrap}
.pc-quick-btns{display:flex;align-items:center;gap:5px;flex-wrap:wrap;justify-content:flex-end}
#island .pc-quick-btns button{min-height:26px;padding:0 10px;border-radius:999px;background:var(--isl-bg);border:1px solid var(--isl-edge);font-size:11.5px;font-weight:550;color:var(--isl-ink)}
#island .pc-quick-btns button:hover,#island .pc-quick-btns button.active{background:var(--isl-ink);color:var(--isl-bg);border-color:var(--isl-ink)}
/* 184727.png + 185035.png: Clean White Bordered Collapsible Cards */
.pc-card{background:var(--isl-bg);border:1px solid var(--isl-edge);border-radius:14px;padding:2px 12px 4px;flex:none}
.pc-card-head{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:38px;font-size:13px;font-weight:620;color:var(--isl-ink);cursor:pointer;list-style:none}
.pc-card-head::-webkit-details-marker{display:none}
.pc-card-head .pc-head-r{display:inline-flex;align-items:center;gap:6px;margin-left:auto}
.pc-card-head svg{width:14px;height:14px;color:var(--isl-sub);transition:transform .16s ease}
.pc-card[open]>.pc-card-head svg{transform:rotate(180deg)}
.pc-badge{display:inline-flex;align-items:center;gap:4px;font-size:10.8px;font-weight:560;padding:2px 7px;border-radius:6px;background:var(--isl-well);color:var(--isl-sub)}
.pc-badge.mint{background:var(--isl-mint-bg);color:var(--isl-mint-fg)}
.pc-badge.mint::before{content:"";width:5px;height:5px;border-radius:50%;background:currentColor}
.pc-card-body{border-top:1px solid var(--isl-line)}
#island .preset-controls .setting-line,.profile-line{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:40px;font-size:12.8px;font-weight:480;color:var(--isl-sub)}
.setting-line+.setting-line,.setting-steps+.setting-line,.profile-line+.profile-line{border-top:1px solid var(--isl-line)}
#island .preset-controls .setting-line>span{color:var(--isl-ink);font-weight:480}
#island .preset-controls .setting-line input:not([type=checkbox]){margin:0;background:var(--isl-well);border:1px solid transparent;width:96px;font-size:12.8px;font-weight:600;line-height:1.25;text-align:right;font-variant-numeric:tabular-nums;padding:5px 9px;color:var(--isl-ink);border-radius:8px}
#island .preset-controls .setting-line input:not([type=checkbox]):focus{background:var(--isl-bg);border-color:var(--isl-edge)}
/* 184727.png: Borderless right-aligned inline dropdown */
#island .preset-controls .setting-line select{margin:0;width:auto;max-width:56%;font-size:12.8px;font-weight:600;color:var(--isl-ink);background:transparent;border:none;padding:4px 4px 4px 8px;text-align:right;cursor:pointer;border-radius:7px}
#island .preset-controls .setting-line select:hover{background:var(--isl-well)}
#island :is(.setting-line,.profile-line) input[type=checkbox]{appearance:none;-webkit-appearance:none;width:36px;height:20px;border-radius:20px;margin:0;padding:2px;background:rgba(128,128,128,.28);border:0;cursor:pointer;transition:background-color .16s}
#island :is(.setting-line,.profile-line) input[type=checkbox]:after{content:'';display:block;background:white;border-radius:100%;width:16px;height:16px;box-shadow:0 1px 3px #0002;transition:transform .16s cubic-bezier(.22,1,.36,1)}
#island :is(.setting-line,.profile-line) input[type=checkbox]:checked{background:var(--isl-ink)}
#island :is(.setting-line,.profile-line) input[type=checkbox]:checked:after{transform:translateX(16px);background:var(--isl-btn-fg)}
#island .preset-controls input::-webkit-inner-spin-button{appearance:none}
.setting-steps{display:grid;grid-auto-columns:minmax(0,1fr);grid-auto-flow:column;gap:4px;padding:0 0 9px}
#island .setting-steps button{font-size:11px;font-weight:550;min-height:25px;padding:0 2px;background:var(--isl-well);border:1px solid transparent;border-radius:7px;color:var(--isl-sub);min-width:0}
#island .setting-steps button.active{background:var(--isl-ink);color:var(--isl-bg);font-weight:620}
#island .preset-controls :disabled{opacity:.4}
#island .preset-controls footer{justify-content:space-between;padding-top:8px;border-top:1px solid var(--isl-line)}
#island .preset-controls footer .pc-foot-hint{font-size:11px;color:var(--isl-sub)}
#island .preset-controls footer button.primary{min-height:33px;padding:0 16px;border-radius:999px;font-size:12.5px}

/* API Page Redesign (图1 + 图2: Compact 2-Column Property Sheet + Native System Pickers) */
.api-page{display:flex;flex-direction:column;gap:8px;min-height:0;min-width:0}
.api-scroll{display:flex;flex-direction:column;gap:0;max-height:min(54dvh,420px);overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;scrollbar-width:thin;padding:0 1px 2px}
.api-scroll::-webkit-scrollbar{width:3px}
.api-scroll::-webkit-scrollbar-thumb{background:var(--isl-line);border-radius:99px}
.api-kv-row{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:33px;padding:3px 1px}
.api-kv-lbl{display:inline-flex;align-items:center;gap:6px;flex:0 0 86px;min-width:0;font-size:11.8px;font-weight:450;color:var(--isl-sub);white-space:nowrap}
.api-kv-lbl svg{width:13.5px;height:13.5px;color:var(--isl-muted);stroke-width:1.6;flex:none}
.api-kv-val{display:flex;align-items:center;justify-content:flex-end;gap:5px;flex:1;min-width:0}
/* Custom flyout pill trigger & option list (图7 API连接页自研下拉列表) */
.api-pill-sel{display:inline-flex;align-items:center;justify-content:space-between;gap:5px;height:26px;max-width:170px;min-width:64px;flex:0 1 auto;padding:0 8px 0 10px;border-radius:999px;background:var(--isl-in);border:1px solid var(--isl-edge);color:var(--isl-ink);font:500 11.6px/1 inherit;cursor:pointer;text-align:left;transition:border-color .14s,background-color .14s}
.api-pill-sel:active{background-color:var(--isl-well)}
.api-pill-sel-txt{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.api-pill-sel-chev{flex:none;width:11px;height:11px;color:var(--isl-sub)}
.api-pop-list{display:flex;flex-direction:column;gap:2px}
.api-pop-opt{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;min-height:30px;padding:5px 8px;border:none;border-radius:7px;background:transparent;color:var(--isl-ink);font:460 12px/1.3 inherit;text-align:left;cursor:pointer}
.api-pop-opt:active,.api-pop-opt.on{background:var(--isl-well)}
.api-pop-opt.on{font-weight:580}
.api-pop-opt span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.api-pop-opt svg{width:13px;height:13px;color:var(--isl-ink);flex:none}
.api-pop-q{width:100%;height:28px;margin-bottom:5px;padding:0 9px;border-radius:7px;border:1px solid var(--isl-line);background:var(--isl-well);color:var(--isl-ink);font-size:11.6px;box-sizing:border-box}
.api-pill-inp{height:26px;min-width:0;flex:1;padding:0 10px;border-radius:999px;background:var(--isl-in);border:1px solid var(--isl-edge);color:var(--isl-ink);font:450 11.8px/1 inherit;outline:none}
.api-pill-inp:focus{border-color:var(--isl-muted)}
.api-mini-btn{height:26px;padding:0 9px;border-radius:999px;background:var(--isl-btn-soft);border:1px solid var(--isl-edge);color:var(--isl-ink);font-size:11.2px;font-weight:520;display:inline-flex;align-items:center;justify-content:center;gap:3px;white-space:nowrap;flex:none;transition:background-color .14s,transform .12s}
.api-mini-btn:hover{background:var(--isl-well)}
.api-mini-btn:active{transform:scale(.96)}
.api-mini-btn.icon{width:26px;padding:0}
.api-mini-btn.icon svg{width:12.5px;height:12.5px;stroke-width:1.7}
.api-mini-btn.pri{background:var(--isl-btn);color:var(--isl-btn-fg);border-color:transparent}
/* 图1 style compact On/Off pill toggle */
.api-state-pill{height:25px;padding:0 4px 0 9px;border-radius:999px;display:inline-flex;align-items:center;gap:6px;font-size:11.2px;font-weight:560;border:1px solid var(--isl-edge);background:var(--isl-well);color:var(--isl-sub);transition:background-color .15s,color .15s,border-color .15s}
.api-state-pill i{width:14px;height:14px;border-radius:50%;background:var(--isl-muted);opacity:.45;display:block;transition:background-color .15s,opacity .15s}
.api-state-pill[aria-checked="true"]{background:var(--isl-mint-bg);border-color:color-mix(in srgb,var(--isl-ok) 32%,transparent);color:var(--isl-mint-fg)}
.api-state-pill[aria-checked="true"] i{background:var(--isl-ok);opacity:1}
.api-help{font-size:10.5px;color:var(--isl-muted);line-height:1.35;padding:0 2px 5px;word-break:break-all;text-align:right}
.api-subbox{display:flex;flex-direction:column;gap:6px;padding:8px 9px;margin:2px 0 6px;border-radius:10px;background:var(--isl-well);border:1px solid var(--isl-line)}
.api-row-pair{display:flex;align-items:center;gap:5px;min-width:0}
.api-row-pair>.isl-input{flex:1;min-width:0;height:28px;font-size:11.8px;border-radius:8px}
.api-footer{display:flex;align-items:center;justify-content:space-between;gap:6px;padding-top:7px;border-top:1px solid var(--isl-line)}
.api-foot-status{font-size:11px;color:var(--isl-sub);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0;flex:1}
.api-foot-status.ok{color:var(--isl-mint-fg)}
.api-foot-acts{display:flex;align-items:center;gap:5px;flex:none}
.api-footer button{height:28px;padding:0 12px;border-radius:999px;font-size:11.8px;font-weight:560;display:inline-flex;align-items:center;justify-content:center;gap:4px;white-space:nowrap;transition:opacity .14s,transform .12s}
.api-footer button:active{transform:scale(.96)}
.api-footer .api-btn-sec{background:var(--isl-btn-soft);border:1px solid var(--isl-edge);color:var(--isl-ink);box-shadow:0 1px 2px rgba(0,0,0,.03)}
.api-footer .api-btn-sec:hover{background:var(--isl-well)}
.api-footer .api-btn-pri{background:var(--isl-btn);color:var(--isl-btn-fg);border:none}
/* Compact Profile Library Cards */
.api-lib-bar{display:flex;align-items:center;gap:6px}
.api-lib-bar .isl-input{height:30px;border-radius:999px;font-size:12px;padding:0 11px}
.api-lib-bar .api-btn-pri{height:30px;padding:0 12px;border-radius:999px;background:var(--isl-btn);color:var(--isl-btn-fg);font-size:11.8px;font-weight:560;white-space:nowrap}
.api-lib-list{display:flex;flex-direction:column;gap:7px;max-height:min(54dvh,420px);overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin;padding:1px 1px 4px}
.api-prof-card{background:var(--isl-bg);border:1px solid var(--isl-edge);border-radius:12px;padding:9px 10px;display:flex;flex-direction:column;gap:6px}
.api-prof-top{display:flex;align-items:center;justify-content:space-between;gap:6px}
.api-prof-meta{min-width:0;display:flex;flex-direction:column;gap:1px}
.api-prof-name{font-size:12.5px;font-weight:600;color:var(--isl-ink);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.api-prof-sub{font-size:10.8px;color:var(--isl-sub);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.api-prof-acts{display:flex;align-items:center;gap:4px;flex:none}
.api-prof-del{width:24px;height:24px;border-radius:6px;color:var(--isl-sub);display:grid;place-items:center}
.api-prof-del:hover{background:var(--isl-danger-bg);color:var(--isl-danger)}
.api-prof-del svg{width:13px;height:13px}
.api-prof-strip{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:4px 6px 4px 9px;border-radius:8px;background:var(--isl-well)}
.api-prof-strip span{font-size:11.2px;color:var(--isl-sub);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0;flex:1}
.api-prof-over{width:24px;height:24px;border-radius:6px;background:var(--isl-bg);border:1px solid var(--isl-edge);color:var(--isl-ink);display:grid;place-items:center;flex:none}
.api-prof-over:hover{background:var(--isl-well-hv)}
.api-prof-over svg{width:12.5px;height:12.5px}
.api-prof-cta{width:100%;height:28px;border-radius:999px;font-size:11.8px;font-weight:560;display:flex;align-items:center;justify-content:center;background:var(--isl-btn);color:var(--isl-btn-fg);transition:opacity .14s,transform .12s}
.api-prof-cta:active{transform:scale(.98)}
.api-prof-cta.cur{background:var(--isl-well);color:var(--isl-sub);border:1px solid var(--isl-line)}
.api-profile-editor .isl-input{width:100%;min-width:0}
.api-profile-editor .api-footer{padding-top:4px;border:0}
/* Compact 2-Layer Appearance Shell (Matches 图2/图5 Worldbook Pill Nav, Zero Black!) */
#isl-stage>#profile{flex:1 1 auto;min-height:0;min-width:0;padding:0 1px 6px;overflow-y:auto;color:var(--isl-ink);font-size:12.5px}
#isl-stage>#profile .group{background:var(--isl-bg);border:1px solid var(--isl-edge);border-radius:11px;padding:9px 10px;margin-bottom:8px;gap:8px}
#isl-stage>#profile .stats{border-radius:10px}
#isl-stage>#profile .stats b{font-size:14.5px}
#isl-stage>#profile .tools-row>button{height:31px;font-size:12px;border-radius:9px}
#isl-stage>#profile .identity{padding:2px 0;font-size:13px}
#isl-stage>#profile #days span{height:24px;width:24px;font-size:11.2px}
#isl-stage>#profile #month{font-size:12.8px}
#isl-stage>#profile .sq{width:28px;height:28px}
/* Unified Bento + Timeline Records Page (图1 Widgets + 图2 Timeline Session Cards, No Top Tabs!) */
#island[data-open=records] #isl-head{display:none!important}
#island[data-open=records] #isl-stage{margin:0 7px;padding:6px 0 0!important;background:transparent!important;box-shadow:none!important;border-radius:0!important;overflow:hidden}
.rec-page{display:flex;flex-direction:column;gap:7px;min-height:0;min-width:0;height:100%}
.rec-top{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:2px 3px 0;flex:none}
.rec-top-l{display:inline-flex;align-items:center;gap:7px;min-width:0}
.rec-top-ttl{font-size:17px;font-weight:700;letter-spacing:-.02em;color:var(--isl-ink);line-height:1.15}
.rec-top-chip{display:inline-flex;align-items:center;gap:4px;height:24px;padding:0 9px;border-radius:999px;background:var(--isl-bg);border:1px solid var(--isl-edge);font-size:11px;font-weight:520;color:var(--isl-sub);max-width:130px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rec-top-r{display:inline-flex;align-items:center;gap:6px;flex:none}
.rec-new-orb{width:29px;height:29px;border-radius:50%;background:var(--isl-ink);color:var(--isl-bg);display:grid;place-items:center;transition:transform .14s ease}
.rec-new-orb:active{transform:scale(.9)}
.rec-new-orb svg{width:14px;height:14px;stroke-width:2}
.rec-scroll{display:flex;flex-direction:column;gap:10px;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;scrollbar-width:thin;min-height:0;padding:1px 1px 6px}
.rec-bento-grid{display:grid;grid-template-columns:1.08fr .92fr;gap:7px;flex:none}
.rec-wcard{background:var(--isl-bg);border:1px solid var(--isl-edge);border-radius:16px;padding:10px 11px;display:flex;flex-direction:column;justify-content:space-between;gap:7px;min-width:0;box-shadow:0 2px 8px rgba(0,0,0,.03)}
.rec-wcard-hd{display:flex;align-items:center;justify-content:space-between;gap:4px;font-size:11px;font-weight:600;color:var(--isl-sub)}
.rec-wcard-hd small{font-size:10.4px;font-weight:500;color:var(--isl-muted);font-variant-numeric:tabular-nums}
.rec-mo-nav{display:inline-flex;align-items:center;gap:2px}
.rec-mo-btn{width:18px;height:18px;border-radius:999px;background:var(--isl-well);color:var(--isl-ink);display:grid;place-items:center;font-size:12px;line-height:1;padding:0;transition:opacity .12s,transform .12s}
.rec-mo-btn:active{transform:scale(.88)}
.rec-mo-btn:disabled{opacity:.3;pointer-events:none}
.rec-cal-dots{display:grid;grid-template-columns:repeat(7,1fr);gap:3.5px}
.rec-cal-dots i{display:block;aspect-ratio:1/1;border-radius:3.5px;background:var(--isl-well)}
.rec-cal-dots i.past{background:color-mix(in srgb,var(--isl-ink) 78%,var(--isl-bg))}
.rec-cal-dots i.act{background:var(--isl-ink)}
.rec-cal-dots i.today{background:#4a90f7}
.rec-big-num{font-size:26px;font-weight:720;line-height:1.05;letter-spacing:-.03em;color:var(--isl-ink);font-variant-numeric:tabular-nums}
.rec-big-sub{font-size:10.8px;color:var(--isl-sub);line-height:1.35}
.rec-bento-4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;flex:none}
.rec-mini-tile{background:var(--isl-bg);border:1px solid var(--isl-edge);border-radius:13px;padding:7px 4px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-width:0;text-align:center}
.rec-mini-tile svg{width:13px;height:13px;color:var(--isl-sub);stroke-width:1.65}
.rec-mini-tile b{font-size:11.6px;font-weight:640;color:var(--isl-ink);font-variant-numeric:tabular-nums;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
.rec-mini-tile small{font-size:9.6px;color:var(--isl-muted)}
.rec-sec-bar{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:2px 2px 0;flex:none}
.rec-sec-ttl{font-size:12px;font-weight:640;color:var(--isl-sub);white-space:nowrap}
.rec-sec-q{flex:1;max-width:170px;height:26px;padding:0 10px;border-radius:999px;border:1px solid var(--isl-edge);background:var(--isl-bg);color:var(--isl-ink);font-size:11.4px;box-sizing:border-box}
.rec-tl-list{display:flex;flex-direction:column;gap:8px}
.rec-tl-row{display:grid;grid-template-columns:42px minmax(0,1fr);gap:8px;align-items:start}
.rec-tl-time{display:flex;flex-direction:column;align-items:flex-start;padding-top:8px;font-size:11px;font-weight:600;color:var(--isl-ink);line-height:1.25;font-variant-numeric:tabular-nums}
.rec-tl-time small{font-size:9.5px;font-weight:480;color:var(--isl-muted);margin-top:1px}
.rec-tl-card{width:100%;background:var(--isl-bg);border:1px solid var(--isl-edge);border-radius:15px;padding:9px 11px;display:flex;flex-direction:column;gap:7px;text-align:left;cursor:pointer;box-sizing:border-box;box-shadow:0 2px 8px rgba(0,0,0,.03);transition:transform .14s ease,background-color .14s ease}
.rec-tl-card:active{transform:scale(.985);background:var(--isl-well)}
.rec-tl-top{display:flex;align-items:center;gap:9px;min-width:0}
.rec-tl-av{width:30px;height:30px;border-radius:50%;overflow:hidden;background:var(--isl-well);display:grid;place-items:center;font-size:12px;font-weight:600;color:var(--isl-sub);flex:none}
.rec-tl-av img{width:100%;height:100%;object-fit:cover;object-position:center 20%;display:block}
.rec-tl-info{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.rec-tl-name{font-size:12.8px;font-weight:620;color:var(--isl-ink);line-height:1.25;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rec-tl-sub{font-size:11px;color:var(--isl-sub);line-height:1.3;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rec-tl-foot{display:flex;align-items:center;justify-content:space-between;gap:6px}
.rec-tl-tag{display:inline-flex;align-items:center;gap:4px;height:20px;padding:0 8px;border-radius:999px;font-size:10.2px;font-weight:560;background:var(--isl-well);color:var(--isl-sub)}
.rec-tl-tag.cur{background:var(--isl-ink);color:var(--isl-bg)}
.rec-tl-tag.pin{background:#c97352;color:#ffffff}
.rec-tl-tag i{width:5px;height:5px;border-radius:50%;background:#34c759;display:inline-block}
.rec-tl-meta{display:inline-flex;align-items:center;gap:3px;font-size:10.4px;color:var(--isl-muted);font-variant-numeric:tabular-nums}
.rec-tl-meta svg{width:11.5px;height:11.5px;stroke-width:1.6}
.rec-tl-slot{width:100%;height:38px;border-radius:14px;border:1.3px dashed var(--isl-edge);background:transparent;color:var(--isl-sub);font-size:11.8px;font-weight:500;display:flex;align-items:center;justify-content:center;gap:5px;cursor:pointer}
.rec-tl-slot:active{background:var(--isl-well)}
.rec-tl-wrap{display:flex;flex-direction:column;gap:6px;min-width:0;width:100%}
.rec-tl-card.exp{border-color:color-mix(in srgb,var(--isl-ink) 22%,var(--isl-edge))}
@keyframes recActIn{from{opacity:0;transform:translateY(-4px) scale(.98)}to{opacity:1;transform:none}}
.rec-tl-acts{display:flex;align-items:center;gap:5px;padding:4px 5px;border-radius:13px;background:var(--isl-bg);border:1px solid var(--isl-line);animation:recActIn .16s ease both}
#island .rec-act-btn{height:28px;min-height:28px;padding:0 9px;border-radius:9px;background:var(--isl-well);border:none;color:var(--isl-ink);font-size:11px;font-weight:560;display:inline-flex;align-items:center;justify-content:center;gap:4px;white-space:nowrap;box-shadow:none;flex:none;transition:transform .12s,background-color .14s}
#island .rec-act-btn:active{transform:scale(.94)}
#island .rec-act-btn.pri{flex:1;background:var(--isl-ink);color:var(--isl-bg);font-weight:620}
#island .rec-act-btn.ico{width:28px;padding:0;color:var(--isl-sub)}
#island .rec-act-btn.ico:hover{color:var(--isl-ink)}
#island .rec-act-btn.danger{color:var(--isl-danger);background:var(--isl-danger-bg)}
#island .rec-act-btn svg{width:13px;height:13px;stroke-width:1.75;fill:none;stroke:currentColor;stroke-linecap:round;stroke-linejoin:round}
#island[data-open=style] #isl-head{display:none!important}
#island[data-open=style] #isl-stage{margin:0 6px;padding:4px 0 0!important;background:transparent!important;box-shadow:none!important;border-radius:0!important;overflow:hidden}
#isl-stage>#appearance{flex:1 1 auto;height:min(58dvh,470px);min-width:0;padding:0;color:var(--isl-ink);font-size:12px;display:flex;flex-direction:column;gap:6px;overflow:hidden;background:transparent}
/* 图3 Top Minimal Porcelain Tab Dock */
#isl-stage>#appearance .ap-bar{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:2px 4px 0;background:transparent;border:none;flex:none}
#isl-stage>#appearance .ap-tabs{display:inline-flex!important;align-items:center!important;justify-content:flex-start!important;gap:6px!important;min-width:0;flex:1;padding:3px!important;background:rgba(255,255,255,.55)!important;border:1px solid rgba(255,255,255,.9)!important;border-radius:999px!important;margin:0!important;overflow:hidden;box-shadow:0 2px 10px rgba(18,22,34,.04)!important}
:host(:not([light])) #isl-stage>#appearance .ap-tabs{background:rgba(255,255,255,.05)!important;border-color:rgba(255,255,255,.08)!important;box-shadow:none!important}
#isl-stage>#appearance .ap-tabs .tab{flex:1 1 0!important;width:auto!important;height:30px!important;min-height:30px!important;border-radius:999px!important;font-size:11.8px!important;font-weight:520!important;color:var(--isl-sub)!important;padding:0 10px!important;border:1px solid transparent!important;background:transparent!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:5px!important;white-space:nowrap;box-shadow:none!important;transition:background-color .16s,color .16s,box-shadow .16s}
#isl-stage>#appearance .ap-tabs .tab svg{width:13.5px;height:13.5px;stroke-width:1.7;flex:none;color:var(--isl-muted)}
#isl-stage>#appearance .ap-tabs .tab.active{background:#ffffff!important;border-color:#ffffff!important;color:#141519!important;font-weight:640!important;box-shadow:0 3px 10px rgba(18,22,34,.07)!important}
:host(:not([light])) #isl-stage>#appearance .ap-tabs .tab.active{background:#2a2c33!important;border-color:rgba(255,255,255,.1)!important;color:#f5f6f8!important;box-shadow:0 3px 10px rgba(0,0,0,.25)!important}
#isl-stage>#appearance .ap-tabs .tab.active svg{color:currentColor}
#isl-stage>#appearance .ap-tabs .tab.active::after{display:none!important}
/* 图3 Borderless Swipeable Pager (Zero Nested Gray Frames, Zero Flex Crushing!) */
#isl-stage>#appearance .ap-pager{flex:1 1 auto;min-height:0;display:flex;flex-direction:row;overflow-x:auto;overflow-y:hidden;scroll-snap-type:x mandatory;scrollbar-width:none;-webkit-overflow-scrolling:touch;background:transparent;border:none;border-radius:0}
#isl-stage>#appearance .ap-pager::-webkit-scrollbar{display:none}
#isl-stage>#appearance .ap-pager>.pane{flex:0 0 100%;width:100%;height:100%;min-height:0;display:flex!important;flex-direction:column;gap:11px;padding:4px 4px 16px;overflow-y:auto;overflow-x:hidden;scroll-snap-align:start;scroll-snap-stop:always;box-sizing:border-box;scrollbar-width:none;animation:none!important}
#isl-stage>#appearance .ap-pager>.pane::-webkit-scrollbar{display:none}
#isl-stage>#appearance .ap-pager>.pane>*{flex:none!important}
#isl-stage>#appearance .ap-dots{display:flex;align-items:center;justify-content:center;gap:5px;padding:1px 0 2px;flex:none}
#isl-stage>#appearance .ap-dots i{width:5px;height:5px;border-radius:999px;background:var(--isl-muted);opacity:.32;transition:width .2s ease,opacity .2s ease,background-color .2s ease}
#isl-stage>#appearance .ap-dots i.on{width:16px;background:var(--isl-ink);opacity:.88}
/* 图3 Soft Sculpted Porcelain Card (Single Unified Surface, Specular Rim, Soft Shadow) */
#isl-stage>#appearance .ap-pcard{background:linear-gradient(180deg,#fcfcfd 0%,#f2f4f8 100%);border:1.5px solid #ffffff;border-radius:24px;padding:13px;display:flex;flex-direction:column;gap:12px;box-shadow:0 8px 22px rgba(18,22,34,.05),0 1px 2px rgba(18,22,34,.03)}
:host(:not([light])) #isl-stage>#appearance .ap-pcard{background:linear-gradient(180deg,#212228 0%,#191a1f 100%);border:1px solid rgba(255,255,255,.08);box-shadow:0 8px 22px rgba(0,0,0,.26)}
#isl-stage>#appearance .ap-sep{height:1px;background:rgba(18,22,34,.05);margin:0 -2px}
:host(:not([light])) #isl-stage>#appearance .ap-sep{background:rgba(255,255,255,.06)}
/* 图3 Crush Contrast Recessed Mist Hero Banner */
#isl-stage>#appearance .ap-hero{border-radius:18px;padding:14px 15px;background:linear-gradient(125deg,#e6e9ef 0%,#dae1ea 100%);display:flex;align-items:flex-end;justify-content:space-between;gap:10px;border:1px solid rgba(255,255,255,.75)}
:host(:not([light])) #isl-stage>#appearance .ap-hero{background:linear-gradient(125deg,#2b2e37 0%,#20222a 100%);border-color:rgba(255,255,255,.07)}
#isl-stage>#appearance .ap-hero-txt{display:flex;flex-direction:column;gap:3px;min-width:0}
#isl-stage>#appearance .ap-hero-txt strong{font-size:15px;font-weight:560;letter-spacing:-.015em;color:#141519;line-height:1.2}
:host(:not([light])) #isl-stage>#appearance .ap-hero-txt strong{color:#f5f6f8}
#isl-stage>#appearance .ap-hero-txt small{font-size:12px;font-weight:430;color:#5a5f6b;line-height:1.25;font-variant-numeric:tabular-nums}
:host(:not([light])) #isl-stage>#appearance .ap-hero-txt small{color:#9ca1ad}
#isl-stage>#appearance .ap-hero-pill{height:31px;padding:0 14px;border-radius:999px;background:rgba(255,255,255,.56);border:1px solid rgba(255,255,255,.94);color:#141519;font-size:11.5px;font-weight:560;display:inline-flex;align-items:center;gap:5px;flex:none;box-shadow:0 3px 10px rgba(18,22,34,.04);transition:transform .14s ease}
#isl-stage>#appearance .ap-hero-pill:active{transform:scale(.94)}
:host(:not([light])) #isl-stage>#appearance .ap-hero-pill{background:rgba(255,255,255,.1);border-color:rgba(255,255,255,.2);color:#f5f6f8}
#isl-stage>#appearance .ap-hero-pill svg{width:13.5px;height:13.5px;stroke-width:1.75}
/* 图3 Borderless Soft-White Oval Pillows (Pants / Glasses / Shirts / Shorts Exact Feel) */
#isl-stage>#appearance .ap-ovals{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px;background:transparent!important;padding:0!important;border-radius:0!important}
#isl-stage>#appearance .ap-ovals.c4{grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}
#isl-stage>#appearance .ap-ovals.c5{grid-template-columns:repeat(5,minmax(0,1fr));gap:6px}
#isl-stage>#appearance .ap-ovals button{height:auto!important;background:transparent!important;border:none!important;padding:0!important;box-shadow:none!important;display:flex;flex-direction:column;align-items:center;gap:6px;color:#6f7480;font-size:10.8px;font-weight:480;line-height:1.15}
:host(:not([light])) #isl-stage>#appearance .ap-ovals button{color:#9498a4}
#isl-stage>#appearance .ap-ovals button .ov-cap{width:100%;height:42px;border-radius:999px;background:linear-gradient(180deg,#ffffff 0%,#f7f8fb 100%);border:1px solid #ffffff;box-shadow:0 4px 12px rgba(18,22,34,.048);display:grid;place-items:center;color:#1c1d22;transition:background .16s ease,color .16s ease,transform .14s ease,box-shadow .16s ease}
:host(:not([light])) #isl-stage>#appearance .ap-ovals button .ov-cap{background:linear-gradient(180deg,#2a2c34 0%,#23252c 100%);border-color:rgba(255,255,255,.08);box-shadow:0 4px 12px rgba(0,0,0,.22);color:#e5e7ed}
#isl-stage>#appearance .ap-ovals button:active .ov-cap{transform:scale(.94)}
#isl-stage>#appearance .ap-ovals button .ov-cap svg{width:17.5px;height:17.5px;stroke-width:1.55;fill:none;stroke:currentColor;stroke-linecap:round;stroke-linejoin:round}
#isl-stage>#appearance .ap-ovals button.active{color:#141519;font-weight:620}
:host(:not([light])) #isl-stage>#appearance .ap-ovals button.active{color:#f5f6f8}
#isl-stage>#appearance .ap-ovals button.active .ov-cap{background:#15161b;border-color:#15161b;color:#ffffff;box-shadow:0 6px 16px rgba(20,22,30,.18)}
:host(:not([light])) #isl-stage>#appearance .ap-ovals button.active .ov-cap{background:#f2f3f7;border-color:#f2f3f7;color:#141519;box-shadow:0 6px 16px rgba(0,0,0,.32)}
/* 图3 Integrated Dock Strip Pill Selector (Home / Explore / [Cart] / Saved / Profile Feel) */
#isl-stage>#appearance .seg:not(.ap-ovals){min-width:0;max-width:100%;padding:3px;border-radius:999px;gap:4px;background:rgba(18,22,34,.035);border:1px solid rgba(255,255,255,.6)}
:host(:not([light])) #isl-stage>#appearance .seg:not(.ap-ovals){background:rgba(255,255,255,.045);border-color:rgba(255,255,255,.05)}
#isl-stage>#appearance .seg:not(.ap-ovals) button{height:32px;border-radius:999px;font-size:11.5px;font-weight:500;padding:0 10px;color:var(--isl-sub);background:transparent;border:1px solid transparent;transition:all .15s ease}
#isl-stage>#appearance .seg:not(.ap-ovals) button.active{background:#ffffff;border-color:#ffffff;color:#141519;font-weight:640;box-shadow:0 4px 12px rgba(18,22,34,.07)}
:host(:not([light])) #isl-stage>#appearance .seg:not(.ap-ovals) button.active{background:#2d2f37;border-color:rgba(255,255,255,.12);color:#f5f6f8;box-shadow:0 4px 12px rgba(0,0,0,.28)}
/* 图3 Sculptural Figures ($15K+ Earned / 768 kcal Calories Feel) */
#isl-stage>#appearance .ap-stats-row{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;padding:2px 2px}
#isl-stage>#appearance .ap-stat-cell{display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding:8px 10px;border-radius:16px;background:rgba(255,255,255,.65);border:1px solid rgba(255,255,255,.9)}
:host(:not([light])) #isl-stage>#appearance .ap-stat-cell{background:rgba(255,255,255,.04);border-color:rgba(255,255,255,.06)}
#isl-stage>#appearance .ap-stat-cell b{font-size:17.5px;font-weight:660;letter-spacing:-.025em;color:var(--isl-ink);font-variant-numeric:tabular-nums;line-height:1.1}
#isl-stage>#appearance .ap-stat-cell small{font-size:10.4px;color:var(--isl-muted)}
#isl-stage>#appearance .ap-kicker{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:0 2px}
#isl-stage>#appearance .lbl{font-size:11.6px;font-weight:580;color:var(--isl-ink);letter-spacing:-.01em}
#isl-stage>#appearance .ap-hint{font-size:10.8px;font-weight:480;color:var(--isl-muted);font-variant-numeric:tabular-nums}
#isl-stage>#appearance .sub{font-size:10.6px;color:var(--isl-muted);line-height:1.42}
#isl-stage>#appearance .ap-pair{display:grid;grid-template-columns:1fr 1fr;gap:10px}
#isl-stage>#appearance .ap-pair>div{display:flex;flex-direction:column;gap:6px;min-width:0}
/* Soft Porcelain Sliders & Tactile Circle Steppers (No Harsh Black Browser Dots!) */
#isl-stage>#appearance .ap-ctrl-line{display:flex;align-items:center;gap:8px}
#isl-stage>#appearance .row{gap:6px}
#isl-stage>#appearance .row>*{max-width:100%}
#isl-stage>#appearance .step-btn{width:28px;height:28px;border-radius:50%;font-size:14px;background:#ffffff;border:1px solid #ffffff;box-shadow:0 2px 8px rgba(18,22,34,.06);color:var(--isl-ink);flex:none}
:host(:not([light])) #isl-stage>#appearance .step-btn{background:#2a2c34;border-color:rgba(255,255,255,.1);box-shadow:0 2px 8px rgba(0,0,0,.22)}
#isl-stage>#appearance .val{min-width:42px;font-size:11.6px;font-weight:620;color:var(--isl-ink);text-align:center;font-variant-numeric:tabular-nums}
#isl-stage>#appearance .chip{height:28px;padding:0 12px;border-radius:999px;font-size:11px;font-weight:520;background:#ffffff;border:1px solid #ffffff;box-shadow:0 2px 8px rgba(18,22,34,.045);color:var(--isl-sub)}
:host(:not([light])) #isl-stage>#appearance .chip{background:#282a31;border-color:rgba(255,255,255,.08);box-shadow:none}
#isl-stage>#appearance .chip.active{background:var(--isl-ink);color:var(--isl-bg);border-color:var(--isl-ink);font-weight:620}
#isl-stage>#appearance input[type="range"]{height:22px;width:100%;accent-color:var(--isl-ink);background:transparent}
#isl-stage>#appearance input[type="range"]::-webkit-slider-runnable-track{height:6px;border-radius:999px;background:rgba(18,22,34,.075)}
:host(:not([light])) #isl-stage>#appearance input[type="range"]::-webkit-slider-runnable-track{background:rgba(255,255,255,.1)}
#isl-stage>#appearance input[type="range"]::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;width:18px;height:18px;border-radius:50%;background:#ffffff;border:2px solid var(--isl-ink);box-shadow:0 2px 7px rgba(0,0,0,.16);margin-top:-6px}
:host(:not([light])) #isl-stage>#appearance input[type="range"]::-webkit-slider-thumb{background:#262830;border-color:#f2f3f7}
/* Circular Color Swatches */
#isl-stage>#appearance .swatches{flex-wrap:wrap;gap:8px;align-items:center}
#isl-stage>#appearance .sw{width:25px;height:25px;border-radius:50%;border:1.5px solid #ffffff;box-shadow:0 2px 6px rgba(0,0,0,.1);transition:transform .12s}
#isl-stage>#appearance .sw.active{box-shadow:0 0 0 2px var(--isl-bg),0 0 0 4px var(--isl-ink);transform:scale(1.05)}
#isl-stage>#appearance .color-pick{width:25px;height:25px;border-radius:50%;font-size:12px;border:1px dashed var(--isl-muted);background:rgba(255,255,255,.5)}
/* Settings Tab Icon-Badge Rows & Porcelain Action Pills */
#isl-stage>#appearance .ap-set-row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:4px 0}
#isl-stage>#appearance .ap-set-row+.ap-set-row{padding-top:10px;border-top:1px solid rgba(18,22,34,.045)}
:host(:not([light])) #isl-stage>#appearance .ap-set-row+.ap-set-row{border-top-color:rgba(255,255,255,.06)}
#isl-stage>#appearance .ap-set-l{display:flex;align-items:center;gap:10px;min-width:0;flex:1}
#isl-stage>#appearance .ap-set-ico{width:34px;height:34px;border-radius:50%;background:#ffffff;border:1px solid #ffffff;box-shadow:0 3px 10px rgba(18,22,34,.05);display:grid;place-items:center;flex:none;color:var(--isl-ink)}
:host(:not([light])) #isl-stage>#appearance .ap-set-ico{background:#282a32;border-color:rgba(255,255,255,.08);box-shadow:none}
#isl-stage>#appearance .ap-set-ico svg{width:16px;height:16px;stroke-width:1.65;fill:none;stroke:currentColor;stroke-linecap:round;stroke-linejoin:round}
#isl-stage>#appearance .ap-set-txt{display:flex;flex-direction:column;gap:1.5px;min-width:0}
#isl-stage>#appearance .ap-set-txt b{font-size:12.4px;font-weight:580;color:var(--isl-ink);line-height:1.25}
#isl-stage>#appearance .ap-set-txt small{font-size:10.4px;color:var(--isl-muted);line-height:1.35}
#isl-stage>#appearance .switch{width:40px;height:23px;padding:2px;flex:none}
#isl-stage>#appearance .switch::after{width:19px;height:19px}
#isl-stage>#appearance .switch[aria-checked="true"]::after{transform:translateX(17px)}
#isl-stage>#appearance .footer-actions{margin:0;gap:9px;display:grid;grid-template-columns:1fr 1fr}
#isl-stage>#appearance .icon-btn{height:38px;padding:0 12px;font-size:11.8px;font-weight:580;border-radius:999px;border:1.5px solid #ffffff;background:linear-gradient(180deg,#ffffff 0%,#f4f5f8 100%);box-shadow:0 4px 14px rgba(18,22,34,.05);color:var(--isl-ink)}
:host(:not([light])) #isl-stage>#appearance .icon-btn{background:linear-gradient(180deg,#25272f 0%,#1d1f25 100%);border:1px solid rgba(255,255,255,.08);box-shadow:none}

/* =====================================================================
   Regex & Quick Reply Redesign (图4 Ticket & Structured Detail Sheet — Non-iOS, No Outer Tab Nesting)
   ===================================================================== */
#island[data-open=regex] #isl-head{display:none!important}
#island[data-open=regex] #isl-stage{margin:0 6px;padding:4px 0 0!important;background:transparent!important;box-shadow:none!important;border-radius:0!important}
.rx4-top{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:2px 4px 0;flex:none}
.rx4-tabs{display:inline-flex;align-items:center;gap:4px;padding:3px;border-radius:999px;background:var(--isl-well);border:1px solid var(--isl-line)}
#island .rx4-tab{height:27px;min-height:27px;padding:0 12px;border-radius:999px;background:transparent;border:none;color:var(--isl-sub);font-size:11.6px;font-weight:530;display:inline-flex;align-items:center;gap:5px;box-shadow:none;transition:background-color .15s,color .15s}
#island .rx4-tab.active{background:var(--isl-bg);color:var(--isl-ink);font-weight:640;box-shadow:0 2px 6px rgba(0,0,0,.06)}
.rx4-shell{display:flex;flex-direction:column;gap:8px;min-height:0;min-width:0}
.rx4-card{background:var(--isl-bg);border:1px solid var(--isl-line);border-radius:18px;padding:10px;display:flex;flex-direction:column;gap:9px;box-shadow:0 3px 14px rgba(18,22,34,.035)}
/* 图4 Top 2-Column Recessed Gray Header Block (Airline | Flight number) */
.rx4-ticket-hd{background:var(--isl-well);border-radius:13px;padding:9px 11px;display:grid;grid-template-columns:1.1fr 1px .9fr;align-items:center;gap:10px}
.rx4-hd-col{display:flex;align-items:center;gap:8px;min-width:0}
.rx4-hd-col.r{justify-content:space-between}
.rx4-hd-div{width:1px;height:26px;background:var(--isl-edge)}
.rx4-sq-ico{width:30px;height:30px;border-radius:8px;background:var(--isl-bg);border:1px solid var(--isl-line);display:grid;place-items:center;flex:none;color:#2563eb}
:host(:not([light])) .rx4-sq-ico{color:#60a5fa}
.rx4-sq-ico svg{width:15px;height:15px;stroke-width:1.8;fill:none;stroke:currentColor;stroke-linecap:round;stroke-linejoin:round}
.rx4-hd-meta{display:flex;flex-direction:column;gap:1px;min-width:0}
.rx4-hd-meta b{font-size:11.8px;font-weight:640;color:var(--isl-ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rx4-hd-meta small{font-size:10.4px;color:var(--isl-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
/* 图4 Outlined Pill Action Button (↗ Navigate / Show all style) */
#island .rx4-nav-pill{height:28px;min-height:28px;padding:0 11px;border-radius:999px;background:var(--isl-bg);border:1px solid var(--isl-edge);color:var(--isl-ink);font-size:11.2px;font-weight:600;display:inline-flex;align-items:center;justify-content:center;gap:4px;white-space:nowrap;box-shadow:0 1px 3px rgba(0,0,0,.03);flex:none;transition:background-color .14s,transform .12s}
#island .rx4-nav-pill:hover{background:var(--isl-well)}
#island .rx4-nav-pill:active{transform:scale(.95)}
#island .rx4-nav-pill.primary{background:var(--isl-ink);border-color:var(--isl-ink);color:var(--isl-bg)}
#island .rx4-nav-pill.danger{color:var(--isl-danger);border-color:color-mix(in srgb,var(--isl-danger) 28%,var(--isl-edge))}
#island .rx4-nav-pill svg{width:12.5px;height:12.5px;stroke-width:1.85;fill:none;stroke:currentColor;stroke-linecap:round;stroke-linejoin:round}
/* Flat Non-iOS Scope Filter Pills */
.rx4-scopes{display:flex;align-items:center;gap:6px;flex-wrap:nowrap}
#island .rx4-scope-btn{flex:1;height:28px;min-height:28px;padding:0 8px;border-radius:9px;background:transparent;border:1px solid var(--isl-line);color:var(--isl-sub);font-size:11.3px;font-weight:530;display:inline-flex;align-items:center;justify-content:center;gap:5px;box-shadow:none;transition:all .14s}
#island .rx4-scope-btn i{width:5.5px;height:5.5px;border-radius:50%;background:var(--isl-muted);opacity:.4}
#island .rx4-scope-btn.active{background:var(--isl-well);border-color:var(--isl-edge);color:var(--isl-ink);font-weight:640}
#island .rx4-scope-btn.active i{background:#2563eb;opacity:1}
:host(:not([light])) #island .rx4-scope-btn.active i{background:#60a5fa}
/* 图4 Clean Structured Script List (Mike / Jacob rows + Route dot flow) */
.rx4-list{display:flex;flex-direction:column;gap:2px;max-height:288px;overflow-y:auto;overflow-x:hidden;scrollbar-width:thin;padding-right:1px}
.rx4-item{display:flex;align-items:center;gap:10px;padding:8px 7px;border-radius:12px;transition:background-color .13s}
.rx4-item:hover{background:color-mix(in srgb,var(--isl-well) 65%,transparent)}
#island .rx4-node{width:30px;height:30px;min-height:30px;padding:0;border-radius:50%;background:var(--isl-well);border:1px solid var(--isl-line);display:grid;place-items:center;flex:none;box-shadow:none;cursor:pointer}
#island .rx4-node i{width:8px;height:8px;border-radius:50%;border:1.6px solid var(--isl-muted);background:transparent;transition:all .15s}
#island .rx4-node.on{background:rgba(37,99,235,.1);border-color:rgba(37,99,235,.24)}
#island .rx4-node.on i{background:#2563eb;border-color:#2563eb;box-shadow:0 0 0 3px rgba(37,99,235,.16)}
:host(:not([light])) #island .rx4-node.on{background:rgba(96,165,250,.14);border-color:rgba(96,165,250,.28)}
:host(:not([light])) #island .rx4-node.on i{background:#60a5fa;border-color:#60a5fa;box-shadow:0 0 0 3px rgba(96,165,250,.18)}
#island .rx4-main{flex:1;min-width:0;background:transparent;border:none;padding:0;display:flex;flex-direction:column;align-items:flex-start;gap:3px;text-align:left;box-shadow:none;cursor:pointer}
.rx4-title-line{display:flex;align-items:center;gap:6px;width:100%;min-width:0}
.rx4-name{font-size:12.6px;font-weight:620;color:var(--isl-ink);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rx4-item.off .rx4-name{color:var(--isl-muted);text-decoration:line-through}
/* 图4 Status Badges (Warm Cream "! Delayed" & Technical Blue "GHZYYY") */
.rx4-tag{font-size:9.8px;font-weight:600;padding:1.5px 6.5px;border-radius:999px;flex:none;line-height:1.3}
.rx4-tag.amber{background:#fef5dc;color:#946200}
.rx4-tag.blue{background:#e8f0fe;color:#1967d2}
:host(:not([light])) .rx4-tag.amber{background:rgba(245,184,46,.16);color:#f5c451}
:host(:not([light])) .rx4-tag.blue{background:rgba(96,165,250,.16);color:#8ab8ff}
.rx4-flow{display:flex;align-items:center;gap:6px;width:100%;min-width:0;font:450 10.8px/1.25 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;color:var(--isl-sub)}
.rx4-flow code{background:transparent!important;padding:0!important;font:inherit;color:inherit;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:46%}
.rx4-flow .rx4-line{flex:0 0 22px;height:1px;background:var(--isl-edge);position:relative}
.rx4-flow .rx4-line::after{content:'';position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:4.5px;height:4.5px;border-radius:50%;background:#2563eb}
:host(:not([light])) .rx4-flow .rx4-line::after{background:#60a5fa}
.rx4-chev{width:14px;height:14px;color:var(--isl-muted);flex:none}
/* 图4 Right-Card Structured Detail Sheet Editor */
.rx4-detail{display:flex;flex-direction:column;gap:11px}
.rx4-route-bar{background:var(--isl-well);border-radius:13px;padding:8px 10px;display:flex;align-items:center;justify-content:space-between;gap:8px}
.rx4-route-mid{flex:1;display:flex;align-items:center;justify-content:center;gap:7px;font-size:10px;font-weight:650;letter-spacing:.04em;color:var(--isl-muted)}
.rx4-route-mid i{width:34px;height:1px;background:var(--isl-edge);position:relative;display:block}
.rx4-route-mid i::after{content:'';position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:6px;height:6px;border-radius:50%;background:#2563eb}
:host(:not([light])) .rx4-route-mid i::after{background:#60a5fa}
.rx4-field{display:flex;flex-direction:column;gap:4px}
.rx4-field-hd{display:flex;align-items:center;justify-content:space-between;gap:8px}
.rx4-field-lbl{font-size:11.5px;font-weight:640;color:var(--isl-ink)}
.rx4-inp{width:100%;height:34px;padding:0 11px;border-radius:10px;background:var(--isl-well);border:1px solid transparent;color:var(--isl-ink);font-size:12.5px;box-sizing:border-box;outline:none;transition:border-color .14s,background-color .14s}
.rx4-inp:focus,.rx4-ta:focus{background:var(--isl-bg);border-color:rgba(37,99,235,.45)}
.rx4-inp.code{font:520 12.2px/34px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;color:#1967d2}
:host(:not([light])) .rx4-inp.code{color:#8ab8ff}
.rx4-ta{width:100%;min-height:84px;padding:9px 11px;border-radius:11px;background:var(--isl-well);border:1px solid transparent;color:var(--isl-ink);font:480 12px/1.55 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;box-sizing:border-box;resize:vertical;outline:none}
.rx4-foot{display:flex;align-items:center;justify-content:space-between;gap:8px;padding-top:4px;border-top:1px solid var(--isl-line)}
@media(max-width:365px){
 #isl-stage>#appearance .ap-pcard{padding:11px}
 .rx4-ticket-hd{padding:8px 9px;gap:7px}
}

/* Shared widgets inside the island also use the host's generic color tokens. */
:host(:not([light])) #island{
  color-scheme:dark;
  --bg:var(--isl-in);--card:var(--isl-bg);
  --surf:var(--isl-well);--surf2:var(--isl-well-hv);
  --ink:var(--isl-ink);--ink-fg:#16161a;
  --sub:var(--isl-sub);--muted:var(--isl-muted);
  --line:var(--isl-line);
}
:host(:not([light])) #status-mark{color:var(--isl-ink)}
:host(:not([light])) #isl-ear-dot[data-connected]{background:var(--isl-ink)}
:host(:not([light])) #island .profile-photo.char:after{background:#555}
:host(:not([light])) #island .char-tile-check{color:#181818}
:host(:not([light])) #island .char-tile-star{background:rgba(20,20,20,.46)}
:host(:not([light])) #island .face[data-av="ins"]{background:linear-gradient(45deg,#888,#eee)}
:host(:not([light])) #island :is(.gp-heading .gp-tag:not(.off),.gp-row:not(.muted) small,.gw-meta button:first-child){
  background:var(--isl-ok-bg);color:var(--isl-ok-fg)
}
:host(:not([light])) #island :is(.gp button.green,.char-tile-star.on){color:var(--isl-ok)}
:host(:not([light])) #island button.danger{color:var(--isl-danger)}
:host(:not([light])) #island .island-pop{box-shadow:var(--isl-pop-sh)}

/* Character and persona (unified browser-tab header + DC bubble + soft gradient buttons) */
#island:has(.identity-page) #isl-stage{overflow:hidden;padding:11px 13px 12px}
.identity-page,.profile-form{display:flex;flex-direction:column;gap:9px;min-height:0;min-width:0;color:var(--isl-ink);font-size:12.5px;line-height:1.48}
.identity-page :is(button,input,textarea,select){font:inherit;min-width:0;color:inherit;background:var(--isl-well);border:1px solid var(--isl-edge);border-radius:10px;padding:7px 10px;box-sizing:border-box}
.identity-page button{display:inline-flex;align-items:center;justify-content:center;gap:4px;cursor:pointer;background:var(--isl-btn-soft);font-size:11.8px;font-weight:540;color:var(--isl-ink);border-radius:999px;min-height:30px;padding:4px 11px;box-shadow:0 1px 2px rgba(0,0,0,.04)}
.identity-page button.solid{background:var(--isl-btn);color:var(--isl-btn-fg);margin-left:auto;padding-inline:14px;border-color:transparent}
.identity-page button.danger{color:var(--isl-danger);border:0;background:transparent;box-shadow:none}
.identity-page footer,.person-head,.profile-top,.character-actions,.char-name,.profile-tags,.greet-tools{display:flex;align-items:center;gap:7px;flex:none;min-width:0}
.identity-page footer{gap:6px;border-top:1px solid var(--isl-line);padding-top:8px}
.identity-page small{font-size:11px;color:var(--isl-sub);font-weight:420}
.identity-page :is(input:not([type=checkbox]),textarea){font-size:13.5px;line-height:1.62;width:100%;padding:9px 11px;margin-top:5px;border-color:transparent}
.identity-page textarea{display:block;height:clamp(170px,30dvh,310px);resize:vertical}
.identity-page label{font-weight:600;font-size:12px;color:var(--isl-ink)}
.identity-page label :is(input,textarea){font-weight:420}
.identity-page .profile-scroll>*{flex:none}
#island .profile-photo{padding:0;border:none;position:relative;background:none;flex:none}
.portrait{width:48px;height:48px;border-radius:50%;display:grid;place-items:center;position:relative;background:var(--isl-well);font-size:17px;font-weight:550;color:var(--isl-sub);overflow:hidden;flex:none}
.portrait img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border-radius:50%}
/* Character Settings & Details (Truly Full-Bleed 126px Banner + Monochrome Worldbook Pills Above Divider) */
#island[data-open=char]:not([data-detail]) #isl-stage:has(.char-banner){padding:0 0 11px!important}
#island .profile-photo.char{padding:4px;background:var(--isl-bg);box-shadow:0 2px 10px rgba(0,0,0,.09);border-radius:50%;z-index:4;flex:none}
.profile-photo.char .portrait{width:70px;height:70px;border-radius:50%;overflow:hidden}
.profile-photo.char .portrait img{width:100%;height:100%;object-fit:cover;object-position:center 20%;border-radius:50%;display:block}
.profile-photo.char:after{content:'';width:18px;height:18px;background:#22c55e;border-radius:50%;border:3px solid var(--isl-bg);position:absolute;right:1px;bottom:1px;box-sizing:border-box;z-index:5}
.char-banner{position:relative;margin:0;width:100%;height:158px;border-radius:14px 14px 0 0;overflow:hidden;background:linear-gradient(135deg,#e8eaef 0%,#f5f5f8 55%,#e4e6ec 100%);border-bottom:1px solid var(--isl-line);flex:none;cursor:pointer}
:host(:not([light])) .char-banner{background:linear-gradient(135deg,#2a2a30 0%,#222227 55%,#2e2e36 100%)}
.char-banner img{width:100%;height:100%;object-fit:cover;display:block}
.char-body-pad{padding:0 12px;display:flex;flex-direction:column;gap:9px}
.char-hero{display:flex;align-items:flex-start;gap:6px;margin-top:-52px;padding:0 2px;position:relative;z-index:4}
.char-wb-row{display:grid;grid-template-columns:1fr 1fr;gap:7px}
#island .char-wb-pill{display:flex;align-items:center;justify-content:space-between;gap:5px;height:30px;min-height:30px;padding:0 10px;border-radius:9px;background:var(--isl-btn-soft);border:1px solid var(--isl-edge);color:var(--isl-ink);font-size:11.4px;font-weight:520;box-shadow:none}
#island .char-wb-pill:hover{background:var(--isl-well)}
.char-wb-pill .wb-l{display:inline-flex;align-items:center;gap:5px;min-width:0;overflow:hidden}
.char-wb-pill .wb-l span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.char-wb-pill .wb-l svg{width:13px;height:13px;color:var(--isl-sub);stroke-width:1.65;flex:none}
.char-wb-pill .wb-r{display:inline-flex;align-items:center;gap:2px;font-size:10.5px;color:var(--isl-sub);flex:none}
.char-wb-pill .wb-r svg{width:11.5px;height:11.5px}
/* Exact 图5 Bubble Geometry & Vertical Alignment */
.note-bubble-wrap{position:relative;display:flex;align-items:center;min-width:0;flex:1;margin-top:32px}
#island .note-bubble{position:relative;display:inline-flex;align-items:center;gap:8px;margin-left:12px;border-radius:16px;box-shadow:0 2px 8px rgba(0,0,0,.055);background:var(--isl-bg);border:1px solid var(--isl-edge);max-width:calc(100% - 14px);min-height:38px;padding:7px 14px 7px 10px;font-size:12.5px;font-weight:620;color:var(--isl-ink);line-height:1.38;text-align:left;cursor:pointer}
#island .note-bubble:hover{background:var(--isl-well)}
.note-bubble-plus{width:18px;height:18px;border-radius:50%;background:var(--isl-ink);color:var(--isl-bg);display:grid;place-items:center;flex:none}
.note-bubble-plus svg{width:10.5px;height:10.5px;stroke-width:2.4}
.note-bubble span{overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.note-bubble:before{content:'';position:absolute;width:10px;height:10px;border-radius:50%;background:var(--isl-bg);border:1px solid var(--isl-edge);left:-14px;top:-7px;box-sizing:border-box;z-index:1}
.note-bubble:after{content:'';position:absolute;width:14px;height:14px;border-radius:50%;background:var(--isl-bg);border-top:1px solid var(--isl-edge);border-left:1px solid var(--isl-edge);left:5px;top:-7px;transform:rotate(35deg);box-sizing:border-box;z-index:1}
/* Banner Drag & Zoom Position Cropper Modal */
.banner-crop-stage{position:relative;width:100%;height:112px;border-radius:10px;overflow:hidden;background:var(--isl-well);border:1px solid var(--isl-edge);touch-action:none;cursor:grab;user-select:none}
.banner-crop-stage:active{cursor:grabbing}
.banner-crop-stage img{position:absolute;top:50%;left:50%;max-width:none;max-height:none;pointer-events:none;user-select:none;transform-origin:center center}
.banner-crop-ctrl{display:flex;align-items:center;gap:8px;font-size:11.5px;color:var(--isl-sub)}
.banner-crop-ctrl input[type=range]{flex:1;accent-color:var(--isl-ink);height:4px;cursor:pointer}
.banner-crop-hint{font-size:10.8px;color:var(--isl-muted);text-align:center}
/* 图1 Blue-Box Action Row: Circular Icons + Gray Export Pill */
.char-info-bar{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:0 2px}
.char-identity{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1}
.char-name{align-items:center;gap:4px;flex-wrap:wrap}
.char-name strong{font-size:15.5px;font-weight:720;letter-spacing:-.015em;line-height:1.25;overflow-wrap:anywhere;color:var(--isl-ink)}
.char-name svg{width:13px;height:13px;color:var(--isl-muted);stroke-width:2}
.char-handle{font-size:11px;color:var(--isl-sub);font-weight:430}
.character-actions{gap:5px;justify-content:flex-end;flex-wrap:nowrap}
#island .character-actions button{width:28px;height:28px;min-height:28px;padding:0;border-radius:50%;background:var(--isl-bg);border:1px solid var(--isl-edge);color:var(--isl-sub);flex:none;box-shadow:none}
#island .character-actions button:hover{background:var(--isl-well);color:var(--isl-ink)}
#island .character-actions button svg{width:13.5px;height:13.5px;stroke-width:1.6}
#island .character-actions button[data-char-op="delete_button"]:hover{color:var(--isl-danger);background:var(--isl-danger-bg)}
#island .character-actions button.char-export-pill{width:auto;padding:0 12px;border-radius:999px;background:var(--isl-well);border:1px solid var(--isl-line);color:var(--isl-ink);font-size:11.5px;font-weight:580}
#island .character-actions button.char-export-pill:hover{background:var(--isl-well-hv)}
/* Clean rectangular muted gray tags */
.profile-tags{gap:5px;flex-wrap:wrap}
.profile-tags span{border-radius:6px;padding:2px 8px;font-size:10.8px;font-weight:480;background:var(--isl-well);color:var(--isl-sub);overflow-wrap:anywhere}
/* 图1 Red-Box Pinned-Thread Description Preview */
.char-thread-card{display:flex;gap:9px;padding:10px 2px 2px;border-top:1px solid var(--isl-line)}
.char-thread-rail{display:flex;flex-direction:column;align-items:center;gap:5px;flex:none;width:32px}
.char-thread-av{position:relative;width:30px;height:30px;border-radius:50%;overflow:hidden;background:var(--isl-well);display:grid;place-items:center;font-size:12px;font-weight:600;color:var(--isl-sub);flex:none}
.char-thread-av img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center 20%;display:block;border-radius:50%}
.char-thread-line{width:1.5px;flex:1;min-height:24px;background:var(--isl-line);border-radius:99px}
.char-thread-main{display:flex;flex-direction:column;gap:4px;min-width:0;flex:1}
.char-thread-pin{display:inline-flex;align-items:center;gap:4px;font-size:10.5px;color:var(--isl-muted);font-weight:500}
.char-thread-pin svg{width:11px;height:11px}
.char-thread-meta{display:flex;align-items:baseline;gap:5px;min-width:0}
.char-thread-meta strong{font-size:12.2px;font-weight:640;color:var(--isl-ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.char-thread-meta span{font-size:10.8px;color:var(--isl-sub);white-space:nowrap}
.char-desc-body{font-size:12px;line-height:1.56;color:var(--isl-ink);text-align:left;cursor:pointer;white-space:pre-wrap;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden}
.char-desc-body.empty{color:var(--isl-muted)}
#island .char-thread-btn{align-self:flex-start;margin-top:4px;min-height:26px;height:26px;padding:0 13px;border-radius:999px;background:var(--isl-bg);border:1px solid var(--isl-edge);font-size:11.2px;font-weight:540;color:var(--isl-sub);box-shadow:none}
#island .char-thread-btn:hover{background:var(--isl-well);color:var(--isl-ink)}
/* Dedicated Description Edit View */
.char-bio-input{margin-top:0!important;background:var(--isl-well)!important;border:1px solid var(--isl-line)!important;border-radius:11px!important;padding:10px 11px!important;height:clamp(210px,38dvh,360px)!important;font-size:13px!important;line-height:1.62!important}
/* Chat-Style Modal Popup with Silky Spring Entrance */
@keyframes islModalFade{from{opacity:0}to{opacity:1}}
@keyframes islModalPop{0%{opacity:0;transform:translate3d(0,14px,0) scale(.94)}68%{opacity:1;transform:translate3d(0,-1px,0) scale(1.01)}100%{opacity:1;transform:none}}
.char-note-modal{position:absolute;inset:0;z-index:35;background:rgba(16,16,20,.34);display:flex;align-items:center;justify-content:center;padding:16px;animation:islModalFade .18s ease}
.char-note-box{width:100%;max-width:336px;background:var(--isl-bg);border:1px solid var(--isl-edge);border-radius:22px;box-shadow:0 14px 36px rgba(0,0,0,.22);padding:14px;display:flex;flex-direction:column;gap:10px;animation:islModalPop .26s cubic-bezier(.22,1.2,.36,1)}
.char-note-box header{display:flex;align-items:center;justify-content:space-between;font-size:13px;font-weight:640;color:var(--isl-ink)}
.char-note-box textarea{width:100%;height:96px!important;margin:0!important;padding:10px 12px!important;border-radius:14px!important;background:var(--isl-well)!important;border:1px solid var(--isl-line)!important;font-size:12.8px!important;line-height:1.55!important;resize:none}
.char-note-box .note-acts{display:flex;justify-content:flex-end;gap:7px}
/* Details Page Redesign (图6 Header Strip + Swipeable Greeting Cards) */
.char-name-card{border:1px solid var(--isl-edge);border-radius:11px;overflow:hidden;background:var(--isl-bg);display:flex;flex-direction:column}
.char-name-card-head{display:flex;align-items:center;justify-content:space-between;padding:5px 10px;background:var(--isl-well);border-bottom:1px solid var(--isl-line);font-size:11px;font-weight:560;color:var(--isl-sub)}
#island .char-name-card-head button{min-height:20px;height:20px;padding:0 7px;font-size:10.8px;border-radius:999px;background:var(--isl-bg);border:1px solid var(--isl-edge);color:var(--isl-sub);box-shadow:none}
.char-name-card input{margin:0!important;height:34px;background:var(--isl-bg)!important;border:none!important;border-radius:0!important;font-size:13px!important;font-weight:580!important;padding:0 11px!important}
.greet-head{display:flex;align-items:baseline;justify-content:space-between;gap:8px;padding:2px 2px 0}
.greet-head-l{display:flex;align-items:baseline;gap:6px}
.greet-head-l strong{font-size:12.5px;font-weight:620;color:var(--isl-ink)}
.greet-head-l small{font-size:10.8px;color:var(--isl-sub)}
#island .greet-add-link{min-height:auto;padding:2px 5px;border:none;background:transparent;color:var(--isl-sub);font-size:11.5px;font-weight:560;border-radius:6px;box-shadow:none}
#island .greet-add-link:hover{color:var(--isl-ink);background:var(--isl-well)}
.greet-carousel-wrap{position:relative;width:100%}
.greet-carousel{display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x mandatory;scroll-behavior:smooth;scrollbar-width:none;-webkit-overflow-scrolling:touch;padding:2px 0 2px}
.greet-carousel::-webkit-scrollbar{display:none}
.greet-card{flex:0 0 100%;scroll-snap-align:center;background:var(--isl-bg);border:1px solid var(--isl-edge);border-radius:13px;overflow:hidden;display:flex;flex-direction:column;min-width:0}
.greet-card-top{display:flex;align-items:center;gap:6px;padding:6px 10px;background:var(--isl-well);border-bottom:1px solid var(--isl-line)}
.greet-card-top svg{width:13.5px;height:13.5px;color:var(--isl-sub);stroke-width:1.65;flex:none}
.greet-card-top strong{font-size:12px;font-weight:600;color:var(--isl-ink)}
.greet-card-top small{margin-left:auto;font-size:10.8px;color:var(--isl-sub);font-variant-numeric:tabular-nums}
.greet-card textarea{margin:0!important;height:clamp(160px,27dvh,270px);background:var(--isl-bg)!important;border:none!important;border-radius:0!important;padding:9px 11px!important;font-size:12.8px!important;line-height:1.6!important}
.greet-card-foot{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:4px 10px 6px;border-top:1px solid var(--isl-line);min-height:28px}
.greet-dots{display:inline-flex;align-items:center;gap:4px}
.greet-dots i{width:5px;height:5px;border-radius:99px;background:var(--isl-muted);opacity:.38;transition:width .18s,opacity .18s,background-color .18s}
.greet-dots i.on{width:13px;background:var(--isl-ink);opacity:.85}
#island .greet-del-btn{min-height:22px;padding:2px 7px;border:none;background:transparent;color:var(--isl-danger);font-size:11px;font-weight:540;border-radius:6px;box-shadow:none}
#island .greet-del-btn:hover{background:var(--isl-danger-bg)}
#island .greet-del-btn svg{width:12px;height:12px}
#island .greet-nav{position:absolute;top:52%;transform:translateY(-50%);z-index:4;width:25px;height:25px;min-height:25px;padding:0;border-radius:50%;background:var(--isl-bg);border:1px solid var(--isl-edge);color:var(--isl-ink);box-shadow:0 2px 6px rgba(0,0,0,.1);opacity:.9;transition:opacity .15s}
#island .greet-nav.prev{left:6px}
#island .greet-nav.next{right:6px}
#island .greet-nav:disabled{opacity:0;pointer-events:none}
#island .greet-nav svg{width:13px;height:13px;stroke-width:1.9}
.profile-pair{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.profile-pair label,.profile-pair select{min-width:0;width:100%}
.profile-pair select{margin-top:5px}
.profile-line select{max-width:60%;border:none;padding:5px 8px;color:var(--isl-ink);font-size:12.5px}
.identity-page .profile-line input:not([type=checkbox]){width:62%;text-align:right;color:var(--isl-ink);margin:0}
.profile-name{display:flex;flex-direction:column;min-width:0;flex:1;gap:2px;text-align:left}
.profile-name :is(strong,small){overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.profile-name strong{font-size:15px}
.profile-name small{font-size:11.5px}
.person-page .bio-text{border:0;text-align:left;white-space:pre-wrap;font-size:12.5px;font-weight:400;display:block;background:var(--isl-well);line-height:1.62;padding:11px;border-radius:11px;overflow:auto;overflow-wrap:anywhere;max-height:38dvh;min-height:120px}
/* Persona Browser Window (Only hide outer #isl-head when NOT in detail/draft edit mode) */
#island[data-open=persona]:not([data-detail]) #isl-head{display:none!important}
#island[data-open=persona]:not([data-detail]) #isl-stage{margin:6px 6px 0;padding:0!important;border-radius:16px;overflow:hidden}
.p-card{margin:0;border:none;border-radius:16px;overflow:hidden;background:var(--isl-bg);display:flex;flex-direction:column;width:100%}
.p-bar{display:flex;align-items:center;gap:6px;padding:7px 9px;background:var(--isl-well);border-bottom:1px solid var(--isl-line)}
.p-bar-dots{width:22px;height:6px;flex:none;background:
  radial-gradient(circle at 3px 3px,var(--isl-muted) 2px,transparent 2.4px),
  radial-gradient(circle at 11px 3px,color-mix(in srgb,var(--isl-muted) 65%,transparent) 2px,transparent 2.4px),
  radial-gradient(circle at 19px 3px,color-mix(in srgb,var(--isl-muted) 32%,transparent) 2px,transparent 2.4px)}
#island .p-addr{flex:1;min-width:0;height:26px;min-height:26px;padding:0 10px;border-radius:999px;background:var(--isl-bg);border:1px solid var(--isl-line);color:var(--isl-ink);font-size:11.4px;font-weight:520;display:inline-flex;align-items:center;justify-content:center;gap:5px;box-shadow:none}
#island .p-addr:hover{background:var(--isl-well-hv)}
#island .p-addr span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#island .p-addr svg{width:12px;height:12px;color:var(--isl-muted);flex:none}
#island .p-bar-ico{width:25px;height:25px;min-height:25px;padding:0;border-radius:7px;background:var(--isl-bg);border:1px solid var(--isl-line);color:var(--isl-sub);display:inline-flex;align-items:center;justify-content:center;flex:none;box-shadow:none}
#island .p-bar-ico:hover{color:var(--isl-ink);background:var(--isl-well-hv)}
#island .p-bar-ico.danger:hover{color:var(--isl-danger);background:var(--isl-danger-bg)}
#island .p-bar-ico svg{width:12.5px;height:12.5px;stroke-width:1.65}
.p-pills{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;padding:7px 10px;background:var(--isl-bg);border-bottom:1px solid var(--isl-line)}
#island .p-pills button{height:28px;min-height:28px;padding:0 8px;border-radius:999px;background:var(--isl-btn-soft);border:1px solid var(--isl-edge);color:var(--isl-ink);font-size:11.4px;font-weight:520;display:inline-flex;align-items:center;justify-content:center;gap:5px;white-space:nowrap;box-shadow:none}
#island .p-pills button:hover{background:var(--isl-well)}
#island .p-pills button svg{width:12.5px;height:12.5px;color:var(--isl-sub);stroke-width:1.65;flex:none}
.p-body{display:flex;gap:11px;padding:11px 10px;background:var(--isl-bg);min-height:232px}
/* 图2 Style Left Column: Circular Shadow Avatar + Name + Meta Chips + Expanded Icon+Text Action Buttons */
.p-left{width:118px;flex:none;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;text-align:center;padding:2px 0}
#island .p-left .profile-photo{padding:0;border:none;background:none}
#island .p-left .profile-photo .portrait{width:70px;height:70px;border-radius:50%;border:3px solid var(--isl-bg);box-shadow:0 5px 16px rgba(0,0,0,.1);background:var(--isl-well)}
#island .p-left .profile-photo .portrait img{border-radius:50%;object-fit:cover}
.p-left strong{font-size:14.8px;font-weight:700;letter-spacing:-.015em;color:var(--isl-ink);line-height:1.25;margin-top:1px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#island .p-left-sub{min-height:auto;padding:1px 6px;border:none;background:transparent;font-size:10.6px;color:var(--isl-muted);max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;box-shadow:none}
#island .p-left-sub:hover{color:var(--isl-ink);background:var(--isl-well)}
.p-meta-chips{display:flex;flex-wrap:wrap;justify-content:center;gap:3px;width:100%}
.p-meta-chip{font-size:9.6px;color:var(--isl-sub);padding:1.5px 6px;border-radius:999px;border:1px solid var(--isl-edge);background:var(--isl-bg);white-space:nowrap;font-variant-numeric:tabular-nums}
/* 图2 Style Icon + Text Action Buttons */
.p-left-acts{display:grid;grid-template-columns:1fr 1fr;gap:4px;width:100%;margin-top:3px}
#island .p-left-btn{height:25px;min-height:25px;padding:0 6px;border-radius:8px;background:var(--isl-bg);border:1px solid var(--isl-edge);color:var(--isl-sub);font-size:10.5px;font-weight:500;display:inline-flex;align-items:center;justify-content:center;gap:3px;white-space:nowrap;box-shadow:none}
#island .p-left-btn:hover{color:var(--isl-ink);background:var(--isl-well)}
#island .p-left-btn.full{grid-column:1/-1}
#island .p-left-btn.danger:hover{color:var(--isl-danger);background:var(--isl-danger-bg);border-color:transparent}
#island .p-left-btn svg{width:11.5px;height:11.5px;stroke-width:1.65;flex:none}
#island .p-left .p-pick-btn{height:23px;min-height:23px;width:100%;padding:0 8px;font-size:10.6px;border-radius:8px;margin-top:1px}
.p-right{flex:1;min-width:0;display:flex;flex-direction:column;gap:5px;border-left:1px solid var(--isl-line);padding-left:10px}
.p-right-head{display:flex;align-items:center;justify-content:space-between;padding-bottom:4px;border-bottom:1px solid var(--isl-line);font-size:11px;font-weight:560;color:var(--isl-sub)}
.p-right-desc{flex:1;font-size:12px;line-height:1.62;color:var(--isl-ink);text-align:left;white-space:pre-wrap;overflow-wrap:anywhere;min-height:185px;max-height:245px;overflow-y:auto;cursor:pointer;scrollbar-width:thin}
.p-right-desc.empty{color:var(--isl-muted)}
.p-foot{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:7px 9px;background:var(--isl-well);border-top:1px solid var(--isl-line);flex-wrap:nowrap}
.p-links{display:inline-flex;align-items:center;gap:4px;flex:none}
#island .p-link-pill{height:26px;min-height:26px;padding:0 8px;border-radius:8px;background:var(--isl-bg);border:1px solid var(--isl-line);color:var(--isl-sub);font-size:11px;font-weight:520;display:inline-flex;align-items:center;justify-content:center;gap:3px;box-shadow:none;white-space:nowrap}
#island .p-link-pill.on{background:var(--isl-ink);color:var(--isl-bg);border-color:var(--isl-ink)}
#island .p-link-pill svg{width:11px;height:11px;stroke-width:1.7}
#island .identity-page .p-pos-sel{height:26px!important;min-height:26px!important;min-width:74px;max-width:106px;padding:0 20px 0 9px!important;margin:0!important;line-height:24px!important;border-radius:8px;background:var(--isl-bg) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath d='M4.5 6.5 8 10l3.5-3.5' fill='none' stroke='%238c8c96' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") right 6px center/10px 10px no-repeat!important;border:1px solid var(--isl-line)!important;color:var(--isl-sub)!important;font:500 11px/24px inherit!important;appearance:none;-webkit-appearance:none;cursor:pointer;box-sizing:border-box;flex:none}
/* 图5 + 图6 Spacious Suggested-Style Persona Library (Top Pill Filter Chips + Borderless Rows + Outlined Apply Button) */
.p-finder{display:flex;flex-direction:column;width:100%;background:var(--isl-bg)}
#island .p5-new-pill{height:25px;min-height:25px;padding:0 10px;border-radius:999px;background:var(--isl-bg);border:1px solid var(--isl-line);color:var(--isl-ink);font-size:11px;font-weight:580;display:inline-flex;align-items:center;justify-content:center;gap:4px;flex:none;box-shadow:none;white-space:nowrap;transition:background-color .14s,transform .12s}
#island .p5-new-pill:hover{background:var(--isl-well-hv)}
#island .p5-new-pill:active{transform:scale(.95)}
#island .p5-new-pill svg{width:11.5px;height:11.5px;stroke-width:1.8}
/* 图6 Top Horizontal Group Filter Chips (Gender / Price / In stock / On sale) */
.p5-chips{display:flex;align-items:center;gap:6px;padding:9px 11px 3px;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;-webkit-overflow-scrolling:touch;background:var(--isl-bg)}
.p5-chips::-webkit-scrollbar{display:none}
#island .p5-chip{height:28px;min-height:28px;padding:0 13px;border-radius:999px;background:var(--isl-bg);border:1px solid var(--isl-edge);color:var(--isl-ink);font-size:11.5px;font-weight:530;display:inline-flex;align-items:center;justify-content:center;gap:5px;flex:none;white-space:nowrap;box-shadow:none;transition:background-color .14s,border-color .14s,color .14s}
#island .p5-chip:hover{background:var(--isl-well)}
#island .p5-chip.on{background:var(--isl-well-hv);border-color:transparent;color:var(--isl-ink);font-weight:630}
:host([light]) #island .p5-chip.on{background:#ebebef}
#island .p5-chip small{font-size:10.4px;font-weight:500;color:var(--isl-sub);font-variant-numeric:tabular-nums}
/* 图5 Section Header (Suggested / See all) */
.p5-head{display:flex;align-items:baseline;justify-content:space-between;gap:8px;padding:7px 13px 3px;background:var(--isl-bg)}
.p5-head-ttl{font-size:13.8px;font-weight:680;letter-spacing:-.015em;color:var(--isl-ink);line-height:1.25}
#island .p5-head-all{min-height:auto;height:auto;padding:2px 4px;border:none;background:transparent;color:var(--isl-ink);font-size:11.2px;font-weight:600;border-radius:6px;box-shadow:none}
#island .p5-head-all.muted{color:var(--isl-muted);font-weight:500;pointer-events:none}
/* 图5 Spacious Single-Column Persona List */
.p5-list{display:flex;flex-direction:column;gap:3px;padding:3px 8px 12px;min-height:294px;max-height:min(56dvh,408px);overflow-y:auto;overflow-x:hidden;scrollbar-width:thin;background:var(--isl-bg)}
.p5-row{display:flex;align-items:center;gap:10px;padding:7px 9px;border-radius:14px;background:transparent;transition:background-color .14s}
.p5-row.chosen{background:var(--isl-well)}
:host([light]) .p5-row.chosen{background:#f3f3f6}
.p5-av{width:38px;height:38px;border-radius:50%;background:var(--isl-well);border:1px solid var(--isl-line);display:grid;place-items:center;font-size:13px;font-weight:620;color:var(--isl-sub);overflow:hidden;flex:none;position:relative}
.p5-av img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border-radius:50%}
.p5-info{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1}
.p5-name{display:flex;align-items:baseline;gap:5px;min-width:0;line-height:1.25}
.p5-name strong{font-size:12.8px;font-weight:640;color:var(--isl-ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.p5-rem{font-size:10.6px;font-weight:500;color:var(--isl-sub);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:110px}
.p5-sub{font-size:11.2px;font-weight:430;color:var(--isl-sub);line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.p5-acts{display:flex;align-items:center;gap:4px;flex:none}
#island .p5-apply-btn{height:27px;min-height:27px;padding:0 13px;border-radius:999px;background:var(--isl-bg);border:1px solid var(--isl-edge);color:var(--isl-ink);font-size:11.3px;font-weight:600;display:inline-flex;align-items:center;justify-content:center;white-space:nowrap;box-shadow:none;transition:background-color .14s,transform .12s}
#island .p5-apply-btn:hover{background:var(--isl-well)}
#island .p5-apply-btn:active{transform:scale(.95)}
.p5-cur-pill{height:27px;padding:0 12px;border-radius:999px;background:var(--isl-bg);border:1px solid var(--isl-line);color:var(--isl-sub);font-size:11.1px;font-weight:560;display:inline-flex;align-items:center;justify-content:center;white-space:nowrap;user-select:none}
#island .p5-ico-btn{width:26px;height:26px;min-height:26px;padding:0;border-radius:50%;background:transparent;border:1px solid transparent;color:var(--isl-sub);display:inline-flex;align-items:center;justify-content:center;box-shadow:none;transition:background-color .14s,color .14s}
#island .p5-ico-btn:hover{background:var(--isl-bg);border-color:var(--isl-line);color:var(--isl-ink)}
#island .p5-ico-btn.danger:hover{background:var(--isl-danger-bg);border-color:transparent;color:var(--isl-danger)}
#island .p5-ico-btn svg{width:12.5px;height:12.5px;stroke-width:1.65}
#island:has(.people-pop) .person-page{min-height:min(340px,48dvh)}
#island .people-pop{width:min(74%,262px)!important;background:var(--isl-bg);border-radius:16px;padding:6px}
#island .people-pop button{border-radius:11px;min-height:46px;padding:7px 10px;gap:10px;font-size:13.2px}
#island .people-pop .portrait{width:34px;height:34px;font-size:13.5px}
#island .people-pop .profile-name{gap:2px}
#island .people-pop .profile-name strong{font-size:13.5px;font-weight:620;line-height:1.25}
#island .people-pop .profile-name small{font-size:11.4px;line-height:1.3}
#island .people-pop svg{width:14px;height:14px}
.people-library .dir-row{border-radius:12px;min-height:44px;padding:6px 8px}
.people-library .dir-av{width:32px;height:32px}
.people-library .dir-row.chosen{background:var(--isl-well)}
.people-library .dir-row{border:0}
.identity-page [hidden]{display:none!important}
@media(max-width:376px){

 #island .gp-total{font-size:11px}
 #island .character-actions button{font-size:11px;padding:0 6px}
 .profile-photo.char .portrait{width:61px;height:61px}
 .character-actions{gap:3px}
 .identity-page footer button{padding:5px 9px}
}
@media(max-width:349px){
 .character-actions{flex-wrap:wrap}
 #island .character-actions button:has(svg){width:28px;min-height:28px}
 #island[data-open=char] #isl-subtabs button{font-size:12px;padding:0 3px}
 .profile-photo.char .portrait{width:54px;height:54px}
 #island .gp-total{font-size:10px}
 #island .gp-bar.gp-search button{width:27px}
}

#island[data-typing]{top:var(--writing-top,8px)}
#isl-feedback{position:absolute;top:51px;left:50%;transform:translateX(-50%);max-width:92%;width:max-content;pointer-events:none;border-radius:13px;padding:8px 14px;font-size:12px;background:var(--isl-ink);color:var(--isl-bg);z-index:40;box-shadow:0 4px 10px #0001}
/* Eliminate ALL focus outlines & browser blue rings across island inputs/editors (Fixes 图4!) */
#island :is(input,textarea,select,button):focus,
#island :is(input,textarea,select,button):focus-visible{outline:none!important;box-shadow:none!important;-webkit-tap-highlight-color:transparent!important}
@media(max-width:360px){
 #island .character-actions{flex-wrap:nowrap;gap:3px}
 #island .character-actions button:not(:has(svg)){padding-inline:4px;font-size:10.5px}
 #island .character-actions button:has(svg){width:27px;min-height:28px}
 .profile-top{gap:4px}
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
    <div id="min-acts">
      <button type="button" data-min-mod="preset" aria-label="预设" title="预设"><svg viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg></button>
      <button type="button" data-min-mod="api" aria-label="API" title="API"><svg viewBox="0 0 24 24"><rect x="2.5" y="6.5" width="13.5" height="11" rx="2.2"/><path d="m16 10.2 5.5-2.7v9L16 13.8"/></svg></button>
      <button type="button" data-min-mod="persona" aria-label="人设" title="人设"><svg viewBox="0 0 24 24"><circle cx="12" cy="5.5" r="1.2" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="12" cy="18.5" r="1.2" fill="currentColor" stroke="none"/></svg></button>
    </div>
    <div id="duo-acts">
      <button type="button" data-duo="back" aria-label="返回首页" title="返回首页"><svg viewBox="0 0 24 24"><path d="M19 12H5m0 0 6-6m-6 6 6 6"/></svg></button>
      <button type="button" data-duo="menu" aria-label="展开菜单" title="展开菜单"><svg viewBox="0 0 24 24"><circle cx="6.2" cy="12" r="1.85" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.85" fill="currentColor" stroke="none"/><circle cx="17.8" cy="12" r="1.85" fill="currentColor" stroke="none"/></svg></button>
    </div>
    <button id="stop-pill" type="button" aria-label="停止生成" hidden><span></span></button>
  </div>

  <div id="surface" inert aria-hidden="true">
    <div id="isl-ear">
      <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 5h16M2 10h11M2 15h14"/></svg>
      <span id="isl-ear-chat"></span><i id="isl-ear-dot"></i><time id="isl-ear-time"></time>
    </div>
    <div id="isl-card">
      <div id="isl-head">
        <div class="isl-head-title">
          <button type="button" id="isl-detail-back" aria-label="返回条目"></button>
          <button type="button" id="isl-head-orb" disabled></button>
          <strong id="isl-title-txt">预设</strong>
          <span id="isl-title-meta" hidden></span>
        </div>
        <div id="isl-subtabs"></div>
        <div class="isl-head-actions">
          <button id="isl-kb-done" type="button" aria-label="完成输入">完成</button>
          <button id="isl-edit-btn" class="isl-icon-btn" type="button" aria-label="展开长列表" aria-pressed="false" hidden></button>
          <button id="isl-fold-btn" class="isl-icon-btn" type="button" aria-label="收起灵动岛"></button>
        </div>
      </div>
      <div id="isl-stage"></div>
      <div id="isl-float-menu" hidden></div>
      <div id="isl-dock" role="toolbar" aria-label="灵动岛底部功能栏">
        <div id="isl-dock-track"></div>
        <button id="isl-dock-pager" type="button" data-page="0" aria-label="切换图标分组" title="点击或左右滑动翻页">
          <span class="pager-grid"><i></i><i></i><i></i><i></i><i></i><i></i></span>
        </button>
      </div>
    </div>
  </div>
  <input id="isl-file-inp" type="file" hidden />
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
      <div class="ap-bar">
        <div class="tabs ap-tabs" role="tablist">
          <button type="button" class="tab active" data-tab="ui"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><circle cx="13.5" cy="6.5" r=".7" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".7" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".7" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".7" fill="currentColor"/><path d="M12 2a10 10 0 0 0 0 20 1.8 1.8 0 0 0 1.8-1.8c0-.5-.2-.9-.5-1.2a1.7 1.7 0 0 1 1.3-2.8H16a6 6 0 0 0 6-6c0-4.4-4.5-8-10-8z"/></svg><span>美化</span></button>
          <button type="button" class="tab" data-tab="text"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h16M4 12h12M4 18h14"/></svg><span>正文</span></button>
          <button type="button" class="tab" data-tab="sys"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2.2"/><circle cx="15" cy="17" r="2.2"/></svg><span>设置</span></button>
        </div>
        <button type="button" class="p-bar-ico" data-act="close-island" title="收起"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18M6 6l12 12"/></svg></button>
      </div>
      <div class="ap-pager" id="ap-pager">
        <div class="pane active" data-pane="ui">
          <div class="ap-pcard">
            <div class="ap-hero">
              <div class="ap-hero-txt">
                <strong id="ap-hero-series">默认系列</strong>
                <small id="ap-hero-sub">日间 · 经典双行 · 悬浮胶囊</small>
              </div>
              <button type="button" class="ap-hero-pill" id="ap-hero-mode-btn" title="快速切换日夜模式">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41"/></svg>
                <span id="ap-sum-mode">日间</span>
              </button>
            </div>
            <div class="seg ap-ovals" id="seg-series">
              <button type="button" data-series="default"><span class="ov-cap"><svg viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="14" rx="4"/><path d="M8 10h8M8 14h5"/></svg></span><span>默认系列</span></button>
              <button type="button" data-series="snow"><span class="ov-cap"><svg viewBox="0 0 24 24"><path d="M12 3v18M4.5 7.5l15 9M19.5 7.5l-15 9"/></svg></span><span>初雪渐隐</span></button>
              <button type="button" data-series="minimal"><span class="ov-cap"><svg viewBox="0 0 24 24"><path d="M21 12a8.5 8.5 0 0 1-12.5 7.5L4 20.5l1.2-4.2A8.5 8.5 0 1 1 21 12z"/></svg></span><span>极简系</span></button>
            </div>
            <div class="ap-sep"></div>
            <div class="seg" data-bind="mode">
              <button type="button" data-val="night">夜间</button>
              <button type="button" data-val="day">日间</button>
              <button type="button" data-val="auto">跟随系统</button>
            </div>
          </div>

          <div class="ap-pcard">
            <div class="ap-kicker"><span class="lbl">顶栏样式</span><span class="ap-hint" id="ap-sum-top">经典双行</span></div>
            <div class="seg ap-ovals c5" data-bind="islandStyle">
              <button type="button" data-val="classic"><span class="ov-cap"><svg viewBox="0 0 24 24"><rect x="4" y="8" width="16" height="8" rx="4"/></svg></span><span>经典</span></button>
              <button type="button" data-val="compact"><span class="ov-cap"><svg viewBox="0 0 24 24"><circle cx="9" cy="12" r="3"/><circle cx="15" cy="12" r="3"/></svg></span><span>双头像</span></button>
              <button type="button" data-val="podcast"><span class="ov-cap"><svg viewBox="0 0 24 24"><path d="M4 9h10M4 15h16"/></svg></span><span>播客</span></button>
              <button type="button" data-val="minimal"><span class="ov-cap"><svg viewBox="0 0 24 24"><circle cx="8" cy="12" r="3.2"/><path d="M14 10h6M14 14h4"/></svg></span><span>极简</span></button>
              <button type="button" data-val="duoglass"><span class="ov-cap"><svg viewBox="0 0 24 24"><circle cx="7" cy="12" r="3.5"/><circle cx="17" cy="12" r="3.5"/></svg></span><span>浮璃</span></button>
            </div>
            <div class="ap-sep"></div>
            <div class="ap-kicker"><span class="lbl">底栏输入框</span><span class="ap-hint" id="ap-sum-inp">悬浮胶囊</span></div>
            <div class="seg ap-ovals c4" data-bind="inputStyle">
              <button type="button" data-val="float"><span class="ov-cap"><svg viewBox="0 0 24 24"><rect x="3.5" y="8.5" width="17" height="7" rx="3.5"/></svg></span><span>悬浮</span></button>
              <button type="button" data-val="dock"><span class="ov-cap"><svg viewBox="0 0 24 24"><path d="M3 18V12a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v6"/></svg></span><span>贴合</span></button>
              <button type="button" data-val="podcast"><span class="ov-cap"><svg viewBox="0 0 24 24"><circle cx="7.5" cy="12" r="2.5"/><path d="M13 12h7"/></svg></span><span>播客</span></button>
              <button type="button" data-val="minimal"><span class="ov-cap"><svg viewBox="0 0 24 24"><rect x="3" y="8.5" width="12" height="7" rx="3.5"/><circle cx="18.5" cy="12" r="2.5"/></svg></span><span>极简</span></button>
            </div>
          </div>

          <div class="ap-pcard">
            <div class="ap-kicker"><span class="lbl">正文样式</span><span class="ap-hint" id="ap-sum-body">气泡卡片 · 纯色</span></div>
            <div class="seg ap-ovals" data-bind="chatStyle">
              <button type="button" data-val="bubble"><span class="ov-cap"><svg viewBox="0 0 24 24"><rect x="4" y="6" width="16" height="12" rx="4"/></svg></span><span>气泡卡片</span></button>
              <button type="button" data-val="snow"><span class="ov-cap"><svg viewBox="0 0 24 24"><path d="M4 8h16M4 12h12M4 16h14"/></svg></span><span>初雪渐隐</span></button>
              <button type="button" data-val="minimal"><span class="ov-cap"><svg viewBox="0 0 24 24"><path d="M5 18l1-3.5A7.5 7.5 0 1 1 9.5 18H5z"/></svg></span><span>极简气泡</span></button>
            </div>
            <div class="ap-sep"></div>
            <div class="ap-pair">
              <div>
                <span class="lbl">聊天背景</span>
                <div class="seg" data-bind="wallpaper"><button type="button" data-val="grid">日夜</button><button type="button" data-val="tt">壁纸</button></div>
              </div>
              <div>
                <span class="lbl">卡片材质</span>
                <div class="seg" data-bind="material"><button type="button" data-val="solid">纯色</button><button type="button" data-val="glass">毛玻璃</button></div>
              </div>
            </div>
            <div class="sub" id="wallpaper-note"></div>
            <div id="glass-controls">
              <div id="material-demo"><div>薄雾散去，远处的灯塔亮了。</div></div>
              <label class="row" for="rng-glassOpacity">底色浓度<output id="val-glassOpacity"></output></label>
              <input id="rng-glassOpacity" type="range" min="40" max="96" step="1"/>
              <label class="row" for="rng-glassBlur">模糊强度<output id="val-glassBlur"></output></label>
              <input id="rng-glassBlur" type="range" min="0" max="24" step="1"/>
              <div class="sub" id="glass-note"></div>
            </div>
          </div>

          <div class="ap-pcard">
            <div class="ap-kicker">
              <span class="lbl">灵动岛展开高度</span>
              <div style="display:flex;gap:5px">
                <button type="button" class="chip" data-isl-h="52">紧凑</button>
                <button type="button" class="chip" data-isl-h="68">标准</button>
                <button type="button" class="chip" data-isl-h="90">占满</button>
              </div>
            </div>
            <div class="ap-ctrl-line">
              <button type="button" class="step-btn" data-step="islandHeight:-4">−</button>
              <input type="range" id="rng-islandHeight" min="46" max="92" step="2"/>
              <span class="val" id="val-islandHeight">68%</span>
              <button type="button" class="step-btn" data-step="islandHeight:4">+</button>
            </div>
            <div class="ap-sep"></div>
            <div class="ap-kicker"><span class="lbl">头像样式与尺寸</span><span class="ap-hint" id="val-avatarSize">40px</span></div>
            <div class="seg ap-ovals c4" data-bind="avatarStyle">
              <button type="button" data-val="threads"><span class="ov-cap"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6"/><path d="M16 14v4m-2-2h4"/></svg></span><span>Threads</span></button>
              <button type="button" data-val="ins"><span class="ov-cap"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="4"/></svg></span><span>故事环</span></button>
              <button type="button" data-val="circle"><span class="ov-cap"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="6.5"/></svg></span><span>纯圆</span></button>
              <button type="button" data-val="square"><span class="ov-cap"><svg viewBox="0 0 24 24"><rect x="5.5" y="5.5" width="13" height="13" rx="3.5"/></svg></span><span>圆方</span></button>
            </div>
            <div class="ap-ctrl-line">
              <button type="button" class="step-btn" data-step="avatarSize:-1">−</button>
              <input type="range" id="rng-avatarSize" min="34" max="48" step="1"/>
              <button type="button" class="step-btn" data-step="avatarSize:1">+</button>
            </div>
          </div>
        </div>

        <div class="pane" data-pane="text">
          <div class="ap-pcard">
            <div class="ap-stats-row">
              <div class="ap-stat-cell"><b id="ap-m-size">16px</b><small>正文字号</small></div>
              <div class="ap-stat-cell"><b id="ap-m-lh">1.72</b><small>正文行高</small></div>
              <div class="ap-stat-cell"><b id="ap-m-w">96%</b><small>文本宽度</small></div>
            </div>
            <div class="ap-kicker"><span class="lbl">正文字号</span><span class="ap-hint" id="val-chatSize">16px</span></div>
            <div class="ap-ctrl-line">
              <button type="button" class="step-btn" data-step="chatSize:-0.5">−</button>
              <input type="range" id="rng-chatSize" min="12" max="22" step="0.5"/>
              <button type="button" class="step-btn" data-step="chatSize:0.5">+</button>
            </div>
            <div class="ap-kicker"><span class="lbl">正文行高</span><span class="ap-hint" id="val-chatLh">1.72</span></div>
            <div class="ap-ctrl-line">
              <button type="button" class="step-btn" data-step="chatLh:-0.02">−</button>
              <input type="range" id="rng-chatLh" min="1.4" max="2.2" step="0.02"/>
              <button type="button" class="step-btn" data-step="chatLh:0.02">+</button>
            </div>
            <div class="ap-sep"></div>
            <div class="ap-pair">
              <div>
                <span class="lbl">正文字重</span>
                <div class="seg" data-bind="chatWeight"><button type="button" data-val="400">常规</button><button type="button" data-val="450">适中</button><button type="button" data-val="500">加粗</button></div>
              </div>
              <div>
                <span class="lbl">首行缩进</span>
                <div class="seg" data-bind="chatIndent"><button type="button" data-val="0">关闭</button><button type="button" data-val="2">2 字</button></div>
              </div>
            </div>
            <div class="ap-kicker"><span class="lbl">正文字色</span></div>
            <div class="swatches" id="sw-chatColor"><button type="button" class="chip" data-auto="chatColor">默认</button><button type="button" class="sw" data-col="#f2f2f7" style="background:#f2f2f7"></button><button type="button" class="sw" data-col="#d1d1d6" style="background:#d1d1d6"></button><button type="button" class="sw" data-col="#ebe3d5" style="background:#ebe3d5"></button><button type="button" class="sw" data-col="#16161a" style="background:#16161a"></button><label class="color-pick" title="自定义颜色">+<input type="color" id="pick-chatColor"/></label></div>
          </div>

          <div class="ap-pcard">
            <div class="ap-kicker"><span class="lbl">文本宽度</span><span class="ap-hint" id="val-chatWidth">96%</span></div>
            <div class="ap-ctrl-line"><button type="button" class="step-btn" data-step="chatWidth:-2">−</button><input type="range" id="rng-chatWidth" min="70" max="100" step="2"/><button type="button" class="step-btn" data-step="chatWidth:2">+</button></div>
            <div class="ap-kicker"><span class="lbl">段落间距</span><span class="ap-hint" id="val-chatParaGap">0.75em</span></div>
            <div class="ap-ctrl-line"><button type="button" class="step-btn" data-step="chatParaGap:-0.05">−</button><input type="range" id="rng-chatParaGap" min="0.2" max="1.8" step="0.05"/><button type="button" class="step-btn" data-step="chatParaGap:0.05">+</button></div>
            <div class="ap-kicker"><span class="lbl">消息间距</span><span class="ap-hint" id="val-chatMesGap">14px</span></div>
            <div class="ap-ctrl-line"><button type="button" class="step-btn" data-step="chatMesGap:-2">−</button><input type="range" id="rng-chatMesGap" min="4" max="28" step="2"/><button type="button" class="step-btn" data-step="chatMesGap:2">+</button></div>
            <div class="ap-kicker"><span class="lbl">字间距</span><span class="ap-hint" id="val-chatLetterSpace">0.00em</span></div>
            <div class="ap-ctrl-line"><button type="button" class="step-btn" data-step="chatLetterSpace:-0.01">−</button><input type="range" id="rng-chatLetterSpace" min="-0.02" max="0.12" step="0.01"/><button type="button" class="step-btn" data-step="chatLetterSpace:0.01">+</button></div>
          </div>

          <div class="ap-pcard">
            <div class="ap-kicker"><span class="lbl">“” 对话引号样式</span><span class="ap-hint" id="ap-sum-quote">胶囊底色</span></div>
            <div class="seg ap-ovals c4" data-bind="qtPreset">
              <button type="button" data-val="pill"><span class="ov-cap"><svg viewBox="0 0 24 24"><rect x="4" y="8" width="16" height="8" rx="4"/></svg></span><span>胶囊</span></button>
              <button type="button" data-val="threads"><span class="ov-cap"><svg viewBox="0 0 24 24"><path d="M5 15h3m3 0h3m3 0h2M7 10h10"/></svg></span><span>虚线</span></button>
              <button type="button" data-val="pure"><span class="ov-cap"><svg viewBox="0 0 24 24"><path d="M6 12h12"/></svg></span><span>纯净</span></button>
              <button type="button" data-val="outline"><span class="ov-cap"><svg viewBox="0 0 24 24"><rect x="5" y="7" width="14" height="10" rx="2.5"/></svg></span><span>描边</span></button>
            </div>
            <div class="ap-sep"></div>
            <div class="ap-kicker">
              <span class="lbl">对话字号</span>
              <div style="display:flex;align-items:center;gap:6px">
                <button type="button" class="chip" id="btn-qtFollow">跟随正文</button>
                <span class="ap-hint" id="val-qtSize">15.5px</span>
              </div>
            </div>
            <div class="ap-ctrl-line"><button type="button" class="step-btn" data-step="qtSize:-0.5">−</button><input type="range" id="rng-qtSize" min="12" max="22" step="0.5"/><button type="button" class="step-btn" data-step="qtSize:0.5">+</button></div>
            <div class="row"><span class="lbl">对话字重</span><div style="display:flex;gap:6px;align-items:center"><div class="seg" data-bind="qtWeight" style="width:154px"><button type="button" data-val="400">400</button><button type="button" data-val="500">500</button><button type="button" data-val="600">600</button><button type="button" data-val="700">粗</button></div><button type="button" class="chip" id="btn-qtItalic">斜体</button></div></div>
            <span class="lbl">对话字色</span>
            <div class="swatches" id="sw-qtColor"><button type="button" class="chip" data-auto="qtColor">默认</button><button type="button" class="sw" data-col="#ffffff" style="background:#fff"></button><button type="button" class="sw" data-col="#b8b8c0" style="background:#b8b8c0"></button><button type="button" class="sw" data-col="#e6c89c" style="background:#e6c89c"></button><button type="button" class="sw" data-col="#a8c7fa" style="background:#a8c7fa"></button><button type="button" class="sw" data-col="#14161a" style="background:#14161a"></button><label class="color-pick" title="自定义对话字色">+<input type="color" id="pick-qtColor"/></label></div>
            <div class="row" id="row-qtBg"><span class="lbl">胶囊底色</span><div class="swatches" id="sw-qtBg"><button type="button" class="chip" data-auto="qtBg">默认</button><button type="button" class="sw" data-col="#2c2c30" style="background:#2c2c30"></button><button type="button" class="sw" data-col="#34302c" style="background:#34302c"></button><button type="button" class="sw" data-col="#f1f2f6" style="background:#f1f2f6"></button><button type="button" class="sw" data-col="#ebe6dc" style="background:#ebe6dc"></button><label class="color-pick" title="自定义胶囊底色">+<input type="color" id="pick-qtBg"/></label></div></div>
          </div>
        </div>

        <div class="pane" data-pane="sys">
          <div class="ap-pcard">
            <div class="ap-hero">
              <div class="ap-hero-txt">
                <strong>Grid Minimal · v3.12</strong>
                <small>轻量渲染 · 原生防冲突与发送动画已内置</small>
              </div>
              <span class="ap-hero-pill" style="pointer-events:none">设置</span>
            </div>
            <div>
              <div class="ap-set-row">
                <div class="ap-set-l">
                  <span class="ap-set-ico"><svg viewBox="0 0 24 24"><rect x="4" y="6" width="16" height="6" rx="3"/><path d="M7 16h10"/></svg></span>
                  <div class="ap-set-txt"><b>灵动岛顶栏</b><small>关闭后仅在下滑或菜单中呼出面板</small></div>
                </div>
                <button role="switch" type="button" class="switch" aria-label="灵动岛顶栏" data-option="header"></button>
              </div>
              <div class="ap-set-row">
                <div class="ap-set-l">
                  <span class="ap-set-ico"><svg viewBox="0 0 24 24"><path d="M12 5v14m-4-4 4 4 4-4M8 9l4-4 4 4"/></svg></span>
                  <div class="ap-set-txt"><b>底栏手势隐藏 / 呼出</b><small>底栏下滑隐藏输入框，底缘上滑重新呼出</small></div>
                </div>
                <button role="switch" type="button" class="switch" aria-label="底栏手势" data-option="inputGesture"></button>
              </div>
              <div class="ap-set-row">
                <div class="ap-set-l">
                  <span class="ap-set-ico"><svg viewBox="0 0 24 24"><path d="M12 3l7 4v5c0 5-3 8.5-7 9.5C8 20.5 5 17 5 12V7l7-4z"/></svg></span>
                  <div class="ap-set-txt"><b>阅读位置保护</b><small>防上滑加载历史及删除消息时页面乱跳</small></div>
                </div>
                <button role="switch" type="button" class="switch" aria-label="阅读位置保护" data-option="scrollGuard"></button>
              </div>
              <div class="ap-set-row">
                <div class="ap-set-l">
                  <span class="ap-set-ico"><svg viewBox="0 0 24 24"><path d="M4 9V5h4M20 9V5h-4M4 15v4h4M20 15v4h-4"/></svg></span>
                  <div class="ap-set-txt"><b>沉浸全屏延伸 (iOS)</b><small>启用 viewport-fit=cover 并同步上下安全区背景色</small></div>
                </div>
                <button role="switch" type="button" class="switch" aria-label="沉浸全屏延伸" data-option="fullBleed"></button>
              </div>
            </div>
          </div>

          <div class="ap-pcard">
            <div>
              <div class="ap-set-row">
                <div class="ap-set-l">
                  <span class="ap-set-ico"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><path d="M9 12h6"/></svg></span>
                  <div class="ap-set-txt"><b>减少动效</b><small>精简展开与切换过渡动画</small></div>
                </div>
                <button role="switch" type="button" class="switch" aria-label="减少动效" data-option="reduceMotion"></button>
              </div>
              <div class="ap-set-row">
                <div class="ap-set-l">
                  <span class="ap-set-ico"><svg viewBox="0 0 24 24"><path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/></svg></span>
                  <div class="ap-set-txt"><b>省电模式</b><small>降低高频视觉刷新以减少耗电</small></div>
                </div>
                <button role="switch" type="button" class="switch" aria-label="省电模式" data-option="lowPower"></button>
              </div>
            </div>
            <div class="ap-sep"></div>
            <div class="ap-kicker"><span class="lbl">设置面板入口</span></div>
            <div class="seg" data-bind="entryMode"><button type="button" data-val="float">加贴边按钮</button><button type="button" data-val="menu">仅顶栏 + 菜单</button></div>
          </div>

          <div class="footer-actions">
            <button type="button" class="icon-btn" id="restore-tt-theme">恢复原酒馆主题</button>
            <button type="button" class="icon-btn" id="reset-all">恢复默认外观</button>
          </div>
        </div>
      </div>
      <div class="ap-dots" id="ap-dots" aria-hidden="true"><i class="on"></i><i></i><i></i></div>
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
    const appearancePanel=$('#appearance'), appearanceHome=appearancePanel.parentElement;
    const profilePanel=$('#profile'), profileHome=profilePanel.parentElement;
    const holder = d.getElementById('top-settings-holder');
    const preset = d.getElementById('left-nav-panel');
    const apiPane = d.getElementById('rm_api_block');
    const scroll = preset?.querySelector('.scrollableInner');

    let expanded = false,
      libOpen = false,
      openMenu = '',
      lastOpenMenu = (()=>{try{return w.localStorage.getItem('ttgm_last_mod')||'preset';}catch(_){return 'preset';}})(),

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
        name: subject?.name || 'Winter Lover',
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

    const paths = {
      chev: 'm6 9 6 6 6-6',
      left: 'm15 18-6-6 6-6',
      right: 'm9 6 6 6-6 6',
      arrowR: 'M5 12h14m-6-6 6 6-6 6',
      back: 'm14 5-7 7 7 7',
      close: 'M6 6l12 12M18 6L6 18',
      edit: 'm4 16.5 11.8-11.8a1.6 1.6 0 0 1 2.3 0l1.2 1.2a1.6 1.6 0 0 1 0 2.3L7.5 20H4zM13.5 6.5l4 4',
      plus: 'M12 5v14M5 12h14',
      check: 'm4.5 12.5 4.8 4.8L19.5 7',
      refresh: 'M20 11a8 8 0 1 0 2 5.3M20 4v7h-7',
      cube: 'm12 2 8.5 4.8v9.6L12 21.2 3.5 16.4V6.8zM3.5 6.8 12 11.6l8.5-4.8M12 11.6v9.6',
      more: 'M12 5.5a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4zm0 5.3a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4zm0 5.3a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4z',
      moreH: 'M6 12a1.2 1.2 0 1 0 0 .1zm6 0a1.2 1.2 0 1 0 0 .1zm6 0a1.2 1.2 0 1 0 0 .1z',
      warn: 'M12 3 2 20h20zM12 9v5m0 3v.2',
      info: 'M12 7v.5m0 4V17M21 12a9 9 0 1 0-18 0 9 9 0 1 0 18 0',
      expand: 'M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7',
      key: 'm21 2-2 2m-7.6 7.6a6.5 6.5 0 1 1-5.3-5.3L15 5v3h3l3-3',
      // 10 Dock Module Linear Icons (modeled after Cupertino 浅色.json)
      sliders: 'M4 6h16M4 12h16M4 18h16',
      bolt: 'M9 3v6M15 3v6M6 9h12v3.5a6 6 0 0 1-12 0V9ZM12 18.5V21',
      sparkUser: 'M12 10.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM5.5 20c1.2-3.8 3.6-5.8 6.5-5.8s5.3 2 6.5 5.8',
      idCard: 'M3.5 5.5h17a1.5 1.5 0 0 1 1.5 1.5v10a1.5 1.5 0 0 1-1.5 1.5h-17A1.5 1.5 0 0 1 2 17V7a1.5 1.5 0 0 1 1.5-1.5ZM8.5 11.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM5.5 16c.6-1.8 1.7-2.8 3-2.8s2.4 1 3 2.8M14.5 9.5h4M14.5 13.5h3',
      book: 'M12 6c-2.4-2-5.8-2.4-8.5-.8v13.6c2.7-1.6 6.1-1.2 8.5.8 2.4-2 5.8-2.4 8.5-.8V5.2c-2.7-1.6-6.1-1.2-8.5.8Zm0 0v13.6',
      code: 'm8 8-4 4 4 4m8-8 4 4-4 4m-2-10-4 12',
      history: 'M3.5 12a8.5 8.5 0 1 0 2.5-6M3.5 4v4.5H8m4-1v4.8l3.2 1.8',
      palette: 'M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5v-13ZM8.5 9.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3ZM5 17l4.8-4.5 3.2 2.8 2.8-3.4L19 17',
      puzzle: 'M12 9.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4ZM7.4 18.8a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4ZM16.6 18.8a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4Z',
      gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm7.4 0a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.2a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.2a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3 1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.2a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8 1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.2a1.6 1.6 0 0 0-1.4 1Z',
    };
    const symbol = (key) => '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' + (paths[key] || '') + '"/></svg>';
    const native = (id) => d.getElementById(id);

    /* =========================================================
       2A. Memory-First SillyTavern & TauriTavern Module Bridges
       ========================================================= */
    let cachedOpenAiMod = null,
      openAiModPromise = null,
      cachedWorldInfoMod = null,
      worldInfoModPromise = null,
      cachedSecretsMap = null,
      secretsLoading = false;

    function resolveBaseHref() {
      for (const cand of [d?.baseURI, w.location?.href]) {
        if (typeof cand === 'string' && /^(?:https?|tauri|capacitor|app):\/\//i.test(cand)) return cand;
      }
      return '';
    }

    function primeOpenAiMod() {
      if (cachedOpenAiMod) return Promise.resolve(cachedOpenAiMod);
      if (w.__gridMockOpenAi) return Promise.resolve((cachedOpenAiMod = w.__gridMockOpenAi));
      const base = resolveBaseHref();
      if (!base) return Promise.resolve(null);
      openAiModPromise ||= import(new URL('scripts/openai.js', base).href)
        .then((m) => (cachedOpenAiMod = m || null))
        .catch(() => (openAiModPromise = null));
      return openAiModPromise;
    }

    function primeWorldInfoMod() {
      if (cachedWorldInfoMod) return Promise.resolve(cachedWorldInfoMod);
      if (w.__gridMockWorldInfo) return Promise.resolve((cachedWorldInfoMod = w.__gridMockWorldInfo));
      const base = resolveBaseHref();
      if (!base) return Promise.resolve(null);
      worldInfoModPromise ||= import(new URL('scripts/world-info.js', base).href)
        .then((m) => (cachedWorldInfoMod = m || null))
        .catch(() => (worldInfoModPromise = null));
      return worldInfoModPromise;
    }

    async function refreshSecretsMap() {
      if (w.__gridMockSecrets) return (cachedSecretsMap = w.__gridMockSecrets);
      if (secretsLoading || typeof w.fetch !== 'function') return cachedSecretsMap;
      secretsLoading = true;
      try {
        const headers = current().c?.getRequestHeaders?.() || { 'Content-Type': 'application/json' };
        const res = await w.fetch('/api/secrets/read', { method: 'POST', headers });
        if (res.ok) cachedSecretsMap = await res.json();
      } catch (_) {}
      secretsLoading = false;
      return cachedSecretsMap;
    }

    function triggerJqChange(el, val) {
      if (!el) return;
      if (val !== undefined) {
        if (el.type === 'checkbox') el.checked = Boolean(val);
        else el.value = String(val);
      }
      el.dispatchEvent(new w.Event('input', { bubbles: true }));
      el.dispatchEvent(new w.Event('change', { bubbles: true }));
      const jq = w.jQuery || w.$;
      if (typeof jq === 'function') {
        try {
          const $el = jq(el);
          if (val !== undefined && el.type !== 'checkbox') $el.val(String(val));
          $el.trigger('input').trigger('change');
        } catch (_) {}
      }
    }

    /* --- 1) Presets, Prompt Groups, Shelf & Complete Prompt Entry Engine --- */
    function cleanPresetName(raw) {
      return String(raw || '').replace(/\.(?:json|settings)$/i, '').trim();
    }

    function readPresetState(x) {
      const c = x.c || {};
      const oai = c.chatCompletionSettings || cachedOpenAiMod?.oai_settings || {};
      const pm = typeof c.getPresetManager === 'function' ? (c.getPresetManager('openai') || c.getPresetManager()) : null;
      const sel = native('settings_preset_openai');
      const entries = [];
      const seen = new Set();

      if (sel?.options?.length) {
        for (const opt of Array.from(sel.options)) {
          const name = cleanPresetName(opt.textContent || opt.label);
          if (!name || opt.value === 'gui' || seen.has(name)) continue;
          seen.add(name);
          entries.push({ name, value: String(opt.value) });
        }
      }
      if (!entries.length && pm) {
        const all = typeof pm.getAllPresets === 'function' ? pm.getAllPresets() : [];
        const listObj = typeof pm.getPresetList === 'function' ? pm.getPresetList('openai') : null;
        const nameMap = listObj?.preset_names && typeof listObj.preset_names === 'object' ? listObj.preset_names : {};
        for (const raw of Array.isArray(all) ? all : []) {
          const name = cleanPresetName(raw);
          if (!name || seen.has(name)) continue;
          seen.add(name);
          const val = typeof pm.findPreset === 'function' ? (pm.findPreset(raw) ?? pm.findPreset(name)) : (nameMap[raw] ?? name);
          entries.push({ name, value: String(val ?? name) });
        }
        if (!entries.length && nameMap) {
          for (const [k, v] of Object.entries(nameMap)) {
            const name = cleanPresetName(k);
            if (!name || seen.has(name)) continue;
            seen.add(name);
            entries.push({ name, value: String(v) });
          }
        }
      }
      if (!entries.length && cachedOpenAiMod?.openai_setting_names) {
        for (const [k, v] of Object.entries(cachedOpenAiMod.openai_setting_names)) {
          const name = cleanPresetName(k);
          if (!name || seen.has(name)) continue;
          seen.add(name);
          entries.push({ name, value: String(v) });
        }
      }

      let active = '';
      if (sel?.selectedOptions?.[0] && sel.selectedOptions[0].value !== 'gui') {
        active = cleanPresetName(sel.selectedOptions[0].textContent);
      }
      if (!active && typeof pm?.getSelectedPresetName === 'function') {
        active = cleanPresetName(pm.getSelectedPresetName());
      }
      if (!active && oai.preset_settings_openai && oai.preset_settings_openai !== 'gui') {
        active = cleanPresetName(oai.preset_settings_openai);
      }
      if (!active && entries[0]) active = entries[0].name;

      return { entries, active: active || 'Default', pm, sel, oai };
    }

    function activePresetLabel() {
      return readPresetState(current()).active;
    }

    async function selectPresetByName(targetName) {
      const x = current(),
        st = readPresetState(x),
        hit = st.entries.find((e) => e.name === targetName);
      if (!hit) return;

      if (typeof st.pm?.selectPreset === 'function') {
        await st.pm.selectPreset(hit.value);
      } else if (st.sel) {
        triggerJqChange(st.sel, hit.value);
      }

      schedulePanel();
    }


    function estimateTokens(txt) {
      const s = String(txt || '').trim();
      if (!s) return 0;
      let cjk = 0;
      for (let i = 0; i < s.length; i++) if (s.charCodeAt(i) > 0x2e80) cjk++;
      return Math.max(1, Math.round(cjk * 0.65 + (s.length - cjk) * 0.28));
    }


    /* --- 2) Complete Source-Aware API Engine (Full Vertex AI SA/Express + Custom + All Providers!) --- */
    const API_SOURCES = [
      { id: 'custom', fmt: 'openai_compat', label: '自定义 (兼容 OpenAI)', short: '兼容 OpenAI', modelField: 'custom_model', urlMode: 'custom_url', secretKey: 'api_key_custom' },
      { id: 'custom', fmt: 'gemini_generate_content', label: '兼容 Gemini (TT)', short: '兼容 Gemini', modelField: 'custom_model', urlMode: 'custom_url', secretKey: 'api_key_custom' },
      { id: 'custom', fmt: 'claude_messages', label: '兼容 Claude (TT)', short: '兼容 Claude', modelField: 'custom_model', urlMode: 'custom_url', secretKey: 'api_key_custom' },
      { id: 'vertexai', fmt: '', label: 'Google Vertex AI', short: 'Vertex AI', modelField: 'vertexai_model', urlMode: 'reverse_proxy', secretKey: 'api_key_vertexai' },
      { id: 'makersuite', fmt: '', label: 'Google AI Studio', short: 'AI Studio', modelField: 'google_model', urlMode: 'reverse_proxy', secretKey: 'api_key_makersuite' },
      { id: 'openrouter', fmt: '', label: 'OpenRouter', short: 'OpenRouter', modelField: 'openrouter_model', urlMode: 'none', secretKey: 'api_key_openrouter' },
      { id: 'claude', fmt: '', label: 'Claude (Anthropic)', short: 'Claude', modelField: 'claude_model', urlMode: 'reverse_proxy', secretKey: 'api_key_claude' },
      { id: 'openai', fmt: '', label: 'OpenAI 官方', short: 'OpenAI', modelField: 'openai_model', urlMode: 'reverse_proxy', secretKey: 'api_key_openai' },
      { id: 'deepseek', fmt: '', label: 'DeepSeek', short: 'DeepSeek', modelField: 'deepseek_model', urlMode: 'reverse_proxy', secretKey: 'api_key_deepseek' },
      { id: 'siliconflow', fmt: '', label: '硅基流动 SiliconFlow', short: 'SiliconFlow', modelField: 'siliconflow_model', urlMode: 'none', secretKey: 'api_key_siliconflow' },
      { id: 'xai', fmt: '', label: 'xAI Grok', short: 'Grok', modelField: 'xai_model', urlMode: 'reverse_proxy', secretKey: 'api_key_xai' },
      { id: 'moonshot', fmt: '', label: '月之暗面 Kimi', short: 'Kimi', modelField: 'moonshot_model', urlMode: 'reverse_proxy', secretKey: 'api_key_moonshot' },
    ];

    const VERTEX_REGIONS = ['global', 'us-central1', 'us-east5', 'europe-west1', 'europe-west4', 'asia-northeast1', 'asia-southeast1'];

    const POST_PROC_OPTS = [
      { id: '', label: '无后处理 (默认)' },
      { id: 'merge', label: '合并相同角色连续发言 (Merge)' },
      { id: 'merge_tools', label: '合并相同角色连续发言 (含工具)' },
      { id: 'semi', label: '半严格交替 (Semi-strict)' },
      { id: 'semi_tools', label: '半严格交替 (含工具)' },
      { id: 'strict', label: '严格交替 (Strict)' },
      { id: 'strict_tools', label: '严格交替 (含工具)' },
      { id: 'single', label: '单条用户消息 (Single)' },
    ];

    function readPostProcOptions() {
      const el = native('custom_prompt_post_processing');
      if (el?.options?.length) {
        const dyn = Array.from(el.options).filter((o) => !o.hidden).map((o) => ({
          id: String(o.value),
          label: POST_PROC_OPTS.find((p) => p.id === o.value)?.label || o.textContent.trim() || o.value,
        }));
        if (dyn.length) return dyn;
      }
      return POST_PROC_OPTS;
    }

    function getSourceSpec(src, fmt = '') {
      if (src === 'custom' && fmt) {
        const hit = API_SOURCES.find((s) => s.id === 'custom' && s.fmt === fmt);
        if (hit) return hit;
      }
      return API_SOURCES.find((s) => s.id === src) || {
        id: src || 'custom',
        fmt: '',
        label: src || '自定义',
        short: src || '自定义',
        modelField: (src || 'custom') + '_model',
        urlMode: 'reverse_proxy',
        secretKey: 'api_key_' + (src || 'custom'),
      };
    }

    function readSecretEntries(secretKey) {
      const raw = cachedSecretsMap?.[secretKey];
      if (Array.isArray(raw)) return raw;
      if (raw && typeof raw === 'object') return [raw];
      if (raw) return [{ id: 'default', label: String(raw), active: true }];
      return [];
    }

    function readLiveApiState(x) {
      const c = x.c || {};
      const oai = c.chatCompletionSettings || {};
      const pu = c.powerUserSettings || {};
      const rawSrc = String(oai.chat_completion_source || native('chat_completion_source')?.value || 'custom').trim();
      let source = rawSrc, fmt = String(oai.custom_api_format || '').trim();
      if (rawSrc.startsWith('custom_')) {
        source = 'custom';
        fmt = rawSrc.replace(/^custom_/, '');
      }
      if (source === 'custom' && !fmt) fmt = 'openai_compat';
      const spec = getSourceSpec(source, fmt);

      const url = spec.urlMode === 'custom_url'
        ? String(oai.custom_url ?? native('custom_api_url_text')?.value ?? '').trim()
        : spec.urlMode === 'reverse_proxy'
          ? String(oai.reverse_proxy ?? native('openai_reverse_proxy')?.value ?? '').trim()
          : '';
      const proxyPass = String(oai.proxy_password ?? native('openai_proxy_password')?.value ?? '');

      // Google Vertex AI specific full state (Screenshots 1 & 4!)
      const vertexAuthMode = String(oai.vertexai_auth_mode || native('vertexai_auth_mode')?.value || 'full').trim() === 'express' ? 'express' : 'full';
      const vertexRegion = String(oai.vertexai_region || native('vertexai_region')?.value || 'global').trim() || 'global';
      const vertexProjectId = String(oai.vertexai_express_project_id || native('vertexai_express_project_id')?.value || '').trim();

      const effectiveSecretKey = source === 'vertexai' && vertexAuthMode === 'full'
        ? 'vertexai_service_account_json'
        : spec.secretKey;

      const secList = readSecretEntries(effectiveSecretKey);
      const activeSec = secList.find((s) => s?.active) || secList[0] || null;

      const model = String(
        oai[spec.modelField] ||
        (source === 'custom' ? native('custom_model_id')?.value : '') ||
        d.querySelector(`#model_${source === 'makersuite' ? 'google' : source}_select`)?.value ||
        '',
      ).trim();

      const postProc = String(oai.custom_prompt_post_processing ?? native('custom_prompt_post_processing')?.value ?? '').trim();
      const autoConnect = Boolean(pu.auto_connect ?? native('auto_connect')?.checked);

      // Custom extra body/headers
      const includeBody = String(oai.custom_include_body ?? native('custom_include_body')?.value ?? '');
      const excludeBody = String(oai.custom_exclude_body ?? native('custom_exclude_body')?.value ?? '');
      const includeHeaders = String(oai.custom_include_headers ?? native('custom_include_headers')?.value ?? '');

      const cm = c.extensionSettings?.connectionManager || {};
      const rawProfiles = Array.isArray(cm.profiles) ? cm.profiles : [];
      const rawTargets = Array.isArray(cm.modelTargets) ? cm.modelTargets : [];
      const profiles = [];
      const seenNames = new Set();

      for (const p of rawProfiles) {
        if (!p?.id || !p?.name) continue;
        seenNames.add(p.name);
        profiles.push({
          kind: 'profile',
          id: String(p.id),
          selectVal: 'profile:' + p.id,
          name: String(p.name),
          api: String(p.api || 'custom'),
          fmt: String(p['custom-api-format'] || ''),
          url: String(p['api-url'] || ''),
          model: String(p.model || ''),
          secretId: String(p['secret-id'] || p.secretRef?.id || ''),
          postProc: String(p['prompt-post-processing'] || ''),
          raw: p,
        });
      }
      for (const t of rawTargets) {
        if (!t?.id || !t?.name || seenNames.has(t.name)) continue;
        profiles.push({
          kind: 'modelTarget',
          id: String(t.id),
          selectVal: 'modelTarget:' + t.id,
          name: String(t.name),
          api: String(t.api || 'custom'),
          fmt: String(t['custom-api-format'] || ''),
          url: String(t['api-url'] || ''),
          model: String(t.model || ''),
          secretId: String(t.secretRef?.id || ''),
          postProc: '',
          raw: t,
        });
      }
      const cpSel = native('connection_profiles');
      if (cpSel?.options?.length && !profiles.length) {
        for (const o of Array.from(cpSel.options)) {
          const nm = o.textContent.trim();
          if (!o.value || !nm || /^<none>$/i.test(nm)) continue;
          profiles.push({ kind: 'dom', id: o.value, selectVal: o.value, name: nm, api: source, fmt, url: '', model: '', secretId: '', postProc: '' });
        }
      }

      const selected=cpSel?.options?.length ? cpSel.value :
        (cm.selectedItem?.kind==='modelTarget'?'modelTarget:'+cm.selectedItem.id:cm.selectedProfile ?? cm.selectedItem?.id);
      const activeProfile=profiles.find(p=>p.selectVal===selected) || profiles.find(p=>p.id===selected) || null;

      return {
        source,
        fmt,
        spec,
        url,
        proxyPass,
        vertexAuthMode,
        vertexRegion,
        vertexProjectId,
        effectiveSecretKey,
        model,
        postProc,
        autoConnect,
        includeBody,
        excludeBody,
        includeHeaders,
        profiles,
        activeProfile,
        secList,
        activeSec,
        oai,
        pu,
        cm,
      };
    }

    function profileOption(select,profile) {
      return Array.from(select?.options||[]).find(o=>o.value===profile.selectVal || o.value===profile.id);
    }

    async function applyNativeConnectionProfile(key) {
      const x=current(), st=readLiveApiState(x);
      const p=st.profiles.find(it=>it.selectVal===key);
      if(key!=='__none__' && !p) return showError('找不到该配置，请重新打开配置库');
      islUI.editingKeyOpen=false;
      islUI.apiStatus='';
      const select=native('connection_profiles');
      const opt=p?profileOption(select,p):null;
      renderFloatMenu(x);
      if(select && (opt || !p)){
        // The native change handler applies the entire profile, including its preset and credentials.
        select.value=opt?.value||'';
        select.dispatchEvent(new w.Event('change',{bubbles:true}));
        schedulePanel();
        return;
      }
      if(p){
        const source=x.c?.CONNECT_API_MAP?.[p.api]?.source || p.api;
        if(!API_SOURCES.some(s=>s.id===source)) return showError('请在酒馆连接管理器中切换该来源');
        await writeLiveApiFields({
          source,fmt:source==='custom'?(p.fmt||'openai_compat'):'',
          url:p.url || (source==='custom'?'':undefined),
          model:p.model||undefined,postProc:p.postProc,secretId:p.secretId||undefined,
        },true);
      }
      st.cm.selectedProfile=p?.kind==='profile'?p.id:null;
      st.cm.selectedItem=p?{kind:p.kind,id:p.id}:null;
      x.c?.saveSettingsDebounced?.();
      if(p) pushIslandToast('mint','已切换配置 · '+p.name,2000);
      schedulePanel();
    }

    // Edit a library record in place. No input here is bound to live API controls.
    function editSavedProfile(button) {
      const key=button.dataset.cmEdit, card=button.closest('.api-prof-card');
      const st=readLiveApiState(current()), p=st.profiles.find(it=>it.selectVal===key);
      if(!p?.raw) return showError('找不到该配置');
      const field=(label,name,value)=>`<label class="api-field"><span class="api-lbl">${label}</span>
        <input class="isl-input" name="${name}" value="${escHtml(value)}" autocomplete="off" ${name==='name'?'required':''}></label>`;
      const form=d.createElement('form');
      form.className='api-subbox api-profile-editor';
      form.innerHTML=field('配置名','name',p.name)+field('模型','model',p.model)+field('端点 URL','url',p.url)+
        `<div class="api-footer"><button type="button" class="api-btn-sec">取消</button><button type="submit" class="api-btn-pri">保存修改</button></div>`;
      form.dataset.key=key;
      card.querySelector('.api-prof-strip').hidden=card.querySelector('.api-prof-cta').hidden=true;
      card.append(form);
      form.querySelector('.api-btn-sec').onclick=()=>{
        const container=form.parentElement;
        form.remove();
        container.querySelector('.api-prof-strip').hidden=container.querySelector('.api-prof-cta').hidden=false;
        container.querySelector('[data-cm-edit]').focus({preventScroll:true});
      };
      form.onsubmit=e=>{
        e.preventDefault();
        const x=current(), live=readLiveApiState(x);
        const target=live.profiles.find(it=>it.selectVal===key);
        if(!target?.raw || target.raw!==p.raw) return showError('配置已变化，请重新打开');
        const name=form.elements.namedItem('name').value.trim();
        if(!name || live.profiles.some(it=>it.selectVal!==key && it.name===name)) return showError('配置名不能为空或重复');
        const model=form.elements.namedItem('model').value.trim(), url=form.elements.namedItem('url').value.trim();
        target.raw.name=name;
        if(model!==p.model) target.raw.model=model;
        if(url!==p.url) target.raw['api-url']=url;
        const option=profileOption(native('connection_profiles'),target);
        if(option) option.textContent=name;
        x.c.saveSettingsDebounced?.();
        form.remove();
        refreshPanel();
        pushIslandToast('mint','已保存配置 · '+name,1800);
      };
      form.scrollIntoView({block:'nearest'});
    }

    function deleteSavedProfile(key) {
      const x=current(),st=readLiveApiState(x),cm=st.cm;
      const p=st.profiles.find(it=>it.selectVal===key);
      if(!p?.raw || !w.confirm('删除配置「'+p.name+'」？')) return;
      const list=p.kind==='modelTarget'?cm.modelTargets:cm.profiles;
      const index=list?.indexOf(p.raw);
      if(!(index>=0)) return;
      list.splice(index,1);
      const select=native('connection_profiles');
      const option=profileOption(select,p);
      if(option?.selected) select.value='';
      option?.remove();
      if(cm.selectedItem?.id===p.id && cm.selectedItem.kind===p.kind) cm.selectedItem=null;
      if(p.kind==='profile' && cm.selectedProfile===p.id) cm.selectedProfile=null;
      x.c.saveSettingsDebounced?.();
      refreshPanel();
    }


    async function writeLiveApiFields(patch = {}, triggerConnect = false) {
      const x = current(),
        oai = x.c?.chatCompletionSettings || {},
        cur = readLiveApiState(x);
      const nextSrc = patch.source ?? cur.source;
      const nextFmt = nextSrc === 'custom' ? (patch.fmt ?? (cur.fmt || 'openai_compat')) : '';
      const spec = getSourceSpec(nextSrc, nextFmt);

      const mainSel = native('main_api');
      if (mainSel && mainSel.value !== 'openai') triggerJqChange(mainSel, 'openai');

      oai.chat_completion_source = nextSrc;
      if (nextSrc === 'custom') oai.custom_api_format = nextFmt;

      const srcSel = native('chat_completion_source');
      if (srcSel) {
        const variantVal = nextSrc === 'custom' && nextFmt !== 'openai_compat' ? `custom_${nextFmt}` : nextSrc;
        const targetVal = Array.from(srcSel.options || []).some((o) => o.value === variantVal) ? variantVal : nextSrc;
        if (srcSel.value !== targetVal) triggerJqChange(srcSel, targetVal);
      }

      if (patch.vertexAuthMode !== undefined) {
        oai.vertexai_auth_mode = patch.vertexAuthMode;
        if (native('vertexai_auth_mode')) triggerJqChange(native('vertexai_auth_mode'), patch.vertexAuthMode);
      }
      if (patch.vertexRegion !== undefined) {
        oai.vertexai_region = patch.vertexRegion;
        if (native('vertexai_region')) triggerJqChange(native('vertexai_region'), patch.vertexRegion);
      }
      if (patch.vertexProjectId !== undefined) {
        oai.vertexai_express_project_id = patch.vertexProjectId;
        if (native('vertexai_express_project_id')) triggerJqChange(native('vertexai_express_project_id'), patch.vertexProjectId);
      }

      if (patch.url !== undefined) {
        if (spec.urlMode === 'custom_url') {
          oai.custom_url = patch.url;
          if (native('custom_api_url_text')) triggerJqChange(native('custom_api_url_text'), patch.url);
        } else if (spec.urlMode === 'reverse_proxy') {
          oai.reverse_proxy = patch.url;
          if (native('openai_reverse_proxy')) triggerJqChange(native('openai_reverse_proxy'), patch.url);
        }
      }
      if (patch.proxyPass !== undefined) {
        oai.proxy_password = patch.proxyPass;
        if (native('openai_proxy_password')) triggerJqChange(native('openai_proxy_password'), patch.proxyPass);
      }
      if (patch.includeBody !== undefined) {
        oai.custom_include_body = patch.includeBody;
        if (native('custom_include_body')) triggerJqChange(native('custom_include_body'), patch.includeBody);
      }
      if (patch.excludeBody !== undefined) {
        oai.custom_exclude_body = patch.excludeBody;
        if (native('custom_exclude_body')) triggerJqChange(native('custom_exclude_body'), patch.excludeBody);
      }
      if (patch.includeHeaders !== undefined) {
        oai.custom_include_headers = patch.includeHeaders;
        if (native('custom_include_headers')) triggerJqChange(native('custom_include_headers'), patch.includeHeaders);
      }

      if (patch.model !== undefined) {
        oai[spec.modelField] = patch.model;
        if (nextSrc === 'custom' && native('custom_model_id')) triggerJqChange(native('custom_model_id'), patch.model);
        const mSel = d.querySelector(`#model_${nextSrc === 'makersuite' ? 'google' : nextSrc}_select`);
        if (mSel && patch.model) {
          if (!Array.from(mSel.options).some((o) => o.value === patch.model)) mSel.append(new w.Option(patch.model, patch.model));
          triggerJqChange(mSel, patch.model);
        }
      }

      if (patch.postProc !== undefined) {
        oai.custom_prompt_post_processing = patch.postProc;
        if (native('custom_prompt_post_processing')) triggerJqChange(native('custom_prompt_post_processing'), patch.postProc);
      }

      const secretKey = nextSrc === 'vertexai' && (patch.vertexAuthMode ?? cur.vertexAuthMode) === 'full'
        ? 'vertexai_service_account_json'
        : spec.secretKey;

      if (patch.secretId && secretKey) {
        if (w.__gridMockSecrets?.[secretKey]) {
          for (const s of w.__gridMockSecrets[secretKey]) s.active = s.id === patch.secretId;
        } else if (typeof w.fetch === 'function') {
          try {
            const headers = x.c?.getRequestHeaders?.() || { 'Content-Type': 'application/json' };
            await w.fetch('/api/secrets/rotate', {
              method: 'POST',
              headers,
              body: JSON.stringify({ key: secretKey, id: patch.secretId }),
            });
            await refreshSecretsMap();
          } catch (_) {}
        }
      }

      x.c?.saveSettingsDebounced?.();
      if (triggerConnect) await testAndFetchModels(false);
    }

    async function validateAndSaveVertexServiceAccount(rawJson) {
      const trimmed = String(rawJson || '').trim();
      if (!trimmed) return showError('请先粘贴或上传 Service Account JSON');
      let parsed;
      try {
        parsed = JSON.parse(trimmed);
      } catch (_) {
        return showError('JSON 格式解析失败，请检查括号完整性');
      }
      const req = ['type', 'project_id', 'private_key', 'client_email'];
      const missing = req.filter((f) => !parsed?.[f]);
      if (missing.length) return showError(`缺少必要字段: ${missing.join(', ')}`);
      if (parsed.type !== 'service_account') return showError('type 必须为 service_account');

      const label = `${parsed.client_email}`;
      if (w.__gridMockSecrets) {
        w.__gridMockSecrets.vertexai_service_account_json = [
          { id: 'sa_' + Date.now().toString(36), label: `密钥已保存 (${label})`, active: true },
        ];
        cachedSecretsMap = w.__gridMockSecrets;
      } else if (typeof w.fetch === 'function') {
        try {
          const headers = current().c?.getRequestHeaders?.() || { 'Content-Type': 'application/json' };
          const res = await w.fetch('/api/secrets/write', {
            method: 'POST',
            headers,
            body: JSON.stringify({ key: 'vertexai_service_account_json', value: trimmed, label }),
          });
          if (!res.ok) return showError('写入酒馆密钥保险箱失败');
          await refreshSecretsMap();
        } catch (_) {
          return showError('网络请求失败，未能保存 JSON');
        }
      }
      if (native('vertexai_service_account_json')) {
        native('vertexai_service_account_json').value = trimmed;
        native('vertexai_validate_service_account')?.click();
      }
      await writeLiveApiFields({ vertexAuthMode: 'full' });
      islUI.editingKeyOpen = false;
      islUI.apiStatus = `✓ 服务账号已验证 (${parsed.project_id})`;
      pushIslandToast('mint', islUI.apiStatus, 2400);
      refreshPanel();
    }

    async function saveOrCreateConnectionProfile(asNew = false, customName = '') {
      const x = current(),
        st = readLiveApiState(x);
      if (!x.c) return;
      x.c.extensionSettings ||= {};
      const cm = (x.c.extensionSettings.connectionManager ||= { profiles: [], selectedProfile: null });
      cm.profiles = Array.isArray(cm.profiles) ? cm.profiles : [];

      const name = customName.trim() || (!asNew && st.activeProfile ? st.activeProfile.name : `${st.spec.short} · ${(st.model || '配置').slice(0, 16)}`);
      const id = !asNew && st.activeProfile?.kind === 'profile' ? st.activeProfile.id : 'grid_cm_' + Date.now().toString(36);
      const record = {
        id,
        mode: 'cc',
        name,
        api: st.source,
        model: st.model,
        ...(st.source === 'custom' ? { 'custom-api-format': st.fmt || 'openai_compat' } : {}),
        ...(st.url ? { 'api-url': st.url } : {}),
        ...(st.activeSec?.id && st.activeSec.id !== 'default' ? { 'secret-id': st.activeSec.id } : {}),
        ...(st.postProc ? { 'prompt-post-processing': st.postProc } : {}),
      };

      const idx = cm.profiles.findIndex((p) => p && p.id === id);
      if (idx >= 0) cm.profiles[idx] = { ...cm.profiles[idx], ...record };
      else cm.profiles.unshift(record);
      cm.selectedProfile = id;
      cm.selectedItem = { kind: 'profile', id };

      const cpSel = native('connection_profiles');
      if (cpSel) {
        const val = Array.from(cpSel.options).some((o) => o.value.startsWith('profile:')) ? 'profile:' + id : id;
        let opt = Array.from(cpSel.options).find((o) => o.value === val || o.value === id);
        if (!opt) {
          opt = new w.Option(name, val);
          cpSel.append(opt);
        } else opt.textContent = name;
        cpSel.value = opt.value;
      }

      x.c.saveSettingsDebounced?.();
      pushIslandToast('mint', asNew ? `已新建配置 · ${name}` : `已更新配置 · ${name}`, 2100);
      schedulePanel();
    }

    function readAvailableModelsForSource(st) {
      const mSel = d.querySelector(`#model_${st.source === 'makersuite' ? 'google' : st.source}_select`);
      const domOpts = mSel?.options?.length
        ? Array.from(mSel.options).map((o) => o.value).filter((v) => v && v !== 'OR_Website')
        : [];
      const defaults = st.source === 'vertexai' || st.source === 'makersuite'
        ? ['gemini-2.5-pro', 'gemini-2.5-flash', 'gemini-3-pro-preview', 'gemini-4-argon', 'claude-sonnet-4@20250514']
        : st.source === 'claude'
          ? ['claude-sonnet-4-20250514', 'claude-3-7-sonnet-20250219', 'claude-3-5-haiku-20241022']
          : [];
      const merged = [...new Set([...(islUI.fetchedModels || []), ...domOpts, ...defaults, ...(st.model ? [st.model] : [])])];
      return merged;
    }

    async function testAndFetchModels(openPicker = false, sendTestMsg = false) {
      const x = current(),
        st = readLiveApiState(x);
      islUI.apiConnecting = true;
      schedulePanel();

      if (w.__gridMockModels) {
        islUI.fetchedModels = w.__gridMockModels;
        islUI.apiStatus = sendTestMsg ? `✓ 测试消息回复正常 (${st.model || 'OK'})` : `✓ 已连接 · ${st.model || '就绪'}`;
        islUI.apiConnecting = false;
        if (openPicker) openFloatMenu('api-models');
        else pushIslandToast('mint', islUI.apiStatus, 2200);
        schedulePanel();
        return;
      }

      if (sendTestMsg && native('send_test_message_button')) {
        islUI.apiConnecting = false;
        native('send_test_message_button').click();
        schedulePanel();
        return;
      }

      let models = [];
      let ok = false;
      if (typeof w.fetch === 'function') {
        try {
          const headers = x.c?.getRequestHeaders?.() || { 'Content-Type': 'application/json' };
          const body = {
            chat_completion_source: st.source,
            reverse_proxy: st.spec.urlMode === 'reverse_proxy' ? st.url : '',
            proxy_password: st.proxyPass || '',
            ...(st.source === 'custom' ? { custom_url: st.url, custom_api_format: st.fmt || 'openai_compat' } : {}),
            ...(st.source === 'vertexai' ? {
              vertexai_auth_mode: st.vertexAuthMode,
              vertexai_region: st.vertexRegion,
              vertexai_express_project_id: st.vertexProjectId,
            } : {}),
            ...(st.activeSec?.id && st.activeSec.id !== 'default' ? { secret_id: st.activeSec.id } : {}),
          };
          const endpoint = sendTestMsg ? '/api/backends/chat-completions/generate' : '/api/backends/chat-completions/status';
          const payload = sendTestMsg
            ? { ...body, model: st.model, messages: [{ role: 'user', content: 'Hi' }], max_tokens: 8, stream: false }
            : body;
          const res = await w.fetch(endpoint, { method: 'POST', headers, body: JSON.stringify(payload) });
          if (res.ok) {
            ok = true;
            const data = await res.json().catch(() => ({}));
            const arr = Array.isArray(data?.data) ? data.data : Array.isArray(data?.data?.data) ? data.data.data : [];
            models = arr.map((m) => String(typeof m === 'string' ? m : m?.id || m?.name || '')).filter(Boolean);
          }
        } catch (_) {}
      }
      if (!sendTestMsg) native('api_button_openai')?.click();

      const fallbackPool = readAvailableModelsForSource(st);
      if (!models.length && fallbackPool.length) {
        models = fallbackPool;
        if (st.activeSec) ok = true;
      }

      islUI.apiConnecting = false;
      if (models.length) islUI.fetchedModels = models;
      islUI.apiStatus = ok
        ? (sendTestMsg ? `✓ 测试消息验证通过 (${st.model})` : `✓ 已连接 (${models.length || 1} 模型)`)
        : '连接未通过，请检查凭证或区域设置';
      if (openPicker) openFloatMenu('api-models');
      else pushIslandToast(ok ? 'mint' : 'rose', islUI.apiStatus, 2400);
      schedulePanel();
    }

    /* =========================================================
       2B. Resident Pill State & Character-Preset Auto-Sync
       ========================================================= */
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
      if (libOpen) return pageShown === 'appearance' ? '外观' : '归档';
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

    function resolveCharThumbUrl(c, avatarFile) {
      if (!avatarFile || avatarFile === 'none') return '';
      if (/^(?:https?:|data:|blob:|\/)/i.test(avatarFile)) return avatarFile;
      return '/characters/' + encodeURIComponent(avatarFile);
    }

    function resolvePersonaThumbUrl(c, personaId) {
      if (!personaId) return '';
      if (/^(?:https?:|data:|blob:|\/)/i.test(personaId)) return personaId;
      return '/User Avatars/' + encodeURIComponent(personaId);
    }

    function upgradeChatAvatarsHD() {
      const imgs = d.querySelectorAll('#chat .mes .avatar img[src*="thumbnail"]');
      for (const img of imgs) {
        if (img.dataset.gridHdTried) continue;
        const orig = img.getAttribute('src') || '';
        const m = orig.match(/[?&]type=(avatar|persona)&file=([^&]+)/i);
        if (!m) continue;
        img.dataset.gridHdTried = '1';
        const file = decodeURIComponent(m[2]);
        const hd = m[1].toLowerCase() === 'persona'
          ? '/User Avatars/' + encodeURIComponent(file)
          : '/characters/' + encodeURIComponent(file);
        img.addEventListener('error', () => {
          if (img.getAttribute('src') !== orig) img.setAttribute('src', orig);
        }, { once: true });
        img.setAttribute('src', hd);
      }
    }

    let typing = false,
      doneInfo = null,
      toastInfo = null,
      lastSlotSig = '',
      idleAltSlot = false,
      lastSyncedBindToken = '';

    function renderIslandState(animate = true) {
      if (dead || !cfg.header) return;
      const x = current(),
        page = getOpenPageLabel(),
        name = x.key ? x.name + ' · ' + x.user : 'Winter Lover',
        clock = cfg.lowPower ? '' : new Date().toTimeString().slice(0, 5),
        st = computeChatStats(x);

      if (openMenu) updateEar(x);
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
        detail = typing ? '对方正在输入中' : name;
      } else if (typing) {
        stateName = 'typing';
        if (cfg.islandStyle === 'podcast') {
          title = '对方正在输入中..';
          detail = '';
        } else if (cfg.islandStyle === 'minimal') {
          title = x.key ? x.name : 'Winter Lover';
          detail = 'Typing...';
        } else {
          title = cfg.islandStyle === 'compact' ? '正在输入...' : x.name;
          detail = '对方正在输入中';
        }
      } else if (doneInfo) {
        stateName = 'done';
        tone = 'mint';
        glyph = 'check';
        if (cfg.islandStyle === 'podcast') {
          title = 'Winter Lover';
          detail = clock;
        } else if (cfg.islandStyle === 'minimal') {
          title = x.key ? x.name : 'Winter Lover';
          detail = 'Online';
        } else {
          title = '回复完成';
          detail = doneInfo.floor + ' 楼  ·  ' + fmtNum(doneInfo.chars) + ' 字';
        }
      } else if (cfg.islandStyle === 'podcast') {
        title = 'Winter Lover';
        detail = clock;
      } else if (cfg.islandStyle === 'minimal') {
        title = x.key ? x.name : 'Winter Lover';
        detail = 'Online';
      } else if (idleAltSlot && x.key) {
        sizeMode = 'wide';
        title = [st.floors + ' 楼', st.tokenText || st.wordsText].filter(Boolean).join(' · ');
        detail = activePresetLabel() || clock;
      } else if (cfg.islandStyle === 'compact' && x.key) {
        title = x.name;
      }

      root.toggleAttribute('data-grid-generating', typing);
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
       2C. 100% Native-Free 10-Module Detached Dock Architecture
       - Dock Page 1 (5 Orbs): 预设 · API · 角色 · 人设 · 世界书
       - Dock Page 2 (5 Orbs): 正则 · 记录 · 外观 · 扩展 · 系统
       ========================================================= */
    const MODULES = [
      { id: 'preset', title: '预设', icon: 'sliders', page: 0, tabs: ['条目', '参数', '高级'] },
      { id: 'api', title: 'API', icon: 'bolt', page: 0, tabs: ['连接', '配置库'] },
      { id: 'char', title: '角色', icon: 'sparkUser', page: 0, tabs: ['设定', '详情', '角色库'] },
      { id: 'persona', title: '人设', icon: 'idCard', page: 0, tabs: ['当前', '人设库'] },
      { id: 'world', title: '世界书', icon: 'book', page: 0, tabs: ['速览', '书库', '条目'] },
      { id: 'regex', title: '正则 · 快回', icon: 'code', page: 1, tabs: ['正则', '快回'] },
      { id: 'records', title: '记录', icon: 'history', page: 1, tabs: [] },
      { id: 'style', title: 'Grid 外观与排版', icon: 'palette', page: 1, tabs: [] },
      { id: 'ext', title: '扩展中心', icon: 'puzzle', page: 1, tabs: ['设置', '工具'] },
      { id: 'sys', title: '系统与格式', icon: 'gear', page: 1, tabs: ['通用', '格式', '背景'] },
    ];
    const decks = MODULES.map((m) => m.id);

    const islUI = {
      sub: { preset: 0, api: 0, char: 0, persona: 0, world: 0, regex: 0, records: 0, style: 0, ext: 0, sys: 0 },
      deep: { preset: false, api: false, char: false, persona: false, world: false, regex: false, records: false, style: false, ext: false, sys: false },
      dockPage: 0,
      dockSlideDir: '',
      slideDir: '',
      floatMenu: '',
      floatQuery: '',
      fileCallback: null,
      // API
      apiConnecting: false,
      apiStatus: '',
      fetchedModels: [],
      editingKeyOpen: false,
      proxyOpen: false,
      extraParamsOpen: false,


      // Records
      recMonthOffset: 0,
      expandedChatId: '',
      scrollPos: {},
      // Char
      greetIdx: 0,
      greetCharKey: '',
      charEditField: 'description',
      charEditingDesc: false,
      charQuery: '',
      charSearchOpen: false,
      charFilter: 'all',
      // Persona
      editingPersonaId: '',
      personaEditingDesc: false,
      personaReturnSub: 0,
      personaGroup: '',
      personaQuery: '',
      // Worldbook
      activeBookName: '',
      loadedBookName: '',
      loadedBookData: null,
      loadingBook: '', failedBook: '',
      editingLoreUid: '',
      editingVaultId: '',
      wbEditReturnSub: null,
      wbEditBookName: '',
      worldQuery: '',
      wbOverviewQuery: '',
      wbEntryFilter: 'all',
      wbLibFilter: 'all',
      wbExpandedLibBook: '',
      wbExpandedBooks: [],
      wbExpandedInit: false,
      wbFoldFolders: false,
      wbFoldVault: false,
      worldSortBook: '',
      worldSortOrder: [],
      wbEntryMulti: false,
      wbEntrySelected: [],
      wbLibMulti: false,
      wbLibSelected: [],
      // Regex & QR
      regexScope: 'preset',
      editingRegexId: '',
      // Records
      chatSessions: [],
      chatSessionsToken: '',
      chatQuery: '',

    };

    let panelFrame = 0,
      releaseTimer = 0;

    function loadCharPresetBindings() {
      try {
        const r = JSON.parse(w.localStorage.getItem(CHAR_PRESET_BIND_KEY) || '{}');
        return r && typeof r === 'object' ? r : {};
      } catch (_) {
        return {};
      }
    }
    function saveCharPresetBindings(m) {
      try { w.localStorage.setItem(CHAR_PRESET_BIND_KEY, JSON.stringify(m)); } catch (_) {}
    }
    function getBoundPresetForKey(k) {
      return k ? String(loadCharPresetBindings()[k] || '').trim() : '';
    }
    function syncBoundPresetForActiveChat(x) {
      if (!x.key || x.token === lastSyncedBindToken) return;
      lastSyncedBindToken = x.token;
      const target = getBoundPresetForKey(x.key);
      if (target && activePresetLabel() !== target) {
        selectPresetByName(target);
      }
    }

    /* --- Persona & Character Helpers --- */
    function readPersonasState(x) {
      const pu = x.c?.powerUserSettings || w.power_user || {};
      const personas = pu.personas && typeof pu.personas === 'object' ? pu.personas : {};
      const descs = pu.persona_descriptions && typeof pu.persona_descriptions === 'object' ? pu.persona_descriptions : {};
      const domSelected = d.querySelector('#user_avatar_block .avatar-container.selected')?.getAttribute('data-avatar-id') || '';
      const activeId = String(personaApi?.user_avatar || x.c?.user_avatar || w.user_avatar || pu.user_avatar || domSelected || '').trim();
      const charAvatar = String(x.subject?.avatar || '').trim();

      const ids = new Set([...Object.keys(personas), ...Object.keys(descs)]);
      for (const node of d.querySelectorAll('#user_avatar_block .avatar-container[data-avatar-id]')) {
        ids.add(node.getAttribute('data-avatar-id'));
      }
      const list = [];
      for (const id of ids) {
        if (!id) continue;
        const rec = descs[id] || {};
        const name = String(personas[id] || x.user || id.replace(/\.[^.]+$/, '')).trim();
        const title = String(rec.title || '').trim();
        const description=String(rec.description??'');
        const conns = Array.isArray(rec.connections) ? rec.connections : [];
        const boundToChar = Boolean(charAvatar && conns.some((c) => c?.type === 'character' && c.id === charAvatar));
        list.push({
          id,
          name,
          title,
          role:Number(rec.role??0),
          description,
          position: Number(rec.position ?? 0),
          depth: Number(rec.depth ?? 2),
          boundToChar,
          isDefault: pu.default_persona === id,
          active: id === activeId,
          thumb: resolvePersonaThumbUrl(x.c, id),
        });
      }
      if (!list.length) {
        list.push({ id: activeId || 'default.png', name: x.user || '我', title: '', description: '', position: 0, depth: 2, boundToChar: false, isDefault: true, active: true, thumb: '' });
      }
      list.sort((a, b) => {
        const byName = a.name.localeCompare(b.name, 'zh-Hans-CN', { numeric: true, sensitivity: 'base' });
        if (byName !== 0) return byName;
        const byTitle = a.title.localeCompare(b.title, 'zh-Hans-CN', { numeric: true, sensitivity: 'base' });
        if (byTitle !== 0) return byTitle;
        return a.id.localeCompare(b.id);
      });
      return { list, activeId: activeId || list[0].id, pu };
    }


    let personaApi, personaLoading, newPersona=null, personaBusy=false;
    const photoStamp=new Map();
    const loadPeople=()=>personaLoading ||= import(new URL('scripts/personas.js',resolveBaseHref()).href)
      .then(mod=>personaApi=mod).catch(()=>{personaLoading=null;return null;});
    const photo=(url,key)=>{
      const time=photoStamp.get(key);
      return escHtml(!time || /^(blob:|data:)/.test(url)?url:url+(url.includes('?')?'&':'?')+'grid='+time);
    };
    function portrait(person,kind='persona',small=false) {
      const id=person.id||person.avatar||'', url=person.thumb;
      const visual=`<span class="portrait"><span>${escHtml(Array.from(person.name||'＋')[0])}</span>${url?`<img src="${photo(url,id)}" alt="" onerror="this.remove()">`:''}</span>`;
      return small?visual:`<button type="button" class="profile-photo ${kind}" data-photo="${kind}" data-key="${escHtml(id)}" aria-label="更换${kind==='char'?'角色':'人设'}头像">${visual}</button>`;
    }
    function chooseAvatar(btn) {
      const id=btn.dataset.key, char=btn.dataset.photo==='char';
      if(!id && newPersona) return $('#draft-photo')?.click();
      const input=native(char?'add_avatar_button':'avatar_upload_file');
      if(!input || !id) return showError('未找到头像上传控件');
      if(char) {
        if(current().subject?.avatar!==id || (native('avatar_url_pole')?.value && native('avatar_url_pole').value!==id)) return showError('请等待角色加载完成');
      } else {
        const field=native('avatar_upload_overwrite');
        if(!field) return showError('无法确认人设头像');
        field.value=id;
      }
      input.value='';
      const selected=()=>{
        input.removeEventListener('cancel',cancel);
        if(!input.files?.length) return;
        const img=btn.querySelector('img');
        const preview=char?native('avatar_load_preview'):null;
        const refresh=()=>{
          photoStamp.set(id,Date.now());
          if(!btn.isConnected) return;
          const url=char?resolveCharThumbUrl(current().c,id):resolvePersonaThumbUrl(current().c,id);
          const avatar=img?.isConnected?img:btn.querySelector('img') || d.createElement('img');
          avatar.alt='';
          if(!avatar.isConnected) btn.querySelector('.portrait').append(avatar);
          avatar.src=preview?.src && char?preview.src:photo(url,id);
        };
        if(preview) preview.addEventListener('load',refresh,{once:true});
        for(const delay of [1200,4000]) w.setTimeout(refresh,delay);
      };
      const cancel=()=>input.removeEventListener('change',selected);
      input.addEventListener('change',selected,{once:true});
      input.addEventListener('cancel',cancel,{once:true});
      if(!char && id===personaApi?.user_avatar && native('persona_set_image_button')) native('persona_set_image_button').click();
      else input.click();
    }
    function releaseDraft() {
      if(newPersona?.file && newPersona.thumb?.startsWith('blob:')) URL.revokeObjectURL(newPersona.thumb);
      newPersona=null;
    }
    function leaveIdentity() {
      const page=$('.identity-page');
      if(page?.hasAttribute('data-dirty') && !w.confirm('放弃未保存的修改？')) return false;
      if(personaBusy) return false;
      page?.removeAttribute('data-dirty');
      releaseDraft();
      closeFlyout();
      return true;
    }
    async function selectPersonaById(id, opts = {}) {
      if(!id || !leaveIdentity()) return;
      try {
        const mod=await loadPeople();
        if(!mod?.setUserAvatar) throw Error('酒馆人设模块尚未加载');
        if(mod.getUserAvatars && !(await mod.getUserAvatars(false)).includes(id)) throw Error('人设头像不存在，请先编辑并补传头像');
        await mod.setUserAvatar(id,{navigateToCurrent:true});
        islUI.editingPersonaId=id;
        if (!opts.keepSub) islUI.sub.persona=0;
        islUI.deep.persona=false;
        refreshBar(false);
        schedulePanel();
      } catch(err) {showError(err.message);}
    }
    function startPersona(source=null) {
      if(!leaveIdentity()) return;
      islUI.personaReturnSub=islUI.sub.persona||0;
      newPersona={id:'',name:source?.name||'',title:source?(source.title?source.title+' · 副本':'副本'):'',
        description:source?.description||'',position:source?.position??0,depth:source?.depth??2,role:source?.role??0,
        thumb:source?.thumb||'',source:source?.id};
      islUI.sub.persona=0;
      islUI.personaQuery='';
      islUI.deep.persona=true;
      refreshPanel();
    }
    async function uploadPersonaImage(draft,mod,c) {
      let file=draft.file;
      if(!file) {
        const candidates=[draft.thumb, draft.source?mod.getUserAvatar?.(draft.source):'', draft.source?resolvePersonaThumbUrl(c,draft.source):'', 'img/user-default.png'].filter(Boolean);
        for(const url of candidates) {
          try {
            const res=await fetch(url);
            if(res.ok) { file=await res.blob(); break; }
          } catch(_) {}
        }
        if(!file) {
          const cv=d.createElement('canvas'); cv.width=128; cv.height=128;
          const ctx=cv.getContext('2d');
          if(ctx) { ctx.fillStyle='#e4e5ea'; ctx.fillRect(0,0,128,128); ctx.fillStyle='#7c7c88'; ctx.font='bold 52px sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(Array.from(draft.name||'P')[0],64,66); }
          file=await new Promise(r=>cv.toBlob(r,'image/png'));
        }
      }
      const form=new FormData();
      form.append('avatar',file,'avatar.png');
      const headers=new Headers(c.getRequestHeaders?.({omitContentType:true})||{});
      headers.delete('Content-Type');
      const res=await fetch('/api/avatars/upload',{method:'POST',headers,body:form});
      if(!res.ok) throw Error('上传头像失败，请重新选择头像');
      const {path}=await res.json();
      if(!path || typeof path!=='string') throw Error('酒馆未返回头像名称');
      return path;
    }
    async function savePerson(page,person) {
      if(personaBusy) return;
      const value=key=>page.querySelector(`[name="${key}"]`)?.value;
      const name=value('name').trim(), description=value('description'), title=value('title').trim();
      if(!name) return showError('请填写人设名称');
      const position=Number(value('position')),depth=Number(value('depth')),role=Number(value('role'));
      const {c}=current(), pu=c.powerUserSettings;
      const draft=newPersona;
      personaBusy=true;
      page.inert=true;
      try {
        const mod=await loadPeople();
        if(!pu || !mod?.initPersona || !mod?.getUserAvatars || !mod?.setUserAvatar) throw Error('酒馆人设模块尚未加载');
        let id=person.id;
        if(draft) {
          id=draft.uploaded ||= await uploadPersonaImage(draft,mod,c);
          await mod.initPersona(id,name,description,title,{position,depth,role});
        } else {
          if(!Object.hasOwn(pu.personas,id) || !(await mod.getUserAvatars(false)).includes(id)) throw Error('找不到该人设，请先补传头像');
          pu.personas[id]=name;
          Object.assign(pu.persona_descriptions[id] ||= {},{description,title,position,depth,role});
        }
        if(draft) await mod.setUserAvatar(id,{navigateToCurrent:true});
        if(mod.user_avatar===id) {
          Object.assign(pu,{persona_description:description,persona_description_position:position,persona_description_depth:depth,persona_description_role:role});
          if(!draft && name!==current().c.name1) {
            const core=await import(new URL('script.js',resolveBaseHref()).href);
            core.setUserName(name,{toastPersonaNameChange:false});
          }
          mod.setPersonaDescription?.();
          const bind=page.querySelector('[name=bind]');
          if(bind && current().subject?.avatar===bind.dataset.char && bind.checked!==!!mod.isPersonaLocked?.('character'))
            await mod.setPersonaLockState(bind.checked,'character');
        }
        c.saveSettingsDebounced();
        await mod.getUserAvatars(true,id);
        page.removeAttribute('data-dirty');
        releaseDraft();
        const retSub=islUI.personaReturnSub||0;
        islUI.personaReturnSub=0;
        islUI.editingPersonaId=id;
        islUI.sub.persona=retSub;
        islUI.deep.persona=false;
        page.remove();
        pushIslandToast('mint','已保存人设',1700);
        refreshBar(false);schedulePanel();
      } catch(err) {showError(err.message||'保存人设失败');}
      finally {personaBusy=false;page.inert=false;}
    }
    function renderPerson(stage,x,state,person,edit) {
      const E=escHtml, draft=!!newPersona, id=person.id;
      const old=stage.querySelector('.person-page');
      if(old?.dataset.person===id && (old.hasAttribute('data-dirty') || old.contains(shadow.activeElement) && shadow.activeElement?.matches('input,textarea,select'))) return;
      const sizes=Array.from(native('persona_description_position')?.options||[]);
      const places={0:'预设槽',2:'注释前',3:'注释后',4:'聊天深度',9:'禁用'};
      const roleOptions=Array.from(native('persona_depth_role')?.options||[]);

      if(!draft && islUI.personaEditingDesc) {
        island.setAttribute('data-detail','');
        put('isl-title-txt','编辑人设 · '+person.name);
        const exitBackToPersonaView=()=>{
          islUI.personaEditingDesc=false;
          const retSub=islUI.personaReturnSub||0;
          islUI.personaReturnSub=0;
          islUI.sub.persona=retSub;
          if(retSub===1) islUI.editingPersonaId=state.activeId;
          refreshPanel();
        };
        const leaveDesc=()=>{
          if(page.hasAttribute('data-dirty') && !w.confirm('放弃未保存的人设描述修改？')) return;
          exitBackToPersonaView();
        };
        $('#isl-detail-back').onclick=leaveDesc;
        stage.innerHTML=`<form class="identity-page person-page ed-shell" data-person="${E(id)}" data-desc-editor="1">
          <div class="ed-scroll">
            <div class="ed-body-card">
              <textarea name="description" class="ed-textarea" aria-label="人设描述" placeholder="填写人物背景、性格等…">${E(person.description)}</textarea>
            </div>
          </div>
          <footer class="ed-foot">
            <span class="ed-foot-uid bio-count">${person.description.length} 字</span>
            <div class="ed-foot-acts">
              <button type="button" class="ed-btn" data-ed-copy>${gpIcon('copy')}<span>复制</span></button>
              ${!person.active?`<button type="button" class="ed-btn" data-p-apply-cur>设为当前</button>`:''}
              <button type="button" class="ed-btn" data-p-desc-cancel>取消</button>
              <button type="submit" class="ed-btn pri">保存</button>
            </div>
          </footer>
        </form>`;
        const page=stage.firstElementChild;
        stage.scrollTop=0;
        page.oninput=e=>{
          page.setAttribute('data-dirty','');
          const cnt=page.querySelector('.bio-count');
          if(cnt) cnt.textContent=e.target.value.length+' 字';
        };
        page.onclick=async e=>{
          if(e.target.closest('[data-ed-copy]')) {
            try { await w.navigator.clipboard.writeText(page.elements.description?.value||''); pushIslandToast('mint','已复制人设描述',1300); }
            catch(_) { showError('复制失败'); }
            return;
          }
          if(e.target.closest('[data-p-desc-cancel]')) leaveDesc();
          if(e.target.closest('[data-p-apply-cur]')) {
            await selectPersonaById(id, { keepSub: true });
            pushIslandToast('mint','已应用为当前人设',1500);
            refreshPanel();
          }
        };
        page.onsubmit=e=>{
          e.preventDefault();
          const desc=String(new FormData(page).get('description')||'');
          const pu=x.c?.powerUserSettings;
          if(pu) {
            pu.persona_descriptions ||= {};
            const entry=(pu.persona_descriptions[id] ||= {position:person.position,depth:person.depth,role:person.role,title:person.title});
            entry.description=desc;
            entry.updatedAt=new Date().toISOString().slice(0,10);
            if(person.active && native('persona_description')) {
              native('persona_description').value=desc;
              notifyControl(native('persona_description'));
            }
            x.c?.saveSettingsDebounced?.();
            page.removeAttribute('data-dirty');
            pushIslandToast('mint','已保存人设描述',1600);
            exitBackToPersonaView();
          }
        };
        return;
      }

      if(draft) {
        island.setAttribute('data-detail','');
        put('isl-title-txt',person.source?'复制人设':'新建人设');
        const leaveDraft=()=>{
          if(leaveIdentity()) {
            const retSub=islUI.personaReturnSub||0;
            islUI.personaReturnSub=0;
            islUI.editingPersonaId=state.activeId;
            islUI.sub.persona=retSub;
            islUI.deep.persona=false;
            refreshPanel();
          }
        };
        $('#isl-detail-back').onclick=leaveDraft;
        const head=`<div class="person-head">
          ${portrait(person)}
          <div class="profile-name"><strong>${E(person.source?'复制人设':'新建人设')}</strong>
          <small>点击左侧头像上传 · <span data-count>${person.description.length} 字</span></small></div>
          <input id="draft-photo" type="file" accept="image/*" hidden></div>`;
        stage.innerHTML=`<div class="identity-page person-page" data-person="${E(id)}">${head}
          <form class="profile-form">
            <div class="profile-scroll">
            <div class="profile-pair"><label>名称<input id="isl-p-name" name="name" required autocomplete="off" placeholder="人设名称" value="${E(person.name)}"></label>
            <label>备注<input name="title" placeholder="区分同名人设" value="${E(person.title)}"></label></div>
            <label>人设描述<textarea name="description" id="isl-p-desc" placeholder="填写人物背景、性格等…">${E(person.description)}</textarea></label>
            <div class="profile-line">插入位置<select name="position">${(sizes.length?sizes:Object.keys(places).map(value=>({value}))).map(o=>gpOption(o.value,places[o.value]||o.text,Number(o.value)===person.position)).join('')}</select></div>
            <div class="profile-pair" data-depth ${person.position===4?'':'hidden'}><label>深度<input name="depth" type="number" min="0" max="9999" value="${person.depth}" required></label>
            <label>角色<select name="role">${(roleOptions.length?roleOptions:['系统','用户','AI'].map((text,value)=>({text,value}))).map(o=>gpOption(o.value,o.text,Number(o.value)===person.role)).join('')}</select></label></div>
            </div>
            <footer><button type="button" data-cancel>取消</button>
              <button type="submit" class="solid">创建并启用</button></footer>
          </form>
        </div>`;
      } else {
        const pu=x.c?.powerUserSettings||{};
        const isCharLocked=Boolean(personaApi?.isPersonaLocked?.('character')??person.boundToChar);
        const isChatLocked=Boolean(personaApi?.isPersonaLocked?.('chat'));
        const updatedAt=pu.persona_descriptions?.[id]?.updatedAt||'';
        const descText=person.description.trim();
        stage.innerHTML=`<div class="identity-page person-page" data-person="${E(id)}">
          <div class="p-card">
            <div class="p-bar">
              <span class="p-bar-dots" aria-hidden="true"></span>
              <button type="button" class="p-addr" data-isl-sub="1" title="点击切换到人设库">
                ${gpIcon('globe')}<span>人设 / 当前</span>
              </button>
              <button type="button" class="p-bar-ico" data-p-close title="收起">${symbol('close')}</button>
            </div>
            <div class="p-pills">
              <button type="button" data-people>${gpIcon('userCircle')}<span>切换人设</span></button>
              <button type="button" data-p-lore>${gpIcon('book')}<span>人设世界书</span></button>
            </div>
            <div class="p-body">
              <div class="p-left">
                ${portrait(person)}
                <strong title="${E(person.name)}">${E(person.name)}</strong>
                <button type="button" class="p-left-sub" data-p-remark title="点击修改备注">@${E(person.title || '添加备注')}</button>
                <div class="p-meta-chips">
                  <span class="p-meta-chip">${updatedAt ? E(updatedAt) : person.description.length+' 字'}</span>
                  ${person.active?'<span class="p-meta-chip">当前</span>':''}
                </div>
                <div class="p-left-acts">
                  <button type="button" class="p-left-btn" data-p-rename>${gpIcon('edit')}<span>改名</span></button>
                  <button type="button" class="p-left-btn" data-duplicate>${gpIcon('copy')}<span>复制</span></button>
                  ${person.active?`<button type="button" class="p-left-btn full danger" data-remove>${gpIcon('bin')}<span>删除人设</span></button>`:`<button type="button" class="p-left-btn full" data-pick="${E(id)}">设为当前</button>`}
                </div>
              </div>
              <div class="p-right">
                <div class="p-right-head"><span>人设描述 · ${person.description.length} 字</span><span>点击编辑 ›</span></div>
                <div class="p-right-desc ${descText?'':'empty'}" data-edit-persona="${E(id)}" role="button" tabindex="0">${E(descText||'暂无人物描述，点击进入编辑…')}</div>
              </div>
            </div>
            <div class="p-foot">
              <div class="p-links">
                <button type="button" class="p-link-pill ${person.isDefault?'on':''}" data-p-link="default" title="设为默认人设">${gpIcon('star')}默认</button>
                <button type="button" class="p-link-pill ${isCharLocked?'on':''}" data-p-link="char" title="绑定当前角色">${gpIcon('link')}角色</button>
                <button type="button" class="p-link-pill ${isChatLocked?'on':''}" data-p-link="chat" title="绑定当前聊天">${gpIcon('chat')}聊天</button>
              </div>
              <select class="p-pos-sel" data-p-pos aria-label="插入位置">${(sizes.length?sizes:Object.keys(places).map(value=>({value}))).map(o=>gpOption(o.value,places[o.value]||o.text,Number(o.value)===person.position)).join('')}</select>
            </div>
          </div>
        </div>`;
      }
      stage.scrollTop=0;
      const page=stage.firstElementChild;
      page.oninput=e=>{
        if(e.target.form) page.setAttribute('data-dirty','');
        if(e.target.name==='description') {const c=page.querySelector('[data-count]');if(c) c.textContent=e.target.value.length+' 字';}
        if(e.target.name==='position') page.querySelector('[data-depth]').hidden=e.target.value!=='4';
      };
      page.onchange=async e=>{
        if(e.target.id==='draft-photo' && e.target.files[0]) {
          if(person.file && person.thumb?.startsWith('blob:')) URL.revokeObjectURL(person.thumb);
          person.file=e.target.files[0];
          person.thumb=URL.createObjectURL(person.file);
          page.querySelector('.portrait').innerHTML=`<img src="${E(person.thumb)}" alt="">`;
          page.setAttribute('data-dirty','');
        }
        if(e.target.hasAttribute('data-p-pos')) {
          const posVal=Number(e.target.value);
          const pu=x.c?.powerUserSettings;
          if(pu) {
            pu.persona_descriptions ||= {};
            const entry=(pu.persona_descriptions[id] ||= {description:person.description,position:0,depth:2,role:0,title:person.title});
            entry.position=posVal;
            if(person.active && native('persona_description_position')) {
              native('persona_description_position').value=String(posVal);
              notifyControl(native('persona_description_position'));
            }
            x.c?.saveSettingsDebounced?.();
            pushIslandToast('mint','已更新插入位置',1400);
          }
        }
      };
      page.onsubmit=e=>{e.preventDefault();savePerson(page,person);};
      page.onclick=async e=>{
        const btn=e.target.closest('button');
        if(!btn) return;
        if(btn.hasAttribute('data-photo')) return chooseAvatar(btn);
        if(btn.hasAttribute('data-pick')) return selectPersonaById(btn.dataset.pick);
        if(btn.hasAttribute('data-people')) {
          const people=state.list.map(p=>`<button type="button" data-pick="${E(p.id)}" class="${p.active?'chosen':''}">
            ${portrait(p,'persona',true)}<span class="profile-name"><strong>${E(p.name)}</strong>
            <small>${E(p.title||p.description.slice(0,42)||'暂无备注')}</small></span>${p.active?gpIcon('check'):''}</button>`).join('');
          showFlyout(btn,people,true);
        }
        if(btn.hasAttribute('data-p-lore')) {
          if(!person.active) await selectPersonaById(id);
          const loreBtn=native('persona_lore_button');
          if(loreBtn) loreBtn.click();
          else showError('未找到人设世界书入口');
          return;
        }
        if(btn.hasAttribute('data-p-rename')) {
          const next=w.prompt('重命名人设：',person.name);
          if(next!==null && next.trim()) {
            const pu=x.c?.powerUserSettings;
            if(pu) {
              pu.personas ||= {};
              pu.personas[id]=next.trim();
              if(person.active && native('your_name')) {native('your_name').value=next.trim();notifyControl(native('your_name'));}
              x.c?.saveSettingsDebounced?.();
              pushIslandToast('mint','已重命名人设',1500);
              refreshBar(false);refreshPanel();
            }
          }
          return;
        }
        if(btn.hasAttribute('data-p-remark')) {
          const next=w.prompt('修改人设备注：',person.title||'');
          if(next!==null) {
            const pu=x.c?.powerUserSettings;
            if(pu) {
              pu.persona_descriptions ||= {};
              const entry=(pu.persona_descriptions[id] ||= {description:person.description,position:person.position,depth:person.depth,role:person.role});
              entry.title=next.trim();
              x.c?.saveSettingsDebounced?.();
              pushIslandToast('mint','已更新备注',1400);
              refreshPanel();
            }
          }
          return;
        }
        if(btn.hasAttribute('data-p-close')) return setOpenMenu('');
        if(btn.dataset.pLink) {
          if(!person.active) await selectPersonaById(id);
          const kind=btn.dataset.pLink;
          const mod=await loadPeople();
          const pu=x.c?.powerUserSettings;
          if(kind==='default') {
            const el=native('persona_set_default_button')||native('set_default_persona_button')||d.querySelector('[data-i18n*="Default"],#persona_controls .fa-crown')?.closest('button,div');
            if(el) el.click();
            else if(pu) {
              pu.default_persona = pu.default_persona===id ? null : id;
              x.c?.saveSettingsDebounced?.();
            }
            pushIslandToast('mint', pu?.default_persona===id?'已取消默认人设':'已设为默认人设', 1500);
            w.setTimeout(()=>refreshPanel(),100);
          } else if(kind==='char') {
            if(typeof mod?.togglePersonaLock==='function') { await mod.togglePersonaLock('character'); }
            else {
              const el=native('sync_user_to_character')||native('lock_user_name_button')||native('persona_lock_character_button')||d.querySelector('#persona_controls [id*="character"]');
              if(el) el.click();
              else if(pu && x.subject?.avatar) {
                pu.persona_descriptions ||= {};
                const entry=(pu.persona_descriptions[id] ||= {});
                entry.connections ||= [];
                const idx=entry.connections.findIndex(c=>c.type==='character'&&c.id===x.subject.avatar);
                if(idx>=0) entry.connections.splice(idx,1);
                else entry.connections.push({type:'character',id:x.subject.avatar});
                x.c?.saveSettingsDebounced?.();
              }
            }
            pushIslandToast('mint','已更新角色绑定',1500);
            w.setTimeout(()=>refreshPanel(),100);
          } else if(kind==='chat') {
            if(typeof mod?.togglePersonaLock==='function') { await mod.togglePersonaLock('chat'); }
            else {
              const el=native('lock_user_to_chat_button')||native('persona_lock_chat_button')||d.querySelector('#persona_controls [id*="chat"]');
              if(el) el.click();
              else if(x.c?.chatMetadata) {
                x.c.chatMetadata.persona = x.c.chatMetadata.persona===id ? undefined : id;
                x.c?.saveMetadata?.();
              }
            }
            pushIslandToast('mint','已更新聊天绑定',1500);
            w.setTimeout(()=>refreshPanel(),100);
          }
          return;
        }
        if(btn.hasAttribute('data-cancel') && leaveIdentity()) {
          const retSub=islUI.personaReturnSub||0;
          islUI.personaReturnSub=0;
          islUI.editingPersonaId=state.activeId;
          islUI.sub.persona=retSub;
          islUI.deep.persona=false;
          refreshPanel();
        }
        if(btn.hasAttribute('data-duplicate')) startPersona(person);
        if(btn.hasAttribute('data-remove') && id===personaApi?.user_avatar && leaveIdentity()) native('persona_delete_button')?.click();
      };
    }



    function readCharProfile(x) {
      const ch = x.subject;
      if (!ch || x.group) {
        return { valid: false, isGroup: x.group, name: x.name, avatar: '', thumb: '', bio: x.group ? '群聊会话' : '未选择角色', description: '', personality: '', scenario: '', systemPrompt: '', creatorNotes: '', world: '', greetings: [''] };
      }
      const data = ch.data && typeof ch.data === 'object' ? ch.data : {};
      const firstMes = String(ch.first_mes ?? data.first_mes ?? '');
      const alts = Array.isArray(data.alternate_greetings) ? data.alternate_greetings.map((g) => String(g ?? '')) : [];
      const greetings = [firstMes, ...alts];
      const creatorNotes = String(data.creator_notes || ch.creatorcomment || '');
      const rawNote = String(creatorNotes || ch.personality || data.personality || ch.description || data.description || '').trim();
      const firstLine = rawNote.split(/\r?\n/).find((l) => l.trim()) || '暂无简介';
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
        scenario: String(ch.scenario ?? data.scenario ?? ''),
        systemPrompt: String(data.system_prompt ?? ''),
        creatorNotes,
        firstMes,
        alts,
        greetings,
        world: String(data.extensions?.world || '').trim(),
        mutedWorld: String(data.extensions?.gridMinimalMutedWorld || '').trim(),
      };
    }

    async function saveCharacterEdits(patch) {
      const x = current(), prof = readCharProfile(x), ch = prof.charObj;
      if (!prof.valid || !ch) return;
      if (ch.shallow) return pushIslandToast('apricot', '角色数据尚在加载中', 2200);
      const data = ch.data && typeof ch.data === 'object' ? ch.data : {};
      const nextName = patch.name !== undefined ? (String(patch.name).trim() || prof.name) : prof.name;
      const nextDesc = patch.description !== undefined ? String(patch.description) : prof.description;
      const nextPers = patch.personality !== undefined ? String(patch.personality) : prof.personality;
      const nextScen = patch.scenario !== undefined ? String(patch.scenario) : prof.scenario;
      const nextSys = patch.system_prompt !== undefined ? String(patch.system_prompt) : prof.systemPrompt;
      const nextNotes = patch.creator_notes !== undefined ? String(patch.creator_notes) : prof.creatorNotes;
      const nextFirst = patch.first_mes !== undefined ? String(patch.first_mes) : prof.firstMes;
      const nextAlts = patch.alternate_greetings !== undefined ? patch.alternate_greetings : prof.alts;
      const nextWorld = patch.world !== undefined ? String(patch.world).trim() : prof.world;
      const nextMutedWorld = patch.mutedWorld !== undefined ? String(patch.mutedWorld).trim() : prof.mutedWorld;
      const nextTags = Array.isArray(patch.tags) ? patch.tags.map((t) => String(t).trim()).filter(Boolean) : (Array.isArray(data.tags) ? data.tags : Array.isArray(ch.tags) ? ch.tags : []);

      const nextExt = { ...(data.extensions || {}), world: nextWorld };
      if (nextMutedWorld) nextExt.gridMinimalMutedWorld = nextMutedWorld;
      else delete nextExt.gridMinimalMutedWorld;

      const payload = {
        avatar: prof.avatar,
        name: nextName,
        description: nextDesc,
        personality: nextPers,
        scenario: nextScen,
        first_mes: nextFirst,
        mes_example: String(ch.mes_example ?? data.mes_example ?? ''),
        creatorcomment: nextNotes,
        tags: nextTags,
        data: {
          ...data,
          name: nextName,
          description: nextDesc,
          personality: nextPers,
          scenario: nextScen,
          system_prompt: nextSys,
          creator_notes: nextNotes,
          first_mes: nextFirst,
          alternate_greetings: nextAlts,
          tags: nextTags,
          extensions: nextExt,
        },
      };

      if (!prof.avatar || typeof w.fetch!=='function') return showError('未找到角色文件');
      try {
        const headers=x.c.getRequestHeaders?.()||{'Content-Type':'application/json'};
        const res=await w.fetch('/api/characters/merge-attributes',{method:'POST',headers,body:JSON.stringify(payload)});
        if(!res.ok) throw Error('角色保存失败 · '+res.status);
      } catch(err) {showError(err.message);return false;}
      Object.assign(ch, { name: nextName, description: nextDesc, personality: nextPers, scenario: nextScen, first_mes: nextFirst, creatorcomment: nextNotes, tags: nextTags, data: payload.data });
      if (Array.isArray(patch.tags) && x.c?.tagMap && Array.isArray(x.c?.tags)) {
        const ids = [];
        for (const tName of nextTags) {
          let found = x.c.tags.find((t) => t?.name === tName);
          if (!found) {
            found = { id: 'tag_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), name: tName, color: '', color2: '', folder_type: 'NONE' };
            x.c.tags.push(found);
          }
          ids.push(found.id);
        }
        x.c.tagMap[prof.avatar] = ids;
        x.c.saveSettingsDebounced?.();
      }
      if(current().subject?.avatar===prof.avatar) {
        for(const [id,value] of [['description_textarea',nextDesc],['firstmessage_textarea',nextFirst],['character_name_pole',nextName]]) {
          const field=native(id);
          if(field) field.value=value;
        }
      }
      pushIslandToast('mint', '已保存角色设定', 1900);
      refreshBar(false);
      schedulePanel();
      return true;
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
        return {
          chid: idx,
          avatar: av,
          name: String(ch.name || av.replace(/\.[^.]+$/, '') || '角色'),
          thumb: resolveCharThumbUrl(x.c, av),
          lastChat: Number(ch.date_last_chat || 0),
          added: Number(ch.date_added || 0),
          fav: Boolean(ch.fav || ch.data?.extensions?.fav || favMap[av] || favMap['char:' + av]),
          folderId: assigns[av] || assigns['char:' + av] || '',
          active: !x.group && String(x.c.characterId) === String(idx),
        };
      }).filter(Boolean);
      const recent = items.slice().sort((a, b) => Number(b.active) - Number(a.active) || b.lastChat - a.lastChat || b.added - a.added);
      return { items, recent, folders };
    }

    /* --- Worldbook Helpers, Folders & Favorite Entries Vault --- */
    const LORE_POSITIONS = [
      { val: '0|0', pos: 0, role: 0, label: '角色定义前 (↑Char)', short: '角色定义前' },
      { val: '1|0', pos: 1, role: 0, label: '角色定义后 (↓Char)', short: '角色定义后' },
      { val: '5|0', pos: 5, role: 0, label: '示例消息前 (↑EM)', short: '示例前' },
      { val: '6|0', pos: 6, role: 0, label: '示例消息后 (↓EM)', short: '示例后' },
      { val: '2|0', pos: 2, role: 0, label: '作者注释前 (↑AN)', short: '注释前' },
      { val: '3|0', pos: 3, role: 0, label: '作者注释后 (↓AN)', short: '注释后' },
      { val: '4|0', pos: 4, role: 0, label: '[系统] 插入深度 @D', short: '系统@D' },
      { val: '4|1', pos: 4, role: 1, label: '[用户] 插入深度 @D', short: '用户@D' },
      { val: '4|2', pos: 4, role: 2, label: '[AI] 插入深度 @D', short: 'AI@D' },
      { val: '7|0', pos: 7, role: 0, label: '锚点 (Outlet)', short: '锚点' },
    ];

    function listWorldBookNames(x) {
      const mod = cachedWorldInfoMod || w.__gridMockWorldInfo;
      if (Array.isArray(mod?.world_names) && mod.world_names.length) return mod.world_names.slice();
      const sel = native('world_info') || native('world_editor_select');
      if (sel?.options?.length) {
        return Array.from(sel.options).map((o) => o.textContent.trim()).filter((n) => n && !/^[-—\s]*none/i.test(n));
      }
      const prof = readCharProfile(x);
      return prof.world ? [prof.world] : [];
    }

    function listActiveGlobalBooks() {
      const mod = cachedWorldInfoMod || w.__gridMockWorldInfo;
      const set = new Set();
      const sel = native('world_info');
      if (sel?.options?.length) {
        for (const o of Array.from(sel.selectedOptions || [])) {
          const t = o.textContent.trim();
          if (t && !/^[-—\s]*none/i.test(t)) set.add(t);
        }
      }
      const sources = [
        mod?.selected_world_info,
        w.selected_world_info,
        current().c?.worldInfoSettings?.selected_world_info,
      ];
      for (const arr of sources) {
        if (Array.isArray(arr)) {
          for (const b of arr) {
            const t = String(b || '').trim();
            if (t && !/^[-—\s]*none/i.test(t)) set.add(t);
          }
        }
      }
      // If DOM #world_info exists and we actively toggled it, trust DOM selection when options are loaded
      if (sel?.options?.length && sel.dataset.gridSynced === '1') {
        return Array.from(sel.selectedOptions || [])
          .map((o) => o.textContent.trim())
          .filter((n) => n && !/^[-—\s]*none/i.test(n));
      }
      return Array.from(set);
    }

    function readPersonaWorldBook(x) {
      const pu = x.c?.powerUserSettings || w.power_user || {};
      const activeId = String(personaApi?.user_avatar || x.c?.user_avatar || w.user_avatar || pu.user_avatar || '').trim();
      const rec = pu.persona_descriptions?.[activeId];
      return String(rec?.lorebook || '').trim();
    }

    function getWbFolders(x = current()) {
      const ext = x.c?.extensionSettings;
      if (Array.isArray(ext?.gridMinimalWbFolders)) return ext.gridMinimalWbFolders;
      try {
        const saved = JSON.parse(w.localStorage.getItem('ttgm_wb_folders') || '[]');
        if (Array.isArray(saved)) {
          if (ext) ext.gridMinimalWbFolders = saved;
          return saved;
        }
      } catch (_) {}
      return [];
    }
    function saveWbFolders(x, folders) {
      const clean = Array.isArray(folders) ? folders : [];
      if (x.c) {
        x.c.extensionSettings ||= {};
        x.c.extensionSettings.gridMinimalWbFolders = clean;
        x.c.saveSettingsDebounced?.();
      }
      try { w.localStorage.setItem('ttgm_wb_folders', JSON.stringify(clean)); } catch (_) {}
    }

    function getLoreVault(x = current()) {
      const ext = x.c?.extensionSettings;
      if (Array.isArray(ext?.gridMinimalLoreVault)) return ext.gridMinimalLoreVault;
      try {
        const saved = JSON.parse(w.localStorage.getItem('ttgm_lore_vault') || '[]');
        if (Array.isArray(saved)) {
          if (ext) ext.gridMinimalLoreVault = saved;
          return saved;
        }
      } catch (_) {}
      return [];
    }
    function saveLoreVault(x, list) {
      const clean = Array.isArray(list) ? list : [];
      if (x.c) {
        x.c.extensionSettings ||= {};
        x.c.extensionSettings.gridMinimalLoreVault = clean;
        x.c.saveSettingsDebounced?.();
      }
      try { w.localStorage.setItem('ttgm_lore_vault', JSON.stringify(clean)); } catch (_) {}
      syncLoreVaultPrompts(x);
    }

    let lastVaultPromptKeys = [];
    function syncLoreVaultPrompts(x = current()) {
      const setPrompt = x.c?.setExtensionPrompt;
      if (typeof setPrompt !== 'function') return;
      for (const k of lastVaultPromptKeys) {
        try { setPrompt(k, '', 1, 0, false, 0); } catch (_) {}
      }
      lastVaultPromptKeys = [];
      const vault = getLoreVault(x).filter((it) => it && it.enabled && String(it.content || '').trim());
      if (!vault.length) return;
      const recentText = (Array.isArray(x.c?.chat) ? x.c.chat.slice(-6) : [])
        .map((m) => String(m?.mes || ''))
        .join('\n')
        .toLowerCase();
      const sorted = vault.slice().sort((a, b) => Number(a.order ?? 100) - Number(b.order ?? 100));
      let idx = 0;
      for (const item of sorted) {
        if (!item.constant) {
          const keys = [...(item.key || []), ...(item.keysecondary || [])]
            .map((k) => String(k || '').trim().toLowerCase())
            .filter(Boolean);
          if (keys.length && recentText && !keys.some((k) => recentText.includes(k))) continue;
        }
        const pKey = 'grid_minimal_lore_vault_' + idx++;
        const pos = Number(item.position ?? 0);
        const stPos = pos === 4 ? 1 : (pos === 0 || pos === 2 || pos === 5 ? 2 : 0);
        const depth = pos === 4 ? Number(item.depth ?? 4) : 0;
        const role = pos === 4 ? Number(item.role ?? 0) : 0;
        try {
          setPrompt(pKey, String(item.content), stPos, depth, false, role);
          lastVaultPromptKeys.push(pKey);
        } catch (_) {}
      }
    }

    async function deleteWorldBooks(names) {
      const targets = Array.from(new Set(names)).filter(Boolean);
      if (!targets.length) return;
      const mod = await primeWorldInfoMod();
      const x = current();
      const headers = x.c?.getRequestHeaders?.() || { 'Content-Type': 'application/json' };
      let removed = 0;
      for (const name of targets) {
        let ok = false;
        try {
          if (typeof mod?.deleteWorldInfo === 'function') {
            await mod.deleteWorldInfo(name);
            ok = true;
          }
        } catch (_) {}
        if (!ok && typeof w.fetch === 'function') {
          try {
            const res = await w.fetch('/api/worldinfo/delete', {
              method: 'POST',
              headers,
              body: JSON.stringify({ name }),
            });
            ok = res.ok;
          } catch (_) {}
        }
        if (ok) {
          removed++;
          if (Array.isArray(mod?.world_names)) {
            const i = mod.world_names.indexOf(name);
            if (i >= 0) mod.world_names.splice(i, 1);
          }
          if (Array.isArray(mod?.selected_world_info)) {
            const i = mod.selected_world_info.indexOf(name);
            if (i >= 0) mod.selected_world_info.splice(i, 1);
          }
          if (islUI.activeBookName === name) {
            islUI.activeBookName = '';
            islUI.loadedBookName = '';
            islUI.loadedBookData = null;
          }
        }
      }
      if (removed) {
        const folders = getWbFolders(x);
        let fChanged = false;
        for (const f of folders) {
          const before = f.books.length;
          f.books = f.books.filter((b) => !targets.includes(b));
          if (f.books.length !== before) fChanged = true;
        }
        if (fChanged) saveWbFolders(x, folders);
        try { await mod?.updateWorldInfoList?.(); } catch (_) {}
        pushIslandToast('mint', `已删除 ${removed} 本世界书`, 1800);
      } else {
        showError('删除世界书失败');
      }
    }

    function leaveWorld(){
      const editor=$('#isl-stage .gw [data-unsaved], #isl-stage .ed-shell[data-unsaved]');
      if(editor && !w.confirm('放弃世界书未保存的修改？')) return false;
      editor?.removeAttribute('data-unsaved');
      return true;
    }

    let bookRequest=0, wiLimit=40, wiScroll=0, wiBusy=false;
    function worldSections(x,books,prof,globals) {
      const mod=cachedWorldInfoMod;
      const sortZh=(arr)=>arr.slice().sort((a,b)=>a.localeCompare(b,'zh-Hans-CN',{numeric:true,sensitivity:'base'}));
      const extra=mod?.world_info?.charLore?.find(l=>l.name===x.c.getCharaFilename?.())?.extraBooks || [];
      const chatWb=x.c.chatMetadata?.[mod?.METADATA_KEY||'world_info'];
      const personaWb=readPersonaWorldBook(x);
      const folders=getWbFolders(x);
      const folderBooks=folders.flatMap(f=>Array.isArray(f.books)?f.books:[]);
      const used=new Set();
      const boundCharWb = prof.world || prof.mutedWorld;
      return [
        ['当前开启的全局世界书', sortZh(globals)],
        ['角色主书', [boundCharWb, ...extra, chatWb, personaWb].filter(Boolean)],
        ['已加入文件夹', sortZh(folderBooks)],
        ['其他世界书', sortZh(books)],
      ]
        .map(([name,names])=>[name,names.filter(b=>books.includes(b) && !used.has(b) && used.add(b))])
        .filter(([,names])=>names.length);
    }

    function wbNavBar(activeSub) {
      return `<div class="wb-bar">
        <div class="wb-nav-pills" role="tablist">
          <button type="button" class="${activeSub===0?'on':''}" data-isl-sub="0">${gpIcon('grid')}<span>速览</span></button>
          <button type="button" class="${activeSub===1?'on':''}" data-isl-sub="1">${gpIcon('folder')}<span>书库</span></button>
          <button type="button" class="${activeSub===2?'on':''}" data-isl-sub="2">${gpIcon('book')}<span>条目</span></button>
        </div>
        <button type="button" class="p-bar-ico" data-act="close-island" title="收起">${symbol('close')}</button>
      </div>`;
    }

    const wbBooksCache = new Map();
    const wbLoadingSet = new Set();
    async function loadWbBookCached(bookName, force = false) {
      if (!bookName) return null;
      if (!force && wbBooksCache.has(bookName)) return wbBooksCache.get(bookName);
      if (!force && islUI.loadedBookName === bookName && islUI.loadedBookData) {
        wbBooksCache.set(bookName, islUI.loadedBookData);
        return islUI.loadedBookData;
      }
      if (wbLoadingSet.has(bookName)) return null;
      wbLoadingSet.add(bookName);
      try {
        const mod = await primeWorldInfoMod();
        let data = null;
        try { data = await mod?.loadWorldInfo?.(bookName); } catch (_) {}
        if (!data && typeof w.fetch === 'function') {
          try {
            const headers = current().c?.getRequestHeaders?.() || { 'Content-Type': 'application/json' };
            const res = await w.fetch('/api/worldinfo/get', { method: 'POST', headers, body: JSON.stringify({ name: bookName }) });
            if (res.ok) data = await res.json();
          } catch (_) {}
        }
        if (data && typeof data === 'object' && !Array.isArray(data) && !data.error) {
          data.entries ||= {};
          wbBooksCache.set(bookName, data);
          if (islUI.loadedBookName === bookName) islUI.loadedBookData = data;
          return data;
        }
      } finally {
        wbLoadingSet.delete(bookName);
      }
      return null;
    }

    async function saveWbBookCached(bookName, draft) {
      if (!bookName || !draft) return;
      await persistLoadedWorldBook(bookName, draft);
      wbBooksCache.set(bookName, draft);
      if (islUI.loadedBookName === bookName) islUI.loadedBookData = draft;
    }

    function setGlobalWorldBookEnabled(bName, enable) {
      const sel = native('world_info');
      const mod = cachedWorldInfoMod || w.__gridMockWorldInfo;
      const opt = Array.from(sel?.options || []).find((o) => o.textContent.trim() === bName);
      if (opt) {
        const next = enable === undefined ? !opt.selected : Boolean(enable);
        opt.selected = next;
        sel.dataset.gridSynced = '1';
        if (Array.isArray(mod?.selected_world_info)) {
          const idx = mod.selected_world_info.indexOf(bName);
          if (next && idx < 0) mod.selected_world_info.push(bName);
          else if (!next && idx >= 0) mod.selected_world_info.splice(idx, 1);
        }
        sel.dispatchEvent(new Event('change', { bubbles: true }));
        try { w.jQuery?.(sel)?.trigger?.('change'); } catch (_) {}
        return true;
      }
      if (Array.isArray(mod?.selected_world_info)) {
        const idx = mod.selected_world_info.indexOf(bName);
        const next = enable === undefined ? idx < 0 : Boolean(enable);
        if (next && idx < 0) mod.selected_world_info.push(bName);
        else if (!next && idx >= 0) mod.selected_world_info.splice(idx, 1);
        current().c?.saveSettingsDebounced?.();
        return true;
      }
      return false;
    }

    async function cloneWorldBookByName(srcName, customName = '') {
      const x = current();
      const all = listWorldBookNames(x);
      const defName = customName || `${srcName} · 副本`;
      const nmRaw = w.prompt('输入克隆后的新世界书名称：', defName);
      const nm = (nmRaw || '').trim();
      if (!nm) return '';
      if (all.includes(nm)) { showError('已存在同名世界书'); return ''; }
      const srcData = await loadWbBookCached(srcName, true);
      if (!srcData) { showError('无法读取源世界书内容'); return ''; }
      const copy = structuredClone(srcData);
      const mod = await primeWorldInfoMod();
      if (Array.isArray(mod?.world_names) && !mod.world_names.includes(nm)) mod.world_names.unshift(nm);
      await saveWbBookCached(nm, copy);
      try { await mod?.updateWorldInfoList?.(); } catch (_) {}
      pushIslandToast('mint', `已克隆《${nm}》`, 1700);
      return nm;
    }

    async function renameWorldBookByName(oldName) {
      const x = current();
      const all = listWorldBookNames(x);
      const nmRaw = w.prompt('重命名世界书：', oldName);
      const nm = (nmRaw || '').trim();
      if (!nm || nm === oldName) return '';
      if (all.includes(nm)) { showError('已存在同名世界书'); return ''; }
      const srcData = await loadWbBookCached(oldName, true);
      if (!srcData) { showError('无法读取原世界书数据'); return ''; }
      const wasGlobal = listActiveGlobalBooks().includes(oldName);
      const prof = readCharProfile(x);
      const wasCharActive = prof.world === oldName;
      const wasCharMuted = prof.mutedWorld === oldName;
      const mod = await primeWorldInfoMod();
      const copy = structuredClone(srcData);
      if (Array.isArray(mod?.world_names)) {
        const idx = mod.world_names.indexOf(oldName);
        if (idx >= 0) mod.world_names[idx] = nm;
        else mod.world_names.unshift(nm);
      }
      await saveWbBookCached(nm, copy);
      // Update folders before deleting old
      const folders = getWbFolders(x);
      let fMod = false;
      for (const f of folders) {
        if (Array.isArray(f.books) && f.books.includes(oldName)) {
          f.books = f.books.map((b) => (b === oldName ? nm : b));
          fMod = true;
        }
      }
      if (fMod) saveWbFolders(x, folders);
      if (wasCharActive) await saveCharacterEdits({ world: nm });
      else if (wasCharMuted) await saveCharacterEdits({ mutedWorld: nm });
      // Delete old book file silently
      const headers = x.c?.getRequestHeaders?.() || { 'Content-Type': 'application/json' };
      let delOk = false;
      try { if (typeof mod?.deleteWorldInfo === 'function') { await mod.deleteWorldInfo(oldName); delOk = true; } } catch (_) {}
      if (!delOk && typeof w.fetch === 'function') {
        try { const r = await w.fetch('/api/worldinfo/delete', { method: 'POST', headers, body: JSON.stringify({ name: oldName }) }); delOk = r.ok; } catch (_) {}
      }
      wbBooksCache.delete(oldName);
      if (islUI.activeBookName === oldName) islUI.activeBookName = nm;
      if (islUI.loadedBookName === oldName) { islUI.loadedBookName = nm; islUI.loadedBookData = copy; }
      try { await mod?.updateWorldInfoList?.(); } catch (_) {}
      if (wasGlobal) setGlobalWorldBookEnabled(nm, true);
      pushIslandToast('mint', `已重命名为《${nm}》`, 1700);
      return nm;
    }

    function renderWorldEntryEditorForm(stage, opts) {
      const { E, title, entry, uidLabel, isVault, onBack, onSave, onDelete, onClone, onVaultSave } = opts;
      const pos = Number(entry.position ?? 0), role = pos === 4 ? Number(entry.role ?? 0) : 0;
      const val = pos + '|' + role;
      const positions = [...LORE_POSITIONS];
      if (!positions.some((p) => p.val === val)) positions.push({ val, pos, role, label: '位置 ' + pos, short: '位' + pos });
      const initMode = entry.constant ? 'const' : entry.vectorized ? 'vec' : 'kw';
      const recState = {
        excludeRecursion: Boolean(entry.excludeRecursion),
        preventRecursion: Boolean(entry.preventRecursion),
        delayUntilRecursion: Boolean(entry.delayUntilRecursion),
      };
      const recLabel = () => {
        const picked = [];
        if (recState.excludeRecursion) picked.push('不可递归');
        if (recState.preventRecursion) picked.push('防进一步递归');
        if (recState.delayUntilRecursion) picked.push('延迟递归');
        return picked.length ? picked.join(' · ') : '未启用防递归';
      };

      island.setAttribute('data-detail', '');
      put('isl-title-txt', title);
      $('#isl-detail-back').onclick = onBack;

      stage.innerHTML = `<form class="gp gp-editor gw ed-shell">
        <div class="gp-form ed-scroll">
          <div class="ed-row-2">
            <div class="ed-field grow">
              <input class="ed-inp" name="comment" value="${E(entry.comment || '')}" placeholder="条目标题 / 备注">
            </div>
            <div class="ed-seg" data-trig-seg>
              <button type="button" class="${initMode === 'const' ? 'on blue' : ''}" data-trig-mode="const"><i></i>常驻</button>
              <button type="button" class="${initMode === 'kw' ? 'on green' : ''}" data-trig-mode="kw"><i></i>关键字</button>
              <button type="button" class="${initMode === 'vec' ? 'on purple' : ''}" data-trig-mode="vec"><i></i>向量</button>
            </div>
            <input type="hidden" name="trigMode" value="${initMode}">
          </div>

          <div class="ed-row-3">
            <div class="ed-field grow">
              <select class="ed-sel" name="pos" aria-label="插入位置">${positions.map((p) => gpOption(p.val, p.label, p.val === val)).join('')}</select>
            </div>
            <div class="ed-field w-num" data-depth-box ${pos === 4 ? '' : 'hidden'}>
              <input class="ed-inp num" type="number" min="0" name="depth" value="${Number(entry.depth ?? 4)}" placeholder="深度" title="深度 @D">
            </div>
            <div class="ed-field w-num">
              <input class="ed-inp num" type="number" required name="order" value="${Number(entry.order ?? 100)}" placeholder="顺序" title="顺序权重">
            </div>
          </div>

          <details class="ed-adv" ${initMode !== 'const' ? 'open' : ''}>
            <summary><span data-adv-sum>触发词与防递归 · ${E(recLabel())}</span>${gpIcon('down')}</summary>
            <div class="ed-adv-body">
              <div class="ed-row-2 ed-keys-row ${initMode === 'const' ? 'muted' : ''}" data-keys-wrap>
                <div class="ed-field grow">
                  <span class="ed-lbl">触发词</span>
                  <input class="ed-inp" name="key" value="${E((entry.key || []).join(', '))}" placeholder="${initMode === 'const' ? '常驻模式无需触发词；切回关键字/向量可预填' : '逗号分隔主触发词'}">
                </div>
                <div class="ed-field grow">
                  <span class="ed-lbl">备用触发词（可留空）</span>
                  <input class="ed-inp" name="keysecondary" value="${E((entry.keysecondary || []).join(', '))}" placeholder="可选次要关键词">
                </div>
              </div>
              <div class="ed-rec-wrap">
                <button type="button" class="ed-multi-trig" data-rec-toggle>
                  ${gpIcon('shield')}<span data-rec-txt>${E(recLabel())}</span>${gpIcon('down')}
                </button>
                <div class="ed-multi-pop" data-rec-pop hidden>
                  <label class="ed-chk-opt"><input type="checkbox" name="excludeRecursion" ${recState.excludeRecursion ? 'checked' : ''}><span>不可递归（不被其他条目触发）</span></label>
                  <label class="ed-chk-opt"><input type="checkbox" name="preventRecursion" ${recState.preventRecursion ? 'checked' : ''}><span>防止进一步递归（不触发其他条目）</span></label>
                  <label class="ed-chk-opt"><input type="checkbox" name="delayUntilRecursion" ${recState.delayUntilRecursion ? 'checked' : ''}><span>延迟递归（仅递归阶段触发）</span></label>
                </div>
              </div>
            </div>
          </details>

          <div class="ed-body-card">
            <textarea class="ed-textarea" name="content" placeholder="输入世界书条目正文设定…">${E(entry.content || '')}</textarea>
          </div>
        </div>
        <footer class="ed-foot">
          <span class="ed-foot-uid" data-cnt>${String(entry.content || '').length} 字</span>
          <div class="ed-foot-acts">
            <button type="button" class="ed-btn" data-ed-copy>${gpIcon('copy')}<span>复制</span></button>
            ${!isVault && onVaultSave ? `<button type="button" class="ed-btn" data-wb-ed="vault">${gpIcon('star')}<span>存库</span></button>` : ''}
            ${onClone ? `<button type="button" class="ed-btn" data-wb-ed="duplicate"><span>克隆</span></button>` : ''}
            ${onDelete ? `<button type="button" class="ed-btn danger" data-wb-ed="remove">${gpIcon('bin')}<span>删除</span></button>` : ''}
            <button type="submit" class="ed-btn pri">保存</button>
          </div>
        </footer>
      </form>`;

      const form = stage.firstElementChild;
      stage.scrollTop = 0;

      const collectFields = () => {
        const fd = new FormData(form);
        const [position, nextRole] = String(fd.get('pos') || '0|0').split('|').map(Number);
        const parseKeys = (raw, orig) => {
          const s = String(raw || '');
          const arr = Array.isArray(orig) ? orig : [];
          return s === arr.join(', ') ? arr : s.split(/[,，\n]/).map((t) => t.trim()).filter(Boolean);
        };
        const tMode = String(fd.get('trigMode') || 'kw');
        return {
          comment: String(fd.get('comment') || ''),
          constant: tMode === 'const',
          vectorized: tMode === 'vec',
          key: parseKeys(fd.get('key'), entry.key),
          keysecondary: parseKeys(fd.get('keysecondary'), entry.keysecondary),
          content: String(fd.get('content') || ''),
          position,
          role: position === 4 ? nextRole : null,
          depth: Number(fd.get('depth') ?? entry.depth ?? 4),
          order: Number(fd.get('order') ?? entry.order ?? 100),
          excludeRecursion: form.elements.excludeRecursion?.checked || false,
          preventRecursion: form.elements.preventRecursion?.checked || false,
          delayUntilRecursion: form.elements.delayUntilRecursion?.checked || false,
        };
      };

      form.oninput = (e) => {
        form.setAttribute('data-unsaved', '');
        if (e.target.name === 'content') {
          const cnt = form.querySelector('[data-cnt]');
          if (cnt) cnt.textContent = e.target.value.length + ' 字';
        }
      };
      form.onchange = (e) => {
        form.setAttribute('data-unsaved', '');
        if (e.target.name === 'pos') {
          const [p] = e.target.value.split('|').map(Number);
          const dBox = form.querySelector('[data-depth-box]');
          if (dBox) dBox.hidden = p !== 4;
        }
        if (['excludeRecursion', 'preventRecursion', 'delayUntilRecursion'].includes(e.target.name)) {
          recState[e.target.name] = e.target.checked;
          const txt = recLabel();
          const lbl = form.querySelector('[data-rec-txt]');
          if (lbl) lbl.textContent = txt;
          const sum = form.querySelector('[data-adv-sum]');
          if (sum) sum.textContent = '触发词与防递归 · ' + txt;
        }
      };
      form.onclick = async (e) => {
        const trigBtn = e.target.closest('[data-trig-mode]');
        if (trigBtn) {
          const nextM = trigBtn.dataset.trigMode;
          const toConst = nextM === 'const';
          form.elements.trigMode.value = nextM;
          form.querySelectorAll('[data-trig-mode]').forEach((b) => {
            const m = b.dataset.trigMode;
            const active = m === nextM;
            b.className = active ? (m === 'const' ? 'on blue' : m === 'vec' ? 'on purple' : 'on green') : '';
          });
          form.querySelector('[data-keys-wrap]')?.classList.toggle('muted', toConst);
          const kInp = form.elements.key;
          if (kInp) kInp.placeholder = toConst ? '常驻模式无需触发词；切回关键字/向量可预填...' : '逗号分隔主触发词...';
          form.setAttribute('data-unsaved', '');
          return;
        }
        if (e.target.closest('[data-rec-toggle]')) {
          const pop = form.querySelector('[data-rec-pop]');
          if (pop) pop.hidden = !pop.hidden;
          return;
        }
        if (e.target.closest('[data-ed-copy]')) {
          const txt = form.elements.content?.value || '';
          try { await w.navigator.clipboard.writeText(txt); pushIslandToast('mint', '已复制正文', 1300); }
          catch (_) { showError('复制失败'); }
          return;
        }
        const fullBtn = e.target.closest('[data-ed-full]');
        if (fullBtn) {
          const on = form.classList.toggle('ed-full');
          fullBtn.innerHTML = `${gpIcon(on ? 'min' : 'max')}<span>${on ? '退出' : '全屏'}</span>`;
          return;
        }
        const op = e.target.closest('[data-wb-ed]')?.dataset.wbEd;
        if (!op) return;
        if (op === 'remove' && onDelete) onDelete(form);
        else if (op === 'duplicate' && onClone) onClone(form);
        else if (op === 'vault' && onVaultSave) onVaultSave(collectFields());
      };
      form.onsubmit = (e) => {
        e.preventDefault();
        form.removeAttribute('data-unsaved');
        onSave(collectFields());
      };
    }

    function renderWorldEntries(stage,x,curBook,sections,globalActives) {
      const E=escHtml, B=gpBtn, mod=cachedWorldInfoMod;
      const data=islUI.loadedBookName===curBook?islUI.loadedBookData:null;

      async function change(mutator, stayOpen=false) {
        if(wiBusy || !data || data!==islUI.loadedBookData || curBook!==islUI.loadedBookName) return;
        wiBusy=true;
        const draft=structuredClone(data);
        try {
          const focus=mutator(draft);
          await persistLoadedWorldBook(curBook,draft);
          if(data===islUI.loadedBookData) {
            islUI.loadedBookData=draft;
            islUI.editingLoreUid=stayOpen ? (focus || islUI.editingLoreUid) : (focus || '');
            if(focus) {wiLimit=Math.max(wiLimit,Object.keys(draft.entries).length);islUI.worldQuery='';}
            if(stage.isConnected) refreshPanel();
          }
        } catch(err) { showError(err.message||'世界书保存失败'); }
        finally { wiBusy=false; }
      }
      function patch(draft,id,values) {
        const v=draft.entries[id];
        const paths={order:'insertion_order',disable:'enabled',key:'keys',keysecondary:'secondary_keys',comment:'comment',content:'content',constant:'constant',vectorized:'vectorized'};
        for(const [k,value] of Object.entries(values)) {
          v[k]=value;
          mod?.setWIOriginalDataValue?.(draft,v.uid,paths[k]||'extensions.'+k.replace(/[A-Z]/g,m=>'_'+m.toLowerCase()),k==='disable'?!value:value);
        }
      }

      // Dedicated Full-Page Worldbook Entry Editor
      if(data && islUI.editingLoreUid && data.entries?.[islUI.editingLoreUid]) {
        const id=islUI.editingLoreUid, v=data.entries[id];
        const exitAfterEdit=()=>{
          islUI.editingLoreUid='';
          if(islUI.wbEditReturnSub!==null) {
            islUI.sub.world=islUI.wbEditReturnSub;
            islUI.wbEditReturnSub=null;
          }
          refreshPanel();
        };
        renderWorldEntryEditorForm(stage, {
          E,
          title: '编辑条目 · ' + (v.comment || v.key?.[0] || '未命名'),
          entry: v,
          uidLabel: `UID #${v.uid ?? id}`,
          isVault: false,
          onBack: () => {
            if (!leaveWorld()) return;
            exitAfterEdit();
          },
          onDelete: (form) => {
            if (!w.confirm('删除此世界书条目？')) return;
            form.removeAttribute('data-unsaved');
            change((draft) => {
              mod?.deleteWIOriginalDataValue?.(draft, v.uid);
              delete draft.entries[id];
              wbBooksCache.set(curBook, draft);
              if (islUI.wbEditReturnSub !== null) {
                islUI.sub.world = islUI.wbEditReturnSub;
                islUI.wbEditReturnSub = null;
              }
              return '';
            });
          },
          onClone: (form) => {
            form.removeAttribute('data-unsaved');
            change((draft) => {
              const entry = mod?.createWorldInfoEntry?.(curBook, draft);
              if (!entry) throw Error('酒馆无法创建条目');
              Object.assign(entry, structuredClone(v), { uid: entry.uid, comment: (v.comment || '条目') + ' · 副本' });
              wbBooksCache.set(curBook, draft);
              return String(entry.uid);
            }, true);
            pushIslandToast('mint', '已克隆条目', 1400);
          },
          onVaultSave: (fields) => {
            const vault = getLoreVault(x);
            const item = {
              id: 'lv_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
              sourceBook: curBook,
              uid: v.uid ?? id,
              ...fields,
              enabled: true,
            };
            vault.unshift(item);
            saveLoreVault(x, vault);
            pushIslandToast('mint', '已存入条目收藏库并启用', 1600);
          },
          onSave: (fields) => {
            change((draft) => {
              patch(draft, id, fields);
              wbBooksCache.set(curBook, draft);
              if (islUI.wbEditReturnSub !== null) {
                islUI.sub.world = islUI.wbEditReturnSub;
                islUI.wbEditReturnSub = null;
              }
              return '';
            });
            pushIslandToast('mint', '已保存世界书条目', 1500);
          },
        });
        return;
      }

      const prev=stage.querySelector('.gw');
      if(prev && prev.bookData===data && prev.bookName===curBook && prev.contains(shadow.activeElement) && !islUI.wbEntryMulti) return;
      const allEntries=data?Object.entries(data.entries).filter(([,v])=>v):[];
      const enabledCount=allEntries.filter(([,v])=>!v.disable).length;
      const disabledCount=allEntries.length - enabledCount;
      const constCount=allEntries.filter(([,v])=>Boolean(v.constant)).length;
      const vecCount=allEntries.filter(([,v])=>!v.constant && Boolean(v.vectorized)).length;
      const kwCount=allEntries.length - constCount - vecCount;
      const flt=islUI.wbEntryFilter || 'all';
      const multi=Boolean(islUI.wbEntryMulti);
      const selSet=new Set(islUI.wbEntrySelected);
      const catTabs=[
        ['all','全部',allEntries.length],
        ['on','已开启',enabledCount],
        ['off','已关闭',disabledCount],
        ['const','常驻',constCount],
        ['kw','关键字',kwCount],
        ['vec','向量',vecCount],
      ];
      stage.innerHTML=`<div class="wb-shell gp gw">
        ${wbNavBar(2)}
        <div class="wb-sheet">
          <div class="wb-sheet-tools">
            <div class="wb-mac-top">
              <button type="button" class="wb-book-trig" data-gp="pick-book" title="${E(curBook||'选择世界书')}">
                <span>${E(curBook||'选择世界书')}</span>${gpIcon('down')}
              </button>
              ${data?`
                <button type="button" class="wb-mac-btn ico pri" data-gp="create" title="新建条目" aria-label="新建条目">${gpIcon('plus')}</button>
                <button type="button" class="wb-mac-btn ico ${multi?'active':''}" data-gp="multi-toggle" title="多选删除条目" aria-label="多选删除">${gpIcon('bin')}</button>
              `:''}
            </div>
            ${data ? `<div class="wb4-search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/></svg><input type="search" value="${E(islUI.worldQuery)}" placeholder="搜索当前世界书条目名称、触发词或内容..." /></div>` : ''}
            ${data && multi ? `
              <div class="wb-multi-bar">
                <span>已选 <b>${selSet.size}</b> 项</span>
                <div class="wb-multi-acts">
                  <button type="button" class="wb-mac-btn" data-gp="multi-all">全选</button>
                  <button type="button" class="wb-mac-btn danger" data-gp="multi-del" ${selSet.size?'':'disabled'}>删除所选</button>
                  <button type="button" class="wb-mac-btn" data-gp="multi-cancel">取消</button>
                </div>
              </div>
            ` : ''}
          </div>
          ${data?`
            <div class="wbe-cats" role="tablist">
              ${catTabs.map(([cid,lbl,cnt])=>`<button type="button" class="wbe-cat ${flt===cid?'on':''}" data-gp="cat" data-cat="${cid}"><span>${lbl}</span><small>${cnt}</small></button>`).join('')}
            </div>
            <div class="wb-mac-thead"><span>条目名称</span><span>策略 · 位置</span><span>顺序</span></div>
            <div class="wb-mac-list wbe-list"></div>
            <div class="wb-mac-foot">
              <span>共 ${allEntries.length} 条 · 已启用 ${enabledCount} 条</span>
              <span class="wb-mac-foot-r">${multi?'勾选要删除的条目':'点击策略标签可切换常驻/关键字/向量'}</span>
            </div>
          `:gpEmpty(!curBook?'请先在书库新建或选择世界书':islUI.failedBook===curBook?'读取失败':'正在读取…')+(curBook&&islUI.failedBook===curBook?B('retry','重试'):'')}
        </div>
      </div>`;
      const box=stage.firstElementChild, list=box.querySelector('.wb-mac-list');
      box.bookName=curBook; box.bookData=data;
      let filteredIds=[];
      function renderRows() {
        if(!list) return;
        // 仅在首次打开或切换/刷新该世界书时计算“已开启在前 + 顺序从大到小”的排序快照；当前页内开关条目不跳位！
        if(islUI.worldSortBook!==curBook || !islUI.worldSortOrder.length) {
          islUI.worldSortBook=curBook;
          islUI.worldSortOrder=allEntries
            .slice()
            .sort(([,a],[,b])=>(Number(Boolean(a.disable))-Number(Boolean(b.disable))) || (Number(b.order??100)-Number(a.order??100)) || (Number(b.uid??0)-Number(a.uid??0)))
            .map(([id])=>id);
        }
        const rankMap=new Map(islUI.worldSortOrder.map((id,idx)=>[id,idx]));
        const q=islUI.worldQuery.trim().toLowerCase();
        const curCat=islUI.wbEntryFilter || 'all';
        const rows=allEntries.filter(([,v])=>{
          if(curCat==='on' && v.disable) return false;
          if(curCat==='off' && !v.disable) return false;
          if(curCat==='const' && !v.constant) return false;
          if(curCat==='vec' && (v.constant || !v.vectorized)) return false;
          if(curCat==='kw' && (v.constant || v.vectorized)) return false;
          if(q && ![v.comment,v.key,v.keysecondary,v.content].join(' ').toLowerCase().includes(q)) return false;
          return true;
        }).sort(([idA,a],[idB,b])=>{
          const ra=rankMap.has(idA)?rankMap.get(idA):-1;
          const rb=rankMap.has(idB)?rankMap.get(idB):-1;
          if(ra!==rb) return ra-rb;
          return (Number(b.order??100)-Number(a.order??100)) || (Number(b.uid??0)-Number(a.uid??0));
        });
        filteredIds=rows.map(([id])=>id);
        list.innerHTML=rows.slice(0,wiLimit).map(([id,v])=>{
          const pos=Number(v.position??0), role=pos===4?Number(v.role??0):0;
          const modeLabel=v.constant?'常驻':v.vectorized?'向量':'关键字';
          const modeCls=v.constant?'const':v.vectorized?'vec':'kw';
          const posObj=LORE_POSITIONS.find(a=>a.val===pos+'|'+role);
          const posLabel=posObj?.short || ('位'+pos);
          const checked=multi?selSet.has(id):!v.disable;
          return `<div class="wb-mac-row ${!multi&&v.disable?'off':''} ${multi&&checked?'selected':''}" data-uid="${E(id)}">
            <div class="wb-mac-namecell">
              <button type="button" class="wb-mac-chk ${checked?(multi?'del-on':'on'):''}" data-gp="${multi?'multi-pick':'enable'}" title="${multi?'选中删除':v.disable?'启用':'停用'}">${checked?gpIcon('check'):''}</button>
              <button type="button" class="wb-mac-title" data-gp="${multi?'multi-pick':'expand'}"><span>${E(v.comment||v.key?.[0]||'未命名条目')}</span></button>
            </div>
            <div class="wb-mac-col">
              <button type="button" class="wb-mac-mode ${modeCls}" data-gp="mode" title="点击切换 常驻 / 关键字 / 向量">${modeLabel}</button>
              <span class="wb-mac-pos" title="${E(posObj?.label||posLabel)}">${E(posLabel)}</span>
            </div>
            <div class="wb-mac-col num">${Number(v.order??100)}</div>
          </div>`;
        }).join('') || gpEmpty('当前分类下暂无匹配条目');
        if(rows.length>wiLimit) list.insertAdjacentHTML('beforeend',`<div style="padding:6px;text-align:center">${B('more','继续显示 · '+(rows.length-wiLimit))}</div>`);
        list.scrollTop=wiScroll;
      }
      renderRows();
      if(list) list.onscroll=()=>wiScroll=list.scrollTop;
      box.oninput=e=>{
        if(e.target.type==='search') {
          islUI.worldQuery=e.target.value;wiLimit=40;wiScroll=0;renderRows();
        }
      };
      box.onclick=async e=>{
        const trig=e.target.closest('[data-gp]');
        if(!trig) return;
        const op=trig.dataset.gp;
        const rowEl=e.target.closest('[data-uid]'), id=rowEl?.dataset.uid, v=data?.entries[id];
        if(op==='pick-book') {
          const gSet=new Set(globalActives||[]);
          const buildBookList=(q='')=>{
            const lq=q.trim().toLowerCase();
            return sections.map(([heading,names])=>{
              const items=lq?names.filter(b=>b.toLowerCase().includes(lq)):names;
              if(!items.length) return '';
              return `<div class="wb-book-pop-sec">${E(heading)}</div>`+items.map(b=>`
                <button type="button" class="${b===curBook?'chosen':''}" data-pick-wb="${E(b)}">
                  <span class="wb-pop-l">${gpIcon('book')}<span>${E(b)}</span></span>
                  <span>${gSet.has(b)?'<span class="wb-mac-tag on">已开</span>':''}${b===curBook?gpIcon('check'):''}</span>
                </button>`).join('');
            }).join('')||'<div class="gp-empty">无匹配世界书</div>';
          };
          showFlyout(trig,`<input type="search" class="wb-book-pop-q" placeholder="搜索世界书..."><div data-wb-pop-list>${buildBookList()}</div>`,true);
          const pop=$('.island-pop');
          if(pop) {
            pop.classList.add('wb-book-pop');
            const qInp=pop.querySelector('.wb-book-pop-q');
            const pList=pop.querySelector('[data-wb-pop-list]');
            qInp?.addEventListener('input',()=>{ if(pList) pList.innerHTML=buildBookList(qInp.value); });
            pop.addEventListener('click',async ev=>{
              const pickBtn=ev.target.closest('[data-pick-wb]');
              if(!pickBtn) return;
              const nextBook=pickBtn.dataset.pickWb;
              closeFlyout();
              islUI.activeBookName=nextBook;
              islUI.worldQuery=islUI.editingLoreUid='';
              islUI.worldSortBook=''; islUI.worldSortOrder=[];
              islUI.wbEntryMulti=false; islUI.wbEntrySelected=[];
              wiLimit=40; wiScroll=0;
              const p=ensureWorldBookLoaded(nextBook);
              refreshPanel(); await p; schedulePanel();
            });
          }
          return;
        }
        if(op==='multi-toggle') {
          islUI.wbEntryMulti=!islUI.wbEntryMulti;
          islUI.wbEntrySelected=[];
          refreshPanel();
          return;
        }
        if(op==='multi-cancel') {
          islUI.wbEntryMulti=false;
          islUI.wbEntrySelected=[];
          refreshPanel();
          return;
        }
        if(op==='multi-all') {
          islUI.wbEntrySelected = selSet.size===filteredIds.length ? [] : filteredIds.slice();
          refreshPanel();
          return;
        }
        if(op==='multi-pick' && id) {
          if(selSet.has(id)) selSet.delete(id); else selSet.add(id);
          islUI.wbEntrySelected=Array.from(selSet);
          refreshPanel();
          return;
        }
        if(op==='multi-del' && selSet.size) {
          const ids=Array.from(selSet);
          if(!w.confirm(`确定删除选中的 ${ids.length} 条世界书条目？`)) return;
          islUI.wbEntryMulti=false; islUI.wbEntrySelected=[];
          await change(draft=>{
            for(const k of ids) {
              const entry=draft.entries[k];
              if(entry) mod?.deleteWIOriginalDataValue?.(draft,entry.uid);
              delete draft.entries[k];
            }
            return '';
          });
          pushIslandToast('mint',`已删除 ${ids.length} 条条目`,1600);
          return;
        }
        if(op==='cat') {
          islUI.wbEntryFilter=trig.dataset.cat||'all';
          wiLimit=40; wiScroll=0;
          box.querySelectorAll('.wbe-cat').forEach(b=>b.classList.toggle('on',b.dataset.cat===islUI.wbEntryFilter));
          renderRows();
          return;
        }
        if(op==='retry') {const request=ensureWorldBookLoaded(curBook);refreshPanel();await request;schedulePanel();}
        if(op==='more') {wiLimit+=40;renderRows();}
        if(op==='expand' && id) {
          islUI.wbEditReturnSub=2;
          islUI.editingLoreUid=id;
          refreshPanel();
        }
        if(op==='enable' && id) change(draft=>{patch(draft,id,{disable:!v.disable});wbBooksCache.set(curBook,draft);});
        if(op==='mode' && id) change(draft=>{
          // Cycle: 常驻 -> 关键字 -> 向量 -> 常驻
          const nextConst = !v.constant && Boolean(v.vectorized);
          const nextVec = !v.constant && !v.vectorized;
          patch(draft,id,{constant:nextConst,vectorized:nextVec});
          wbBooksCache.set(curBook,draft);
        });
        if(op==='create') change(draft=>{
          const entry=mod?.createWorldInfoEntry?.(curBook,draft);
          if(!entry) throw Error('酒馆无法创建条目');
          return String(entry.uid);
        },true);
        if(op==='replace') {const area=box.querySelector('[data-replace]');area.hidden=!area.hidden;measureAndSyncIslandHeight();}
        if(op==='apply') {
          const search=islUI.worldQuery, replacement=box.querySelector('[name=replacement]').value;
          if(!search) return showError('请先输入要查找的正文');
          const ids=Object.keys(data.entries).filter(k=>data.entries[k].content?.includes(search));
          if(!ids.length) return showError('正文中没有匹配内容');
          if(w.confirm('在 '+ids.length+' 条正文中替换「'+search+'」为「'+replacement+'」？')) change(draft=>{
            for(const k of ids) patch(draft,k,{content:data.entries[k].content.split(search).join(replacement)});
          });
        }
      };
    }


    async function ensureWorldBookLoaded(bookName) {
      if (!bookName) return (islUI.loadedBookName = '', islUI.loadedBookData = null);
      if (islUI.loadedBookName === bookName && islUI.loadedBookData) return islUI.loadedBookData;
      const request=++bookRequest;
      islUI.failedBook='';
      islUI.loadingBook=bookName;
      const mod=await primeWorldInfoMod();
      let data=null;
      try {data=await mod?.loadWorldInfo?.(bookName);} catch (_) {}
      if(!data && request===bookRequest && typeof w.fetch==='function'){
        try {
          const headers=current().c?.getRequestHeaders?.() || {'Content-Type':'application/json'};
          const res=await w.fetch('/api/worldinfo/get',{method:'POST',headers,body:JSON.stringify({name:bookName})});
          if(res.ok) data=await res.json();
        } catch (_) {}
      }
      if(request!==bookRequest) return null;
      islUI.loadingBook='';
      if(!data || typeof data!=='object' || Array.isArray(data) || data.error) data=null;
      if(!data) islUI.failedBook=bookName;
      if (data && typeof data === 'object') {
        data.entries ||= {};
        islUI.loadedBookName = bookName;
        islUI.loadedBookData = data;
        wbBooksCache.set(bookName, data);
      }
      return data;
    }

    async function persistLoadedWorldBook(name=islUI.loadedBookName,data=islUI.loadedBookData) {
      if (!name || !data) throw Error('未选择世界书');
      const mod = await primeWorldInfoMod();
      if (typeof mod?.saveWorldInfo === 'function') return mod.saveWorldInfo(name, data, true);
      const headers = current().c?.getRequestHeaders?.() || { 'Content-Type': 'application/json' };
      const res=await w.fetch('/api/worldinfo/edit', { method: 'POST', headers, body: JSON.stringify({ name, data }) });
      if(!res.ok) throw Error('保存世界书失败');
    }

    function downloadJsonFile(filename, obj) {
      const blob = new w.Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' });
      const url = w.URL.createObjectURL(blob);
      const a = d.createElement('a');
      a.href = url;
      a.download = filename;
      d.body.appendChild(a);
      a.click();
      a.remove();
      w.setTimeout(() => w.URL.revokeObjectURL(url), 1500);
    }

    function downloadTextFile(filename, text, mime = 'text/plain;charset=utf-8') {
      const blob = new w.Blob([text], { type: mime });
      const url = w.URL.createObjectURL(blob);
      const a = d.createElement('a');
      a.href = url;
      a.download = filename;
      d.body.appendChild(a);
      a.click();
      a.remove();
      w.setTimeout(() => w.URL.revokeObjectURL(url), 1500);
    }

    async function fetchChatEntriesForRecord(x, cid) {
      const curId = strip(x.c?.getCurrentChatId?.() ?? x.c?.chatId);
      if (x.subject && typeof w.fetch === 'function') {
        try {
          const headers = x.c?.getRequestHeaders?.() || { 'Content-Type': 'application/json' };
          const url = x.group ? '/api/chats/group/get' : '/api/chats/get';
          const body = x.group
            ? { id: cid }
            : { ch_name: x.subject.name, file_name: cid, avatar_url: x.subject.avatar };
          const res = await w.fetch(url, { method: 'POST', headers, body: JSON.stringify(body) });
          if (res.ok) {
            const data = await res.json();
            if (Array.isArray(data) && data.length) return data;
          }
        } catch (_) {}
      }
      if (cid === curId && Array.isArray(x.c?.chat) && x.c.chat.length) {
        return [{ user_name: x.user, character_name: x.name, create_date: new Date().toISOString() }, ...x.c.chat];
      }
      return [];
    }

    function promptFileUpload(accept, cb) {
      const inp = $('#isl-file-inp');
      if (!inp) return;
      inp.value = '';
      inp.accept = accept;
      islUI.fileCallback = cb;
      inp.click();
    }

    /* =========================================================
       2D. Floating Rounded Dropdown Picker (#isl-float-menu)
       ========================================================= */
    function openFloatMenu(kind) {
      islUI.floatMenu = islUI.floatMenu === kind ? '' : kind;
      islUI.floatQuery = '';
      if(openMenu==='api'){renderFloatMenu(current());measureAndSyncIslandHeight();}
      else refreshPanel();
    }

    function renderFloatMenu(x) {
      const box = $('#isl-float-menu');
      if (!islUI.floatMenu) {
        box.hidden = true;
        box.replaceChildren();
        return;
      }
      let title = '', items = [], customTop = '';
      const kind = islUI.floatMenu;

      if (kind === 'api-profiles') {
        const st = readLiveApiState(x);
        title = 'API 连接配置文件';
        items.push({ act: 'pick-cm', val: '__none__', title: '<None> · 手动当前连接', sub: '直接调整下方来源、凭证与模型', active: !st.activeProfile });
        for (const p of st.profiles) {
          items.push({
            act: 'pick-cm',
            val: p.selectVal,
            title: p.name,
            sub: [p.model, p.url].filter(Boolean).join(' · ') || p.api,
            active: st.activeProfile===p,
          });
        }
      } else if (kind === 'api-sources') {
        const st = readLiveApiState(x);
        title = '聊天补全来源';
        for (const s of API_SOURCES) {
          items.push({
            act: 'pick-src',
            val: s.id + '|' + s.fmt,
            title: s.label,
            sub: s.id === 'vertexai' ? '支持 Service Account JSON 与 Express API Key' : s.urlMode === 'custom_url' ? '自定义端点基础 URL' : '官方平台或反代直连',
            active: st.source === s.id && (s.id !== 'custom' || (st.fmt || 'openai_compat') === s.fmt),
          });
        }
      } else if (kind === 'vertex-regions') {
        const st = readLiveApiState(x);
        title = 'Google Vertex AI 地区';
        customTop = `
          <div class="isl-combo-bar" style="padding:0 2px 2px">
            <input id="isl-fm-region-inp" class="isl-input pill" style="height:31px;font-size:12.5px" type="text" value="${escHtml(st.vertexRegion)}" placeholder="输入自定义区域 (如 global)..." />
            <button type="button" class="isl-pill-btn primary" style="height:31px" data-act="apply-custom-region">确定</button>
          </div>
        `;
        for (const r of VERTEX_REGIONS) {
          items.push({
            act: 'pick-vregion',
            val: r,
            title: r,
            sub: r === 'global' ? '全球多区域端点 (Gemini 推荐)' : '',
            active: st.vertexRegion === r,
          });
        }
      } else if (kind === 'api-models') {
        const st = readLiveApiState(x);
        title = '选择或输入模型';
        customTop = `
          <div class="isl-combo-bar" style="padding:0 2px 2px">
            <input id="isl-fm-model-inp" class="isl-input pill" style="height:31px;font-size:12.5px" type="text" value="${escHtml(st.model)}" placeholder="直接输入模型名 (如 gemini-4-argon)..." />
            <button type="button" class="isl-pill-btn white" style="height:31px;padding:0 10px" data-act="fetch-models">${symbol('refresh')}拉取</button>
            <button type="button" class="isl-pill-btn primary" style="height:31px;padding:0 11px" data-act="apply-custom-model">确定</button>
          </div>
        `;
        for (const m of readAvailableModelsForSource(st)) {
          items.push({ act: 'pick-model', val: m, title: m, sub: '', active: m === st.model });
        }
      } else if (kind === 'api-postproc') {
        const st = readLiveApiState(x);
        title = '提示词后处理';
        for (const p of readPostProcOptions()) {
          items.push({ act: 'pick-pp', val: p.id, title: p.label, sub: '', active: st.postProc === p.id });
        }
      } else if (kind === 'api-secrets') {
        const st = readLiveApiState(x);
        title = st.source === 'vertexai' && st.vertexAuthMode === 'full' ? '切换服务账号 JSON' : '切换已存密钥';
        for (const s of st.secList) {
          items.push({ act: 'pick-sec', val: s.id, title: s.label || s.id, sub: s.value || '', active: Boolean(s.active) });
        }
      } else if (kind === 'presets') {
        const st = readPresetState(x);
        title = '切换预设';
        for (const e of st.entries) {
          items.push({ act: 'pick-preset', val: e.name, title: e.name, sub: '', active: e.name === st.active });
        }
      } else if (kind === 'personas' || kind === 'char-persona') {
        const pState = readPersonasState(x);
        title = kind === 'char-persona' ? '切换或绑定角色人设' : '切换用户人设';
        for (const p of pState.list) {
          items.push({
            act: 'pick-persona',
            val: p.id,
            title: p.name + (p.title ? ` (${p.title})` : ''),
            sub: p.description.replace(/\s+/g, ' ').slice(0, 38) || '无描述',
            active: p.active,
            extraBind: kind === 'char-persona' ? { id: p.id, bound: p.boundToChar } : null,
          });
        }
      } else if (kind === 'worldbooks' || kind === 'char-world') {
        const books = listWorldBookNames(x);
        const prof = readCharProfile(x);
        title = kind === 'char-world' ? '绑定角色主世界书' : '选择世界书';
        if (kind === 'char-world') {
          items.push({ act: 'bind-char-wb', val: '', title: '未绑定', sub: '', active: !prof.world });
        }
        for (const b of books) {
          items.push({
            act: kind === 'char-world' ? 'bind-char-wb' : 'pick-wbook',
            val: b,
            title: b,
            sub: prof.world === b ? '当前角色主书' : '',
            active: kind === 'char-world' ? prof.world === b : (islUI.activeBookName || prof.world) === b,
          });
        }
      } else if (kind === 'char-preset') {
        const st = readPresetState(x);
        const bound = getBoundPresetForKey(x.key);
        title = '绑定角色专属预设';
        items.push({ act: 'bind-char-pr', val: '', title: '跟随全局预设', sub: '', active: !bound });
        for (const e of st.entries) {
          items.push({ act: 'bind-char-pr', val: e.name, title: e.name, sub: '', active: bound === e.name });
        }
      } else if (kind.startsWith('lore-pos:')) {
        const rawKey = kind.slice(9);
        const en = islUI.loadedBookData?.entries?.[rawKey] || {};
        const curVal = `${Number(en.position ?? 0)}|${Number(en.position) === 4 ? Number(en.role ?? 0) : 0}`;
        title = '世界书条目插入位置';
        for (const lp of LORE_POSITIONS) {
          items.push({ act: 'pick-lore-pos', val: `${rawKey}|${lp.pos}|${lp.role}`, title: lp.label, sub: '', active: curVal === lp.val });
        }
      }

      const q = islUI.floatQuery.trim().toLowerCase();
      const filtered = q ? items.filter((it) => `${it.title} ${it.sub}`.toLowerCase().includes(q)) : items;

      box.hidden = false;
      box.innerHTML = `
        <div class="fm-head">
          <strong>${escHtml(title)}</strong>
          <button type="button" class="isl-icon-btn" style="width:24px;height:24px" data-act="close-fm">${symbol('close')}</button>
        </div>
        ${customTop}
        ${items.length > 5 ? `<input id="isl-fm-q" class="fm-search" type="search" value="${escHtml(islUI.floatQuery)}" placeholder="搜索..." />` : ''}
        <div class="fm-list">
          ${filtered.map((it) => `
            <div class="fm-item ${it.active ? 'active' : ''}">
              <button type="button" class="fm-item-main" data-fm-act="${it.act}" data-fm-val="${escHtml(it.val)}">
                <span class="fm-item-title">${it.active ? '✓ ' : ''}${escHtml(it.title)}</span>
                ${it.sub ? `<span class="fm-item-sub">${escHtml(it.sub)}</span>` : ''}
              </button>
              ${it.extraBind ? `<button type="button" class="entry-badge ${it.extraBind.bound ? 'mint' : ''}" data-bind-p-char="${escHtml(it.extraBind.id)}">${it.extraBind.bound ? '已绑角色' : '绑角色'}</button>` : ''}
            </div>
          `).join('') || '<div style="padding:14px;text-align:center;color:var(--isl-sub);font-size:12px">无匹配项</div>'}
        </div>
      `;
    }

    /* =========================================================
       2E. Dynamic Height Sync & Island Open/Close Lifecycle
       ========================================================= */
    // Leave live controls in their original drawers. Their owners keep all events,
    // sortables, Vue instances and data. Only the visible rectangle belongs to Grid.
    let live=null;
    function liveId(sub) {
      if (openMenu === 'ext') return sub ? 'extensionsMenu' : 'rm_extensions_block';
      if (openMenu === 'sys') return ['user-settings-block', 'AdvancedFormatting', 'Backgrounds'][sub];
    }

    function updateEar(x = current()) {
      if (!openMenu) return;
      const main = native('main_api');
      const completion = !main || main.value === 'openai';
      const label = completion ? activePresetLabel() :
        (x.c?.getPresetManager?.(main.value)?.getSelectedPresetName?.()?.trim() || '');

      const state = x.c?.onlineStatus ?? w.online_status;
      const connected = state ? state !== 'no_connection' : !!d.querySelector('#online_status_indicator.success,.online_status_indicator.success');
      put('isl-ear-chat', [computeChatStats(x).floors + ' 楼', label].filter(Boolean).join(' · '));

      put('isl-ear-time', new Date().toTimeString().slice(0, 5));
      $('#isl-ear-dot').toggleAttribute('data-connected', connected);
      const bind = native('grid-bind');
      if (bind) {
        bind.hidden = !completion || !x.key;
        const bound = !!x.key && getBoundPresetForKey(x.key) === label;
        bind.textContent = bound ? '已绑定' : '绑角色';
        bind.setAttribute('aria-pressed', String(bound));
      }
    }

    function positionLive() {
      if (!live?.panel || !live.slot.isConnected) return;
      const viewportHeight = Math.round(w.visualViewport?.height || w.innerHeight) + 'px';
      if (island.style.getPropertyValue('--isl-visible-height') !== viewportHeight) island.style.setProperty('--isl-visible-height', viewportHeight);
      const rect = live.slot.getBoundingClientRect();
      for (const key of ['left', 'top', 'width', 'height']) {
        const value = rect[key] + 'px';
        const name = '--grid-live-' + key;
        if (root.style.getPropertyValue(name) !== value) root.style.setProperty(name, value);
      }
    }


    function notifyControl(control) {
      if (!control) return;
      for (const type of ['input','change']) control.dispatchEvent(new w.Event(type, { bubbles:true }));
      const jq = w.jQuery || w.$;
      if (typeof jq === 'function') {
        try { jq(control).trigger('input').trigger('change'); } catch (_) {}
      }
    }




    // Native order remains authoritative. Metadata uses the existing preset extension keys.
    const groupKey = 'presetPromptGroups', starKey = 'presetPromptFavorites';
    let gp = { page:'list', query:'', only:false, stars:false, y:0 };
    let dragging = false, groupWrites = Promise.resolve();
    const gridManager = () => cachedOpenAiMod?.promptManager || current().c?.promptManager;

    function legacyGroups(source,order) {
      const entries=[source,source?.groups,source?.entries,source?.entryGroups,source?.items].find(Array.isArray)||[];
      const ids=order.map(r=>r.identifier), state={groups:[],prompts:Object.create(null)};
      for(const [index,item] of entries.entries()) {
        if(!item) continue;
        let members=item.memberIdentifiers;
        if(!Array.isArray(members)) {
          const a=ids.indexOf(item.startIdentifier), b=ids.indexOf(item.endIdentifier);
          if(a<0 || b<0) continue;
          const offset=item.mode==='exclusive'?1:0;
          members=ids.slice(Math.min(a,b)+offset,Math.max(a,b)+1-offset);
        }
        const id=String(item.id||'legacy-'+index);
        const valid=members.filter(k=>ids.includes(k)&&!state.prompts[k]);
        if(!valid.length) continue;
        state.groups.push({id,name:String(item.name||'未命名分组'),order:index,enabled:true,collapsed:true});
        for(const k of valid) state.prompts[k]={groupId:id};
      }
      return state;
    }
    function presetData(pm = gridManager()) {
      if (!pm?.getPromptOrderForCharacter || !pm.serviceSettings?.prompts) return null;
      const who = pm.activeCharacter || {id:pm.configuration?.promptOrder?.dummyId};
      if (who.id == null) return null;
      const order = pm.getPromptOrderForCharacter(who);
      if (!Array.isArray(order)) return null;
      const settings = pm.serviceSettings, mgr = current().c?.getPresetManager?.('openai');
      const name = mgr?.getSelectedPresetName?.() || settings.preset_settings_openai;
      const stored = name && mgr?.getCompletionPresetByName?.(name)?.extensions;
      const saved = stored?.baibaiToolkit;
      const meta = settings.extensions?.baibaiToolkit;
      const raw = meta?.[groupKey] ?? saved?.[groupKey] ?? legacyGroups(settings.extensions?.entryGrouping ?? stored?.entryGrouping,order);
      const fav = meta?.[starKey] ?? saved?.[starKey] ?? {};
      const groups = Array.isArray(raw.groups) ? raw.groups.filter(g=>g?.id) : [];
      const links = raw.prompts || {};
      const stars = new Set(Array.isArray(fav) ? fav : fav.promptIds || []);
      return {pm,who,settings,mgr,name,order,groups,links,stars,raw,fav};
    }
    function storeMeta(s, key=groupKey) {
      const value = key===groupKey ? {...s.raw,groups:s.groups.map((g,order)=>({...g,order})),prompts:s.links}
        : {...(Array.isArray(s.fav)?{}:s.fav),version:1,promptIds:[...s.stars]};
      s.settings.extensions ||= {};
      (s.settings.extensions.baibaiToolkit ||= {})[key] = value;
      if (!s.name || !s.mgr?.writePresetExtensionField) return;
      const spec = {name:s.name,path:'baibaiToolkit.'+key,value:structuredClone(value)};
      groupWrites = groupWrites.then(()=>s.mgr.writePresetExtensionField(spec))
        .catch(()=>showError('分组或收藏写入失败，请重新保存预设'));
    }
    function groupGate() {
      const pm = gridManager();
      if (!pm?.getPromptCollection || dead || groupGate.pm === pm) return;
      groupGate.pm = pm;
      function muted() {
        if(dead) return new Set();
        const s = presetData(pm);
        if (!s) return new Set();
        const off = new Set(s.groups.filter(g=>g.enabled===false).map(g=>g.id));
        return new Set(Object.keys(s.links).filter(id=>off.has(s.links[id]?.groupId)));
      }
      const collect = pm.getPromptCollection, disabled = pm.isPromptDisabledForActiveCharacter;
      function filtered(...args) {
        const ids = muted();
        if (!ids.size) return collect.apply(this,args);
        const restore = [];
        try {
          for (const ref of presetData(pm).order) {
            if (ids.has(ref.identifier) && ref.enabled) {
              restore.push([ref,ref.enabled]);
              ref.enabled = false;
            }
          }
          return collect.apply(this,args);
        } finally {
          for (const [ref,enabled] of restore) ref.enabled = enabled;
        }
      }
      function isOff(id) { return muted().has(id) || disabled.call(this,id); }
      pm.getPromptCollection = filtered;
      if (typeof disabled==='function') pm.isPromptDisabledForActiveCharacter = isOff;
      unsub.push(()=>{
        if (pm.getPromptCollection===filtered) pm.getPromptCollection = collect;
        if (pm.isPromptDisabledForActiveCharacter===isOff) pm.isPromptDisabledForActiveCharacter = disabled;
      });
    }
    const gpPaths = {
      pin:'M19 10c0 5-7 12-7 12S5 15 5 10a7 7 0 1 1 14 0ZM14 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
      heart:'M12 21 3.5 12.5C-2 6 6 0 12 6c6-6 14 0 8.5 6.5Z',
      sparkle:'M10 3q0 9 8 10-8 1-8 9-1-8-8-9 7-1 8-10M19 2v6M16 5h6',
      link:'M10 13a4.5 4.5 0 0 0 6.4 0l2.4-2.4a4.5 4.5 0 0 0-6.4-6.4L11 5.6M14 11a4.5 4.5 0 0 0-6.4 0L5.2 13.4a4.5 4.5 0 1 0 6.4 6.4L13 18.4',
      globe:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM3.6 9h16.8M3.6 15h16.8M12 3a13.5 13.5 0 0 1 0 18M12 3a13.5 13.5 0 0 0 0 18',
      key:'M15 9a4 4 0 1 0-3.5 3.96L4 20.5V22h3v-2h2v-2h2l1.6-1.6A4 4 0 0 0 15 9Z',
      plug:'M9 3v6M15 3v6M6 9h12v3.5a6 6 0 0 1-12 0V9ZM12 18.5V21',
      userCircle:'M12 12a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4ZM5.8 18.6a6.8 6.8 0 0 1 12.4 0M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z',
      chat:'M20 11.5a8 8 0 0 1-11.9 7L4 20l1.4-4.1A8 8 0 1 1 20 11.5Z',
      grid:'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
      book:'M5 4.5A2.5 2.5 0 0 1 7.5 2H19v18H7.5A2.5 2.5 0 0 0 5 22V4.5ZM5 19.5A2.5 2.5 0 0 1 7.5 17H19',
      chevL:'M15 6l-6 6 6 6',
      chevR:'M9 6l6 6-6 6',
      bin:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7',
      copy:'M9 9h12v12H9zM5 15H3V3h12v2',
      upload:'M12 16V3M7 8l5-5 5 5M4 15v5h16v-5',
      download:'M12 3v13M7 11l5 5 5-5M4 17v4h16v-4',
      minus:'M4 12h16',
      edit:'M14 5l5 5M4 20l5-1L21 7l-5-5L4 14z', more:'M5 12h.1M12 12h.1M19 12h.1',
      back:'M15 5l-7 7 7 7', plus:'M5 12h14M12 5v14', check:'M5 12l5 5 9-10',
      folder:'M3 6q0-2 2-2h5l2 3h7q2 0 2 2v9q0 2-2 2H5q-2 0-2-2z',
      star:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',
      library:'M4 4v16M9 4v16M14 5l5 15', filter:'M3 6h18M6 12h12M9 18h6',
      down:'M6 9l6 6 6-6',search:'M17 17l4 4M18 10.5a7.5 7.5 0 1 0-15 0 7.5 7.5 0 0 0 15 0',
      power:'M12 3v9M6 6a9 9 0 1 0 12 0',
      max:'M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7',
      min:'M4 14h6v6M20 10h-6V4M14 10l7-7M10 14l-7 7',
      sliders:'M4 7h16M4 17h16M9 4v6M15 14v6',
      shield:'M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z'
    };
    function gpIcon(key) {
      return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${key==='more'?4:1.65}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${gpPaths[key]}"/></svg>`;
    }
    const gpBtn = (act,title,icon,id='',cls='')=>`<button type="button" class="${cls}" data-gp="${act}" data-id="${escHtml(id)}" title="${escHtml(title)}" aria-label="${escHtml(title)}">${icon ? gpIcon(icon) : escHtml(title)}</button>`;
    const gpOption = (v,t,on)=>`<option value="${escHtml(v)}" ${on?'selected':''}>${escHtml(t)}</option>`;
    const gpEmpty = t=>`<p class="gp-empty">${escHtml(t)}</p>`;
    function gpLibrary() {
      const c = current().c;
      const ext = c.extensionSettings;
      if (!ext) throw Error('无法读取酒馆扩展设置');
      return (ext.gridMinimalLibrary ||= []);
    }

    function mergeLibrary(data) {
      const items=Array.isArray(data)?data:data?.items;
      if(!Array.isArray(items)) throw Error('没有可导入的全局库数据');
      const lib=gpLibrary();
      let count=0;
      for(const item of items) {
        if(typeof item?.content!=='string' || typeof item.name!=='string') continue;
        if(lib.some(p=>(item.id && item.id===p.source) || (item.name===p.prompt.name && item.content===p.prompt.content))) continue;
        const folder=data.groups?.find(g=>g.id===item.groupId)?.name;
        const prompt={name:item.name,content:item.content,role:'system'};
        const extra=item.prompt;
        if(extra) {
          if(['system','assistant','user'].includes(extra.role)) prompt.role=extra.role;
          for(const k of ['injection_position','injection_depth','injection_order']) if(Number.isInteger(extra[k])) prompt[k]=extra[k];
          if(Array.isArray(extra.injection_trigger)) prompt.injection_trigger=extra.injection_trigger.filter(t=>typeof t==='string');
        }
        lib.push({id:gridManager().getUuidv4(),source:item.id,folder,prompt});
        count++;
      }
      if(count) current().c.saveSettingsDebounced();
      pushIslandToast('mint','已导入 '+count+' 条',2000);
    }
    async function importLibrary() {
      if(!w.BaiBaoKu?.database) {
        await new Promise((resolve,reject)=>{
          const script=d.createElement('script');
          script.src='/api/plugins/baibaoku/v1/client.js';
          script.onload=resolve;
          script.onerror=()=>reject(Error('未连接 BaiBaoKu，可从 JSON 导入'));
          d.head.append(script);
        });
      }
      if(!w.BaiBaoKu?.database) throw Error('请检查 BaiBaoKu 服务');
      const result=await w.BaiBaoKu.database('bai-bai-toolkit').get('preset-global-prompts','library');
      if(!result?.exists) throw Error('未找到柏宝箱全局库');
      mergeLibrary(result.value);
    }
    function gpBack(page='list') {
      if (gp.dirty && !w.confirm('放弃未保存的修改？')) return false;
      Object.assign(gp,{page,dirty:false,draft:null,id:'',libraryQuery:''});
      return true;
    }
    function gpEditor(p,pm,libraryItem) {
      const opt = (key,defs) => {
        const sel = native('completion_prompt_manager_popup_entry_form_'+key);
        const labels = new Map(defs.map(([k,v])=>[String(k),v]));
        const available = Array.from(sel?.options||[]).filter(o=>!o.disabled).map(o=>[o.value,labels.get(o.value)||o.text.trim()]);
        return available.length ? available : defs;
      };
      function select(key,defs) {
        const opts = opt(key,defs), val = String(p[key]??opts[0][0]);
        if (!opts.some(([k])=>String(k)===val)) opts.push([val,val]);
        return `<select class="ed-sel" name="${key}">${opts.map(([k,t])=>gpOption(k,t,String(k)===val)).join('')}</select>`;
      }
      const triggers = opt('injection_trigger',[['normal','常规'],['continue','续写'],['impersonate','扮演'],['swipe','滑动'],['regenerate','重生成'],['quiet','静默']]);
      const activeTrigs = triggers.filter(([k])=>p.injection_trigger?.includes(k)).map(([,t])=>t);
      const trigSummary = activeTrigs.length ? activeTrigs.join(' · ') : '全部触发（默认）';
      const contentLen = String(p.content||'').length;
      return `<form class="gp-editor ed-shell">
        <div class="gp-form ed-scroll">
          <div class="ed-row-2">
            <div class="ed-field grow">
              <span class="ed-lbl">条目名称</span>
              <input class="ed-inp" required name="name" value="${escHtml(p.name)}" placeholder="输入条目名称">
            </div>
            ${libraryItem?`<div class="ed-field" style="flex:0 1 110px"><span class="ed-lbl">文件夹</span><input class="ed-inp" name="folder" placeholder="未分类" value="${escHtml(libraryItem.folder)}"></div>`:''}
          </div>
          <div class="ed-row-3">
            <div class="ed-field grow"><span class="ed-lbl">角色</span>${select('role',[['system','系统'],['user','用户'],['assistant','AI']])}</div>
            <div class="ed-field grow"><span class="ed-lbl">注入位置</span>${select('injection_position',[[0,'相对位置'],[1,'聊天深度']])}</div>
            <div class="ed-field w-num" data-depth ${Number(p.injection_position)===1?'':'hidden'}><span class="ed-lbl">深度</span><input class="ed-inp num" type="number" name="injection_depth" min="0" max="9999" required value="${escHtml(p.injection_depth??4)}"></div>
            <div class="ed-field w-num" data-depth-ord ${Number(p.injection_position)===1?'':'hidden'}><span class="ed-lbl">顺序</span><input class="ed-inp num" type="number" name="injection_order" min="0" max="9999" required value="${escHtml(p.injection_order??100)}"></div>
          </div>
          <div class="ed-rec-wrap">
            <span class="ed-lbl">触发器与注入规则</span>
            <button type="button" class="ed-multi-trig" data-gp-trig-toggle>
              ${gpIcon('sliders')}<span data-gp-trig-txt>${escHtml(trigSummary)}</span>${gpIcon('down')}
            </button>
            <div class="ed-multi-pop" data-gp-trig-pop hidden>
              ${triggers.map(([k,t])=>`<label class="ed-chk-opt"><input name="trigger" type="checkbox" value="${escHtml(k)}" ${p.injection_trigger?.includes(k)?'checked':''}><span>${escHtml(t)}</span></label>`).join('')}
              ${pm.overridablePrompts?.includes(p.identifier)?`<label class="ed-chk-opt" style="border-top:1px solid var(--isl-line);padding-top:4px;margin-top:2px"><input name="forbid_overrides" type="checkbox" ${p.forbid_overrides?'checked':''}><span>禁止角色卡覆盖</span></label>`:''}
            </div>
          </div>
          <div class="ed-body-card">
            <textarea class="ed-textarea" name="content" placeholder="输入提示词正文…" ${p.marker?'readonly':''}>${escHtml(p.content)}</textarea>
          </div>
        </div>
        <footer class="ed-foot">
          <span class="ed-foot-uid" data-cnt>${contentLen} 字</span>
          <div class="ed-foot-acts">
            <button type="button" class="ed-btn" data-ed-copy>${gpIcon('copy')}<span>复制</span></button>
            <button type="button" class="ed-btn" data-gp="back">取消</button>
            <button class="ed-btn pri" type="submit">保存</button>
          </div>
        </footer>
      </form>`;
    }

    function gpDrag(box,drop) {
      let press, target, below;
      const point = e=>e.touches?.[0] || e;
      function clear() {
        clearTimeout(press?.timer);
        press?.row.classList.remove('lifting');
        target?.classList.remove('before','after');
        press = target = null;
        dragging = false;
      }
      function begin(e) {
        if (e.pointerType==='touch') return;
        clear();
        const row = e.target.closest('[data-drop]');
        if (!row || e.target.closest('button:not(.gp-tag),input,select') || (e.touches ? e.touches.length!==1 : e.button!==0)) return;
        const {clientX:x,clientY:y} = point(e);
        press = {row,x,y,timer:setTimeout(()=>{
          if (!row.isConnected) return clear();
          row.classList.add('lifting');
          dragging = true;
        },400)};
        if (!e.touches) (e.target.closest('button')||row).setPointerCapture(e.pointerId);
      }
      function move(e) {
        if (!press || e.pointerType==='touch') return;
        const {clientX:x,clientY:y} = point(e);
        if (!dragging) {
          if (Math.hypot(x-press.x,y-press.y)>8) clear();
          return;
        }
        if (e.cancelable) e.preventDefault();
        const list = box.querySelector('.gp-list'), bounds = list.getBoundingClientRect();
        if (y<bounds.top+26 || y>bounds.bottom-26) list.scrollTop += y<bounds.top+26 ? -10 : 10;
        target?.classList.remove('before','after');
        target = shadow.elementFromPoint(x,y)?.closest('[data-drop]');
        if (!target || target===press.row) return;
        const rect = target.getBoundingClientRect();
        below = y>rect.top+rect.height/2;
        target.classList.add(below?'after':'before');
      }
      function end(e) {
        if (!press || e.pointerType==='touch') return;
        const src=press.row, dest=target, active=dragging;
        clear();
        if (active) {
          e.stopPropagation();
          if (e.cancelable) e.preventDefault();
          if (dest && dest!==src) drop(src.dataset,dest.dataset,below);
        }
      }
      box.addEventListener('touchstart',begin,{passive:true});
      box.addEventListener('touchmove',move,{passive:false});
      box.addEventListener('touchend',end,{passive:false});
      box.ontouchcancel = clear;
      box.onpointerdown = begin;
      box.onpointermove = move;
      box.onpointerup = end;
      box.onpointercancel = e=>{if(e.pointerType!=='touch') clear();};
      box.oncontextmenu = e=>{if(e.target.closest('[data-drop]')) e.preventDefault();};
      box.addEventListener('grid-cancel',clear);
    }

    function renderGridPresets(stage,x,deep) {
      groupGate();
      const s = presetData(), preset = readPresetState(x);
      if (!s) { stage.innerHTML = gpEmpty('等待酒馆载入预设…'); return; }
      const {pm,who,order,groups,stars,settings} = s;
      const key = JSON.stringify([s.name || preset.active,who.id]);
      if (gp.key!==key) gp={key,page:'list',query:'',only:false,stars:false,y:0};
      const page = gp.page, E=escHtml, B=gpBtn;
      const titles = {libraryEdit:'编辑库条目',edit:gp.id?'编辑条目':'新建条目',menu:'条目操作',group:gp.id?'编辑分组':'新建分组',tools:'管理预设',lib:'全局库'};
      island.toggleAttribute('data-detail',page!=='list');
      if (titles[page]) put('isl-title-txt',titles[page]);
      const old = stage.querySelector('.gp');
      if (old?.dataset.key===key && old.dataset.view===page &&
          (dragging || ['edit','libraryEdit','group'].includes(page) || old.contains(shadow.activeElement) && shadow.activeElement?.matches('input,textarea'))) return;
      old?.dispatchEvent(new Event('grid-cancel'));
      const byId = id=>pm.getPromptById(id);
      const groupOf = id=>groups.find(g=>g.id===s.links[id]?.groupId);
      const attached = new Set(order.map(r=>r.identifier));
      const members = g=>order.filter(r=>groupOf(r.identifier)===g);
      const allow = (op,p)=>!!p && (pm['isPrompt'+op+'Allowed']?.(p) ?? !p.marker);
      const assign = (id,gid)=>{
        if (!Object.hasOwn(s.links,id)) Object.defineProperty(s.links,id,{value:{},enumerable:true,writable:true,configurable:true});
        s.links[id]={...s.links[id],groupId:gid || null};
      };
      const groupOptions = id=>gpOption('','未分组',!id)+groups.map(g=>gpOption(g.id,g.name,g.id===id)).join('');
      const valid = ()=>{
        const now=presetData();
        if (now?.order===order && now.name===s.name) return true;
        showError('预设已切换，请重新打开条目');
        refreshPanel();
        return false;
      };
      const next = (view,id='',draft=null)=>{
        Object.assign(gp,{page:view,id,draft,dirty:false,more:false,libraryQuery:''});
        refreshPanel();
      };
      const back = ()=>{ if(gpBack(page==='libraryEdit'?'lib':'list')) refreshPanel(); };
      $('#isl-detail-back').onclick=back;
      const save = (metadata=false)=>{
        if(metadata) storeMeta(s);
        Promise.resolve(pm.saveServiceSettings()).catch(()=>showError('设置保存失败'));
        Promise.resolve(pm.render(false)).catch(()=>showError('酒馆列表刷新失败'));
        next('list');
      };
      const add = p=>{
        const id = pm.getUuidv4(), copy = structuredClone(p);
        delete copy.identifier;
        pm.addPrompt({...copy,system_prompt:false,marker:false},id);
        pm.appendPrompt(byId(id),who);
        return id;
      };
      function row(r,off=false) {
        const id=r.identifier,p=byId(id);
        if (!p) return '';
        const name=p.name || id;
        const measured = pm.tokenHandler?.getCounts?.()?.[id];
        const tokens = measured || estimateTokens(p.content||'');
        return `<div class="gp-row ${groupOf(id)?"in-group":""} ${off || !r.enabled?'muted':''}" data-drop="${E(id)}">
          ${allow('Toggle',p)?B('toggle',r.enabled?'停用':'启用',r.enabled?'check':null,id,'tick '+(r.enabled?'on':'')):'<span class="gp-anchor">·</span>'}
          <span class="gp-name" title="${E(name)}">${stars.has(id)?'★ ':''}${E(name)}</span>
          ${tokens && !p.marker?`<small title="${measured?'词元数':'估算词元数'}">${Number(tokens)}</small>`:''}
          ${allow('Edit',p)?B('edit','编辑','edit',id):'<span class="gp-anchor"></span>'}${B('menu','更多操作','more',id,'round')}
        </div>`;
      }
      function list() {
        const done = new Set(), query = gp.query.toLowerCase().trim();
        const matches = r=>{
          const p=byId(r.identifier);
          return p && (!gp.only || r.enabled && groupOf(r.identifier)?.enabled!==false)
            && (!gp.stars || stars.has(r.identifier))
            && (!query || [p.name,p.content,groupOf(r.identifier)?.name].some(v=>v?.toLowerCase().includes(query)));
        };
        function group(g) {
          if (done.has(g)) return '';
          done.add(g);
          const all=members(g), rows=all.filter(matches);
          if (!rows.length && (query || gp.only || gp.stars)) return '';
          const closed=!!g.collapsed, off=g.enabled===false;
          return `<div class="gp-row gp-heading ${closed?'folded':''}" data-drop="${E(g.id)}" data-group>
            <button type="button" data-gp="collapse" data-id="${E(g.id)}" class="gp-tag ${off?'off':''}" aria-expanded="${!closed}">${gpIcon('folder')}<b>${E(g.name)}</b></button>
            <span class="gp-count">${all.filter(r=>r.enabled).length}/${all.length}</span>
            ${B('gate',off?'启用分组':'停用分组','power',g.id,off?'':'green')}${B('group','编辑分组','edit',g.id)}
            </div>${closed?'':rows.map(r=>row(r,off)).join('')}`;
        }
        return order.map(r=>{const g=groupOf(r.identifier);return g?group(g):matches(r)?row(r):'';}).join('')+
          groups.map(group).join('') || gpEmpty('没有匹配的条目');
      }
      function library() {
        const q=gp.libraryQuery?.trim().toLowerCase();
        const match = (p,folder)=>!q || [p.name,p.content,folder].some(v=>String(v||'').toLowerCase().includes(q));
        const global=gpLibrary().filter(l=>match(l.prompt,l.folder));
        const sections=new Map();
        for (const l of global) {
          const category=l.folder||'未分类';
          if(!sections.has(category)) sections.set(category,[]);
          sections.get(category).push(l);
        }
        const local=settings.prompts.filter(p=>p && !attached.has(p.identifier) && match(p));
        return `<h4>跨预设 · ${global.length}</h4>`+
          (Array.from(sections,([name,items])=>`<details class="gp-folder" open><summary>${E(name)} · ${items.length} ${gpIcon('down')}</summary>
            ${items.map(l=>`<div class="gp-row"><span class="gp-name">${E(l.prompt.name)}</span>${B('insert','添加到预设','plus',l.id)}${B('libraryEdit','编辑库条目','edit',l.id)}${B('forget','移除','',l.id,'danger')}</div>`).join('')}</details>`).join('')||gpEmpty('暂无收藏到库的条目'))+
          `<h4>本预设未挂载 · ${local.length}</h4>`+local.map(p=>`<div class="gp-row"><span class="gp-name">${E(p.name)}</span>${B('attach','挂载','plus',p.identifier)}${allow('Deletion',p)?B('delete','删除','',p.identifier,'danger'):''}</div>`).join('');
      }
      function content() {
        if(page==='edit') return gpEditor(gp.draft,pm);
        if(page==='libraryEdit') return gpEditor(gp.draft.prompt,pm,gp.draft);
        if(page==='lib') return `<div class="gp-bar"><input type="search" placeholder="搜索全局库" value="${E(gp.libraryQuery)}">${B('import','导入柏宝箱库')}</div>
          <div class="gp-bar">${B('file','导入 JSON')}${B('export','导出 JSON')}</div><div class="gp-list">${library()}</div>`;

        if(page==='group') {
          const g=groups.find(v=>v.id===gp.id);
          return `<form class="gp-editor"><div class="gp-form">
            <label>分组名称<input name="name" required value="${E(g?.name)}" placeholder="输入名称"></label>
            <h4>分组成员</h4>${order.map(({identifier:id})=>`<label class="gp-member"><input type="checkbox" name="member" value="${E(id)}" ${g && groupOf(id)===g?'checked':''}><span class="gp-name">${E(byId(id)?.name||id)}</span><small>${E(groupOf(id)?.name)}</small></label>`).join('')}
            </div><footer>${g?B('ungroup','解散分组','',g.id,'danger'):B('back','取消')}<button type="submit" class="primary">保存分组</button></footer></form>`;
        }

        return `<div class="gp-bar"><select aria-label="预设" name="preset">${preset.entries.map(o=>gpOption(o.name,o.name,o.name===preset.active)).join('')}</select>
          ${B('native','保存','','update_oai_preset','primary')}${B('tools','管理预设','more','','soft')}</div>
          <div class="gp-bar gp-search">${tokenSummary(s)}
          ${B('stars','只看收藏','star','',gp.stars?'active':'')}${B('only','仅启用','filter','',gp.only?'active':'')}${B('lib','全局库','library')}${B('group','新建分组','folder')}${B('new','新建条目','plus','','add')}</div>
          <div class="gp-list">${list()}</div>`;
      }
      stage.innerHTML = `<div class="gp ${deep?'deep':''}" data-view="${page}">${content()}</div>`;
      stage.scrollTop=0;
      const box=stage.firstElementChild, scroller=box.querySelector('.gp-list');
      box.dataset.key=key;
      const detail=box.querySelector('.gp-editor details');
      if(detail) detail.ontoggle=()=>{
        if(detail.open) w.requestAnimationFrame(()=>{
          const body=detail.parentNode;
          body.scrollTop+=detail.getBoundingClientRect().top-body.getBoundingClientRect().top-6;
        });
      };
      if(page==='list') {
        scroller.scrollTop=gp.y;
        scroller.onscroll=()=>{gp.y=scroller.scrollTop;closeFlyout();};
        gpDrag(box,(from,to,below)=>{
          if (!valid()) return;
          const src=from.group!==undefined?groups.find(g=>g.id===from.drop):null;
          const dst=to.group!==undefined?groups.find(g=>g.id===to.drop):groupOf(to.drop);
          if(src && src===dst) return;
          const moving=src?members(src):order.filter(r=>r.identifier===from.drop);
          const dest=dst && (src || to.group!==undefined)?members(dst):order.filter(r=>r.identifier===to.drop);
          if (!moving.length || moving.includes(dest[0])) return;
          const rest=order.filter(r=>!moving.includes(r));
          const idx=dest.length?rest.indexOf(below?dest.at(-1):dest[0])+(below?1:0):rest.length;
          rest.splice(idx,0,...moving);
          order.splice(0,order.length,...rest);
          if (!src) assign(from.drop,dst?.id);
          else groups.sort((a,b)=>order.findIndex(r=>groupOf(r.identifier)===a)-order.findIndex(r=>groupOf(r.identifier)===b));
          save(true);
        });
      }
      box.oninput=e=>{
        if (e.target.type==='search') {
          if(page==='list') {gp.query=e.target.value; gp.y=0; scroller.innerHTML=list();}
          else {gp.libraryQuery=e.target.value; scroller.innerHTML=library();}
          scroller.scrollTop=0;
        } else if(e.target.form) {
          gp.dirty=true;
          if(e.target.name==='content') {
            const cnt=box.querySelector('[data-cnt]');
            if(cnt) cnt.textContent=e.target.value.length+' 字';
          }
        }
      };
      box.onchange=async e=>{
        const {name,value}=e.target;
        if(name==='preset') {
          gp.y=0; gp.query='';
          await selectPresetByName(value);
        }
        if(name==='membership' && valid()) {assign(e.target.dataset.member,value);save(true);}
        if(name==='injection_position') {
          const hide=value!=='1';
          box.querySelectorAll('[data-depth],[data-depth-ord]').forEach(el=>el.hidden=hide);
        }
        if(name==='trigger') {
          const txtEl=box.querySelector('[data-gp-trig-txt]');
          if(txtEl) {
            const labels=Array.from(box.querySelectorAll('[name=trigger]:checked')).map(el=>el.parentElement.textContent.trim());
            txtEl.textContent=labels.length?labels.join(' · '):'全部触发（默认）';
          }
        }
      };
      box.onsubmit=e=>{
        e.preventDefault();
        if (!valid()) return;
        const form=e.target, data=new FormData(form), name=data.get('name').trim();
        if (!name) return showError('请填写名称');
        if(page==='group') {
          const g=groups.find(v=>v.id===gp.id) || {id:pm.getUuidv4(),enabled:true,order:groups.length,collapsed:false};
          if (!groups.includes(g)) groups.push(g);
          g.name=name;
          const chosen=new Set(data.getAll('member'));
          for(const id of attached) {
            if(chosen.has(id)) assign(id,g.id);
            else if(groupOf(id)===g) assign(id,null);
          }
          save(true);
        } else {
          const p=page==='libraryEdit'?gp.draft.prompt:gp.draft;
          if(page!=='libraryEdit' && gp.id && byId(gp.id)!==p) return showError('条目已变化，请返回重试');
          const patch={name,role:data.get('role'),injection_position:Number(data.get('injection_position'))};
          if (!p.marker) patch.content=data.get('content');
          if (patch.injection_position===1) {
            patch.injection_depth=Number(data.get('injection_depth'));
            patch.injection_order=Number(data.get('injection_order'));
          }
          const known=new Set(Array.from(form.querySelectorAll('[name=trigger]'),el=>el.value));
          patch.injection_trigger=[...data.getAll('trigger'),...(p.injection_trigger||[]).filter(t=>!known.has(t))];
          if (form.elements.forbid_overrides) patch.forbid_overrides=data.has('forbid_overrides');
          if(page==='libraryEdit') {
            gp.draft.folder=data.get('folder').trim();
            Object.assign(gp.draft.prompt,patch);
            x.c.saveSettingsDebounced();
            return next('lib');
          }
          if (!gp.id) add({...patch,injection_depth:patch.injection_depth??4,injection_order:patch.injection_order??100});
          else {
            Object.assign(p,patch);
            if (['main','nsfw','jailbreak'].includes(gp.id)) pm.updateQuickEdit?.(gp.id,p);
          }
          save();
        }
      };
      box.onclick=async e=>{
        if(e.target.closest('[data-gp-trig-toggle]')) {
          const pop=box.querySelector('[data-gp-trig-pop]');
          if(pop) pop.hidden=!pop.hidden;
          return;
        }
        if(e.target.closest('[data-ed-copy]')) {
          const txt=box.querySelector('textarea[name=content]')?.value||'';
          try { await w.navigator.clipboard.writeText(txt); pushIslandToast('mint','已复制正文',1300); }
          catch(_) { showError('复制失败'); }
          return;
        }
        const fullBtn=e.target.closest('[data-ed-full]');
        if(fullBtn) {
          const formEl=box.querySelector('.ed-shell');
          if(formEl) {
            const on=formEl.classList.toggle('ed-full');
            fullBtn.innerHTML=`${gpIcon(on?'min':'max')}<span>${on?'退出':'全屏'}</span>`;
          }
          return;
        }
        const btn=e.target.closest('[data-gp]');
        if (!btn || !valid()) return;
        const {gp:op,id}=btn.dataset, p=byId(id), g=groups.find(v=>v.id===id);
        try {
          switch(op) {
            case 'back': return back();
            case 'tools': {
              const items=[['new_oai_preset','另存为','copy'],['rename','重命名','edit'],['import_oai_preset','导入','download'],['export_oai_preset','导出','upload'],['delete_oai_preset','删除预设','bin']];
              const bind=x.key?'<button data-act="bind-preset-char">'+gpIcon('pin')+(getBoundPresetForKey(x.key)===preset.active?'解除绑定':'绑定角色')+'</button>':'';
              return showFlyout(btn,bind+items.map(([k,label,icon])=>menuLine('native',label,icon,k,k==='delete_oai_preset')).join(''));
            }
            case 'menu': {
              const member='<label>'+gpIcon('folder')+'<select aria-label="所属分组" name="membership" data-member="'+E(id)+'">'+groupOptions(groupOf(id)?.id)+'</select></label>';
              let items=member+menuLine('star',stars.has(id)?'取消收藏':'收藏','star',id);
              if(!p.marker) items+=menuLine('copy','复制条目','copy',id)+menuLine('archive','存入全局库','library',id);
              if(allow('Deletion',p)) items+=menuLine('detach','移至未挂载','minus',id)+menuLine('delete','删除条目','bin',id,true);
              return showFlyout(btn,items);
            }
            case 'lib': case 'group': return next(op,id);
            case 'new': return next('edit','',{});
            case 'edit': if (allow('Edit',p)) next('edit',id,p); return;
            case 'only': case 'stars': gp[op]=!gp[op];gp.y=0;return refreshPanel();
            case 'native': {
              const el=id==='rename'?d.querySelector('[data-preset-manager-rename="openai"]'):native(id);
              if(!el) return showError('酒馆未提供此操作');
              await groupWrites;
              if(!valid()) return;
              next('list');
              el.click();
              return;
            }
            case 'collapse': g.collapsed=!g.collapsed;return save(true);
            case 'gate': g.enabled=g.enabled===false;return save(true);
            case 'ungroup':
              if(!w.confirm('解散分组并保留所有条目？')) return;
              for(const k of Object.keys(s.links)) if(s.links[k]?.groupId===id) assign(k,null);
              groups.splice(groups.indexOf(g),1);return save(true);
            case 'toggle': {
              const ref=order.find(r=>r.identifier===id);
              if(ref && allow('Toggle',p)) {ref.enabled=!ref.enabled;save();}
              return;
            }
            case 'star': if(stars.has(id)) stars.delete(id);else stars.add(id);
              storeMeta(s,starKey);return save();
            case 'copy': assign(add({...p,name:p.name+' · 副本'}),groupOf(id)?.id);return save(true);
            case 'archive':
              gpLibrary().push({id:pm.getUuidv4(),prompt:structuredClone(p)});
              x.c.saveSettingsDebounced();return next('lib');
            case 'libraryEdit': return next(op,id,gpLibrary().find(l=>l.id===id));
            case 'export': {
              const lib=gpLibrary(),groups=Array.from(new Set(lib.map(l=>l.folder).filter(Boolean)),(name,i)=>({name,id:String(i+1)}));
              const items=lib.map(l=>({id:l.id,groupId:groups.find(g=>g.name===l.folder)?.id||null,name:l.prompt.name,content:l.prompt.content,prompt:l.prompt}));
              return downloadJsonFile('Grid-全局库.json',{version:2,groups,items});
            }
            case 'file': return promptFileUpload('.json,application/json',async file=>{
              try {mergeLibrary(JSON.parse(await file.text()));if(box.isConnected) refreshPanel();}
              catch(err){showError(err.message);}
            });
            case 'import': await importLibrary();if(box.isConnected) refreshPanel();return;
            case 'insert': add(gpLibrary().find(v=>v.id===id).prompt);return save();
            case 'forget': {
              if(!w.confirm('从全局库移除？')) return;
              const lib=gpLibrary(), i=lib.findIndex(v=>v.id===id);
              if(i>=0) lib.splice(i,1);
              x.c.saveSettingsDebounced();return refreshPanel();
            }
            case 'attach': pm.appendPrompt(p,who);return save();
            case 'delete': case 'detach':
              if(!allow('Deletion',p)) return;
              if(op==='delete' && !w.confirm('删除条目「'+p.name+'」？')) return;
              if(attached.has(id)) pm.detachPrompt(p,who);
              if(op==='delete') {
                const i=settings.prompts.indexOf(p);
                if(i>=0) settings.prompts.splice(i,1);
                delete s.links[id];
                if(stars.delete(id)) storeMeta(s,starKey);
              }
              return save(true);
          }
        } catch(err) { showError(err.message || '操作失败'); }
      };
    }



    function tokenSummary(s) {
      const counts=s.pm.tokenHandler?.getCounts?.() || {};
      const off=new Set(s.groups.filter(g=>g.enabled===false).map(g=>g.id));
      let total=0, approximate=false;
      for(const {identifier:id,enabled} of s.order) {
        const p=s.pm.getPromptById(id);
        if(!enabled || !p || p.marker || off.has(s.links[id]?.groupId)) continue;
        if(Number(counts[id])>0) total+=Number(counts[id]);
        else if(p.content) {total+=estimateTokens(p.content);approximate=true;}
      }
      return `<span class="gp-total" title="已启用的预设正文，不含聊天和动态占位内容">${approximate?'约 ':''}${total.toLocaleString('en-US')} tokens</span>`;
    }
    function menuLine(action,label,icon,id,danger=false) {
      return `<button type="button" data-gp="${action}" data-id="${escHtml(id)}" class="${danger?'danger':''}">${gpIcon(icon)}${escHtml(label)}</button>`;
    }
    function closeFlyout() {
      const pop=$('.island-pop');
      if(!pop) return;
      pop.anchor?.setAttribute('aria-expanded','false');
      pop.remove();
    }
    function showFlyout(anchor,content,wide=false) {
      const same=$('.island-pop')?.anchor===anchor;
      closeFlyout();
      if(same) return;
      const stage=$('#isl-stage'), pop=d.createElement('div');
      pop.className='island-pop'+(wide?' people-pop':'');
      pop.innerHTML=content;
      pop.anchor=anchor;
      anchor.setAttribute('aria-expanded','true');
      (anchor.closest('.gp,.identity-page,.wb-shell,.api-page')||stage).append(pop);
      const bounds=stage.getBoundingClientRect(), rect=anchor.getBoundingClientRect();
      const above=rect.top-bounds.top, below=bounds.bottom-rect.bottom;
      const isPeoplePop = wide && Boolean(anchor.closest('.person-page'));
      const openUp=wide && !isPeoplePop && below<140 && above>below;
      const top=wide?(openUp?Math.max(8,rect.top-bounds.top-Math.min(pop.offsetHeight||220,above-12)-6):rect.bottom-bounds.top+8):rect.top-bounds.top;
      const h=isPeoplePop?Math.max(180,bounds.height-top-8):Math.max(96,openUp?(above-14):bounds.height-(wide?top+8:14));
      pop.style.maxHeight=(isPeoplePop?Math.min(360,h):Math.min(280,h))+'px';
      pop.style.left=(isPeoplePop?12:(wide?(bounds.width-pop.offsetWidth)/2:Math.max(6,rect.left-bounds.left-pop.offsetWidth-4)))+'px';
      pop.style.top=(wide?Math.max(6,top):Math.max(6,Math.min(bounds.height-pop.offsetHeight-6,above>below?top+rect.height-pop.offsetHeight:top)))+'px';
    }
    function initFloatingUI(){
      const dismiss=e=>{
        const pop=$('.island-pop');
        if(pop && !e.composedPath().includes(pop) && !e.composedPath().includes(pop.anchor)) closeFlyout();
      };
      const escape=e=>{
        if(e.key==='Escape' && $('.island-pop')) {
          e.stopPropagation();
          const anchor=$('.island-pop').anchor;
          closeFlyout();
          anchor.focus({preventScroll:true});
        }
      };
      let blurTimer=0;
      const syncKbViewport=()=>{
        if(!island.hasAttribute('data-kb')) return;
        const vh=Math.round((w.visualViewport?.height || w.innerHeight) - 12);
        island.style.setProperty('--isl-kb-vh', Math.max(200, vh) + 'px');
      };
      const enterKb=(isNote, targetEl)=>{
        if(blurTimer){w.clearTimeout(blurTimer);blurTimer=0;}
        const mode=isNote?'note':'input';
        if(island.getAttribute('data-kb')!==mode) island.setAttribute('data-kb',mode);
        if(!root.hasAttribute('data-grid-island-kb')) root.setAttribute('data-grid-island-kb','1');
        syncKbViewport();
        if(targetEl && !isNote) {
          w.requestAnimationFrame(()=>{
            try { targetEl.scrollIntoView({block:'nearest',behavior:'instant'}); } catch(_) {}
          });
        }
      };
      const leaveKb=()=>{
        if(blurTimer) w.clearTimeout(blurTimer);
        blurTimer=w.setTimeout(()=>{
          blurTimer=0;
          if(dead) return;
          const activeEl=shadow.activeElement;
          if(!activeEl?.matches?.('textarea,input:not([type=checkbox]):not([type=hidden]):not([type=range]):not([type=color])')) {
            island.removeAttribute('data-kb');
            island.style.removeProperty('--isl-kb-vh');
            root.removeAttribute('data-grid-island-kb');
            measureAndSyncIslandHeight();
          }
        },90);
      };
      const onFocusIn=(e)=>{
        const el=e.target;
        if(!el?.matches) return;
        if(el.matches('.ed-textarea,.gp-editor textarea,.identity-page textarea,.char-note-box textarea')) enterKb(true, el);
        else if(el.matches('.ed-shell input:not([type=checkbox]):not([type=hidden]),.gp-editor input:not([type=checkbox]),.identity-page input:not([type=checkbox])')) enterKb(false, el);
      };
      $('#isl-kb-done').onclick=()=>{shadow.activeElement?.blur?.();leaveKb();};
      d.addEventListener('pointerdown',dismiss,true);
      d.addEventListener('keydown',escape,true);
      shadow.addEventListener('focusin',onFocusIn);
      shadow.addEventListener('focusout',leaveKb);
      w.visualViewport?.addEventListener('resize',syncKbViewport);
      unsub.push(()=>{
        if(blurTimer) w.clearTimeout(blurTimer);
        island.removeAttribute('data-kb');
        island.style.removeProperty('--isl-kb-vh');
        root.removeAttribute('data-grid-island-kb');
        root.removeAttribute('data-grid-writing');
        d.removeEventListener('pointerdown',dismiss,true);
        d.removeEventListener('keydown',escape,true);
        shadow.removeEventListener('focusin',onFocusIn);
        shadow.removeEventListener('focusout',leaveKb);
        w.visualViewport?.removeEventListener('resize',syncKbViewport);
      });
    }

    // Mirror the live control ranges and choices without opening the settings drawer.
    function renderPresetControls(stage,sub) {
      const fmtK=v=>{const n=Number(v);if(!Number.isFinite(n))return '—';if(n>=1000000)return (n/1000000).toFixed(n%1000000?1:0)+'M';if(n>=1024)return Math.round(n/1024)+'K';return String(n);};
      const row=(title,field)=>field?`<label class="setting-line"><span>${title}</span>${field}</label>`:'';
      const toggle=(id,title)=>{
        const el=native(id);
        return el?row(title,`<input type="checkbox" data-native="${id}" ${el.checked?'checked':''} ${el.disabled?'disabled':''}>`):'';
      };
      const numeric=(id,title,tiers=[])=>{
        const el=native(id);
        if(!el) return '';
        const curVal=Number(el.value);
        const input=`<input type="number" data-native="${id}" inputmode="${el.step==='1'?'numeric':'decimal'}" value="${escHtml(el.value)}" min="${el.min}" max="${el.max}" step="${el.step||'any'}" ${el.disabled?'disabled':''}>`;
        return row(title,input)+(tiers.length?`<div class="setting-steps">${tiers.map(([name,value])=>`<button type="button" class="${curVal===value?'active':''}" data-for-control="${id}" data-step="${value}" ${el.disabled || el.max && value>+el.max || el.min && value<+el.min?'disabled':''}>${name}</button>`).join('')}</div>`:'');
      };
      const radios=(name,title,labels)=>{
        const opts=Array.from(d.querySelectorAll('input[type=radio][name="'+name+'"]'));
        return !opts.length?'':row(title,`<select data-radio="${name}">${opts.map(o=>gpOption(o.id,labels[o.value]??o.value,o.checked)).join('')}</select>`);
      };
      const effort=native('openai_reasoning_effort');
      const labels={auto:'自动',min:'最低',minimal:'最低',low:'低',medium:'中',high:'高',max:'最高'};
      const reasoning=effort?row('推理强度',`<select data-native="${effort.id}" ${effort.disabled?'disabled':''}>${Array.from(effort.options,o=>`<option value="${escHtml(o.value)}" ${o.selected?'selected':''} ${o.disabled?'disabled':''}>${escHtml(labels[o.value]||o.text)}</option>`).join('')}</select>`):'';
      const streamOn=Boolean(native('stream_toggle')?.checked);
      const capIds=['openai_enable_web_search','openai_function_calling','openai_show_thoughts'];
      const capCount=capIds.filter(id=>native(id)?.checked).length;
      const ctxVal=native('openai_max_context')?.value;
      const tokVal=native('openai_max_tokens')?.value;
      const tempVal=native('temp_openai')?.value;
      const topPVal=native('top_p_openai')?.value;
      const body=sub===1?`
        <div class="pc-metrics">
          <div class="pc-metric"><small>上下文</small><b data-m="openai_max_context">${fmtK(ctxVal)}</b></div>
          <div class="pc-metric"><small>最大回复</small><b data-m="openai_max_tokens">${fmtK(tokVal)}</b></div>
          <div class="pc-metric"><small>温度</small><b data-m="temp_openai">${escHtml(tempVal??'—')}</b></div>
          <div class="pc-metric"><small>Top P</small><b data-m="top_p_openai">${escHtml(topPVal??'—')}</b></div>
        </div>
        <div class="pc-quick">
          <span>快捷采样</span>
          <div class="pc-quick-btns">
            <button type="button" data-mood="0.6,0.9">严谨</button>
            <button type="button" data-mood="1.0,0.95">均衡</button>
            <button type="button" data-mood="1.25,1">创意</button>
          </div>
        </div>
        <details class="pc-card" open>
          <summary class="pc-card-head"><span>上下文与输出</span><span class="pc-head-r"><span class="pc-badge ${streamOn?'mint':''}">${streamOn?'流式已开':'非流式'}</span>${gpIcon('down')}</span></summary>
          <div class="pc-card-body">
            ${toggle('oai_max_context_unlocked','解锁上下文上限')}
            ${numeric('openai_max_context','上下文长度',[['16K',16384],['32K',32768],['64K',65536],['128K',131072],['200K',200000],['1M',1000000]])}
            ${numeric('openai_max_tokens','最大回复长度',[['2K',2048],['4K',4096],['8K',8192],['16K',16384],['32K',32768]])}
            ${toggle('stream_toggle','流式输出')}
          </div>
        </details>
        <details class="pc-card" open>
          <summary class="pc-card-head"><span>采样调节</span><span class="pc-head-r">${gpIcon('down')}</span></summary>
          <div class="pc-card-body">
            ${numeric('temp_openai','温度')}${numeric('top_p_openai','Top P')}${numeric('freq_pen_openai','频率惩罚')}${numeric('pres_pen_openai','存在惩罚')}
          </div>
        </details>`
        :`<details class="pc-card" open>
          <summary class="pc-card-head"><span>消息格式与续写</span><span class="pc-head-r">${gpIcon('down')}</span></summary>
          <div class="pc-card-body">
            ${radios('character_names','角色名称行为',{'-1':'无',0:'默认',1:'补全对象',2:'消息内容'})}
            ${radios('continue_postfix','续写后缀',['无','空格','换行','双换行'])}
            ${toggle('continue_prefill','续写预填充')}${toggle('squash_system_messages','压缩系统消息')}${toggle('use_sysprompt','使用系统提示词')}
          </div>
        </details>
        <details class="pc-card" open>
          <summary class="pc-card-head"><span>推理与工具能力</span><span class="pc-head-r"><span class="pc-badge ${capCount?'mint':''}">${capCount?'已启 '+capCount+' 项':'默认'}</span>${gpIcon('down')}</span></summary>
          <div class="pc-card-body">
            ${toggle('openai_enable_web_search','启用联网搜索')}${toggle('openai_function_calling','启用函数调用')}
            ${toggle('openai_show_thoughts','请求思维链')}${reasoning}
          </div>
        </details>`;
      stage.innerHTML=`<div class="gp preset-controls"><div class="setting-scroll">${body}</div><footer><span class="pc-foot-hint">修改即时生效</span><button type="button" class="primary" data-save-preset>保存预设</button></footer></div>`;
      stage.scrollTop=0;
      const box=stage.firstElementChild;
      const syncMetrics=()=>{
        for(const id of ['openai_max_context','openai_max_tokens','temp_openai','top_p_openai']) {
          const m=box.querySelector(`[data-m="${id}"]`), el=native(id);
          if(m && el) m.textContent=id.includes('max')?fmtK(el.value):el.value;
        }
        box.querySelectorAll('[data-step]').forEach(b=>{
          const el=native(b.dataset.forControl);
          b.classList.toggle('active',Boolean(el && Number(el.value)===Number(b.dataset.step)));
        });
      };
      const OAI_FIELD_MAP={
        temp_openai:['temp','num'],
        top_p_openai:['top_p','num'],
        freq_pen_openai:['frequency_penalty','num'],
        pres_pen_openai:['presence_penalty','num'],
        openai_max_context:['openai_max_context','num'],
        openai_max_tokens:['openai_max_tokens','num'],
        openai_reasoning_effort:['reasoning_effort','str'],
        stream_toggle:['stream_openai','bool'],
        oai_max_context_unlocked:['max_context_unlocked','bool'],
        continue_prefill:['continue_prefill','bool'],
        squash_system_messages:['squash_system_messages','bool'],
        use_sysprompt:['use_sysprompt','bool'],
        openai_enable_web_search:['enable_web_search','bool'],
        openai_function_calling:['function_calling','bool'],
        openai_show_thoughts:['show_thoughts','bool'],
      };
      const mirrorToOai=(target,radioName)=>{
        const x=current(), oaiList=[x.c?.chatCompletionSettings,cachedOpenAiMod?.oai_settings].filter(Boolean);
        if(radioName) {
          const val=Number(target.value);
          const key=radioName==='character_names'?'names_behavior':radioName==='continue_postfix'?'continue_postfix':'';
          if(key) for(const oai of oaiList) oai[key]=Number.isNaN(val)?target.value:val;
          x.c?.saveSettingsDebounced?.();
          return;
        }
        const pair=OAI_FIELD_MAP[target.id];
        if(pair) {
          const [key,kind]=pair;
          const v=kind==='bool'?Boolean(target.checked):kind==='num'?Number(target.value):target.value;
          for(const oai of oaiList) oai[key]=v;
          x.c?.saveSettingsDebounced?.();
        }
        // Sync paired ST range/counter sibling if present
        const counterId=target.id.endsWith('_openai')?target.id.replace('_openai','_counter_openai'):(target.id+'_counter');
        const counterEl=native(counterId);
        if(counterEl && counterEl!==target && target.type!=='checkbox') {
          counterEl.value=target.value;
          notifyControl(counterEl);
        }
      };
      const apply=input=>{
        const radioName=input.dataset.radio||'';
        const target=native(radioName?input.value:input.dataset.native);
        if(!target || target.disabled) return;
        if(input.type==='number' && (!input.value || !input.checkValidity())) {
          input.value=target.value;
          return showError('请输入有效数值，范围 '+target.min+' 至 '+target.max);
        }
        if(radioName) {
          target.checked=true;
          target.click();
          notifyControl(target);
          mirrorToOai(target,radioName);
        } else if(input.type==='checkbox') {
          if(target.checked!==input.checked) target.click();
          if(target.checked!==input.checked) { target.checked=input.checked; notifyControl(target); }
          input.checked=target.checked;
          mirrorToOai(target,'');
        } else {
          target.value=input.value;
          notifyControl(target);
          mirrorToOai(target,'');
          input.value=target.value;
        }
        syncMetrics();
        if(['oai_max_context_unlocked','stream_toggle',...capIds].includes(target.id)) w.requestAnimationFrame(()=>{if(box.isConnected) renderPresetControls(stage,sub);});
      };
      box.onchange=e=>apply(e.target);
      box.onclick=async e=>{
        const btn=e.target.closest('button');
        if(!btn) return;
        if(btn.dataset.step) {
          const control=box.querySelector(`[data-native="${btn.dataset.forControl}"]`);
          control.value=btn.dataset.step;
          apply(control);
        } else if(btn.dataset.mood) {
          const [t,p]=btn.dataset.mood.split(',');
          const tEl=box.querySelector('[data-native="temp_openai"]'), pEl=box.querySelector('[data-native="top_p_openai"]');
          if(tEl){tEl.value=t;apply(tEl);}
          if(pEl){pEl.value=p;apply(pEl);}
          box.querySelectorAll('[data-mood]').forEach(b=>b.classList.toggle('active',b===btn));
        } else if(btn.hasAttribute('data-save-preset')) {
          const nativeSave=native('update_oai_preset');
          if(nativeSave) nativeSave.click();
          else {
            const x=current(), pm=x.c?.getPresetManager?.('openai');
            const name=pm?.getSelectedPresetName?.();
            if(pm?.savePreset && name) await pm.savePreset(name, x.c?.chatCompletionSettings);
          }
          pushIslandToast('mint','已保存当前预设参数',1500);
        }
      };
    }


    function filterLive() {
      if (!live?.panel) return;
      const query = ($('#isl-live-q')?.value || '').trim().toLowerCase();
      const targets = live.id === 'rm_extensions_block'
        ? '#extensions_settings > *, #extensions_settings2 > *'
        : '#completion_prompt_manager_list li[data-pm-identifier]';
      for (const el of live.panel.querySelectorAll(targets)) {
        const name = el.querySelector('.completion_prompt_manager_prompt_name,.inline-drawer-header') || el;
        el.toggleAttribute('data-grid-filtered', !!query && !(el.id + ' ' + name.textContent).toLowerCase().includes(query));
      }
    }

    // Use the actual toggle when available so ST's lazy rendering and third-party
    // click listeners run. Never close a pre-existing pinned panel or popup.
    let forwardingToggle = false;
    function toggleLiveDrawer(panel) {
      const toggle = nativeToggle(panel);
      const icon = toggle?.querySelector('.drawer-icon');
      if (!icon || !holder?.contains(toggle)) return;
      forwardingToggle = true;
      try { icon.click(); } finally { forwardingToggle = false; }
    }

    function releaseLive(keepPanel = null) {
      if (!live) return;
      live.scope.abort();
      live.watcher.disconnect();
      live.resize.disconnect();
      live.extras?.remove();
      live.panel?.removeAttribute('data-grid-extras-folded');
      island.style.removeProperty('--isl-visible-height');
      if (live.panel !== keepPanel && live.opened && live.panel?.matches('.openDrawer:not(.pinnedOpen)')) {
        toggleLiveDrawer(live.panel);
      }
      live.panel?.removeAttribute('data-grid-live-panel');
      for (const item of live.panel?.querySelectorAll('[data-grid-filtered]') || []) item.removeAttribute('data-grid-filtered');
      delete root.dataset.gridLive;
      delete root.dataset.gridTab;
      delete island.dataset.live;
      for (const prop of ['left','top','width','height']) root.style.removeProperty('--grid-live-' + prop);
      live = null;
    }

    function renderLive(stage, id, sub, deep) {
      const panel = native(id);
      const key = id + ':' + sub + (openMenu === 'preset' ? ':' + native('main_api')?.value : '');
      if (live?.key !== key || live.panel !== panel) {
        const opened = !!live?.opened && live.panel === panel;
        releaseLive(panel);
        island.dataset.live = id;
        const entries = openMenu === 'preset' && sub === 0 && (!native('main_api') || native('main_api').value === 'openai');
        const search = id === 'rm_extensions_block';
        stage.innerHTML = (panel && search ? '<div class="isl-live-tools"><input class="isl-input pill" type="search" id="isl-live-q" placeholder="搜索扩展" aria-label="搜索扩展"></div>' : '') +
          (panel && id === 'Backgrounds' ? '<button class="isl-pill-btn" type="button" data-act="tog-wall" id="isl-wall"></button>' : '') +
          '<div id="isl-live-slot">' + (panel ? '' : '等待酒馆加载控件…') + '</div>';
        const slot = $('#isl-live-slot');
        const resize = new w.ResizeObserver(positionLive);
        const watcher = new w.MutationObserver(() => {
          if (!live || live.key !== key) return;
          if (native(id) !== panel) { schedulePanel(); return; }
          if ($('#isl-live-q')?.value) filterLive();
        });
        live = { id, key, panel, slot, watcher, resize, opened, scope: new w.AbortController() };
        if (panel) {
          root.dataset.gridLive = openMenu;
          root.dataset.gridTab = String(sub);
          panel.setAttribute('data-grid-live-panel', '');
          if (openMenu === 'preset') {
            panel.toggleAttribute('data-grid-completion', native('main_api')?.value === 'openai' && !!native('completion_prompt_manager'));
            const cat = ['entries','generation','advanced'][sub];
            if (panel.dataset.gridCat !== cat) panel.querySelector('.grid-categories [data-cat="' + cat + '"]')?.click();
          }
          if (id === 'rm_extensions_block') {
            const extra = panel.querySelector('#extensions_status')?.closest('.extensions_block > div');
            if (extra && panel.querySelector('#extensions_url')) {
              const btn = d.createElement('button');
              btn.className = 'grid-live-extras';
              btn.type = 'button';
              btn.textContent = 'Extras API';
              btn.setAttribute('aria-expanded', 'false');
              panel.setAttribute('data-grid-extras-folded', '');
              btn.onclick = () => btn.setAttribute('aria-expanded', String(!panel.toggleAttribute('data-grid-extras-folded')));
              extra.before(btn);
              live.extras = btn;
            }
          }


          watcher.observe(panel.parentElement, { childList: true });
          if (search) {
            watcher.observe(panel, { childList: true, subtree: true, characterData: true });
            $('#isl-live-q').oninput = filterLive;
          }
          resize.observe(slot);
          resize.observe($('#isl-head'));
          positionLive();
          if (panel.matches('.drawer-content.closedDrawer:not(.pinnedOpen)') && !d.querySelector('.openDrawer:not(.pinnedOpen)')) {
            toggleLiveDrawer(panel);
            live.opened = panel.classList.contains('openDrawer');
          }
          updateEar();
        } else {
          watcher.observe(d.body, { childList: true, subtree: true });
        }
      }
      const wall = $('#isl-wall');
      if (wall) {
        wall.setAttribute('aria-pressed', String(cfg.wallpaper === 'tt'));
        wall.textContent = cfg.wallpaper === 'tt' ? '✓ 显示酒馆背景' : '显示酒馆背景';
      }
      live.slot.toggleAttribute('data-short', openMenu === 'preset' && !sub && !deep);
      positionLive();
    }

    function initLive() {
      const cardSize=new ResizeObserver(()=>{ if(openMenu) measureAndSyncIslandHeight(); });
      cardSize.observe($('#isl-card'));
      unsub.push(()=>cardSize.disconnect());
      $('#isl-detail-back').innerHTML=gpIcon('back');
      $('.isl-head-title')?.addEventListener('click',(e)=>{
        if(!island.hasAttribute('data-detail')) return;
        if(e.target.closest('#isl-detail-back')) return;
        $('#isl-detail-back')?.click();
      });
      initFloatingUI();
      loadPeople();
      unsub.push(releaseDraft);
      const ev=current().c;
      for(const name of ['PERSONA_CHANGED','PERSONA_DELETED','PERSONA_CREATED','CHARACTER_EDITED','CHARACTER_DELETED','CHAT_CHANGED']) {
        const type=(ev.eventTypes||ev.event_types)?.[name];
        if(!type || !ev.eventSource?.on) continue;
        const fn=()=>{
          if(openMenu!=='persona' && openMenu!=='char') return;
          if(name==='PERSONA_CHANGED' && !newPersona && !$('.identity-page[data-dirty]')) islUI.editingPersonaId='';
          schedulePanel();
        };
        ev.eventSource.on(type,fn);
        unsub.push(()=>ev.eventSource.removeListener?.(type,fn));
      }
      const update = () => {
        if (!openMenu) return;
        updateEar();
        positionLive();
      };
      const changed = (e) => {
        if (!openMenu) return;
        if (e.target.id === 'main_api') schedulePanel();
        if (e.target.matches?.('select')) w.requestAnimationFrame(update);
      };
      const { c } = current();
      const events = c?.eventTypes || c?.event_types;
      for (const name of ['OAI_PRESET_CHANGED_AFTER','PRESET_CHANGED','PRESET_RENAMED','ONLINE_STATUS_CHANGED','CONNECTION_PROFILE_LOADED','MAIN_API_CHANGED']) {
        const key = events?.[name];
        if (!key || !c?.eventSource?.on) continue;
        const fn = () => {
          if (openMenu==='preset' && name!=='ONLINE_STATUS_CHANGED') schedulePanel();
          if(openMenu==='api' && name==='CONNECTION_PROFILE_LOADED') schedulePanel();
          if(openMenu==='regex' && /PRESET|MAIN_API/.test(name)){
            if(islUI.regexScope==='preset') {presetRegexDraft=null;islUI.editingRegexId='';}
            schedulePanel();
          }
          update();
        };
        c.eventSource.on(key, fn);
        unsub.push(() => c.eventSource.removeListener?.(key, fn));
      }
      const status = new w.MutationObserver(update);
      for (const el of d.querySelectorAll('.online_status_indicator,#online_status_indicator,#online_status_text')) {
        status.observe(el, { attributes: true, attributeFilter: ['class'], childList: true });
      }
      d.addEventListener('change', changed, true);
      w.addEventListener('resize', positionLive);
      w.visualViewport?.addEventListener('resize', positionLive);
      unsub.push(() => {
        releaseLive();
        status.disconnect();
        d.removeEventListener('change', changed, true);
        w.removeEventListener('resize', positionLive);
        w.visualViewport?.removeEventListener('resize', positionLive);
      });
    }


    function measureAndSyncIslandHeight() {
      if (!openMenu) {
        island.style.removeProperty('--isl-open-h');
        return;
      }
      const card = $('#isl-card');
      const dock = $('#isl-dock');
      const fm = $('#isl-float-menu');
      let cardH = card.offsetHeight || card.scrollHeight;
      if (!fm.hidden) {
        const fmBottom = fm.offsetTop + fm.offsetHeight + 14;
        if (fmBottom > cardH) cardH = fmBottom;
      }
      const totalH = cardH + $('#isl-ear').offsetHeight;
      const maxH = island.hasAttribute('data-typing')?w.innerHeight:Math.min(w.innerHeight * 0.9, 760);
      island.style.setProperty('--isl-open-h', Math.max(250, Math.min(Math.ceil(totalH), Math.floor(maxH))) + 'px');
    }

    function schedulePanel() {
      if (!openMenu || panelFrame || d.hidden) return;
      panelFrame = w.requestAnimationFrame(() => {
        panelFrame = 0;
        if (openMenu) refreshPanel();
      });
    }

    let scrollRestoreTimer = 0;
    function getStageScrollKey(mod = openMenu, sub = null) {
      if (!mod) return '';
      if (mod === 'style') return `style:${activeTab}`;
      const s = sub === null ? (islUI.sub[mod] || 0) : sub;
      return `${mod}:${s}`;
    }

    function findStageScroller(stage, mod = openMenu) {
      if (!stage) return null;
      if (mod === 'style') {
        return appearancePanel.querySelector(`.pane[data-pane="${activeTab}"]`) || appearancePanel.querySelector('.ap-scroll') || stage;
      }
      const candidates = [
        '.rec-scroll',
        '.wb4-scroll',
        '.wbl-scroll',
        '.wbe-list',
        '.p5-list',
        '.rx4-list',
        '.wb-scroll',
        '.gp-list',
        '.profile-scroll',
        '.p-finder-col:last-child',
        '.char-gal-grid',
        '.api-list',
      ];
      for (const sel of candidates) {
        const el = stage.querySelector(sel);
        if (el && el.scrollHeight > el.clientHeight + 2) return el;
      }
      if (stage.scrollHeight > stage.clientHeight + 2) return stage;
      for (const sel of candidates) {
        const el = stage.querySelector(sel);
        if (el) return el;
      }
      return stage;
    }

    function saveStageScroll() {
      if (!openMenu || island.hasAttribute('data-detail')) return;
      const key = getStageScrollKey(openMenu);
      if (!key) return;
      const stage = $('#isl-stage');
      if (live?.panel) {
        const sc = live.panel.querySelector('.scrollableInner') || live.panel;
        if (sc) islUI.scrollPos[key] = sc.scrollTop;
        return;
      }
      const sc = findStageScroller(stage, openMenu);
      if (sc) islUI.scrollPos[key] = sc.scrollTop;
      if (openMenu === 'style' && sc) offsets[activeTab] = sc.scrollTop;
    }

    function restoreStageScroll(mod = openMenu, sub = null) {
      w.clearTimeout(scrollRestoreTimer);
      if (!mod || island.hasAttribute('data-detail')) return;
      const key = getStageScrollKey(mod, sub);
      const saved = islUI.scrollPos[key];
      if (!saved || saved <= 0) return;
      const apply = () => {
        if (dead || openMenu !== mod || island.hasAttribute('data-detail')) return;
        const stage = $('#isl-stage');
        const sc = live?.panel ? (live.panel.querySelector('.scrollableInner') || live.panel) : findStageScroller(stage, mod);
        if (sc && sc.scrollHeight > sc.clientHeight) {
          sc.scrollTop = Math.min(saved, Math.max(0, sc.scrollHeight - sc.clientHeight));
        }
      };
      w.requestAnimationFrame(apply);
      scrollRestoreTimer = w.setTimeout(apply, 65);
    }

    function setOpenMenu(next, forcedSub = null, dir = '') {
      if ((!cfg.header && next!=='style') || !decks.includes(next)) next = '';
      if (openMenu) saveStageScroll();
      if (next) {
        lastOpenMenu = next;
        try { w.localStorage.setItem('ttgm_last_mod', next); } catch (_) {}
      }
      if(['char','persona'].includes(openMenu) && (next!==openMenu || forcedSub!==null) && !leaveIdentity()) return;
      if(next==='persona' && openMenu!==next) {
        islUI.editingPersonaId='';
        islUI.deep.persona=false;
        loadPeople().then(()=>{if(openMenu==='persona') schedulePanel();});
      }
      if(openMenu==='world' && next!==openMenu && !leaveWorld()) return;
      if(openMenu==='world' && (next!=='world' || forcedSub!==null)){
        islUI.worldSortBook='';
        islUI.worldSortOrder=[];
      }
      if(openMenu==='world' && next!=='world'){
        ++bookRequest;
        islUI.loadingBook=islUI.failedBook=islUI.loadedBookName='';
        islUI.loadedBookData=null;
      }
      if (openMenu==='preset' && (next!==openMenu || forcedSub!==null) && gp.page!=='list' && !gpBack()) return;
      if(openMenu==='style' && next!=='style'){
        const apScroller = appearancePanel.querySelector(`.pane[data-pane="${activeTab}"]`) || appearancePanel.querySelector('.ap-scroll') || appearancePanel;
        offsets[activeTab]=apScroller.scrollTop;
        islUI.scrollPos[`style:${activeTab}`]=apScroller.scrollTop;
        appearancePanel.hidden=true;
        appearanceHome.append(appearancePanel);
      }
      if(openMenu==='records' && next!=='records'){
        if(profilePanel.parentElement===$('#isl-stage')) {
          profilePanel.hidden=true;
          profileHome.append(profilePanel);
        }
      }
      if(next==='style' && libOpen) closeBookImmediate();
      if(next!==openMenu) {
        $('#isl-feedback')?.remove();
        $('#isl-stage').querySelector('.gp')?.dispatchEvent(new Event('grid-cancel'));
        island.removeAttribute('data-detail');
      }
      if (next !== openMenu) {
        releaseLive();

      }
      w.clearTimeout(releaseTimer);

      w.cancelAnimationFrame(panelFrame);
      panelFrame = 0;

      if (openMenu === next && forcedSub === null) return;
      const wasOpen = Boolean(openMenu);
      openMenu = next;
      if(!cfg.header) island.hidden=next!=='style';
      islUI.floatMenu = '';
      if (next && forcedSub !== null) islUI.sub[next] = forcedSub;
      if (dir) islUI.slideDir = dir;
      else if (wasOpen && next) islUI.slideDir = 'isl-mod-in';

      if (next) {
        const modMeta = MODULES.find((m) => m.id === next);
        if (modMeta) islUI.dockPage = modMeta.page;
      }

      host.toggleAttribute('choosing', !!next);
      root.toggleAttribute('data-grid-deck', !!next);
      dismissLayer.hidden = !next;
      $('#surface').inert = !next;
      $('#mini').inert = !!next;
      $('#surface').setAttribute('aria-hidden', String(!next));

      if (!next) {
        delete island.dataset.open;
        island.style.removeProperty('--isl-open-h');
        releaseTimer = w.setTimeout(() => $('#isl-stage').replaceChildren(), quiet() ? 0 : 300);
        renderIslandState(false);
        return;
      }

      island.dataset.open = next;
      if (next === 'preset') primeOpenAiMod().then(() => openMenu === 'preset' && schedulePanel());
      if (next === 'api') refreshSecretsMap().then(() => openMenu === 'api' && schedulePanel());
      if (next === 'world') primeWorldInfoMod().then(() => openMenu === 'world' && schedulePanel());
      if (next === 'records') loadIslandChatSessions();

      refreshPanel();
    }

    function renderDetachedDock() {
      const track = $('#isl-dock-track');
      const shortLabels = { preset:'预设', api:'API', char:'角色', persona:'人设', world:'世界书', regex:'正则', records:'记录', style:'外观', ext:'扩展', sys:'系统' };
      if (!track.firstElementChild) {
        track.innerHTML = MODULES.map((it) => `
          <button
            type="button"
            class="dock-orb ${it.id === openMenu ? 'active' : ''}"
            data-isl-mod="${escHtml(it.id)}"
            aria-label="${escHtml(it.title)}"
            title="${escHtml(it.title)}"
          >${symbol(it.icon)}<span>${escHtml(shortLabels[it.id] || it.title)}</span></button>
        `).join('');
      } else {
        for (const btn of track.children) {
          btn.classList.toggle('active', btn.dataset.islMod === openMenu);
        }
      }
    }

    /* =========================================================
       2F. Render Unified Card + Detached Floating Dock
       ========================================================= */
    let contentMotion;
    function refreshPanel() {
      if (!openMenu) return;
      const x = current();
      const modMeta = MODULES.find((m) => m.id === openMenu) || MODULES[0];
      const maxSub = Math.max(0, modMeta.tabs.length - 1);
      const sub = clamp(islUI.sub[openMenu] || 0, 0, maxSub);
      const isDeep = Boolean(islUI.deep[openMenu]);

      const useNative = liveId(sub);
      if (openMenu!=='char'||sub) islUI.charEditingDesc=false;
      if (openMenu!=='persona'||sub) islUI.personaEditingDesc=false;
      const keepDetail = (openMenu==='preset'&&!useNative&&!sub) || (openMenu==='char'&&!sub&&islUI.charEditingDesc) || (openMenu==='persona'&&!sub&&(islUI.personaEditingDesc||!!newPersona)) || (openMenu==='world'&&(!!islUI.editingLoreUid||!!islUI.editingVaultId));
      if (!keepDetail) island.removeAttribute('data-detail');
      if (!useNative) releaseLive();
      const orb = $('#isl-head-orb');
      orb.disabled=true;
      orb.setAttribute('aria-hidden','true');
      updateEar(x);
      // 1) Crisp bc394549.jpg Header Bar (Left Circle Emblem + Title + Compact Chip + Sub-Tabs + Solid Right Close)
      $('#isl-head-orb').innerHTML = symbol(modMeta.icon);
      put('isl-title-txt', modMeta.title);
      const metaEl = $('#isl-title-meta');
      let metaText='';
      if (openMenu === 'api') {
        const apiSnap = readLiveApiState(x);
        metaText = apiSnap.spec.short;
      } else if (openMenu === 'records' && x.name) {
        metaText = x.name;
      }
      metaEl.hidden = !metaText;
      if (metaText) metaEl.textContent = metaText;

      $('#isl-fold-btn').innerHTML = symbol('close');

      const subBox = $('#isl-subtabs');
      if (modMeta.tabs.length > 1 && !(openMenu === 'preset' && native('main_api') && native('main_api').value !== 'openai')) {
        subBox.hidden = false;
        subBox.innerHTML = modMeta.tabs
          .map((lbl, idx) => `<button type="button" class="${idx === sub ? 'active' : ''}" data-isl-sub="${idx}" aria-pressed="${idx === sub}">${lbl}</button>`)
          .join('');
      } else {
        subBox.hidden = true;
        subBox.replaceChildren();
      }

      const editBtn = $('#isl-edit-btn');
      editBtn.hidden = true;

      // 2) Render Current Module Stage
      const stage = $('#isl-stage');
      const slide=islUI.slideDir;
      stage.className='';
      islUI.slideDir = '';

      if (useNative) renderLive(stage, useNative, sub, isDeep);
      else if(openMenu==='preset') {
        if(native('main_api') && native('main_api').value!=='openai') stage.innerHTML=gpEmpty('当前使用的接口不支持聊天补全预设');
        else if(sub) renderPresetControls(stage,sub);
        else renderGridPresets(stage,x,isDeep);
      }
      else if (openMenu === 'api') renderApiPage(stage, x, sub);
      else if (openMenu === 'char') renderCharPage(stage, x, sub);
      else if (openMenu === 'persona') renderPersonaPage(stage, x, sub, isDeep);
      else if (openMenu === 'world') renderWorldPage(stage, x, sub);
      else if (openMenu === 'regex') renderRegexQrPage(stage, x, sub);
      else if (openMenu === 'records') renderRecordsOnlyPage(stage, x, sub);
      else if (openMenu === 'style') renderStyleOnlyPage(stage);
      if(slide && !quiet() && !w.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const el=useNative ? live?.panel?.querySelector('.scrollableInner') || live?.panel : stage;
        contentMotion?.cancel();
        const start=(slide==='isl-slide-r'?-1:1)*Math.min(52,stage.clientWidth*.14);
        contentMotion=el?.animate([{translate:start+'px 0'},{translate:'0px 0'}],{duration:280,easing:'cubic-bezier(.2,.78,.24,1)'});
      }



      // 3) Detached Bottom Floating Dock & Restore Scroll Position
      renderDetachedDock();
      restoreStageScroll(openMenu, sub);

      // 4) Floating Dropdown Picker
      renderFloatMenu(x);
      measureAndSyncIslandHeight();
    }


    /* --- MODULE 2: API (185319.png Form Architecture + 185300.png Profile Library Cards) --- */
    function renderApiPage(stage,x,sub) {
      const st=readLiveApiState(x);
      const selector=sub?'.api-lib-list':'.api-scroll';
      const previous=stage.querySelector(selector);
      const y=previous?.scrollTop||0, stageY=previous?stage.scrollTop:0;
      const draft=stage.querySelector('#isl-new-cm-name')?.value;
      const scope=JSON.stringify([st.source,st.fmt,st.vertexAuthMode,st.activeProfile?.selectVal,st.activeSec?.id]);
      const pending=previous?.dataset.scope===scope?previous.querySelector('#isl-api-key-inp,#isl-vtx-sa-inp')?.value:null;
      const editors=previous?.querySelectorAll('.api-profile-editor')||[];
      renderApiContent(stage,st,sub);
      const scroller=stage.querySelector(selector);
      for(const editor of editors){
        const card=scroller.querySelector('[data-cm-edit="'+CSS.escape(editor.dataset.key)+'"]')?.closest('.api-prof-card');
        if(!card) continue;
        card.querySelector('.api-prof-strip').hidden=card.querySelector('.api-prof-cta').hidden=true;
        card.append(editor);
      }
      scroller.dataset.scope=scope;
      if(sub && draft) stage.querySelector('#isl-new-cm-name').value=draft;
      const keyInput=scroller.querySelector('#isl-api-key-inp,#isl-vtx-sa-inp');
      if(keyInput && pending) keyInput.value=pending;
      scroller.scrollTop=y;
      stage.scrollTop=stageY;
    }
    function renderApiContent(stage,st,sub) {
      if (sub === 1) {
        const sortedProfiles = st.profiles.slice().sort((a, b) => Number(b === st.activeProfile) - Number(a === st.activeProfile));
        stage.innerHTML = `
          <div class="api-page">
            <div class="api-lib-bar">
              <input id="isl-new-cm-name" class="isl-input" type="text" placeholder="输入配置名保存当前连接..." />
              <button type="button" class="api-btn-pri" data-act="create-cm-profile">新建</button>
            </div>
            <div class="api-lib-list">
              ${sortedProfiles.map((p) => {
                const isCur = st.activeProfile===p;
                const endpoint = [p.model, p.url].filter(Boolean).join(' · ') || '未指定模型/端点';
                return `
                  <div class="api-prof-card">
                    <div class="api-prof-top">
                      <div class="api-prof-meta">
                        <span class="api-prof-name">${escHtml(p.name)}</span>
                        <span class="api-prof-sub">${escHtml(p.api || 'OpenAI Compatible')}</span>
                      </div>
                      <div class="api-prof-acts">
                        ${isCur ? '<span class="entry-badge mint">当前</span>' : ''}
                        <button type="button" class="api-prof-del" data-cm-del="${escHtml(p.selectVal)}" ${p.raw?'':'hidden'} title="删除此配置">${gpIcon('bin')}</button>
                      </div>
                    </div>
                    <div class="api-prof-strip">
                      <span title="${escHtml(endpoint)}">${escHtml(endpoint)}</span>
                      <button type="button" class="api-prof-over" data-cm-edit="${escHtml(p.selectVal)}" ${p.raw?'':'hidden'} title="编辑此配置" aria-label="编辑此配置">${gpIcon('edit')}</button>
                    </div>
                    <button type="button" class="api-prof-cta ${isCur ? 'cur' : ''}" data-fm-act="pick-cm" data-fm-val="${escHtml(p.selectVal)}">${isCur ? '当前已启用' : '切换到此配置'}</button>
                  </div>
                `;
              }).join('') || '<div class="gp-empty">暂无已保存连接配置文件</div>'}
            </div>
          </div>
        `;
        return;
      }

      const kv = (icon, label, rightHtml) => `<div class="api-kv-row"><span class="api-kv-lbl">${gpIcon(icon)}<span>${label}</span></span><div class="api-kv-val">${rightHtml}</div></div>`;
      const ppOpts = readPostProcOptions();
      const availModels = Array.from(new Set([st.model, ...readAvailableModelsForSource(st)].filter(Boolean)));
      const secText = st.activeSec ? (st.activeSec.label || '已保存') : '未配置';
      const curSrcVal = `${st.spec.id}|${st.spec.fmt || ''}`;
      const chevSvg = `<svg class="api-pill-sel-chev" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 6.5 8 10l3.5-3.5"/></svg>`;
      const popBtn = (kind, label, aria) => `<button type="button" class="api-pill-sel" data-api-pop="${kind}" aria-label="${aria}" aria-expanded="false"><span class="api-pill-sel-txt">${escHtml(label)}</span>${chevSvg}</button>`;

      const profileSel = popBtn('profile', st.activeProfile ? st.activeProfile.name : '<None> 手动', '连接配置');
      const sourceSel = popBtn('source', st.spec.label || st.source, '补全来源');
      const modelSel = popBtn('model', st.model || '选择或输入模型', '当前模型');
      const secretSel = st.secList.length > 1
        ? popBtn('secret', st.activeSec?.label || st.activeSec?.value || '选择密钥', '密钥')
        : `<span style="font-size:11.2px;color:var(--isl-sub);max-width:118px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escHtml(secText)}</span>`;

      let sourceSpecificRows = '';
      if (st.source === 'vertexai') {
        const isSA = st.vertexAuthMode === 'full';
        const regionSel = popBtn('vregion', st.vertexRegion || 'global', '地区');
        sourceSpecificRows = `
          ${kv('filter', '验证模式', popBtn('vtx-mode', isSA ? '服务账号 JSON' : 'Express 密钥', '验证模式'))}
          ${kv('key', isSA ? '服务账号' : 'Express 密钥', `${secretSel}<button type="button" class="api-mini-btn" data-act="tog-key-edit">${islUI.editingKeyOpen ? '收起' : (isSA ? '配置' : '新密钥')}</button>`)}
          ${islUI.editingKeyOpen ? (isSA ? `
            <div class="api-subbox">
              <textarea id="isl-vtx-sa-inp" class="isl-textarea" style="min-height:72px;font-family:monospace;font-size:11px" placeholder='粘贴 Google Cloud Service Account JSON'></textarea>
              <div style="display:flex;justify-content:space-between;gap:6px">
                <button type="button" class="api-mini-btn" data-act="upload-vtx-json">上传 .json</button>
                <button type="button" class="api-mini-btn pri" data-act="validate-vtx-json">验证保存</button>
              </div>
            </div>
          ` : `
            <div class="api-subbox">
              <div class="api-row-pair">
                <input id="isl-api-key-inp" class="isl-input" type="password" placeholder="粘贴 Vertex Express Key..." />
                <button type="button" class="api-mini-btn pri" data-act="write-api-key">保存</button>
              </div>
            </div>
          `) : ''}
          ${!isSA ? kv('folder', '项目 ID', `<input id="isl-vtx-proj-inp" class="api-pill-inp" type="text" value="${escHtml(st.vertexProjectId)}" placeholder="GCP Project ID" />`) : ''}
          ${kv('pin', '地区', regionSel)}
          ${kv('link', '反向代理', `<button type="button" class="api-mini-btn" data-act="tog-proxy-box">${islUI.proxyOpen ? '收起' : (st.url ? '已启用' : '直连 ＋')}</button>`)}
          ${islUI.proxyOpen ? `
            <div class="api-subbox">
              <div class="api-row-pair">
                <input id="isl-api-url-inp" class="isl-input" type="url" value="${escHtml(st.url)}" placeholder="可选反代 URL" />
                <input id="isl-api-proxypass-inp" class="isl-input" style="width:82px;flex:none" type="password" value="${escHtml(st.proxyPass)}" placeholder="密码" />
              </div>
            </div>
          ` : ''}
        `;
      } else if (st.source === 'custom') {
        const cleanBase = st.url.replace(/\/+$/, '');
        const needV1 = st.fmt === 'openai_compat' && cleanBase && !/\/v\d+$/i.test(cleanBase);
        const suffix = st.fmt === 'claude_messages' ? '/messages' : st.fmt === 'gemini_generate_content' ? '/models/{model}:generateContent' : '/chat/completions';
        const previewUrl = cleanBase ? `${cleanBase}${suffix}` : '';
        sourceSpecificRows = `
          ${kv('link', '基础端点', `<input id="isl-api-url-inp" class="api-pill-inp" type="url" value="${escHtml(st.url)}" placeholder="https://api.example.com/v1" />${needV1 ? `<button type="button" class="api-mini-btn" data-act="append-v1">+v1</button>` : ''}`)}
          ${previewUrl ? `<div class="api-help">${escHtml(previewUrl)}</div>` : ''}
          ${kv('key', 'API 密钥', `${secretSel}<button type="button" class="api-mini-btn" data-act="tog-key-edit">${islUI.editingKeyOpen ? '收起' : '新密钥'}</button>`)}
          ${islUI.editingKeyOpen ? `
            <div class="api-subbox">
              <div class="api-row-pair">
                <input id="isl-api-key-inp" class="isl-input" type="password" placeholder="粘贴 API Key (写入保险箱)" />
                <button type="button" class="api-mini-btn pri" data-act="write-api-key">写入</button>
              </div>
            </div>
          ` : ''}
          ${kv('library', '附加参数', `<button type="button" class="api-mini-btn" data-act="tog-extra-params">${islUI.extraParamsOpen ? '收起' : ((st.includeBody || st.excludeBody || st.includeHeaders) ? '已配置' : '配置 ＋')}</button>`)}
          ${islUI.extraParamsOpen ? `
            <div class="api-subbox">
              <textarea id="isl-inc-body" class="isl-textarea" style="min-height:48px;font-family:monospace;font-size:11px" placeholder="附加 Body (YAML/JSON)">${escHtml(st.includeBody)}</textarea>
              <input id="isl-exc-body" class="isl-input" style="height:27px;font-family:monospace;font-size:11px" type="text" value="${escHtml(st.excludeBody)}" placeholder="排除参数 (逗号分隔)" />
              <input id="isl-inc-hdr" class="isl-input" style="height:27px;font-family:monospace;font-size:11px" type="text" value="${escHtml(st.includeHeaders)}" placeholder='附加请求头 JSON' />
            </div>
          ` : ''}
        `;
      } else {
        sourceSpecificRows = `
          ${kv('key', 'API 密钥', `${secretSel}<button type="button" class="api-mini-btn" data-act="tog-key-edit">${islUI.editingKeyOpen ? '收起' : '新密钥'}</button>`)}
          ${islUI.editingKeyOpen ? `
            <div class="api-subbox">
              <div class="api-row-pair">
                <input id="isl-api-key-inp" class="isl-input" type="password" placeholder="粘贴 ${escHtml(st.spec.short)} API Key..." />
                <button type="button" class="api-mini-btn pri" data-act="write-api-key">写入</button>
              </div>
            </div>
          ` : ''}
          ${st.spec.urlMode === 'reverse_proxy' ? `
            ${kv('link', '反向代理', `<button type="button" class="api-mini-btn" data-act="tog-proxy-box">${islUI.proxyOpen ? '收起' : (st.url ? '已启用' : '直连 ＋')}</button>`)}
            ${islUI.proxyOpen ? `
              <div class="api-subbox">
                <div class="api-row-pair">
                  <input id="isl-api-url-inp" class="isl-input" type="url" value="${escHtml(st.url)}" placeholder="反代 URL (留空直连)" />
                  <input id="isl-api-proxypass-inp" class="isl-input" style="width:82px;flex:none" type="password" value="${escHtml(st.proxyPass)}" placeholder="密码" />
                </div>
              </div>
            ` : ''}
          ` : ''}
        `;
      }

      const curPpLabel = ppOpts.find((p) => p.id === st.postProc)?.label || st.postProc || '无';
      const ppSel = popBtn('postproc', curPpLabel, '后处理');

      stage.innerHTML = `
        <div class="api-page">
          <div class="api-scroll">
            ${kv('plug', '连接配置', `${profileSel}<button type="button" class="api-mini-btn" data-act="update-cm-profile">存</button><button type="button" class="api-mini-btn icon" data-isl-sub="1" title="管理配置库">${gpIcon('plus')}</button>`)}
            ${kv('globe', '补全来源', sourceSel)}
            ${kv('sparkle', '当前模型', `${modelSel}<button type="button" class="api-mini-btn icon" data-act="prompt-custom-model" title="手动输入模型 ID">${gpIcon('edit')}</button>`)}
            ${sourceSpecificRows}
            ${kv('filter', '后处理', ppSel)}
            ${kv('power', '自动连接', `<button type="button" class="api-state-pill" role="switch" aria-checked="${st.autoConnect}" data-act="tog-auto-connect"><span>${st.autoConnect ? '开启' : '关闭'}</span><i></i></button>`)}
          </div>
          <div class="api-footer">
            <span class="api-foot-status ${islUI.apiStatus ? 'ok' : ''}">${escHtml(islUI.apiStatus || st.spec.short)}</span>
            <div class="api-foot-acts">
              <button type="button" class="api-btn-sec" data-act="send-test-msg" title="发送测试消息">测试</button>
              <button type="button" class="api-btn-pri" data-act="connect-test">${islUI.apiConnecting ? '连接中...' : '连接'}</button>
            </div>
          </div>
        </div>
      `;

      const apiPageEl = stage.querySelector('.api-page');
      if (apiPageEl) {
        apiPageEl.addEventListener('click', async (ev) => {
          const optBtn = ev.target.closest('[data-api-opt-kind]');
          if (optBtn) {
            const kind = optBtn.dataset.apiOptKind, val = optBtn.dataset.apiOptVal ?? '';
            closeFlyout();
            if (kind === 'profile') await applyNativeConnectionProfile(val);
            else if (kind === 'source') {
              const [src, fmt] = val.split('|');
              islUI.editingKeyOpen = false;
              await writeLiveApiFields({ source: src, fmt });
              refreshPanel();
            } else if (kind === 'model') {
              await writeLiveApiFields({ model: val });
              refreshPanel();
            } else if (kind === 'vregion') {
              await writeLiveApiFields({ vertexRegion: val });
              refreshPanel();
            } else if (kind === 'vtx-mode') {
              islUI.editingKeyOpen = false;
              await writeLiveApiFields({ vertexAuthMode: val });
              refreshPanel();
            } else if (kind === 'postproc') {
              await writeLiveApiFields({ postProc: val });
              refreshPanel();
            } else if (kind === 'secret') {
              await writeLiveApiFields({ secretId: val });
              refreshPanel();
            }
            return;
          }
          const trig = ev.target.closest('[data-api-pop]');
          if (!trig) return;
          ev.stopPropagation();
          const kind = trig.dataset.apiPop;
          let opts = [];
          if (kind === 'profile') {
            opts = [{ v: '', l: '<None> 手动', on: !st.activeProfile }, ...st.profiles.map((p) => ({ v: p.selectVal, l: p.name, on: st.activeProfile === p }))];
          } else if (kind === 'source') {
            opts = API_SOURCES.map((s) => { const v = `${s.id}|${s.fmt || ''}`; return { v, l: s.label, on: v === curSrcVal }; });
          } else if (kind === 'model') {
            opts = availModels.map((m) => ({ v: m, l: m, on: m === st.model }));
            if (!opts.length) opts = [{ v: '', l: '暂无可用模型，请点击右侧铅笔手动输入', on: false }];
          } else if (kind === 'secret') {
            opts = st.secList.map((s) => ({ v: s.id, l: s.label || s.value || '密钥', on: st.activeSec?.id === s.id }));
          } else if (kind === 'vtx-mode') {
            opts = [{ v: 'full', l: '服务账号 JSON', on: st.vertexAuthMode === 'full' }, { v: 'express', l: 'Express 密钥', on: st.vertexAuthMode !== 'full' }];
          } else if (kind === 'vregion') {
            opts = VERTEX_REGIONS.map((r) => ({ v: r, l: r, on: r === st.vertexRegion }));
          } else if (kind === 'postproc') {
            opts = ppOpts.map((p) => ({ v: p.id, l: p.label, on: p.id === st.postProc }));
          }
          const needSearch = opts.length > 7;
          const renderOpts = (qStr = '') => {
            const ql = qStr.trim().toLowerCase();
            const list = ql ? opts.filter((o) => o.l.toLowerCase().includes(ql)) : opts;
            return list.map((o) => `<button type="button" class="api-pop-opt ${o.on ? 'on' : ''}" data-api-opt-kind="${escHtml(kind)}" data-api-opt-val="${escHtml(o.v)}"><span>${escHtml(o.l)}</span>${o.on ? gpIcon('check') : ''}</button>`).join('') || '<div style="padding:10px;text-align:center;font-size:11.5px;color:var(--isl-muted)">无匹配项</div>';
          };
          showFlyout(trig, `${needSearch ? '<input type="search" class="api-pop-q" placeholder="搜索选项..." />' : ''}<div class="api-pop-list">${renderOpts()}</div>`, true);
          const pop = $('.island-pop');
          const qInp = pop?.querySelector('.api-pop-q');
          if (qInp) {
            qInp.addEventListener('input', () => {
              const listEl = pop.querySelector('.api-pop-list');
              if (listEl) listEl.innerHTML = renderOpts(qInp.value);
            });
          }
        });
      }
    }

    /* --- MODULE 3: 角色 (Bindings Unified on Quick View + Complete V2 Card Editor + Gallery) --- */

    function getCharBanner(x, prof) {
      return String(prof.charObj?.data?.extensions?.gridMinimalBanner || x.c?.extensionSettings?.gridMinimalCharBanners?.[prof.avatar] || '');
    }
    async function saveCharBanner(x, prof, dataUrl) {
      if (!prof.valid || !prof.avatar) return;
      if (x.c) {
        x.c.extensionSettings ||= {};
        const map = (x.c.extensionSettings.gridMinimalCharBanners ||= {});
        if (dataUrl) map[prof.avatar] = dataUrl;
        else delete map[prof.avatar];
        x.c.saveSettingsDebounced?.();
      }
      if (prof.charObj) {
        prof.charObj.data ||= {};
        prof.charObj.data.extensions ||= {};
        if (dataUrl) prof.charObj.data.extensions.gridMinimalBanner = dataUrl;
        else delete prof.charObj.data.extensions.gridMinimalBanner;
        await saveCharacterEdits({});
      }
    }
    function openBannerCropper(x, prof, imgSrc) {
      $('#isl-card').querySelector('.char-note-modal')?.remove();
      const modal = d.createElement('div');
      modal.className = 'char-note-modal';
      modal.innerHTML = `<div class="char-note-box">
        <header><span>调整横幅位置与大小</span><button type="button" class="isl-icon-btn" data-bc-close aria-label="关闭">${symbol('close')}</button></header>
        <div class="banner-crop-stage"><img src="${escHtml(imgSrc)}" alt="" draggable="false" /></div>
        <div class="banner-crop-hint">拖动图片调整位置，滑块调整缩放</div>
        <div class="banner-crop-ctrl">
          <span>缩放</span>
          <input type="range" min="1" max="2.6" step="0.02" value="1" data-bc-zoom />
          <span data-bc-pct>100%</span>
        </div>
        <div class="note-acts">
          <button type="button" class="api-mini-btn" data-bc-reset>重置</button>
          <button type="button" class="api-mini-btn" data-bc-close>取消</button>
          <button type="button" class="api-mini-btn pri" data-bc-save>应用横幅</button>
        </div>
      </div>`;
      $('#isl-card').append(modal);
      const box = modal.querySelector('.banner-crop-stage');
      const img = box.querySelector('img');
      const slider = modal.querySelector('[data-bc-zoom]');
      const pct = modal.querySelector('[data-bc-pct]');
      let zoom = 1, dx = 0, dy = 0, baseW = 0, baseH = 0, drag = null;
      const clampOffsets = () => {
        const bw = box.clientWidth || 300, bh = box.clientHeight || 112;
        const maxX = Math.max(0, (baseW * zoom - bw) / 2);
        const maxY = Math.max(0, (baseH * zoom - bh) / 2);
        dx = clamp(dx, -maxX, maxX);
        dy = clamp(dy, -maxY, maxY);
      };
      const renderTransform = () => {
        clampOffsets();
        img.style.width = baseW + 'px';
        img.style.height = baseH + 'px';
        img.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(${zoom})`;
        pct.textContent = Math.round(zoom * 100) + '%';
      };
      img.onload = () => {
        const bw = box.clientWidth || 300, bh = box.clientHeight || 112;
        const ratio = Math.max(bw / img.naturalWidth, bh / img.naturalHeight);
        baseW = img.naturalWidth * ratio;
        baseH = img.naturalHeight * ratio;
        renderTransform();
      };
      if (img.complete && img.naturalWidth) img.onload();
      slider.oninput = () => { zoom = Number(slider.value) || 1; renderTransform(); };
      box.onpointerdown = (ev) => {
        ev.preventDefault();
        box.setPointerCapture?.(ev.pointerId);
        drag = { x: ev.clientX, y: ev.clientY, dx, dy };
      };
      box.onpointermove = (ev) => {
        if (!drag) return;
        dx = drag.dx + (ev.clientX - drag.x);
        dy = drag.dy + (ev.clientY - drag.y);
        renderTransform();
      };
      box.onpointerup = box.onpointercancel = () => { drag = null; };
      modal.onclick = async (ev) => {
        if (ev.target === modal || ev.target.closest('[data-bc-close]')) return modal.remove();
        if (ev.target.closest('[data-bc-reset]')) {
          zoom = 1; dx = 0; dy = 0; slider.value = '1'; renderTransform(); return;
        }
        if (ev.target.closest('[data-bc-save]')) {
          const bw = box.clientWidth || 300, bh = box.clientHeight || 112;
          const outW = 900, outH = Math.round(outW * (bh / bw));
          const cv = d.createElement('canvas');
          cv.width = outW; cv.height = outH;
          const ctx = cv.getContext('2d');
          if (ctx && img.naturalWidth) {
            const drawW = (baseW * zoom) * (outW / bw);
            const drawH = (baseH * zoom) * (outH / bh);
            const drawX = (outW - drawW) / 2 + dx * (outW / bw);
            const drawY = (outH - drawH) / 2 + dy * (outH / bh);
            ctx.drawImage(img, drawX, drawY, drawW, drawH);
          }
          modal.inert = true;
          try {
            await saveCharBanner(x, prof, cv.toDataURL('image/jpeg', 0.86));
            modal.remove();
            refreshPanel();
          } finally { modal.inert = false; }
        }
      };
    }
    function pickCharBanner(x, prof) {
      promptFileUpload('image/*', (file) => {
        const reader = new FileReader();
        reader.onload = () => {
          const rawUrl = String(reader.result || '');
          if (rawUrl) openBannerCropper(x, prof, rawUrl);
        };
        reader.readAsDataURL(file);
      });
    }

    function renderCharacterSettings(stage,x,prof,sub) {
      if(!prof.valid) {stage.innerHTML=gpEmpty(prof.bio);return;}
      const old=stage.querySelector('.character-page');
      if(old?.dataset.character===prof.avatar && old.hasAttribute('data-dirty')) return;
      const E=escHtml;

      // Dedicated Description Edit View (Unified 图5 Compact Card Editor)
      if(!sub && islUI.charEditingDesc) {
        island.setAttribute('data-detail','');
        put('isl-title-txt','编辑角色设定');
        const leaveDesc=()=>{
          if(page.hasAttribute('data-dirty') && !w.confirm('放弃未保存的角色设定修改？')) return;
          islUI.charEditingDesc=false;
          refreshPanel();
        };
        $('#isl-detail-back').onclick=leaveDesc;
        stage.innerHTML=`<form class="identity-page character-page ed-shell" data-character="${E(prof.avatar)}" data-desc-editor="1">
          <div class="ed-scroll">
            <div class="ed-body-card">
              <textarea name="description" class="ed-textarea" aria-label="角色设定" placeholder="填写角色设定…">${E(prof.description)}</textarea>
            </div>
          </div>
          <footer class="ed-foot">
            <span class="ed-foot-uid bio-count">${prof.description.length} 字</span>
            <div class="ed-foot-acts">
              <button type="button" class="ed-btn" data-ed-copy>${gpIcon('copy')}<span>复制</span></button>
              <button type="button" class="ed-btn" data-char-desc-cancel>取消</button>
              <button type="submit" class="ed-btn pri">保存</button>
            </div>
          </footer>
        </form>`;
        const page=stage.firstElementChild;
        stage.scrollTop=0;
        page.oninput=e=>{
          page.setAttribute('data-dirty','');
          const cnt=page.querySelector('.bio-count');
          if(cnt) cnt.textContent=e.target.value.length+' 字';
        };
        page.onclick=async e=>{
          if(e.target.closest('[data-ed-copy]')) {
            try { await w.navigator.clipboard.writeText(page.elements.description?.value||''); pushIslandToast('mint','已复制角色设定',1300); }
            catch(_) { showError('复制失败'); }
            return;
          }
          if(e.target.closest('[data-char-desc-cancel]')) leaveDesc();
        };
        page.onsubmit=async e=>{
          e.preventDefault();
          if(readCharProfile(current()).avatar!==prof.avatar) return showError('角色已切换，请重新打开');
          const desc=new FormData(page).get('description');
          page.inert=true;
          try {
            if(await saveCharacterEdits({description:desc})) {
              page.removeAttribute('data-dirty');
              islUI.charEditingDesc=false;
              refreshPanel();
            }
          } finally { page.inert=false; }
        };
        return;
      }

      const tags=new Set([...(prof.charObj.data?.tags||[]),...(prof.charObj.tags||[]),
        ...(x.c.tagMap?.[prof.avatar]||[]).map(id=>x.c.tags?.find(t=>t.id===id)?.name)].filter(t=>typeof t==='string' && t.trim()));
      const iconAct=(id,label,icon)=>`<button type="button" data-char-op="${id}" title="${label}" aria-label="${label}">${gpIcon(icon)}</button>`;
      const note=prof.creatorNotes.trim();
      const handle=prof.charObj.data?.creator||prof.avatar.replace(/\.[^.]+$/,'');
      const descPreview=prof.description.trim();
      const bannerUrl=getCharBanner(x,prof);
      const details=`
        <div class="char-banner" data-pick-banner title="点击更换背景横幅">
          ${bannerUrl?`<img src="${E(bannerUrl)}" alt="" />`:''}
        </div>
        <div class="char-body-pad">
          <div class="char-hero">
            ${portrait(prof,'char')}
            <div class="note-bubble-wrap">
              <button type="button" class="note-bubble" data-edit-note title="${E(note||'点击编辑创作者注释')}">
                <i class="note-bubble-plus">${gpIcon('plus')}</i>
                <span>${E(note||'添加创作者注释')}</span>
              </button>
            </div>
          </div>
          <div class="char-info-bar">
            <div class="char-identity">
              <div class="char-name"><strong>${E(prof.name)}</strong>${gpIcon('down')}</div>
              <span class="char-handle">@${E(handle)}</span>
            </div>
            <div class="character-actions">
              ${iconAct('dupe_button','复制角色','copy')}
              ${iconAct('delete_button','删除角色','bin')}
              <button type="button" class="char-export-pill" data-act="export-char-json">导出</button>
            </div>
          </div>
          ${tags.size?`<div class="profile-tags">${[...tags].map(t=>`<span>${E(t)}</span>`).join('')}</div>`:''}
          <div class="char-wb-row">
            <button type="button" class="char-wb-pill" data-char-op="world_button" title="角色世界书">
              <span class="wb-l">${gpIcon('book')}<span>角色世界书</span></span>
              <span class="wb-r">${prof.world?'已绑':'未设'}${gpIcon('chevR')}</span>
            </button>
            <button type="button" class="char-wb-pill" data-char-op="chat" title="聊天世界书">
              <span class="wb-l">${gpIcon('chat')}<span>聊天世界书</span></span>
              <span class="wb-r">${gpIcon('chevR')}</span>
            </button>
          </div>
          <div class="char-thread-card">
            <div class="char-thread-rail">
              <span class="char-thread-av">${prof.thumb?`<img src="${E(prof.thumb)}" alt="" onerror="this.remove()" />`:E(Array.from(prof.name)[0]||'·')}</span>
              <span class="char-thread-line"></span>
            </div>
            <div class="char-thread-main">
              <span class="char-thread-pin">${gpIcon('pin')} 角色设定</span>
              <div class="char-thread-meta"><strong>${E(prof.name)}</strong><span>@${E(handle)} · ${prof.description.length} 字</span></div>
              <div class="char-desc-body ${descPreview?'':'empty'}" data-char-edit-desc role="button" tabindex="0">${E(descPreview||'暂无角色设定，点击下方按钮编辑…')}</div>
              <button type="button" class="char-thread-btn" data-char-edit-desc>编辑设定</button>
            </div>
          </div>
        </div>`;
      const tagList=[...tags];
      const avThumb=prof.thumb?`<img src="${E(prof.thumb)}" alt="" onerror="this.remove()" />`:E(Array.from(prof.name)[0]||'·');
      const sub1Html=`
        <div class="cd-top-card">
          <div class="cd-top-row">
            <span class="cd-av">${avThumb}</span>
            <div class="cd-name-col">
              <span class="cd-name-lbl">角色名称</span>
              <input class="cd-name-inp" name="name" required value="${E(prof.name)}" placeholder="输入角色名称" aria-label="角色名称">
            </div>
          </div>
          <div class="cd-tags-box">
            <div class="cd-tags-list" data-cd-tags>
              ${tagList.map(t=>`<span class="cd-tag-chip" data-tag-val="${E(t)}"><span>${E(t)}</span><button type="button" data-del-tag="${E(t)}" aria-label="删除标签">×</button></span>`).join('')}
            </div>
            <div class="cd-tag-addrow">
              <input type="text" class="cd-tag-inp" data-new-tag-inp placeholder="添加新标签...">
              <button type="button" class="cd-tag-btn" data-add-tag>＋ 添加</button>
            </div>
          </div>
        </div>
        <div class="cd-greet-card">
          <div class="cd-greet-head">
            <div class="cd-greet-head-l">
              <span class="cd-av">${avThumb}</span>
              <div class="cd-greet-ttl">
                <strong data-greet-title>开场白</strong>
                <span data-greet-sub>@主开场白</span>
              </div>
            </div>
            <div class="cd-greet-head-r">
              <span data-greet-idx>1 / ${prof.greetings.length}</span>
              <span data-greet-chars>0 字</span>
            </div>
          </div>
          <div class="cd-greet-carousel"></div>
          <div class="cd-greet-foot">
            <div class="cd-greet-pager">
              <button type="button" class="cd-ico-act" data-greet-nav="-1" aria-label="上一条">${gpIcon('chevL')}</button>
              <span data-greet-foot-idx>1 / ${prof.greetings.length}</span>
              <button type="button" class="cd-ico-act" data-greet-nav="1" aria-label="下一条">${gpIcon('chevR')}</button>
            </div>
            <div class="cd-greet-acts">
              <button type="button" class="cd-ico-act" data-copy-greeting title="复制当前开场白">${gpIcon('copy')}</button>
              <button type="button" class="cd-ico-act" data-add-greeting title="新建备用开场白">${gpIcon('plus')}</button>
              <button type="button" class="cd-ico-act danger" data-remove-greeting title="删除当前备用开场白">${gpIcon('bin')}</button>
              <button type="submit" class="cd-save-pill">保存</button>
            </div>
          </div>
        </div>`;
      stage.innerHTML=`<form class="identity-page character-page" data-character="${E(prof.avatar)}">
        <div class="profile-scroll">${sub?sub1Html:details}</div>
      </form>`;
      const page=stage.firstElementChild;
      stage.scrollTop=0;
      const carousel=page.querySelector('.cd-greet-carousel');
      const prevBtn=page.querySelector('[data-greet-nav="-1"]');
      const nextBtn=page.querySelector('[data-greet-nav="1"]');
      const delGreetBtn=page.querySelector('[data-remove-greeting]');
      let curIdx=0;
      const draftTags=tagList.slice();
      const renderDraftTags=()=>{
        const wrap=page.querySelector('[data-cd-tags]');
        if(!wrap) return;
        wrap.innerHTML=draftTags.length
          ? draftTags.map(t=>`<span class="cd-tag-chip" data-tag-val="${E(t)}"><span>${E(t)}</span><button type="button" data-del-tag="${E(t)}" aria-label="删除标签">×</button></span>`).join('')
          : '<span class="wb-st-empty">暂无标签</span>';
      };
      if(sub) renderDraftTags();
      const syncCarouselUI=()=>{
        if(!carousel) return;
        const slides=Array.from(carousel.children);
        const total=slides.length;
        const wCard=carousel.clientWidth||1;
        curIdx=clamp(Math.round(carousel.scrollLeft/wCard),0,Math.max(0,total-1));
        const curTa=slides[curIdx]?.querySelector('textarea');
        const cnt=curTa ? curTa.value.length : 0;
        const ttl=page.querySelector('[data-greet-title]');
        const subEl=page.querySelector('[data-greet-sub]');
        const idxEl=page.querySelector('[data-greet-idx]');
        const fIdxEl=page.querySelector('[data-greet-foot-idx]');
        const chEl=page.querySelector('[data-greet-chars]');
        if(ttl) ttl.textContent=curIdx ? `备用开场白 #${curIdx}` : '主开场白';
        if(subEl) subEl.textContent=`@${prof.name}`;
        if(idxEl) idxEl.textContent=`${curIdx+1} / ${total}`;
        if(fIdxEl) fIdxEl.textContent=`${curIdx+1} / ${total}`;
        if(chEl) chEl.textContent=`${cnt} 字`;
        if(prevBtn) prevBtn.disabled=total<=1 || curIdx<=0;
        if(nextBtn) nextBtn.disabled=total<=1 || curIdx>=total-1;
        if(delGreetBtn) delGreetBtn.disabled=curIdx===0;
      };
      function addGreeting(value) {
        const slide=d.createElement('div');
        slide.className='cd-greet-slide';
        slide.innerHTML=`<textarea name="greeting" placeholder="输入开场白内容…" aria-label="开场白">${E(value)}</textarea>`;
        carousel.append(slide);
      }
      function openNoteModal() {
        $('#isl-card').querySelector('.char-note-modal')?.remove();
        const modal=d.createElement('div');
        modal.className='char-note-modal';
        modal.innerHTML=`<div class="char-note-box">
          <header><span>编辑创作者注释</span><button type="button" class="isl-icon-btn" data-note-close aria-label="关闭">${symbol('close')}</button></header>
          <textarea placeholder="输入创作者注释 / 状态气泡文案…">${E(prof.creatorNotes)}</textarea>
          <div class="note-acts">
            <button type="button" class="api-mini-btn" data-note-close>取消</button>
            <button type="button" class="api-mini-btn pri" data-note-save>保存注释</button>
          </div>
        </div>`;
        const close=()=>modal.remove();
        modal.onclick=async ev=>{
          if(ev.target===modal || ev.target.closest('[data-note-close]')) return close();
          if(ev.target.closest('[data-note-save]')) {
            const val=modal.querySelector('textarea').value;
            modal.inert=true;
            try {
              if(await saveCharacterEdits({creator_notes:val})) close();
            } finally { modal.inert=false; }
          }
        };
        $('#isl-card').append(modal);
        modal.querySelector('textarea').focus();
      }
      if(sub && carousel) {
        prof.greetings.forEach(v=>addGreeting(v));
        syncCarouselUI();
        carousel.addEventListener('scroll',()=>{w.requestAnimationFrame(syncCarouselUI);},{passive:true});
      }
      page.oninput=e=>{
        if(e.target.hasAttribute('data-new-tag-inp')) return;
        page.setAttribute('data-dirty','');
        if(sub) syncCarouselUI();
      };
      page.onkeydown=e=>{
        if(e.key==='Enter' && e.target.hasAttribute('data-new-tag-inp')) {
          e.preventDefault();
          page.querySelector('[data-add-tag]')?.click();
        }
      };
      page.onclick=async e=>{
        if(e.target.closest('[data-clear-banner]')) {
          e.stopPropagation();
          saveCharBanner(x,prof,'').then(()=>refreshPanel());
          return;
        }
        if(e.target.closest('[data-pick-banner]')) {
          e.stopPropagation();
          pickCharBanner(x,prof);
          return;
        }
        if(e.target.closest('[data-char-edit-desc]')) {
          islUI.charEditingDesc=true;
          refreshPanel();
          return;
        }
        if(e.target.closest('[data-edit-note]')) {
          openNoteModal();
          return;
        }
        const delTag=e.target.closest('[data-del-tag]');
        if(delTag) {
          const val=delTag.dataset.delTag;
          const idx=draftTags.indexOf(val);
          if(idx>=0) { draftTags.splice(idx,1); renderDraftTags(); page.setAttribute('data-dirty',''); }
          return;
        }
        if(e.target.closest('[data-add-tag]')) {
          const inp=page.querySelector('[data-new-tag-inp]');
          const val=(inp?.value||'').trim();
          if(val && !draftTags.includes(val)) {
            draftTags.push(val);
            if(inp) inp.value='';
            renderDraftTags();
            page.setAttribute('data-dirty','');
          }
          return;
        }
        const button=e.target.closest('button');
        if(!button || readCharProfile(current()).avatar!==prof.avatar) return;
        if(button.hasAttribute('data-photo')) return chooseAvatar(button);
        if(button.dataset.greetNav && carousel) {
          const dir=Number(button.dataset.greetNav);
          const cards=Array.from(carousel.children);
          const next=clamp(curIdx+dir,0,Math.max(0,cards.length-1));
          cards[next]?.scrollIntoView({behavior:'smooth',inline:'center',block:'nearest'});
          return;
        }
        if(button.hasAttribute('data-copy-greeting') && carousel) {
          const ta=carousel.children[curIdx]?.querySelector('textarea');
          try { await w.navigator.clipboard.writeText(ta?.value||''); pushIslandToast('mint','已复制开场白',1300); }
          catch(_) { showError('复制失败'); }
          return;
        }
        if(button.hasAttribute('data-add-greeting') && carousel) {
          addGreeting('');
          syncCarouselUI();
          page.setAttribute('data-dirty','');
          const last=carousel.lastElementChild;
          last.scrollIntoView({behavior:'smooth',inline:'center',block:'nearest'});
          last.querySelector('textarea').focus();
          return;
        }
        if(button.hasAttribute('data-remove-greeting') && carousel && curIdx>0 && w.confirm('移除这条备用开场白？保存修改后生效。')) {
          carousel.children[curIdx]?.remove();
          syncCarouselUI();
          page.setAttribute('data-dirty','');
          return;
        }
        const op=button.dataset.charOp;
        if(!op) return;
        const control=op==='chat'?d.querySelector('#form_create .chat_lorebook_button,.chat_lorebook_button'):native(op);
        if(!control) return showError('未找到酒馆操作');
        if(op==='chat'||op==='world_button') control.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,shiftKey:true}));
        else control.click();
      };
      page.onsubmit=async e=>{
        e.preventDefault();
        if(!sub) return;
        if(readCharProfile(current()).avatar!==prof.avatar) return showError('角色已切换，请重新打开');
        const values=new FormData(page), lines=values.getAll('greeting');
        const patch={name:values.get('name'),first_mes:lines[0],alternate_greetings:lines.slice(1),tags:draftTags};
        page.inert=true;
        try {
          if(await saveCharacterEdits(patch)) page.removeAttribute('data-dirty');
        } finally { page.inert=false; }
      };
    }


    function renderCharPage(stage, x, sub) {
      const prof = readCharProfile(x);
      const libData = readCharacterLibrary(x);

      if (sub === 2) {
        const q = islUI.charQuery.trim().toLowerCase();
        const filtered = libData.recent.filter((it) => {
          if (islUI.charFilter === 'fav' && !it.fav) return false;
          if (islUI.charFilter.startsWith('folder:') && it.folderId !== islUI.charFilter) return false;
          if (q && !it.name.toLowerCase().includes(q)) return false;
          return true;
        });

        stage.innerHTML = `
          <div class="char-lib-wrap">
            <div class="char-lib-top">
              <select class="char-lib-sel" data-char-flt-sel aria-label="筛选角色">
                <option value="all" ${islUI.charFilter === 'all' ? 'selected' : ''}>全部角色 (${libData.items.length})</option>
                <option value="fav" ${islUI.charFilter === 'fav' ? 'selected' : ''}>已收藏</option>
                ${libData.folders.map((f) => `<option value="${escHtml(f.id)}" ${islUI.charFilter === f.id ? 'selected' : ''}>${escHtml(f.name)}</option>`).join('')}
              </select>
              <div class="char-lib-top-r">
                <button type="button" class="char-lib-ico" data-char-search-tog title="搜索角色" aria-label="搜索角色">${gpIcon('search')}</button>
                <button type="button" class="char-lib-ico" data-act="import-char-file" title="导入角色卡" aria-label="导入角色卡">${gpIcon('plus')}</button>
              </div>
            </div>
            ${islUI.charSearchOpen || islUI.charQuery ? `<div class="char-lib-searchrow"><input id="isl-char-q" class="isl-input pill" style="height:30px;font-size:12px" type="search" value="${escHtml(islUI.charQuery)}" placeholder="搜索角色名称..." /></div>` : ''}
            <div class="isl-scroll" style="max-height:min(52dvh,380px)">
              <div class="char-gal-2">
                ${filtered.map((it) => {
                  const rawCh = x.c?.characters?.[it.chid];
                  const firstTag = rawCh?.data?.tags?.[0] || rawCh?.tags?.[0] || rawCh?.data?.creator || '';
                  const subText = it.active ? '当前对话' : (firstTag ? String(firstTag) : '角色卡');
                  return `
                    <div class="char-gal-card ${it.active ? 'active' : ''}" data-pick-chid="${it.chid}" role="button" tabindex="0">
                      <button type="button" class="char-gal-heart ${it.fav ? 'on' : ''}" data-star-av="${escHtml(it.avatar)}" data-star-chid="${it.chid}" aria-label="收藏">${gpIcon('heart')}</button>
                      <div class="char-gal-img">
                        <span>${escHtml(Array.from(it.name)[0] || '·')}</span>
                        ${it.thumb ? `<img src="${escHtml(it.thumb)}" alt="" onerror="this.remove()" />` : ''}
                      </div>
                      <div class="char-gal-meta">
                        <span class="char-gal-name">${escHtml(it.name)}</span>
                        <span class="char-gal-sub">${escHtml(subText)}</span>
                      </div>
                    </div>
                  `;
                }).join('') || '<div style="grid-column:1/-1;padding:28px;text-align:center;color:var(--isl-sub);font-size:12px">暂无匹配角色</div>'}
              </div>
            </div>
          </div>
        `;
        const box = stage.firstElementChild;
        box.onchange = (e) => {
          if (e.target.hasAttribute('data-char-flt-sel')) {
            islUI.charFilter = e.target.value;
            refreshPanel();
          }
        };
        box.onclick = (e) => {
          if (e.target.closest('[data-char-search-tog]')) {
            islUI.charSearchOpen = !islUI.charSearchOpen;
            if (!islUI.charSearchOpen) islUI.charQuery = '';
            refreshPanel();
            if (islUI.charSearchOpen) w.requestAnimationFrame(() => $('#isl-char-q')?.focus());
          }
        };
        return;
      }

      renderCharacterSettings(stage,x,prof,sub);
    }

    /* --- MODULE 4: 人设 --- */
    function renderPersonaPage(stage, x, sub, isDeep) {
      const pState = readPersonasState(x);
      if (!islUI.editingPersonaId || !pState.list.some((p) => p.id === islUI.editingPersonaId)) {
        islUI.editingPersonaId = pState.activeId;
      }
      const curP = pState.list.find((p) => p.id === islUI.editingPersonaId) || pState.list[0];

      if (sub === 1) {
        const q = islUI.personaQuery.trim().toLowerCase();
        const groupMap = new Map();
        for (const p of pState.list) {
          const k = (p.name || '未命名').trim();
          if (!groupMap.has(k)) groupMap.set(k, []);
          groupMap.get(k).push(p);
        }
        const groups = Array.from(groupMap.entries()).sort(([a], [b]) =>
          a.localeCompare(b, 'zh-Hans-CN', { numeric: true, sensitivity: 'base' }),
        );
        if (islUI.personaGroup && !groupMap.has(islUI.personaGroup)) islUI.personaGroup = '';
        const baseList = islUI.personaGroup ? (groupMap.get(islUI.personaGroup) || []) : pState.list;
        const filtered = baseList.filter((p) => !q || `${p.name} ${p.title} ${p.description}`.toLowerCase().includes(q));
        stage.innerHTML = `
          <div class="p-finder">
            <div class="p-bar">
              <span class="p-bar-dots" aria-hidden="true"></span>
              <button type="button" class="p-addr" data-isl-sub="0" title="返回人设当前页">
                ${gpIcon('globe')}<span>人设 / 人设库</span>
              </button>
              <button type="button" class="p5-new-pill" data-act="create-persona" title="新建人设">${gpIcon('plus')}<span>新建</span></button>
              <button type="button" class="p-bar-ico" data-act="close-island" title="收起">${symbol('close')}</button>
            </div>
            <div class="p5-chips" role="tablist">
              <button type="button" class="p5-chip ${!islUI.personaGroup ? 'on' : ''}" data-p-group="">
                <span>全部</span><small>${pState.list.length}</small>
              </button>
              ${groups.map(([gName, items]) => `
                <button type="button" class="p5-chip ${islUI.personaGroup === gName ? 'on' : ''}" data-p-group="${escHtml(gName)}">
                  <span>${escHtml(gName)}</span>${items.length > 1 ? `<small>${items.length}</small>` : ''}
                </button>
              `).join('')}
            </div>
            <div class="p5-head">
              <span class="p5-head-ttl">${islUI.personaGroup ? escHtml(islUI.personaGroup) : '全部人设'}</span>
              ${islUI.personaGroup
                ? `<button type="button" class="p5-head-all" data-p-group="">查看全部</button>`
                : `<span class="p5-head-all muted">共 ${filtered.length} 项</span>`}
            </div>
            <div class="p5-list people-library">
              ${filtered.map((p) => {
                const descLine = p.description.replace(/\s+/g, ' ').trim();
                const subLine = descLine ? descLine.slice(0, 68) : (p.title || '暂无设定描述');
                return `
                  <div class="p5-row ${p.active ? 'chosen' : ''}">
                    <span class="p5-av">
                      <span>${escHtml(Array.from(p.name)[0] || '·')}</span>
                      ${p.thumb ? `<img src="${escHtml(p.thumb)}" alt="" onerror="this.remove()" />` : ''}
                    </span>
                    <div class="p5-info">
                      <div class="p5-name">
                        <strong>${escHtml(p.name)}</strong>
                        ${p.title ? `<span class="p5-rem">${escHtml(p.title)}</span>` : ''}
                      </div>
                      <span class="p5-sub">${escHtml(subLine)}</span>
                    </div>
                    <div class="p5-acts">
                      ${p.active
                        ? `<span class="p5-cur-pill">当前</span>`
                        : `<button type="button" class="p5-apply-btn" data-apply-persona="${escHtml(p.id)}">应用</button>`}
                      <button type="button" class="p5-ico-btn" data-edit-persona="${escHtml(p.id)}" title="编辑人设" aria-label="编辑人设">${gpIcon('edit')}</button>
                      <button type="button" class="p5-ico-btn danger" data-del-persona="${escHtml(p.id)}" title="删除人设" aria-label="删除人设">${gpIcon('bin')}</button>
                    </div>
                  </div>
                `;
              }).join('') || '<div class="gp-empty">暂无匹配人设</div>'}
            </div>
          </div>
        `;
        return;
      }

      renderPerson(stage,x,pState,newPersona||curP,isDeep);
    }

    /* --- MODULE 5: 世界书 v3.12 (0: 速览 图4+图2 · 1: 书库 图1+P3+折叠文件夹/收藏库 · 2: 条目 分类筛选) --- */
    function renderWorldPage(stage, x, sub) {
      const E = escHtml;
      const prof = readCharProfile(x);
      const allBooks = listWorldBookNames(x);
      const globalActives = listActiveGlobalBooks();
      const personaWb = readPersonaWorldBook(x);
      const sections = worldSections(x, allBooks, prof, globalActives);
      const curBook = allBooks.includes(islUI.activeBookName) ? islUI.activeBookName : sections[0]?.[1][0] || '';
      const vault = getLoreVault(x);
      const folders = getWbFolders(x);

      // Shared Vault Entry Editor (accessible from both 速览 and 书库)
      if ((sub === 0 || sub === 1) && islUI.editingVaultId) {
        const vItem = vault.find((it) => it.id === islUI.editingVaultId);
        if (vItem) {
          renderWorldEntryEditorForm(stage, {
            E,
            title: '编辑收藏条目 · ' + (vItem.comment || vItem.key?.[0] || '未命名'),
            entry: vItem,
            uidLabel: vItem.sourceBook ? `来源：${vItem.sourceBook}` : '条目收藏库',
            isVault: true,
            onBack: () => {
              if (!leaveWorld()) return;
              islUI.editingVaultId = '';
              refreshPanel();
            },
            onDelete: (form) => {
              if (!w.confirm('从条目收藏库移除此条目？')) return;
              form.removeAttribute('data-unsaved');
              saveLoreVault(x, vault.filter((it) => it.id !== vItem.id));
              islUI.editingVaultId = '';
              refreshPanel();
            },
            onClone: (form) => {
              form.removeAttribute('data-unsaved');
              const copy = { ...structuredClone(vItem), id: 'lv_' + Date.now().toString(36), comment: (vItem.comment || '条目') + ' · 副本' };
              vault.unshift(copy);
              saveLoreVault(x, vault);
              islUI.editingVaultId = copy.id;
              refreshPanel();
            },
            onSave: (fields) => {
              Object.assign(vItem, fields);
              saveLoreVault(x, vault);
              islUI.editingVaultId = '';
              pushIslandToast('mint', '已保存收藏条目', 1500);
              refreshPanel();
            },
          });
          return;
        }
        islUI.editingVaultId = '';
      }

      if (sub === 2 && islUI.failedBook !== curBook && curBook && (islUI.loadedBookName !== curBook || !islUI.loadedBookData) && islUI.loadingBook !== curBook) {
        ensureWorldBookLoaded(curBook).then(() => openMenu === 'world' && schedulePanel());
      }

      // =======================================================================
      // SUB 0: 速览 (图4 Dashboard + 图2 Collapsible Multi-Book Entry Tree)
      // =======================================================================
      if (sub === 0) {
        // If user clicked an entry in 速览 to open full editor, delegate cleanly to renderWorldEntries
        if (islUI.editingLoreUid && curBook) {
          if (islUI.loadedBookName === curBook && islUI.loadedBookData) {
            renderWorldEntries(stage, x, curBook, sections, globalActives);
            return;
          }
          ensureWorldBookLoaded(curBook).then(() => openMenu === 'world' && schedulePanel());
        }

        const activeBookMeta = [];
        const seenAct = new Set();
        const pushAct = (bName, roleText, pillCls) => {
          if (!bName || !allBooks.includes(bName) || seenAct.has(bName)) return;
          seenAct.add(bName);
          activeBookMeta.push({ name: bName, roleText, pillCls });
        };
        if (prof.world) pushAct(prof.world, globalActives.includes(prof.world) ? '角色 · 全局' : '角色主书', 'blue');
        if (personaWb) pushAct(personaWb, '人设世界书', 'purple');
        for (const gb of globalActives) pushAct(gb, '全局开启', 'green');

        // Default expand first active book on first visit so user immediately sees 图2 entry tree
        if (!islUI.wbExpandedInit && activeBookMeta.length) {
          islUI.wbExpandedInit = true;
          islUI.wbExpandedBooks = [activeBookMeta[0].name];
        }
        const expSet = new Set(islUI.wbExpandedBooks);

        // Background-load all active books into wbBooksCache so counts & expanded trees render live
        for (const bm of activeBookMeta) {
          if (!wbBooksCache.has(bm.name) && !wbLoadingSet.has(bm.name)) {
            loadWbBookCached(bm.name).then((dObj) => {
              if (dObj && openMenu === 'world' && islUI.sub.world === 0) schedulePanel();
            });
          }
        }

        const activeVault = vault.filter((v) => v.enabled);
        let loadedActiveEntries = activeVault.length;
        for (const bm of activeBookMeta) {
          const bData = wbBooksCache.get(bm.name);
          if (bData?.entries) {
            loadedActiveEntries += Object.values(bData.entries).filter((en) => en && !en.disable).length;
          }
        }

        const q = (islUI.wbOverviewQuery || '').trim().toLowerCase();
        const boundText = prof.world ? prof.world : (personaWb || '未绑定');

        stage.innerHTML = `<div class="wb-shell">
          ${wbNavBar(0)}
          <div class="wb-sheet">
            <div class="wb4-scroll">
              <div class="wb4-hero">
                <div class="wb4-title-row">
                  <div class="wb4-title-l">
                    <span class="wb4-emblem">${gpIcon('book')}</span>
                    <div class="wb4-title-txt">
                      <b>生效世界书速览</b>
                      <small>${E(x.name || '当前会话')} · 共 ${activeBookMeta.length} 本世界书生效</small>
                    </div>
                  </div>
                  <button type="button" class="wb4-add-btn" data-wb-ov="add-book">${gpIcon('plus')}<span>添加启用</span></button>
                </div>

                <div class="wb4-metrics">
                  <div class="wb4-mcard">
                    <span class="wb4-mico g">${gpIcon('globe')}</span>
                    <div class="wb4-mtxt"><small>全局开启</small><b>${globalActives.length} 本</b></div>
                  </div>
                  <div class="wb4-mcard">
                    <span class="wb4-mico b">${gpIcon('link')}</span>
                    <div class="wb4-mtxt"><small>角色 / 人设</small><b title="${E(boundText)}">${E(boundText)}</b></div>
                  </div>
                  <div class="wb4-mcard">
                    <span class="wb4-mico p">${gpIcon('sparkle')}</span>
                    <div class="wb4-mtxt"><small>启用条目</small><b>${loadedActiveEntries} 条</b></div>
                  </div>
                </div>

                <div class="wb4-search">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/></svg>
                  <input id="isl-wb-ov-q" type="search" value="${E(islUI.wbOverviewQuery)}" placeholder="搜索已开启世界书中的条目，支持多书同时操作..." />
                </div>
              </div>

              <div class="wb2-groups">
                ${activeBookMeta.map((bm) => {
                  const bData = wbBooksCache.get(bm.name);
                  const rawEntries = bData?.entries ? Object.entries(bData.entries).filter(([, en]) => en) : [];
                  const onCnt = rawEntries.filter(([, en]) => !en.disable).length;
                  const filteredEntries = rawEntries
                    .filter(([, en]) => !q || [en.comment, en.key, en.keysecondary, en.content].join(' ').toLowerCase().includes(q))
                    .sort(([, a], [, b]) => (Number(Boolean(a.disable)) - Number(Boolean(b.disable))) || (Number(b.order ?? 100) - Number(a.order ?? 100)));
                  const isOpen = q ? filteredEntries.length > 0 : expSet.has(bm.name);
                  const isCharPrimary = prof.world === bm.name;
                  return `
                    <div class="wb2-grp ${isOpen ? 'open' : ''}">
                      <div class="wb2-ghd">
                        <button type="button" class="wb2-gtog" data-wb-ov="fold" data-bname="${E(bm.name)}">
                          <svg class="wb2-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6"/></svg>
                          <span class="wb2-gname">${E(bm.name)}</span>
                          <span class="wb2-gcnt">${bData ? `${onCnt}/${rawEntries.length}` : '…'}</span>
                        </button>
                        <div class="wb2-gacts">
                          <span class="wbl-pill ${bm.pillCls}"><i></i>${E(bm.roleText)}</span>
                          <button type="button" class="wb-mini-ico" data-wb-ov="jump" data-bname="${E(bm.name)}" title="进入条目页查看全部">${gpIcon('edit')}</button>
                          <button type="button" class="wb-mini-ico" ${isCharPrimary ? `data-tog-cbook="${E(bm.name)}"` : `data-tog-gbook="${E(bm.name)}"`} title="停用此世界书">${symbol('close')}</button>
                        </div>
                      </div>
                      ${isOpen ? `
                        <div class="wb2-entries">
                          ${!bData ? `<div class="wb-st-empty" style="padding:6px 4px">正在读取条目...</div>` : (
                            filteredEntries.length ? filteredEntries.map(([uid, en]) => {
                              const on = !en.disable;
                              const mCls = en.constant ? 'const' : en.vectorized ? 'vec' : 'kw';
                              const mLbl = en.constant ? '常驻' : en.vectorized ? '向量' : '关键字';
                              const pos = Number(en.position ?? 0), role = pos === 4 ? Number(en.role ?? 0) : 0;
                              const posLabel = LORE_POSITIONS.find((a) => a.val === pos + '|' + role)?.short || ('位' + pos);
                              const keysPreview = !en.constant && Array.isArray(en.key) && en.key.length ? ` · ${en.key.slice(0, 2).join(', ')}` : '';
                              return `
                                <div class="wb2-erow ${on ? '' : 'off'}">
                                  <button type="button" class="wb2-echk ${on ? 'on' : ''}" data-wb-ov="tog-entry" data-bname="${E(bm.name)}" data-uid="${E(uid)}" title="${on ? '点击停用条目' : '点击启用条目'}">${on ? gpIcon('check') : ''}</button>
                                  <span class="wb2-ebadge ${mCls}">${mCls === 'const' ? '常' : mCls === 'vec' ? '向' : '键'}</span>
                                  <button type="button" class="wb2-emain" data-wb-ov="edit-entry" data-bname="${E(bm.name)}" data-uid="${E(uid)}">
                                    <span class="wb2-ettl">${E(en.comment || en.key?.[0] || '未命名条目')}</span>
                                    <span class="wb2-esub">${mLbl} · ${E(posLabel)} · 顺序 ${Number(en.order ?? 100)}${E(keysPreview)}</span>
                                  </button>
                                  <button type="button" class="wb-mini-ico" data-wb-ov="edit-entry" data-bname="${E(bm.name)}" data-uid="${E(uid)}" title="编辑条目">›</button>
                                </div>
                              `;
                            }).join('') : `<div class="wb-st-empty" style="padding:6px 4px">${q ? '无匹配条目' : '此世界书暂无条目'}</div>`
                          )}
                        </div>
                      ` : ''}
                    </div>
                  `;
                }).join('') || `<div class="gp-empty" style="padding:26px 14px">当前未开启任何世界书，点击右上角「＋ 添加启用」或前往书库勾选即可</div>`}

                ${vault.length ? `
                  <div class="wb2-grp ${expSet.has('__vault__') || q ? 'open' : ''}">
                    <div class="wb2-ghd">
                      <button type="button" class="wb2-gtog" data-wb-ov="fold" data-bname="__vault__">
                        <svg class="wb2-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6"/></svg>
                        <span class="wb2-gname">独立条目收藏库</span>
                        <span class="wb2-gcnt">${activeVault.length}/${vault.length}</span>
                      </button>
                      <div class="wb2-gacts">
                        <span class="wbl-pill amber"><i></i>收藏直开</span>
                      </div>
                    </div>
                    ${expSet.has('__vault__') || q ? `
                      <div class="wb2-entries">
                        ${vault.filter((it) => !q || `${it.comment} ${(it.key || []).join(' ')} ${it.content}`.toLowerCase().includes(q)).map((it) => {
                          const mCls = it.constant ? 'const' : it.vectorized ? 'vec' : 'kw';
                          const mLbl = it.constant ? '常驻' : it.vectorized ? '向量' : '关键字';
                          return `
                            <div class="wb2-erow ${it.enabled ? '' : 'off'}">
                              <button type="button" class="wb2-echk ${it.enabled ? 'on' : ''}" data-wb-ov="vault-tog" data-vid="${E(it.id)}">${it.enabled ? gpIcon('check') : ''}</button>
                              <span class="wb2-ebadge ${mCls}">${mCls === 'const' ? '常' : mCls === 'vec' ? '向' : '键'}</span>
                              <button type="button" class="wb2-emain" data-wb-ov="vault-edit" data-vid="${E(it.id)}">
                                <span class="wb2-ettl">${E(it.comment || it.key?.[0] || '未命名收藏')}</span>
                                <span class="wb2-esub">${mLbl}${it.sourceBook ? ' · 来源 ' + E(it.sourceBook) : ''} · ${String(it.content || '').length} 字</span>
                              </button>
                              <button type="button" class="wb-mini-ico" data-wb-ov="vault-edit" data-vid="${E(it.id)}">›</button>
                            </div>
                          `;
                        }).join('')}
                      </div>
                    ` : ''}
                  </div>
                ` : ''}
              </div>
            </div>
          </div>
        </div>`;

        const box = stage.firstElementChild;
        const qInp = box.querySelector('#isl-wb-ov-q');
        if (qInp) {
          qInp.oninput = () => {
            const pos = qInp.selectionStart ?? qInp.value.length;
            islUI.wbOverviewQuery = qInp.value;
            refreshPanel();
            const nextInp = $('#isl-wb-ov-q');
            if (nextInp) { nextInp.focus({ preventScroll: true }); try { nextInp.setSelectionRange(pos, pos); } catch (_) {} }
          };
        }
        box.onclick = async (e) => {
          const ovBtn = e.target.closest('[data-wb-ov]');
          if (!ovBtn) return;
          const op = ovBtn.dataset.wbOv;
          const bName = ovBtn.dataset.bname;
          if (op === 'fold' && bName) {
            if (expSet.has(bName)) expSet.delete(bName);
            else expSet.add(bName);
            islUI.wbExpandedBooks = Array.from(expSet);
            if (bName !== '__vault__' && !wbBooksCache.has(bName)) {
              loadWbBookCached(bName).then(() => openMenu === 'world' && schedulePanel());
            }
            refreshPanel();
          } else if (op === 'add-book') {
            const inactive = allBooks.filter((b) => !seenAct.has(b));
            if (!inactive.length) return pushIslandToast('mint', '全部世界书均已处于开启状态', 1600);
            const renderPickList = (kw = '') => {
              const lq = kw.trim().toLowerCase();
              const hits = lq ? inactive.filter((b) => b.toLowerCase().includes(lq)) : inactive;
              return hits.map((b) => `<button type="button" data-ov-enable-wb="${E(b)}"><span class="wb-pop-l">${gpIcon('book')}<span>${E(b)}</span></span><span class="wb-mac-tag">启用</span></button>`).join('') || '<div class="gp-empty">无匹配世界书</div>';
            };
            showFlyout(ovBtn, `<input type="search" class="wb-book-pop-q" placeholder="搜索并启用世界书..."><div data-ov-add-list>${renderPickList()}</div>`, true);
            const pop = $('.island-pop');
            if (pop) {
              pop.classList.add('wb-book-pop');
              const sInp = pop.querySelector('.wb-book-pop-q');
              const lBox = pop.querySelector('[data-ov-add-list]');
              sInp?.addEventListener('input', () => { if (lBox) lBox.innerHTML = renderPickList(sInp.value); });
              pop.addEventListener('click', async (ev) => {
                const pick = ev.target.closest('[data-ov-enable-wb]');
                if (!pick) return;
                const targetBook = pick.dataset.ovEnableWb;
                closeFlyout();
                if (prof.mutedWorld === targetBook) await saveCharacterEdits({ world: targetBook, mutedWorld: '' });
                else setGlobalWorldBookEnabled(targetBook, true);
                if (!islUI.wbExpandedBooks.includes(targetBook)) islUI.wbExpandedBooks.push(targetBook);
                loadWbBookCached(targetBook).then(() => openMenu === 'world' && schedulePanel());
                pushIslandToast('mint', `已启用《${targetBook}》`, 1500);
                refreshPanel();
              });
            }
          } else if (op === 'jump' && bName) {
            islUI.activeBookName = bName;
            islUI.sub.world = 2;
            islUI.editingLoreUid = '';
            islUI.worldSortBook = '';
            islUI.worldSortOrder = [];
            ensureWorldBookLoaded(bName).then(() => openMenu === 'world' && schedulePanel());
            refreshPanel();
          } else if (op === 'tog-entry' && bName) {
            const uid = ovBtn.dataset.uid;
            const bData = wbBooksCache.get(bName);
            if (!bData?.entries?.[uid]) return;
            const draft = structuredClone(bData);
            const en = draft.entries[uid];
            en.disable = !en.disable;
            cachedWorldInfoMod?.setWIOriginalDataValue?.(draft, en.uid, 'enabled', !en.disable);
            await saveWbBookCached(bName, draft);
            refreshPanel();
          } else if (op === 'edit-entry' && bName) {
            const uid = ovBtn.dataset.uid;
            islUI.activeBookName = bName;
            islUI.wbEditReturnSub = 0;
            islUI.editingLoreUid = uid;
            await ensureWorldBookLoaded(bName);
            refreshPanel();
          } else if (op === 'vault-tog') {
            const list = getLoreVault(x).slice();
            const it = list.find((v) => v.id === ovBtn.dataset.vid);
            if (it) { it.enabled = !it.enabled; saveLoreVault(x, list); refreshPanel(); }
          } else if (op === 'vault-edit') {
            islUI.editingVaultId = ovBtn.dataset.vid;
            refreshPanel();
          }
        };
        return;
      }

      // =======================================================================
      // SUB 1: 书库 (Top Collapsible Folders & Vault + 图1 Table + P3 Expand Card)
      // =======================================================================
      if (sub === 1) {
        const multi = Boolean(islUI.wbLibMulti);
        const selSet = new Set(islUI.wbLibSelected);
        const activeVaultCount = vault.filter((v) => v.enabled).length;

        // Build map of Worldbook Name -> Bound Characters [{ name, thumb }] for 图1 right-side avatars
        const boundCharsByBook = new Map();
        const charsArr = Array.isArray(x.c?.characters) ? x.c.characters : [];
        for (const ch of charsArr) {
          if (!ch) continue;
          const wb = String(ch.data?.extensions?.world || ch.world || '').trim();
          if (!wb) continue;
          if (!boundCharsByBook.has(wb)) boundCharsByBook.set(wb, []);
          boundCharsByBook.get(wb).push({
            name: ch.name || '角色',
            thumb: ch.avatar ? resolveCharThumbUrl(x.c, ch.avatar) : '',
          });
        }
        if (prof.valid && prof.mutedWorld && !(boundCharsByBook.get(prof.mutedWorld) || []).some((cIt) => cIt.name === prof.name)) {
          if (!boundCharsByBook.has(prof.mutedWorld)) boundCharsByBook.set(prof.mutedWorld, []);
          boundCharsByBook.get(prof.mutedWorld).unshift({
            name: prof.name,
            thumb: prof.avatar ? resolveCharThumbUrl(x.c, prof.avatar) : '',
          });
        }

        // Validate current library filter
        let libFlt = islUI.wbLibFilter || 'all';
        if (libFlt.startsWith('folder:') && !folders.some((f) => 'folder:' + f.id === libFlt)) {
          libFlt = islUI.wbLibFilter = 'all';
        }

        const isBookActive = (b) => globalActives.includes(b) || prof.world === b || personaWb === b;
        let visibleBooks = allBooks.slice();
        if (libFlt === 'active') {
          visibleBooks = visibleBooks.filter(isBookActive);
        } else if (libFlt.startsWith('folder:')) {
          const fObj = folders.find((f) => 'folder:' + f.id === libFlt);
          const fSet = new Set(fObj?.books || []);
          visibleBooks = visibleBooks.filter((b) => fSet.has(b));
        }
        visibleBooks.sort((a, b) => {
          const actDiff = Number(isBookActive(b)) - Number(isBookActive(a));
          if (actDiff !== 0) return actDiff;
          return a.localeCompare(b, 'zh-Hans-CN', { numeric: true, sensitivity: 'base' });
        });

        // Preload expanded book entry count in background if needed
        if (islUI.wbExpandedLibBook && allBooks.includes(islUI.wbExpandedLibBook) && !wbBooksCache.has(islUI.wbExpandedLibBook)) {
          loadWbBookCached(islUI.wbExpandedLibBook).then((dObj) => {
            if (dObj && openMenu === 'world' && islUI.sub.world === 1) schedulePanel();
          });
        }

        const charThumb = prof.valid && prof.avatar ? resolveCharThumbUrl(x.c, prof.avatar) : '';

        stage.innerHTML = `<div class="wb-shell">
          ${wbNavBar(1)}
          <div class="wb-sheet">
            <div class="wbl-scroll">
              <div class="wbl-folds">
                <div class="wbl-fold">
                  <div class="wbl-fold-hd">
                    <button type="button" class="wbl-fold-trig" data-wbl-fold="folders">
                      <svg class="wb2-chev" style="${islUI.wbFoldFolders ? 'transform:rotate(90deg)' : ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6"/></svg>
                      ${gpIcon('folder')}
                      <span>世界书文件夹</span>
                      <small>· ${folders.length} 个</small>
                    </button>
                    <button type="button" class="wb-mac-btn" data-wb-folder="new" style="height:23px;min-height:23px;padding:0 8px;font-size:10.6px">${gpIcon('plus')}新建</button>
                  </div>
                  ${islUI.wbFoldFolders ? `
                    <div class="wbl-fold-body">
                      ${folders.length ? folders.map((f) => `
                        <div class="wb-folder-item" data-fid="${E(f.id)}">
                          <div class="wb-folder-top">
                            <span class="wb-folder-name">${gpIcon('folder')}<span>${E(f.name)}</span><small style="color:var(--isl-muted);font-weight:450">(${(f.books || []).length})</small></span>
                            <div class="wb-folder-acts">
                              <button type="button" class="wb-mini-ico" data-wb-folder="addbook" data-fid="${E(f.id)}" title="添加世界书">${gpIcon('plus')}</button>
                              <button type="button" class="wb-mini-ico" data-wb-folder="rename" data-fid="${E(f.id)}" title="重命名">${gpIcon('edit')}</button>
                              <button type="button" class="wb-mini-ico danger" data-wb-folder="del" data-fid="${E(f.id)}" title="删除文件夹">${gpIcon('bin')}</button>
                            </div>
                          </div>
                          <div class="wb-st-chips" style="justify-content:flex-start">
                            ${(f.books || []).length ? f.books.map((b) => `
                              <span class="wb-st-chip" style="padding-right:4px">
                                <button type="button" style="display:inline-flex;align-items:center;gap:4px;font:inherit;color:inherit;background:none;border:none;padding:0;min-height:0" data-wbl-open-detail="${E(b)}">${gpIcon('book')}<span>${E(b)}</span></button>
                                <button type="button" data-wb-folder="rmbook" data-fid="${E(f.id)}" data-bname="${E(b)}" title="移出" style="width:16px;height:16px;min-height:16px;border-radius:4px;color:var(--isl-muted);display:grid;place-items:center;margin-left:2px">×</button>
                              </span>
                            `).join('') : '<span class="wb-st-empty">暂无世界书，点右上 + 添加或在下方世界书展开栏归类</span>'}
                          </div>
                        </div>
                      `).join('') : '<div class="wb-st-empty">暂未创建文件夹，可按世界观、规则或角色分类管理</div>'}
                    </div>
                  ` : ''}
                </div>

                <div class="wbl-fold">
                  <div class="wbl-fold-hd">
                    <button type="button" class="wbl-fold-trig" data-wbl-fold="vault">
                      <svg class="wb2-chev" style="${islUI.wbFoldVault ? 'transform:rotate(90deg)' : ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6"/></svg>
                      ${gpIcon('star')}
                      <span>条目收藏库</span>
                      <small>· 已开 ${activeVaultCount}/${vault.length}</small>
                    </button>
                    <div class="wb-folder-acts">
                      ${vault.length ? `<button type="button" class="wb-mac-btn" data-wb-vault="togall" style="height:23px;min-height:23px;padding:0 8px;font-size:10.5px">${activeVaultCount ? '全停' : '全开'}</button>` : ''}
                      <button type="button" class="wb-mac-btn" data-wb-vault="new" style="height:23px;min-height:23px;padding:0 8px;font-size:10.6px">${gpIcon('plus')}新建</button>
                    </div>
                  </div>
                  ${islUI.wbFoldVault ? `
                    <div class="wbl-fold-body">
                      <div class="wb-vault-list">
                        ${vault.length ? vault.slice().sort((a, b) => Number(Boolean(b.enabled)) - Number(Boolean(a.enabled))).map((it) => `
                          <div class="wb-vault-row ${it.enabled ? '' : 'off'}">
                            <button type="button" class="wb-mac-chk ${it.enabled ? 'on' : ''}" data-wb-vault="tog" data-vid="${E(it.id)}" title="独立开关">${it.enabled ? gpIcon('check') : ''}</button>
                            <div class="wb-vault-meta" data-wb-vault="edit" data-vid="${E(it.id)}" style="cursor:pointer">
                              <span class="wb-vault-ttl"><i class="wb-vault-dot ${it.constant ? 'blue' : 'green'}"></i>${E(it.comment || it.key?.[0] || '未命名条目')}</span>
                              <span class="wb-vault-sub">${it.constant ? '常驻' : it.vectorized ? '向量' : '关键字'}${it.sourceBook ? ' · ' + E(it.sourceBook) : ''} · ${String(it.content || '').length} 字</span>
                            </div>
                            <button type="button" class="wb-mini-ico" data-wb-vault="edit" data-vid="${E(it.id)}" title="编辑">${gpIcon('edit')}</button>
                            <button type="button" class="wb-mini-ico danger" data-wb-vault="del" data-vid="${E(it.id)}" title="移除">${gpIcon('bin')}</button>
                          </div>
                        `).join('') : '<div class="wb-st-empty">在任意条目编辑页点「存库」，即可在此独立开关单条设定</div>'}
                      </div>
                    </div>
                  ` : ''}
                </div>
              </div>

              <div class="wbl-toolbar">
                <div class="wbl-flt-strip" role="tablist">
                  <button type="button" class="wbl-flt ${libFlt === 'all' ? 'on' : ''}" data-wbl-flt="all">全部 (${allBooks.length})</button>
                  <button type="button" class="wbl-flt ${libFlt === 'active' ? 'on' : ''}" data-wbl-flt="active">已开启 (${allBooks.filter(isBookActive).length})</button>
                  ${folders.map((f) => `<button type="button" class="wbl-flt ${libFlt === 'folder:' + f.id ? 'on' : ''}" data-wbl-flt="folder:${E(f.id)}">${E(f.name)} (${(f.books || []).length})</button>`).join('')}
                </div>
                <div class="wb-folder-acts">
                  <button type="button" class="wb-mac-btn ico" data-act="create-wbook" title="新建世界书">${gpIcon('plus')}</button>
                  <button type="button" class="wb-mac-btn" data-act="import-wbook" style="height:26px;min-height:26px;padding:0 8px;font-size:11px">导入</button>
                  <button type="button" class="wb-mac-btn ico ${multi ? 'active' : ''}" data-wb-lib="multi-toggle" title="多选删除" style="width:26px!important;height:26px;min-height:26px">${gpIcon('bin')}</button>
                </div>
              </div>

              ${multi ? `<div class="wb-multi-bar" style="margin:0 11px 6px">
                <span>已选 <b>${selSet.size}</b> 本</span>
                <div class="wb-multi-acts">
                  <button type="button" class="wb-mac-btn" data-wb-lib="multi-all">全选</button>
                  <button type="button" class="wb-mac-btn danger" data-wb-lib="multi-del" ${selSet.size ? '' : 'disabled'}>删除所选</button>
                  <button type="button" class="wb-mac-btn" data-wb-lib="multi-cancel">取消</button>
                </div>
              </div>` : ''}

              <div class="wbl-colhead"><span>Aa 世界书名称</span><span>状态 · 绑定角色</span></div>

              <div>
                ${visibleBooks.map((b) => {
                  const gOn = globalActives.includes(b);
                  const isPrimaryActive = prof.world === b;
                  const isPrimaryMuted = !isPrimaryActive && prof.mutedWorld === b;
                  const isPersonaActive = personaWb === b;
                  const isEnabled = gOn || isPrimaryActive || isPersonaActive;
                  const isExp = !multi && islUI.wbExpandedLibBook === b;
                  const delSel = selSet.has(b);

                  const pillCls = isPrimaryActive ? 'blue' : isPersonaActive ? 'purple' : gOn ? 'green' : isPrimaryMuted ? 'amber' : 'gray';
                  const pillTxt = isPrimaryActive && gOn ? '角色 · 全局' : isPrimaryActive ? '角色主书' : isPrimaryMuted ? '角色·停用' : isPersonaActive ? '人设绑定' : gOn ? '全局开启' : '未启用';

                  const togAttr = (isPrimaryActive || isPrimaryMuted)
                    ? `data-tog-cbook="${E(b)}" title="${isPrimaryActive ? '停用角色主书（保留绑定）' : '启用角色主书'}"`
                    : `data-tog-gbook="${E(b)}" title="${gOn ? '关闭全局启用' : '开启全局启用'}"`;

                  const bChars = boundCharsByBook.get(b) || [];
                  const avsHtml = bChars.length ? `
                    <span class="wbl-avs" title="已绑定角色：${E(bChars.map((c) => c.name).join('、'))}">
                      ${bChars.slice(0, 3).map((cIt) => `<span class="wbl-av">${cIt.thumb ? `<img src="${E(cIt.thumb)}" alt="" onerror="this.remove()" />` : E(Array.from(cIt.name)[0] || '·')}</span>`).join('')}
                      ${bChars.length > 3 ? `<span class="wbl-av">+${bChars.length - 3}</span>` : ''}
                    </span>
                  ` : '';

                  const cachedData = wbBooksCache.get(b);
                  const entryCountTxt = cachedData?.entries ? `共 ${Object.keys(cachedData.entries).length} 条设定` : '点击下方打开详情管理全部设定条目';
                  const isBoundToCurChar = prof.valid && (prof.world === b || prof.mutedWorld === b);

                  return `
                    <div class="wbl-item ${isExp ? 'exp' : ''}">
                      <div class="wbl-row">
                        ${multi
                          ? `<button type="button" class="wbl-chk ${delSel ? 'del' : ''}" data-wb-lib="multi-pick" data-bname="${E(b)}">${delSel ? gpIcon('check') : ''}</button>`
                          : `<button type="button" class="wbl-chk ${isEnabled ? 'on' : ''}" ${togAttr}>${isEnabled ? gpIcon('check') : ''}</button>`}
                        <button type="button" class="wbl-main" ${multi ? `data-wb-lib="multi-pick" data-bname="${E(b)}"` : `data-wbl-exp="${E(b)}"`}>
                          <span class="wbl-name">${E(b)}</span>
                          <span class="wbl-right">
                            <span class="wbl-pill ${pillCls}"><i></i>${pillTxt}</span>
                            ${avsHtml}
                          </span>
                        </button>
                      </div>
                      ${isExp ? `
                        <div class="wb-p3-wrap">
                          <div class="wb-p3-card">
                            <div class="wb-p3-hd">
                              <div class="wb-p3-htxt">
                                <strong>${E(b)}</strong>
                                <small>${E(entryCountTxt)}</small>
                              </div>
                              <span class="wbl-pill ${pillCls}"><i></i>${pillTxt}</span>
                            </div>

                            <div class="wb-p3-props">
                              <div class="wb-p3-prop">
                                <span class="wb-p3-pico">${gpIcon('folder')}</span>
                                <div class="wb-p3-pbody">
                                  <span class="wb-p3-plbl">添加到文件夹</span>
                                  <div class="wb-p3-pval">
                                    ${folders.map((f) => {
                                      const inF = Array.isArray(f.books) && f.books.includes(b);
                                      return `<button type="button" class="wb-p3-chip ${inF ? 'on' : ''}" data-wb-p3="tog-folder" data-bname="${E(b)}" data-fid="${E(f.id)}">${inF ? '✓ ' : ''}${E(f.name)}</button>`;
                                    }).join('')}
                                    <button type="button" class="wb-p3-chip" data-wb-p3="new-folder" data-bname="${E(b)}">＋ 新文件夹</button>
                                  </div>
                                </div>
                              </div>

                              <div class="wb-p3-prop">
                                <span class="wb-p3-pico">${gpIcon('userCircle')}</span>
                                <div class="wb-p3-pbody">
                                  <span class="wb-p3-plbl">当前角色绑定</span>
                                  <div class="wb-p3-pval">
                                    ${prof.valid ? `
                                      <span class="wb-p3-char">
                                        <span class="wb-p3-char-av">${charThumb ? `<img src="${E(charThumb)}" alt="" onerror="this.remove()" />` : E(Array.from(prof.name)[0] || '·')}</span>
                                        <span>${E(prof.name)}</span>
                                      </span>
                                      <button type="button" class="wb-p3-chip ${isBoundToCurChar ? 'on' : ''}" data-wb-p3="bind-char" data-bname="${E(b)}">${isBoundToCurChar ? '已绑定 · 点击解绑' : '绑定到当前角色'}</button>
                                    ` : '<span class="wb-st-empty">未选择对话角色</span>'}
                                  </div>
                                </div>
                              </div>

                              <div class="wb-p3-prop">
                                <span class="wb-p3-pico">${gpIcon('sliders')}</span>
                                <div class="wb-p3-pbody">
                                  <span class="wb-p3-plbl">书本操作</span>
                                  <div class="wb-p3-links">
                                    <button type="button" class="wb-p3-link" data-wb-p3="rename" data-bname="${E(b)}">${gpIcon('edit')}<span>重命名</span></button>
                                    <button type="button" class="wb-p3-link" data-wb-p3="clone" data-bname="${E(b)}">${gpIcon('copy')}<span>复制克隆</span></button>
                                    <button type="button" class="wb-p3-link" data-wb-p3="export" data-bname="${E(b)}"><svg viewBox="0 0 24 24"><path d="M12 3v12m0 0-4-4m4 4 4-4M4 18h16"/></svg><span>导出 JSON</span></button>
                                    <button type="button" class="wb-p3-link danger" data-wb-p3="delete" data-bname="${E(b)}">${gpIcon('bin')}<span>删除</span></button>
                                  </div>
                                </div>
                              </div>
                            </div>

                            <button type="button" class="wb-p3-cta" data-wbl-open-detail="${E(b)}">
                              <span>打开详情</span>
                              <svg viewBox="0 0 24 24"><path d="M5 12h14m-5-5 5 5-5 5"/></svg>
                            </button>
                          </div>
                        </div>
                      ` : ''}
                    </div>
                  `;
                }).join('') || gpEmpty(libFlt === 'active' ? '当前没有已开启的世界书' : '当前分类下暂无世界书')}
              </div>
            </div>
          </div>
        </div>`;

        const box = stage.firstElementChild;
        box.onclick = async (e) => {
          const foldTrig = e.target.closest('[data-wbl-fold]');
          if (foldTrig) {
            if (foldTrig.dataset.wblFold === 'folders') islUI.wbFoldFolders = !islUI.wbFoldFolders;
            else islUI.wbFoldVault = !islUI.wbFoldVault;
            refreshPanel();
            return;
          }
          const fltTrig = e.target.closest('[data-wbl-flt]');
          if (fltTrig) {
            islUI.wbLibFilter = fltTrig.dataset.wblFlt;
            refreshPanel();
            return;
          }
          const expTrig = e.target.closest('[data-wbl-exp]');
          if (expTrig) {
            const bn = expTrig.dataset.wblExp;
            islUI.wbExpandedLibBook = islUI.wbExpandedLibBook === bn ? '' : bn;
            if (islUI.wbExpandedLibBook) {
              loadWbBookCached(bn).then(() => openMenu === 'world' && schedulePanel());
            }
            refreshPanel();
            return;
          }
          const detailTrig = e.target.closest('[data-wbl-open-detail]');
          if (detailTrig) {
            const bn = detailTrig.dataset.wblOpenDetail;
            islUI.activeBookName = bn;
            islUI.sub.world = 2;
            islUI.editingLoreUid = '';
            islUI.worldSortBook = '';
            islUI.worldSortOrder = [];
            ensureWorldBookLoaded(bn).then(() => openMenu === 'world' && schedulePanel());
            refreshPanel();
            return;
          }
          const p3Btn = e.target.closest('[data-wb-p3]');
          if (p3Btn) {
            const op = p3Btn.dataset.wbP3;
            const bn = p3Btn.dataset.bname;
            if (op === 'tog-folder') {
              const fid = p3Btn.dataset.fid;
              const list = getWbFolders(x).slice();
              const f = list.find((it) => it.id === fid);
              if (f) {
                f.books ||= [];
                if (f.books.includes(bn)) f.books = f.books.filter((b) => b !== bn);
                else f.books.push(bn);
                saveWbFolders(x, list);
                refreshPanel();
              }
            } else if (op === 'new-folder') {
              const nm = w.prompt('输入新文件夹名称（自动加入当前世界书）：');
              if (nm && nm.trim()) {
                const list = getWbFolders(x).slice();
                list.push({ id: 'wbf_' + Date.now().toString(36), name: nm.trim(), books: [bn] });
                saveWbFolders(x, list);
                refreshPanel();
              }
            } else if (op === 'bind-char' && prof.valid) {
              const isBound = prof.world === bn || prof.mutedWorld === bn;
              await saveCharacterEdits({ world: isBound ? '' : bn, mutedWorld: '' });
              pushIslandToast('mint', isBound ? `已解除绑定《${bn}》` : `已将《${bn}》绑定到 ${prof.name}`, 1600);
              refreshPanel();
            } else if (op === 'rename') {
              const nextNm = await renameWorldBookByName(bn);
              if (nextNm) {
                islUI.wbExpandedLibBook = nextNm;
                refreshPanel();
              }
            } else if (op === 'clone') {
              const clonedNm = await cloneWorldBookByName(bn);
              if (clonedNm) {
                islUI.wbExpandedLibBook = clonedNm;
                refreshPanel();
              }
            } else if (op === 'export') {
              const dObj = await loadWbBookCached(bn, true);
              if (dObj) {
                downloadJsonFile(`${bn}.json`, dObj);
                pushIslandToast('mint', `已导出《${bn}》`, 1500);
              } else showError('无法读取该世界书');
            } else if (op === 'delete') {
              if (w.confirm(`确定永久删除世界书「${bn}」吗？此操作不可恢复。`)) {
                islUI.wbExpandedLibBook = '';
                wbBooksCache.delete(bn);
                await deleteWorldBooks([bn]);
                refreshPanel();
              }
            }
            return;
          }
          const fBtn = e.target.closest('[data-wb-folder]');
          if (fBtn) {
            const op = fBtn.dataset.wbFolder, fid = fBtn.dataset.fid;
            const list = getWbFolders(x).slice();
            if (op === 'new') {
              const nm = w.prompt('输入新文件夹名称：');
              if (nm && nm.trim()) {
                list.push({ id: 'wbf_' + Date.now().toString(36), name: nm.trim(), books: [] });
                saveWbFolders(x, list);
                islUI.wbFoldFolders = true;
                refreshPanel();
              }
            } else if (op === 'rename') {
              const f = list.find((it) => it.id === fid);
              const nm = f && w.prompt('重命名文件夹：', f.name);
              if (f && nm && nm.trim()) { f.name = nm.trim(); saveWbFolders(x, list); refreshPanel(); }
            } else if (op === 'del') {
              if (w.confirm('删除此文件夹？（不会删除世界书本身）')) {
                saveWbFolders(x, list.filter((it) => it.id !== fid));
                refreshPanel();
              }
            } else if (op === 'rmbook') {
              const f = list.find((it) => it.id === fid);
              if (f) { f.books = (f.books || []).filter((b) => b !== fBtn.dataset.bname); saveWbFolders(x, list); refreshPanel(); }
            } else if (op === 'addbook') {
              const f = list.find((it) => it.id === fid);
              if (!f) return;
              const avail = allBooks.filter((b) => !(f.books || []).includes(b));
              if (!avail.length) return pushIslandToast('mint', '所有世界书均已在此文件夹内', 1500);
              showFlyout(fBtn, `<div class="wb-book-pop-sec">添加到「${E(f.name)}」</div>` + avail.map((b) => `<button type="button" data-add-to-folder="${E(b)}"><span class="wb-pop-l">${gpIcon('book')}<span>${E(b)}</span></span></button>`).join(''), true);
              const pop = $('.island-pop');
              if (pop) {
                pop.classList.add('wb-book-pop');
                pop.addEventListener('click', (ev) => {
                  const pick = ev.target.closest('[data-add-to-folder]');
                  if (!pick) return;
                  f.books = [...(f.books || []), pick.dataset.addToFolder];
                  saveWbFolders(x, list);
                  closeFlyout();
                  refreshPanel();
                });
              }
            }
            return;
          }
          const vBtn = e.target.closest('[data-wb-vault]');
          if (vBtn) {
            const op = vBtn.dataset.wbVault, vid = vBtn.dataset.vid;
            const list = getLoreVault(x).slice();
            if (op === 'new') {
              const item = { id: 'lv_' + Date.now().toString(36), sourceBook: '', uid: 0, comment: '新建收藏条目', key: [], keysecondary: [], content: '', constant: true, vectorized: false, position: 0, role: 0, depth: 4, order: 100, enabled: true };
              list.unshift(item);
              saveLoreVault(x, list);
              islUI.editingVaultId = item.id;
              refreshPanel();
            } else if (op === 'togall') {
              const turnOn = !list.some((v) => v.enabled);
              for (const it of list) it.enabled = turnOn;
              saveLoreVault(x, list);
              refreshPanel();
            } else if (op === 'tog') {
              const it = list.find((v) => v.id === vid);
              if (it) { it.enabled = !it.enabled; saveLoreVault(x, list); refreshPanel(); }
            } else if (op === 'edit') {
              islUI.editingVaultId = vid;
              refreshPanel();
            } else if (op === 'del') {
              if (w.confirm('从条目收藏库移除此条目？')) {
                saveLoreVault(x, list.filter((v) => v.id !== vid));
                refreshPanel();
              }
            }
            return;
          }
          const libBtn = e.target.closest('[data-wb-lib]');
          if (libBtn) {
            const op = libBtn.dataset.wbLib;
            if (op === 'multi-toggle') { islUI.wbLibMulti = !islUI.wbLibMulti; islUI.wbLibSelected = []; refreshPanel(); }
            else if (op === 'multi-cancel') { islUI.wbLibMulti = false; islUI.wbLibSelected = []; refreshPanel(); }
            else if (op === 'multi-all') { islUI.wbLibSelected = selSet.size === visibleBooks.length ? [] : visibleBooks.slice(); refreshPanel(); }
            else if (op === 'multi-pick') {
              const bn = libBtn.dataset.bname;
              if (selSet.has(bn)) selSet.delete(bn); else selSet.add(bn);
              islUI.wbLibSelected = Array.from(selSet);
              refreshPanel();
            } else if (op === 'multi-del' && selSet.size) {
              const names = Array.from(selSet);
              if (!w.confirm(`确定永久删除选中的 ${names.length} 本世界书？`)) return;
              islUI.wbLibMulti = false;
              islUI.wbLibSelected = [];
              for (const nm of names) wbBooksCache.delete(nm);
              await deleteWorldBooks(names);
              refreshPanel();
            }
          }
        };
        return;
      }

      // =======================================================================
      // SUB 2: 条目 (Category Filter Tabs + 常驻 / 关键字 / 向量)
      // =======================================================================
      renderWorldEntries(stage, x, curBook, sections, globalActives);
    }

    // Use the current preset manager, never the global/character array for the preset tab.
    let presetRegexDraft=null, savingPresetRegex=false;
    function readPresetRegex(x) {
      const api=native('main_api')?.value || x.c.mainApi || 'openai';
      const pm=x.c.getPresetManager?.(api) || x.c.getPresetManager?.();
      const name=pm?.getSelectedPresetName?.() || (api==='openai'?activePresetLabel():'');
      let scripts;
      try {
        scripts=pm?.readPresetExtensionField?.({name,path:'regex_scripts'})
          ?? pm?.getPresetList?.()?.settings?.extensions?.regex_scripts
          ?? (api==='openai'?x.c.chatCompletionSettings?.extensions?.regex_scripts:null)
          ?? pm?.getCompletionPresetByName?.(name)?.extensions?.regex_scripts;
      } catch (_) { scripts=[]; }
      return {pm,name,key:JSON.stringify([api,name]),list:Array.isArray(scripts)?scripts:[],
        writable:!!name && typeof pm?.writePresetExtensionField==='function'};
    }

    async function handlePresetRegex(button) {
      if(savingPresetRegex) return;
      const state=readPresetRegex(current());
      if(state.key!==button.closest('#isl-stage')?.querySelector('[data-regex-key]')?.dataset.regexKey){
        presetRegexDraft=null;islUI.editingRegexId='';refreshPanel();
        return showError('预设已切换，请重新选择脚本');
      }
      const attrs=button.dataset;
      const id=attrs.rxEdit ?? attrs.rxTog ?? attrs.rxDel ?? attrs.rxSave ?? attrs.rxMd;
      const rows=state.list.slice();
      const i=rows.findIndex((r,n)=>String(r?.id||n)===id);
      if(attrs.rxEdit!==undefined){
        presetRegexDraft=null;
        islUI.editingRegexId=islUI.editingRegexId===id?'':id;
        return refreshPanel();
      }
      if(!state.writable) return showError('当前预设只支持查看');
      if(attrs.act==='add-regex'){
        const draft={id:'rx_'+Date.now().toString(36),scriptName:'新正则规则',findRegex:'',replaceString:'',disabled:false,markdownOnly:true,placement:[2],trimStrings:[]};
        presetRegexDraft={key:state.key,draft};
        islUI.editingRegexId=draft.id;
        return refreshPanel();
      }
      if(attrs.rxMd!==undefined) {
        const on=button.getAttribute('aria-pressed')!=='true';
        button.setAttribute('aria-pressed',String(on));
        const sp=button.querySelector('span');
        if(sp) sp.textContent=on?'仅格式显示':'持久改写消息';
        else button.textContent=on?'仅格式显示':'持久改写消息';
        return;
      }
      const draft=presetRegexDraft?.key===state.key && presetRegexDraft.draft.id===id?presetRegexDraft.draft:null;
      if(i<0 && !draft) return refreshPanel();
      if(attrs.rxTog!==undefined){
        if(draft){
          draft.disabled=!draft.disabled;
          button.classList.toggle('on',!draft.disabled);
          button.classList.toggle('primary',!draft.disabled);
          if(button.classList.contains('rx4-nav-pill')) button.textContent=!draft.disabled?'已启用':'已停用';
          return;
        }
        rows[i]={...rows[i],disabled:!rows[i].disabled};
      } else if(attrs.rxDel!==undefined){
        if(draft) {presetRegexDraft=null;islUI.editingRegexId='';return refreshPanel();}
        if(!w.confirm('删除这条预设正则？')) return;
        rows.splice(i,1);
      } else if(attrs.rxSave!==undefined){
        const box=button.closest('.entry-editor');
        const patch={...(draft||rows[i]),scriptName:box.querySelector('[data-rx-name]').value.trim()||'正则脚本',
          findRegex:box.querySelector('[data-rx-find]').value,replaceString:box.querySelector('[data-rx-rep]').value,
          markdownOnly:box.querySelector('[data-rx-md]').getAttribute('aria-pressed')==='true'};
        if(draft) rows.unshift(patch);else rows[i]=patch;
      } else return;
      savingPresetRegex=true;
      try{
        await state.pm.writePresetExtensionField({name:state.name,path:'regex_scripts',value:rows});
        if(openMenu==='regex' && islUI.regexScope==='preset' && readPresetRegex(current()).key===state.key){
          if(attrs.rxTog===undefined){presetRegexDraft=null;islUI.editingRegexId='';}
          refreshPanel();
        }
      } catch(err){showError(err.message||'预设正则保存失败');}
      finally {savingPresetRegex=false;}
    }


    /* --- MODULE 6: 正则 · 快回 (图4 Non-iOS Ticket Header + Structured Detail Sheet, No Outer Tab Nesting) --- */
    function renderRegexQrPage(stage, x, sub) {
      const rxTopHtml = `
        <div class="rx4-top">
          <div class="rx4-tabs">
            <button type="button" class="rx4-tab ${sub === 0 ? 'active' : ''}" data-isl-sub="0">正则</button>
            <button type="button" class="rx4-tab ${sub === 1 ? 'active' : ''}" data-isl-sub="1">快捷回复</button>
          </div>
          <button type="button" class="p-bar-ico" data-act="close-island" title="收起">${symbol('close')}</button>
        </div>
      `;
      if (sub === 1) {
        const qrApi = w.quickReplyApi;
        const sets = typeof qrApi?.listSets === 'function' ? qrApi.listSets() : [];
        const globalLinks = Array.isArray(qrApi?.settings?.config?.setList) ? qrApi.settings.config.setList : [];
        const charLinks = Array.isArray(qrApi?.settings?.charConfig?.setList) ? qrApi.settings.charConfig.setList : [];
        const activeSets = [...charLinks, ...globalLinks].map((l) => l?.set).filter((s) => s && !s.isDeleted);
        const qrOn = qrApi?.settings?.isEnabled !== false;

        stage.innerHTML = `
          <div class="rx4-shell">
            ${rxTopHtml}
            <div class="rx4-card">
              <div class="rx4-ticket-hd">
                <div class="rx4-hd-col">
                  <span class="rx4-sq-ico"><svg viewBox="0 0 24 24"><path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/></svg></span>
                  <div class="rx4-hd-meta">
                    <b>快速回复 (QR)</b>
                    <small>${activeSets.length ? `已挂载 ${activeSets.length} 组` : `共 ${sets.length} 组可用`}</small>
                  </div>
                </div>
                <span class="rx4-hd-div"></span>
                <div class="rx4-hd-col r">
                  <div class="rx4-hd-meta"><b>底栏显示</b><small>${qrOn ? '正在生效' : '已隐藏'}</small></div>
                  <button type="button" class="rx4-nav-pill ${qrOn ? 'primary' : ''}" data-act="tog-qr-enabled">${qrOn ? '已启用' : '启用'}</button>
                </div>
              </div>
              ${activeSets.length ? `
                <div class="rx4-list" style="max-height:256px;gap:8px">
                  ${activeSets.map((set) => {
                    const vis = (Array.isArray(set.qrList) ? set.qrList : []).filter((q) => !q?.isHidden);
                    return `
                      <div style="padding:8px 9px;border-radius:12px;background:var(--isl-well);display:flex;flex-direction:column;gap:7px">
                        <div class="rx4-title-line" style="justify-content:space-between">
                          <span class="rx4-name">${escHtml(set.name)}</span>
                          <span class="rx4-tag blue">${vis.length} 项</span>
                        </div>
                        <div style="display:flex;gap:6px;flex-wrap:wrap">
                          ${vis.map((q) => `
                            <button type="button" class="rx4-nav-pill" data-fire-qr="${escHtml(set.name)}|${escHtml(String(q.id ?? q.label))}">
                              <svg viewBox="0 0 24 24"><path d="M5 12h14m-5-5 5 5-5 5"/></svg>
                              <span>${escHtml(q.label || q.title || '执行')}</span>
                            </button>
                          `).join('') || '<span style="font-size:11.5px;color:var(--isl-muted)">此集合无可见动作</span>'}
                        </div>
                      </div>
                    `;
                  }).join('')}
                </div>
              ` : `
                <div style="padding:18px 12px;text-align:center;color:var(--isl-muted);font-size:12px">
                  ${sets.length ? `当前未挂载集合（酒馆共 ${sets.length} 个 QR 集合）` : '当前未配置快速回复 (QR) 集合'}
                </div>
              `}
            </div>
          </div>
        `;
        return;
      }

      const globalList = Array.isArray(x.c?.extensionSettings?.regex) ? x.c.extensionSettings.regex : [];
      const scopedList = Array.isArray(x.subject?.data?.extensions?.regex_scripts) ? x.subject.data.extensions.regex_scripts : [];
      const preset = readPresetRegex(x), isPreset = islUI.regexScope === 'preset', isScoped = islUI.regexScope === 'scoped';
      const draft = presetRegexDraft?.key === preset.key ? presetRegexDraft.draft : null;
      const list = isPreset ? (draft ? [draft, ...preset.list] : preset.list) : isScoped ? scopedList : globalList;
      const enabledCount = list.filter((r) => !r?.disabled).length;
      const scopeName = isPreset ? '预设正则' : isScoped ? '角色正则' : '全局正则';
      const targetName = isPreset ? (preset.name || '未选预设') : isScoped ? (x.name || '未选角色') : '所有会话生效';

      // Check if an item is currently open in 图4 Detail Sheet mode
      const edIdx = islUI.editingRegexId
        ? list.findIndex((rx, idx) => String(rx?.id || (isPreset && draft ? idx - 1 : idx)) === islUI.editingRegexId)
        : -1;
      const edItem = edIdx >= 0 ? list[edIdx] : null;

      if (edItem) {
        const id = islUI.editingRegexId;
        const on = !edItem?.disabled;
        const mdOn = !!edItem?.markdownOnly;
        stage.innerHTML = `
          <div class="rx4-shell" data-regex-key="${escHtml(preset.key)}">
            ${rxTopHtml}
            <div class="rx4-card rx4-detail entry-editor">
              <div class="rx4-route-bar">
                <button type="button" class="rx4-nav-pill" data-rx-edit="${escHtml(id)}">
                  <svg viewBox="0 0 24 24"><path d="M19 12H5m6-6-6 6 6 6"/></svg>
                  <span>列表</span>
                </button>
                <div class="rx4-route-mid"><span>FIND</span><i></i><span>REPLACE</span></div>
                <button type="button" class="rx4-nav-pill ${on ? 'primary' : ''}" data-rx-tog="${escHtml(id)}">${on ? '已启用' : '已停用'}</button>
              </div>

              <div class="rx4-field">
                <div class="rx4-field-hd">
                  <span class="rx4-field-lbl">脚本名称</span>
                  <button type="button" class="rx4-nav-pill" aria-pressed="${mdOn}" data-rx-md="${escHtml(id)}">
                    <svg viewBox="0 0 24 24"><path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7z"/></svg>
                    <span>${mdOn ? '仅格式显示' : '持久改写消息'}</span>
                  </button>
                </div>
                <input class="rx4-inp" type="text" value="${escHtml(edItem?.scriptName || '')}" placeholder="输入规则名称..." data-rx-name="${escHtml(id)}" />
              </div>

              <div class="rx4-field">
                <span class="rx4-field-lbl">查找正则 (Find Pattern)</span>
                <input class="rx4-inp code" type="text" value="${escHtml(edItem?.findRegex || '')}" placeholder="/查找正则表达式/g" data-rx-find="${escHtml(id)}" />
              </div>

              <div class="rx4-field">
                <span class="rx4-field-lbl">替换内容 (Replace With)</span>
                <textarea class="rx4-ta" placeholder="留空表示删除匹配文本，支持 $1 捕获组与 HTML..." data-rx-rep="${escHtml(id)}">${escHtml(edItem?.replaceString || '')}</textarea>
              </div>

              <div class="rx4-foot">
                <button type="button" class="rx4-nav-pill danger" data-rx-del="${escHtml(id)}">删除脚本</button>
                <button type="button" class="rx4-nav-pill primary" data-rx-save="${escHtml(id)}">保存更改</button>
              </div>
            </div>
          </div>
        `;
        return;
      }

      stage.innerHTML = `
        <div class="rx4-shell" data-regex-key="${escHtml(preset.key)}">
          ${rxTopHtml}
          <div class="rx4-card">
            <div class="rx4-ticket-hd">
              <div class="rx4-hd-col">
                <span class="rx4-sq-ico"><svg viewBox="0 0 24 24"><path d="m8 8-4 4 4 4m8-8 4 4-4 4m-2-10-4 12"/></svg></span>
                <div class="rx4-hd-meta">
                  <b>${escHtml(scopeName)}</b>
                  <small>启用 ${enabledCount} / 共 ${list.length} 条</small>
                </div>
              </div>
              <span class="rx4-hd-div"></span>
              <div class="rx4-hd-col r">
                <div class="rx4-hd-meta">
                  <b>作用对象</b>
                  <small>${escHtml(targetName)}</small>
                </div>
                <button type="button" class="rx4-nav-pill" data-act="add-regex" ${isPreset && !preset.writable ? 'disabled' : ''}>＋ 新建</button>
              </div>
            </div>

            <div class="rx4-scopes">
              <button type="button" class="rx4-scope-btn ${isPreset ? 'active' : ''}" data-rx-scope="preset"><i></i><span>预设 (${preset.list.length})</span></button>
              <button type="button" class="rx4-scope-btn ${!isScoped && !isPreset ? 'active' : ''}" data-rx-scope="global"><i></i><span>全局 (${globalList.length})</span></button>
              <button type="button" class="rx4-scope-btn ${isScoped ? 'active' : ''}" data-rx-scope="scoped"><i></i><span>角色 (${scopedList.length})</span></button>
            </div>

            ${list.length ? `
              <div class="rx4-list">
                ${list.map((rx, idx) => {
                  const id = String(rx?.id || (isPreset && draft ? idx - 1 : idx));
                  const on = !rx?.disabled;
                  const findTxt = String(rx?.findRegex || '').trim() || '/未设表达式/';
                  const repRaw = String(rx?.replaceString ?? '').replace(/\s+/g, ' ').trim();
                  const repTxt = repRaw ? repRaw.slice(0, 26) : '∅ 清除匹配';
                  return `
                    <div class="rx4-item ${on ? '' : 'off'}">
                      <button type="button" class="rx4-node ${on ? 'on' : ''}" data-rx-tog="${escHtml(id)}" title="${on ? '点击停用' : '点击启用'}"><i></i></button>
                      <button type="button" class="rx4-main" data-rx-edit="${escHtml(id)}">
                        <div class="rx4-title-line">
                          <span class="rx4-name">${escHtml(rx?.scriptName || '未命名正则')}</span>
                          <span class="rx4-tag ${rx?.markdownOnly ? 'amber' : 'blue'}">${rx?.markdownOnly ? '仅显示' : '持久改写'}</span>
                        </div>
                        <div class="rx4-flow">
                          <code>${escHtml(findTxt)}</code>
                          <span class="rx4-line"></span>
                          <code>${escHtml(repTxt)}</code>
                        </div>
                      </button>
                      <svg class="rx4-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6"/></svg>
                    </div>
                  `;
                }).join('')}
              </div>
            ` : `
              <div style="padding:20px 12px;text-align:center;color:var(--isl-muted);font-size:12px;background:var(--isl-well);border-radius:12px">
                当前分类暂无正则规则，点击右上角「＋ 新建」创建
              </div>
            `}
          </div>
        </div>
      `;
    }

    /* --- MODULE 7: 聊天记录 (图3风格：仅当前角色，圆角头像，前两条置顶+双勾已读，其余时间+圆角计数胶囊) --- */
    function parseChatTimestamp(raw) {
      if (raw == null || raw === '') return { ts: 0, hasTime: false };
      try {
        if (typeof raw === 'number' && Number.isFinite(raw) && raw > 0) {
          return { ts: raw < 1e11 ? raw * 1000 : raw, hasTime: true };
        }
        const s = String(raw).trim();
        if (!s) return { ts: 0, hasTime: false };
        if (/^\d{10,15}$/.test(s)) {
          const n = Number(s);
          return { ts: n < 1e11 ? n * 1000 : n, hasTime: true };
        }
        // SillyTavern @HHh MMm SSs or YYYY-MM-DD@HHhMMmSSs format
        const stMatch = s.match(/(\d{4})[-/年](\d{1,2})[-/月](\d{1,2})日?(?:[ T@_-]+(\d{1,2})\s*[h:时]\s*(\d{1,2})(?:\s*[m:分]\s*(\d{1,2}))?)?/i);
        if (stMatch && (s.includes('@') || s.includes('h') || s.includes('年'))) {
          const hasT = stMatch[4] !== undefined;
          const dt = new Date(
            Number(stMatch[1]),
            Number(stMatch[2]) - 1,
            Number(stMatch[3]),
            Number(stMatch[4] || 0),
            Number(stMatch[5] || 0),
            Number(stMatch[6] || 0),
          );
          if (!Number.isNaN(dt.getTime())) return { ts: dt.getTime(), hasTime: hasT };
        }
        // Chinese AM/PM e.g. 2027/1/2 下午2:36 or 上午11:34
        const cnAmPm = s.match(/(\d{4})[-/年](\d{1,2})[-/月](\d{1,2})日?\s*(上午|下午|凌晨|中午|晚上)?\s*(\d{1,2}):(\d{2})/);
        if (cnAmPm) {
          let hr = Number(cnAmPm[5]);
          const mer = cnAmPm[4] || '';
          if ((mer === '下午' || mer === '晚上') && hr < 12) hr += 12;
          if (mer === '凌晨' && hr === 12) hr = 0;
          const dt = new Date(Number(cnAmPm[1]), Number(cnAmPm[2]) - 1, Number(cnAmPm[3]), hr, Number(cnAmPm[6]));
          if (!Number.isNaN(dt.getTime())) return { ts: dt.getTime(), hasTime: true };
        }
        const hasTime = /\d{1,2}:\d{2}|\d{1,2}\s*(?:am|pm)\b|\d{1,2}h\s*\d{1,2}m|T\d{2}:\d{2}/i.test(s);
        // Normalize "11:34am" -> "11:34 am" so V8 Date.parse succeeds
        const norm = s.replace(/(\d)(am|pm)\b/gi, '$1 $2');
        let dt = new Date(norm);
        if (Number.isNaN(dt.getTime()) && stMatch) {
          dt = new Date(
            Number(stMatch[1]),
            Number(stMatch[2]) - 1,
            Number(stMatch[3]),
            Number(stMatch[4] || 0),
            Number(stMatch[5] || 0),
            Number(stMatch[6] || 0),
          );
        }
        if (!Number.isNaN(dt.getTime())) {
          return { ts: dt.getTime(), hasTime };
        }
      } catch (_) {}
      return { ts: 0, hasTime: false };
    }

    function formatRecTime(raw) {
      if (!raw) return '';
      try {
        const { ts, hasTime } = parseChatTimestamp(raw);
        if (ts > 0) {
          const dt = new Date(ts);
          const now = new Date();
          const pad = (n) => String(n).padStart(2, '0');
          if (dt.toDateString() === now.toDateString()) {
            return hasTime ? `${pad(dt.getHours())}:${pad(dt.getMinutes())}` : '今天';
          }
          const yest = new Date(now);
          yest.setDate(now.getDate() - 1);
          if (dt.toDateString() === yest.toDateString()) return '昨天';
          return `${dt.getMonth() + 1}/${dt.getDate()}`;
        }
        const tm = String(raw).trim().match(/(\d{1,2}:\d{2})/);
        if (tm) return tm[1];
      } catch (_) {}
      return '';
    }

    async function loadIslandChatSessions() {
      const x = current();
      if (!x.key || islUI.chatSessionsToken === x.token) return;
      islUI.chatSessionsToken = x.token;
      if (Array.isArray(w.__gridMockChats)) {
        islUI.chatSessions = w.__gridMockChats;
        schedulePanel();
        return;
      }
      if (typeof w.fetch !== 'function' || !x.subject?.avatar || x.group) return;
      try {
        const headers = x.c?.getRequestHeaders?.() || { 'Content-Type': 'application/json' };
        const res = await w.fetch('/api/characters/chats', {
          method: 'POST',
          headers,
          body: JSON.stringify({ avatar_url: x.subject.avatar }),
        });
        if (res.ok) {
          const raw = await res.json();
          const arr = Array.isArray(raw) ? raw : Object.values(raw || {});
          islUI.chatSessions = arr.map((it) => ({
            id: strip(it?.file_name || it?.file_id || ''),
            mes: String(it?.mes || '').replace(/<[^>]*>/g, '').replace(/^#+\s*/g, '').replace(/\s+/g, ' ').trim().slice(0, 56),
            items: it?.chat_items ?? '',
            time: formatRecTime(it?.last_mes || it?.file_name || ''),
            rawDate: String(it?.last_mes || it?.file_name || ''),
          })).filter((r) => r.id);
          schedulePanel();
        }
      } catch (_) {}
    }

    function renderRecordsOnlyPage(stage, x) {
      if (profilePanel.parentElement === stage) {
        profilePanel.hidden = true;
        profileHome.append(profilePanel);
      }
      loadIslandChatSessions();
      const curChatId = x.id;
      const q = islUI.chatQuery.trim().toLowerCase();
      const allRows = islUI.chatSessions;
      const rows = allRows.filter((r) => !q || `${r.id} ${r.mes}`.toLowerCase().includes(q));
      const charAv = (x.key && !x.group && x.subject?.avatar && x.subject.avatar !== 'none')
        ? resolveCharThumbUrl(x.c, x.subject.avatar)
        : '';
      const charIni = Array.from(x.name || '·')[0] || '·';
      const stats = computeChatStats(x);

      // Build browsable calendar activity dot matrix (supports browsing previous months!)
      const now = new Date();
      const moOff = Math.min(0, Number(islUI.recMonthOffset) || 0);
      const viewDate = new Date(now.getFullYear(), now.getMonth() + moOff, 1);
      const yr = viewDate.getFullYear(), mo = viewDate.getMonth();
      const isCurMo = yr === now.getFullYear() && mo === now.getMonth();
      const today = now.getDate();
      const daysInMonth = new Date(yr, mo + 1, 0).getDate();
      const moLabel = `${yr}.${String(mo + 1).padStart(2, '0')}`;
      const activeDays = new Set(isCurMo ? [today] : []);
      for (const r of allRows) {
        const m = String(r.rawDate || r.id).match(/(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
        if (m && Number(m[1]) === yr && Number(m[2]) === mo + 1) {
          activeDays.add(Number(m[3]));
        } else if (r.ts) {
          const dt = new Date(r.ts);
          if (!Number.isNaN(dt.getTime()) && dt.getFullYear() === yr && dt.getMonth() === mo) activeDays.add(dt.getDate());
        }
      }
      let calDotsHtml = '';
      for (let day = 1; day <= daysInMonth; day++) {
        const cls = (isCurMo && day === today) ? 'today' : activeDays.has(day) ? 'act' : (!isCurMo || day < today) ? 'past' : '';
        calDotsHtml += `<i class="${cls}" title="${yr}/${mo + 1}/${day}"></i>`;
      }

      const plusSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>`;
      const chatIco = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>`;
      const totalItems = allRows.reduce((acc, r) => acc + (Number(r.items) || 0), 0);

      stage.innerHTML = `
        <div class="rec-page">
          <div class="rec-top">
            <div class="rec-top-l">
              <span class="rec-top-ttl">记录</span>
              <span class="rec-top-chip">${escHtml(x.name || '当前对话')}</span>
            </div>
            <div class="rec-top-r">
              <button type="button" class="rec-new-orb" data-act="start-new-chat" title="开启新对话" aria-label="开启新对话">${plusSvg}</button>
              <button type="button" class="p-bar-ico" data-act="close-island" title="收起">${symbol('close')}</button>
            </div>
          </div>

          <div class="rec-scroll">
            <div class="rec-bento-grid">
              <div class="rec-wcard">
                <div class="rec-wcard-hd">
                  <span class="rec-mo-nav">
                    <button type="button" class="rec-mo-btn" data-rec-mo="-1" title="上个月">‹</button>
                    <span>${moLabel}</span>
                    <button type="button" class="rec-mo-btn" data-rec-mo="1" title="下个月" ${moOff >= 0 ? 'disabled' : ''}>›</button>
                  </span>
                  <small>${isCurMo ? `${today}/${daysInMonth}` : `${activeDays.size}天`}</small>
                </div>
                <div class="rec-cal-dots">${calDotsHtml}</div>
              </div>
              <div class="rec-wcard">
                <div class="rec-wcard-hd"><span>当前进度</span><small>${now.toTimeString().slice(0, 5)}</small></div>
                <div>
                  <div class="rec-big-num">${stats.floors || 0}<span style="font-size:12px;font-weight:520;margin-left:3px;color:var(--isl-sub)">楼</span></div>
                  <div class="rec-big-sub">${escHtml(stats.wordsText || '0 字')}${stats.tokenText ? ' · ' + escHtml(stats.tokenText) : ''}</div>
                </div>
              </div>
            </div>

            <div class="rec-bento-4">
              <div class="rec-mini-tile">${gpIcon('chat')}<b>${allRows.length}</b><small>会话</small></div>
              <div class="rec-mini-tile">${gpIcon('book')}<b>${totalItems || stats.floors || 0}</b><small>总消息</small></div>
              <div class="rec-mini-tile">${gpIcon('sparkle')}<b>${activeDays.size}天</b><small>${isCurMo ? '本月活跃' : '该月活跃'}</small></div>
              <div class="rec-mini-tile">${gpIcon('clock')}<b>${now.getMonth() + 1}/${today}</b><small>日期</small></div>
            </div>

            <div class="rec-sec-bar">
              <span class="rec-sec-ttl">会话记录 (${rows.length})</span>
              <input id="isl-chat-q" class="rec-sec-q" type="search" value="${escHtml(islUI.chatQuery)}" placeholder="搜索会话..." />
            </div>

            <div class="rec-tl-list">
              ${rows.map((r, idx) => {
                const isCur = r.id === curChatId;
                const isPin = !isCur && idx === 0;
                const isExp = islUI.expandedChatId === r.id;
                const timeMain = r.time || formatRecTime(r.id) || (isCur ? '刚刚' : '—');
                const timeSub = isCur ? '进行中' : (timeMain.includes(':') ? '今天' : '历史');
                const countStr = r.items ? `${r.items} 条` : '已存档';
                const cleanName = r.id.replace(/\s*[-–—]\s*\d{4}[-/]\d{1,2}[-/]\d{1,2}.*$/, '').trim() || x.name || r.id;
                const cleanPreview = String(r.mes || '').replace(/<[^>]*>/g, '').replace(/^#+\s*/g, '').replace(/\s+/g, ' ').trim();
                const pillHtml = isCur
                  ? `<span class="rec-tl-tag cur">当前对话</span>`
                  : isPin
                    ? `<span class="rec-tl-tag pin">最近活跃</span>`
                    : `<span class="rec-tl-tag"><i></i>已保存</span>`;
                const penSvg = `<svg viewBox="0 0 24 24"><path d="M16.5 3.8a2.1 2.1 0 0 1 3 3L8.2 18.1 4 19.5l1.4-4.2z"/><path d="M14 6.3 17.7 10"/></svg>`;
                const delSvg = `<svg viewBox="0 0 24 24"><path d="M4.5 7h15"/><path d="M9.5 7V4.8c0-.7.6-1.3 1.3-1.3h2.4c.7 0 1.3.6 1.3 1.3V7"/><path d="M6.8 7l.9 12.2c.1.9.8 1.6 1.7 1.6h5.2c.9 0 1.6-.7 1.7-1.6L17.2 7"/></svg>`;
                return `
                  <div class="rec-tl-row">
                    <div class="rec-tl-time"><span>${escHtml(timeMain)}</span><small>${escHtml(timeSub)}</small></div>
                    <div class="rec-tl-wrap">
                      <button type="button" class="rec-tl-card ${isExp ? 'exp' : ''}" data-rec-toggle="${escHtml(r.id)}">
                        <div class="rec-tl-top">
                          <span class="rec-tl-av">${charAv ? `<img src="${escHtml(charAv)}" alt="" onerror="this.remove()" />` : escHtml(charIni)}</span>
                          <div class="rec-tl-info">
                            <span class="rec-tl-name">${escHtml(cleanName)}</span>
                            <span class="rec-tl-sub">${escHtml(cleanPreview || '点击展开会话操作')}</span>
                          </div>
                        </div>
                        <div class="rec-tl-foot">
                          ${pillHtml}
                          <span class="rec-tl-meta">${chatIco}<span>${escHtml(countStr)}</span></span>
                        </div>
                      </button>
                      ${isExp ? `
                        <div class="rec-tl-acts">
                          <button type="button" class="rec-act-btn pri" data-open-chat="${escHtml(r.id)}">打开会话</button>
                          <button type="button" class="rec-act-btn" data-rec-exp-jsonl="${escHtml(r.id)}" title="导出 JSONL">JSONL</button>
                          <button type="button" class="rec-act-btn" data-rec-exp-txt="${escHtml(r.id)}" title="导出 TXT">TXT</button>
                          <button type="button" class="rec-act-btn ico" data-rec-rename="${escHtml(r.id)}" title="重命名" aria-label="重命名">${penSvg}</button>
                          <button type="button" class="rec-act-btn ico danger" data-rec-del="${escHtml(r.id)}" title="删除" aria-label="删除">${delSvg}</button>
                        </div>
                      ` : ''}
                    </div>
                  </div>
                `;
              }).join('') || `<div style="padding:20px;text-align:center;color:var(--isl-muted);font-size:12px">当前角色暂无历史会话</div>`}
              <button type="button" class="rec-tl-slot" data-act="start-new-chat">＋ 开启一段新对话</button>
            </div>
          </div>
        </div>
      `;
    }

    /* --- MODULE 8: 外观主题 --- */
    function renderStyleOnlyPage(stage) {
      const entering=appearancePanel.parentElement!==stage;
      if(entering){
        stage.replaceChildren(appearancePanel);
        appearancePanel.hidden=false;
        stage.scrollTop=0;
      }
      syncSheetUI();
      if(entering) {
        w.requestAnimationFrame(() => selectPane(activeTab, false));
      }
    }


    function refreshBar(animate = false) {
      if (dead || d.hidden) return;
      const x = current(), c = x.c;
      syncBoundPresetForActiveChat(x);
      syncLoreVaultPrompts(x);
      upgradeChatAvatarsHD();
      syncSendPlaceholder();
      const name = x.key ? `${x.name} · ${x.user}` : 'Winter Lover';
      put('who', name);
      setAvatarStyleAttr();
      let charSrc = '', userSrc = '';
      try {
        if (x.key && !x.group && x.subject?.avatar && x.subject.avatar !== 'none') {
          charSrc = resolveCharThumbUrl(c, x.subject.avatar);
        }
        const file = personaApi?.user_avatar || c.user_avatar || c.userAvatar || w.user_avatar;
        userSrc =
          (file && resolvePersonaThumbUrl(c, file)) ||
          d.querySelector('#chat .mes[is_user="true"] .avatar img')?.src ||
          d.querySelector('#user_avatar_block .selected img')?.src ||
          '';
      } catch (_) {}
      avatar('char', x.name, charSrc);
      avatar('user', x.user, userSrc);
      if (userSrc) root.style.setProperty('--grid-user-av', `url("${userSrc.replace(/"/g, '%22')}")`);
      else root.style.removeProperty('--grid-user-av');
      clockTick(false);
      renderIslandState(animate);
      scheduleWelcomeHome();
      if (openMenu) schedulePanel();
      if (lastKey !== x.token) {
        lastKey = x.token;
        islUI.chatSessionsToken = '';
        if (libOpen && !lib.hasAttribute('leaving') && $('#appearance').hidden) {
          $('#find').value = '';
          loadBook();
        }
      }
    }

    function clockTick(shouldRender = true) {
      w.clearTimeout(minuteTimer);
      if (dead || d.hidden || !cfg.header) return;
      if (shouldRender && openMenu) updateEar();
      if (shouldRender && !openMenu && !typing && !toastInfo && !doneInfo) renderIslandState(false);
      if (!cfg.lowPower) minuteTimer = w.setTimeout(() => clockTick(true), 60020 - (Date.now() % 60000));
    }

    function generation(type, opts, dryRun) {
      if (dryRun || type === 'quiet') return;
      w.clearTimeout(alertTimer);
      w.clearTimeout(doneTimer);
      toastInfo = doneInfo = null;
      typing = true;
      renderIslandState(true);
    }

    function finishGeneration() {
      const wasTyping = typing;
      typing = false;
      if (wasTyping && cfg.header && !d.hidden) {
        const x = current(), st = computeChatStats(x);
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

    function pushIslandToast(tone, rawText, duration = 3000) {
      if (!cfg.header || d.hidden) return;
      const cleaned = String(rawText || '').replace(/\s+/g, ' ').trim();
      if(openMenu && ['persona','char','preset','api','regex'].includes(openMenu)) {
        $('#isl-feedback')?.remove();
        const notice=d.createElement('div');
        notice.id='isl-feedback';
        notice.setAttribute('role',tone==='rose'?'alert':'status');
        notice.textContent=cleaned;
        $('#isl-card').append(notice);
        w.setTimeout(()=>notice.remove(),duration);
        return;
      }
      toastInfo = { tone, text: cleaned ? (cleaned.length > 30 ? cleaned.slice(0, 29) + '…' : cleaned) : '通知' };
      w.clearTimeout(alertTimer);
      renderIslandState(true);
      alertTimer = w.setTimeout(() => {
        toastInfo = null;
        renderIslandState(true);
      }, duration);
    }

    function showError(msg) {
      pushIslandToast('rose', msg || '请求发生错误', 3600);
    }

    function resetStatus() {
      w.clearTimeout(alertTimer);
      w.clearTimeout(doneTimer);
      toastInfo = doneInfo = null;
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

    let origViewportContent = null;
    function syncFullBleedViewport() {
      const vp = d.querySelector('meta[name="viewport"]');
      if (vp) {
        if (origViewportContent === null) origViewportContent = vp.getAttribute('content') || '';
        if (cfg.fullBleed) {
          const cur = vp.getAttribute('content') || 'width=device-width, initial-scale=1.0';
          if (!/viewport-fit\s*=\s*cover/i.test(cur)) {
            vp.setAttribute('content', cur.replace(/,?\s*viewport-fit\s*=\s*[^,]+/gi, '').replace(/\s*$/, '') + ', viewport-fit=cover');
          }
        } else if (origViewportContent !== null && vp.getAttribute('content') !== origViewportContent) {
          vp.setAttribute('content', origViewportContent);
        }
      }
      root.toggleAttribute('data-grid-fullbleed', Boolean(cfg.fullBleed));
      host.toggleAttribute('fullbleed', Boolean(cfg.fullBleed));
    }

    function syncSystemTint() {
      syncFullBleedViewport();
      const isDay = resolveMode() === 'day';
      const onHome = root.hasAttribute('data-grid-home');
      let tint = isDay ? '#f5f5f7' : '#161618';
      if (onHome) {
        tint = isDay ? '#ffffff' : '#0d0d0f';
        root.style.setProperty('background-color', tint, 'important');
        d.body?.style.setProperty('background-color', tint, 'important');
      } else {
        if (cfg.chatStyle === 'minimal') tint = isDay ? '#f6f7f9' : '#16171a';
        else if (cfg.chatStyle === 'snow') tint = isDay ? '#f7f8fa' : '#0b0c10';
        if (cfg.fullBleed && cfg.wallpaper !== 'tt') {
          root.style.setProperty('background-color', tint, 'important');
          d.body?.style.setProperty('background-color', tint, 'important');
        } else {
          root.style.removeProperty('background-color');
          d.body?.style.removeProperty('background-color');
        }
      }
      let meta = d.querySelector('meta[name="theme-color"]');
      if (!meta && d.head) {
        meta = d.createElement('meta');
        meta.name = 'theme-color';
        d.head.appendChild(meta);
      }
      if (meta && meta.content !== tint) meta.content = tint;
    }

    function updateOptions() {
      const effMode = resolveMode(),
        isDay = effMode === 'day';
      root.dataset.gridHeader = cfg.header ? 'floating' : 'plain';
      root.dataset.gridMotion = quiet() ? 'quiet' : 'normal';
      host.toggleAttribute('quiet', quiet());

      island.hidden = !cfg.header && openMenu!=='style';


      if (!cfg.header && openMenu!=='style') setOpenMenu('');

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

      syncSystemTint();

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
      if (live?.panel && cfg.header) return;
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

    const NATIVE_TO_ISLAND = {
      'left-nav-panel': ['preset', 0],
      'rm_api_block': ['api', 0],
      'WorldInfo': ['world', 0],
      'PersonaManagement': ['persona', 0],
      'right-nav-panel': ['char', 0],
      'rm_extensions_block': ['ext', 0],
      'user-settings-block': ['sys', 0],
      'AdvancedFormatting': ['sys', 1],
      'Backgrounds': ['sys', 2],
    };

    function beforeToggle(e) {
      if (forwardingToggle) return;
      const toggle = e.target.closest?.('.drawer-toggle');
      if (!toggle || !holder?.contains(toggle)) return;
      if (toggle.parentElement?.parentElement !== holder) return;
      if (cfg.header) {
        const content = toggle.parentElement?.querySelector?.(':scope > .drawer-content');
        const mapped = content?.id && NATIVE_TO_ISLAND[content.id];
        if (mapped) {
          if (content.classList.contains('openDrawer')) return;
          e.preventDefault();
          e.stopImmediatePropagation();
          if (live?.panel === content) { setOpenMenu(''); return; }
          closeNative();
          setOpenMenu(mapped[0], mapped[1]);
          return;
        }
      }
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
      if (e.defaultPrevented || d.querySelector('dialog[open],.select2-container--open,#completion_prompt_manager_popup.openDrawer')) return;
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
    const offsets = { profile: 0, history: 0, ui: 0, text: 0, sys: 0 };
    try {
      const nav = JSON.parse(w.sessionStorage.getItem(navKey));
      if (['profile', 'history', 'appearance'].includes(nav?.page)) resumePage = nav.page;
      if (['ui', 'text', 'sys'].includes(nav?.tab)) activeTab = nav.tab;
      for (const key of ['ui', 'text', 'sys']) offsets[key] = clamp(nav?.[key], 0, 100000);
    } catch (_) {}

    function rememberPage() {
      if (!libOpen || !pageShown) return;
      const key = pageShown === 'appearance' ? activeTab : pageShown;
      const scroller = pageShown === 'appearance' ? (appearancePanel.querySelector('.ap-scroll') || appearancePanel) : $('#' + pageShown);
      if (key !== 'history' || !loading) offsets[key] = Math.max(0, scroller.scrollTop);
      if (pageShown === 'history') search = $('#find').value;
      try {
        const { ui, text, sys } = offsets;
        w.sessionStorage.setItem(navKey, JSON.stringify({ page: pageShown, tab: activeTab, ui, text, sys }));
      } catch (_) {}
    }

    function restorePage() {
      if (!pageShown || !libOpen) return;
      const key = pageShown === 'appearance' ? activeTab : pageShown;
      const scroller = pageShown === 'appearance' ? (appearancePanel.querySelector('.ap-scroll') || appearancePanel) : $('#' + pageShown);
      scroller.scrollTop = offsets[key] || 0;
    }

    const AP_TABS = ['ui', 'text', 'sys'];
    function selectPane(tab, smooth = false) {
      activeTab = AP_TABS.includes(tab) ? tab : 'ui';
      const idx = AP_TABS.indexOf(activeTab);
      shadow.querySelectorAll('.tab').forEach((t) => t.classList.toggle('active', t.dataset.tab === activeTab));
      shadow.querySelectorAll('.pane').forEach((p) => p.classList.toggle('active', p.dataset.pane === activeTab));
      shadow.querySelectorAll('#ap-dots i').forEach((dEl, i) => dEl.classList.toggle('on', i === idx));
      const pager = $('#ap-pager');
      if (pager && pager.clientWidth > 0) {
        const targetLeft = idx * pager.clientWidth;
        if (Math.abs(pager.scrollLeft - targetLeft) > 4) {
          pager.scrollTo({ left: targetLeft, behavior: smooth ? 'smooth' : 'auto' });
        }
      }
    }
    selectPane(activeTab);
    let apSwipeTimer = 0;
    $('#ap-pager')?.addEventListener('scroll', () => {
      w.clearTimeout(apSwipeTimer);
      apSwipeTimer = w.setTimeout(() => {
        const pager = $('#ap-pager');
        if (!pager || pager.clientWidth <= 0) return;
        const idx = clamp(Math.round(pager.scrollLeft / pager.clientWidth), 0, AP_TABS.length - 1);
        const tab = AP_TABS[idx];
        if (tab && tab !== activeTab) {
          activeTab = tab;
          shadow.querySelectorAll('.tab').forEach((t) => t.classList.toggle('active', t.dataset.tab === activeTab));
          shadow.querySelectorAll('.pane').forEach((p) => p.classList.toggle('active', p.dataset.pane === activeTab));
          shadow.querySelectorAll('#ap-dots i').forEach((dEl, i) => dEl.classList.toggle('on', i === idx));
        }
      }, 60);
    }, { passive: true });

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
      if(dead) return;
      closeNative();
      setOpenMenu('style');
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
      side = cfg.header && !live && apiPane?.matches('.openDrawer:not(.pinnedOpen)') ? apiPane : null;
      root.toggleAttribute('data-grid-side', !!side);
      island.hidden = (!cfg.header && openMenu!=='style') || !!side;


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
       5. Dynamic Island Gestures, Drag-Sort & All 10 Modules Actions
       ========================================================= */
    function initIslandAndCC() {
      initLive();
      $('#back-chip').innerHTML = symbol('back');


      w.setTimeout(() => {
        if (!dead) {
          primeOpenAiMod().then(groupGate);
          refreshSecretsMap();
        }
      }, 120);

      $('#back-chip').onclick = returnToChat;
      $('#mini-char').onclick = (e) => { e.stopPropagation(); setOpenMenu('char', 0); };
      const stageTrack = $('#isl-stage');
      if (stageTrack) {
        const onStageScroll = (e) => {
          if (!openMenu || island.hasAttribute('data-detail')) return;
          const el = e.target;
          if (!el || el.nodeType !== 1) return;
          if (el.classList.contains('ap-pager') || el.classList.contains('greet-carousel') || el.classList.contains('dock-track')) return;
          if (el.scrollHeight <= el.clientHeight + 2) return;
          const key = getStageScrollKey(openMenu);
          if (key) islUI.scrollPos[key] = el.scrollTop;
        };
        stageTrack.addEventListener('scroll', onStageScroll, { capture: true, passive: true });
        unsub.push(() => {
          stageTrack.removeEventListener('scroll', onStageScroll, true);
          w.clearTimeout(scrollRestoreTimer);
        });
      }
      $('#mini-user').onclick = (e) => { e.stopPropagation(); setOpenMenu('persona', 0); };
      $('#min-acts')?.addEventListener('click', (e) => {
        const b = e.target.closest('button[data-min-mod]');
        if (!b) return;
        e.stopPropagation();
        setOpenMenu(b.dataset.minMod, 0);
      });
      $('#duo-acts')?.addEventListener('click', (e) => {
        const b = e.target.closest('button[data-duo]');
        if (!b) return;
        e.stopPropagation();
        if (b.dataset.duo === 'back') {
          const closeBtn = native('option_close_chat');
          if (current().key && closeBtn) closeBtn.click();
          else setOpenMenu('records', 0);
        } else {
          setOpenMenu(lastOpenMenu || 'preset');
        }
      });
      $('#slot-stage').onclick = () => {
        if (toastInfo) { toastInfo = null; renderIslandState(true); return; }
        setOpenMenu(lastOpenMenu || 'preset');
      };
      $('#stop-pill').onclick = (e) => {
        e.stopPropagation();
        const c = current().c;
        if (typeof c.stopGeneration === 'function') c.stopGeneration();
        else native('mes_stop')?.click();
      };

      $('#isl-edit-btn').onclick = () => {
        if (!openMenu) return;
        if(openMenu==='persona' && !leaveIdentity()) return;
        islUI.deep[openMenu] = !islUI.deep[openMenu];
        refreshPanel();
      };
      dismissLayer.onclick = $('#isl-fold-btn').onclick = () => setOpenMenu('');

      // Detached Bottom Dock 2x3 Micro-Dot Pager
      $('#isl-dock-pager').onclick = (e) => {
        e.stopPropagation();
        const nextPage = islUI.dockPage === 0 ? 1 : 0;
        islUI.dockSlideDir = nextPage > islUI.dockPage ? 'dock-slide-l' : 'dock-slide-r';
        islUI.dockPage = nextPage;
        renderDetachedDock();
      };

      $('#isl-file-inp').onchange = (e) => {
        const file = e.target.files?.[0];
        const cb = islUI.fileCallback;
        islUI.fileCallback = null;
        if (file && typeof cb === 'function') cb(file);
      };

      for (const el of [island, dismissLayer]) {
        for (const evt of ['mousedown', 'touchstart']) {
          el.addEventListener(evt, (e) => e.stopPropagation(), { passive: true });
        }
      }


      /* --- Touch + Pointer Swipe Helper --- */
      function bindSwipe(zone, onHoriz, onVert = null) {
        let start = null, swallow = false;
        const begin = (x, y, time, target) => {
          if (target?.closest?.('input,textarea,select,.drag-grip')) { start = null; return; }
          start = { x, y, time };
        };
        const end = (x, y, time, ev) => {
          const s = start; start = null;
          if (!s) return;
          const dx = x - s.x, dy = y - s.y;
          if (Math.hypot(dx, dy) < 16 || time - s.time > 800) return;
          if (onHoriz && Math.abs(dx) >= 34 && Math.abs(dx) > 1.6 * Math.abs(dy)) {
            if (ev.cancelable) ev.preventDefault();
            swallow = true;
            onHoriz(dx);
          } else if (onVert && Math.abs(dy) >= 34 && Math.abs(dy) > 1.8 * Math.abs(dx)) {
            if (ev.cancelable) ev.preventDefault();
            swallow = true;
            onVert(dy);
          }
        };
        zone.addEventListener('touchstart', (e) => { swallow = false; if (e.touches.length === 1) begin(e.touches[0].clientX, e.touches[0].clientY, e.timeStamp, e.target); }, { passive: true });
        zone.addEventListener('touchend', (e) => { if (e.changedTouches.length) end(e.changedTouches[0].clientX, e.changedTouches[0].clientY, e.timeStamp, e); }, { passive: false });
        zone.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'touch') { swallow = false; begin(e.clientX, e.clientY, e.timeStamp, e.target); } });
        zone.addEventListener('pointerup', (e) => { if (e.pointerType !== 'touch') end(e.clientX, e.clientY, e.timeStamp, e); });
        zone.addEventListener('click', (e) => { if (swallow) { e.preventDefault(); e.stopImmediatePropagation(); swallow = false; } }, true);
      }

      // 1) Resident Pill (#mini) swipe: Left -> API, Right -> Persona, Down -> Last Opened Page, Up -> Toggle Stats
      bindSwipe(
        $('#mini'),
        (dx) => setOpenMenu(dx > 0 ? 'persona' : 'api', 0, dx > 0 ? 'isl-slide-r' : 'isl-slide-l'),
        (dy) => {
          if (dy > 0) setOpenMenu(lastOpenMenu || 'preset');
          else { idleAltSlot = !idleAltSlot; renderIslandState(true); }
        },
      );

      // Header swipes also work above live controls, without intercepting drag or slider events.
      bindSwipe($('#isl-head'), changeSub, (dy) => { if (dy < 0) setOpenMenu(''); });

      // 3) Card Body (#isl-stage): Horizontal swipe switches Sub-Tabs within the current module!
      function changeSub(dx) {
        if (openMenu==='world' && !leaveWorld()) return;
        if (dragging || island.hasAttribute('data-detail')) return;
        if (!openMenu || $('#isl-subtabs').hidden) return;
        const modMeta = MODULES.find((m) => m.id === openMenu);
        if (!modMeta || modMeta.tabs.length <= 1) return;
        const cur = islUI.sub[openMenu] || 0;
        if(['char','persona'].includes(openMenu) && !leaveIdentity()) return;
        islUI.sub[openMenu] = (cur + (dx < 0 ? 1 : -1) + modMeta.tabs.length) % modMeta.tabs.length;
        islUI.floatMenu = '';
        islUI.slideDir = dx < 0 ? 'isl-slide-l' : 'isl-slide-r';
        refreshPanel();
      }
      bindSwipe($('#isl-stage'), changeSub);

      // 4) Detached Bottom Dock (#isl-dock): Native smooth horizontal scroll across floating capsules (图3)

      /* --- Delegated Clicks Inside #surface (#isl-card + #isl-dock) --- */
      $('#surface').addEventListener('click', async (e) => {
        const t = e.target;

        // Bottom Dock Module Orb click
        const modBtn = t.closest('[data-isl-mod]');
        if (modBtn) {
          const next = modBtn.dataset.islMod;
          if (next === openMenu) return;
          setOpenMenu(next, null, 'isl-mod-in');
          return;
        }

        // Open floating dropdown
        const fmTrig = t.closest('[data-open-fm]');
        if (fmTrig) {
          openFloatMenu(fmTrig.dataset.openFm);
          return;
        }

        // Floating dropdown item selection
        const fmItem = t.closest('[data-fm-act]');
        if (fmItem && !t.closest('[data-tog-gbook]')) {
          const act = fmItem.dataset.fmAct, val = fmItem.dataset.fmVal;
          islUI.floatMenu = '';
          if (act === 'pick-cm') await applyNativeConnectionProfile(val);
          else if (act === 'pick-src') {
            const [src, fmt] = val.split('|');
            islUI.editingKeyOpen = false;
            await writeLiveApiFields({ source: src, fmt });
            refreshPanel();
          } else if (act === 'pick-vregion') {
            await writeLiveApiFields({ vertexRegion: val });
            refreshPanel();
          } else if (act === 'pick-model') {
            await writeLiveApiFields({ model: val });
            refreshPanel();
          } else if (act === 'pick-pp') {
            await writeLiveApiFields({ postProc: val });
            refreshPanel();
          } else if (act === 'pick-sec') {
            await writeLiveApiFields({ secretId: val });
            refreshPanel();
          } else if (act === 'pick-preset') {
            await selectPresetByName(val);
          } else if (act === 'pick-persona') {
            selectPersonaById(val);
          } else if (act === 'pick-wbook') {
            wiLimit=40;wiScroll=0;islUI.worldQuery='';
            islUI.activeBookName = val;
            islUI.sub.world = 2;
            islUI.editingLoreUid = '';
            await ensureWorldBookLoaded(val);
            refreshPanel();
          } else if (act === 'bind-char-wb') {
            await saveCharacterEdits({ world: val });
          } else if (act === 'bind-char-pr') {
            const x = current();
            if (x.key) {
              const m = loadCharPresetBindings();
              if (val) m[x.key] = val;
              else delete m[x.key];
              saveCharPresetBindings(m);
              if (val) await selectPresetByName(val);
              refreshPanel();
            }
          } else if (act === 'pick-lore-pos') {
            const [rawKey, pStr, rStr] = val.split('|');
            const en = islUI.loadedBookData?.entries?.[rawKey];
            if (en) {
              en.position = Number(pStr);
              en.role = Number(pStr) === 4 ? Number(rStr) : null;
              await persistLoadedWorldBook();
              refreshPanel();
            }
          }
          return;
        }

        // Sub-tab switching
        const subBtn = t.closest('[data-isl-sub]');
        if (subBtn && openMenu) {
          const next = Number(subBtn.dataset.islSub);
          if(next===(islUI.sub[openMenu]||0)) return;
          if(['char','persona'].includes(openMenu) && !leaveIdentity()) return;
          if (openMenu==='world' && !leaveWorld()) return;
          islUI.slideDir = next >= (islUI.sub[openMenu] || 0) ? 'isl-slide-l' : 'isl-slide-r';
          islUI.sub[openMenu] = next;
          islUI.floatMenu = '';
          refreshPanel();
          return;
        }

        // Vertex AI Auth Mode switch
        const vtxMode = t.closest('[data-vtx-mode]');
        if (vtxMode) {
          islUI.editingKeyOpen = false;
          await writeLiveApiFields({ vertexAuthMode: vtxMode.dataset.vtxMode });
          refreshPanel();
          return;
        }

        // Connection Manager Profile Directory actions
        const cmEdit=t.closest('[data-cm-edit]');
        if(cmEdit) return editSavedProfile(cmEdit);
        const cmDel=t.closest('[data-cm-del]');
        if(cmDel) return deleteSavedProfile(cmDel.dataset.cmDel);


        // Character & Library actions
        const starEl = t.closest('[data-star-av]');
        if (starEl) {
          e.stopPropagation();
          const av = starEl.dataset.starAv, chid = Number(starEl.dataset.starChid);
          const x = current();
          if (x.c) {
            x.c.extensionSettings ||= {};
            const bs = (x.c.extensionSettings.jingdu_bookshelf ||= { favorites: {} });
            bs.favorites ||= {};
            if (bs.favorites[av]) delete bs.favorites[av];
            else bs.favorites[av] = true;
            if (x.c.characters?.[chid]) x.c.characters[chid].fav = Boolean(bs.favorites[av]);
            x.c.saveSettingsDebounced?.();
            refreshPanel();
          }
          return;
        }
        const chTile = t.closest('[data-pick-chid]');
        if (chTile) {
          const chid = Number(chTile.dataset.pickChid), x = current();
          try {
            if (typeof x.c?.selectCharacterById === 'function') await x.c.selectCharacterById(chid, { switchMenu: false });
          } catch (_) {}
          islUI.sub.char = 0;
          refreshBar(true);
          schedulePanel();
          return;
        }
        const cFlt = t.closest('[data-c-flt]');
        if (cFlt) { islUI.charFilter = cFlt.dataset.cFlt; refreshPanel(); return; }

        const pGrp = t.closest('[data-p-group]');
        if (pGrp) {
          islUI.personaGroup = pGrp.dataset.pGroup;
          refreshPanel();
          return;
        }
        const applyP = t.closest('[data-apply-persona]');
        if (applyP) {
          const pid = applyP.dataset.applyPersona;
          await selectPersonaById(pid, { keepSub: true });
          pushIslandToast('mint', '已应用为当前人设', 1500);
          refreshPanel();
          return;
        }
        const delP = t.closest('[data-del-persona]');
        if (delP) {
          const pid = delP.dataset.delPersona;
          const pState = readPersonasState(current());
          const target = pState.list.find((p) => p.id === pid);
          if (!target) return;
          if (!target.active) await selectPersonaById(pid, { keepSub: true });
          native('persona_delete_button')?.click();
          return;
        }
        const editP = t.closest('[data-edit-persona]');
        if (editP) {
          islUI.personaReturnSub = islUI.sub.persona || 0;
          islUI.editingPersonaId = editP.dataset.editPersona;
          islUI.sub.persona = 0;
          islUI.personaEditingDesc = true;
          refreshPanel();
          return;
        }


        // Worldbook actions
        const togCb = t.closest('[data-tog-cbook]');
        if (togCb) {
          e.stopPropagation();
          const bName = togCb.dataset.togCbook;
          const x = current(), prof = readCharProfile(x);
          if (!prof.valid) return;
          if (prof.world === bName) {
            await saveCharacterEdits({ world: '', mutedWorld: bName });
            pushIslandToast('mint', `已停用角色主书「${bName}」（保留绑定）`, 1800);
          } else {
            await saveCharacterEdits({ world: bName, mutedWorld: '' });
            pushIslandToast('mint', `已启用角色主书「${bName}」`, 1600);
          }
          refreshPanel();
          return;
        }
        const togGb = t.closest('[data-tog-gbook]');
        if (togGb) {
          e.stopPropagation();
          const bName = togGb.dataset.togGbook;
          const sel = native('world_info');
          const mod = cachedWorldInfoMod || w.__gridMockWorldInfo;
          const opt = Array.from(sel?.options || []).find((o) => o.textContent.trim() === bName);
          if (opt) {
            opt.selected = !opt.selected;
            sel.dataset.gridSynced = '1';
            if (Array.isArray(mod?.selected_world_info)) {
              const idx = mod.selected_world_info.indexOf(bName);
              if (opt.selected && idx < 0) mod.selected_world_info.push(bName);
              else if (!opt.selected && idx >= 0) mod.selected_world_info.splice(idx, 1);
            }
            sel.dispatchEvent(new Event('change', { bubbles: true }));
            try { w.jQuery?.(sel)?.trigger?.('change'); } catch (_) {}
            refreshPanel();
            return;
          }
          if (Array.isArray(mod?.selected_world_info)) {
            const idx = mod.selected_world_info.indexOf(bName);
            if (idx >= 0) mod.selected_world_info.splice(idx, 1);
            else mod.selected_world_info.push(bName);
            current().c?.saveSettingsDebounced?.();
            refreshPanel();
            return;
          }
          return showError('请刷新世界书列表');
        }


        // Regex & QR actions
        const rxScope = t.closest('[data-rx-scope]');
        if (rxScope) { presetRegexDraft=null; islUI.regexScope = rxScope.dataset.rxScope; islUI.editingRegexId = ''; refreshPanel(); return; }
        const presetAction=t.closest('[data-rx-tog],[data-rx-del],[data-rx-edit],[data-rx-save],[data-rx-md],[data-act=add-regex]');
        if(islUI.regexScope==='preset' && presetAction) return handlePresetRegex(presetAction);
        const getRegexArr = (x) => {
          if (islUI.regexScope === 'scoped') {
            if (!x.subject) return null;
            x.subject.data ||= {};
            x.subject.data.extensions ||= {};
            return (x.subject.data.extensions.regex_scripts ||= []);
          }
          if (!x.c) return null;
          x.c.extensionSettings ||= {};
          return (x.c.extensionSettings.regex ||= []);
        };
        const rxTog = t.closest('[data-rx-tog]');
        if (rxTog) {
          const x = current(), arr = getRegexArr(x);
          const item = arr?.find((r, i) => String(r?.id || i) === rxTog.dataset.rxTog);
          if (item) {
            item.disabled = !item.disabled;
            if (islUI.regexScope === 'scoped') await saveCharacterEdits({});
            else x.c?.saveSettingsDebounced?.();
            refreshPanel();
          }
          return;
        }
        const rxEdit = t.closest('[data-rx-edit]');
        if (rxEdit) { islUI.editingRegexId = islUI.editingRegexId === rxEdit.dataset.rxEdit ? '' : rxEdit.dataset.rxEdit; refreshPanel(); return; }
        const rxMd = t.closest('[data-rx-md]');
        if (rxMd) {
          const nextOn = rxMd.getAttribute('aria-pressed') !== 'true';
          rxMd.setAttribute('aria-pressed', String(nextOn));
          const sp = rxMd.querySelector('span');
          if (sp) sp.textContent = nextOn ? '仅格式显示' : '持久改写消息';
          const x = current(), arr = getRegexArr(x);
          const item = arr?.find((r, i) => String(r?.id || i) === rxMd.dataset.rxMd);
          if (item) {
            item.markdownOnly = nextOn;
            if (islUI.regexScope === 'scoped') await saveCharacterEdits({});
            else x.c?.saveSettingsDebounced?.();
          }
          return;
        }
        const rxDel = t.closest('[data-rx-del]');
        if (rxDel) {
          const x = current(), arr = getRegexArr(x);
          if (arr) {
            const idx = arr.findIndex((r, i) => String(r?.id || i) === rxDel.dataset.rxDel);
            if (idx >= 0) arr.splice(idx, 1);
            islUI.editingRegexId = '';
            if (islUI.regexScope === 'scoped') await saveCharacterEdits({});
            else x.c?.saveSettingsDebounced?.();
            refreshPanel();
          }
          return;
        }
        const rxSave = t.closest('[data-rx-save]');
        if (rxSave) {
          const id = rxSave.dataset.rxSave, x = current(), arr = getRegexArr(x);
          const item = arr?.find((r, i) => String(r?.id || i) === id);
          if (item) {
            item.scriptName = shadow.querySelector(`[data-rx-name="${CSS.escape(id)}"]`)?.value?.trim() || '正则脚本';
            item.findRegex = shadow.querySelector(`[data-rx-find="${CSS.escape(id)}"]`)?.value || '';
            item.replaceString = shadow.querySelector(`[data-rx-rep="${CSS.escape(id)}"]`)?.value ?? '';
            const mdBtn = shadow.querySelector(`[data-rx-md="${CSS.escape(id)}"]`);
            if (mdBtn) item.markdownOnly = mdBtn.getAttribute('aria-pressed') === 'true';
            if (islUI.regexScope === 'scoped') await saveCharacterEdits({});
            else x.c?.saveSettingsDebounced?.();
            pushIslandToast('mint', '已保存正则脚本', 1800);
          }
          islUI.editingRegexId = '';
          refreshPanel();
          return;
        }
        const fireQr = t.closest('[data-fire-qr]');
        if (fireQr) {
          const [setName, qrId] = fireQr.dataset.fireQr.split('|');
          try {
            const set = w.quickReplyApi?.getSetByName?.(setName);
            const qr = set?.qrList?.find((q) => String(q.id ?? q.label) === qrId);
            await (qr?.execute?.() ?? w.quickReplyApi?.executeQuickReply?.(setName, qr?.label));
          } catch (_) {}
          return;
        }


        // Style & Records actions
        const setMode = t.closest('[data-set-mode]');
        if (setMode) { cfg.mode = setMode.dataset.setMode; saveCfg(); applyTheme(); refreshPanel(); return; }
        const fDelta = t.closest('[data-font-delta]');
        if (fDelta) { cfg.chatSize = clamp(Number((cfg.chatSize + Number(fDelta.dataset.fontDelta)).toFixed(1)), 12, 22); saveCfg(); applyTheme(); refreshPanel(); return; }
        const lhDelta = t.closest('[data-lh-delta]');
        if (lhDelta) { cfg.chatLh = clamp(Number((cfg.chatLh + Number(lhDelta.dataset.lhDelta)).toFixed(2)), 1.4, 2.2); saveCfg(); applyTheme(); refreshPanel(); return; }
        const setQt = t.closest('[data-set-qt]');
        if (setQt) { cfg.qtPreset = setQt.dataset.setQt; saveCfg(); applyTheme(); refreshPanel(); return; }
        const setAv = t.closest('[data-set-av]');
        if (setAv) { cfg.avatarStyle = setAv.dataset.setAv; saveCfg(); applyTheme(); refreshBar(false); refreshPanel(); return; }
        const recMoBtn = t.closest('[data-rec-mo]');
        if (recMoBtn) {
          islUI.recMonthOffset = Math.min(0, (Number(islUI.recMonthOffset) || 0) + Number(recMoBtn.dataset.recMo));
          refreshPanel();
          return;
        }
        const recToggleBtn = t.closest('[data-rec-toggle]');
        if (recToggleBtn) {
          saveStageScroll();
          const cid = recToggleBtn.dataset.recToggle;
          islUI.expandedChatId = islUI.expandedChatId === cid ? '' : cid;
          refreshPanel();
          return;
        }
        const recRenameBtn = t.closest('[data-rec-rename]');
        if (recRenameBtn) {
          const cid = recRenameBtn.dataset.recRename, x = current();
          const nextName = w.prompt('输入会话的新名称（不含 .jsonl）：', cid);
          const clean = (nextName || '').trim().replace(/\.jsonl$/i, '');
          if (!clean || clean === cid) return;
          try {
            const headers = x.c?.getRequestHeaders?.() || { 'Content-Type': 'application/json' };
            const res = await w.fetch('/api/chats/rename', {
              method: 'POST',
              headers,
              body: JSON.stringify({
                is_group: !!x.group,
                avatar_url: x.subject?.avatar || '',
                original_file: `${cid}.jsonl`,
                renamed_file: `${clean}.jsonl`,
              }),
            });
            if (!res.ok) throw Error('重命名失败');
            const wasCur = strip(x.c?.getCurrentChatId?.() ?? x.c?.chatId) === cid;
            islUI.expandedChatId = clean;
            islUI.chatSessionsToken = '';
            if (wasCur && !x.group && typeof x.c?.openCharacterChat === 'function') {
              await x.c.openCharacterChat(clean);
            }
            await loadIslandChatSessions(true);
            pushIslandToast('mint', '会话已重命名', 1800);
          } catch (err) {
            showError(err?.message || '会话重命名失败');
          }
          return;
        }
        const recJsonlBtn = t.closest('[data-rec-exp-jsonl]');
        if (recJsonlBtn) {
          const cid = recJsonlBtn.dataset.recExpJsonl, x = current();
          const entries = await fetchChatEntriesForRecord(x, cid);
          if (!entries.length) { showError('未能读取会话内容'); return; }
          const jsonl = entries.map((o) => JSON.stringify(o)).join('\n');
          downloadTextFile(`${cid}.jsonl`, jsonl, 'application/x-ndjson;charset=utf-8');
          pushIslandToast('mint', '已导出 JSONL', 1600);
          return;
        }
        const recTxtBtn = t.closest('[data-rec-exp-txt]');
        if (recTxtBtn) {
          const cid = recTxtBtn.dataset.recExpTxt, x = current();
          const entries = await fetchChatEntriesForRecord(x, cid);
          if (!entries.length) { showError('未能读取会话内容'); return; }
          const lines = entries
            .filter((m) => m && typeof m.mes === 'string')
            .map((m) => {
              const who = m.name || (m.is_user ? x.user : x.name) || '消息';
              const dt = m.send_date ? ` (${m.send_date})` : '';
              return `${who}${dt}:\n${m.mes}`;
            });
          downloadTextFile(`${cid}.txt`, lines.join('\n\n') || '', 'text/plain;charset=utf-8');
          pushIslandToast('mint', '已导出 TXT', 1600);
          return;
        }
        const recDelBtn = t.closest('[data-rec-del]');
        if (recDelBtn) {
          const cid = recDelBtn.dataset.recDel, x = current();
          if (!w.confirm(`确定永久删除会话「${cid}」吗？此操作不可恢复。`)) return;
          try {
            const headers = x.c?.getRequestHeaders?.() || { 'Content-Type': 'application/json' };
            const url = x.group ? '/api/chats/group/delete' : '/api/chats/delete';
            const body = x.group
              ? { id: cid }
              : { chatfile: `${cid}.jsonl`, avatar_url: x.subject?.avatar || '' };
            const res = await w.fetch(url, { method: 'POST', headers, body: JSON.stringify(body) });
            if (!res.ok) throw Error('删除会话失败');
            const wasCur = strip(x.c?.getCurrentChatId?.() ?? x.c?.chatId) === cid;
            islUI.expandedChatId = '';
            islUI.chatSessions = islUI.chatSessions.filter((r) => r.id !== cid);
            islUI.chatSessionsToken = '';
            if (wasCur && typeof x.c?.doNewChat === 'function') {
              await x.c.doNewChat({ deleteCurrentChat: false });
            }
            refreshPanel();
            loadIslandChatSessions(true);
            pushIslandToast('mint', '已删除会话', 1800);
          } catch (err) {
            showError(err?.message || '删除会话失败');
          }
          return;
        }
        const openChatBtn = t.closest('[data-open-chat]');
        if (openChatBtn) {
          const cid = openChatBtn.dataset.openChat, x = current();
          islUI.expandedChatId = '';
          try {
            if (x.group && typeof x.c?.openGroupChat === 'function') await x.c.openGroupChat(x.c.groupId, cid);
            else await x.c?.openCharacterChat?.(cid);
          } catch (_) {}
          setOpenMenu('');
          return;
        }

        // Named [data-act] actions
        const actEl = t.closest('[data-act]');
        if (!actEl) return;
        const act = actEl.dataset.act;

        if (act === 'close-island') { setOpenMenu(''); }
        else if (act === 'close-fm') { islUI.floatMenu = ''; renderFloatMenu(current());measureAndSyncIslandHeight(); }
        else if (act === 'tog-deep' && openMenu) { islUI.deep[openMenu] = !islUI.deep[openMenu]; refreshPanel(); }
        else if (act === 'tog-style-deep') { islUI.deep.style = !islUI.deep.style; refreshPanel(); }

        else if (act === 'tog-proxy-box') { islUI.proxyOpen = !islUI.proxyOpen; refreshPanel(); }
        else if (act === 'tog-extra-params') { islUI.extraParamsOpen = !islUI.extraParamsOpen; refreshPanel(); }
        else if (act === 'tog-auto-connect') {
          const x = current(), pu = x.c?.powerUserSettings;
          const toggle=native('auto_connect'), enabled=!readLiveApiState(x).autoConnect;
          if(toggle?.disabled) return;
          if(toggle && toggle.checked!==enabled) toggle.click();
          if(toggle && toggle.checked!==enabled) { toggle.checked=enabled; notifyControl(toggle); }
          if(pu) pu.auto_connect=toggle?toggle.checked:enabled;
          x.c?.saveSettingsDebounced?.();
          actEl.setAttribute('aria-checked',String(readLiveApiState(x).autoConnect));
          refreshPanel();
        }
        else if (act === 'apply-custom-model') {
          const val = $('#isl-fm-model-inp')?.value?.trim() || '';
          islUI.floatMenu = '';
          if (val) await writeLiveApiFields({ model: val });
          refreshPanel();
        }
        else if (act === 'apply-custom-region') {
          const val = $('#isl-fm-region-inp')?.value?.trim() || 'global';
          islUI.floatMenu = '';
          await writeLiveApiFields({ vertexRegion: val });
          refreshPanel();
        }
        else if (act === 'upload-vtx-json') {
          promptFileUpload('.json,application/json', async (file) => {
            const txt = await file.text();
            const box = $('#isl-vtx-sa-inp');
            if (box) box.value = txt;
            await validateAndSaveVertexServiceAccount(txt);
          });
        }
        else if (act === 'validate-vtx-json') {
          await validateAndSaveVertexServiceAccount($('#isl-vtx-sa-inp')?.value || '');
        }
        else if (act === 'update-cm-profile') await saveOrCreateConnectionProfile(false);
        else if (act === 'create-cm-profile') {
          const nm = $('#isl-new-cm-name')?.value?.trim() || '';
          await saveOrCreateConnectionProfile(true, nm);
          islUI.sub.api = 0;
          refreshPanel();
        } else if (act === 'fetch-models') await testAndFetchModels(true, false);
        else if (act === 'connect-test') await testAndFetchModels(false, false);
        else if (act === 'send-test-msg') await testAndFetchModels(false, true);
        else if (act === 'append-v1') {
          const curUrl = $('#isl-api-url-inp')?.value?.trim() || readLiveApiState(current()).url;
          if (curUrl) {
            await writeLiveApiFields({ url: curUrl.replace(/\/+$/, '') + '/v1' });
            refreshPanel();
          }
        } else if (act === 'tog-key-edit') { islUI.editingKeyOpen = !islUI.editingKeyOpen; refreshPanel(); }
        else if (act === 'write-api-key') {
          const val = $('#isl-api-key-inp')?.value?.trim();
          const x = current(), st = readLiveApiState(x);
          if (val) {
            if (w.__gridMockSecrets) {
              (w.__gridMockSecrets[st.effectiveSecretKey] ||= []).unshift({ id: 'sec_' + Date.now().toString(36), label: '密钥已保存 (刚刚)', active: true });
              cachedSecretsMap = w.__gridMockSecrets;
              islUI.editingKeyOpen = false;
              pushIslandToast('mint', '密钥已加密保存', 2000);
            } else if (typeof w.fetch === 'function') {
              try {
                const headers = x.c?.getRequestHeaders?.() || { 'Content-Type': 'application/json' };
                const res = await w.fetch('/api/secrets/write', {
                  method: 'POST',
                  headers,
                  body: JSON.stringify({ key: st.effectiveSecretKey, value: val, label: st.activeProfile?.name || st.spec.short }),
                });
                if (res.ok) {
                  await refreshSecretsMap();
                  islUI.editingKeyOpen = false;
                  pushIslandToast('mint', '密钥已加密保存', 2000);
                }
              } catch (_) {}
            }
          }
          refreshPanel();
        } else if (act === 'bind-preset-char') {
          const x = current(), pr = activePresetLabel();
          if (x.key && pr) {
            const m = loadCharPresetBindings();
            if (m[x.key] === pr) delete m[x.key];
            else m[x.key] = pr;
            saveCharPresetBindings(m);
            refreshPanel();
          }


        } else if (act === 'export-char-json') {
          const prof = readCharProfile(current());
          if (prof.valid && prof.charObj) downloadJsonFile(`${prof.name}.json`, prof.charObj);
        } else if (act === 'import-char-file') {
          const nat = native('character_import_button') || native('external_import_button');
          if (nat) nat.click();
          else {
            promptFileUpload('.png,.json', async (file) => {
              if (typeof w.fetch !== 'function') return;
              const fd = new w.FormData();
              fd.append('avatar', file);
              fd.append('file_type', file.name.endsWith('.json') ? 'json' : 'png');
              try {
                const headers = current().c?.getRequestHeaders?.() || {};
                delete headers['Content-Type'];
                const res = await w.fetch('/api/characters/import', { method: 'POST', headers, body: fd });
                if (res.ok) pushIslandToast('mint', '角色卡导入成功，刷新后可见', 2400);
              } catch (_) {}
            });
          }
        } else if(act==='create-persona') {
          startPersona();
        } else if (act === 'create-wbook') {
          const inpVal = $('#isl-new-wb-name')?.value?.trim();
          const nm = inpVal || (w.prompt('输入新世界书名称：') || '').trim();
          if (nm) {
            const mod = await primeWorldInfoMod();
            if(listWorldBookNames(current()).includes(nm)) return showError('存在同名世界书');
            const empty = { entries: {} };
            if (Array.isArray(mod?.world_names) && !mod.world_names.includes(nm)) mod.world_names.unshift(nm);
            if (typeof mod?.saveWorldInfo === 'function') await mod.saveWorldInfo(nm, empty, true);
            else if (typeof w.fetch === 'function') {
              const headers = current().c?.getRequestHeaders?.() || { 'Content-Type': 'application/json' };
              await w.fetch('/api/worldinfo/edit', { method: 'POST', headers, body: JSON.stringify({ name: nm, data: empty }) });
            }
            wbBooksCache.set(nm, empty);
            await mod?.updateWorldInfoList?.();
            islUI.activeBookName = nm; islUI.loadedBookName = nm; islUI.loadedBookData = empty; islUI.sub.world = 2;
            pushIslandToast('mint', `已创建《${nm}》`, 1600);
            refreshPanel();
          }
        } else if (act === 'export-wbook' && islUI.loadedBookData) {
          downloadJsonFile(`${islUI.loadedBookName || 'worldbook'}.json`, islUI.loadedBookData);
        } else if (act === 'import-wbook') {
          promptFileUpload('.json,application/json', async (file) => {
            try {
              const data = JSON.parse(await file.text());
              const nm = cleanPresetName(file.name) || '导入世界书';
              if(!data?.entries || typeof data.entries!=='object') return showError('世界书格式不支持');
              if(listWorldBookNames(current()).includes(nm) && !w.confirm('覆盖同名世界书？')) return;
              const mod = await primeWorldInfoMod();
              if (Array.isArray(mod?.world_names) && !mod.world_names.includes(nm)) mod.world_names.unshift(nm);
              islUI.activeBookName = nm; islUI.loadedBookName = nm; islUI.loadedBookData = data;
              wbBooksCache.set(nm, data);
              await persistLoadedWorldBook();
              await mod?.updateWorldInfoList?.();
              islUI.sub.world = 2;
              pushIslandToast('mint', `已导入《${nm}》`, 2000);
              refreshPanel();
            } catch (_) { showError('世界书 JSON 格式错误'); }
          });
        } else if (act === 'add-regex') {
          const x = current();
          const arr = islUI.regexScope === 'scoped'
            ? ((x.subject.data ||= {}).extensions ||= {}).regex_scripts ||= []
            : ((x.c.extensionSettings ||= {}).regex ||= []);
          const nid = 'rx_' + Date.now().toString(36);
          arr.unshift({ id: nid, scriptName: '新正则规则', findRegex: '', replaceString: '', disabled: false, markdownOnly: true, placement: [2] });
          islUI.editingRegexId = nid;
          x.c?.saveSettingsDebounced?.();
          refreshPanel();
        } else if (act === 'tog-qr-enabled') {
          if (w.quickReplyApi?.settings) {
            w.quickReplyApi.settings.isEnabled = !w.quickReplyApi.settings.isEnabled;
            w.quickReplyApi.settings.save?.();
            refreshPanel();
          }

        } else if (act === 'reload-window') {
          w.location.reload();
        } else if (act === 'tog-glass') {
          cfg.material = cfg.material === 'glass' ? 'solid' : 'glass'; saveCfg(); applyTheme(); refreshPanel();
        } else if (act === 'tog-wall') {
          cfg.wallpaper = cfg.wallpaper === 'tt' ? 'grid' : 'tt'; saveCfg(); applyTheme(); refreshPanel();
        } else if (act === 'tog-lowpower') {
          cfg.lowPower = !cfg.lowPower; saveCfg(); applyTheme(); refreshPanel();
        } else if (act === 'open-appearance') {
          openSheet();
        } else if (act === 'open-calendar-book') {
          openSidebar(archivePage);
        } else if (act === 'prompt-custom-model') {
          const st = readLiveApiState(current());
          const nextModel = w.prompt('输入自定义模型 ID：', st.model || '');
          if (nextModel !== null && nextModel.trim()) {
            await writeLiveApiFields({ model: nextModel.trim() });
            refreshPanel();
          }
        } else if (act === 'start-new-chat') {
          const x = current();
          if (typeof x.c?.doNewChat === 'function') await x.c.doNewChat({ deleteCurrentChat: false });
          else native('option_start_new_chat')?.click();
          setOpenMenu('');
        }
      });

      /* --- Native System <select> Handling for API Property Sheet --- */
      $('#surface').addEventListener('change', async (e) => {
        const sel = e.target.closest?.('[data-api-sel]');
        if (!sel) return;
        const kind = sel.dataset.apiSel, val = sel.value;
        if (kind === 'profile') await applyNativeConnectionProfile(val);
        else if (kind === 'source') {
          const [src, fmt] = val.split('|');
          islUI.editingKeyOpen = false;
          await writeLiveApiFields({ source: src, fmt });
          refreshPanel();
        } else if (kind === 'model') {
          await writeLiveApiFields({ model: val });
          refreshPanel();
        } else if (kind === 'vregion') {
          await writeLiveApiFields({ vertexRegion: val });
          refreshPanel();
        } else if (kind === 'vtx-mode') {
          islUI.editingKeyOpen = false;
          await writeLiveApiFields({ vertexAuthMode: val });
          refreshPanel();
        } else if (kind === 'postproc') {
          await writeLiveApiFields({ postProc: val });
          refreshPanel();
        } else if (kind === 'secret') {
          await writeLiveApiFields({ secretId: val });
          refreshPanel();
        }
      });

      /* --- Live Input Handling Inside #surface --- */
      $('#surface').addEventListener('input', (e) => {
        const t = e.target;
        const keepFocusRender = (key, id) => {
          const pos = t.selectionStart;
          islUI[key] = t.value;
          refreshPanel();
          const el = $('#' + id);
          if (el) { el.focus(); try { el.setSelectionRange(pos, pos); } catch (_) {} }
        };
        if(t.id==='isl-fm-q' && openMenu==='api'){
          const pos=t.selectionStart;
          islUI.floatQuery=t.value;
          renderFloatMenu(current());
          const search=$('#isl-fm-q');
          search?.focus({preventScroll:true});
          search?.setSelectionRange(pos,pos);
        } else if(t.id==='isl-fm-q') keepFocusRender('floatQuery','isl-fm-q');

        else if (t.id === 'isl-char-q') keepFocusRender('charQuery', 'isl-char-q');
        else if (t.id === 'isl-p-query') keepFocusRender('personaQuery', 'isl-p-query');

        else if (t.id === 'isl-chat-q') keepFocusRender('chatQuery', 'isl-chat-q');

        else if (t.id === 'isl-api-url-inp') writeLiveApiFields({ url: t.value.trim() });
        else if (t.id === 'isl-api-proxypass-inp') writeLiveApiFields({ proxyPass: t.value });
        else if (t.id === 'isl-vtx-proj-inp') writeLiveApiFields({ vertexProjectId: t.value.trim() });
        else if (t.id === 'isl-inc-body') writeLiveApiFields({ includeBody: t.value });
        else if (t.id === 'isl-exc-body') writeLiveApiFields({ excludeBody: t.value });
        else if (t.id === 'isl-inc-hdr') writeLiveApiFields({ includeHeaders: t.value });

      });

      $('#surface').addEventListener('keydown', async (e) => {
        if (e.key === 'Enter' && e.target?.id === 'isl-fm-model-inp') {
          e.preventDefault();
          const val = e.target.value.trim();
          islUI.floatMenu = '';
          if (val) await writeLiveApiFields({ model: val });
          refreshPanel();
        } else if (e.key === 'Enter' && e.target?.id === 'isl-fm-region-inp') {
          e.preventDefault();
          const val = e.target.value.trim() || 'global';
          islUI.floatMenu = '';
          await writeLiveApiFields({ vertexRegion: val });
          refreshPanel();
        }
      });



      // Toast Watcher
      const extractToastSummary = (node) => {
        const title = node.querySelector?.('.toast-title')?.textContent?.trim() || '';
        const msg = node.querySelector?.('.toast-message')?.textContent?.trim() || '';
        return title && msg ? `${title}：${msg}` : (msg || title || node.textContent?.trim() || '');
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

      host._openIsland = (mod = 'preset', sub = 0, deep = false) => {
        if (decks.includes(mod)) islUI.deep[mod] = Boolean(deep);
        setOpenMenu(mod, sub);
      };
      host._openFloatMenu = (kind) => openFloatMenu(kind);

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
            GENERATION_ENDED: () => {
              touchActiveChatTimestamp(true);
              finishGeneration();
            },
            GENERATION_STOPPED: () => {
              typing = false;
              touchActiveChatTimestamp(true);
              renderIslandState(true);
            },
            GENERATION_ERROR: () => {
              typing = false;
              showError();
            },
            CHAT_CHANGED: () => {
              resetStatus();
              syncNativeThemeBridge(resolveMode());
              touchActiveChatTimestamp(false);
              syncWelcomeHomeNow();
              refreshBar(false);
            },
            APP_READY: () => {
              primeOpenAiMod().then(groupGate);
              syncNativeThemeBridge(resolveMode());
              watchWelcomeHome();
              syncSendPlaceholder();
              refreshBar(false);
            },
            MESSAGE_RECEIVED: () => {
              touchActiveChatTimestamp(true);
              renderIslandState(false);
            },
            USER_MESSAGE_RENDERED: (id) => {
              touchActiveChatTimestamp(true);
              animateSend(id);
              renderIslandState(false);
            },
            MESSAGE_SENT: (id) => {
              touchActiveChatTimestamp(true);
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

    /* --- MODULE 9: 首页聊天页面 (图1 Messages 完整复刻 · 替代原 welcomePanel) --- */
    const HOME_PIN_KEY = 'grid_minimal_home_pins_v1';
    const HOME_TOUCH_KEY = 'grid_minimal_home_touch_v1';
    const homeUI = {
      filter: 'all',
      query: '',
      searchOpen: false,
      sheetTarget: null, // { key, chid, avatar, name, fileId, nativeIdx }
      charChatsCache: new Map(),
      recentMetaMap: new Map(), // `${avatar}::${fileId}` -> { ts, hasTime, rawDate, count, preview }
      fetchingChars: new Set(),
      recentFetchedAt: 0,
      recentFetching: false,
      liveTouchMap: (() => {
        try {
          const obj = JSON.parse(w.localStorage.getItem(HOME_TOUCH_KEY) || '{}');
          return new Map(Object.entries(obj || {}).map(([k, v]) => [k, Number(v) || 0]).filter(([, v]) => v > 0));
        } catch (_) {
          return new Map();
        }
      })(),
      pins: (() => {
        try { return new Set(JSON.parse(w.localStorage.getItem(HOME_PIN_KEY) || '[]')); }
        catch (_) { return new Set(); }
      })(),
    };
    const saveHomePins = () => {
      try { w.localStorage.setItem(HOME_PIN_KEY, JSON.stringify([...homeUI.pins])); } catch (_) {}
    };
    const saveHomeTouches = () => {
      try {
        const entries = [...homeUI.liveTouchMap.entries()].sort((a, b) => b[1] - a[1]).slice(0, 120);
        w.localStorage.setItem(HOME_TOUCH_KEY, JSON.stringify(Object.fromEntries(entries)));
      } catch (_) {}
    };
    function touchActiveChatTimestamp(isNow = false) {
      const x = current();
      if (!x.key || x.group || !x.subject?.avatar || !x.id) return;
      const mapKey = `${x.subject.avatar}::${x.id}`;
      let ts = isNow ? Date.now() : 0;
      if (!ts && Array.isArray(x.c?.chat) && x.c.chat.length) {
        const lastMsg = x.c.chat[x.c.chat.length - 1];
        const parsed = parseChatTimestamp(lastMsg?.send_date);
        if (parsed.ts > 0 && parsed.hasTime) ts = parsed.ts;
      }
      if (ts > 0) {
        const prev = homeUI.liveTouchMap.get(mapKey) || 0;
        if (ts >= prev) {
          homeUI.liveTouchMap.set(mapKey, ts);
          saveHomeTouches();
        }
      }
      if (isNow) {
        homeUI.charChatsCache.delete(x.subject.avatar);
        homeUI.recentFetchedAt = 0;
      }
    }
    let homeSyncTimer = 0;

    function resolveRowBestTimestamp(avatarFile, fileId, dateText) {
      const cleanId = strip(fileId || '');
      const mapKey = avatarFile && cleanId ? `${avatarFile}::${cleanId}` : '';
      let bestTs = 0;
      let bestHasTime = false;
      let bestRaw = '';

      // 1) Live session message send/generate timestamp (exact ms)
      if (mapKey && homeUI.liveTouchMap.has(mapKey)) {
        const lts = homeUI.liveTouchMap.get(mapKey) || 0;
        if (lts > 0) {
          bestTs = lts;
          bestHasTime = true;
          bestRaw = lts;
        }
      }
      // 2) Server metadata from /api/chats/recent or /api/characters/chats (exact last_mes)
      if (mapKey && homeUI.recentMetaMap.has(mapKey)) {
        const meta = homeUI.recentMetaMap.get(mapKey);
        if (meta && meta.ts > 0 && (meta.ts > bestTs || (meta.hasTime && !bestHasTime))) {
          bestTs = meta.ts;
          bestHasTime = meta.hasTime;
          bestRaw = meta.rawDate;
        }
      }
      // 3) Native DOM dateText (note: TT welcomePanel often omits HH:mm here, e.g. "1/2/2027")
      if (dateText) {
        const p = parseChatTimestamp(dateText);
        if (p.ts > 0 && (!bestTs || (p.hasTime && !bestHasTime && p.ts > bestTs))) {
          if (!bestHasTime) {
            bestTs = p.ts;
            bestHasTime = p.hasTime;
            bestRaw = dateText;
          }
        }
      }
      // 4) Chat filename timestamp (e.g. "2027-01-02@11h30m12s") — if same calendar day as date-only bestTs, upgrade with creation HH:mm until API last_mes arrives
      if (cleanId) {
        const fp = parseChatTimestamp(cleanId);
        if (fp.ts > 0) {
          if (!bestTs) {
            bestTs = fp.ts;
            bestHasTime = fp.hasTime;
            bestRaw = cleanId;
          } else if (!bestHasTime && fp.hasTime && new Date(fp.ts).toDateString() === new Date(bestTs).toDateString()) {
            bestTs = fp.ts;
            bestHasTime = true;
            bestRaw = cleanId;
          }
        }
      }
      const label = bestRaw ? formatRecTime(bestRaw) : (formatRecTime(dateText) || String(dateText || '').slice(0, 10));
      return { ts: bestTs, hasTime: bestHasTime, timeLabel: label };
    }

    function readNativeRecentChats(wp, c) {
      const nodes = Array.from(wp.querySelectorAll('.recentChat'));
      const chars = Array.isArray(c?.characters) ? c.characters : [];
      return nodes.map((el, idx) => {
        const avAttr = el.getAttribute('data-avatar') || el.dataset?.avatar || '';
        const fileAttr = el.getAttribute('data-file') || el.dataset?.file || '';
        const chNameEl = el.querySelector('.chatName, .chatNameContainer, .recentChatName');
        const msgEl = el.querySelector('.chatMessage, .chatMessageContainer');
        const dateEl = el.querySelector('.chatDate, .recentChatDate');
        const countEl = el.querySelector('.chatMessageCount, .chatCount, .fa-comments + span, .recentChatCount');
        const imgEl = el.querySelector('img');
        const rawTitle = (chNameEl?.textContent || '').trim();
        let chid = -1;
        let charObj = null;
        if (avAttr) {
          chid = chars.findIndex((ch) => ch && ch.avatar === avAttr);
          if (chid >= 0) charObj = chars[chid];
        }
        if (!charObj && imgEl?.src) {
          let decoded = imgEl.src;
          try { decoded = decodeURIComponent(imgEl.src); } catch (_) {}
          chid = chars.findIndex((ch) => ch && ch.avatar && decoded.includes(ch.avatar));
          if (chid >= 0) charObj = chars[chid];
        }
        if (!charObj && rawTitle) {
          chid = chars.findIndex((ch) => ch && ch.name && (rawTitle === ch.name || rawTitle.startsWith(ch.name + ' ') || rawTitle.startsWith(ch.name + '–') || rawTitle.startsWith(ch.name + '-')));
          if (chid >= 0) charObj = chars[chid];
        }
        const avatarFile = charObj?.avatar || avAttr || '';
        const cleanFileId = fileAttr ? strip(fileAttr) : '';
        const thumb = avatarFile ? resolveCharThumbUrl(c, avatarFile) : (imgEl?.src || '');
        const charName = charObj?.name || rawTitle.split(/\s*[–—-]\s*/)[0] || '未命名';
        const chatTitle = cleanFileId || (rawTitle || charName);
        const preview = (msgEl?.textContent || '').replace(/\s+/g, ' ').trim();
        const dateText = (dateEl?.getAttribute('title') || dateEl?.textContent || '').trim();
        let count = '';
        if (countEl) {
          const m = (countEl.textContent || '').match(/\d+/);
          if (m) count = m[0];
        } else {
          const commentIco = el.querySelector('.fa-comments, .fa-comment, .fa-message');
          const nextTxt = commentIco?.parentElement?.textContent || '';
          const m = nextTxt.match(/\d+/);
          if (m && Number(m[0]) < 1900) count = m[0];
        }
        const key = `${avatarFile || charName}::${fileAttr || chatTitle || idx}`;
        const best = resolveRowBestTimestamp(avatarFile, cleanFileId, dateText);
        return {
          key,
          nativeIdx: idx,
          el,
          chid,
          avatar: avatarFile,
          thumb,
          charName,
          title: chatTitle,
          preview: preview || '点击进入对话',
          time: best.timeLabel,
          ts: best.ts,
          hasTime: best.hasTime,
          count,
          fileId: cleanFileId,
          pinned: homeUI.pins.has(key),
        };
      });
    }

    async function fetchHomeCharChats(charObj) {
      if (!charObj?.avatar || typeof w.fetch !== 'function') return [];
      const x = current();
      try {
        const headers = x.c?.getRequestHeaders?.() || { 'Content-Type': 'application/json' };
        const res = await w.fetch('/api/characters/chats', {
          method: 'POST',
          headers,
          body: JSON.stringify({ avatar_url: charObj.avatar }),
        });
        if (!res.ok) return [];
        const raw = await res.json();
        const arr = Array.isArray(raw) ? raw : Object.values(raw || {});
        const list = arr.map((it, idx) => {
          const fid = strip(it?.file_name || it?.file_id || '');
          const key = `${charObj.avatar}::${fid}`;
          const rawDate = it?.last_mes || it?.file_name || '';
          const parsed = parseChatTimestamp(rawDate);
          if (fid && parsed.ts > 0) {
            homeUI.recentMetaMap.set(key, {
              ts: parsed.ts,
              hasTime: parsed.hasTime,
              rawDate,
              count: it?.chat_items ? String(it.chat_items) : '',
              preview: String(it?.mes || '').replace(/\s+/g, ' ').trim(),
            });
          }
          const best = resolveRowBestTimestamp(charObj.avatar, fid, rawDate);
          return {
            key,
            nativeIdx: idx,
            el: null,
            chid: (x.c?.characters || []).indexOf(charObj),
            avatar: charObj.avatar,
            thumb: resolveCharThumbUrl(x.c, charObj.avatar),
            charName: charObj.name || '未命名',
            title: fid || charObj.name || '未命名',
            preview: String(it?.mes || '').replace(/\s+/g, ' ').trim() || '点击进入对话',
            time: best.timeLabel,
            ts: best.ts,
            hasTime: best.hasTime,
            count: it?.chat_items ? String(it.chat_items) : '',
            fileId: fid,
            pinned: homeUI.pins.has(key),
          };
        }).filter((r) => r.fileId);
        homeUI.charChatsCache.set(charObj.avatar, list);
        return list;
      } catch (_) { return []; }
    }

    async function enrichHomeRecentTimestamps(recentItems, c) {
      if (dead || typeof w.fetch !== 'function') return;
      let updated = false;
      const nowMs = Date.now();
      // 1) Try /api/chats/recent once per 12s window
      if (!homeUI.recentFetching && nowMs - homeUI.recentFetchedAt > 12000) {
        homeUI.recentFetching = true;
        homeUI.recentFetchedAt = nowMs;
        try {
          const headers = c?.getRequestHeaders?.() || { 'Content-Type': 'application/json' };
          const res = await w.fetch('/api/chats/recent', { method: 'POST', headers, body: JSON.stringify({}) });
          if (res.ok) {
            const arr = await res.json();
            if (Array.isArray(arr)) {
              for (const it of arr) {
                const av = it?.avatar || '';
                const fid = strip(it?.file_name || it?.file_id || '');
                const rawDate = it?.last_mes || '';
                if (!av || !fid || !rawDate) continue;
                const p = parseChatTimestamp(rawDate);
                if (p.ts > 0) {
                  const mk = `${av}::${fid}`;
                  const old = homeUI.recentMetaMap.get(mk);
                  if (!old || old.ts !== p.ts || (!old.hasTime && p.hasTime)) {
                    homeUI.recentMetaMap.set(mk, { ts: p.ts, hasTime: p.hasTime, rawDate });
                    updated = true;
                  }
                }
              }
            }
          }
        } catch (_) {}
        homeUI.recentFetching = false;
      }

      // 2) For any visible recent row still missing HH:mm time component, fetch its character's chats once
      const missingAvatars = [];
      for (const r of recentItems) {
        if (r.avatar && r.fileId && !r.hasTime && !homeUI.charChatsCache.has(r.avatar) && !homeUI.fetchingChars.has(r.avatar)) {
          if (!missingAvatars.includes(r.avatar)) missingAvatars.push(r.avatar);
        }
      }
      if (missingAvatars.length) {
        const chars = Array.isArray(c?.characters) ? c.characters : [];
        await Promise.all(missingAvatars.slice(0, 6).map(async (av) => {
          homeUI.fetchingChars.add(av);
          try {
            const chObj = chars.find((ch) => ch && ch.avatar === av) || { avatar: av, name: '' };
            const list = await fetchHomeCharChats(chObj);
            if (list.length) updated = true;
          } finally {
            homeUI.fetchingChars.delete(av);
          }
        }));
      }

      if (updated && !dead) {
        const curWp = d.querySelector('#chat > .welcomePanel');
        if (curWp && isVisibleWelcomePanel(curWp)) renderWelcomeHome(curWp);
      }
    }

    function renderWelcomeHome(wp) {
      if (!wp || dead) return;
      const x = current(), c = x.c;
      const chars = (Array.isArray(c?.characters) ? c.characters : [])
        .map((ch, chid) => ch ? ({
          chid,
          name: ch.name || '未命名',
          avatar: ch.avatar || '',
          thumb: ch.avatar ? resolveCharThumbUrl(c, ch.avatar) : '',
          lastChat: Number(ch.date_last_chat || ch.date_added || 0),
        }) : null)
        .filter(Boolean);

      const recentItems = readNativeRecentChats(wp, c);
      if (recentItems.length) enrichHomeRecentTimestamps(recentItems, c);
      const charMaxTs = new Map();
      const recentRank = new Map();
      recentItems.forEach((r, i) => {
        if (r.avatar) {
          if (!recentRank.has(r.avatar)) recentRank.set(r.avatar, i);
          if ((r.ts || 0) > (charMaxTs.get(r.avatar) || 0)) charMaxTs.set(r.avatar, r.ts || 0);
        }
      });
      chars.sort((a, b) => {
        const ta = Math.max(charMaxTs.get(a.avatar) || 0, a.lastChat || 0);
        const tb = Math.max(charMaxTs.get(b.avatar) || 0, b.lastChat || 0);
        if (tb !== ta) return tb - ta;
        const ra = recentRank.has(a.avatar) ? recentRank.get(a.avatar) : 99999;
        const rb = recentRank.has(b.avatar) ? recentRank.get(b.avatar) : 99999;
        return ra - rb;
      });

      const activeChar = homeUI.filter !== 'all' ? chars.find((ch) => ch.avatar === homeUI.filter) : null;
      if (activeChar && !homeUI.charChatsCache.has(activeChar.avatar)) {
        const rawCh = c?.characters?.[activeChar.chid];
        if (rawCh) {
          homeUI.charChatsCache.set(activeChar.avatar, recentItems.filter((r) => r.avatar === activeChar.avatar));
          fetchHomeCharChats(rawCh).then(() => {
            const curWp = d.querySelector('#chat > .welcomePanel');
            if (curWp) renderWelcomeHome(curWp);
          });
        }
      }

      let rows = activeChar
        ? (homeUI.charChatsCache.get(activeChar.avatar) || recentItems.filter((r) => r.avatar === activeChar.avatar))
        : recentItems.slice();

      rows = rows.map((r) => ({ ...r, pinned: homeUI.pins.has(r.key) }));
      const q = homeUI.query.trim().toLowerCase();
      if (q) {
        rows = rows.filter((r) => `${r.charName} ${r.title} ${r.preview}`.toLowerCase().includes(q));
      }
      rows.sort((a, b) => {
        const pinDiff = Number(b.pinned) - Number(a.pinned);
        if (pinDiff !== 0) return pinDiff;
        const tsDiff = (b.ts || 0) - (a.ts || 0);
        if (tsDiff !== 0) return tsDiff;
        return (a.nativeIdx ?? 0) - (b.nativeIdx ?? 0);
      });

      let box = wp.querySelector(':scope > .gm-home-messages');
      if (!box) {
        box = d.createElement('div');
        box.className = 'gm-home-messages';
        wp.prepend(box);
      }

      const menuSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h12"/></svg>`;
      const searchSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/></svg>`;
      const plusSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>`;
      const pinSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 4.2 19.8 9.5l-1.8 1.8-3 .5-2.8 2.8.5 3-1.4 1.4-3.8-3.8-3.5 3.5-.8-.8 3.5-3.5-3.8-3.8 1.4-1.4 3 .5 2.8-2.8.5-3z"/></svg>`;
      const renameSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M16.5 3.8a2.1 2.1 0 0 1 3 3L8.2 18.1 4 19.5l1.4-4.2z"/><path d="M14 6.3 17.7 10"/></svg>`;
      const delSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 7h15"/><path d="M9.5 7V4.8c0-.7.6-1.3 1.3-1.3h2.4c.7 0 1.3.6 1.3 1.3V7"/><path d="M6.8 7l.9 12.2c.1.9.8 1.6 1.7 1.6h5.2c.9 0 1.6-.7 1.7-1.6L17.2 7"/><path d="M10 11.2v5.6M14 11.2v5.6"/></svg>`;
      const closeSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>`;

      const expandedKey = homeUI.sheetTarget?.key || '';

      box.innerHTML = `
        <div class="gmh-topbar">
          <button type="button" class="gmh-icon-btn" data-gmh-menu aria-label="打开菜单">${menuSvg}</button>
          <span class="gmh-spacer"></span>
          <button type="button" class="gmh-icon-btn" data-gmh-search-tog aria-label="搜索聊天">${searchSvg}</button>
        </div>
        ${homeUI.searchOpen || homeUI.query ? `
          <div class="gmh-search-wrap">
            <input type="search" class="gmh-search-inp" data-gmh-q value="${escHtml(homeUI.query)}" placeholder="搜索角色或聊天内容..." />
          </div>
        ` : ''}
        <div class="gmh-stories" role="list">
          <button type="button" class="gmh-story gmh-story-add" data-gmh-add-char>
            <span class="gmh-story-ring dashed">${plusSvg}</span>
            <span class="gmh-story-name">新建角色</span>
          </button>
          ${chars.map((ch) => `
            <button type="button" class="gmh-story" data-gmh-new-chat="${ch.chid}" title="与 ${escHtml(ch.name)} 新建聊天">
              <span class="gmh-story-ring">${ch.thumb ? `<img src="${escHtml(ch.thumb)}" alt="" loading="lazy" onerror="this.remove()" />` : `<span>${escHtml(Array.from(ch.name)[0] || '·')}</span>`}</span>
              <span class="gmh-story-name">${escHtml(ch.name)}</span>
            </button>
          `).join('')}
        </div>
        <div class="gmh-sec-title">Chats</div>
        <div class="gmh-pills" role="tablist">
          <button type="button" class="gmh-pill ${homeUI.filter === 'all' ? 'on' : ''}" data-gmh-filter="all">All</button>
          ${chars.slice(0, 24).map((ch) => `
            <button type="button" class="gmh-pill ${homeUI.filter === ch.avatar ? 'on' : ''}" data-gmh-filter="${escHtml(ch.avatar)}">${escHtml(ch.name)}</button>
          `).join('')}
        </div>
        <div class="gmh-list">
          ${rows.map((r, i) => {
            const isExp = expandedKey && expandedKey === r.key;
            const isPinnedRow = homeUI.pins.has(r.key) || !!r.pinned;
            return `
            <div class="gmh-item-wrap">
              <div class="gmh-row ${r.pinned ? 'pinned' : ''}" data-gmh-row="${i}">
                <button type="button" class="gmh-av" data-gmh-av="${i}" title="管理此对话">
                  ${r.thumb ? `<img src="${escHtml(r.thumb)}" alt="" loading="lazy" onerror="this.remove()" />` : `<span>${escHtml(Array.from(r.charName)[0] || '·')}</span>`}
                </button>
                <button type="button" class="gmh-row-main" data-gmh-open="${i}">
                  <span class="gmh-row-mid">
                    <span class="gmh-row-name">${escHtml(homeUI.filter === 'all' ? r.charName : r.title)}</span>
                    <span class="gmh-row-sub">${escHtml(r.preview)}</span>
                  </span>
                  <span class="gmh-row-right">
                    <span class="gmh-row-time">${escHtml(r.time)}</span>
                    ${r.pinned
                      ? `<span class="gmh-row-pin" aria-label="已置顶">${pinSvg}</span>`
                      : (r.count ? `<span class="gmh-row-badge">${escHtml(r.count)}</span>` : '')}
                  </span>
                </button>
              </div>
              ${isExp ? `
                <div class="gmh-inline-menu">
                  <button type="button" class="gmh-sheet-item" data-gmh-act="pin">
                    <span class="gmh-sheet-ico">${pinSvg}</span>
                    <span class="gmh-sheet-txt">
                      <span class="gmh-sheet-title">${isPinnedRow ? '取消置顶' : '置顶聊天'}</span>
                      <span class="gmh-sheet-desc">${isPinnedRow ? '取消固定在对话列表顶部' : '将此段对话固定在列表最上方'}</span>
                    </span>
                  </button>
                  <button type="button" class="gmh-sheet-item" data-gmh-act="rename">
                    <span class="gmh-sheet-ico">${renameSvg}</span>
                    <span class="gmh-sheet-txt">
                      <span class="gmh-sheet-title">重命名聊天</span>
                      <span class="gmh-sheet-desc">修改当前对话记录的显示名称</span>
                    </span>
                  </button>
                  <button type="button" class="gmh-sheet-item danger" data-gmh-act="delete">
                    <span class="gmh-sheet-ico">${delSvg}</span>
                    <span class="gmh-sheet-txt">
                      <span class="gmh-sheet-title">删除聊天</span>
                      <span class="gmh-sheet-desc">永久删除这条聊天记录，操作不可恢复</span>
                    </span>
                  </button>
                </div>
              ` : ''}
            </div>
          `;
          }).join('') || `<div class="gmh-empty">${activeChar ? `${escHtml(activeChar.name)} 暂无聊天记录` : '暂无最近聊天，点击上方角色头像即可开启新对话'}</div>`}
        </div>
      `;

      const qInp = box.querySelector('[data-gmh-q]');
      if (qInp) {
        qInp.oninput = () => {
          homeUI.query = qInp.value;
          const pos = qInp.selectionStart ?? homeUI.query.length;
          renderWelcomeHome(wp);
          const nextInp = wp.querySelector('[data-gmh-q]');
          if (nextInp) { nextInp.focus(); nextInp.setSelectionRange(pos, pos); }
        };
      }

      const findLiveRecentRow = (target) => {
        if (target.el && wp.contains(target.el)) return target.el;
        const allNative = Array.from(wp.querySelectorAll('.recentChat'));
        if (target.nativeIdx >= 0 && allNative[target.nativeIdx]) return allNative[target.nativeIdx];
        if (target.fileId) {
          const hit = allNative.find((el) => (el.getAttribute('data-file') || el.dataset?.file || '').includes(target.fileId));
          if (hit) return hit;
        }
        return null;
      };
      const clickNativeRowAction = (rowEl, kind) => {
        if (!rowEl || kind === 'pin') return false;
        const map = {
          rename: '.renameChat, .renameChatButton, .recentChatRename, [class*="rename" i], [title*="重命名"], [title*="Rename" i], [data-i18n*="rename" i], .fa-pen-to-square, .fa-edit, .fa-pen',
          delete: '.deleteChat, .deleteChatButton, .recentChatDelete, [class*="delete" i], [class*="remove" i], [title*="删除"], [title*="Delete" i], [data-i18n*="delete" i], .fa-trash, .fa-trash-can',
        };
        const btn = rowEl.querySelector(map[kind]);
        if (!btn) return false;
        const hit = btn.closest('button, a, .menu_button, .interactable');
        const clickable = (hit && hit !== rowEl && !hit.classList.contains('recentChat')) ? hit : btn;
        clickable.dispatchEvent(new w.MouseEvent('click', { bubbles: false, cancelable: true }));
        return true;
      };

      const lockHomeScrollDuringPopup = () => {
        const chatEl = d.getElementById('chat');
        if (!chatEl) return () => {};
        const savedY = chatEl.scrollTop;
        let released = false;
        root.setAttribute('data-grid-scroll-lock', '');
        const keep = () => {
          if (!released && chatEl.scrollTop !== savedY) chatEl.scrollTop = savedY;
        };
        chatEl.addEventListener('scroll', keep, { passive: true });
        w.visualViewport?.addEventListener('resize', keep);
        let sawPopup = false;
        const release = () => {
          if (released) return;
          released = true;
          root.removeAttribute('data-grid-scroll-lock');
          chatEl.removeEventListener('scroll', keep);
          w.visualViewport?.removeEventListener('resize', keep);
          w.clearInterval(poll);
          w.clearTimeout(guard);
          w.requestAnimationFrame(() => {
            chatEl.scrollTop = savedY;
            w.setTimeout(() => { chatEl.scrollTop = savedY; }, 80);
          });
        };
        const hasPopup = () => Boolean(
          d.querySelector('dialog.popup[open], .popup:not(dialog):not([style*="display: none"]):not([style*="display:none"]), #dialogue_popup:not([style*="display: none"]):not([style*="display:none"])'),
        );
        const poll = w.setInterval(() => {
          keep();
          if (hasPopup()) sawPopup = true;
          else if (sawPopup) release();
        }, 90);
        const guard = w.setTimeout(release, 60000);
        return release;
      };

      box.onclick = async (e) => {
        const t = e.target;
        if (t.closest('[data-gmh-menu]')) {
          setOpenMenu(openMenu ? '' : (lastOpenMenu || 'preset'));
          return;
        }
        if (t.closest('[data-gmh-search-tog]')) {
          homeUI.searchOpen = !homeUI.searchOpen;
          if (!homeUI.searchOpen) homeUI.query = '';
          renderWelcomeHome(wp);
          if (homeUI.searchOpen) w.requestAnimationFrame(() => wp.querySelector('[data-gmh-q]')?.focus());
          return;
        }
        if (t.closest('[data-gmh-add-char]')) {
          const btn = d.getElementById('rm_button_create') || d.getElementById('character_import_file');
          if (btn) btn.click();
          else setOpenMenu('char', 2);
          return;
        }
        const newChatBtn = t.closest('[data-gmh-new-chat]');
        if (newChatBtn) {
          const chid = Number(newChatBtn.dataset.gmhNewChat);
          if (Number.isFinite(chid) && chid >= 0) {
            try {
              if (typeof c?.selectCharacterById === 'function') await c.selectCharacterById(chid, { switchMenu: false });
              else d.querySelector(`.character_select[chid="${chid}"]`)?.click();
              if (typeof c?.doNewChat === 'function') await c.doNewChat({ deleteCurrentChat: false });
              else d.getElementById('option_start_new_chat')?.click();
            } catch (_) {}
          }
          return;
        }
        const fltBtn = t.closest('[data-gmh-filter]');
        if (fltBtn) {
          homeUI.filter = fltBtn.dataset.gmhFilter || 'all';
          homeUI.sheetTarget = null;
          renderWelcomeHome(wp);
          return;
        }
        const avBtn = t.closest('[data-gmh-av]');
        if (avBtn) {
          e.stopPropagation();
          const idx = Number(avBtn.dataset.gmhAv);
          const row = rows[idx];
          if (row) {
            homeUI.sheetTarget = (homeUI.sheetTarget?.key === row.key) ? null : row;
            renderWelcomeHome(wp);
          }
          return;
        }
        const openBtn = t.closest('[data-gmh-open]');
        if (openBtn) {
          const idx = Number(openBtn.dataset.gmhOpen);
          const row = rows[idx];
          if (!row) return;
          const liveEl = findLiveRecentRow(row);
          if (liveEl) {
            liveEl.click();
          } else if (row.chid >= 0 && row.fileId) {
            try {
              if (typeof c?.selectCharacterById === 'function') await c.selectCharacterById(row.chid, { switchMenu: false });
              await c?.openCharacterChat?.(row.fileId);
            } catch (_) {}
          }
          return;
        }
        const actBtn = t.closest('[data-gmh-act]');
        if (actBtn && homeUI.sheetTarget) {
          e.stopPropagation();
          const act = actBtn.dataset.gmhAct;
          const target = homeUI.sheetTarget;
          homeUI.sheetTarget = null;
          const liveEl = findLiveRecentRow(target);
          if (act === 'pin') {
            if (homeUI.pins.has(target.key)) homeUI.pins.delete(target.key);
            else homeUI.pins.add(target.key);
            saveHomePins();
            renderWelcomeHome(wp);
          } else if (act === 'rename') {
            const releaseLock = lockHomeScrollDuringPopup();
            const clicked = clickNativeRowAction(liveEl, 'rename');
            if (!clicked) {
              if (target.avatar && target.fileId) {
                const nextName = w.prompt('输入新的聊天名称', target.fileId);
                if (nextName && nextName.trim() && nextName.trim() !== target.fileId) {
                  try {
                    const headers = c?.getRequestHeaders?.() || { 'Content-Type': 'application/json' };
                    const res = await w.fetch('/api/chats/rename', {
                      method: 'POST',
                      headers,
                      body: JSON.stringify({ is_group: false, avatar_url: target.avatar, original_file: `${target.fileId}.jsonl`, renamed_file: `${nextName.trim()}.jsonl` }),
                    });
                    if (res.ok) homeUI.charChatsCache.delete(target.avatar);
                  } catch (_) {}
                }
              }
              releaseLock();
            }
            w.setTimeout(() => scheduleWelcomeHome(), 220);
          } else if (act === 'delete') {
            const clicked = clickNativeRowAction(liveEl, 'delete');
            if (!clicked && target.avatar && target.fileId && w.confirm(`确定删除聊天「${target.fileId}」吗？`)) {
              try {
                const headers = c?.getRequestHeaders?.() || { 'Content-Type': 'application/json' };
                const res = await w.fetch('/api/chats/delete', {
                  method: 'POST',
                  headers,
                  body: JSON.stringify({ chatfile: `${target.fileId}.jsonl`, avatar_url: target.avatar }),
                });
                if (res.ok) homeUI.charChatsCache.delete(target.avatar);
              } catch (_) {}
            }
            w.setTimeout(() => scheduleWelcomeHome(), 180);
          }
          return;
        }
        // Clicking anywhere else closes open inline menu
        if (homeUI.sheetTarget && !t.closest('.gmh-inline-menu')) {
          homeUI.sheetTarget = null;
          renderWelcomeHome(wp);
        }
      };
    }

    function isVisibleWelcomePanel(wp) {
      if (!wp || !wp.isConnected) return false;
      const cs = w.getComputedStyle(wp);
      if (cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0') return false;
      const parentCs = wp.parentElement ? w.getComputedStyle(wp.parentElement) : null;
      if (parentCs && (parentCs.display === 'none' || parentCs.visibility === 'hidden')) return false;
      return true;
    }

    function syncWelcomeHomeNow() {
      if (dead) return;
      w.clearTimeout(homeSyncTimer);
      const wp = d.querySelector('#chat > .welcomePanel');
      const visible = isVisibleWelcomePanel(wp);
      const wasHome = root.hasAttribute('data-grid-home');
      if (!visible) {
        if (wasHome) {
          host.removeAttribute('home-screen');
          root.removeAttribute('data-grid-home');
          syncSystemTint();
          syncBackdrop(true);
        }
        return;
      }
      let ok = false;
      try {
        renderWelcomeHome(wp);
        ok = Boolean(wp.querySelector(':scope > .gm-home-messages'));
      } catch (err) {
        console.error('[Grid Minimal] renderWelcomeHome failed:', err);
        ok = false;
      }
      host.toggleAttribute('home-screen', ok);
      root.toggleAttribute('data-grid-home', ok);
      if (ok !== wasHome) {
        syncSystemTint();
        syncBackdrop(true);
      }
    }

    function scheduleWelcomeHome() {
      if (dead) return;
      const wp = d.querySelector('#chat > .welcomePanel');
      // Zero-flash path: if entering or leaving Home screen, apply synchronously before next browser paint!
      const shouldBeHome = isVisibleWelcomePanel(wp);
      const mounted = Boolean(wp?.querySelector(':scope > .gm-home-messages'));
      if (shouldBeHome !== root.hasAttribute('data-grid-home') || (shouldBeHome && !mounted)) {
        syncWelcomeHomeNow();
        return;
      }
      w.clearTimeout(homeSyncTimer);
      homeSyncTimer = w.setTimeout(syncWelcomeHomeNow, 24);
    }

    let chatHomeObs = null;
    function watchWelcomeHome() {
      if (chatHomeObs) chatHomeObs.disconnect();
      const chatEl = d.getElementById('chat');
      if (!chatEl) {
        if (d.body) {
          chatHomeObs = new w.MutationObserver(() => {
            if (d.getElementById('chat')) watchWelcomeHome();
          });
          chatHomeObs.observe(d.body, { childList: true, subtree: true });
        }
        return;
      }
      chatHomeObs = new w.MutationObserver((muts) => {
        for (const m of muts) {
          if (m.target?.closest?.('.gm-home-messages')) continue;
          scheduleWelcomeHome();
          break;
        }
      });
      chatHomeObs.observe(chatEl, { childList: true, subtree: true });
      syncWelcomeHomeNow();
    }

    /* --- MODULE 10: TT 阅读位置保护（合并「删除消息保持位置」+「上滑加载历史消息防乱跳锚定」）--- */
    let disposeScrollGuardFn = null;
    function syncScrollGuard() {
      if (disposeScrollGuardFn) {
        disposeScrollGuardFn();
        disposeScrollGuardFn = null;
      }
      if (dead || !cfg.scrollGuard) return;
      try { w.__ttKeepDeletePositionV1?.(); } catch (_) {}

      // 1) 删除消息保持阅读位置（完整兼容 TauriTavern 2.4.0）
      let stopDel;
      function onDeleteMenu(event) {
        stopDel?.();
        if (!event.target?.closest?.('#option_delete_mes')) return;
        const chat = d.getElementById('chat');
        const bar = d.getElementById('dialogue_del_mes');
        if (!chat || !bar || bar.getClientRects().length || !chat.clientHeight) return;

        const bounds = chat.getBoundingClientRect();
        const mid = (bounds.top + bounds.bottom) / 2;
        const rows = chat.querySelectorAll('.mes[mesid]');
        let anchor, offset, best = Infinity;
        for (let i = rows.length - 1; i >= 0; --i) {
          const row = rows[i];
          const r = row.getBoundingClientRect();
          if (!r.height || r.top >= bounds.bottom) continue;
          if (r.bottom <= bounds.top) break;
          const distance = Math.max(0, r.top - mid, mid - r.bottom);
          if (distance < best) {
            anchor = row;
            offset = r.top - bounds.top;
            best = distance;
          }
          if (!best) break;
        }
        if (!anchor) return;
        const id = anchor.getAttribute('mesid');
        const atEnd = chat.scrollHeight - chat.scrollTop - chat.clientHeight <= 3;
        const controller = new w.AbortController();
        const opt = { capture: true, passive: true, signal: controller.signal };
        let active = false, frame = 0;
        const observer = new w.MutationObserver(sync);
        let timeout = w.setTimeout(cancel, 1500);
        stopDel = cancel;

        function cancel() {
          controller.abort();
          observer.disconnect();
          w.clearTimeout(timeout);
          w.cancelAnimationFrame(frame);
          if (stopDel === cancel) stopDel = undefined;
        }
        function valid() {
          return !controller.signal.aborted && chat.isConnected && chat.contains(anchor)
            && anchor.getAttribute('mesid') === id && bar.getClientRects().length;
        }
        function restore() {
          if (!valid()) return cancel();
          const delta = atEnd ? chat.scrollHeight - chat.clientHeight - chat.scrollTop
            : anchor.getBoundingClientRect().top - chat.getBoundingClientRect().top - offset;
          if (Math.abs(delta) > 1) chat.scrollTop += delta;
        }
        function queue() {
          if (!frame) frame = w.requestAnimationFrame(() => { frame = 0; restore(); });
        }
        function sync() {
          if (!valid()) return cancel();
          if (active) return;
          active = true;
          w.clearTimeout(timeout);
          timeout = w.setTimeout(cancel, 550);
          chat.addEventListener('scroll', queue, opt);
          w.visualViewport?.addEventListener('resize', queue, opt);
          restore();
          w.queueMicrotask(restore);
          queue();
        }
        function onFocus(e) {
          if (active || !e.target?.matches?.('.del_checkbox') || !chat.contains(e.target)) return;
          sync();
          if (!active) return;
          const r = e.target.getBoundingClientRect();
          const b = chat.getBoundingClientRect();
          if (r.bottom > b.top && r.top < b.bottom) return;
          const box = anchor.querySelector('.del_checkbox');
          const rect = box?.getBoundingClientRect();
          if (rect && rect.top >= b.top && rect.bottom <= b.bottom) {
            box.focus({ preventScroll: true });
          } else {
            e.target.blur();
          }
        }
        observer.observe(bar, { attributes: true, attributeFilter: ['style', 'class', 'hidden'] });
        w.addEventListener('focus', onFocus, opt);
        for (const name of ['pointerdown', 'touchstart', 'wheel', 'keydown', 'pagehide']) {
          w.addEventListener(name, cancel, opt);
        }
      }

      // 2) 历史消息前方插入防跳动保护（仅在顶部显式插入更早楼层时补偿，绝不干扰正常手动滑动！）
      const chat = d.getElementById('chat');
      let prepMutObs = null;
      let prevFirstMesId = null;
      let prevScrollH = 0;

      function readFirstMesId() {
        const first = chat?.querySelector(':scope > .mes[mesid]');
        if (!first) return null;
        const n = Number(first.getAttribute('mesid'));
        return Number.isFinite(n) ? n : null;
      }

      function onPrependScroll() {
        if (!chat) return;
        prevScrollH = chat.scrollHeight;
        prevFirstMesId = readFirstMesId();
      }

      if (chat) {
        prevScrollH = chat.scrollHeight;
        prevFirstMesId = readFirstMesId();
        chat.addEventListener('scroll', onPrependScroll, { passive: true });
        prepMutObs = new w.MutationObserver((muts) => {
          let hasChildAdd = false;
          for (const m of muts) {
            if (m.type === 'childList' && m.addedNodes.length) { hasChildAdd = true; break; }
          }
          if (!hasChildAdd) return;
          const nextFirst = readFirstMesId();
          const nextH = chat.scrollHeight;
          // 仅当顶部插入了更小楼层号（即点击「载入更多」或向上加载早期消息）且用户不在底部时做单次差值补偿
          if (
            prevFirstMesId !== null &&
            nextFirst !== null &&
            nextFirst < prevFirstMesId &&
            nextH > prevScrollH + 20 &&
            (nextH - chat.scrollTop - chat.clientHeight) > 120 &&
            chat.scrollTop < 180
          ) {
            const diff = nextH - prevScrollH;
            if (diff > 0 && diff < 12000) chat.scrollTop += diff;
          }
          prevFirstMesId = nextFirst;
          prevScrollH = chat.scrollHeight;
        });
        prepMutObs.observe(chat, { childList: true, subtree: false });
      }

      w.addEventListener('click', onDeleteMenu, true);

      disposeScrollGuardFn = () => {
        stopDel?.();
        w.removeEventListener('click', onDeleteMenu, true);
        prepMutObs?.disconnect();
        if (chat) chat.removeEventListener('scroll', onPrependScroll);
      };
    }

    /* --- MODULE 11: 底栏手势隐藏/呼出 & 极简系正文点击显隐控制 --- */
    let disposeInputGestureFn = null;
    function syncInputGesture() {
      if (disposeInputGestureFn) {
        disposeInputGestureFn();
        disposeInputGestureFn = null;
      }
      if (dead || !cfg.inputGesture) {
        root.removeAttribute('data-grid-input-hidden');
        return;
      }
      let sy = 0, sx = 0, mode = '';
      const onStart = (e) => {
        const t = e.touches?.[0];
        if (!t) return;
        const vh = w.visualViewport?.height || w.innerHeight;
        const inForm = Boolean(e.target?.closest?.('#form_sheld'));
        const nearBottom = t.clientY >= vh - 78;
        if (inForm && !root.hasAttribute('data-grid-input-hidden')) {
          mode = 'hide'; sy = t.clientY; sx = t.clientX;
        } else if (nearBottom && root.hasAttribute('data-grid-input-hidden')) {
          mode = 'show'; sy = t.clientY; sx = t.clientX;
        } else {
          mode = '';
        }
      };
      const onEnd = (e) => {
        if (!mode) return;
        const t = e.changedTouches?.[0];
        if (!t) { mode = ''; return; }
        const dy = t.clientY - sy, dx = t.clientX - sx;
        if (Math.abs(dy) > Math.abs(dx) * 1.15) {
          if (mode === 'hide' && dy > 26) {
            root.setAttribute('data-grid-input-hidden', '1');
            d.getElementById('send_textarea')?.blur?.();
          } else if (mode === 'show' && dy < -22) {
            root.removeAttribute('data-grid-input-hidden');
          }
        }
        mode = '';
      };
      d.addEventListener('touchstart', onStart, { passive: true });
      d.addEventListener('touchend', onEnd, { passive: true });
      d.addEventListener('touchcancel', () => { mode = ''; }, { passive: true });
      disposeInputGestureFn = () => {
        d.removeEventListener('touchstart', onStart);
        d.removeEventListener('touchend', onEnd);
      };
    }

    function onMinimalMesTap(e) {
      if (dead || root.getAttribute('data-grid-chat') !== 'minimal') return;
      if (e.target?.closest?.('button, a, input, textarea, select, .mes_buttons, .mes_edit_buttons, .swipe_left, .swipe_right')) return;
      const mes = e.target?.closest?.('#chat > .mes:not(.smallSysMes)');
      if (!mes) return;
      mes.querySelectorAll('.mesAvatarWrapper > :not(.avatar)').forEach((el) => {
        const txt = (el.textContent || '').trim();
        el.toggleAttribute('data-gm-blank', !txt || txt === '0s' || txt === '0.0s');
      });
      const wasOpen = mes.classList.contains('gm-min-reveal');
      d.querySelectorAll('#chat > .mes.gm-min-reveal').forEach((n) => n.classList.remove('gm-min-reveal'));
      if (!wasOpen) mes.classList.add('gm-min-reveal');
    }

    let placeholderObs = null;
    function syncSendPlaceholder() {
      const sendTa = d.getElementById('send_textarea');
      if (!sendTa) return;
      if (!sendTa.dataset.gmOrigPh) sendTa.dataset.gmOrigPh = sendTa.getAttribute('placeholder') || '';
      const want = cfg.inputStyle === 'podcast'
        ? '첫 눈 My lover'
        : cfg.inputStyle === 'minimal'
          ? 'Type here'
          : 'Send a message...';
      if (sendTa.getAttribute('placeholder') !== want) sendTa.setAttribute('placeholder', want);
    }

    function watchSendPlaceholder() {
      if (placeholderObs) placeholderObs.disconnect();
      const sendTa = d.getElementById('send_textarea');
      if (!sendTa) return;
      syncSendPlaceholder();
      placeholderObs = new w.MutationObserver(() => {
        if (!dead) syncSendPlaceholder();
      });
      placeholderObs.observe(sendTa, { attributes: true, attributeFilter: ['placeholder'] });
    }

    function initTT() {
      const safeRun = (fn) => {
        try { fn(); } catch (err) { console.error('[Grid Minimal] init step failed:', err); }
      };
      safeRun(initRail);
      safeRun(initIslandAndCC);
      safeRun(watchCustomStyleShield);
      safeRun(installPanel);
      safeRun(configureOptions);
      safeRun(watchDrawers);
      safeRun(watchWelcomeHome);
      safeRun(watchSendPlaceholder);
      safeRun(syncScrollGuard);
      safeRun(syncInputGesture);
      d.addEventListener('click', onMinimalMesTap, false);
      safeRun(() => refreshBar(false));
      safeRun(clearance);
      const meta = d.querySelector('meta[name="theme-color"]'),
        old = meta?.content;
      holder?.addEventListener('click', beforeToggle, true);
      d.addEventListener('keydown', onEscape);
      d.addEventListener('visibilitychange', activity);
      motion.addEventListener?.('change', updateOptions);
      unsub.push(() => {
        freePrevious();
        if (disposeScrollGuardFn) { disposeScrollGuardFn(); disposeScrollGuardFn = null; }
        if (disposeInputGestureFn) { disposeInputGestureFn(); disposeInputGestureFn = null; }
        if (placeholderObs) { placeholderObs.disconnect(); placeholderObs = null; }
        d.removeEventListener('click', onMinimalMesTap, false);
        root.removeAttribute('data-grid-generating');
        root.removeAttribute('data-grid-input-hidden');
        root.removeAttribute('data-grid-home');
        root.removeAttribute('data-grid-scroll-lock');
        host.removeAttribute('home-screen');
        if (chatHomeObs) { chatHomeObs.disconnect(); chatHomeObs = null; }
        w.clearTimeout(homeSyncTimer);
        d.querySelectorAll('.gm-home-messages').forEach((n) => n.remove());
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
    const fresh = (version, x) => !dead && (libOpen || openMenu === 'records') && pending === version && current().token === x.token;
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
      if (!cfg.archive || d.hidden || (!libOpen && openMenu !== 'records')) return;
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
      const seriesSeg = $('#seg-series');
      if (seriesSeg) {
        const isSnowSeries = cfg.chatStyle === 'snow' && cfg.islandStyle === 'podcast' && cfg.inputStyle === 'podcast';
        const isMinSeries = cfg.chatStyle === 'minimal' && cfg.islandStyle === 'minimal' && cfg.inputStyle === 'minimal';
        const isDefSeries = cfg.chatStyle === 'bubble' && cfg.islandStyle === 'classic' && cfg.inputStyle === 'float';
        seriesSeg.querySelectorAll('button').forEach((b) => {
          b.classList.toggle('active',
            (b.dataset.series === 'snow' && isSnowSeries) ||
            (b.dataset.series === 'minimal' && isMinSeries) ||
            (b.dataset.series === 'default' && isDefSeries)
          );
        });
      }
      if ($('#val-islandHeight')) $('#val-islandHeight').textContent = Math.round(cfg.islandHeight || 68) + '%';
      if ($('#rng-islandHeight')) $('#rng-islandHeight').value = cfg.islandHeight || 68;
      shadow.querySelectorAll('[data-isl-h]').forEach((b) => b.classList.toggle('active', Number(b.dataset.islH) === Math.round(cfg.islandHeight || 68)));
      $('#val-avatarSize').textContent = cfg.avatarSize + 'px';
      $('#rng-avatarSize').value = cfg.avatarSize;
      $('#val-chatSize').textContent = cfg.chatSize + 'px';
      $('#rng-chatSize').value = cfg.chatSize;
      $('#val-chatLh').textContent = Number(cfg.chatLh).toFixed(2);
      $('#rng-chatLh').value = cfg.chatLh;
      if ($('#val-chatWidth')) $('#val-chatWidth').textContent = cfg.chatWidth + '%';
      if ($('#rng-chatWidth')) $('#rng-chatWidth').value = cfg.chatWidth;
      if ($('#val-chatParaGap')) $('#val-chatParaGap').textContent = Number(cfg.chatParaGap).toFixed(2) + 'em';
      if ($('#rng-chatParaGap')) $('#rng-chatParaGap').value = cfg.chatParaGap;
      if ($('#val-chatMesGap')) $('#val-chatMesGap').textContent = cfg.chatMesGap + 'px';
      if ($('#rng-chatMesGap')) $('#rng-chatMesGap').value = cfg.chatMesGap;
      if ($('#val-chatLetterSpace')) $('#val-chatLetterSpace').textContent = Number(cfg.chatLetterSpace).toFixed(2) + 'em';
      if ($('#rng-chatLetterSpace')) $('#rng-chatLetterSpace').value = cfg.chatLetterSpace;
      $('#btn-qtFollow')?.classList.toggle('active', cfg.qtSizeFollow);
      if ($('#val-qtSize')) $('#val-qtSize').textContent = cfg.qtSizeFollow ? '跟随' : cfg.qtSize + 'px';
      if ($('#rng-qtSize')) {
        $('#rng-qtSize').value = cfg.qtSize;
        $('#rng-qtSize').disabled = cfg.qtSizeFollow;
      }
      $('#btn-qtItalic')?.classList.toggle('active', cfg.qtItalic);
      if ($('#row-qtBg')) $('#row-qtBg').style.display = cfg.qtPreset === 'pill' ? 'flex' : 'none';
      syncColorGroup('chatColor', 'chatColorMode', 'chatColorDay', 'chatColorNight', isDay);
      syncColorGroup('qtColor', 'qtColorMode', 'qtColorDay', 'qtColorNight', isDay);
      syncColorGroup('qtBg', 'qtBgMode', 'qtBgDay', 'qtBgNight', isDay);
      // Sync collapsible accordion summary badges
      const topLabels = { classic: '经典双行', compact: '极简双头像', podcast: '播客极简', minimal: '极简联络', duoglass: '双钮浮璃' };
      const inpLabels = { float: '悬浮胶囊', dock: '底部贴合', podcast: '播客胶囊', minimal: '极简输入' };
      const chatLabels = { bubble: '气泡卡片', snow: '初雪渐隐', minimal: '极简气泡' };
      const qtLabels = { pill: '胶囊底色', threads: '虚线着重', pure: '纯净高亮', outline: '细线描边' };
      const isSnowS = cfg.chatStyle === 'snow' && cfg.islandStyle === 'podcast' && cfg.inputStyle === 'podcast';
      const isMinS = cfg.chatStyle === 'minimal' && cfg.islandStyle === 'minimal' && cfg.inputStyle === 'minimal';
      const isDefS = cfg.chatStyle === 'bubble' && cfg.islandStyle === 'classic' && cfg.inputStyle === 'float';
      const modeStr = cfg.mode === 'auto' ? (isDay ? '自动 · 日间' : '自动 · 夜间') : isDay ? '日间' : '夜间';
      put('ap-hero-series', isSnowS ? '初雪渐隐' : isMinS ? '极简系' : isDefS ? '默认系列' : '自定义混搭');
      put('ap-hero-sub', `${modeStr} · ${topLabels[cfg.islandStyle] || '经典双行'} · ${inpLabels[cfg.inputStyle] || '悬浮胶囊'}`);
      put('ap-sum-mode', isDay ? '日间' : '夜间');
      put('ap-sum-top', topLabels[cfg.islandStyle] || '经典双行');
      put('ap-sum-inp', inpLabels[cfg.inputStyle] || '悬浮胶囊');
      put('ap-sum-body', (chatLabels[cfg.chatStyle] || '气泡卡片') + ' · ' + (cfg.material === 'glass' ? '毛玻璃' : '纯色'));
      put('ap-m-size', cfg.chatSize + 'px');
      put('ap-m-lh', Number(cfg.chatLh).toFixed(2));
      put('ap-m-w', cfg.chatWidth + '%');
      put('ap-sum-quote', qtLabels[cfg.qtPreset] || '胶囊底色');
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
      root.setAttribute('data-grid-chat', ['snow', 'minimal'].includes(cfg.chatStyle) ? cfg.chatStyle : 'bubble');
      root.setAttribute('data-grid-input', cfg.inputStyle);
      syncSendPlaceholder();
      island.dataset.pill = ['classic', 'compact', 'podcast', 'minimal', 'duoglass'].includes(cfg.islandStyle) ? cfg.islandStyle : 'classic';
      const islH = clamp(Number(cfg.islandHeight) || 68, 46, 92);
      island.style.setProperty('--isl-open-dvh', islH + 'dvh');
      island.style.setProperty('--isl-open-maxpx', islH >= 84 ? 'calc(100dvh - 16px)' : '720px');
      lastSlotSig = '';
      renderIslandState(false);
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
      host.setAttribute('data-chat-style', ['snow', 'minimal'].includes(cfg.chatStyle) ? cfg.chatStyle : 'bubble');
      syncNativeThemeBridge(effMode);
      updateOptions();
      syncScrollGuard();
      syncInputGesture();
      syncEntryMode();
      syncSheetUI();
      renderIslandState(false);
    }

    shadow.querySelectorAll('.tab').forEach((btn) =>
      btn.addEventListener('click', () => {
        if(openMenu==='style'){
          selectPane(btn.dataset.tab, true);
          return;
        }
        rememberPage();
        selectPane(btn.dataset.tab, true);
        restorePage();
      }),
    );
    $('#ap-hero-mode-btn')?.addEventListener('click', () => {
      cfg.mode = resolveMode() === 'day' ? 'night' : 'day';
      saveCfg();
      applyTheme();
    });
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
    $('#seg-series')?.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-series]');
      if (!b) return;
      if (b.dataset.series === 'snow') {
        cfg.chatStyle = 'snow';
        cfg.islandStyle = 'podcast';
        cfg.inputStyle = 'podcast';
        cfg.mode = 'night';
      } else if (b.dataset.series === 'minimal') {
        cfg.chatStyle = 'minimal';
        cfg.islandStyle = 'minimal';
        cfg.inputStyle = 'minimal';
        cfg.qtPreset = 'pure';
        cfg.chatWidth = 100;
        cfg.material = 'solid';
        cfg.mode = 'night';
      } else {
        cfg.chatStyle = 'bubble';
        cfg.islandStyle = 'classic';
        cfg.inputStyle = 'float';
      }
      saveCfg();
      applyTheme();
    });
    shadow.querySelectorAll('[data-isl-h]').forEach((btn) =>
      btn.addEventListener('click', () => {
        cfg.islandHeight = Number(btn.dataset.islH) || 68;
        saveCfg();
        applyTheme();
      }),
    );
    shadow.querySelectorAll('.seg[data-bind]').forEach((seg) =>
      seg.addEventListener('click', (e) => {
        const b = e.target.closest('button[data-val]');
        if (!b) return;
        const k = seg.dataset.bind,
          v = b.dataset.val;
        cfg[k] = k === 'chatWeight' || k === 'qtWeight' || k === 'chatIndent' ? Number(v) : v;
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
      islandHeight: [46, 92],
      chatSize: [12, 22],
      chatLh: [1.4, 2.2],
      chatWidth: [70, 100],
      chatParaGap: [0.2, 1.8],
      chatMesGap: [4, 28],
      chatLetterSpace: [-0.02, 0.12],
      qtSize: [12, 22],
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
          [lo, hi] = RANGES[k] || [0, 100];
        if (k === 'qtSize' && cfg.qtSizeFollow) cfg.qtSizeFollow = false;
        cfg[k] = clamp(Number((Number(cfg[k]) + Number(dStr)).toFixed(2)), lo, hi);
        saveCfg();
        applyTheme();
      }),
    );
    $('#btn-qtFollow')?.addEventListener('click', () => {
      cfg.qtSizeFollow = !cfg.qtSizeFollow;
      saveCfg();
      applyTheme();
    });
    $('#btn-qtItalic')?.addEventListener('click', () => {
      cfg.qtItalic = !cfg.qtItalic;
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
      root.style.removeProperty('background-color');
      d.body?.style.removeProperty('background-color');
      root.removeAttribute('data-grid-fullbleed');
      if (origViewportContent !== null) {
        d.querySelector('meta[name="viewport"]')?.setAttribute('content', origViewportContent);
      }
      root.removeAttribute('data-grid-material');
      root.removeAttribute('data-grid-wallpaper');
      root.removeAttribute('data-grid-library');
      backdropModule?.then((mod) => mod?.applyWindowBackdrop?.());
      ['data-grid-mode', 'data-grid-avatar', 'data-grid-chat', 'data-grid-input'].forEach((a) => root.removeAttribute(a));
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
