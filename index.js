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
   Grid Minimal 3.8 · Complete Native-Free Dynamic Island Overhaul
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
  /* Dark Obsidian Palette (Exact bc394549.jpg Charcoal & Luminous Rim) */
  --isl-bg:#1c1d21;
  --isl-head-bg:#212227;
  --isl-well:#25272d;
  --isl-well-hv:#2e3038;
  --isl-in:#17181c;
  --isl-pill:#2a2c33;
  --isl-pill-edge:rgba(255,255,255,.12);
  --isl-ink:#f4f5f7;
  --isl-sub:#9ba0ab;
  --isl-muted:#686c78;
  --isl-line:rgba(255,255,255,.085);
  --isl-edge:rgba(255,255,255,.13);
  --isl-btn:#f4f5f7;
  --isl-btn-fg:#141518;
  --isl-dock-bg:rgba(36,38,44,.94);
  --isl-dock-edge:rgba(255,255,255,.13);
  --isl-dock-btn:rgba(255,255,255,.065);
  --isl-dock-btn-hv:rgba(255,255,255,.12);
  --isl-dock-act:rgba(255,255,255,.18);
  --isl-dock-ring:rgba(255,255,255,.38);
  --isl-dock-act-fg:#ffffff;
  --isl-ok:#22c55e;
  --isl-ok-bg:rgba(34,197,94,.16);
  --isl-ok-fg:#86efac;
  --isl-mint-bg:rgba(34,197,94,.15);
  --isl-mint-fg:#6ee7b7;
  --isl-amber-bg:rgba(245,158,11,.16);
  --isl-amber-fg:#fcd34d;
  --isl-blue:#60a5fa;
  --isl-blue-bg:rgba(96,165,250,.16);
  --isl-rose-bg:rgba(244,114,182,.14);
  --isl-rose-fg:#f9a8d4;
  --isl-warn:#f59e0b;
  --isl-danger:#fb7185;
  --isl-danger-bg:rgba(251,113,133,.15);
  --isl-sh:0 10px 28px -6px rgba(0,0,0,.46),0 2px 6px rgba(0,0,0,.26);
  --isl-open-sh:0 28px 64px -12px rgba(0,0,0,.64),0 6px 20px rgba(0,0,0,.34),inset 0 1px 0 rgba(255,255,255,.07);
  --isl-dock-sh:0 16px 36px -8px rgba(0,0,0,.56),0 3px 10px rgba(0,0,0,.3),inset 0 1px 0 rgba(255,255,255,.08);
  --isl-pop-sh:0 22px 48px -8px rgba(0,0,0,.68),0 4px 14px rgba(0,0,0,.34);

  position:fixed;
  left:50%;
  top:8px;
  transform:translateX(-50%);
  z-index:8;
  pointer-events:auto;
  width:var(--isl-idle-w,min(88vw,356px));
  height:54px;
  font:500 13.4px/1.42 -apple-system,BlinkMacSystemFont,"SF Pro Text","PingFang SC","HarmonyOS Sans SC","Microsoft YaHei",sans-serif;
  color:var(--isl-ink);
  -webkit-text-size-adjust:100%;
  text-size-adjust:100%;
  transition:
    width .34s cubic-bezier(.22,1,.36,1),
    height .32s cubic-bezier(.22,1,.36,1);
}

:host([light]) #island{
  /* Light Porcelain Palette */
  --isl-bg:#ffffff;
  --isl-head-bg:#fafafa;
  --isl-well:#f3f4f7;
  --isl-well-hv:#e9ebf0;
  --isl-in:#ffffff;
  --isl-pill:#f4f5f8;
  --isl-pill-edge:rgba(24,24,27,.09);
  --isl-ink:#18181b;
  --isl-sub:#71717a;
  --isl-muted:#a1a1aa;
  --isl-line:rgba(24,24,27,.075);
  --isl-edge:rgba(24,24,27,.09);
  --isl-btn:#18181b;
  --isl-btn-fg:#ffffff;
  --isl-dock-bg:rgba(255,255,255,.95);
  --isl-dock-edge:rgba(24,24,27,.09);
  --isl-dock-btn:#f1f2f6;
  --isl-dock-btn-hv:#e5e7ee;
  --isl-dock-act:#18181b;
  --isl-dock-ring:rgba(24,24,27,.16);
  --isl-dock-act-fg:#ffffff;
  --isl-ok:#16a34a;
  --isl-ok-bg:#e8f8ee;
  --isl-ok-fg:#15803d;
  --isl-mint-bg:#e4f7ec;
  --isl-mint-fg:#0f7a43;
  --isl-amber-bg:#fef3c7;
  --isl-amber-fg:#b45309;
  --isl-blue:#2563eb;
  --isl-blue-bg:#edf3ff;
  --isl-rose-bg:#fdf0f6;
  --isl-rose-fg:#be185d;
  --isl-warn:#d97706;
  --isl-danger:#e11d48;
  --isl-danger-bg:#fff1f3;
  --isl-sh:0 8px 24px -6px rgba(20,24,36,.1),0 1px 4px rgba(20,24,36,.04);
  --isl-open-sh:0 24px 56px -12px rgba(20,24,36,.16),0 4px 14px rgba(20,24,36,.05),inset 0 1px 0 rgba(255,255,255,.9);
  --isl-dock-sh:0 14px 32px -8px rgba(20,24,36,.15),0 2px 8px rgba(20,24,36,.06);
  --isl-pop-sh:0 20px 44px -8px rgba(20,24,36,.19),0 3px 10px rgba(20,24,36,.06);
  color-scheme:light;
}

#island[data-size="wide"]{--isl-idle-w:min(92vw,392px)}
#island[data-state="typing"]{width:min(92vw,394px);height:56px}
#island[data-state="done"]{width:min(82vw,332px);height:54px}
#island[data-state="notice"]{width:min(95vw,422px);height:56px}

#island[data-open]{
  width:min(calc(100vw - 20px),432px);
  height:var(--isl-open-h,440px);
  max-height:min(90dvh,760px);
}

#island svg{
  width:16px;
  height:16px;
  stroke:currentColor;
  stroke-width:1.85;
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
    transform .28s cubic-bezier(.22,1,.36,1),
    border-color .2s;
}
#island[data-state="typing"] #mini{border-color:rgba(96,165,250,.38)}
#island[data-state="done"] #mini{border-color:rgba(34,197,94,.38)}
#island[data-state="notice"] #mini{border-color:var(--signal,rgba(96,165,250,.35))}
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
#mini-char .face,#mini-user .face{width:35px;height:35px}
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
  font-size:14.2px;
  font-weight:640;
  color:var(--isl-ink);
  letter-spacing:-.01em;
  max-width:100%;
  overflow:hidden;
  text-overflow:ellipsis;
  white-space:nowrap;
}
#now-detail{
  font-size:11.8px;
  font-weight:470;
  color:var(--isl-sub);
  margin-top:1px;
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
  transform:translateY(-10px) scale(.94);
}
#surface[aria-hidden="true"] #isl-dock{
  opacity:0;
  transform:translateY(-14px) scale(.88);
}

/* Upper Main Card (bc394549.jpg Rounded Frame + Hairline Header) */
#isl-card{
  pointer-events:auto;
  position:relative;
  width:100%;
  background:var(--isl-bg);
  border:1px solid var(--isl-edge);
  border-radius:28px;
  box-shadow:var(--isl-open-sh);
  display:flex;
  flex-direction:column;
  overflow:hidden;
  opacity:1;
  transform:none;
  transition:
    opacity .22s ease,
    transform .32s cubic-bezier(.22,1,.36,1);
}

/* Crisp Hairline Header Bar (bc394549.jpg Left Circle Emblem + Title + Sub-Tabs + Solid Right Close Circle) */
#isl-head{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:8px;
  min-height:52px;
  padding:8px 12px;
  background:var(--isl-head-bg);
  border-bottom:1px solid var(--isl-line);
  user-select:none;
}
.isl-head-title{
  display:flex;
  align-items:center;
  gap:9px;
  min-width:0;
}
#isl-head-orb{
  width:31px;
  height:31px;
  border-radius:50%;
  background:var(--isl-well);
  border:1px solid var(--isl-line);
  color:var(--isl-ink);
  display:grid;
  place-items:center;
  flex:none;
}
#isl-head-orb svg{width:15px;height:15px}
#isl-title-txt{
  font-size:15.8px;
  font-weight:700;
  color:var(--isl-ink);
  letter-spacing:-.02em;
  white-space:nowrap;
}
#isl-title-meta{
  font-size:11.2px;
  font-weight:560;
  color:var(--isl-sub);
  padding:2px 7.5px;
  border-radius:99px;
  background:var(--isl-well);
  max-width:118px;
  overflow:hidden;
  text-overflow:ellipsis;
  white-space:nowrap;
  font-variant-numeric:tabular-nums;
}

/* Clean Sub-Tab Pills Inside Header */
#isl-subtabs{
  display:inline-flex;
  align-items:center;
  gap:2px;
  margin-left:auto;
  background:var(--isl-well);
  padding:2.5px;
  border-radius:99px;
}
#isl-subtabs[hidden]{display:none!important}
#isl-subtabs button{
  height:26px;
  padding:0 10px;
  border-radius:99px;
  font-size:12px;
  font-weight:580;
  color:var(--isl-sub);
  white-space:nowrap;
  transition:background-color .16s ease,color .16s ease;
}
#isl-subtabs button:hover{color:var(--isl-ink)}
#isl-subtabs button.active{
  background:var(--isl-bg);
  color:var(--isl-ink);
  font-weight:660;
  box-shadow:0 1px 3px rgba(0,0,0,.12);
}

.isl-head-actions{
  display:flex;
  align-items:center;
  gap:6px;
  flex:none;
}
.isl-icon-btn{
  width:31px;
  height:31px;
  border-radius:50%;
  color:var(--isl-ink);
  display:grid;
  place-items:center;
  transition:background-color .15s,transform .14s cubic-bezier(.22,1,.36,1);
}
.isl-icon-btn:hover{background:var(--isl-well)}
.isl-icon-btn:active{transform:scale(.9)}
.isl-icon-btn[aria-pressed="true"]{
  background:var(--isl-btn);
  color:var(--isl-btn-fg);
}
/* bc394549.jpg High-Contrast Right Circular Button */
#isl-fold-btn{
  width:31px;
  height:31px;
  border-radius:50%;
  background:var(--isl-btn);
  color:var(--isl-btn-fg);
  box-shadow:0 2px 6px rgba(0,0,0,.16);
}
#isl-fold-btn svg{width:14.5px;height:14.5px;stroke-width:2.2}

/* Card Content Stage */
#isl-stage{
  position:relative;
  padding:13px 15px 15px;
  display:flex;
  flex-direction:column;
  gap:10px;
  min-height:0;
  touch-action:pan-y;
}
.isl-slide-l{animation:islSlideL .22s cubic-bezier(.22,1,.36,1) both}
.isl-slide-r{animation:islSlideR .22s cubic-bezier(.22,1,.36,1) both}
.isl-mod-in{animation:islModIn .22s cubic-bezier(.22,1,.36,1) both}
@keyframes islSlideL{from{opacity:.3;transform:translateX(16px)}to{opacity:1;transform:none}}
@keyframes islSlideR{from{opacity:.3;transform:translateX(-16px)}to{opacity:1;transform:none}}
@keyframes islModIn{from{opacity:.35;transform:translateY(6px) scale(.985)}to{opacity:1;transform:none}}

/* =========================================================
   3. Detached Bottom Floating Capsule Dock (#isl-dock — bc394549.jpg!)
   ========================================================= */
#isl-dock{
  pointer-events:auto;
  margin-top:10px;
  padding:6px 9px;
  border-radius:999px;
  background:var(--isl-dock-bg);
  border:1px solid var(--isl-dock-edge);
  box-shadow:var(--isl-dock-sh);
  backdrop-filter:blur(20px) saturate(145%);
  -webkit-backdrop-filter:blur(20px) saturate(145%);
  display:inline-flex;
  align-items:center;
  gap:7px;
  user-select:none;
  touch-action:none;
  opacity:1;
  transform:none;
  transition:
    opacity .24s ease .03s,
    transform .36s cubic-bezier(.22,1,.36,1) .03s;
}

#isl-dock-track{
  display:inline-flex;
  align-items:center;
  gap:7px;
}
#isl-dock-track.dock-slide-l{animation:dockSlideL .22s cubic-bezier(.22,1,.36,1) both}
#isl-dock-track.dock-slide-r{animation:dockSlideR .22s cubic-bezier(.22,1,.36,1) both}
@keyframes dockSlideL{from{opacity:.35;transform:translateX(12px)}to{opacity:1;transform:none}}
@keyframes dockSlideR{from{opacity:.35;transform:translateX(-12px)}to{opacity:1;transform:none}}

.dock-orb{
  position:relative;
  width:40px;
  height:40px;
  border-radius:50%;
  background:var(--isl-dock-btn);
  border:1.2px solid transparent;
  color:var(--isl-sub);
  display:grid;
  place-items:center;
  transition:
    background-color .18s ease,
    color .18s ease,
    border-color .18s ease,
    transform .18s cubic-bezier(.22,1,.36,1),
    box-shadow .18s ease;
}
.dock-orb svg{
  width:18px;
  height:18px;
  stroke-width:1.85;
}
.dock-orb:hover{
  background:var(--isl-dock-btn-hv);
  color:var(--isl-ink);
}
.dock-orb:active{transform:scale(.9)}
.dock-orb.active{
  background:var(--isl-dock-act);
  border-color:var(--isl-dock-ring);
  color:var(--isl-dock-act-fg);
  box-shadow:0 3px 10px rgba(0,0,0,.2);
  transform:scale(1.03);
}

/* bc394549.jpg 2x3 Micro-Dot Pager Inside Dock (⋮⋮) */
#isl-dock-pager{
  width:26px;
  height:36px;
  border-radius:99px;
  display:grid;
  place-items:center;
  padding:0 4px;
  color:var(--isl-sub);
  transition:background-color .15s,transform .14s;
}
#isl-dock-pager:hover{background:var(--isl-dock-btn)}
#isl-dock-pager:active{transform:scale(.9)}
.pager-grid{
  display:grid;
  grid-template-columns:repeat(2,4px);
  grid-template-rows:repeat(3,4px);
  gap:3.5px;
}
.pager-grid i{
  display:block;
  width:4px;
  height:4px;
  border-radius:50%;
  background:var(--isl-muted);
  opacity:.36;
  transition:opacity .18s,background-color .18s,transform .18s;
}
#isl-dock-pager[data-page="0"] .pager-grid i:nth-child(odd),
#isl-dock-pager[data-page="1"] .pager-grid i:nth-child(even){
  background:var(--isl-ink);
  opacity:.95;
  transform:scale(1.12);
}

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
  height:36px;
  padding:0 12px 0 14px;
  border-radius:999px;
  background:var(--isl-pill);
  border:1px solid var(--isl-pill-edge);
  display:inline-flex;
  align-items:center;
  justify-content:space-between;
  gap:7px;
  font-size:13.2px;
  font-weight:630;
  color:var(--isl-ink);
  min-width:0;
  transition:background-color .14s,transform .12s;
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
  color:#ffffff;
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
  background:rgba(128,128,138,.28);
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
.isl-sw[aria-checked="true"]::after{transform:translateX(15px)}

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

