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
    mode: 'night',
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
          mode: ['night', 'day', 'auto'].includes(r.mode) ? r.mode : 'night',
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
:host([choosing]){z-index:3010}
#dismiss-layer{position:fixed;inset:0;z-index:5;background:rgba(12,16,24,.22);touch-action:none;animation:shadeIn .19s both}
@keyframes shadeIn{from{opacity:0}}
#island{
  --paper:#08080a;--well:#1b1b1f;--key:#29292e;--hair:#ffffff15;--dim:#b3b3bd;--blue:#87baff;--isl-cur-bg:var(--paper);
  position:fixed;left:50%;top:6px;transform:translateX(-50%);z-index:8;pointer-events:auto;
  background:var(--paper);color:#fafafa;color-scheme:dark;border:1px solid #ffffff1c;
  width:min(91vw,410px);height:54px;border-radius:30px;overflow:hidden;
  box-shadow:0 5px 18px #0809162b;isolation:isolate;
  font:500 14px/1.35 -apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft Yahei",sans-serif;
  -webkit-text-size-adjust:100%;text-size-adjust:100%;letter-spacing:0;
  transition:width .31s var(--spring),height .32s var(--morph),border-radius .28s,border-color .2s,box-shadow .25s
}
#island[data-state=typing]{width:min(94vw,440px);height:58px;border-color:#497fc1}
#island[data-state=notice]{width:min(96vw,460px);height:60px;border-color:var(--signal)}
#island[data-state=done]{width:min(80vw,360px);height:50px;border-color:var(--signal)}
#island[data-state=done] #now-title{color:var(--signal)}
#island[data-open]{width:min(calc(100vw - 16px),492px);height:min(67dvh,580px);border-radius:32px;box-shadow:0 16px 38px #07081242;border-color:#ffffff26}
#island[data-open=api]{height:min(408px,80dvh)}
#island[data-open=tools]{height:min(341px,81dvh)}
#island :is(button,i){display:inline-flex;align-items:center;justify-content:center;flex-shrink:0}
#island button{gap:6px;font-weight:500;border-radius:24px;transition:background .15s,transform .14s,color .14s}
#island button:active:not(:disabled){transform:scale(.96);background:#ffffff22}
#island button:disabled{opacity:.38;cursor:default}
#island svg{width:20px;height:20px;stroke:currentColor;stroke-width:1.75;fill:none;stroke-linecap:round;stroke-linejoin:round}
#island :is(b,strong,small){display:block;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#island small{font-size:12px;color:var(--dim);font-weight:450}
#island button:focus-visible,#island .pick:focus-within{outline:2px solid var(--blue);outline-offset:-2px}
#mini,#surface{position:absolute;inset:0;min-width:0;transition:opacity .15s,visibility .16s,transform .26s var(--ease)}
#mini,#switcher{display:flex;align-items:center;touch-action:pinch-zoom;user-select:none}
#mini{padding:0 7px;height:100%;gap:2px;max-height:60px}
#mini button,#switcher button{height:42px;width:42px;touch-action:pinch-zoom}
#mini #identity{flex:1;min-width:0;justify-content:flex-start;padding:0 5px;gap:12px;text-align:left}
#mini #mini-tools,#fold{background:#26262a}
#portraits{display:flex;flex:none}
#portraits .face{width:32px;height:32px}
#portraits .face.user{margin-left:-9px}
#portraits .face-clip{background:#3a455c;color:white;border:2px solid var(--paper);font-size:12px}
#portraits .user .face-clip{background:#655866}
#portraits .face::after{display:none}
#slot-stage{min-width:0}
#now-title{font-size:14px;font-weight:610}
#now-detail{display:block;color:var(--dim);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:11.5px;margin-top:2px;font-weight:400;font-variant-numeric:tabular-nums}
#island[data-state=typing] #now-title{color:var(--blue)}
#island[data-state=notice] #now-title{color:var(--signal)}
#status-mark{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;color:var(--signal);background:#ffffff16;flex:none}
#stop-pill{color:#a4cdff;background:#223348}
#island #stop-pill svg{fill:currentColor}
#island[data-open] #mini,#surface[aria-hidden=true]{opacity:0;pointer-events:none;visibility:hidden;transform:translateY(-7px)}
#surface{display:flex;flex-direction:column;padding:12px 15px 5px;transition-delay:.07s}
#island[data-open] #mini,#surface[aria-hidden=true]{transition-delay:0s}
#switcher{gap:4px;flex:none;padding-bottom:4px}
#switcher button[data-page]{font-size:13px;flex:1;max-width:100px;color:var(--dim);width:auto;min-width:0;height:38px}
#switcher button[aria-pressed=true]{color:#111216;background:#f7f8fa}
#switcher svg{width:18px;height:18px}
#switcher #fold{margin-left:auto;width:38px;height:38px}
.deck{display:flex;flex-direction:column;min-height:0;flex:1;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin;animation:arrive .23s var(--ease)}
@keyframes arrive{from{opacity:.18;transform:translateY(6px)}}
.hero{display:flex;gap:13px;align-items:center;padding:14px 3px 17px;flex:none;min-width:0}
#island .seal{width:45px;height:45px;border-radius:16px;background:linear-gradient(145deg,#599fff,#1d58cc);box-shadow:inset 0 1px 2px #ffffff59;color:#fff}
#island .seal svg{height:26px;width:26px;stroke-width:1.55}
#deck-api .seal{background:linear-gradient(145deg,#39bb9e,#006f63)}
#deck-tools .seal{background:linear-gradient(145deg,#b097fc,#7051c6)}
.readout,.pick{position:relative;min-width:0;flex:1}
.hero b{font-size:21px;line-height:1.45;font-weight:630;letter-spacing:-.4px;margin-top:2px}
.pick{padding-right:24px;cursor:pointer;border-radius:9px}
.pick::after{content:"";position:absolute;right:7px;top:50%;width:7px;height:7px;border-right:1.8px solid var(--dim);border-bottom:1.8px solid var(--dim);transform:translateY(-65%) rotate(45deg);pointer-events:none}
.pick select{position:absolute;inset:0;width:100%;height:100%;opacity:0;font-size:16px;cursor:pointer}
.pick:has(select:disabled)::after{display:none}
#file-actions{display:flex;gap:7px;flex:none}
#file-actions button,#connect{background:var(--key);height:42px;flex:1}
#island .primary{color:white;background:#286edf}
#file-actions svg,#island-foot svg,#list-label svg{width:17px;height:17px}
#list-label{display:flex;align-items:center;gap:8px;min-height:48px;padding:5px 4px 0}
#list-label b{font-size:13px;font-weight:550}
#list-label button{margin-left:auto;color:var(--dim);font-size:12px;height:38px;padding:0 3px}
#list-label button[aria-pressed=true]{color:var(--blue)}
.well{background:var(--well);border-radius:20px;border:1px solid var(--hair);padding-inline:12px;min-height:0}
#entries{flex:1;min-height:90px;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#ffffff42 transparent}
.line{display:flex;align-items:center;min-height:48px;gap:2px}
.line+.line,.pick+.pick{border-top:1px solid var(--hair)}
#entries .row-title{flex:1;min-width:0;display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:left;height:40px;font-weight:500;font-size:14px;line-height:1.42;border-radius:8px}
#entries .line.off .row-title{color:#9999a5}
#entries .line small{font-size:11px;font-variant-numeric:tabular-nums;padding:0 4px;color:#a3a4ae}
#entries .action{width:34px;height:42px;color:#babac4}
#entries .action svg{width:17px;height:17px}
#entries button[role=switch]{width:42px;height:42px}
#entries button[role=switch] i{width:34px;height:21px;background:#47484f;border-radius:15px;justify-content:start;padding:2.5px;transition:background .14s}
#entries button[role=switch] i::before{content:"";width:16px;height:16px;border-radius:50%;background:white;transition:transform .17s var(--ease)}
#entries button[aria-checked=true] i{background:#387fff}
#entries button[aria-checked=true] i::before{transform:translateX(13px)}
#entries .tag{background:#3f3221;color:#ffcd89;width:fit-content;max-width:100%;margin-top:10px;border-radius:7px;padding:4px 9px;font-size:12px}
#entries p{font-size:13px;line-height:1.7;color:var(--dim);margin:14px 2px}
#net-options{flex:none}
#net-options .pick{display:flex;align-items:center;gap:9px;min-height:53px;border-radius:0}
#net-options i{color:#a1b4c9}
#net-options span{flex:none;font-size:13px;color:var(--dim)}
#net-options b{flex:1;text-align:right;font-size:14px;font-weight:520}
#connect{margin-top:14px;flex:none}
#cc-mode{background:#27272d;padding:0 12px;height:38px;font-size:12px;color:#d7d8ed}
#cc-mode svg{width:16px;height:16px}
#pod-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px}
#pod-grid button{flex-direction:column;gap:8px;background:var(--well);height:70px;font-size:12px;border-radius:18px}
#pod-grid svg{width:23px;height:23px;color:var(--tint,#d7d8e1)}
#island-foot{display:flex;min-height:44px;align-items:center;justify-content:space-between;padding:0 4px}
#island-foot button{font-size:13px;height:42px;color:#abcfff}
#dots{display:flex;gap:5px}
#dots i{width:5px;height:5px;border-radius:10px;background:#585860;transition:width .23s}
#island[data-open=preset] #dots i:first-child,#island[data-open=api] #dots i:nth-child(2),#island[data-open=tools] #dots i:last-child{background:white;width:16px}
@media(max-width:355px){
  #surface{padding-inline:10px}#mini button{width:38px}#mini #identity{gap:6px}
  #portraits .face{width:27px;height:27px}#mini{gap:0}#now-title{font-size:13px}
  #entries{padding-inline:8px}#entries .action{width:29px}.hero b{font-size:18px}
}
@media(max-height:640px){#island[data-open]{height:min(90dvh,450px)}.hero{padding-block:8px}#surface{padding-top:7px}#list-label{min-height:40px}}
@media(max-height:440px){#island[data-open]{height:95dvh}#entries{min-height:190px}}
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
    <button id="back-chip" data-icon="back" aria-label="返回聊天" hidden></button>
    <button id="identity" aria-label="打开预设" aria-controls="surface" aria-expanded="false">
      <span id="portraits"><span class="face char"><span class="face-clip"></span></span><span class="face user"><span class="face-clip"></span></span></span>
      <span id="status-mark" hidden></span>
      <span id="slot-stage" role="status"><strong id="now-title"></strong><span id="now-detail"></span></span>
    </button>
    <button id="stop-pill" data-icon="stop" aria-label="停止生成" hidden></button>
    <button id="mini-api" data-icon="api" aria-label="API 连接"></button>
    <button id="mini-tools" data-icon="tiles" aria-label="全部工具"></button>
  </div>
  <div id="surface" inert aria-hidden="true">
    <div id="switcher">
      <button data-page="preset"><i data-icon="sliders"></i>预设</button>
      <button data-page="api"><i data-icon="api"></i>连接</button>
      <button data-page="tools"><i data-icon="tiles"></i>工具</button>
      <button id="fold" data-icon="fold" aria-label="收起"></button>
    </div>
    <section id="deck-preset" class="deck" hidden>
      <div class="hero">
        <i class="seal" data-icon="layers"></i>
        <label class="pick"><small id="preset-caption">当前预设</small><b id="preset-title"></b><select aria-label="切换预设" id="pick-preset"></select></label>
      </div>
      <div id="file-actions">
        <button id="save-preset" class="primary"><i data-icon="save"></i>保存</button>
        <button id="import-preset"><i data-icon="in"></i>导入</button>
        <button id="export-preset"><i data-icon="out"></i>导出</button>
      </div>
      <div id="list-label"><b>提示词条目</b><small id="active-count"></small><button id="filter" aria-pressed="false"><i data-icon="filter"></i>仅启用</button></div>
      <div id="entries" class="well" tabindex="0"></div>
    </section>
    <section id="deck-api" class="deck" hidden>
      <div class="hero"><i class="seal" data-icon="signal"></i>
        <div class="readout"><small>连接状态</small><b id="net-state" role="status"></b></div>
      </div>
      <div class="well" id="net-options">
        <label class="pick"><i data-icon="branch"></i><span>接口</span><b id="main-title"></b><select id="pick-main" aria-label="接口类型"></select></label>
        <label class="pick"><i data-icon="cloud"></i><span>来源</span><b id="source-title"></b><select id="pick-source" aria-label="来源"></select></label>
        <label class="pick"><i data-icon="cube"></i><span>模型</span><b id="model-title"></b><select id="pick-model" aria-label="模型"></select></label>
      </div>
      <button id="connect" class="primary"><i data-icon="api"></i>连接</button>
    </section>
    <section id="deck-tools" class="deck" hidden>
      <div class="hero"><i class="seal" data-icon="chat"></i><div class="readout"><small id="pod-stats"></small><b id="pod-title"></b></div></div>
      <div id="pod-grid"></div>
    </section>
    <div id="island-foot">
      <div id="dots" aria-hidden="true"><i></i><i></i><i></i></div>
      <button id="full"><span></span><i data-icon="expand"></i></button>
    </div>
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

    function fmtNum(n) {
      if (n >= 10000) return (n / 10000).toFixed(1).replace(/\.0$/, '') + 'w';
      if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
      return String(n);
    }

    function computeChatStats(x) {
      const chat = Array.isArray(x.c.chat) ? x.c.chat : [];
      const len = chat.length;
      const lastMes = len ? String(chat[len - 1]?.mes || '') : '';
      const sig = x.token + ':' + len + ':' + lastMes.length;
      if (statsCache.sig === sig) return statsCache;

      let chars = 0,
        tokens = 0,
        tokenCounted = 0;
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
      const wordsText = fmtNum(chars) + ' 字';
      const tokenText = tokenCounted > 0 ? fmtNum(tokens) + ' tok' : '';
      statsCache = { sig, floors: len, wordsText, tokenText, lastChars };
      return statsCache;
    }

    function activePresetLabel() {
      const sel = d.getElementById('settings_preset_openai');
      const val = sel?.selectedOptions?.[0]?.textContent?.trim() || sel?.value || '';
      return val && val !== 'undefined' ? val : '';
    }

    const PAGE_LABELS = {
      'left-nav-panel': '预设',
      'rm_api_block': 'API 连接',
      'WorldInfo': '世界书',
      'rm_extensions_block': '扩展',
      'PersonaManagement': '人设',
      'right-nav-panel': '角色',
      'AdvancedFormatting': '格式',
      'Backgrounds': '背景',
      'user-settings-block': '设置',
    };

    function getOpenPageLabel() {
      if (libOpen) return pageShown === 'appearance' ? '外观与排版' : '档案与记录';
      const openDrawer = holder?.querySelector(':scope > .drawer > .drawer-content.openDrawer:not(.pinnedOpen)');
      if (!openDrawer) return '';
      return PAGE_LABELS[openDrawer.id] || '功能页';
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
        clip.textContent = Array.from(name)[0] || '·';
        if (src) {
          const img = d.createElement('img');
          img.alt = '';
          img.onerror = () => img.remove();
          img.src = src;
          clip.append(img);
        }
      }
    }

    // Island live states
    let typing = false,
      doneInfo = null, // { floor, chars }
      toastInfo = null, // { tone, text }
      lastSlotSig = '';

    const paths = {
      sliders:'M3 7h4m5 0h9M3 17h10m5 0h3M7 5h5v4H7zM13 15h5v4h-5z',
      api:'M8 9V4m8 5V4M5 9h14v2a7 7 0 0 1-14 0zM12 18v3',
      tiles:'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
      layers:'m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
      back:'m14 5-7 7 7 7',fold:'m6 14 6-6 6 6',
      in:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
      out:'M12 15V3m-5 5 5-5 5 5M4 15v5h16v-5',
      save:'M4 4h13l3 3v13H4zM8 4v6h7V4M8 20v-6h8v6',
      expand:'M14 4h6v6M20 4l-9 9M10 5H4v15h15v-6',
      filter:'M3 6h18M6 12h12M9 18h6',stop:'M6 6h12v12H6z',
      edit:'m4 16 12-12q1-1 2 0l2 2q1 1 0 2L8 20l-5 1zM14 6l4 4',
      more:'M5 11a1 1 0 1 0 0 2 1 1 0 1 0 0-2M12 11a1 1 0 1 0 0 2 1 1 0 1 0 0-2M19 11a1 1 0 1 0 0 2 1 1 0 1 0 0-2',
      signal:'M2 12h4l3-8 5 16 3-8h5',cloud:'M6 18h12a4 4 0 0 0 0-8 6.5 6.5 0 0 0-13 0 4 4 0 0 0 1 8z',
      cube:'m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10',
      branch:'M6 4v11m0 0a3 3 0 1 0 0 6 3 3 0 1 0 0-6Zm12-6a3 3 0 1 0 0-6 3 3 0 1 0 0 6Zm0 0q0 9-9 9',
      chat:'M3 11a9 8 0 1 1 5 7.1L3 20l1.3-4.5A8 8 0 0 1 3 11M8 11h8',
      world:'M12 6Q8 3 3 5v14q5-2 9 1 4-3 9-1V5q-5-2-9 1v14',
      studio:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 3v18M9 4v16M6 6v12',
      records:'M3 4h18v5H3zM5 9v11h14V9M10 13h4',
      addons:'M4 4h6a2.5 2.5 0 1 1 5 0h5v6a2.5 2.5 0 1 1 0 5v5H4v-5a2.5 2.5 0 1 0 0-5z',
      personas:'M3 5h18v14H3zM6 16q3-5 6 0M9 8a2 2 0 1 0 0 4 2 2 0 0 0 0-4M15 10h3m-3 4h2',
      characters:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 20q0-6 8-6t8 6z',
      format:'M4 7V4h16v3M12 4v16M8 20h8',wall:'M3 4h18v16H3zM3 16l6-6 5 5 3-3 4 4M16 8v.5',
      prefs:'M12 2l9 5v10l-9 5-9-5V7zM15 12a3 3 0 1 0-6 0 3 3 0 1 0 6 0',
      moon:'M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z',
      sun:'M16 12a4 4 0 1 0-8 0 4 4 0 1 0 8 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
      warn:'M12 3 2 20h20zM12 9v5m0 3v.2',check:'m4 12 5 5L20 6',info:'M12 7v.5m0 4V17M21 12a9 9 0 1 0-18 0 9 9 0 1 0 18 0',
    };
    const symbol = key => '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' + paths[key] + '"/></svg>';
    function renderIslandState(animate = true) {
      if (dead || !cfg.header) return;
      const x = current(), page = getOpenPageLabel();
      const name = x.key ? x.name + ' · ' + x.user : 'Grid Minimal';
      const clock = cfg.lowPower ? '' : new Date().toTimeString().slice(0,5);
      const floors = x.c.chat?.length || 0;
      let title = name, detail = [page,clock,!page && floors ? floors + ' 楼' : ''].filter(Boolean).join('  ·  ');
      let state = 'idle', tone = '', glyph = '';
      if (toastInfo) {
        state = 'notice'; tone = toastInfo.tone;
        glyph = tone === 'mint' ? 'check' : tone === 'lav' ? 'info' : 'warn';
        title = toastInfo.text;
        detail = typing ? '正在输入中 ···' : name;
      } else if (typing) {
        state = 'typing'; title = '正在输入中 ···'; detail = [x.name,clock].filter(Boolean).join('  ·  ');
      } else if (doneInfo) {
        state = 'done'; tone = 'mint'; glyph = 'check'; title = '回复完成';
        detail = '第 ' + doneInfo.floor + ' 楼  ·  ' + fmtNum(doneInfo.chars) + ' 字';
      }
      island.dataset.state = state;
      island.style.setProperty('--signal',({mint:'#72e6b0',rose:'#ff948d',apricot:'#ffcc80',lav:'#c0b6ff'})[tone] || '#95c8ff');
      $('#back-chip').hidden = !page;
      $('#portraits').hidden = !!glyph;
      $('#status-mark').hidden = !glyph;
      $('#stop-pill').hidden = !typing;
      $('#mini-api').hidden = typing;
      $('#identity').title = title;
      const sig = [title,detail,state,glyph].join('|');
      if (sig === lastSlotSig) return;
      lastSlotSig = sig;
      $('#status-mark').innerHTML = glyph ? symbol(glyph) : '';
      put('now-title',title);
      put('now-detail',detail);
      $('#now-detail').hidden = !detail;
      if (animate && !quiet() && !openMenu) {
        $('#slot-stage').animate?.([{opacity:.1,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:190,easing:'ease-out'});
      }
    }

    const native = id => d.getElementById(id);
    const decks = ['preset','api','tools'];
    let watchPanel, panelFrame = 0, lastPreset = '', onlyActive = false, entryOffset = 0, releaseTimer = 0;
    function schedulePanel() {
      if (!openMenu || panelFrame || d.hidden) return;
      panelFrame = w.requestAnimationFrame(() => {
        panelFrame = 0;
        if (openMenu) refreshPanel();
      });
    }
    function setOpenMenu(next) {
      if (!cfg.header || !decks.includes(next)) next = '';
      if (openMenu === next) return;
      if (openMenu === 'preset') entryOffset = $('#entries').scrollTop;
      w.clearTimeout(releaseTimer);
      watchPanel?.disconnect();
      w.cancelAnimationFrame(panelFrame);
      panelFrame = 0;
      openMenu = next;
      host.toggleAttribute('choosing',!!next);
      root.toggleAttribute('data-grid-deck',!!next);
      dismissLayer.hidden = !next;
      $('#surface').inert = !next;
      $('#mini').inert = !!next;
      $('#identity').setAttribute('aria-expanded',String(!!next));
      $('#surface').setAttribute('aria-hidden',String(!next));
      if (!next) {
        delete island.dataset.open;
        // Release native row references after the closing transition.
        releaseTimer = w.setTimeout(() => {
          $('#entries').replaceChildren();
          for (const field of island.querySelectorAll('select')) {
            field.replaceChildren();
            field.origin = field.onchange = null;
          }
        }, quiet() ? 0 : 340);
        renderIslandState(false);
        return;
      }
      island.dataset.open = next;
      for (const key of decks) {
        $('#deck-'+key).hidden = next !== key;
        $('#switcher [data-page='+key+']').setAttribute('aria-pressed',String(next===key));
      }
      $('#full span').textContent = next === 'preset' ? '完整预设页' : next === 'api' ? '完整连接页' : '外观与排版';
      for (const s of $('#deck-'+next).querySelectorAll('select')) s.dirty = true;
      refreshPanel();
      if (next === 'preset') $('#entries').scrollTop = entryOffset;
      if (next !== 'tools') {
        const target = next === 'preset' ? preset : apiPane;
        if (target) watchPanel.observe(target,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['disabled','selected','class','aria-checked']});
      }
    }
    // The island holds labels only. Changes go to the original TT controls, including plugin handlers.
    function pick(key, source, empty, forcedLabel) {
      const select = $('#pick-'+key);
      const ready = source?.tagName==='SELECT' && !source.multiple && !source.disabled && source.options.length;
      const label = forcedLabel || source?.selectedOptions?.[0]?.textContent.trim() || empty;
      put(key+'-title',label);
      select.title = label;
      select.disabled = !ready;
      const revision = ready ? source.options.length : 0;
      if (select.origin !== source || select.revision !== revision || select.dirty) {
        select.replaceChildren();
        if (ready) {
          const options = d.createDocumentFragment();
          for (const op of source.options) {
            const item = new w.Option(op.label,op.value);
            item.disabled = op.disabled || !!op.closest('optgroup[disabled]');
            options.append(item);
          }
          select.append(options);
        }
        select.origin = source;
        select.revision = revision;
        select.dirty = false;
      }
      select.selectedIndex = ready ? source.selectedIndex : -1;
      select.onchange = () => {
        const index = select.selectedIndex;
        if (!ready || !source.isConnected || source.disabled || source.options[index]?.value !== select.value) return schedulePanel();
        source.selectedIndex = index;
        source.dispatchEvent(new w.Event('change',{bubbles:true}));
        schedulePanel();
      };
    }
    function refreshPanel() {
      if (openMenu === 'tools') {
        const x = current(), st = computeChatStats(x);
        put('pod-title',x.key ? x.name + ' · ' + x.user : 'Grid Minimal');
        put('pod-stats',[st.floors+' 楼',st.tokenText,st.wordsText].filter(Boolean).join('   ·   '));
        return;
      }
      const main = native('main_api'), completion = main?.value === 'openai';
      if (openMenu === 'api') {
        const source = completion ? native('chat_completion_source') : null;
        const form = Array.from(apiPane?.querySelectorAll('#openai_api form[data-source]') || []).find(f=>f.dataset.source.split(',').map(v=>v.trim()).includes(source?.value));
        const modelSelect = form?.querySelector('select[id^=model_]:not([multiple]),select[id$=_model]:not([multiple])');
        const custom = source?.value === 'custom' && native('custom_model_id')?.value;
        pick('main',main,'未选择');
        pick('source',source,'请在完整页配置');
        pick('model',modelSelect,'请在完整页配置',custom);
        const status = completion ? apiPane?.querySelector('#openai_api .online_status_text')?.textContent?.trim() : '';
        put('net-state',status || main?.selectedOptions[0]?.textContent || '打开完整页配置');
        const connect = completion && native('api_button_openai');
        $('#connect').disabled = !!connect && (connect.classList.contains('disabled') || connect.getAttribute('aria-disabled')==='true');
        $('#connect').innerHTML = symbol('api') + (connect ? '连接' : '前往完整页连接');
        $('#connect').onclick = () => connect ? connect.click() : launch(apiPane);
        return;
      }
      const picker = completion && native('settings_preset_openai');
      pick('preset',picker || null,'在完整页选择预设');
      for (const [id,action] of [['save','update'],['import','import'],['export','export']]) {
        const button = $('#'+id+'-preset'), target = native(action+'_oai_preset');
        button.disabled = !picker || !target || target.classList.contains('disabled') || target.disabled;
        button.onclick = () => target?.click();
      }
      const name = activePresetLabel();
      if (lastPreset !== name) {
        entryOffset = 0;
        lastPreset = name;
        $('#entries').scrollTop = 0;
      }
      drawEntries(completion && native('completion_prompt_manager_list'));
    }
    function drawEntries(list) {
      const view = $('#entries'), offset = view.scrollTop;
      const out = d.createDocumentFragment();
      const rows = list ? Array.from(list.querySelectorAll('li.completion_prompt_manager_prompt')).filter(row=>
        !row.closest('.bai-bai-preset-global-library,.bai-bai-preset-global-library-list,.ui-sortable-helper,.sortable-ghost,.bai-bai-preset-vue-sortable-ghost') &&
        !row.querySelector('.bai-bai-preset-favorite-row-marker')) : [];
      let count = 0, lastGroup;
      for (const row of rows) {
        const toggle = row.querySelector('.prompt-manager-toggle-action,.prompt_manager_prompt_controls .fa-toggle-on,.prompt_manager_prompt_controls .fa-toggle-off');
        const enabled = !row.classList.contains('completion_prompt_manager_prompt_disabled') && !toggle?.classList.contains('fa-toggle-off');
        if (enabled) count++;
        if (!enabled && onlyActive) continue;
        const group = row.closest('.bai-bai-preset-group');
        if (group && group !== lastGroup) {
          const tag = d.createElement('small');
          tag.className='tag';
          tag.textContent=group.querySelector('.bai-bai-preset-group-title-content strong')?.textContent || '分组';
          out.append(tag);
        }
        lastGroup = group;
        const cell = row.querySelector('.completion_prompt_manager_prompt_name');
        const label = cell?.dataset.pmName || cell?.textContent.trim() || '未命名条目';
        const edit = row.querySelector('.prompt-manager-edit-action,.prompt_manager_prompt_controls .fa-pencil');
        const more = row.querySelector('.bai-bai-preset-prompt-actions-hint,.prompt_manager_prompt_controls .fa-ellipsis');
        const line = d.createElement('div');
        line.nativeRow = row;
        line.className = enabled ? 'line' : 'line off';
        const action = (cls, title, icon, fn) => {
          const btn = d.createElement('button');
          btn.className=cls;
          btn.setAttribute('aria-label',title+' · '+label);
          btn.title=title+' · '+label;
          if (icon) btn.innerHTML=symbol(icon);
          btn.onclick=fn;
          line.append(btn);
          return btn;
        };
        action('row-title','查看',null,()=>openRow(row)).textContent = label;
        const tk = d.createElement('small');
        tk.textContent = row.querySelector('.prompt_manager_prompt_tokens')?.textContent.trim() || '';
        line.append(tk);
        if (more) action('action','更多','more',()=>openRow(row,more));
        if (edit) action('action','编辑','edit',()=>openRow(row,edit));
        if (toggle) {
          const sw = action('action','切换',null,()=>{
            if (toggle.isConnected) toggle.click();
            schedulePanel();
          });
          sw.setAttribute('role','switch');
          sw.setAttribute('aria-checked',String(enabled));
          sw.disabled = toggle.matches('[disabled],.disabled,[aria-disabled=true]');
          sw.append(d.createElement('i'));
        }
        out.append(line);
      }
      if (!out.childElementCount) {
        const hint = d.createElement('p');
        hint.textContent = rows.length ? '没有已启用的条目' : '暂时没有可显示的条目。打开完整预设页查看或添加。';
        out.append(hint);
      }
      put('active-count',count+' / '+rows.length);
      view.replaceChildren(out);
      view.scrollTop = offset;
    }
    function openFullPreset() {
      const list = $('#entries');
      if (list.scrollTop > 4) {
        const top = list.getBoundingClientRect().top;
        const first = Array.from(list.querySelectorAll('.line')).find(line=>line.getBoundingClientRect().bottom > top + 12);
        if (first?.nativeRow?.isConnected) return openRow(first.nativeRow);
      }
      launch(preset);
    }
    function openRow(row, target) {
      if (!preset) return;
      preset.querySelector('[data-cat=entries]')?.click();
      launch(preset);
      const place = () => {
        if (dead || !preset.matches('.openDrawer') || !row.isConnected) return;
        row.scrollIntoView({block:'center',behavior:'instant'});
        if (target?.isConnected) target.click();
        else if (!quiet()) row.animate?.([{opacity:.5},{opacity:1}],{duration:320});
      };
      if (preset.matches('.openDrawer')) w.requestAnimationFrame(place);
      else {
        const ready = new w.MutationObserver(()=>{
          if (preset.matches('.openDrawer')) { ready.disconnect(); w.requestAnimationFrame(place); }
        });
        ready.observe(preset,{attributes:true,attributeFilter:['class']});
        w.setTimeout(()=>ready.disconnect(),850);
      }
    }
    function refreshBar(animate = false) {
      if (dead || d.hidden) return;
      const x = current(),
        c = x.c;
      const name = x.key ? `${x.name} · ${x.user}` : 'Grid Minimal';
      put('who', name);
      setAvatarStyleAttr();
      let charSrc = '',
        userSrc = '';
      try {
        if (x.key && !x.group && x.subject?.avatar && x.subject.avatar !== 'none')
          charSrc =
            c.getThumbnailUrl?.('avatar', x.subject.avatar) || '/characters/' + encodeURIComponent(x.subject.avatar);
        const file = c.userAvatar || w.user_avatar;
        userSrc =
          d.querySelector('#user_avatar_block .selected img')?.src ||
          (file && c.getThumbnailUrl?.('persona', file)) ||
          d.querySelector('#chat .mes[is_user="true"] .avatar img')?.src;
      } catch (_) {}
      avatar('char', x.name, charSrc);
      avatar('user', x.user, userSrc);
      clockTick(false);
      renderIslandState(animate);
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

    function pushIslandToast(tone, rawText, duration = 3500) {
      if (!cfg.header || d.hidden) return;
      const cleaned = String(rawText || '')
        .replace(/\s+/g, ' ')
        .trim();
      const text = cleaned ? (cleaned.length > 32 ? cleaned.slice(0, 31) + '…' : cleaned) : '收到酒馆通知';
      toastInfo = { tone, text };
      w.clearTimeout(alertTimer);
      renderIslandState(true);
      alertTimer = w.setTimeout(() => {
        toastInfo = null;
        renderIslandState(true);
      }, duration);
    }

    function showError(msg) {
      pushIslandToast('rose', msg || '请求发生错误，请查看通知详情', 3800);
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
       5. Dynamic Island & Control Center Initialization
       ========================================================= */
    function initIslandAndCC() {
      for (const el of island.querySelectorAll('[data-icon]')) el.innerHTML = symbol(el.dataset.icon);
      watchPanel = new w.MutationObserver(changes=>{
        if (changes.some(c=>c.target.closest?.('select,option,optgroup') || c.target.parentElement?.closest('select'))) {
          for (const s of island.querySelectorAll('select')) s.dirty = true;
        }
        schedulePanel();
      });
      const onChange = e=>{
        if (openMenu && (apiPane?.contains(e.target) || preset?.contains(e.target))) schedulePanel();
      };
      d.addEventListener('change',onChange,true);
      unsub.push(()=>{
        w.clearTimeout(releaseTimer);
        watchPanel.disconnect();
        w.cancelAnimationFrame(panelFrame);
        d.removeEventListener('change',onChange,true);
      });
      const tools = [
        ['world','世界书','WI-SP-button','#95d9c1'],
        ['characters','角色','rightNavHolder','#a5caff'],
        ['personas','用户人设','persona-management-button','#e0bcff'],
        ['records','档案记录','','#f0c990'],
        ['addons','扩展','extensions-settings-button'],
        ['format','格式','advanced-formatting-button'],
        ['wall','背景','backgrounds-button'],
        ['prefs','设置','user-settings-button'],
        ['moon','夜间','','#98bdff'],
      ];
      for (const [icon,title,holderId,tint] of tools) {
        const btn = d.createElement('button');
        btn.id = icon==='moon' ? 'cc-mode' : 'pod-'+icon;
        btn.innerHTML = symbol(icon)+'<span>'+title+'</span>';
        if (tint) btn.style.setProperty('--tint',tint);
        btn.onclick = ()=>{
          if (icon==='records') return openSidebar(archivePage);
          if (icon==='moon') {
            cfg.mode = resolveMode()==='day' ? 'night' : 'day';
            saveCfg();
            applyTheme();
            return;
          }
          launch(native(holderId)?.querySelector(':scope > .drawer-content'));
        };
        $(icon==='moon' ? '#deck-tools .hero' : '#pod-grid').append(btn);
      }
      $('#identity').onclick = ()=>setOpenMenu('preset');
      $('#mini-api').onclick = ()=>setOpenMenu('api');
      $('#mini-tools').onclick = ()=>setOpenMenu('tools');
      $('#back-chip').onclick = returnToChat;
      $('#stop-pill').onclick = ()=>{
        const c = current().c;
        if (typeof c.stopGeneration === 'function') c.stopGeneration();
        else native('mes_stop')?.click();
      };
      $('#full').onclick = ()=>{
        if (openMenu === 'tools') return openSheet();
        if (openMenu === 'preset') return openFullPreset();
        launch(apiPane);
      };
      $('#filter').onclick = ()=>{
        onlyActive = !onlyActive;
        $('#filter').setAttribute('aria-pressed',String(onlyActive));
        $('#entries').scrollTop = 0;
        refreshPanel();
      };
      for (const btn of island.querySelectorAll('[data-page]')) btn.onclick=()=>setOpenMenu(btn.dataset.page);
      dismissLayer.onclick = $('#fold').onclick = ()=>setOpenMenu('');
      for (const el of [island,dismissLayer]) for (const evt of ['mousedown','touchstart']) {
        el.addEventListener(evt,e=>e.stopPropagation(),{passive:true});
      }
      // Only headers accept gestures. A diagonal or short drag never opens a page.
      for (const zone of [$('#mini'),$('#switcher')]) {
        let start, swallow = false;
        zone.addEventListener('pointerdown',()=>{swallow=false;},{passive:true});
        zone.addEventListener('touchstart',e=>{
          swallow = false;
          const t=e.touches[0];
          start=e.touches.length===1 ? {x:t.clientX,y:t.clientY,time:e.timeStamp} : null;
        },{passive:true});
        zone.addEventListener('touchcancel',()=>{start=null;});
        zone.addEventListener('touchend',e=>{
          const s=start; start=null;
          if (!s) return;
          const t=e.changedTouches[0], dx=t.clientX-s.x, dy=t.clientY-s.y;
          if (Math.hypot(dx,dy)<12) return;
          if (e.cancelable) e.preventDefault();
          swallow=true;
          if (e.timeStamp-s.time>750) return;
          if (Math.abs(dy)>44 && Math.abs(dy)>2.25*Math.abs(dx)) {
            if (dy<0) setOpenMenu('');
            else if (!openMenu) {
              const rect=zone.getBoundingClientRect(), ratio=(s.x-rect.left)/rect.width;
              setOpenMenu(ratio<.24?'api':ratio>.76?'tools':'preset');
            }
          } else if (Math.abs(dx)>52 && Math.abs(dx)>2.25*Math.abs(dy)) {
            if (!openMenu) setOpenMenu(dx<0?'api':'tools');
            else setOpenMenu(decks[decks.indexOf(openMenu)+(dx<0?1:-1)] || openMenu);
          }
        },{passive:false});
        zone.addEventListener('click',e=>{
          if (swallow && e.detail) {e.preventDefault(); e.stopImmediatePropagation();}
          swallow=false;
        },true);
      }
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
            if (n.matches('.toast-error')) {
              showError(txt);
              return;
            }
            if (n.matches('.toast-warning')) {
              pushIslandToast('apricot', txt, 3400);
              return;
            }
            if (n.matches('.toast-success')) {
              pushIslandToast('mint', txt, 2600);
              return;
            }
            if (n.matches('.toast-info')) {
              pushIslandToast('lav', txt, 2800);
              return;
            }
          }
        }
      });

      let toastBox = null;
      function watchToastContainer() {
        const next = d.getElementById('toast-container');
        if (toastBox === next) return;
        toastBox = next;
        toastObs.disconnect();
        if (toastBox) {
          toastObs.observe(toastBox, { childList: true });
        }
      }
      const bodyWatch = new w.MutationObserver(watchToastContainer);
      bodyWatch.observe(d.body, { childList: true });
      watchToastContainer();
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