.char-grid-3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.char-tile{display:flex;flex-direction:column;gap:4px;text-align:left;min-width:0}
.char-tile-box{
  position:relative;
  width:100%;
  aspect-ratio:1/1.04;
  border-radius:14px;
  overflow:hidden;
  background:var(--isl-well);
  background-size:cover;
  background-position:center;
  display:grid;
  place-items:center;
  font-size:18px;
  font-weight:650;
  color:var(--isl-sub);
  border:1.5px solid transparent;
}
.char-tile-box.active{border-color:var(--isl-ok)}
.char-tile-box img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.char-tile-check{
  position:absolute;top:6px;right:6px;width:20px;height:20px;border-radius:50%;
  background:#fff;color:#18181b;display:grid;place-items:center;box-shadow:0 2px 6px rgba(0,0,0,.2);
}
.char-tile-check svg{width:11.5px;height:11.5px;stroke-width:2.6}
.char-tile-star{
  position:absolute;top:6px;left:6px;width:20px;height:20px;border-radius:50%;
  background:rgba(20,20,24,.46);color:#fff;font-size:10.5px;display:grid;place-items:center;
}
.char-tile-star.on{color:#facc15}
.char-tile-name{font-size:11.8px;font-weight:580;color:var(--isl-ink);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding-left:2px}

.url-preview{
  font-size:11px;
  line-height:1.4;
  color:var(--isl-sub);
  background:rgba(128,128,138,.1);
  padding:4px 8px;
  border-radius:8px;
  word-break:break-all;
  font-family:ui-monospace,SFMono-Regular,Menlo,monospace;
}

@media(max-width:360px){
  #isl-head{padding:7px 10px}
  #isl-stage{padding:11px 12px 13px}
  #isl-subtabs button{padding:0 7px;font-size:11.4px}
  .dock-orb{width:37px;height:37px}
  #isl-dock{gap:5px;padding:5px 7px}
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
    <div id="isl-card">
      <div id="isl-head">
        <div class="isl-head-title">
          <span id="isl-head-orb" aria-hidden="true"></span>
          <strong id="isl-title-txt">预设</strong>
          <span id="isl-title-meta" hidden></span>
        </div>
        <div id="isl-subtabs"></div>
        <div class="isl-head-actions">
          <button id="isl-edit-btn" class="isl-icon-btn" type="button" aria-label="展开长列表" aria-pressed="false" hidden></button>
          <button id="isl-fold-btn" class="isl-icon-btn" type="button" aria-label="收起灵动岛"></button>
        </div>
      </div>
      <div id="isl-stage"></div>
      <div id="isl-float-menu" hidden></div>
    </div>

    <div id="isl-dock" role="toolbar" aria-label="灵动岛底部功能栏">
      <div id="isl-dock-track"></div>
      <button id="isl-dock-pager" type="button" data-page="0" aria-label="切换图标分组" title="点击或左右滑动翻页">
        <span class="pager-grid"><i></i><i></i><i></i><i></i><i></i><i></i></span>
      </button>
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
      // 10 Dock Module Icons (5 on Page 1 + 5 on Page 2 — 100% Native-Free!)
      sliders: 'M4 6h16M4 12h16M4 18h16M8 4v4M16 10v4M11 16v4',
      bolt: 'M13 2 4 14h7l-1 8 9-12h-7z',
      sparkUser: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-7 8a7 7 0 0 1 14 0',
      idCard: 'M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zm5 5a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm-3 5a3.5 3.5 0 0 1 6 0m3-6h3m-3 4h2',
      book: 'M12 6c-2.5-2-6.5-2-9-1v13c2.5-1 6.5-1 9 1 2.5-2 6.5-2 9-1V5c-2.5-1-6.5-1-9 1zm0 0v13',
      code: 'm8 8-4 4 4 4m8-8 4 4-4 4m-2-10-4 12',
      history: 'M3 12a9 9 0 1 0 3-6.7M3 3v5h5m4-1v5l3.5 2',
      palette: 'M12 3a9 9 0 0 0 0 18c1.3 0 2.2-.9 2.2-2.1 0-.6-.2-1.1-.6-1.5-.3-.4-.5-.9-.5-1.4 0-1.1.9-2 2-2H17a4 4 0 0 0 4-4c0-3.9-4-7-9-7zm-4.5 7a1 1 0 1 1 0-2 1 1 0 0 1 0 2zm3-3a1 1 0 1 1 0-2 1 1 0 0 1 0 2zm4 0a1 1 0 1 1 0-2 1 1 0 0 1 0 2z',
      puzzle: 'M19 11h-1.5a1.5 1.5 0 0 1 0-3H19V5a1 1 0 0 0-1-1h-3v1.5a1.5 1.5 0 0 1-3 0V4H8a1 1 0 0 0-1 1v3.5h1.5a1.5 1.5 0 0 1 0 3H7V18a1 1 0 0 0 1 1h3.5v-1.5a1.5 1.5 0 0 1 3 0V19H18a1 1 0 0 0 1-1z',
      gear: 'M12 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.2a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.2a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3h.1a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.2a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8v.1a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.2a1.7 1.7 0 0 0-1.4 1z',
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
      if (st.oai) st.oai.bind_preset_to_connection = false;
      const bindChk = native('bind_preset_to_connection');
      if (bindChk) bindChk.checked = false;

      if (typeof st.pm?.selectPreset === 'function') {
        await st.pm.selectPreset(hit.value);
      } else if (st.sel) {
        triggerJqChange(st.sel, hit.value);
      }
      islUI.presetScrollTop = 0;
      islUI.editingPromptId = '';
      islUI.quickMoreId = '';
      schedulePanel();
    }

    function resolvePromptBucket(oai, promptMgr, createIfMissing = false) {
      if (!oai || typeof oai !== 'object') return null;
      if (!Array.isArray(oai.prompts)) oai.prompts = [];
      if (!Array.isArray(oai.prompt_order)) oai.prompt_order = [];
      const list = oai.prompt_order;
      const findId = (id) => {
        const hits = list.filter((b) => b && String(b.character_id) === String(id));
        return hits.find((b) => Array.isArray(b.order) && b.order.length > 0) || hits[0] || null;
      };
      const pmCharId = promptMgr?.activeCharacter?.id;
      let bucket = (pmCharId != null && findId(pmCharId)) || findId(100001) || findId(100000) || list.find((b) => Array.isArray(b?.order) && b.order.length > 0) || list[0] || null;
      if (!bucket && createIfMissing && oai.prompts.length) {
        bucket = {
          character_id: pmCharId ?? 100001,
          order: oai.prompts.filter((p) => p?.identifier).map((p) => ({ identifier: p.identifier, enabled: p.enabled !== false })),
        };
        oai.prompt_order.push(bucket);
      }
      return bucket;
    }

    const MARKER_LABELS = {
      charDescription: '角色描述 (Marker)',
      charPersonality: '性格特征 (Marker)',
      scenario: '场景背景 (Marker)',
      personaDescription: '用户人设 (Marker)',
      worldInfoBefore: '世界书 ↑角色前 (Marker)',
      worldInfoAfter: '世界书 ↓角色后 (Marker)',
      dialogueExamples: '对话示例 (Marker)',
      chatHistory: '聊天历史记录 (Marker)',
      main: '主系统提示词 (Main)',
      nsfw: '辅助/NSFW 提示词',
      jailbreak: '后置指令 (Post-History)',
      enhanceDefinitions: '增强角色定义',
    };

    const PROMPT_TRIGGERS = [
      ['normal', '常规'],
      ['continue', '续写'],
      ['impersonate', '扮演'],
      ['quiet', '静默'],
      ['swipe', '重Roll'],
    ];

    function estimateTokens(txt) {
      const s = String(txt || '').trim();
      if (!s) return 0;
      let cjk = 0;
      for (let i = 0; i < s.length; i++) if (s.charCodeAt(i) > 0x2e80) cjk++;
      return Math.max(1, Math.round(cjk * 0.65 + (s.length - cjk) * 0.28));
    }

    function readMemoryPromptEntries(x) {
      const st = readPresetState(x);
      const pm = cachedOpenAiMod?.promptManager || x.c?.promptManager || null;
      let oai = st.oai;
      if ((!Array.isArray(oai?.prompts) || !oai.prompts.length) && Array.isArray(pm?.serviceSettings?.prompts) && pm.serviceSettings.prompts.length) {
        oai = pm.serviceSettings;
      }
      if ((!Array.isArray(oai?.prompts) || !oai.prompts.length) && cachedOpenAiMod?.openai_settings && cachedOpenAiMod?.openai_setting_names) {
        const idx = cachedOpenAiMod.openai_setting_names[st.active];
        if (idx !== undefined && cachedOpenAiMod.openai_settings[idx]?.prompts?.length) {
          oai = cachedOpenAiMod.openai_settings[idx];
        }
      }

      const prompts = Array.isArray(oai?.prompts) ? oai.prompts : [];
      const byId = new Map();
      for (const p of prompts) if (p && typeof p.identifier === 'string') byId.set(p.identifier, p);

      const bucket = resolvePromptBucket(oai, pm, false);
      const orderArr = bucket?.order?.length
        ? bucket.order
        : prompts.filter((p) => p?.identifier).map((p) => ({ identifier: p.identifier, enabled: p.enabled !== false }));

      const tokCounts = pm?.tokenHandler?.getCounts?.() || {};
      const items = [];
      const orderedIds = new Set();
      let enabledCount = 0, totalChars = 0, totalTok = 0;

      for (let i = 0; i < orderArr.length; i++) {
        const ref = orderArr[i];
        if (!ref?.identifier) continue;
        const p = byId.get(ref.identifier);
        if (!p) continue;
        orderedIds.add(p.identifier);
        const enabled = Boolean(ref.enabled);
        const isMarker = Boolean(p.marker);
        const content = typeof p.content === 'string' ? p.content : '';
        const rawTok = Number(tokCounts[p.identifier]);
        const tok = Number.isFinite(rawTok) && rawTok > 0 ? rawTok : (isMarker ? 0 : estimateTokens(content));
        if (enabled) {
          enabledCount++;
          totalChars += content.length;
          totalTok += tok;
        }
        const role = ['system', 'user', 'assistant'].includes(p.role) ? p.role : 'system';
        const triggers = Array.isArray(p.injection_trigger) ? p.injection_trigger.slice() : [];
        items.push({
          idx: items.length,
          identifier: p.identifier,
          name: String(p.name || MARKER_LABELS[p.identifier] || p.identifier),
          enabled,
          star: Boolean(p.gridFavorite),
          isMarker,
          isSystem: Boolean(p.system_prompt) || Object.prototype.hasOwnProperty.call(MARKER_LABELS, p.identifier),
          role,
          roleShort: role === 'user' ? 'USER' : role === 'assistant' ? 'AI' : 'SYS',
          pos: Number(p.injection_position) === 1 ? 1 : 0,
          depth: Number.isFinite(Number(p.injection_depth)) ? Number(p.injection_depth) : 4,
          order: Number.isFinite(Number(p.injection_order)) ? Number(p.injection_order) : 100,
          triggers,
          content,
          tok,
        });
      }

      // Detached prompts in global pool/shelf (Screenshot 3 全局库!)
      const shelfItems = prompts.filter((p) => p?.identifier && !orderedIds.has(p.identifier));

      // Prompt Groups (compatible with baibaiToolkit.presetPromptGroups!)
      const groups = [];
      const assigned = new Set();
      const bb = oai?.extensions?.baibaiToolkit?.presetPromptGroups || pm?.serviceSettings?.extensions?.baibaiToolkit?.presetPromptGroups;
      if (bb && Array.isArray(bb.groups) && bb.prompts && typeof bb.prompts === 'object') {
        const gMap = new Map();
        for (const g of bb.groups) {
          if (g?.id && g?.name) gMap.set(String(g.id), { id: String(g.id), name: String(g.name), items: [] });
        }
        for (const it of items) {
          const gid = String(bb.prompts[it.identifier]?.groupId ?? bb.prompts[it.identifier] ?? '');
          if (gid && gMap.has(gid)) {
            gMap.get(gid).items.push(it);
            assigned.add(it.identifier);
          }
        }
        for (const g of gMap.values()) groups.push(g);
      }

      return {
        oai,
        pm,
        items,
        shelfItems,
        enabledCount,
        totalChars,
        totalTok,
        groups,
        ungrouped: items.filter((it) => !assigned.has(it.identifier)),
      };
    }

    function ensurePromptGroupStore(mem) {
      const oai = mem.oai;
      if (!oai) return null;
      const old = oai.extensions?.baibaiToolkit?.presetPromptGroups ?? mem.pm?.serviceSettings?.extensions?.baibaiToolkit?.presetPromptGroups;
      const data = old && Array.isArray(old.groups) && old.prompts && typeof old.prompts === 'object'
        ? { ...old, groups: old.groups.slice(), prompts: { ...old.prompts } }
        : { groups: [], prompts: {} };
      for (const dest of new Set([oai, current().c?.chatCompletionSettings, mem.pm?.serviceSettings])) {
        if (!dest) continue;
        dest.extensions ||= {};
        dest.extensions.baibaiToolkit ||= {};
        dest.extensions.baibaiToolkit.presetPromptGroups = data;
      }
      return data;
    }

    async function syncPromptMutation(changedId = '', structural = false) {
      const x = current();
      const mod = cachedOpenAiMod || (await primeOpenAiMod());
      const pm = mod?.promptManager || x.c?.promptManager || null;
      const oai = x.c?.chatCompletionSettings;
      if (pm?.serviceSettings && oai && pm.serviceSettings !== oai) {
        pm.serviceSettings.prompts = oai.prompts;
        pm.serviceSettings.prompt_order = oai.prompt_order;
      }
      if (pm?.tokenHandler) {
        try {
          const counts = pm.tokenHandler.getCounts?.();
          if (changedId && counts) counts[changedId] = null;
          else pm.tokenHandler.resetCounts?.();
        } catch (_) {}
      }
      if (pm && structural) {
        try { pm.sanitizeServiceSettings?.(); } catch (_) {}
      }
      const isBaiBaiPatched = Boolean(pm?.renderPromptManagerListItems?.__baiBaiToolkitPresetVueListPatched);
      if (pm && !isBaiBaiPatched && typeof pm.render === 'function') {
        try { pm.render(false); } catch (_) {}
      }
      x.c?.saveSettingsDebounced?.();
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

      const selId = cm.selectedItem?.id || cm.selectedProfile || cpSel?.value?.replace(/^(?:profile|modelTarget):/, '') || '';
      const activeProfile =
        profiles.find((p) => p.id === selId || p.selectVal === cpSel?.value) ||
        profiles.find((p) => p.api === source && p.model === model && (!p.url || p.url === url)) ||
        null;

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

    async function applyNativeConnectionProfile(profId) {
      const x = current(),
        st = readLiveApiState(x);
      if (!profId || profId === '__none__') {
        if (st.cm) {
          st.cm.selectedProfile = null;
          st.cm.selectedItem = null;
        }
        const cpSel = native('connection_profiles');
        if (cpSel) triggerJqChange(cpSel, '');
        x.c?.saveSettingsDebounced?.();
        schedulePanel();
        return;
      }

      const p = st.profiles.find((it) => it.id === profId || it.selectVal === profId);
      if (!p) return;

      const cpSel = native('connection_profiles');
      let handledByDom = false;
      if (cpSel?.options?.length) {
        const opt = Array.from(cpSel.options).find((o) => o.value === p.selectVal || o.value === p.id || o.textContent.trim() === p.name);
        if (opt) {
          triggerJqChange(cpSel, opt.value);
          handledByDom = true;
        }
      }

      const mapEntry = x.c?.CONNECT_API_MAP?.[p.api];
      const resolvedSrc = mapEntry?.source || (API_SOURCES.some((s) => s.id === p.api) ? p.api : 'custom');
      const resolvedFmt = resolvedSrc === 'custom' ? (p.fmt || 'openai_compat') : '';
      await writeLiveApiFields({
        source: resolvedSrc,
        fmt: resolvedFmt,
        url: p.url !== '' ? p.url : (resolvedSrc === 'custom' ? '' : undefined),
        model: p.model || undefined,
        postProc: p.postProc !== '' ? p.postProc : undefined,
        secretId: p.secretId || undefined,
      }, !handledByDom);

      if (st.cm) {
        if (p.kind === 'modelTarget') st.cm.selectedItem = { kind: 'modelTarget', id: p.id };
        else {
          st.cm.selectedProfile = p.id;
          st.cm.selectedItem = { kind: 'profile', id: p.id };
        }
      }
      x.c?.saveSettingsDebounced?.();
      pushIslandToast('mint', `已切换配置 · ${p.name}`, 2000);
      schedulePanel();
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
        title = [st.floors + ' 楼', st.tokenText || st.wordsText].filter(Boolean).join(' · ');
        detail = activePresetLabel() || clock;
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
       2C. 100% Native-Free 10-Module Detached Dock Architecture
       - Dock Page 1 (5 Orbs): 预设 · API · 角色 · 人设 · 世界书
       - Dock Page 2 (5 Orbs): 正则 · 记录 · 外观 · 扩展 · 系统
       ========================================================= */
    const MODULES = [
      { id: 'preset', title: '预设', icon: 'sliders', page: 0, tabs: ['条目', '参数', '高级'] },
      { id: 'api', title: 'API', icon: 'bolt', page: 0, tabs: ['连接', '配置库'] },
      { id: 'char', title: '角色', icon: 'sparkUser', page: 0, tabs: ['速览', '设定', '角色库'] },
      { id: 'persona', title: '人设', icon: 'idCard', page: 0, tabs: ['当前', '人设库'] },
      { id: 'world', title: '世界书', icon: 'book', page: 0, tabs: ['条目', '书库'] },
      { id: 'regex', title: '正则 · 快回', icon: 'code', page: 1, tabs: ['正则', '快回'] },
      { id: 'records', title: '聊天记录', icon: 'history', page: 1, tabs: [] },
      { id: 'style', title: '外观主题', icon: 'palette', page: 1, tabs: [] },
      { id: 'ext', title: '扩展中心', icon: 'puzzle', page: 1, tabs: ['已装', '工具', '安装'] },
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
      profileMenuId: '',
      // Preset
      onlyActiveEntries: false,
      onlyStarEntries: false,
      shelfOpen: false,
      entryQuery: '',
      collapsedGroups: {},
      editingGroupId: null,
      editingPromptId: '',
      tallPromptEditor: false,
      quickMoreId: '',
      presetScrollTop: 0,
      presetMoreOpen: false,
      presetRenaming: false,
      moreSamplingOpen: false,
      // Char
      greetIdx: 0,
      greetCharKey: '',
      charEditField: 'description',
      charQuery: '',
      charFilter: 'all',
      // Persona
      editingPersonaId: '',
      personaQuery: '',
      // Worldbook
      activeBookName: '',
      loadedBookName: '',
      loadedBookData: null,
      loadingBook: false,
      editingLoreUid: '',
      worldQuery: '',
      // Regex & QR
      regexScope: 'global',
      editingRegexId: '',
      // Records
      chatSessions: [],
      chatSessionsToken: '',
      chatQuery: '',
      // Extensions Hub
      openExtId: '',
      extQuery: '',
    };

    let watchPanel = null,
      panelFrame = 0,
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
        const name = String(personas[id] || x.user || id.replace(/\.[^.]+$/, '')).trim();
        const title = String(rec.title || '').trim();
        const description = id === activeId && native('persona_description')?.value
          ? String(native('persona_description').value)
          : String(rec.description ?? '');
        const conns = Array.isArray(rec.connections) ? rec.connections : [];
        const boundToChar = Boolean(charAvatar && conns.some((c) => c?.type === 'character' && c.id === charAvatar));
        list.push({
          id,
          name,
          title,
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
      return { list, activeId: activeId || list[0].id, pu };
    }

    function selectPersonaById(id) {
      if (!id) return;
      const tile = d.querySelector(`#user_avatar_block .avatar-container[data-avatar-id="${CSS.escape(id)}"]`);
      if (tile) tile.click();
      const x = current(), pu = x.c?.powerUserSettings;
      if (pu) {
        pu.user_avatar = id;
        x.c.user_avatar = id;
        if (pu.personas?.[id]) x.c.name1 = pu.personas[id];
        const desc = pu.persona_descriptions?.[id]?.description;
        if (typeof desc === 'string' && native('persona_description')) {
          native('persona_description').value = desc;
          native('persona_description').dispatchEvent(new w.Event('input', { bubbles: true }));
        }
        x.c?.saveSettingsDebounced?.();
      }
      islUI.editingPersonaId = id;
      refreshBar(false);
      schedulePanel();
    }

    function toggleBindPersonaToCurrentChar(personaId) {
      const x = current(), pu = x.c?.powerUserSettings, charAvatar = String(x.subject?.avatar || '').trim();
      if (!pu || !charAvatar || !personaId) return;
      pu.persona_descriptions ||= {};
      const rec = (pu.persona_descriptions[personaId] ||= { description: '', position: 0, connections: [] });
      rec.connections = Array.isArray(rec.connections) ? rec.connections : [];
      const idx = rec.connections.findIndex((c) => c?.type === 'character' && c.id === charAvatar);
      if (idx >= 0) rec.connections.splice(idx, 1);
      else {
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

      const payload = {
        avatar: prof.avatar,
        name: nextName,
        description: nextDesc,
        personality: nextPers,
        scenario: nextScen,
        first_mes: nextFirst,
        mes_example: String(ch.mes_example ?? data.mes_example ?? ''),
        creatorcomment: nextNotes,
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
          extensions: { ...(data.extensions || {}), world: nextWorld },
        },
      };

      Object.assign(ch, { name: nextName, description: nextDesc, personality: nextPers, scenario: nextScen, first_mes: nextFirst, creatorcomment: nextNotes, data: payload.data });
      if (typeof w.fetch === 'function' && prof.avatar) {
        try {
          const headers = x.c?.getRequestHeaders?.() || { 'Content-Type': 'application/json' };
          await w.fetch('/api/characters/merge-attributes', { method: 'POST', headers, body: JSON.stringify(payload) });
        } catch (_) {}
      }
      pushIslandToast('mint', '已保存角色设定', 1900);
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

    /* --- Worldbook Helpers --- */
    const LORE_POSITIONS = [
      { val: '0|0', pos: 0, role: 0, label: '↑ 角色定义前' },
      { val: '1|0', pos: 1, role: 0, label: '↓ 角色定义后' },
      { val: '2|0', pos: 2, role: 0, label: '↑ 作者注释前' },
      { val: '3|0', pos: 3, role: 0, label: '↓ 作者注释后' },
      { val: '5|0', pos: 5, role: 0, label: '↑ 对话示例前' },
      { val: '6|0', pos: 6, role: 0, label: '↓ 对话示例后' },
      { val: '4|0', pos: 4, role: 0, label: '@D 深度 · 系统' },
      { val: '4|1', pos: 4, role: 1, label: '@D 深度 · 用户' },
      { val: '4|2', pos: 4, role: 2, label: '@D 深度 · AI' },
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
      if (Array.isArray(mod?.selected_world_info)) return mod.selected_world_info.slice();
      const sel = native('world_info');
      return sel ? Array.from(sel.selectedOptions || []).map((o) => o.textContent.trim()).filter(Boolean) : [];
    }

    async function ensureWorldBookLoaded(bookName) {
      if (!bookName) return (islUI.loadedBookName = '', islUI.loadedBookData = null);
      if (islUI.loadedBookName === bookName && islUI.loadedBookData) return islUI.loadedBookData;
      islUI.loadingBook = true;
      const mod = await primeWorldInfoMod();
      let data = null;
      try {
        if (typeof mod?.loadWorldInfo === 'function') data = await mod.loadWorldInfo(bookName);
        else if (typeof w.fetch === 'function') {
          const headers = current().c?.getRequestHeaders?.() || { 'Content-Type': 'application/json' };
          const res = await w.fetch('/api/worldinfo/get', { method: 'POST', headers, body: JSON.stringify({ name: bookName }) });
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
      const name = islUI.loadedBookName, data = islUI.loadedBookData;
      if (!name || !data) return;
      const mod = await primeWorldInfoMod();
      try {
        if (typeof mod?.saveWorldInfo === 'function') await mod.saveWorldInfo(name, data, true);
        else if (typeof w.fetch === 'function') {
          const headers = current().c?.getRequestHeaders?.() || { 'Content-Type': 'application/json' };
          await w.fetch('/api/worldinfo/edit', { method: 'POST', headers, body: JSON.stringify({ name, data }) });
        }
      } catch (_) {}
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
      refreshPanel();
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
            val: p.id,
            title: p.name,
            sub: [p.model, p.url].filter(Boolean).join(' · ') || p.api,
            active: st.activeProfile?.id === p.id,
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
      const dockH = (dock.offsetHeight || 54) + 12;
      const totalH = cardH + dockH;
      const maxH = Math.min(w.innerHeight * 0.9, 760);
      island.style.setProperty('--isl-open-h', Math.max(250, Math.min(Math.ceil(totalH), Math.floor(maxH))) + 'px');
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
      const wasOpen = Boolean(openMenu);
      openMenu = next;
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
      const pager = $('#isl-dock-pager');
      const pageItems = MODULES.filter((it) => it.page === islUI.dockPage);
      track.className = islUI.dockSlideDir || '';
      islUI.dockSlideDir = '';
      track.innerHTML = pageItems.map((it) => {
        const isAct = it.id === openMenu;
        return `
          <button
            type="button"
            class="dock-orb ${isAct ? 'active' : ''}"
            data-isl-mod="${escHtml(it.id)}"
            aria-label="${escHtml(it.title)}"
            title="${escHtml(it.title)}"
          >${symbol(it.icon)}</button>
        `;
      }).join('');
      pager.dataset.page = String(islUI.dockPage);
    }

    /* =========================================================
       2F. Render Unified Card + Detached Floating Dock
       ========================================================= */
    function refreshPanel() {
      if (!openMenu) return;
      const x = current();
      const modMeta = MODULES.find((m) => m.id === openMenu) || MODULES[0];
      const maxSub = Math.max(0, modMeta.tabs.length - 1);
      const sub = clamp(islUI.sub[openMenu] || 0, 0, maxSub);
      const isDeep = Boolean(islUI.deep[openMenu]);

      // 1) Crisp bc394549.jpg Header Bar (Left Circle Emblem + Title + Compact Chip + Sub-Tabs + Solid Right Close)
      $('#isl-head-orb').innerHTML = symbol(modMeta.icon);
      put('isl-title-txt', modMeta.title);
      const metaEl = $('#isl-title-meta');
      let metaText = '';
      if (openMenu === 'preset') {
        const mem = readMemoryPromptEntries(x);
        metaText = mem.totalTok ? `~${fmtNum(mem.totalTok)} tok` : (mem.totalChars ? `${fmtNum(mem.totalChars)} 字` : '');
      } else if (openMenu === 'api') {
        const apiSnap = readLiveApiState(x);
        metaText = apiSnap.spec.short;
      } else if (openMenu === 'records' && x.name) {
        metaText = x.name;
      }
      metaEl.hidden = !metaText;
      if (metaText) metaEl.textContent = metaText;

      $('#isl-fold-btn').innerHTML = symbol('close');

      const subBox = $('#isl-subtabs');
      if (modMeta.tabs.length > 1) {
        subBox.hidden = false;
        subBox.innerHTML = modMeta.tabs
          .map((lbl, idx) => `<button type="button" class="${idx === sub ? 'active' : ''}" data-isl-sub="${idx}">${lbl}</button>`)
          .join('');
      } else {
        subBox.hidden = true;
        subBox.replaceChildren();
      }

      const editBtn = $('#isl-edit-btn');
      const canExpand = (openMenu === 'preset' && sub === 0) || (openMenu === 'persona' && sub === 0);
      editBtn.hidden = !canExpand;
      if (canExpand) {
        editBtn.innerHTML = symbol(openMenu === 'preset' ? 'expand' : 'edit');
        editBtn.setAttribute('aria-pressed', String(isDeep));
      }

      // 2) Render Current Module Stage
      const stage = $('#isl-stage');
      stage.className = islUI.slideDir;
      islUI.slideDir = '';

      if (openMenu === 'preset') renderPresetPage(stage, x, sub, isDeep);
      else if (openMenu === 'api') renderApiPage(stage, x, sub);
      else if (openMenu === 'char') renderCharPage(stage, x, sub);
      else if (openMenu === 'persona') renderPersonaPage(stage, x, sub, isDeep);
      else if (openMenu === 'world') renderWorldPage(stage, x, sub);
      else if (openMenu === 'regex') renderRegexQrPage(stage, x, sub);
      else if (openMenu === 'records') renderRecordsOnlyPage(stage, x);
      else if (openMenu === 'style') renderStyleOnlyPage(stage);
      else if (openMenu === 'ext') renderExtensionsHubPage(stage, x, sub);
      else renderSystemFormatBgPage(stage, x, sub);

      // 3) Detached Bottom Floating Dock
      renderDetachedDock();

      // 4) Floating Dropdown Picker
      renderFloatMenu(x);
      measureAndSyncIslandHeight();
    }

    /* --- MODULE 1: 预设 (Complete Groups, Shelf, Triggers, Order/Depth, Sampling & Advanced!) --- */
    function renderPresetPage(stage, x, sub, isDeep) {
      const prState = readPresetState(x);
      const oai = prState.oai || {};

      if (sub === 1) {
        const curCtx = Number(oai.openai_max_context ?? native('openai_max_context')?.value ?? 65536);
        const curMax = Number(oai.openai_max_tokens ?? native('openai_max_tokens')?.value ?? 4096);
        const curTemp = Number(oai.temp_openai ?? native('temp_openai')?.value ?? 1);
        const curTopP = Number(oai.top_p_openai ?? native('top_p_openai')?.value ?? 1);
        const curTopK = Number(oai.top_k_openai ?? native('top_k_openai')?.value ?? 0);
        const curMinP = Number(oai.min_p_openai ?? native('min_p_openai')?.value ?? 0);
        const curFreq = Number(oai.freq_pen_openai ?? native('freq_pen_openai')?.value ?? 0);
        const curPres = Number(oai.pres_pen_openai ?? native('pres_pen_openai')?.value ?? 0);
        const curRep = Number(oai.repetition_penalty_openai ?? native('repetition_penalty_openai')?.value ?? 1);
        const curSeed = Number(oai.seed ?? native('seed_openai')?.value ?? -1);

        const ctxTiers = [['16K', 16384], ['32K', 32768], ['64K', 65536], ['128K', 128000], ['200K', 200000], ['1M', 1000000]];
        const maxTiers = [['2K', 2048], ['4K', 4096], ['8K', 8192], ['16K', 16384], ['32K', 32768]];

        stage.innerHTML = `
          <div class="isl-well">
            <div style="display:flex;justify-content:space-between;align-items:center">
              <span class="isl-row-lbl">上下文长度 (自动解锁上限)</span>
              <input id="isl-num-ctx" class="isl-input" style="width:96px;height:28px;text-align:right;font-variant-numeric:tabular-nums" type="number" value="${curCtx}" />
            </div>
            <div style="display:flex;gap:5px;flex-wrap:wrap">
              ${ctxTiers.map(([l, v]) => `<button type="button" class="isl-pill-btn ${Math.abs(curCtx - v) < 1200 ? 'primary' : 'white'}" style="flex:1;height:27px;padding:0 5px" data-set-ctx="${v}">${l}</button>`).join('')}
            </div>
          </div>

          <div class="isl-well">
            <div style="display:flex;justify-content:space-between;align-items:center">
              <span class="isl-row-lbl">最大回复 Token</span>
              <input id="isl-num-max" class="isl-input" style="width:96px;height:28px;text-align:right;font-variant-numeric:tabular-nums" type="number" value="${curMax}" />
            </div>
            <div style="display:flex;gap:5px">
              ${maxTiers.map(([l, v]) => `<button type="button" class="isl-pill-btn ${Math.abs(curMax - v) < 300 ? 'primary' : 'white'}" style="flex:1;height:27px;padding:0 5px" data-set-max="${v}">${l}</button>`).join('')}
            </div>
          </div>

          <div class="isl-well tight">
            <div class="isl-row" style="flex-direction:column;align-items:stretch;gap:4px;padding:7px 0">
              <div style="display:flex;justify-content:space-between"><span class="isl-row-lbl">温度 (Temperature)</span><strong id="isl-val-temp" style="font-size:12.5px">${curTemp.toFixed(2)}</strong></div>
              <input id="isl-rng-temp" type="range" min="0" max="2" step="0.05" value="${curTemp}" />
            </div>
            <div class="isl-row" style="flex-direction:column;align-items:stretch;gap:4px;padding:7px 0">
              <div style="display:flex;justify-content:space-between"><span class="isl-row-lbl">核采样 (Top P)</span><strong id="isl-val-topp" style="font-size:12.5px">${curTopP.toFixed(2)}</strong></div>
              <input id="isl-rng-topp" type="range" min="0" max="1" step="0.02" value="${curTopP}" />
            </div>
          </div>

          ${islUI.moreSamplingOpen ? `
            <div class="isl-well tight">
              <div class="isl-row">
                <span class="isl-row-lbl">Top K / Min P</span>
                <div style="display:flex;gap:6px">
                  <input id="isl-num-topk" class="isl-input" style="width:72px;height:27px;text-align:center" type="number" min="0" max="500" value="${curTopK}" title="Top K" />
                  <input id="isl-num-minp" class="isl-input" style="width:72px;height:27px;text-align:center" type="number" min="0" max="1" step="0.01" value="${curMinP}" title="Min P" />
                </div>
              </div>
              <div class="isl-row">
                <span class="isl-row-lbl">频率 / 存在惩罚</span>
                <div style="display:flex;gap:6px">
                  <input id="isl-num-freq" class="isl-input" style="width:72px;height:27px;text-align:center" type="number" min="-2" max="2" step="0.05" value="${curFreq}" title="频率惩罚" />
                  <input id="isl-num-pres" class="isl-input" style="width:72px;height:27px;text-align:center" type="number" min="-2" max="2" step="0.05" value="${curPres}" title="存在惩罚" />
                </div>
              </div>
              <div class="isl-row">
                <span class="isl-row-lbl">重复惩罚 / 种子 Seed</span>
                <div style="display:flex;gap:6px">
                  <input id="isl-num-rep" class="isl-input" style="width:72px;height:27px;text-align:center" type="number" min="1" max="2" step="0.02" value="${curRep}" title="重复惩罚" />
                  <input id="isl-num-seed" class="isl-input" style="width:72px;height:27px;text-align:center" type="number" value="${curSeed}" title="Seed (-1随机)" />
                </div>
              </div>
            </div>
          ` : ''}

          <div class="isl-footer-bar">
            <button type="button" class="isl-pill-btn" data-act="tog-more-sampling">${islUI.moreSamplingOpen ? '收起附加采样' : 'TopK · 惩罚 · 种子'}</button>
            <button type="button" class="isl-pill-btn primary" data-act="save-preset">保存预设</button>
          </div>
        `;
        return;
      }

      if (sub === 2) {
        // Screenshot 7 Complete Advanced Options!
        const streamOn = oai.stream_openai !== false;
        const thoughtsOn = Boolean(oai.show_thoughts);
        const fnCallOn = Boolean(oai.function_calling ?? native('openai_function_calling')?.checked);
        const squashOn = Boolean(oai.squash_system_messages);
        const mediaOn = Boolean(oai.image_inlining ?? native('image_inlining')?.checked);
        const contPrefillOn = Boolean(oai.continue_prefill ?? native('continue_prefill')?.checked);
        const effort = String(oai.reasoning_effort || 'auto');
        const prefill = String(oai.assistant_prefill || '');

        stage.innerHTML = `
          <div class="isl-well tight">
            <div class="isl-row">
              <span class="isl-row-lbl">思考强度</span>
              <div class="isl-seg">
                ${[['auto', '自动'], ['min', '最低'], ['low', '低'], ['medium', '中'], ['high', '高'], ['max', '最高']].map(([v, l]) => `<button type="button" class="${effort === v ? 'active' : ''}" data-oai-effort="${v}">${l}</button>`).join('')}
              </div>
            </div>
            <div class="isl-row">
              <span class="isl-row-lbl">流式回复</span>
              <button type="button" class="isl-sw" role="switch" aria-checked="${streamOn}" data-oai-bool="stream_openai|stream_toggle"></button>
            </div>
            <div class="isl-row">
              <span class="isl-row-lbl">显示思考过程</span>
              <button type="button" class="isl-sw" role="switch" aria-checked="${thoughtsOn}" data-oai-bool="show_thoughts|openai_show_thoughts"></button>
            </div>
            <div class="isl-row">
              <span class="isl-row-lbl">函数调用 (工具支持)</span>
              <button type="button" class="isl-sw" role="switch" aria-checked="${fnCallOn}" data-oai-bool="function_calling|openai_function_calling"></button>
            </div>
            <div class="isl-row">
              <span class="isl-row-lbl">合并连续系统消息</span>
              <button type="button" class="isl-sw" role="switch" aria-checked="${squashOn}" data-oai-bool="squash_system_messages|squash_system_messages"></button>
            </div>
            <div class="isl-row">
              <span class="isl-row-lbl">发送内联图片 / 媒体</span>
              <button type="button" class="isl-sw" role="switch" aria-checked="${mediaOn}" data-oai-bool="image_inlining|image_inlining"></button>
            </div>
            <div class="isl-row">
              <span class="isl-row-lbl">续写预填 (Continue Prefill)</span>
              <button type="button" class="isl-sw" role="switch" aria-checked="${contPrefillOn}" data-oai-bool="continue_prefill|continue_prefill"></button>
            </div>
          </div>

          <div style="display:flex;align-items:center;gap:6px">
            <input id="isl-oai-prefill" class="isl-input" style="flex:1" type="text" value="${escHtml(prefill)}" placeholder="Assistant 预填 (可选引导模型开头)..." />
            <button type="button" class="isl-pill-btn primary" style="height:34px" data-act="save-preset">保存预设</button>
          </div>
        `;
        return;
      }

      // Preserve unsaved draft text across role/trigger/position clicks
      const oldTa = stage.querySelector('[data-pm-ta]');
      const draft = oldTa && oldTa.dataset.pmTa === islUI.editingPromptId
        ? {
            text: oldTa.value,
            name: stage.querySelector('[data-pm-name]')?.value,
            depth: stage.querySelector('[data-pm-depth]')?.value,
            order: stage.querySelector('[data-pm-order]')?.value,
          }
        : null;

      const mem = readMemoryPromptEntries(x);
      const boundPr = getBoundPresetForKey(x.key);
      const isBound = Boolean(x.key && boundPr === prState.active);
      const q = islUI.entryQuery.trim().toLowerCase();

      const filterEntry = (it) => {
        if (islUI.onlyStarEntries && !it.star) return false;
        if (islUI.onlyActiveEntries && !it.enabled) return false;
        if (q && !`${it.name} ${it.content}`.toLowerCase().includes(q)) return false;
        return true;
      };

      const renderEntryRow = (it, gid = '') => {
        const isEd = islUI.editingPromptId === it.identifier;
        const isTray = islUI.quickMoreId === it.identifier;
        return `
          <div class="entry-item">
            <div class="entry-line" data-id="${escHtml(it.identifier)}" data-group="${escHtml(gid)}">
              <span class="drag-grip" title="长按拖动排序">≡</span>
              <button type="button" class="chk-circle ${it.enabled ? 'on' : ''}" data-pm-tog="${escHtml(it.identifier)}" aria-label="切换">${symbol('check')}</button>
              <button type="button" class="entry-title-btn ${it.enabled ? '' : 'off'}" data-pm-edit="${escHtml(it.identifier)}">${escHtml(it.name)}</button>
              ${it.star ? '<span style="color:var(--isl-warn);font-size:11px">★</span>' : ''}
              <span class="entry-badge">${it.isMarker ? '槽位' : it.roleShort}</span>
              ${it.tok ? `<span class="entry-badge">${it.tok}</span>` : ''}
              <button type="button" class="entry-mini-act" data-pm-tray="${escHtml(it.identifier)}" title="更多操作">${symbol('moreH')}</button>
            </div>
            ${isTray ? `
              <div class="quick-tray">
                <button type="button" class="entry-badge ${it.star ? 'amber' : ''}" data-pm-star="${escHtml(it.identifier)}">${it.star ? '★ 已收藏' : '☆ 收藏'}</button>
                ${!it.isMarker ? `<button type="button" class="entry-badge" data-pm-dup="${escHtml(it.identifier)}">复制副本</button>` : ''}
                ${!it.isSystem && !it.isMarker ? `<button type="button" class="entry-badge" data-pm-detach="${escHtml(it.identifier)}">移入全局库</button>` : ''}
                ${!it.isSystem && !it.isMarker ? `<button type="button" class="entry-badge rose" data-pm-del="${escHtml(it.identifier)}">删除</button>` : ''}
                ${mem.groups.length ? `
                  <div style="width:100%;display:flex;gap:4px;flex-wrap:wrap;padding-top:3px;border-top:1px solid var(--isl-line)">
                    <span style="font-size:11px;color:var(--isl-sub)">分组:</span>
                    <button type="button" class="entry-badge ${!gid ? 'mint' : ''}" data-pm-assign="${escHtml(it.identifier)}|">未分组</button>
                    ${mem.groups.map((g) => `<button type="button" class="entry-badge ${gid === g.id ? 'mint' : ''}" data-pm-assign="${escHtml(it.identifier)}|${escHtml(g.id)}">${escHtml(g.name)}</button>`).join('')}
                  </div>
                ` : ''}
              </div>
            ` : ''}
            ${isEd ? `
              <div class="entry-editor">
                ${it.isMarker ? `<div style="font-size:12px;color:var(--isl-sub)">${escHtml(MARKER_LABELS[it.identifier] || '系统动态上下文注入槽位')}</div>` : `
                  <div style="display:flex;gap:6px;align-items:center">
                    <input class="isl-input" style="flex:1;height:31px" type="text" value="${escHtml(it.name)}" data-pm-name="${escHtml(it.identifier)}" placeholder="提示词名称" />
                    <div class="isl-seg">
                      ${[['system', '系统'], ['user', '用户'], ['assistant', 'AI']].map(([r, l]) => `<button type="button" class="${it.role === r ? 'active' : ''}" data-pm-role="${escHtml(it.identifier)}|${r}">${l}</button>`).join('')}
                    </div>
                  </div>

                  <div style="display:flex;align-items:center;justify-content:space-between;gap:5px;flex-wrap:wrap">
                    <div class="isl-seg">
                      <button type="button" class="${it.pos === 0 ? 'active' : ''}" data-pm-pos="${escHtml(it.identifier)}|0">相对位置</button>
                      <button type="button" class="${it.pos === 1 ? 'active' : ''}" data-pm-pos="${escHtml(it.identifier)}|1">聊天 @深度</button>
                    </div>
                    <div style="display:flex;align-items:center;gap:4px">
                      ${it.pos === 1 ? `<span style="font-size:11px;color:var(--isl-sub)">深度</span><input class="isl-input" style="width:52px;height:26px;text-align:center;padding:0 4px" type="number" min="0" max="999" value="${it.depth}" data-pm-depth="${escHtml(it.identifier)}" />` : ''}
                      <span style="font-size:11px;color:var(--isl-sub)">顺序</span>
                      <input class="isl-input" style="width:54px;height:26px;text-align:center;padding:0 4px" type="number" min="0" max="9999" value="${it.order}" data-pm-order="${escHtml(it.identifier)}" />
                    </div>
                  </div>

                  <div style="display:flex;align-items:center;gap:4px;flex-wrap:wrap">
                    <span style="font-size:11px;color:var(--isl-sub)">触发器:</span>
                    <button type="button" class="entry-badge ${!it.triggers.length ? 'mint' : ''}" data-pm-trig="${escHtml(it.identifier)}|__all__">全部默认</button>
                    ${PROMPT_TRIGGERS.map(([tv, tl]) => `<button type="button" class="entry-badge ${it.triggers.includes(tv) ? 'blue' : ''}" data-pm-trig="${escHtml(it.identifier)}|${tv}">${tl}</button>`).join('')}
                  </div>

                  <div style="display:flex;justify-content:space-between;align-items:center">
                    <span style="font-size:11px;color:var(--isl-sub)">提示词内容 (${it.content.length} 字 · ~${it.tok} tok)</span>
                    <button type="button" class="entry-badge" data-act="tog-tall-pm">${islUI.tallPromptEditor ? '收起高度' : '⤢ 放大编辑'}</button>
                  </div>
                  <textarea class="isl-textarea ${islUI.tallPromptEditor ? 'tall' : ''}" data-pm-ta="${escHtml(it.identifier)}" placeholder="输入提示词内容...">${escHtml(it.content)}</textarea>
                `}
                <div style="display:flex;justify-content:space-between;align-items:center">
                  <div style="display:flex;gap:5px">
                    <button type="button" class="isl-pill-btn white" style="height:26px;padding:0 9px" data-pm-move="${escHtml(it.identifier)}|-1">↑ 上移</button>
                    <button type="button" class="isl-pill-btn white" style="height:26px;padding:0 9px" data-pm-move="${escHtml(it.identifier)}|1">↓ 下移</button>
                  </div>
                  ${!it.isMarker ? `<button type="button" class="isl-pill-btn primary" style="height:27px" data-pm-save="${escHtml(it.identifier)}">保存条目</button>` : ''}
                </div>
              </div>
            ` : ''}
          </div>
        `;
      };

      let listBody = '';
      if (islUI.shelfOpen) {
        listBody = mem.shelfItems.map((p) => `
          <div class="dir-row">
            <span class="dir-txt"><span class="dir-name">${escHtml(p.name || p.identifier)}</span></span>
            <button type="button" class="isl-pill-btn mint" style="height:26px" data-pm-restore="${escHtml(p.identifier)}">＋ 加入预设</button>
          </div>
        `).join('') || '<div style="padding:20px;text-align:center;color:var(--isl-sub);font-size:12.5px">全局条目库暂无移出的条目</div>';
      } else {
        for (const g of mem.groups) {
          const vis = g.items.filter(filterEntry);
          if (!vis.length && (q || islUI.onlyActiveEntries || islUI.onlyStarEntries)) continue;
          const gOn = g.items.filter((i) => i.enabled).length;
          const allOn = g.items.length > 0 && gOn === g.items.length;
          const collapsed = !q && Boolean(islUI.collapsedGroups[g.id]);
          const isEditGrp = islUI.editingGroupId === g.id;
          listBody += `
            <div class="grp-block">
              <div class="grp-head-row">
                <button type="button" class="grp-mint-pill" data-tog-pgrp="${escHtml(g.id)}">
                  ${symbol(collapsed ? 'right' : 'chev')}<span>${escHtml(g.name)} (${gOn}/${g.items.length})</span>
                </button>
                <div style="display:flex;align-items:center;gap:6px">
                  <button type="button" class="entry-mini-act" data-edit-pgrp="${escHtml(g.id)}" title="重命名或解散分组">${symbol('edit')}</button>
                  <button type="button" class="isl-sw" style="transform:scale(.86)" role="switch" aria-checked="${allOn}" data-bulk-pgrp="${escHtml(g.id)}|${gOn < g.items.length ? '1' : '0'}" title="整组开关"></button>
                </div>
              </div>
              ${isEditGrp ? `
                <div class="isl-combo-bar" style="padding:2px 4px 6px">
                  <input id="isl-grp-name-inp" class="isl-input" style="height:29px" type="text" value="${escHtml(g.name)}" placeholder="分组名称" />
                  <button type="button" class="isl-pill-btn primary" style="height:29px" data-save-pgrp="${escHtml(g.id)}">保存</button>
                  <button type="button" class="isl-pill-btn danger" style="height:29px" data-del-pgrp="${escHtml(g.id)}">解散</button>
                </div>
              ` : ''}
              ${collapsed ? '' : `<div class="grp-children">${vis.map((it) => renderEntryRow(it, g.id)).join('')}</div>`}
            </div>
          `;
        }
        const visUngrouped = mem.ungrouped.filter(filterEntry);
        if (visUngrouped.length && mem.groups.length) {
          listBody += `<div style="font-size:11px;color:var(--isl-sub);padding:6px 4px 2px">未分组条目 (${visUngrouped.length})</div>`;
        }
        listBody += visUngrouped.map((it) => renderEntryRow(it, '')).join('');
      }

      stage.innerHTML = `
        <div style="display:flex;align-items:center;gap:6px">
          <button type="button" class="isl-sel-btn" style="flex:1" data-open-fm="presets">
            <span>${escHtml(prState.active)}${isBound ? ' · 已绑' : ''}</span>
            ${symbol('chev')}
          </button>
          <button type="button" class="isl-pill-btn primary" style="height:36px;padding:0 14px" data-act="save-preset">保存</button>
          <button type="button" class="isl-icon-btn" style="width:36px;height:36px;background:var(--isl-well)" aria-pressed="${islUI.presetMoreOpen}" data-act="tog-preset-more" title="预设管理菜单">${symbol('moreH')}</button>
        </div>

        ${islUI.presetMoreOpen ? `
          <div class="isl-well" style="padding:9px 10px;gap:7px">
            <div style="display:flex;gap:5px;flex-wrap:wrap">
              ${x.key ? `<button type="button" class="isl-pill-btn ${isBound ? 'mint' : 'white'}" style="flex:1;height:29px" data-act="bind-preset-char">${isBound ? '✓ 已绑角色' : '绑角色'}</button>` : ''}
              <button type="button" class="isl-pill-btn white" style="flex:1;height:29px" data-act="tog-rename-preset">重命名</button>
              <button type="button" class="isl-pill-btn white" style="flex:1;height:29px" data-act="saveas-preset">另存</button>
              <button type="button" class="isl-pill-btn white" style="flex:1;height:29px" data-act="import-preset">导入</button>
              <button type="button" class="isl-pill-btn white" style="flex:1;height:29px" data-act="export-preset">导出</button>
              <button type="button" class="isl-pill-btn danger" style="height:29px;padding:0 10px" data-act="delete-preset">删除</button>
            </div>
            ${islUI.presetRenaming ? `
              <div class="isl-combo-bar">
                <input id="isl-preset-rename-inp" class="isl-input" style="height:30px" type="text" value="${escHtml(prState.active)}" placeholder="输入新预设名称..." />
                <button type="button" class="isl-pill-btn primary" style="height:30px" data-act="confirm-rename-preset">确认</button>
              </div>
            ` : ''}
          </div>
        ` : ''}

        <div style="display:flex;align-items:center;gap:4.5px;flex-wrap:nowrap">
          <input id="isl-pm-q" class="isl-input pill" style="height:28px;flex:1;min-width:72px;padding:0 10px;font-size:12px" type="search" value="${escHtml(islUI.entryQuery)}" placeholder="搜索 (${mem.enabledCount}/${mem.items.length})" />
          <button type="button" class="entry-badge ${islUI.onlyStarEntries ? 'amber' : ''}" style="padding:4.5px 6.5px" data-act="tog-only-star" title="仅看收藏">★</button>
          <button type="button" class="entry-badge ${islUI.onlyActiveEntries ? 'mint' : ''}" style="padding:4.5px 7px" data-act="tog-only-active">仅启用</button>
          <button type="button" class="entry-badge ${islUI.shelfOpen ? 'blue' : ''}" style="padding:4.5px 7px" data-act="tog-shelf">库${mem.shelfItems.length ? `(${mem.shelfItems.length})` : ''}</button>
          <button type="button" class="entry-badge" style="padding:4.5px 7px" data-act="new-pgrp">＋组</button>
          <button type="button" class="entry-badge blue" style="padding:4.5px 7.5px" data-act="add-pm-entry">＋条目</button>
        </div>

        ${islUI.editingGroupId === '__new__' ? `
          <div class="isl-combo-bar">
            <input id="isl-grp-name-inp" class="isl-input" style="height:30px" type="text" placeholder="输入新分组名称 (如 思维链COT)..." />
            <button type="button" class="isl-pill-btn primary" style="height:30px" data-save-pgrp="__new__">创建分组</button>
            <button type="button" class="isl-pill-btn" style="height:30px" data-act="cancel-pgrp">取消</button>
          </div>
        ` : ''}

        <div id="isl-preset-entries" class="isl-scroll" style="max-height:${isDeep ? '430px' : (islUI.editingPromptId ? '364px' : '256px')};gap:1px">
          ${listBody || '<div style="padding:20px;text-align:center;color:var(--isl-sub);font-size:12.5px">当前无匹配条目</div>'}
        </div>
      `;

      const sc = $('#isl-preset-entries');
      if (sc && islUI.presetScrollTop) sc.scrollTop = islUI.presetScrollTop;
      if (sc && islUI.editingPromptId) {
        const edBox = sc.querySelector('.entry-editor');
        if (edBox) {
          const over = edBox.getBoundingClientRect().bottom - sc.getBoundingClientRect().bottom;
          if (over > 0) sc.scrollTop += over + 8;
        }
      }
      if (draft && sc) {
        const ta = sc.querySelector('[data-pm-ta]');
        const nm = sc.querySelector('[data-pm-name]');
        const dp = sc.querySelector('[data-pm-depth]');
        const od = sc.querySelector('[data-pm-order]');
        if (ta && draft.text != null) ta.value = draft.text;
        if (nm && draft.name != null) nm.value = draft.name;
        if (dp && draft.depth != null) dp.value = draft.depth;
        if (od && draft.order != null) od.value = draft.order;
      }
    }

    /* --- MODULE 2: API (100% Source-Aware: Full Vertex AI SA/Express + Custom URL Preview + All Providers!) --- */
    function renderApiPage(stage, x, sub) {
      const st = readLiveApiState(x);

      if (sub === 1) {
        stage.innerHTML = `
          <div class="isl-combo-bar">
            <input id="isl-new-cm-name" class="isl-input pill" type="text" placeholder="输入配置名保存当前连接..." />
            <button type="button" class="isl-pill-btn primary" data-act="create-cm-profile">新建配置</button>
          </div>
          <div class="isl-scroll" style="max-height:320px">
            ${st.profiles.map((p) => {
              const isCur = st.activeProfile?.id === p.id;
              const menuOpen = islUI.profileMenuId === p.id;
              return `
                <div style="display:flex;flex-direction:column;border-bottom:1px solid var(--isl-line)">
                  <div class="dir-row" style="border-top:none">
                    <button type="button" class="dir-left" data-fm-act="pick-cm" data-fm-val="${escHtml(p.id)}">
                      <span class="dir-av" style="width:32px;height:32px;font-size:12px">${escHtml(Array.from(p.name)[0] || 'A')}</span>
                      <span class="dir-txt">
                        <span class="dir-name">${escHtml(p.name)}</span>
                        <span class="dir-sub">${escHtml([p.model, p.url].filter(Boolean).join(' · ') || p.api)}</span>
                      </span>
                    </button>
                    ${isCur ? '<span class="entry-badge mint">当前</span>' : ''}
                    <button type="button" class="more-circle" data-cm-more="${escHtml(p.id)}">${symbol('more')}</button>
                  </div>
                  ${menuOpen ? `
                    <div style="display:flex;gap:6px;padding:0 4px 8px;justify-content:flex-end">
                      <button type="button" class="isl-pill-btn" style="height:26px;font-size:11.5px" data-cm-over="${escHtml(p.id)}">覆盖保存</button>
                      <button type="button" class="isl-pill-btn danger" style="height:26px;font-size:11.5px" data-cm-del="${escHtml(p.id)}">删除</button>
                    </div>
                  ` : ''}
                </div>
              `;
            }).join('') || '<div style="padding:20px;text-align:center;color:var(--isl-sub);font-size:12.5px">暂无已保存连接配置文件</div>'}
          </div>
        `;
        return;
      }

      const ppOpts = readPostProcOptions();
      const ppLabel = ppOpts.find((p) => p.id === st.postProc)?.label || '无后处理 (默认)';
      const secText = st.activeSec ? (st.activeSec.label || '密钥已保存') : '未保存密钥';
      let sourceSpecificRows = '';

      if (st.source === 'vertexai') {
        // FULL Google Vertex AI UI (Screenshots 1 & 4 — Service Account JSON + Region + Express Mode + Optional Proxy!)
        const isSA = st.vertexAuthMode === 'full';
        const hasSA = Boolean(st.activeSec);
        sourceSpecificRows = `
          <div class="isl-row">
            <span class="isl-row-lbl">验证模式</span>
            <div class="isl-seg">
              <button type="button" class="${isSA ? 'active' : ''}" data-vtx-mode="full">服务账号 JSON</button>
              <button type="button" class="${!isSA ? 'active' : ''}" data-vtx-mode="express">Express 密钥</button>
            </div>
          </div>

          ${isSA ? `
            <div class="isl-row">
              <span class="isl-row-lbl">服务账号</span>
              <div style="display:flex;gap:5px;align-items:center;min-width:0">
                ${st.secList.length > 1 ? `<button type="button" class="entry-badge blue" data-open-fm="api-secrets">切换(${st.secList.length})⌄</button>` : `
                  <span class="entry-badge ${hasSA ? 'mint' : ''}" style="max-width:146px;overflow:hidden;text-overflow:ellipsis">${escHtml(hasSA ? secText.replace(/^密钥已保存\s*/, '✓ ') : '未配置 JSON')}</span>
                `}
                <button type="button" class="entry-badge" data-act="tog-key-edit">${islUI.editingKeyOpen ? '收起' : '配置 JSON'}</button>
              </div>
            </div>
            ${islUI.editingKeyOpen ? `
              <div style="display:flex;flex-direction:column;gap:6px;padding:4px 0 8px">
                <textarea id="isl-vtx-sa-inp" class="isl-textarea" style="min-height:84px;font-family:monospace;font-size:11.5px" placeholder='粘贴 Google Cloud Service Account JSON ({"type":"service_account",...})'></textarea>
                <div style="display:flex;justify-content:space-between;gap:6px">
                  <button type="button" class="isl-pill-btn white" style="height:29px" data-act="upload-vtx-json">上传 .json 文件</button>
                  <button type="button" class="isl-pill-btn primary" style="height:29px" data-act="validate-vtx-json">验证并保存 JSON</button>
                </div>
              </div>
            ` : ''}
          ` : `
            <div class="isl-row">
              <span class="isl-row-lbl">Express 密钥</span>
              <div style="display:flex;gap:5px;align-items:center">
                ${st.secList.length > 1 ? `<button type="button" class="entry-badge blue" data-open-fm="api-secrets">切换(${st.secList.length})⌄</button>` : `<span style="font-size:11.5px;color:var(--isl-sub)">${escHtml(secText)}</span>`}
                <button type="button" class="entry-badge" data-act="tog-key-edit">${islUI.editingKeyOpen ? '收起' : '新密钥'}</button>
              </div>
            </div>
            ${islUI.editingKeyOpen ? `
              <div class="isl-combo-bar" style="padding:2px 0 8px">
                <input id="isl-api-key-inp" class="isl-input" style="height:31px" type="password" placeholder="粘贴 Vertex Express API Key..." />
                <button type="button" class="isl-pill-btn primary" style="height:31px" data-act="write-api-key">保存</button>
              </div>
            ` : ''}
            <div class="isl-row">
              <span class="isl-row-lbl">项目 ID (可选)</span>
              <input id="isl-vtx-proj-inp" class="isl-input" style="height:28px;max-width:190px;font-size:12px" type="text" value="${escHtml(st.vertexProjectId)}" placeholder="GCP Project ID" />
            </div>
          `}

          <div class="isl-row">
            <span class="isl-row-lbl">地区 (Region)</span>
            <button type="button" class="isl-row-val" data-open-fm="vertex-regions">
              <span>${escHtml(st.vertexRegion)}</span>${symbol('chev')}
            </button>
          </div>

          <div class="isl-row">
            <span class="isl-row-lbl">反向代理 (可选)</span>
            <button type="button" class="entry-badge ${st.url ? 'blue' : ''}" data-act="tog-proxy-box">${st.url ? '已启用反代 ⌄' : (islUI.proxyOpen ? '收起' : '直连模式 ⌄')}</button>
          </div>
          ${islUI.proxyOpen || st.url ? `
            <div style="display:flex;gap:6px;padding:2px 0 8px">
              <input id="isl-api-url-inp" class="isl-input" style="flex:1;height:30px;font-size:12px" type="url" value="${escHtml(st.url)}" placeholder="可选反代 URL (留空则官方直连)" />
              <input id="isl-api-proxypass-inp" class="isl-input" style="width:86px;height:30px;font-size:12px" type="password" value="${escHtml(st.proxyPass)}" placeholder="反代密码" />
            </div>
          ` : ''}
        `;
      } else if (st.source === 'custom') {
        // FULL Custom OpenAI / Gemini / Claude Compatible UI (Screenshot 6 — Endpoint Preview + /v1 helper + Extra Params!)
        const cleanBase = st.url.replace(/\/+$/, '');
        const needV1 = st.fmt === 'openai_compat' && cleanBase && !/\/v\d+$/i.test(cleanBase);
        const suffix = st.fmt === 'claude_messages' ? '/messages' : st.fmt === 'gemini_generate_content' ? '/models/{model}:generateContent' : '/chat/completions';
        const previewUrl = cleanBase ? `${cleanBase}${suffix}` : '';

        sourceSpecificRows = `
          <div style="display:flex;flex-direction:column;gap:5px;padding:7px 0;border-top:1px solid var(--isl-line)">
            <div style="display:flex;align-items:center;justify-content:space-between">
              <span class="isl-row-lbl">自定义端点 (基础 URL)</span>
              ${needV1 ? `<button type="button" class="entry-badge blue" data-act="append-v1">＋ 补全 /v1</button>` : ''}
            </div>
            <input id="isl-api-url-inp" class="isl-input" style="height:32px;font-size:12.4px" type="url" value="${escHtml(st.url)}" placeholder="https://api.example.com/v1" />
            ${previewUrl ? `<div class="url-preview">端点预览: ${escHtml(previewUrl)}</div>` : ''}
          </div>

          <div class="isl-row">
            <span class="isl-row-lbl">API 密钥</span>
            <div style="display:flex;gap:5px;align-items:center;min-width:0">
              ${st.secList.length > 1 ? `<button type="button" class="entry-badge blue" data-open-fm="api-secrets">切换(${st.secList.length})⌄</button>` : `<span style="font-size:11.4px;color:var(--isl-sub);max-width:148px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escHtml(secText)}</span>`}
              <button type="button" class="entry-badge" data-act="tog-key-edit">${islUI.editingKeyOpen ? '收起' : '新密钥'}</button>
            </div>
          </div>
          ${islUI.editingKeyOpen ? `
            <div class="isl-combo-bar" style="padding:2px 0 8px">
              <input id="isl-api-key-inp" class="isl-input" style="height:31px" type="password" placeholder="粘贴 API Key (加密写入酒馆保险箱)" />
              <button type="button" class="isl-pill-btn primary" style="height:31px" data-act="write-api-key">写入</button>
            </div>
          ` : ''}

          <div class="isl-row">
            <span class="isl-row-lbl">附加请求参数</span>
            <button type="button" class="entry-badge ${(st.includeBody || st.excludeBody || st.includeHeaders) ? 'blue' : ''}" data-act="tog-extra-params">${islUI.extraParamsOpen ? '收起' : ((st.includeBody || st.includeHeaders) ? '已配置 ⌄' : '展开配置 ⌄')}</button>
          </div>
          ${islUI.extraParamsOpen ? `
            <div style="display:flex;flex-direction:column;gap:5px;padding:2px 0 8px">
              <textarea id="isl-inc-body" class="isl-textarea" style="min-height:54px;font-family:monospace;font-size:11.5px" placeholder="附加 Body 参数 (YAML / JSON，如 enable_thinking: true)">${escHtml(st.includeBody)}</textarea>
              <input id="isl-exc-body" class="isl-input" style="height:29px;font-family:monospace;font-size:11.5px" type="text" value="${escHtml(st.excludeBody)}" placeholder="排除参数 (逗号分隔，如 frequency_penalty)" />
              <input id="isl-inc-hdr" class="isl-input" style="height:29px;font-family:monospace;font-size:11.5px" type="text" value="${escHtml(st.includeHeaders)}" placeholder='附加请求头 JSON (如 {"X-Custom":"1"})' />
            </div>
          ` : ''}
        `;
      } else {
        // Official / Cloud Providers (Google AI Studio, OpenRouter, Claude, OpenAI, DeepSeek, etc.)
        sourceSpecificRows = `
          <div class="isl-row">
            <span class="isl-row-lbl">API 密钥</span>
            <div style="display:flex;gap:5px;align-items:center;min-width:0">
              ${st.secList.length > 1 ? `<button type="button" class="entry-badge blue" data-open-fm="api-secrets">切换(${st.secList.length})⌄</button>` : `<span style="font-size:11.4px;color:var(--isl-sub);max-width:148px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escHtml(secText)}</span>`}
              <button type="button" class="entry-badge" data-act="tog-key-edit">${islUI.editingKeyOpen ? '收起' : '新密钥'}</button>
            </div>
          </div>
          ${islUI.editingKeyOpen ? `
            <div class="isl-combo-bar" style="padding:2px 0 8px">
              <input id="isl-api-key-inp" class="isl-input" style="height:31px" type="password" placeholder="粘贴 ${escHtml(st.spec.short)} API Key..." />
              <button type="button" class="isl-pill-btn primary" style="height:31px" data-act="write-api-key">写入</button>
            </div>
          ` : ''}
          ${st.spec.urlMode === 'reverse_proxy' ? `
            <div class="isl-row">
              <span class="isl-row-lbl">反向代理 (可选)</span>
              <button type="button" class="entry-badge ${st.url ? 'blue' : ''}" data-act="tog-proxy-box">${st.url ? '已启用反代 ⌄' : (islUI.proxyOpen ? '收起' : '直连模式 ⌄')}</button>
            </div>
            ${islUI.proxyOpen || st.url ? `
              <div style="display:flex;gap:6px;padding:2px 0 8px">
                <input id="isl-api-url-inp" class="isl-input" style="flex:1;height:30px;font-size:12px" type="url" value="${escHtml(st.url)}" placeholder="反代 URL (留空则官方直连)" />
                <input id="isl-api-proxypass-inp" class="isl-input" style="width:86px;height:30px;font-size:12px" type="password" value="${escHtml(st.proxyPass)}" placeholder="密码" />
              </div>
            ` : ''}
          ` : ''}
        `;
      }

      stage.innerHTML = `
        <div style="display:flex;align-items:center;gap:6px">
          <button type="button" class="isl-sel-btn" style="flex:1" data-open-fm="api-profiles">
            <span>${escHtml(st.activeProfile ? st.activeProfile.name : '<None> 手动当前连接')}</span>
            ${symbol('chev')}
          </button>
          <button type="button" class="isl-pill-btn white" style="height:36px" data-act="update-cm-profile">保存</button>
          <button type="button" class="isl-pill-btn white" style="height:36px;padding:0 11px" data-isl-sub="1" title="新建或管理连接配置">＋</button>
        </div>

        <div class="isl-well tight">
          <div class="isl-row">
            <span class="isl-row-lbl">补全来源</span>
            <button type="button" class="isl-row-val" data-open-fm="api-sources">
              <span>${escHtml(st.spec.label)}</span>${symbol('chev')}
            </button>
          </div>

          ${sourceSpecificRows}

          <div class="isl-row">
            <span class="isl-row-lbl">提示词后处理</span>
            <button type="button" class="isl-row-val" data-open-fm="api-postproc">
              <span>${escHtml(ppLabel)}</span>${symbol('chev')}
            </button>
          </div>

          <div class="isl-row">
            <span class="isl-row-lbl">自动连接上次服务</span>
            <button type="button" class="isl-sw" role="switch" aria-checked="${st.autoConnect}" data-act="tog-auto-connect"></button>
          </div>
        </div>

        ${islUI.apiStatus ? `<div style="font-size:11.5px;color:var(--isl-ok);padding:0 4px">${escHtml(islUI.apiStatus)}</div>` : ''}

        <div class="isl-footer-bar">
          <div style="display:flex;align-items:center;gap:6px">
            <button type="button" class="isl-go-btn" data-act="connect-test">
              <span>${islUI.apiConnecting ? '连接中...' : '连接'}</span>
              <span class="isl-go-arrow">${symbol('arrowR')}</span>
            </button>
            <button type="button" class="isl-pill-btn white" style="height:36px;padding:0 10px" data-act="send-test-msg" title="发送测试消息验证密钥与区域">测试消息</button>
          </div>
          <button type="button" class="isl-sel-btn" style="max-width:186px" data-open-fm="api-models" title="点击切换或输入模型">
            <span>${escHtml(st.model || '选择模型')}</span>
            ${symbol('chev')}
          </button>
        </div>
      `;
    }

    /* --- MODULE 3: 角色 (Bindings Unified on Quick View + Complete V2 Card Editor + Gallery) --- */
    function renderCharPage(stage, x, sub) {
      const prof = readCharProfile(x);
      const libData = readCharacterLibrary(x);
      const pState = readPersonasState(x);
      const activeP = pState.list.find((p) => p.active) || pState.list[0];
      const boundPr = getBoundPresetForKey(x.key);

      if (sub === 2) {
        const q = islUI.charQuery.trim().toLowerCase();
        const filtered = libData.items.filter((it) => {
          if (islUI.charFilter === 'fav' && !it.fav) return false;
          if (islUI.charFilter.startsWith('folder:') && it.folderId !== islUI.charFilter) return false;
          if (q && !it.name.toLowerCase().includes(q)) return false;
          return true;
        });

        stage.innerHTML = `
          <div class="isl-combo-bar">
            <input id="isl-char-q" class="isl-input pill" type="search" value="${escHtml(islUI.charQuery)}" placeholder="搜索角色..." />
            <button type="button" class="isl-pill-btn primary" data-act="import-char-file">导入卡</button>
          </div>
          <div style="display:flex;gap:5px;overflow-x:auto;scrollbar-width:none">
            <button type="button" class="isl-pill-btn ${islUI.charFilter === 'all' ? 'primary' : ''}" style="height:27px" data-c-flt="all">全部 ${libData.items.length}</button>
            <button type="button" class="isl-pill-btn ${islUI.charFilter === 'fav' ? 'primary' : ''}" style="height:27px" data-c-flt="fav">★ 收藏</button>
            ${libData.folders.map((f) => `<button type="button" class="isl-pill-btn ${islUI.charFilter === f.id ? 'primary' : ''}" style="height:27px" data-c-flt="${escHtml(f.id)}">${escHtml(f.name)}</button>`).join('')}
          </div>
          <div class="isl-scroll" style="max-height:336px">
            <div class="char-grid-3">
              ${filtered.map((it) => `
                <button type="button" class="char-tile" data-pick-chid="${it.chid}">
                  <div class="char-tile-box ${it.active ? 'active' : ''}">
                    <span>${escHtml(Array.from(it.name)[0] || '·')}</span>
                    ${it.thumb ? `<img src="${escHtml(it.thumb)}" alt="" onerror="this.remove()" />` : ''}
                    ${it.active ? `<span class="char-tile-check">${symbol('check')}</span>` : ''}
                    <span class="char-tile-star ${it.fav ? 'on' : ''}" data-star-av="${escHtml(it.avatar)}" data-star-chid="${it.chid}">★</span>
                  </div>
                  <span class="char-tile-name">${escHtml(it.name)}</span>
                </button>
              `).join('') || '<div style="grid-column:1/-1;padding:24px;text-align:center;color:var(--isl-sub)">暂无匹配角色</div>'}
            </div>
          </div>
        `;
        return;
      }

      if (sub === 1) {
        const fld = islUI.charEditField;
        const valMap = {
          description: prof.description,
          personality: prof.personality,
          scenario: prof.scenario,
          first_mes: prof.greetings[clamp(islUI.greetIdx, 0, prof.greetings.length - 1)] || '',
          system_prompt: prof.systemPrompt,
          creator_notes: prof.creatorNotes,
        };
        const curVal = valMap[fld] ?? prof.description;

        stage.innerHTML = `
          <div class="isl-well tight">
            <label class="isl-row">
              <span class="isl-row-lbl">角色名称</span>
              <input id="isl-ch-name" type="text" value="${escHtml(prof.name)}" style="border:none;background:none;text-align:right;font-size:13.5px;font-weight:650;color:var(--isl-ink);outline:none;width:68%" />
            </label>
          </div>

          <div style="display:flex;align-items:center;justify-content:space-between;gap:6px">
            <div class="isl-seg">
              ${[['description', '描述'], ['personality', '性格'], ['scenario', '场景'], ['first_mes', `开场#${islUI.greetIdx + 1}`], ['system_prompt', '指令'], ['creator_notes', '备注']].map(([k, l]) => `<button type="button" class="${fld === k ? 'active' : ''}" data-ch-fld="${k}">${l}</button>`).join('')}
            </div>
            <span style="font-size:11px;color:var(--isl-sub)">${curVal.length} 字</span>
          </div>

          <textarea id="isl-ch-text" class="isl-textarea" style="min-height:150px" placeholder="编辑当前字段内容...">${escHtml(curVal)}</textarea>

          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
            <div style="display:flex;gap:6px">
              <button type="button" class="isl-pill-btn white" data-act="export-char-json">导出 JSON</button>
              ${fld === 'first_mes' ? `<button type="button" class="isl-pill-btn white" data-act="add-char-greet">＋开场白</button>` : ''}
            </div>
            <button type="button" class="isl-pill-btn primary" data-act="save-char-edit">保存修改</button>
          </div>
        `;
        return;
      }

      if (islUI.greetCharKey !== x.key) {
        islUI.greetCharKey = x.key;
        const chat0 = x.c.chat?.[0];
        islUI.greetIdx = Number.isInteger(chat0?.swipe_id) ? clamp(chat0.swipe_id, 0, Math.max(0, prof.greetings.length - 1)) : 0;
      }
      const gTotal = Math.max(1, prof.greetings.length);
      const gIdx = clamp(islUI.greetIdx, 0, gTotal - 1);
      const greetTxt = String(prof.greetings[gIdx] || '')
        .replace(/\{\{char\}\}/gi, prof.name)
        .replace(/\{\{user\}\}/gi, activeP?.name || x.user)
        .replace(/<[^>]+>/g, '')
        .trim();
      const top3 = libData.recent.slice(0, 3);
      const canApplyGreet = Array.isArray(x.c.chat) && x.c.chat.length === 1 && !x.c.chat[0]?.is_user;

      stage.innerHTML = `
        <div class="char-hero">
          <div class="char-portrait">
            <span>${escHtml(Array.from(prof.name || '·')[0])}</span>
            ${prof.thumb ? `<img src="${escHtml(prof.thumb)}" alt="" onerror="this.remove()" />` : ''}
          </div>
          <div class="char-summary">
            <strong class="char-name">${escHtml(prof.name)}</strong>
            <div class="char-bio">${escHtml(prof.bio)}</div>
            <div class="bind-chip-row">
              <button type="button" class="mini-bind-pill" data-open-fm="char-persona" title="切换或绑定专属人设">
                <span>${escHtml(activeP ? (activeP.title ? `${activeP.name}·${activeP.title}` : activeP.name) : x.user)}</span>
                ${symbol('chev')}
              </button>
              <button type="button" class="mini-bind-pill" data-open-fm="char-world" title="绑定角色主世界书">
                <span>${escHtml(prof.world || '绑世界书')}</span>
                ${symbol('chev')}
              </button>
              <button type="button" class="mini-bind-pill" data-open-fm="char-preset" title="绑定角色专属预设">
                <span>${escHtml(boundPr || '绑预设')}</span>
                ${symbol('chev')}
              </button>
            </div>
          </div>
        </div>

        <div class="isl-well">
          <div style="display:flex;align-items:center;justify-content:space-between">
            <strong style="font-size:12.8px">开场白</strong>
            <div style="display:flex;align-items:center;gap:6px">
              ${canApplyGreet ? `<button type="button" class="entry-badge mint" data-act="apply-greet-floor0">同步首楼</button>` : ''}
              <button type="button" class="isl-icon-btn" style="width:24px;height:24px" data-greet-step="-1">${symbol('left')}</button>
              <span style="font-size:12px;color:var(--isl-sub);font-variant-numeric:tabular-nums">${gIdx + 1} / ${gTotal}</span>
              <button type="button" class="isl-icon-btn" style="width:24px;height:24px" data-greet-step="1">${symbol('right')}</button>
            </div>
          </div>
          <div style="font-size:12.6px;line-height:1.58;color:var(--isl-ink);opacity:.9;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;white-space:pre-line">${escHtml(greetTxt || '（暂无开场白）')}</div>
        </div>

        ${top3.length ? `
          <div style="display:flex;flex-direction:column;gap:6px">
            <div style="display:flex;justify-content:space-between;align-items:center">
              <strong style="font-size:12.8px">最近切换</strong>
              <button type="button" style="font-size:12px;color:var(--isl-sub);display:inline-flex;align-items:center;gap:2px" data-isl-sub="2">全部 (${libData.items.length}) ${symbol('right')}</button>
            </div>
            <div class="char-grid-3">
              ${top3.map((it) => `
                <button type="button" class="char-tile" data-pick-chid="${it.chid}">
                  <div class="char-tile-box ${it.active ? 'active' : ''}">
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
        const filtered = pState.list.filter((p) => !q || `${p.name} ${p.title} ${p.description}`.toLowerCase().includes(q));
        stage.innerHTML = `
          <div class="isl-combo-bar">
            <input id="isl-p-query" class="isl-input pill" type="text" value="${escHtml(islUI.personaQuery)}" placeholder="搜索或输入新人设名称..." />
            <button type="button" class="isl-pill-btn primary" data-act="create-persona">新建</button>
          </div>
          <div class="isl-scroll" style="max-height:320px">
            ${filtered.map((p) => `
              <div class="dir-row">
                <button type="button" class="dir-left" data-fm-act="pick-persona" data-fm-val="${escHtml(p.id)}">
                  <span class="dir-av">
                    <span>${escHtml(Array.from(p.name)[0] || '·')}</span>
                    ${p.thumb ? `<img src="${escHtml(p.thumb)}" alt="" onerror="this.remove()" />` : ''}
                  </span>
                  <span class="dir-txt">
                    <span class="dir-name">
                      <span>${escHtml(p.name)}</span>
                      ${p.title ? `<span class="entry-badge">${escHtml(p.title)}</span>` : ''}
                    </span>
                    <span class="dir-sub">${escHtml(p.description.replace(/\s+/g, ' ').slice(0, 42) || '暂无设定描述')}</span>
                  </span>
                </button>
                ${p.active ? '<span class="entry-badge mint">当前</span>' : ''}
                <button type="button" class="more-circle" data-edit-persona="${escHtml(p.id)}" title="编辑">${symbol('edit')}</button>
              </div>
            `).join('')}
          </div>
        `;
        return;
      }

      const headHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px">
          <div style="display:flex;align-items:center;gap:11px;min-width:0">
            <span class="dir-av" style="width:44px;height:44px;font-size:15px">
              <span>${escHtml(Array.from(curP.name)[0] || '·')}</span>
              ${curP.thumb ? `<img src="${escHtml(curP.thumb)}" alt="" onerror="this.remove()" />` : ''}
            </span>
            <div style="min-width:0;display:flex;flex-direction:column;gap:2px">
              <div style="display:flex;align-items:baseline;gap:6px">
                <strong style="font-size:16px;font-weight:700">${escHtml(curP.name)}</strong>
                ${curP.title ? `<span style="font-size:12px;color:var(--isl-sub)">(${escHtml(curP.title)})</span>` : ''}
              </div>
              <span style="font-size:11.5px;color:var(--isl-sub)">${curP.description.length} 字${curP.boundToChar ? ' · 已绑当前角色' : ''}</span>
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:6px;flex:none">
            ${curP.active ? '<span class="entry-badge mint">当前</span>' : `<button type="button" class="isl-pill-btn primary" style="height:27px" data-fm-act="pick-persona" data-fm-val="${escHtml(curP.id)}">启用</button>`}
            <button type="button" class="isl-sel-btn" style="height:31px;padding:0 9px 0 11px;font-size:12px" data-open-fm="personas"><span>切换</span>${symbol('chev')}</button>
          </div>
        </div>
      `;

      if (!isDeep) {
        stage.innerHTML = `
          ${headHTML}
          <div class="isl-well" style="cursor:pointer" data-act="tog-deep">
            <div style="font-size:12.8px;line-height:1.6;color:var(--isl-ink);opacity:.9;display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden;white-space:pre-line">${escHtml(curP.description || '点此展开编辑人设描述、版本备注与插入位置...')}</div>
          </div>
        `;
        return;
      }

      stage.innerHTML = `
        ${headHTML}
        <div style="display:grid;grid-template-columns:1fr 1.1fr;gap:7px">
          <input id="isl-p-name" class="isl-input" type="text" value="${escHtml(curP.name)}" placeholder="人设名字" />
          <input id="isl-p-remark" class="isl-input" type="text" value="${escHtml(curP.title)}" placeholder="版本备注 (区分同名)" />
        </div>
        <textarea id="isl-p-desc" class="isl-textarea" style="min-height:118px" placeholder="输入人物设定提示词...">${escHtml(curP.description)}</textarea>
        <div class="isl-well tight">
          <div class="isl-row">
            <span class="isl-row-lbl">插入位置</span>
            <div class="isl-seg">
              ${[[0, '预设槽'], [2, '注释前'], [3, '注释后'], [4, '@D深度'], [9, '禁用']].map(([v, l]) => `<button type="button" class="${curP.position === v ? 'active' : ''}" data-p-pos="${v}">${l}</button>`).join('')}
            </div>
          </div>
          ${x.subject && !x.group ? `
            <div class="isl-row">
              <span class="isl-row-lbl">绑定至当前角色 (${escHtml(x.name)})</span>
              <button type="button" class="isl-sw" role="switch" aria-checked="${curP.boundToChar}" data-bind-p-char="${escHtml(curP.id)}"></button>
            </div>
          ` : ''}
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center">
          <div style="display:flex;gap:6px">
            <button type="button" class="isl-pill-btn white" data-act="dup-persona">复制变体</button>
            ${pState.list.length > 1 ? `<button type="button" class="isl-pill-btn danger" data-act="del-persona">删除</button>` : ''}
          </div>
          <button type="button" class="isl-pill-btn primary" data-act="save-persona">保存人设</button>
        </div>
      `;
    }

    /* --- MODULE 5: 世界书 (Complete 8 Positions, Secondary Keys, Probability, Depth & Order!) --- */
    function renderWorldPage(stage, x, sub) {
      const prof = readCharProfile(x);
      const allBooks = listWorldBookNames(x);
      const globalActives = listActiveGlobalBooks();
      const curBook = islUI.activeBookName || prof.world || globalActives[0] || allBooks[0] || '';

      if (curBook && islUI.loadedBookName !== curBook && !islUI.loadingBook) {
        ensureWorldBookLoaded(curBook).then(() => openMenu === 'world' && schedulePanel());
      }

      if (sub === 1) {
        stage.innerHTML = `
          <div class="isl-combo-bar">
            <input id="isl-new-wb-name" class="isl-input pill" type="text" placeholder="输入新世界书名称..." />
            <button type="button" class="isl-pill-btn primary" data-act="create-wbook">新建</button>
            <button type="button" class="isl-pill-btn white" data-act="import-wbook">导入</button>
          </div>
          <div class="isl-scroll" style="max-height:320px">
            ${allBooks.map((b) => {
              const gOn = globalActives.includes(b);
              const isPrimary = prof.world === b;
              return `
                <div class="dir-row">
                  <button type="button" class="dir-left" data-fm-act="pick-wbook" data-fm-val="${escHtml(b)}">
                    <span class="chk-circle ${gOn || isPrimary ? 'on' : ''}" data-tog-gbook="${escHtml(b)}">${symbol('check')}</span>
                    <span class="dir-txt">
                      <span class="dir-name">
                        <span>${escHtml(b)}</span>
                        ${isPrimary ? '<span class="entry-badge mint">角色主书</span>' : gOn ? '<span class="entry-badge blue">全局开启</span>' : ''}
                      </span>
                    </span>
                  </button>
                  ${prof.valid ? `<button type="button" class="isl-pill-btn ${isPrimary ? 'mint' : 'white'}" style="height:26px;font-size:11.5px" data-fm-act="bind-char-wb" data-fm-val="${isPrimary ? '' : escHtml(b)}">${isPrimary ? '已绑' : '绑角色'}</button>` : ''}
                </div>
              `;
            }).join('') || '<div style="padding:22px;text-align:center;color:var(--isl-sub)">暂无世界书</div>'}
          </div>
        `;
        return;
      }

      const entriesObj = islUI.loadedBookData?.entries || {};
      const q = islUI.worldQuery.trim().toLowerCase();
      const entries = Object.entries(entriesObj).map(([k, v]) => {
        const pos = Number(v?.position ?? 0);
        const role = Number(v?.role ?? 0);
        const posLabel = LORE_POSITIONS.find((lp) => lp.pos === pos && (pos !== 4 || lp.role === role))?.label || '↑ 角色定义前';
        return {
          rawKey: k,
          comment: String(v?.comment || (Array.isArray(v?.key) ? v.key[0] : '') || '未命名条目'),
          keys: Array.isArray(v?.key) ? v.key.join(', ') : '',
          secKeys: Array.isArray(v?.keysecondary) ? v.keysecondary.join(', ') : '',
          content: String(v?.content || ''),
          constant: Boolean(v?.constant),
          enabled: !v?.disable,
          position: pos,
          role,
          posLabel,
          depth: Number(v?.depth ?? 4),
          order: Number(v?.order ?? 100),
          prob: Number(v?.probability ?? 100),
        };
      }).filter((e) => !q || `${e.comment} ${e.keys} ${e.content}`.toLowerCase().includes(q));

      const isCharBook = Boolean(prof.valid && curBook && prof.world === curBook);

      stage.innerHTML = `
        <div style="display:flex;align-items:center;gap:6px">
          <button type="button" class="isl-sel-btn" style="flex:1" data-open-fm="worldbooks">
            <span>${escHtml(curBook || '未选择世界书')}${isCharBook ? ' · 主书' : ''}</span>
            ${symbol('chev')}
          </button>
          ${curBook ? `<button type="button" class="isl-pill-btn white" style="height:36px" data-act="export-wbook">导出</button>` : ''}
        </div>

        <div style="display:flex;gap:6px;align-items:center">
          <input id="isl-wi-q" class="isl-input pill" style="height:30px;flex:1;font-size:12px" type="search" value="${escHtml(islUI.worldQuery)}" placeholder="搜索条目或关键词 (${entries.length})..." />
          ${curBook ? `<button type="button" class="isl-pill-btn primary" style="height:30px" data-act="add-wi-entry">＋ 条目</button>` : ''}
        </div>

        <div class="isl-scroll" style="max-height:${islUI.editingLoreUid ? '364px' : '282px'};gap:1px">
          ${entries.map((en) => {
            const isEd = islUI.editingLoreUid === en.rawKey;
            return `
              <div class="entry-item">
                <div class="entry-line">
                  <button type="button" class="chk-circle ${en.enabled ? (en.constant ? 'on blue' : 'on') : ''}" data-wi-tog="${escHtml(en.rawKey)}">${symbol('check')}</button>
                  <button type="button" class="entry-title-btn ${en.enabled ? '' : 'off'}" data-wi-edit="${escHtml(en.rawKey)}">${escHtml(en.comment)}</button>
                  <button type="button" class="entry-badge ${en.constant ? 'blue' : 'mint'}" data-wi-mode="${escHtml(en.rawKey)}" title="点击切换蓝灯常驻/绿灯关键词">${en.constant ? '常驻' : (en.keys.slice(0, 10) || '关键词')}</button>
                </div>
                ${isEd ? `
                  <div class="entry-editor">
                    <input class="isl-input" style="height:31px" type="text" value="${escHtml(en.comment)}" placeholder="条目标题" data-wi-title="${escHtml(en.rawKey)}" />
                    <div style="display:grid;grid-template-columns:1.2fr 1fr;gap:6px">
                      <input class="isl-input" style="height:30px" type="text" value="${escHtml(en.keys)}" placeholder="主关键词 (逗号分隔)" data-wi-keys="${escHtml(en.rawKey)}" />
                      <input class="isl-input" style="height:30px" type="text" value="${escHtml(en.secKeys)}" placeholder="次要关键词 (可选)" data-wi-seckeys="${escHtml(en.rawKey)}" />
                    </div>
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:5px;flex-wrap:wrap">
                      <button type="button" class="isl-sel-btn" style="height:29px;font-size:11.8px;padding:0 9px 0 11px" data-open-fm="lore-pos:${escHtml(en.rawKey)}">
                        <span>${escHtml(en.posLabel)}</span>${symbol('chev')}
                      </button>
                      <div style="display:flex;align-items:center;gap:4px">
                        ${en.position === 4 ? `<span style="font-size:11px;color:var(--isl-sub)">深度</span><input class="isl-input" style="width:46px;height:26px;text-align:center;padding:0 3px" type="number" value="${en.depth}" data-wi-depth="${escHtml(en.rawKey)}" />` : ''}
                        <span style="font-size:11px;color:var(--isl-sub)">顺序</span>
                        <input class="isl-input" style="width:50px;height:26px;text-align:center;padding:0 3px" type="number" value="${en.order}" data-wi-order="${escHtml(en.rawKey)}" />
                        <span style="font-size:11px;color:var(--isl-sub)">%</span>
                        <input class="isl-input" style="width:46px;height:26px;text-align:center;padding:0 3px" type="number" min="0" max="100" value="${en.prob}" data-wi-prob="${escHtml(en.rawKey)}" />
                      </div>
                    </div>
                    <textarea class="isl-textarea" data-wi-content="${escHtml(en.rawKey)}" placeholder="输入世界书设定内容 (${estimateTokens(en.content)} tok)...">${escHtml(en.content)}</textarea>
                    <div style="display:flex;justify-content:space-between">
                      <button type="button" class="isl-pill-btn danger" style="height:27px" data-wi-del="${escHtml(en.rawKey)}">删除</button>
                      <button type="button" class="isl-pill-btn primary" style="height:27px" data-wi-save="${escHtml(en.rawKey)}">保存条目</button>
                    </div>
                  </div>
                ` : ''}
              </div>
            `;
          }).join('') || `<div style="padding:22px;text-align:center;color:var(--isl-sub);font-size:12.5px">${islUI.loadingBook ? '读取中...' : '暂无世界书条目'}</div>`}
        </div>
      `;
    }

    /* --- MODULE 6: 正则 · 快回 --- */
    function renderRegexQrPage(stage, x, sub) {
      if (sub === 1) {
        const qrApi = w.quickReplyApi;
        const sets = typeof qrApi?.listSets === 'function' ? qrApi.listSets() : [];
        const globalLinks = Array.isArray(qrApi?.settings?.config?.setList) ? qrApi.settings.config.setList : [];
        const charLinks = Array.isArray(qrApi?.settings?.charConfig?.setList) ? qrApi.settings.charConfig.setList : [];
        const activeSets = [...charLinks, ...globalLinks].map((l) => l?.set).filter((s) => s && !s.isDeleted);

        stage.innerHTML = `
          <div class="isl-well tight">
            <div class="isl-row">
              <span class="isl-row-lbl">启用底部快速回复栏 (QR)</span>
              <button type="button" class="isl-sw" role="switch" aria-checked="${qrApi?.settings?.isEnabled !== false}" data-act="tog-qr-enabled"></button>
            </div>
          </div>
          ${activeSets.length ? `
            <div class="isl-scroll" style="max-height:280px;gap:8px">
              ${activeSets.map((set) => `
                <div class="isl-well" style="gap:7px">
                  <div class="grp-mint-pill mint" style="align-self:flex-start">${symbol('cube')}<span>${escHtml(set.name)}</span></div>
                  <div style="display:flex;gap:6px;flex-wrap:wrap">
                    ${(Array.isArray(set.qrList) ? set.qrList : []).filter((q) => !q?.isHidden).map((q) => `
                      <button type="button" class="isl-pill-btn white" style="height:28px" data-fire-qr="${escHtml(set.name)}|${escHtml(String(q.id ?? q.label))}">${escHtml(q.label || q.title || '执行')}</button>
                    `).join('') || '<span style="font-size:12px;color:var(--isl-sub)">此集合无可见按钮</span>'}
                  </div>
                </div>
              `).join('')}
            </div>
          ` : `
            <div style="padding:20px;text-align:center;color:var(--isl-sub);font-size:12.5px">
              ${sets.length ? `共 ${sets.length} 个 QR 集合可用` : '当前未配置快速回复 (QR) 集合'}
            </div>
          `}
        `;
        return;
      }

      const globalList = Array.isArray(x.c?.extensionSettings?.regex) ? x.c.extensionSettings.regex : [];
      const scopedList = Array.isArray(x.subject?.data?.extensions?.regex_scripts) ? x.subject.data.extensions.regex_scripts : [];
      const isScoped = islUI.regexScope === 'scoped';
      const list = isScoped ? scopedList : globalList;

      stage.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between">
          <div class="isl-seg">
            <button type="button" class="${!isScoped ? 'active' : ''}" data-rx-scope="global">全局 (${globalList.length})</button>
            <button type="button" class="${isScoped ? 'active' : ''}" data-rx-scope="scoped">角色 (${scopedList.length})</button>
          </div>
          <button type="button" class="isl-pill-btn primary" style="height:28px" data-act="add-regex">＋ 新建</button>
        </div>

        <div class="isl-scroll" style="max-height:${islUI.editingRegexId ? '360px' : '295px'};gap:1px">
          ${list.map((rx, idx) => {
            const id = String(rx?.id || idx);
            const on = !rx?.disabled;
            const isEd = islUI.editingRegexId === id;
            return `
              <div class="entry-item">
                <div class="entry-line">
                  <button type="button" class="chk-circle ${on ? 'on' : ''}" data-rx-tog="${escHtml(id)}">${symbol('check')}</button>
                  <button type="button" class="entry-title-btn ${on ? '' : 'off'}" data-rx-edit="${escHtml(id)}">${escHtml(rx?.scriptName || '未命名正则')}</button>
                  <span class="entry-badge">${rx?.markdownOnly ? '仅显示' : '持久化'}</span>
                </div>
                ${isEd ? `
                  <div class="entry-editor">
                    <input class="isl-input" style="height:31px" type="text" value="${escHtml(rx?.scriptName || '')}" placeholder="脚本名称" data-rx-name="${escHtml(id)}" />
                    <input class="isl-input" style="height:31px;font-family:monospace" type="text" value="${escHtml(rx?.findRegex || '')}" placeholder="/查找正则/g" data-rx-find="${escHtml(id)}" />
                    <textarea class="isl-textarea" style="min-height:76px;font-family:monospace" placeholder="替换为..." data-rx-rep="${escHtml(id)}">${escHtml(rx?.replaceString || '')}</textarea>
                    <div style="display:flex;justify-content:space-between;align-items:center">
                      <button type="button" class="entry-badge ${rx?.markdownOnly ? 'mint' : ''}" data-rx-md="${escHtml(id)}">${rx?.markdownOnly ? '✓ 仅格式显示' : '持久改写消息'}</button>
                      <div style="display:flex;gap:5px">
                        <button type="button" class="isl-pill-btn danger" style="height:26px" data-rx-del="${escHtml(id)}">删除</button>
                        <button type="button" class="isl-pill-btn primary" style="height:26px" data-rx-save="${escHtml(id)}">保存</button>
                      </div>
                    </div>
                  </div>
                ` : ''}
              </div>
            `;
          }).join('') || '<div style="padding:22px;text-align:center;color:var(--isl-sub);font-size:12.5px">当前分类暂无正则脚本</div>'}
        </div>
      `;
    }

    /* --- MODULE 7: 聊天记录 --- */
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
            mes: String(it?.mes || '').replace(/\s+/g, ' ').slice(0, 60),
            items: it?.chat_items ?? '',
          })).filter((r) => r.id);
          schedulePanel();
        }
      } catch (_) {}
    }

    function renderRecordsOnlyPage(stage, x) {
      loadIslandChatSessions();
      const curChatId = x.id;
      const q = islUI.chatQuery.trim().toLowerCase();
      const rows = islUI.chatSessions.filter((r) => !q || `${r.id} ${r.mes}`.toLowerCase().includes(q));

      stage.innerHTML = `
        <div class="isl-combo-bar">
          <input id="isl-chat-q" class="isl-input pill" type="search" value="${escHtml(islUI.chatQuery)}" placeholder="搜索当前角色聊天记录..." />
          <button type="button" class="isl-pill-btn primary" data-act="start-new-chat">＋ 新对话</button>
        </div>
        <div class="isl-scroll" style="max-height:280px">
          ${rows.map((r) => {
            const isCur = r.id === curChatId;
            return `
              <div class="dir-row">
                <button type="button" class="dir-left" data-open-chat="${escHtml(r.id)}">
                  <span class="chk-circle ${isCur ? 'on' : ''}">${symbol('check')}</span>
                  <span class="dir-txt">
                    <span class="dir-name">${escHtml(r.id)}</span>
                    ${r.mes ? `<span class="dir-sub">${escHtml(r.mes)}</span>` : ''}
                  </span>
                </button>
                ${r.items ? `<span class="entry-badge">${r.items}</span>` : ''}
              </div>
            `;
          }).join('') || `<div style="padding:20px;text-align:center;color:var(--isl-sub);font-size:12.5px">${curChatId ? '当前对话：' + escHtml(curChatId) : '暂无聊天记录'}</div>`}
        </div>
        <button type="button" class="isl-pill-btn white" style="width:100%" data-act="open-calendar-book">打开相伴日历与完整归档</button>
      `;
    }

    /* --- MODULE 8: 外观主题 --- */
    function renderStyleOnlyPage(stage) {
      const isDeep = Boolean(islUI.deep.style);
      stage.innerHTML = `
        <div class="isl-well tight">
          <div class="isl-row">
            <span class="isl-row-lbl">主题配色</span>
            <div class="isl-seg">
              <button type="button" class="${cfg.mode === 'day' ? 'active' : ''}" data-set-mode="day">浅色</button>
              <button type="button" class="${cfg.mode === 'night' ? 'active' : ''}" data-set-mode="night">深色</button>
              <button type="button" class="${cfg.mode === 'auto' ? 'active' : ''}" data-set-mode="auto">自动</button>
            </div>
          </div>
          <div class="isl-row">
            <span class="isl-row-lbl">正文字号</span>
            <div style="display:flex;align-items:center;gap:6px">
              <button type="button" class="isl-pill-btn white" style="width:28px;height:26px;padding:0" data-font-delta="-0.5">−</button>
              <span style="min-width:40px;text-align:center;font-weight:630;font-variant-numeric:tabular-nums">${cfg.chatSize}px</span>
              <button type="button" class="isl-pill-btn white" style="width:28px;height:26px;padding:0" data-font-delta="0.5">＋</button>
            </div>
          </div>
          <div class="isl-row">
            <span class="isl-row-lbl">对话引号</span>
            <div class="isl-seg">
              ${[['pill', '胶囊'], ['threads', '虚线'], ['pure', '纯净'], ['outline', '描边']].map(([v, l]) => `<button type="button" class="${cfg.qtPreset === v ? 'active' : ''}" data-set-qt="${v}">${l}</button>`).join('')}
            </div>
          </div>
          <div class="isl-row">
            <span class="isl-row-lbl">质感与背景</span>
            <div style="display:flex;gap:5px">
              <button type="button" class="entry-badge ${cfg.material === 'glass' ? 'mint' : ''}" style="padding:4px 9px" data-act="tog-glass">${cfg.material === 'glass' ? '✓ 毛玻璃' : '纯色卡'}</button>
              <button type="button" class="entry-badge ${cfg.wallpaper === 'tt' ? 'blue' : ''}" style="padding:4px 9px" data-act="tog-wall">${cfg.wallpaper === 'tt' ? '✓ 酒馆壁纸' : '纯净底色'}</button>
            </div>
          </div>
        </div>

        ${isDeep ? `
          <div class="isl-well tight">
            <div class="isl-row">
              <span class="isl-row-lbl">正文行距</span>
              <div style="display:flex;align-items:center;gap:6px">
                <button type="button" class="isl-pill-btn white" style="width:28px;height:26px;padding:0" data-lh-delta="-0.04">−</button>
                <span style="min-width:40px;text-align:center;font-weight:630">${cfg.chatLh}</span>
                <button type="button" class="isl-pill-btn white" style="width:28px;height:26px;padding:0" data-lh-delta="0.04">＋</button>
              </div>
            </div>
            <div class="isl-row">
              <span class="isl-row-lbl">头像角标</span>
              <div class="isl-seg">
                ${[['threads', '＋号'], ['ins', '彩环'], ['circle', '纯圆'], ['square', '方角']].map(([v, l]) => `<button type="button" class="${cfg.avatarStyle === v ? 'active' : ''}" data-set-av="${v}">${l}</button>`).join('')}
              </div>
            </div>
            <div class="isl-row">
              <span class="isl-row-lbl">省电模式</span>
              <button type="button" class="isl-sw" role="switch" aria-checked="${cfg.lowPower}" data-act="tog-lowpower"></button>
            </div>
          </div>
        ` : ''}

        <div style="display:flex;gap:7px">
          <button type="button" class="isl-pill-btn" style="flex:1" data-act="tog-style-deep">${isDeep ? '收起排版细项' : '行距 · 头像 · 省电'}</button>
          <button type="button" class="isl-pill-btn white" data-act="open-appearance">完整调色盘</button>
        </div>
      `;
    }

    /* --- MODULE 9: 扩展中心 (100% Native-Free Rebuilt Extensions Hub Inside Island!) --- */
    function readInstalledExtensions(x) {
      const disabledArr = Array.isArray(x.c?.extensionSettings?.disabledExtensions)
        ? x.c.extensionSettings.disabledExtensions
        : [];
      const items = [];
      const seen = new Set();

      // 1) Mock extensions in preview harness
      if (Array.isArray(w.__gridMockExtensions)) {
        for (const m of w.__gridMockExtensions) {
          items.push({
            id: m.id,
            title: m.title,
            sub: m.sub || '已安装扩展',
            enabled: !disabledArr.includes(m.id) && m.enabled !== false,
            actions: m.actions || [],
            toggles: m.toggles || [],
            isMock: true,
            raw: m,
          });
          seen.add(m.id);
        }
      }

      // 2) Scan real DOM #extensions_settings & #extensions_settings2 .inline-drawer panels!
      const drawers = d.querySelectorAll('#extensions_settings .inline-drawer, #extensions_settings2 .inline-drawer');
      drawers.forEach((dr, idx) => {
        if (dr.closest('#' + PANEL_ID) || dr.id === PANEL_ID) return;
        const hdr = dr.querySelector('.inline-drawer-header');
        const title = hdr?.textContent?.replace(/\s+/g, ' ')?.trim();
        if (!title || seen.has(title)) return;
        seen.add(title);
        const extId = dr.id || `dom_ext_${idx}`;

        // Extract clean toggles & action buttons from inside the extension's drawer!
        const toggles = [];
        dr.querySelectorAll('input[type="checkbox"]').forEach((chk, ci) => {
          const lbl = (
            chk.closest('label')?.textContent ||
            (chk.id && dr.querySelector(`label[for="${CSS.escape(chk.id)}"]`)?.textContent) ||
            chk.parentElement?.textContent ||
            ''
          ).replace(/\s+/g, ' ').trim();
          if (lbl && lbl.length <= 36 && toggles.length < 6) {
            chk.dataset.gridMirrorChk = `${extId}_c${ci}`;
            toggles.push({ key: `${extId}_c${ci}`, label: lbl, checked: chk.checked });
          }
        });

        const actions = [];
        dr.querySelectorAll('button, .menu_button, input[type="button"]').forEach((btn, bi) => {
          if (btn.classList.contains('inline-drawer-toggle')) return;
          const lbl = (btn.textContent || btn.value || btn.getAttribute('title') || '').replace(/\s+/g, ' ').trim();
          if (lbl && lbl.length >= 2 && lbl.length <= 20 && actions.length < 6) {
            btn.dataset.gridMirrorBtn = `${extId}_b${bi}`;
            actions.push({ key: `${extId}_b${bi}`, label: lbl });
          }
        });

        items.push({
          id: extId,
          title,
          sub: `${toggles.length ? toggles.length + ' 项开关' : ''}${toggles.length && actions.length ? ' · ' : ''}${actions.length ? actions.length + ' 个操作' : ''}` || '已加载扩展模块',
          enabled: !disabledArr.includes(extId),
          toggles,
          actions,
        });
      });

      return items;
    }

    function readWandExtensionTools() {
      if (Array.isArray(w.__gridMockWandTools)) return w.__gridMockWandTools;
      const tools = [];
      d.querySelectorAll('#extensionsMenu > *, #extensionsMenu .list-group-item, #extensionsMenu .extension_container > *').forEach((el, idx) => {
        if (!(el instanceof w.HTMLElement) || el.id === EXT_ITEM_ID) return;
        const lbl = el.textContent?.replace(/\s+/g, ' ')?.trim();
        if (!lbl || lbl.length > 28) return;
        el.dataset.gridWandIdx = String(idx);
        tools.push({ key: String(idx), label: lbl });
      });
      return tools;
    }

    function renderExtensionsHubPage(stage, x, sub) {
      if (sub === 1) {
        const tools = readWandExtensionTools();
        stage.innerHTML = `
          <div class="isl-well">
            <span class="isl-row-lbl">扩展快捷动作 (魔法棒工具箱)</span>
            <div style="display:flex;gap:7px;flex-wrap:wrap">
              ${tools.map((t) => `<button type="button" class="isl-pill-btn white" style="height:32px" data-fire-wand="${escHtml(t.key)}">${escHtml(t.label)}</button>`).join('') || '<span style="font-size:12.5px;color:var(--isl-sub)">当前暂无挂载在魔法棒菜单的扩展动作</span>'}
            </div>
          </div>
        `;
        return;
      }

      if (sub === 2) {
        stage.innerHTML = `
          <div class="isl-well" style="gap:9px">
            <span class="isl-row-lbl">从 Git 仓库安装新扩展</span>
            <input id="isl-ext-git-url" class="isl-input" type="url" placeholder="https://github.com/作者/扩展仓库名" />
            <div style="display:flex;gap:6px">
              <button type="button" class="isl-pill-btn primary" style="flex:1;height:34px" data-act="install-git-ext">安装扩展</button>
              <button type="button" class="isl-pill-btn white" style="height:34px" data-act="update-all-ext">检查更新</button>
            </div>
          </div>

          <div class="isl-well tight">
            <div class="isl-row">
              <span class="isl-row-lbl">TauriTavern 客户端底层设置</span>
              <button type="button" class="isl-pill-btn white" style="height:28px" data-act="open-tauri-client">打开客户端项</button>
            </div>
          </div>
        `;
        return;
      }

      const exts = readInstalledExtensions(x);
      const q = islUI.extQuery.trim().toLowerCase();
      const filtered = exts.filter((it) => !q || `${it.title} ${it.sub}`.toLowerCase().includes(q));

      stage.innerHTML = `
        <input id="isl-ext-q" class="isl-input pill" style="height:31px;font-size:12.4px" type="search" value="${escHtml(islUI.extQuery)}" placeholder="搜索已安装扩展 (${exts.length})..." />
        <div class="isl-scroll" style="max-height:296px;gap:2px">
          ${filtered.map((it) => {
            const isOpen = islUI.openExtId === it.id;
            return `
              <div class="entry-item">
                <div class="entry-line">
                  <button type="button" class="chk-circle ${it.enabled ? 'on' : ''}" data-ext-tog="${escHtml(it.id)}">${symbol('check')}</button>
                  <button type="button" class="entry-title-btn ${it.enabled ? '' : 'off'}" data-ext-open="${escHtml(it.id)}">${escHtml(it.title)}</button>
                  <span class="entry-badge">${escHtml(it.sub)}</span>
                </div>
                ${isOpen && (it.toggles.length || it.actions.length) ? `
                  <div class="entry-editor">
                    ${it.toggles.map((tg) => `
                      <div class="isl-row" style="min-height:31px">
                        <span class="isl-row-lbl" style="white-space:normal">${escHtml(tg.label)}</span>
                        <button type="button" class="isl-sw" role="switch" aria-checked="${tg.checked}" data-mirror-chk="${escHtml(tg.key)}"></button>
                      </div>
                    `).join('')}
                    ${it.actions.length ? `
                      <div style="display:flex;gap:6px;flex-wrap:wrap;padding-top:2px">
                        ${it.actions.map((ac) => `<button type="button" class="isl-pill-btn white" style="height:28px" data-mirror-btn="${escHtml(ac.key)}">${escHtml(ac.label)}</button>`).join('')}
                      </div>
                    ` : ''}
                  </div>
                ` : ''}
              </div>
            `;
          }).join('') || '<div style="padding:22px;text-align:center;color:var(--isl-sub);font-size:12.5px">未检索到匹配扩展</div>'}
        </div>
      `;
    }

    /* --- MODULE 10: 系统与格式 (100% Native-Free Rebuilt User Settings + Formatting + Backgrounds!) --- */
    function readChatBackgrounds() {
      if (Array.isArray(w.__gridMockBgs)) return w.__gridMockBgs;
      const items = [];
      d.querySelectorAll('#bg_menu_content .bg_example').forEach((el, idx) => {
        const bgFile = el.getAttribute('bgfile') || '';
        const title = el.querySelector('.BGSampleTitle')?.textContent?.trim() || bgFile || `背景 #${idx + 1}`;
        const rawBg = el.style.backgroundImage || w.getComputedStyle(el).backgroundImage || '';
        el.dataset.gridBgIdx = String(idx);
        items.push({ key: String(idx), file: bgFile, title, cssBg: rawBg });
      });
      return items;
    }

    function renderSystemFormatBgPage(stage, x, sub) {
      const pu = x.c?.powerUserSettings || {};

      if (sub === 1) {
        // Advanced Formatting (Instruct / System Prompt Override / Stop Strings / Macros)
        const swipesOn = pu.swipes !== false;
        const autoFixMd = pu.auto_fix_generated_markdown !== false;
        const trimSpaces = Boolean(pu.trim_spaces);
        const instructOn = Boolean(pu.instruct?.enabled);
        const sysPrompt = String(pu.sysprompt?.content || '');
        const stopStr = String(pu.custom_stopping_strings || '');

        stage.innerHTML = `
          <div class="isl-well tight">
            <div class="isl-row">
              <span class="isl-row-lbl">显示消息重Roll箭头 (Swipes)</span>
              <button type="button" class="isl-sw" role="switch" aria-checked="${swipesOn}" data-pu-bool="swipes"></button>
            </div>
            <div class="isl-row">
              <span class="isl-row-lbl">自动修复生成 Markdown</span>
              <button type="button" class="isl-sw" role="switch" aria-checked="${autoFixMd}" data-pu-bool="auto_fix_generated_markdown"></button>
            </div>
            <div class="isl-row">
              <span class="isl-row-lbl">清理首尾多余空白字符</span>
              <button type="button" class="isl-sw" role="switch" aria-checked="${trimSpaces}" data-pu-bool="trim_spaces"></button>
            </div>
            <div class="isl-row">
              <span class="isl-row-lbl">指令格式化模板 (Instruct)</span>
              <button type="button" class="isl-sw" role="switch" aria-checked="${instructOn}" data-act="tog-pu-instruct"></button>
            </div>
          </div>

          <div style="display:flex;flex-direction:column;gap:5px">
            <span class="isl-row-lbl">自定义停止字符串 (JSON 数组或逗号分隔)</span>
            <input id="isl-pu-stops" class="isl-input" type="text" value="${escHtml(stopStr)}" placeholder='例如 ["\\n{{user}}:"]' />
          </div>
          ${sysPrompt ? `
            <div style="display:flex;flex-direction:column;gap:5px">
              <span class="isl-row-lbl">全局系统提示词覆写</span>
              <textarea id="isl-pu-sysprompt" class="isl-textarea" style="min-height:72px">${escHtml(sysPrompt)}</textarea>
            </div>
          ` : ''}
        `;
        return;
      }

      if (sub === 2) {
        // Chat Backgrounds Gallery
        const bgs = readChatBackgrounds();
        stage.innerHTML = `
          <div style="display:flex;align-items:center;justify-content:space-between">
            <div class="isl-seg">
              <button type="button" class="${cfg.wallpaper === 'grid' ? 'active' : ''}" data-set-wall="grid">纯净底色</button>
              <button type="button" class="${cfg.wallpaper === 'tt' ? 'active' : ''}" data-set-wall="tt">显示背景壁纸</button>
            </div>
            <button type="button" class="isl-pill-btn primary" style="height:28px" data-act="upload-chat-bg">＋ 上传图</button>
          </div>
          <div class="isl-scroll" style="max-height:290px">
            <div class="char-grid-3">
              ${bgs.map((b) => `
                <button type="button" class="char-tile" data-pick-bg="${escHtml(b.key)}">
                  <div class="char-tile-box" style="${b.cssBg && b.cssBg !== 'none' ? `background-image:${escHtml(b.cssBg)}` : ''}">
                    ${!b.cssBg || b.cssBg === 'none' ? `<span>${escHtml(Array.from(b.title)[0] || '图')}</span>` : ''}
                  </div>
                  <span class="char-tile-name">${escHtml(b.title)}</span>
                </button>
              `).join('') || '<div style="grid-column:1/-1;padding:24px;text-align:center;color:var(--isl-sub);font-size:12.5px">点击右上角可上传自定义聊天背景图</div>'}
            </div>
          </div>
        `;
        return;
      }

      // Sub-tab 0: Core User Settings (powerUserSettings)
      const autoScroll = pu.autoscroll !== false;
      const autoLoadChat = pu.auto_load_chat !== false;
      const sendOnEnter = Boolean(pu.send_on_enter);
      const timestamps = pu.timestamps_enabled !== false;
      const mesTimer = Boolean(pu.timer_enabled);
      const mdHotkeys = pu.enable_md_hotkeys !== false;

      stage.innerHTML = `
        <div class="isl-well tight">
          <div class="isl-row">
            <span class="isl-row-lbl">新消息自动滚动到底部</span>
            <button type="button" class="isl-sw" role="switch" aria-checked="${autoScroll}" data-pu-bool="autoscroll"></button>
          </div>
          <div class="isl-row">
            <span class="isl-row-lbl">启动时自动恢复上次聊天</span>
            <button type="button" class="isl-sw" role="switch" aria-checked="${autoLoadChat}" data-pu-bool="auto_load_chat"></button>
          </div>
          <div class="isl-row">
            <span class="isl-row-lbl">回车键直接发送消息</span>
            <button type="button" class="isl-sw" role="switch" aria-checked="${sendOnEnter}" data-pu-bool="send_on_enter"></button>
          </div>
          <div class="isl-row">
            <span class="isl-row-lbl">显示消息时间与楼层信息</span>
            <button type="button" class="isl-sw" role="switch" aria-checked="${timestamps}" data-pu-bool="timestamps_enabled"></button>
          </div>
          <div class="isl-row">
            <span class="isl-row-lbl">显示回复生成耗时计时器</span>
            <button type="button" class="isl-sw" role="switch" aria-checked="${mesTimer}" data-pu-bool="timer_enabled"></button>
          </div>
          <div class="isl-row">
            <span class="isl-row-lbl">输入框 Markdown 快捷键</span>
            <button type="button" class="isl-sw" role="switch" aria-checked="${mdHotkeys}" data-pu-bool="enable_md_hotkeys"></button>
          </div>
        </div>

        <div style="display:flex;gap:7px">
          <button type="button" class="isl-pill-btn white" style="flex:1" data-act="reload-window">刷新重载界面</button>
          <button type="button" class="isl-pill-btn white" style="flex:1" data-act="open-tauri-client">TT 客户端设置</button>
        </div>
      `;
    }

    function refreshBar(animate = false) {
      if (dead || d.hidden) return;
      const x = current(), c = x.c;
      syncBoundPresetForActiveChat(x);
      const name = x.key ? `${x.name} · ${x.user}` : 'Grid Minimal';
      put('who', name);
      setAvatarStyleAttr();
      let charSrc = '', userSrc = '';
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
      const toggle = e.target.closest?.('.drawer-toggle');
      if (!toggle || !holder?.contains(toggle)) return;
      if (cfg.header) {
        const content = toggle.parentElement?.querySelector?.(':scope > .drawer-content');
        const mapped = content?.id && NATIVE_TO_ISLAND[content.id];
        if (mapped) {
          e.preventDefault();
          e.stopImmediatePropagation();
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
       5. Dynamic Island Gestures, Drag-Sort & All 10 Modules Actions
       ========================================================= */
    function initIslandAndCC() {
      $('#back-chip').innerHTML = symbol('back');
      watchPanel = new w.MutationObserver(() => schedulePanel());

      w.setTimeout(() => {
        if (!dead) {
          primeOpenAiMod();
          refreshSecretsMap();
        }
      }, 120);

      $('#back-chip').onclick = returnToChat;
      $('#mini-char').onclick = (e) => { e.stopPropagation(); setOpenMenu('char', 0); };
      $('#mini-user').onclick = (e) => { e.stopPropagation(); setOpenMenu('persona', 0); };
      $('#slot-stage').onclick = () => {
        if (toastInfo) { toastInfo = null; renderIslandState(true); return; }
        setOpenMenu('preset', 0);
      };
      $('#stop-pill').onclick = (e) => {
        e.stopPropagation();
        const c = current().c;
        if (typeof c.stopGeneration === 'function') c.stopGeneration();
        else native('mes_stop')?.click();
      };

      $('#isl-edit-btn').onclick = () => {
        if (!openMenu) return;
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

      /* --- Long-Press Drag-to-Reorder for Preset Prompt Entries --- */
      let dragGesture = null, dragSuppressUntil = 0;
      function finishPromptDrag(commit) {
        const g = dragGesture;
        if (!g) return;
        dragGesture = null;
        w.clearTimeout(g.timer);
        w.cancelAnimationFrame(g.frame);
        g.row.classList.remove('dragging');
        g.target?.classList.remove('drop-row');
        if (!g.active) return;
        dragSuppressUntil = Date.now() + 380;
        if (!commit || !g.row.isConnected || !g.target?.isConnected || g.target === g.row) return;
        const mem = readMemoryPromptEntries(current());
        const order = resolvePromptBucket(mem.oai, mem.pm, true)?.order;
        if (!order) return;
        const a = order.findIndex((r) => r.identifier === g.row.dataset.id);
        const b = order.findIndex((r) => r.identifier === g.target.dataset.id);
        if (a < 0 || b < 0 || a === b) return;
        if (g.sc) islUI.presetScrollTop = g.sc.scrollTop;
        order.splice(b, 0, order.splice(a, 1)[0]);
        syncPromptMutation('', true).then(() => openMenu === 'preset' && refreshPanel());
      }
      function trackPromptDrag(g) {
        if (g !== dragGesture || !g.active) return;
        if (!g.row.isConnected || !g.sc) return finishPromptDrag(false);
        const rect = g.sc.getBoundingClientRect();
        if (g.y < rect.top + 20) g.sc.scrollTop -= 5;
        if (g.y > rect.bottom - 20) g.sc.scrollTop += 5;
        const over = shadow.elementFromPoint(g.x, g.y)?.closest?.('.entry-line[data-id]');
        const next = over && over !== g.row && over.dataset.group === g.row.dataset.group ? over : null;
        if (next !== g.target) {
          g.target?.classList.remove('drop-row');
          g.target = next;
          next?.classList.add('drop-row');
        }
        g.frame = w.requestAnimationFrame(() => trackPromptDrag(g));
      }
      function beginPromptDrag(target, pt) {
        finishPromptDrag(false);
        if (openMenu !== 'preset') return;
        const row = target?.closest?.('#isl-preset-entries .entry-line[data-id]');
        if (!row || target.closest('[data-pm-tog],[data-pm-tray]')) return;
        const isGrip = Boolean(target.closest('.drag-grip'));
        const g = (dragGesture = { row, x: pt.clientX, y: pt.clientY, sc: $('#isl-preset-entries'), active: false });
        g.timer = w.setTimeout(() => {
          if (g !== dragGesture || !g.row.isConnected) return;
          g.active = true;
          g.row.classList.add('dragging');
          trackPromptDrag(g);
        }, isGrip ? 110 : 380);
      }
      function movePromptDrag(pt, e) {
        if (!dragGesture) return;
        if (!dragGesture.active) {
          if (Math.hypot(dragGesture.x - pt.clientX, dragGesture.y - pt.clientY) > 9) finishPromptDrag(false);
          return;
        }
        if (e.cancelable) e.preventDefault();
        dragGesture.x = pt.clientX;
        dragGesture.y = pt.clientY;
      }
      const stgEl = $('#isl-stage');
      stgEl.addEventListener('touchstart', (e) => { if (e.touches.length === 1) beginPromptDrag(e.target, e.touches[0]); else finishPromptDrag(false); }, { passive: true });
      stgEl.addEventListener('touchmove', (e) => { if (e.touches.length === 1) movePromptDrag(e.touches[0], e); }, { passive: false });
      stgEl.addEventListener('touchend', (e) => { if (dragGesture?.active && e.cancelable) e.preventDefault(); finishPromptDrag(true); }, { passive: false });
      stgEl.addEventListener('touchcancel', () => finishPromptDrag(false));
      stgEl.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'touch' && e.button === 0) beginPromptDrag(e.target, e); });
      const onWinPtrMove = (e) => { if (e.pointerType !== 'touch') movePromptDrag(e, e); };
      const onWinPtrUp = (e) => { if (e.pointerType !== 'touch') finishPromptDrag(e.type === 'pointerup'); };
      w.addEventListener('pointermove', onWinPtrMove);
      w.addEventListener('pointerup', onWinPtrUp);
      w.addEventListener('pointercancel', onWinPtrUp);
      stgEl.addEventListener('click', (e) => { if (Date.now() < dragSuppressUntil) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);

      /* --- Touch + Pointer Swipe Helper --- */
      function bindSwipe(zone, onHoriz, onVert = null) {
        let start = null, swallow = false;
        const begin = (x, y, time, target) => {
          if (target?.closest?.('input,textarea,select,.drag-grip')) { start = null; return; }
          start = { x, y, time };
        };
        const end = (x, y, time, ev) => {
          const s = start; start = null;
          if (!s || dragGesture?.active) return;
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

      // 1) Resident Pill (#mini) swipe: Left -> API, Right -> Persona, Down -> Preset, Up -> Toggle Stats
      bindSwipe(
        $('#mini'),
        (dx) => setOpenMenu(dx > 0 ? 'persona' : 'api', 0, dx > 0 ? 'isl-slide-r' : 'isl-slide-l'),
        (dy) => {
          if (dy > 0) setOpenMenu('preset', 0);
          else { idleAltSlot = !idleAltSlot; renderIslandState(true); }
        },
      );

      // 2) Card Header (#isl-head): NO horizontal module swipe! Only upward swipe to collapse.
      bindSwipe($('#isl-head'), null, (dy) => { if (dy < 0) setOpenMenu(''); });

      // 3) Card Body (#isl-stage): Horizontal swipe switches Sub-Tabs within the current module!
      bindSwipe($('#isl-stage'), (dx) => {
        if (!openMenu) return;
        const modMeta = MODULES.find((m) => m.id === openMenu);
        if (!modMeta || modMeta.tabs.length <= 1) return;
        const cur = islUI.sub[openMenu] || 0;
        islUI.sub[openMenu] = (cur + (dx < 0 ? 1 : -1) + modMeta.tabs.length) % modMeta.tabs.length;
        islUI.floatMenu = '';
        islUI.slideDir = dx < 0 ? 'isl-slide-l' : 'isl-slide-r';
        refreshPanel();
      });

      // 4) Detached Bottom Dock (#isl-dock): Horizontal swipe flips between Icon Page 1 & Icon Page 2!
      bindSwipe($('#isl-dock'), (dx) => {
        const nextPage = dx < 0 ? 1 : 0;
        islUI.dockPage = nextPage === islUI.dockPage ? (islUI.dockPage === 0 ? 1 : 0) : nextPage;
        islUI.dockSlideDir = dx < 0 ? 'dock-slide-l' : 'dock-slide-r';
        renderDetachedDock();
      });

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
        if (fmItem) {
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
            islUI.activeBookName = val;
            islUI.sub.world = 0;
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
        const cmMore = t.closest('[data-cm-more]');
        if (cmMore) {
          islUI.profileMenuId = islUI.profileMenuId === cmMore.dataset.cmMore ? '' : cmMore.dataset.cmMore;
          refreshPanel();
          return;
        }
        const cmOver = t.closest('[data-cm-over]');
        if (cmOver) {
          const x = current(), st = readLiveApiState(x);
          const hit = st.profiles.find((p) => p.id === cmOver.dataset.cmOver);
          if (hit) {
            st.cm.selectedProfile = hit.id;
            await saveOrCreateConnectionProfile(false, hit.name);
          }
          islUI.profileMenuId = '';
          return;
        }
        const cmDel = t.closest('[data-cm-del]');
        if (cmDel) {
          const x = current(), cm = x.c?.extensionSettings?.connectionManager;
          const id = cmDel.dataset.cmDel;
          if (cm) {
            if (Array.isArray(cm.profiles)) cm.profiles = cm.profiles.filter((p) => p?.id !== id);
            if (Array.isArray(cm.modelTargets)) cm.modelTargets = cm.modelTargets.filter((p) => p?.id !== id);
            if (cm.selectedProfile === id) cm.selectedProfile = null;
            x.c?.saveSettingsDebounced?.();
          }
          islUI.profileMenuId = '';
          refreshPanel();
          return;
        }

        // Preset Prompt Groups & Quick Tray actions
        const pmTray = t.closest('[data-pm-tray]');
        if (pmTray) {
          const sc = $('#isl-preset-entries');
          if (sc) islUI.presetScrollTop = sc.scrollTop;
          islUI.quickMoreId = islUI.quickMoreId === pmTray.dataset.pmTray ? '' : pmTray.dataset.pmTray;
          refreshPanel();
          return;
        }
        const pmStar = t.closest('[data-pm-star]');
        if (pmStar) {
          const mem = readMemoryPromptEntries(current());
          const p = mem.oai?.prompts?.find((it) => it?.identifier === pmStar.dataset.pmStar);
          if (p) { p.gridFavorite = !p.gridFavorite; await syncPromptMutation('', false); refreshPanel(); }
          return;
        }
        const pmDup = t.closest('[data-pm-dup]');
        if (pmDup) {
          const id = pmDup.dataset.pmDup, mem = readMemoryPromptEntries(current());
          const p = mem.oai?.prompts?.find((it) => it?.identifier === id);
          const order = resolvePromptBucket(mem.oai, mem.pm, true)?.order;
          if (p && order) {
            const nid = 'grid_pm_' + Date.now().toString(36);
            const clone = { ...JSON.parse(JSON.stringify(p)), identifier: nid, name: (p.name || id) + ' · 副本', system_prompt: false };
            mem.oai.prompts.push(clone);
            const idx = order.findIndex((r) => r.identifier === id);
            order.splice(idx >= 0 ? idx + 1 : order.length, 0, { identifier: nid, enabled: false });
            islUI.quickMoreId = '';
            await syncPromptMutation(nid, true);
            refreshPanel();
          }
          return;
        }
        const pmDetach = t.closest('[data-pm-detach]');
        if (pmDetach) {
          const id = pmDetach.dataset.pmDetach, mem = readMemoryPromptEntries(current());
          const order = resolvePromptBucket(mem.oai, mem.pm, true)?.order;
          if (order) {
            const idx = order.findIndex((r) => r.identifier === id);
            if (idx >= 0) order.splice(idx, 1);
            islUI.quickMoreId = '';
            await syncPromptMutation('', true);
            pushIslandToast('mint', '已移入全局条目库', 1800);
            refreshPanel();
          }
          return;
        }
        const pmRestore = t.closest('[data-pm-restore]');
        if (pmRestore) {
          const id = pmRestore.dataset.pmRestore, mem = readMemoryPromptEntries(current());
          const order = resolvePromptBucket(mem.oai, mem.pm, true)?.order;
          if (order && !order.some((r) => r.identifier === id)) {
            order.push({ identifier: id, enabled: true });
            islUI.shelfOpen = false;
            await syncPromptMutation(id, true);
            refreshPanel();
          }
          return;
        }
        const pmAssign = t.closest('[data-pm-assign]');
        if (pmAssign) {
          const [pid, gid] = pmAssign.dataset.pmAssign.split('|');
          const mem = readMemoryPromptEntries(current());
          const bb = ensurePromptGroupStore(mem);
          if (bb) {
            if (!gid) delete bb.prompts[pid];
            else bb.prompts[pid] = { groupId: gid };
            islUI.quickMoreId = '';
            await syncPromptMutation('', false);
            refreshPanel();
          }
          return;
        }
        const editPgrp = t.closest('[data-edit-pgrp]');
        if (editPgrp) {
          islUI.editingGroupId = islUI.editingGroupId === editPgrp.dataset.editPgrp ? null : editPgrp.dataset.editPgrp;
          refreshPanel();
          return;
        }
        const savePgrp = t.closest('[data-save-pgrp]');
        if (savePgrp) {
          const gid = savePgrp.dataset.savePgrp;
          const nm = $('#isl-grp-name-inp')?.value?.trim();
          if (nm) {
            const mem = readMemoryPromptEntries(current());
            const bb = ensurePromptGroupStore(mem);
            if (bb) {
              if (gid === '__new__') bb.groups.push({ id: 'grp_' + Date.now().toString(36), name: nm });
              else bb.groups = bb.groups.map((g) => String(g.id) === gid ? { ...g, name: nm } : g);
              islUI.editingGroupId = null;
              await syncPromptMutation('', false);
              refreshPanel();
            }
          }
          return;
        }
        const delPgrp = t.closest('[data-del-pgrp]');
        if (delPgrp) {
          const gid = delPgrp.dataset.delPgrp;
          const mem = readMemoryPromptEntries(current());
          const bb = ensurePromptGroupStore(mem);
          if (bb) {
            bb.groups = bb.groups.filter((g) => String(g.id) !== gid);
            for (const k of Object.keys(bb.prompts)) {
              const curG = String(bb.prompts[k]?.groupId ?? bb.prompts[k] ?? '');
              if (curG === gid) delete bb.prompts[k];
            }
            islUI.editingGroupId = null;
            await syncPromptMutation('', false);
            refreshPanel();
          }
          return;
        }

        // Preset Prompt Entry Toggle / Edit / Triggers / Save
        const pmTog = t.closest('[data-pm-tog]');
        if (pmTog) {
          const id = pmTog.dataset.pmTog;
          const sc = $('#isl-preset-entries');
          if (sc) islUI.presetScrollTop = sc.scrollTop;
          const x = current(), mem = readMemoryPromptEntries(x);
          const bucket = resolvePromptBucket(mem.oai, mem.pm, true);
          const ref = bucket?.order?.find((r) => r?.identifier === id);
          if (ref) {
            ref.enabled = !ref.enabled;
            await syncPromptMutation(id, false);
          }
          refreshPanel();
          return;
        }

        const pGrpTog = t.closest('[data-tog-pgrp]');
        if (pGrpTog) {
          const gid = pGrpTog.dataset.togPgrp;
          islUI.collapsedGroups[gid] = !islUI.collapsedGroups[gid];
          refreshPanel();
          return;
        }

        const pGrpBulk = t.closest('[data-bulk-pgrp]');
        if (pGrpBulk) {
          const [gid, flag] = pGrpBulk.dataset.bulkPgrp.split('|');
          const enable = flag === '1';
          const x = current(), mem = readMemoryPromptEntries(x);
          const grp = mem.groups.find((g) => g.id === gid);
          const bucket = resolvePromptBucket(mem.oai, mem.pm, true);
          if (grp && bucket?.order) {
            const ids = new Set(grp.items.map((i) => i.identifier));
            for (const r of bucket.order) if (ids.has(r.identifier)) r.enabled = enable;
            await syncPromptMutation('', false);
            refreshPanel();
          }
          return;
        }

        const pmEdit = t.closest('[data-pm-edit]');
        if (pmEdit) {
          const id = pmEdit.dataset.pmEdit;
          const sc = $('#isl-preset-entries');
          if (sc) islUI.presetScrollTop = sc.scrollTop;
          islUI.quickMoreId = '';
          islUI.editingPromptId = islUI.editingPromptId === id ? '' : id;
          refreshPanel();
          return;
        }

        const pmRole = t.closest('[data-pm-role]');
        if (pmRole) {
          const [id, role] = pmRole.dataset.pmRole.split('|');
          const mem = readMemoryPromptEntries(current());
          const p = mem.oai?.prompts?.find((it) => it?.identifier === id);
          if (p) { p.role = role; await syncPromptMutation(id); refreshPanel(); }
          return;
        }

        const pmPos = t.closest('[data-pm-pos]');
        if (pmPos) {
          const [id, pos] = pmPos.dataset.pmPos.split('|');
          const mem = readMemoryPromptEntries(current());
          const p = mem.oai?.prompts?.find((it) => it?.identifier === id);
          if (p) { p.injection_position = Number(pos); await syncPromptMutation(id); refreshPanel(); }
          return;
        }

        const pmTrig = t.closest('[data-pm-trig]');
        if (pmTrig) {
          const [id, trig] = pmTrig.dataset.pmTrig.split('|');
          const mem = readMemoryPromptEntries(current());
          const p = mem.oai?.prompts?.find((it) => it?.identifier === id);
          if (p) {
            if (trig === '__all__') p.injection_trigger = [];
            else {
              const cur = Array.isArray(p.injection_trigger) ? p.injection_trigger.slice() : [];
              const i = cur.indexOf(trig);
              if (i >= 0) cur.splice(i, 1);
              else cur.push(trig);
              p.injection_trigger = cur;
            }
            await syncPromptMutation(id);
            refreshPanel();
          }
          return;
        }

        const pmMove = t.closest('[data-pm-move]');
        if (pmMove) {
          const [id, dirStr] = pmMove.dataset.pmMove.split('|');
          const delta = Number(dirStr);
          const mem = readMemoryPromptEntries(current());
          const bucket = resolvePromptBucket(mem.oai, mem.pm, true);
          if (bucket?.order) {
            const idx = bucket.order.findIndex((r) => r?.identifier === id);
            const swapIdx = idx + delta;
            if (idx >= 0 && swapIdx >= 0 && swapIdx < bucket.order.length) {
              const tmp = bucket.order[idx];
              bucket.order[idx] = bucket.order[swapIdx];
              bucket.order[swapIdx] = tmp;
              await syncPromptMutation(id);
              refreshPanel();
            }
          }
          return;
        }

        const pmDel = t.closest('[data-pm-del]');
        if (pmDel) {
          const id = pmDel.dataset.pmDel;
          const mem = readMemoryPromptEntries(current());
          if (Array.isArray(mem.oai?.prompts)) mem.oai.prompts = mem.oai.prompts.filter((p) => p?.identifier !== id);
          if (Array.isArray(mem.oai?.prompt_order)) {
            for (const b of mem.oai.prompt_order) if (Array.isArray(b?.order)) b.order = b.order.filter((r) => r?.identifier !== id);
          }
          islUI.editingPromptId = '';
          islUI.quickMoreId = '';
          await syncPromptMutation('', true);
          refreshPanel();
          return;
        }

        const pmSave = t.closest('[data-pm-save]');
        if (pmSave) {
          const id = pmSave.dataset.pmSave;
          const mem = readMemoryPromptEntries(current());
          const p = mem.oai?.prompts?.find((it) => it?.identifier === id);
          if (p) {
            const nEl = shadow.querySelector(`[data-pm-name="${CSS.escape(id)}"]`);
            const dEl = shadow.querySelector(`[data-pm-depth="${CSS.escape(id)}"]`);
            const oEl = shadow.querySelector(`[data-pm-order="${CSS.escape(id)}"]`);
            const tEl = shadow.querySelector(`[data-pm-ta="${CSS.escape(id)}"]`);
            if (nEl?.value?.trim()) p.name = nEl.value.trim();
            if (dEl) p.injection_depth = clamp(Number(dEl.value), 0, 999);
            if (oEl) p.injection_order = clamp(Number(oEl.value), 0, 9999);
            if (tEl) p.content = tEl.value;
            await syncPromptMutation(id);
            pushIslandToast('mint', '已保存提示词条目', 1800);
          }
          islUI.editingPromptId = '';
          refreshPanel();
          return;
        }

        // Preset Params & Advanced toggles
        const setCtx = t.closest('[data-set-ctx]');
        if (setCtx) {
          const val = Number(setCtx.dataset.setCtx);
          const x = current(), oai = x.c?.chatCompletionSettings;
          if (oai) { oai.max_context_unlocked = true; oai.openai_max_context = val; }
          const un = native('oai_max_context_unlocked'); if (un && !un.checked) un.click();
          const inp = native('openai_max_context'); if (inp) { inp.max = String(Math.max(val, Number(inp.max || 0))); triggerJqChange(inp, val); }
          x.c?.saveSettingsDebounced?.();
          refreshPanel();
          return;
        }
        const setMax = t.closest('[data-set-max]');
        if (setMax) {
          const val = Number(setMax.dataset.setMax);
          const x = current(), oai = x.c?.chatCompletionSettings;
          if (oai) oai.openai_max_tokens = val;
          const inp = native('openai_max_tokens'); if (inp) { inp.max = String(Math.max(val, Number(inp.max || 0))); triggerJqChange(inp, val); }
          x.c?.saveSettingsDebounced?.();
          refreshPanel();
          return;
        }
        const oaiBool = t.closest('[data-oai-bool]');
        if (oaiBool) {
          const [k, domId] = oaiBool.dataset.oaiBool.split('|');
          const x = current(), oai = x.c?.chatCompletionSettings;
          if (oai) {
            oai[k] = !oai[k];
            if (domId && native(domId)) triggerJqChange(native(domId), oai[k]);
            x.c?.saveSettingsDebounced?.();
          }
          refreshPanel();
          return;
        }
        const oaiEff = t.closest('[data-oai-effort]');
        if (oaiEff) {
          const val = oaiEff.dataset.oaiEffort;
          const x = current(), oai = x.c?.chatCompletionSettings;
          if (oai) {
            oai.reasoning_effort = val;
            if (native('openai_reasoning_effort')) triggerJqChange(native('openai_reasoning_effort'), val);
            x.c?.saveSettingsDebounced?.();
          }
          refreshPanel();
          return;
        }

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
        const gStep = t.closest('[data-greet-step]');
        if (gStep) {
          const prof = readCharProfile(current());
          const tot = Math.max(1, prof.greetings.length);
          islUI.greetIdx = (islUI.greetIdx + Number(gStep.dataset.greetStep) + tot) % tot;
          refreshPanel();
          return;
        }
        const chFld = t.closest('[data-ch-fld]');
        if (chFld) { islUI.charEditField = chFld.dataset.chFld; refreshPanel(); return; }

        // Persona actions
        const bindPChar = t.closest('[data-bind-p-char]');
        if (bindPChar) { e.stopPropagation(); toggleBindPersonaToCurrentChar(bindPChar.dataset.bindPChar); refreshPanel(); return; }
        const editP = t.closest('[data-edit-persona]');
        if (editP) {
          islUI.editingPersonaId = editP.dataset.editPersona;
          islUI.sub.persona = 0;
          islUI.deep.persona = true;
          refreshPanel();
          return;
        }
        const pPos = t.closest('[data-p-pos]');
        if (pPos) {
          const posVal = Number(pPos.dataset.pPos);
          const x = current(), pState = readPersonasState(x), id = islUI.editingPersonaId || pState.activeId;
          pState.pu.persona_descriptions ||= {};
          (pState.pu.persona_descriptions[id] ||= {}).position = posVal;
          if (native('persona_description_position')) triggerJqChange(native('persona_description_position'), posVal);
          x.c?.saveSettingsDebounced?.();
          refreshPanel();
          return;
        }

        // Worldbook actions
        const togGb = t.closest('[data-tog-gbook]');
        if (togGb) {
          e.stopPropagation();
          const bName = togGb.dataset.togGbook;
          const mod = cachedWorldInfoMod || w.__gridMockWorldInfo;
          if (Array.isArray(mod?.selected_world_info)) {
            const i = mod.selected_world_info.indexOf(bName);
            if (i >= 0) mod.selected_world_info.splice(i, 1);
            else mod.selected_world_info.push(bName);
          }
          const sel = native('world_info');
          if (sel) {
            const opt = Array.from(sel.options).find((o) => o.textContent.trim() === bName);
            if (opt) { opt.selected = !opt.selected; triggerJqChange(sel); }
          }
          refreshPanel();
          return;
        }
        const wiTog = t.closest('[data-wi-tog]');
        if (wiTog && islUI.loadedBookData?.entries) {
          const en = islUI.loadedBookData.entries[wiTog.dataset.wiTog];
          if (en) { en.disable = !en.disable; await persistLoadedWorldBook(); refreshPanel(); }
          return;
        }
        const wiMode = t.closest('[data-wi-mode]');
        if (wiMode && islUI.loadedBookData?.entries) {
          const en = islUI.loadedBookData.entries[wiMode.dataset.wiMode];
          if (en) { en.constant = !en.constant; await persistLoadedWorldBook(); refreshPanel(); }
          return;
        }
        const wiEdit = t.closest('[data-wi-edit]');
        if (wiEdit) {
          islUI.editingLoreUid = islUI.editingLoreUid === wiEdit.dataset.wiEdit ? '' : wiEdit.dataset.wiEdit;
          refreshPanel();
          return;
        }
        const wiDel = t.closest('[data-wi-del]');
        if (wiDel && islUI.loadedBookData?.entries) {
          delete islUI.loadedBookData.entries[wiDel.dataset.wiDel];
          islUI.editingLoreUid = '';
          await persistLoadedWorldBook();
          refreshPanel();
          return;
        }
        const wiSave = t.closest('[data-wi-save]');
        if (wiSave && islUI.loadedBookData?.entries) {
          const k = wiSave.dataset.wiSave, en = islUI.loadedBookData.entries[k];
          if (en) {
            const tEl = shadow.querySelector(`[data-wi-title="${CSS.escape(k)}"]`);
            const kEl = shadow.querySelector(`[data-wi-keys="${CSS.escape(k)}"]`);
            const skEl = shadow.querySelector(`[data-wi-seckeys="${CSS.escape(k)}"]`);
            const dEl = shadow.querySelector(`[data-wi-depth="${CSS.escape(k)}"]`);
            const oEl = shadow.querySelector(`[data-wi-order="${CSS.escape(k)}"]`);
            const pEl = shadow.querySelector(`[data-wi-prob="${CSS.escape(k)}"]`);
            const cEl = shadow.querySelector(`[data-wi-content="${CSS.escape(k)}"]`);
            if (tEl) en.comment = tEl.value.trim();
            if (kEl) en.key = kEl.value.split(/[,，]/).map((s) => s.trim()).filter(Boolean);
            if (skEl) en.keysecondary = skEl.value.split(/[,，]/).map((s) => s.trim()).filter(Boolean);
            if (dEl) en.depth = Number(dEl.value) || 4;
            if (oEl) en.order = Number(oEl.value) || 100;
            if (pEl) en.probability = clamp(Number(pEl.value), 0, 100);
            if (cEl) en.content = cEl.value;
            await persistLoadedWorldBook();
            pushIslandToast('mint', '已保存世界书条目', 1800);
          }
          islUI.editingLoreUid = '';
          refreshPanel();
          return;
        }

        // Regex & QR actions
        const rxScope = t.closest('[data-rx-scope]');
        if (rxScope) { islUI.regexScope = rxScope.dataset.rxScope; islUI.editingRegexId = ''; refreshPanel(); return; }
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
          const x = current(), arr = getRegexArr(x);
          const item = arr?.find((r, i) => String(r?.id || i) === rxMd.dataset.rxMd);
          if (item) { item.markdownOnly = !item.markdownOnly; refreshPanel(); }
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

        // Extensions Hub actions
        const extOpen = t.closest('[data-ext-open]');
        if (extOpen) {
          islUI.openExtId = islUI.openExtId === extOpen.dataset.extOpen ? '' : extOpen.dataset.extOpen;
          refreshPanel();
          return;
        }
        const extTog = t.closest('[data-ext-tog]');
        if (extTog) {
          const id = extTog.dataset.extTog, x = current();
          const mockHit = w.__gridMockExtensions?.find((m) => m.id === id);
          if (mockHit) mockHit.enabled = mockHit.enabled === false;
          if (x.c) {
            x.c.extensionSettings ||= {};
            const dis = (x.c.extensionSettings.disabledExtensions ||= []);
            const i = dis.indexOf(id);
            if (i >= 0) dis.splice(i, 1);
            else dis.push(id);
            x.c.saveSettingsDebounced?.();
          }
          refreshPanel();
          return;
        }
        const mirrorChk = t.closest('[data-mirror-chk]');
        if (mirrorChk) {
          const key = mirrorChk.dataset.mirrorChk;
          const domChk = d.querySelector(`[data-grid-mirror-chk="${CSS.escape(key)}"]`);
          if (domChk) domChk.click();
          else {
            for (const m of w.__gridMockExtensions || []) {
              const tg = m.toggles?.find((x) => x.key === key);
              if (tg) tg.checked = !tg.checked;
            }
          }
          refreshPanel();
          return;
        }
        const mirrorBtn = t.closest('[data-mirror-btn]');
        if (mirrorBtn) {
          const key = mirrorBtn.dataset.mirrorBtn;
          const domBtn = d.querySelector(`[data-grid-mirror-btn="${CSS.escape(key)}"]`);
          if (domBtn) { setOpenMenu(''); domBtn.click(); }
          else pushIslandToast('mint', `已执行 · ${mirrorBtn.textContent.trim()}`, 1800);
          return;
        }
        const fireWand = t.closest('[data-fire-wand]');
        if (fireWand) {
          const key = fireWand.dataset.fireWand;
          const domTool = d.querySelector(`[data-grid-wand-idx="${CSS.escape(key)}"]`);
          setOpenMenu('');
          if (domTool) domTool.click();
          else pushIslandToast('mint', `已触发 · ${fireWand.textContent.trim()}`, 1800);
          return;
        }

        // System, Formatting & Backgrounds actions
        const puBool = t.closest('[data-pu-bool]');
        if (puBool) {
          const k = puBool.dataset.puBool, x = current(), pu = x.c?.powerUserSettings;
          if (pu) {
            pu[k] = pu[k] === false ? true : !pu[k];
            if (native(k)) triggerJqChange(native(k), pu[k]);
            x.c?.saveSettingsDebounced?.();
          }
          refreshPanel();
          return;
        }
        const setWall = t.closest('[data-set-wall]');
        if (setWall) {
          cfg.wallpaper = setWall.dataset.setWall;
          saveCfg(); applyTheme(); refreshPanel();
          return;
        }
        const pickBg = t.closest('[data-pick-bg]');
        if (pickBg) {
          const key = pickBg.dataset.pickBg;
          const domBg = d.querySelector(`#bg_menu_content .bg_example[data-grid-bg-idx="${CSS.escape(key)}"]`);
          cfg.wallpaper = 'tt';
          saveCfg(); applyTheme();
          if (domBg) domBg.click();
          else pushIslandToast('mint', '已切换聊天背景图', 1800);
          refreshPanel();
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
        const openChatBtn = t.closest('[data-open-chat]');
        if (openChatBtn) {
          const cid = openChatBtn.dataset.openChat, x = current();
          try { await x.c?.openCharacterChat?.(cid); } catch (_) {}
          setOpenMenu('');
          return;
        }

        // Named [data-act] actions
        const actEl = t.closest('[data-act]');
        if (!actEl) return;
        const act = actEl.dataset.act;

        if (act === 'close-fm') { islUI.floatMenu = ''; refreshPanel(); }
        else if (act === 'tog-deep' && openMenu) { islUI.deep[openMenu] = !islUI.deep[openMenu]; refreshPanel(); }
        else if (act === 'tog-style-deep') { islUI.deep.style = !islUI.deep.style; refreshPanel(); }
        else if (act === 'tog-preset-more') { islUI.presetMoreOpen = !islUI.presetMoreOpen; islUI.presetRenaming = false; refreshPanel(); }
        else if (act === 'tog-rename-preset') { islUI.presetRenaming = !islUI.presetRenaming; refreshPanel(); }
        else if (act === 'confirm-rename-preset') {
          const newNm = cleanPresetName($('#isl-preset-rename-inp')?.value);
          const x = current(), st = readPresetState(x);
          if (newNm && newNm !== st.active && typeof st.pm?.savePreset === 'function') {
            await st.pm.savePreset(newNm, st.oai);
            if (typeof st.pm?.deletePreset === 'function') try { await st.pm.deletePreset(st.active); } catch (_) {}
            await selectPresetByName(newNm);
            pushIslandToast('mint', `已重命名为 · ${newNm}`, 2000);
          } else native('rename_oai_preset')?.click();
          islUI.presetRenaming = false;
          refreshPanel();
        }
        else if (act === 'delete-preset') {
          const x = current(), st = readPresetState(x);
          if (st.entries.length > 1) {
            if (typeof st.pm?.deletePreset === 'function') await st.pm.deletePreset(st.active);
            else native('delete_oai_preset')?.click();
            const fallback = st.entries.find((e) => e.name !== st.active);
            if (fallback) await selectPresetByName(fallback.name);
            pushIslandToast('mint', '已删除预设', 1800);
          }
          refreshPanel();
        }
        else if (act === 'tog-more-sampling') { islUI.moreSamplingOpen = !islUI.moreSamplingOpen; refreshPanel(); }
        else if (act === 'tog-only-star') { islUI.onlyStarEntries = !islUI.onlyStarEntries; islUI.shelfOpen = false; refreshPanel(); }
        else if (act === 'tog-only-active') { islUI.onlyActiveEntries = !islUI.onlyActiveEntries; islUI.shelfOpen = false; islUI.presetScrollTop = 0; refreshPanel(); }
        else if (act === 'tog-shelf') { islUI.shelfOpen = !islUI.shelfOpen; refreshPanel(); }
        else if (act === 'new-pgrp') { islUI.editingGroupId = '__new__'; islUI.shelfOpen = false; refreshPanel(); }
        else if (act === 'cancel-pgrp') { islUI.editingGroupId = null; refreshPanel(); }
        else if (act === 'tog-tall-pm') { islUI.tallPromptEditor = !islUI.tallPromptEditor; refreshPanel(); }
        else if (act === 'tog-proxy-box') { islUI.proxyOpen = !islUI.proxyOpen; refreshPanel(); }
        else if (act === 'tog-extra-params') { islUI.extraParamsOpen = !islUI.extraParamsOpen; refreshPanel(); }
        else if (act === 'tog-auto-connect') {
          const x = current(), pu = x.c?.powerUserSettings;
          if (pu) {
            pu.auto_connect = !pu.auto_connect;
            if (native('auto_connect')) triggerJqChange(native('auto_connect'), pu.auto_connect);
            x.c?.saveSettingsDebounced?.();
          }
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
        } else if (act === 'save-preset') {
          const x = current(), st = readPresetState(x);
          if (typeof st.pm?.savePreset === 'function') {
            await st.pm.savePreset(st.active, st.oai);
            pushIslandToast('mint', `已保存预设 · ${st.active}`, 2000);
          } else {
            native('update_oai_preset')?.click();
            x.c?.saveSettingsDebounced?.();
            pushIslandToast('mint', `已保存 · ${st.active}`, 2000);
          }
        } else if (act === 'saveas-preset') {
          const x = current(), st = readPresetState(x);
          const copyName = st.active + ' · 副本';
          if (typeof st.pm?.savePreset === 'function') {
            await st.pm.savePreset(copyName, st.oai);
            await selectPresetByName(copyName);
          } else native('new_oai_preset')?.click();
          pushIslandToast('mint', `已另存 · ${copyName}`, 2000);
          refreshPanel();
        } else if (act === 'export-preset') {
          const st = readPresetState(current());
          const copy = JSON.parse(JSON.stringify(st.oai || {}));
          delete copy.reverse_proxy; delete copy.proxy_password; delete copy.custom_url;
          downloadJsonFile(`${st.active || 'preset'}.json`, copy);
        } else if (act === 'import-preset') {
          promptFileUpload('.json,application/json', async (file) => {
            try {
              const txt = await file.text();
              const data = JSON.parse(txt);
              const name = cleanPresetName(file.name) || '导入预设';
              const x = current(), st = readPresetState(x);
              if (typeof st.pm?.savePreset === 'function') {
                await st.pm.savePreset(name, data);
                await selectPresetByName(name);
              } else if (x.c?.chatCompletionSettings) {
                Object.assign(x.c.chatCompletionSettings, data);
                await syncPromptMutation('', true);
              }
              pushIslandToast('mint', `已导入预设 · ${name}`, 2200);
              refreshPanel();
            } catch (_) { showError('预设 JSON 解析失败'); }
          });
        } else if (act === 'add-pm-entry') {
          const mem = readMemoryPromptEntries(current());
          if (mem.oai) {
            const id = 'grid_pm_' + Date.now().toString(36);
            mem.oai.prompts ||= [];
            mem.oai.prompts.push({ identifier: id, name: '新提示词条目', role: 'system', content: '', system_prompt: false, marker: false, injection_position: 0, injection_depth: 4, injection_order: 100, injection_trigger: [] });
            const bucket = resolvePromptBucket(mem.oai, mem.pm, true);
            bucket?.order?.push({ identifier: id, enabled: true });
            islUI.shelfOpen = false;
            islUI.editingPromptId = id;
            await syncPromptMutation(id, true);
            refreshPanel();
          }
        } else if (act === 'apply-greet-floor0') {
          const x = current(), prof = readCharProfile(x);
          const chat = x.c?.chat;
          if (prof.valid && Array.isArray(chat) && chat.length === 1 && !chat[0].is_user) {
            const raw = prof.greetings[clamp(islUI.greetIdx, 0, prof.greetings.length - 1)] || '';
            chat[0].swipes = prof.greetings.slice();
            chat[0].swipe_id = islUI.greetIdx;
            chat[0].mes = raw.replace(/\{\{char\}\}/gi, prof.name).replace(/\{\{user\}\}/gi, x.user);
            try {
              x.c.updateMessageBlock?.(0, chat[0]);
              await x.c.saveChatConditional?.();
            } catch (_) {}
            pushIslandToast('mint', `首楼已切换至开场白 #${islUI.greetIdx + 1}`, 2000);
          }
        } else if (act === 'add-char-greet') {
          const prof = readCharProfile(current());
          if (prof.valid) {
            const nextAlts = [...prof.alts, '输入新的备用开场白...'];
            await saveCharacterEdits({ alternate_greetings: nextAlts });
            islUI.greetIdx = nextAlts.length;
            islUI.charEditField = 'first_mes';
            refreshPanel();
          }
        } else if (act === 'save-char-edit') {
          const prof = readCharProfile(current());
          const nameVal = $('#isl-ch-name')?.value;
          const textVal = $('#isl-ch-text')?.value ?? '';
          const patch = { name: nameVal };
          if (islUI.charEditField === 'first_mes') {
            if (islUI.greetIdx === 0) patch.first_mes = textVal;
            else {
              const alts = prof.alts.slice();
              alts[islUI.greetIdx - 1] = textVal;
              patch.alternate_greetings = alts;
            }
          } else patch[islUI.charEditField] = textVal;
          await saveCharacterEdits(patch);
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
        } else if (act === 'save-persona') {
          const x = current(), pState = readPersonasState(x), id = islUI.editingPersonaId || pState.activeId, pu = pState.pu;
          const nVal = $('#isl-p-name')?.value?.trim() || '我';
          const rVal = $('#isl-p-remark')?.value?.trim() || '';
          const dVal = $('#isl-p-desc')?.value ?? '';
          pu.personas ||= {}; pu.personas[id] = nVal;
          pu.persona_descriptions ||= {};
          const rec = (pu.persona_descriptions[id] ||= { position: 0, connections: [] });
          rec.title = rVal; rec.description = dVal;
          if (id === pState.activeId) {
            x.c.name1 = nVal;
            if (native('persona_description')) triggerJqChange(native('persona_description'), dVal);
          }
          x.c?.saveSettingsDebounced?.();
          islUI.deep.persona = false;
          pushIslandToast('mint', `已保存人设 · ${nVal}`, 1900);
          refreshBar(false);
          refreshPanel();
        } else if (act === 'create-persona') {
          const nm = $('#isl-p-query')?.value?.trim() || '新人设';
          const x = current(), pu = x.c?.powerUserSettings;
          if (pu) {
            const nid = 'persona_' + Date.now().toString(36) + '.png';
            pu.personas ||= {}; pu.persona_descriptions ||= {};
            pu.personas[nid] = nm;
            pu.persona_descriptions[nid] = { title: '', description: '', position: 0, connections: [] };
            pu.user_avatar = nid; x.c.user_avatar = nid; x.c.name1 = nm;
            x.c?.saveSettingsDebounced?.();
            islUI.editingPersonaId = nid; islUI.personaQuery = ''; islUI.sub.persona = 0; islUI.deep.persona = true;
            refreshBar(false); refreshPanel();
          }
        } else if (act === 'dup-persona') {
          const x = current(), pState = readPersonasState(x), cur = pState.list.find((p) => p.id === islUI.editingPersonaId);
          if (cur && pState.pu) {
            const nid = 'persona_' + Date.now().toString(36) + '.png';
            pState.pu.personas[nid] = cur.name;
            pState.pu.persona_descriptions[nid] = { title: (cur.title ? cur.title + '·' : '') + '副本', description: cur.description, position: cur.position, connections: [] };
            islUI.editingPersonaId = nid;
            x.c?.saveSettingsDebounced?.();
            refreshPanel();
          }
        } else if (act === 'del-persona') {
          const x = current(), pState = readPersonasState(x), id = islUI.editingPersonaId;
          if (pState.list.length > 1 && pState.pu) {
            delete pState.pu.personas?.[id];
            delete pState.pu.persona_descriptions?.[id];
            const next = pState.list.find((p) => p.id !== id);
            if (next) selectPersonaById(next.id);
            x.c?.saveSettingsDebounced?.();
            refreshPanel();
          }
        } else if (act === 'add-wi-entry' && islUI.loadedBookData) {
          const entries = (islUI.loadedBookData.entries ||= {});
          const uid = String(Date.now() % 1000000);
          entries[uid] = { uid: Number(uid), key: [], keysecondary: [], comment: '新世界书条目', content: '', constant: false, selective: true, order: 100, position: 0, disable: false, depth: 4, probability: 100 };
          await persistLoadedWorldBook();
          islUI.editingLoreUid = uid;
          refreshPanel();
        } else if (act === 'create-wbook') {
          const nm = $('#isl-new-wb-name')?.value?.trim();
          if (nm) {
            const mod = await primeWorldInfoMod();
            const empty = { entries: {} };
            if (Array.isArray(mod?.world_names) && !mod.world_names.includes(nm)) mod.world_names.unshift(nm);
            if (typeof mod?.saveWorldInfo === 'function') await mod.saveWorldInfo(nm, empty, true);
            else if (typeof w.fetch === 'function') {
              const headers = current().c?.getRequestHeaders?.() || { 'Content-Type': 'application/json' };
              await w.fetch('/api/worldinfo/edit', { method: 'POST', headers, body: JSON.stringify({ name: nm, data: empty }) });
            }
            islUI.activeBookName = nm; islUI.loadedBookName = nm; islUI.loadedBookData = empty; islUI.sub.world = 0;
            refreshPanel();
          }
        } else if (act === 'export-wbook' && islUI.loadedBookData) {
          downloadJsonFile(`${islUI.loadedBookName || 'worldbook'}.json`, islUI.loadedBookData);
        } else if (act === 'import-wbook') {
          promptFileUpload('.json,application/json', async (file) => {
            try {
              const data = JSON.parse(await file.text());
              const nm = cleanPresetName(file.name) || '导入世界书';
              const mod = await primeWorldInfoMod();
              if (Array.isArray(mod?.world_names) && !mod.world_names.includes(nm)) mod.world_names.unshift(nm);
              islUI.activeBookName = nm; islUI.loadedBookName = nm; islUI.loadedBookData = data;
              await persistLoadedWorldBook();
              islUI.sub.world = 0;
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
        } else if (act === 'install-git-ext') {
          const gitUrl = $('#isl-ext-git-url')?.value?.trim();
          if (!gitUrl) return showError('请输入扩展 Git 仓库 URL');
          if (typeof w.fetch === 'function' && !w.__gridMockExtensions) {
            try {
              const headers = current().c?.getRequestHeaders?.() || { 'Content-Type': 'application/json' };
              const res = await w.fetch('/api/extensions/install', { method: 'POST', headers, body: JSON.stringify({ url: gitUrl }) });
              if (res.ok) pushIslandToast('mint', '扩展安装成功，请刷新页面', 2600);
              else showError('扩展安装失败，请检查仓库地址');
            } catch (_) { showError('安装请求失败'); }
          } else pushIslandToast('mint', '已提交扩展安装请求', 2000);
        } else if (act === 'update-all-ext') {
          native('extensions_update_all')?.click();
          pushIslandToast('mint', '已触发扩展更新检查', 2000);
        } else if (act === 'open-tauri-client') {
          setOpenMenu('');
          const btn = native('tauritavern_settings_button');
          if (btn) btn.click();
          else pushIslandToast('lav', '仅在 TauriTavern 客户端环境可用', 2000);
        } else if (act === 'tog-pu-instruct') {
          const x = current(), pu = x.c?.powerUserSettings;
          if (pu) {
            pu.instruct ||= {};
            pu.instruct.enabled = !pu.instruct.enabled;
            if (native('instruct_enabled')) triggerJqChange(native('instruct_enabled'), pu.instruct.enabled);
            x.c?.saveSettingsDebounced?.();
          }
          refreshPanel();
        } else if (act === 'upload-chat-bg') {
          const bgInp = native('add_bg_button');
          if (bgInp) bgInp.click();
          else promptFileUpload('image/*', () => pushIslandToast('mint', '已选择背景图片', 1800));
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
        } else if (act === 'start-new-chat') {
          const x = current();
          if (typeof x.c?.doNewChat === 'function') await x.c.doNewChat({ deleteCurrentChat: false });
          else native('option_start_new_chat')?.click();
          setOpenMenu('');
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
        if (t.id === 'isl-fm-q') keepFocusRender('floatQuery', 'isl-fm-q');
        else if (t.id === 'isl-pm-q') keepFocusRender('entryQuery', 'isl-pm-q');
        else if (t.id === 'isl-char-q') keepFocusRender('charQuery', 'isl-char-q');
        else if (t.id === 'isl-p-query') keepFocusRender('personaQuery', 'isl-p-query');
        else if (t.id === 'isl-wi-q') keepFocusRender('worldQuery', 'isl-wi-q');
        else if (t.id === 'isl-chat-q') keepFocusRender('chatQuery', 'isl-chat-q');
        else if (t.id === 'isl-ext-q') keepFocusRender('extQuery', 'isl-ext-q');
        else if (t.id === 'isl-api-url-inp') writeLiveApiFields({ url: t.value.trim() });
        else if (t.id === 'isl-api-proxypass-inp') writeLiveApiFields({ proxyPass: t.value });
        else if (t.id === 'isl-vtx-proj-inp') writeLiveApiFields({ vertexProjectId: t.value.trim() });
        else if (t.id === 'isl-inc-body') writeLiveApiFields({ includeBody: t.value });
        else if (t.id === 'isl-exc-body') writeLiveApiFields({ excludeBody: t.value });
        else if (t.id === 'isl-inc-hdr') writeLiveApiFields({ includeHeaders: t.value });
        else if (t.id === 'isl-rng-temp') {
          const v = Number(t.value);
          put('isl-val-temp', v.toFixed(2));
          const x = current(); if (x.c?.chatCompletionSettings) x.c.chatCompletionSettings.temp_openai = v;
          if (native('temp_openai')) triggerJqChange(native('temp_openai'), v);
          x.c?.saveSettingsDebounced?.();
        } else if (t.id === 'isl-rng-topp') {
          const v = Number(t.value);
          put('isl-val-topp', v.toFixed(2));
          const x = current(); if (x.c?.chatCompletionSettings) x.c.chatCompletionSettings.top_p_openai = v;
          if (native('top_p_openai')) triggerJqChange(native('top_p_openai'), v);
          x.c?.saveSettingsDebounced?.();
        } else if (t.id === 'isl-oai-prefill') {
          const x = current(); if (x.c?.chatCompletionSettings) { x.c.chatCompletionSettings.assistant_prefill = t.value; x.c?.saveSettingsDebounced?.(); }
        } else if (t.id === 'isl-pu-stops') {
          const x = current(); if (x.c?.powerUserSettings) { x.c.powerUserSettings.custom_stopping_strings = t.value; x.c?.saveSettingsDebounced?.(); }
        } else if (t.id === 'isl-pu-sysprompt') {
          const x = current(); if (x.c?.powerUserSettings?.sysprompt) { x.c.powerUserSettings.sysprompt.content = t.value; x.c?.saveSettingsDebounced?.(); }
        }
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

      $('#surface').addEventListener('change', (e) => {
        const t = e.target;
        const x = current(), oai = x.c?.chatCompletionSettings;
        if (!oai) return;
        const setNum = (field, domId, minV, maxV) => {
          const v = clamp(Number(t.value), minV, maxV);
          oai[field] = v;
          if (domId && native(domId)) triggerJqChange(native(domId), v);
          x.c?.saveSettingsDebounced?.();
          refreshPanel();
        };
        if (t.id === 'isl-num-ctx') { oai.max_context_unlocked = true; setNum('openai_max_context', 'openai_max_context', 512, 2000000); }
        else if (t.id === 'isl-num-max') setNum('openai_max_tokens', 'openai_max_tokens', 64, 131072);
        else if (t.id === 'isl-num-topk') setNum('top_k_openai', 'top_k_openai', 0, 500);
        else if (t.id === 'isl-num-minp') setNum('min_p_openai', 'min_p_openai', 0, 1);
        else if (t.id === 'isl-num-freq') setNum('freq_pen_openai', 'freq_pen_openai', -2, 2);
        else if (t.id === 'isl-num-pres') setNum('pres_pen_openai', 'pres_pen_openai', -2, 2);
        else if (t.id === 'isl-num-rep') setNum('repetition_penalty_openai', 'repetition_penalty_openai', 1, 2);
        else if (t.id === 'isl-num-seed') setNum('seed', 'seed_openai', -1, 2147483647);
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
        finishPromptDrag(false);
        w.removeEventListener('pointermove', onWinPtrMove);
        w.removeEventListener('pointerup', onWinPtrUp);
        w.removeEventListener('pointercancel', onWinPtrUp);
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
