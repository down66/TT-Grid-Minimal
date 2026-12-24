(() => {
  'use strict';
  const w = window;
  const d = w.document;
  const STORAGE_KEY = 'grid_minimal_studio_v1';
  const HOST_ID = 'grid-minimal-studio-host';
  const STYLE_ID = 'grid-minimal-studio-vars';
  const EXT_ITEM_ID = 'grid-minimal-ext-entry';
  const PANEL_ID = 'grid-minimal-extension-panel';
  try {
    w.__gridThemeStudio?.destroy?.();
  } catch (_) {}
  const DEFAULTS = {
    mode: 'night',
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
    return `:root{--avatar-size:${c.avatarSize}px;--chat-font-size:${c.chatSize}px;--chat-line-height:${c.chatLh};--chat-font-weight:${c.chatWeight};--chat-text-color:${chatCol};--quote-talk-font-size:${c.qtSizeFollow ? 'inherit' : c.qtSize + 'px'};--quote-talk-color:${qtCol};--quote-talk-bg:${qtBg};--quote-talk-border:${qtBd};--quote-talk-radius:${qtRad};--quote-talk-padding:${qtPad};--quote-talk-margin:${qtMar};--quote-talk-weight:${c.qtWeight};--quote-talk-style:${c.qtItalic ? 'italic' : 'normal'};--quote-talk-deco:${qtDeco};--em-font-style:${c.emStyle};--em-font-size:${c.emSizeFollow ? 'inherit' : c.emSize + 'px'};--em-text-color:${emCol};--blockquote-font-size:${c.bqSize}px;--blockquote-color:${bqCol}}`;
  }
  function mount() {
    if (dead) return;
    d.getElementById(HOST_ID)?.remove();
    const host = d.createElement('div');
    host.id = HOST_ID;
    const shadow = host.attachShadow({ mode: 'open' });
    shadow.innerHTML = `<style>
:host{all:initial;position:fixed;inset:0;width:0;height:0;z-index:2147482900;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","PingFang SC","HarmonyOS Sans SC","Microsoft YaHei",sans-serif;--ease:cubic-bezier(.2,0,0,1);--spring:cubic-bezier(.22,1,.36,1);--bg:#18181b;--card:#222226;--surf:#2c2c31;--surf2:#36363c;--ink:#f2f2f7;--ink-fg:#14161a;--sub:#9a9aa4;--muted:#6e6e77;--line:rgba(255,255,255,.08)}
:host([light]){--bg:#f4f4f7;--card:#fff;--surf:#efeff4;--surf2:#e3e3eb;--ink:#14161a;--ink-fg:#fff;--sub:#5c5c66;--muted:#8e8e98;--line:rgba(20,22,26,.08)}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
button,input{font:inherit;color:inherit}
button{appearance:none;background:none;border:none;padding:0;cursor:pointer;user-select:none;touch-action:manipulation}
#fab{position:fixed;left:0;top:0;width:40px;height:40px;border-radius:14px;background:var(--card);color:var(--ink);border:1px solid var(--line);box-shadow:0 6px 20px rgba(0,0,0,.26);display:flex;align-items:center;justify-content:center;pointer-events:auto;touch-action:none;transition:transform 220ms var(--spring),opacity 180ms var(--ease)}
:host([light]) #fab{box-shadow:0 6px 20px rgba(20,22,26,.11)}
#fab[hidden]{display:none!important}
#fab:active{transform:scale(.91)}
#fab svg{width:18px;height:18px;pointer-events:none}
#fab.parked-r{transform:translateX(22px);opacity:.78}
#fab.parked-l{transform:translateX(-22px);opacity:.78}
dialog{border:none;padding:0;margin:0;background:transparent;max-width:none;max-height:none;width:100vw;height:100dvh;overflow:hidden;color:var(--ink)}
dialog::backdrop{background:rgba(0,0,0,.46);animation:fadeIn 180ms var(--ease) both}
:host([light]) dialog::backdrop{background:rgba(15,16,20,.26)}
dialog[leaving]::backdrop{animation:fadeOut 180ms var(--ease) both}

.hdr{display:flex;align-items:center;justify-content:space-between;padding:13px 16px 10px;flex-shrink:0}
.title-box{display:flex;align-items:center;gap:8px}
.title{font-size:15.5px;font-weight:700;letter-spacing:-.01em}
.tag{font-size:10px;font-weight:600;padding:2px 7px;border-radius:99px;background:var(--surf);color:var(--sub)}
.hdr-btns{display:flex;align-items:center;gap:6px}
.icon-btn{height:30px;padding:0 10px;border-radius:99px;background:var(--surf);color:var(--sub);font-size:12px;font-weight:600;display:inline-flex;align-items:center;justify-content:center;gap:4px;transition:transform 120ms var(--ease)}
.icon-btn.round{width:30px;padding:0}
.icon-btn:active{transform:scale(.92);background:var(--surf2);color:var(--ink)}
.preview-wrap{padding:0 14px 10px;flex-shrink:0}
.pv-card{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:11px 13px;display:grid;grid-template-columns:auto 1fr;column-gap:10px;align-items:start}
.pv-av{position:relative;width:38px;height:38px;border-radius:50%;background:linear-gradient(135deg,#7b8494,#3d424d);flex-shrink:0;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700;font-size:13px}
.pv-av[data-av="threads"]::after{content:"+";position:absolute;right:-2px;bottom:-2px;width:13px;height:13px;border-radius:50%;background:var(--ink);color:var(--ink-fg);font-size:10.5px;font-weight:800;line-height:13px;text-align:center;border:2px solid var(--card)}
.pv-av[data-av="ins"]{padding:2px;background:linear-gradient(45deg,#f09433,#e6683c,#dc2743,#cc2366,#bc1888)}
.pv-av[data-av="ins"] span{width:100%;height:100%;border-radius:50%;background:#484d58;border:2px solid var(--card);display:flex;align-items:center;justify-content:center}
.pv-av[data-av="square"]{border-radius:10px}
.pv-head{display:flex;align-items:center;justify-content:space-between;padding-bottom:6px;margin-bottom:6px;border-bottom:1px solid var(--line);font-size:12px}
.pv-name{font-weight:600;color:var(--ink)}
.pv-meta{font-size:10.5px;color:var(--muted)}
.pv-body{grid-column:1/-1;word-break:break-word}
.pv-q{display:inline}
.pv-bq{margin:6px 0 0;border-left:3px solid var(--muted);border-radius:0 7px 7px 0;background:var(--surf);padding:6px 10px}
.tabs{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;margin:0 14px 10px;padding:3px;border-radius:13px;background:var(--surf);flex-shrink:0}
.tab{height:30px;border-radius:10px;font-size:12.5px;font-weight:600;color:var(--sub);transition:background-color 150ms var(--ease),color 150ms var(--ease),transform 115ms var(--ease)}
.tab.active{background:var(--card);color:var(--ink);box-shadow:0 1px 4px rgba(0,0,0,.12)}
.tab:active{transform:scale(.965)}
.body{flex:1 1 auto;min-height:0;overflow-y:auto;padding:0 14px 18px;display:flex;flex-direction:column;gap:9px;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}
.body::-webkit-scrollbar{width:3px}
.body::-webkit-scrollbar-thumb{background:var(--surf2);border-radius:99px}
.pane{display:none;flex-direction:column;gap:9px}
.pane.active{display:flex}
.group{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:11px 12px;display:flex;flex-direction:column;gap:9px}
.row{display:flex;align-items:center;justify-content:space-between;gap:8px}
.lbl{font-size:13px;font-weight:600;color:var(--ink);display:flex;align-items:center;gap:6px}
.sub{font-size:11px;font-weight:500;color:var(--muted)}
.seg{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:4px;background:var(--surf);padding:3px;border-radius:11px}
.seg button{height:29px;border-radius:8.5px;font-size:12px;font-weight:600;color:var(--sub);padding:0 6px;white-space:nowrap;transition:transform 115ms var(--ease),background-color 140ms var(--ease)}
.seg button.active{background:var(--ink);color:var(--ink-fg)}
.seg button:active{transform:scale(.96)}
.stepper{display:inline-flex;align-items:center;gap:5px}
.step-btn{width:25px;height:25px;border-radius:8px;background:var(--surf);color:var(--ink);font-size:14px;font-weight:600;display:inline-flex;align-items:center;justify-content:center;transition:transform 110ms var(--ease)}
.step-btn:active{transform:scale(.88);background:var(--surf2)}
.val{min-width:44px;text-align:center;font-size:12px;font-weight:600;font-variant-numeric:tabular-nums;color:var(--sub)}
.chip{height:24px;padding:0 9px;border-radius:99px;font-size:11px;font-weight:600;background:var(--surf);color:var(--sub);transition:transform 115ms var(--ease)}
.chip.active{background:var(--ink);color:var(--ink-fg)}
.chip:active{transform:scale(.94)}
input[type="range"]{appearance:none;-webkit-appearance:none;width:100%;height:22px;background:transparent;margin:0;cursor:pointer}
input[type="range"]::-webkit-slider-runnable-track{height:5px;border-radius:99px;background:var(--surf2)}
input[type="range"]::-webkit-slider-thumb{-webkit-appearance:none;width:18px;height:18px;border-radius:50%;background:var(--ink);border:2px solid var(--card);box-shadow:0 1px 5px rgba(0,0,0,.3);margin-top:-6.5px}
input[type="range"]:disabled{opacity:.36;pointer-events:none}
.swatches{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.sw{width:24px;height:24px;border-radius:50%;border:2px solid var(--line);position:relative;transition:transform 115ms var(--ease)}
.sw.active{outline:2px solid var(--ink);outline-offset:1.5px}
.sw:active{transform:scale(.88)}
.color-pick{position:relative;width:26px;height:26px;border-radius:50%;overflow:hidden;border:1.5px dashed var(--muted);display:inline-flex;align-items:center;justify-content:center;font-size:11px;color:var(--sub)}
.color-pick input{position:absolute;inset:-6px;width:38px;height:38px;opacity:0;cursor:pointer}
@keyframes fadeIn{from{opacity:0}to{opacity:1}}
@keyframes fadeOut{from{opacity:1}to{opacity:0}}

</style>
<style>
:host{z-index:3004;text-shadow:none!important;--gwide:min(880px,calc(var(--sheldWidth,100vw) - 24px))}
@media(max-width:1000px){:host{--gwide:min(880px,calc(100vw - 16px))}}
[hidden]{display:none!important}
#bar{position:fixed;top:7px;left:0;right:0;margin:auto;width:var(--gwide);height:48px;padding:3px 5px;
 border:1px solid var(--float-input-border,var(--line));border-radius:25px;box-shadow:var(--grid-shadow);
 background:var(--float-input-bg,var(--card));color:var(--ink);display:flex;align-items:center;gap:1px;pointer-events:auto}
#bar button,.sq{display:grid;place-items:center;flex:none;border-radius:50%;width:38px;height:38px;color:var(--ink)}
#bar button:active,.sq:active,#tools[aria-expanded="true"]{background:var(--surf)}
#bar svg,.sq svg{height:19px;width:19px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
#bar #pair{display:flex;justify-content:center;gap:8px;min-width:0;flex:1;border-radius:20px}
.face{position:relative;overflow:hidden;width:30px;height:30px;background:var(--surf);color:var(--sub);display:grid;place-items:center;border:1px solid var(--line);border-radius:50%;font-size:12px;flex:none}
.face img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.names{min-width:0;display:flex;flex-direction:column;gap:2px;text-align:center;padding-inline:2px}
.names b,.cut{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.names b{display:block;font:600 13px/18px system-ui,sans-serif;color:var(--ink);padding-inline:1px}
.names small{font:500 10.5px/13px system-ui;color:var(--sub);letter-spacing:.04em;font-variant-numeric:tabular-nums}
#library{position:fixed;inset:0;height:var(--doc-height,100dvh);width:100vw}
.book{height:100%;width:min(390px,94vw);padding:14px 14px 0;color:var(--ink);background:var(--bg);border-radius:0 24px 24px 0;display:flex;flex-direction:column;gap:12px;box-shadow:8px 0 40px rgba(0,0,0,.12)}
.book header,.tools-row,.identity,.history-line{display:flex;align-items:center;gap:8px}
.book header{justify-content:space-between}
.book header strong{font-size:17px;letter-spacing:-.02em;padding-left:5px}
.book .seg{flex:none}
.book .seg button{height:33px;font-size:13px}
.book .seg .active{background:var(--card);color:var(--ink);box-shadow:0 1px 3px var(--line)}
.scroller{min-height:0;flex:1;overflow:auto;overscroll-behavior:contain;overflow-wrap:anywhere;padding-bottom:16px}
.identity{justify-content:center;padding:6px 0 10px;font-size:16px}
.identity .face{width:44px;height:44px;font-size:16px}
.stats{display:grid;grid-template-columns:1fr 1fr;gap:1px;border-radius:13px;overflow:hidden;background:var(--line)}
.stats div{background:var(--card);padding:10px 5px;text-align:center;font-size:11px;color:var(--sub)}
.stats b{display:block;font-size:17px;color:var(--ink);margin-bottom:5px;font-variant-numeric:tabular-nums}
.book .group{margin-bottom:12px}
.tools-row>button{flex:1;background:var(--surf);height:37px;font-size:13px;font-weight:600;border-radius:12px}
.tools-row>button.primary{background:var(--ink);color:var(--ink-fg)}
#find{background:var(--card);border:1px solid var(--line);width:100%;min-width:0;flex:1;padding:9px 12px;font-size:16px;border-radius:13px;outline-color:var(--sub)}
#notice,#calinfo,#hint{font-size:12px;color:var(--sub);line-height:1.5;text-align:center;overflow-wrap:anywhere}
#notice:empty,#hint:empty{display:none}
#days{display:grid;grid-template-columns:repeat(7,1fr);text-align:center;gap:4px 2px;font-size:12px}
#days span{display:grid;place-items:center;height:28px;width:28px;margin:auto;border-radius:50%;font-variant-numeric:tabular-nums}
#days .lit{background:var(--ink);color:var(--ink-fg)}
#days .today{outline:1px solid var(--sub);outline-offset:1px}
#month{font-size:14px}
.history-line{background:var(--card);margin-bottom:8px;border-radius:15px;padding:4px 6px 4px 10px;border:1px solid transparent}
.history-line.current{border-color:var(--sub)}
.history-line .go{text-align:left;min-width:0;flex:1;padding:8px 0;display:grid;gap:6px;font-size:13px}
.history-line .mini{color:var(--sub);font-size:11px}
.history-line .summary{color:var(--sub);font-size:12px;line-height:1.5;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.pin{color:var(--sub);font-size:11px;padding:9px 6px;background:var(--surf);border-radius:10px}
.pin[aria-pressed="true"]{background:var(--ink);color:var(--ink-fg)}
.book button:active{opacity:.65}
#bar{top:6px;z-index:2;isolation:isolate;background:none;border:none;box-shadow:none}
#bar::before{content:"";position:absolute;inset:0;z-index:-1;background:var(--float-input-bg,var(--card));border-radius:24px;
 border:1px solid var(--float-input-border,var(--line));box-shadow:var(--grid-shadow);transition:bottom .19s var(--ease)}
#bar.expanded{display:none}
#bar .names{flex:0 1 auto}
#bar .face{border:1px solid var(--line)}
#library{position:fixed;inset:0 auto auto 0;height:var(--doc-height,100dvh);width:100vw;overflow:hidden;overscroll-behavior:none}
#library[open] .book{animation:edgeIn .22s var(--ease) both}
#library[leaving] .book{animation:edgeOut .16s ease-in both}
@keyframes edgeIn{from{transform:translateX(-100%)}to{transform:none}}
@keyframes edgeOut{from{transform:none}to{transform:translateX(-100%)}}
@keyframes tabIn{from{opacity:.35;transform:translateX(-4px)}to{opacity:1;transform:none}}
.book{
 width:min(338px,82vw);height:100%;max-height:100%;padding:12px 12px 0;gap:10px;border-radius:0 21px 21px 0;
 overflow:hidden;overscroll-behavior:none;box-shadow:9px 0 40px rgba(0,0,0,.14);background:var(--bg)
}
.book>header{flex:none;min-height:38px;padding:0 1px 0 3px}
.book header strong{font-size:17px;font-weight:690;letter-spacing:-.04em;padding:0}
.book header .sq{height:34px;width:34px;background:var(--surf2);color:var(--sub);font-size:13px}
.book>header .tools-row{gap:6px}
.book header #quick-toggle{flex:none;width:34px;height:34px;padding:0;border-radius:50%;background:var(--surf2);color:var(--ink)}
.book header #quick-toggle svg{width:17px;height:17px}
.book>.seg{gap:2px;background:var(--surf2);border-radius:13px;padding:3px}
.book>.seg button{height:36px;font-weight:600;font-size:14px;border-radius:10px}
.book>.seg button.active{box-shadow:0 1px 4px rgba(0,0,0,.08)}
.scroller{overflow-y:auto;overflow-x:hidden;overscroll-behavior-y:contain;min-height:0;touch-action:pan-y pinch-zoom;scrollbar-width:none;padding:0 0 18px}
.scroller:not([hidden]),.pane.active{animation:tabIn .16s var(--ease)}
.scroller::-webkit-scrollbar{display:none}
.book .group{padding:12px;gap:11px;margin-bottom:10px;border-radius:16px}
.identity{padding:6px 0;gap:9px;font-size:14px}
.identity .face{height:37px;width:37px}
.stats b{font-size:16px}
#since{font-size:14px;line-height:20px}
.book .tools-row button{height:38px}
#days{gap:3px 0}
#days span{height:27px;width:27px}
#searchrow{flex:none;gap:5px}
#searchrow input{font-size:16px}
#searchrow input::placeholder{font-size:13px}
#searchrow button{background:var(--card)}
.history-line{margin-bottom:7px}
.history-line.current{border-color:var(--muted)}
#appearance .tabs{display:flex;gap:12px;justify-content:space-around;background:none;padding:0 0 1px;margin:0 0 10px;border-radius:0;border-bottom:1px solid var(--line)}
#appearance .tab{border-radius:0;position:relative;flex:1;background:none;box-shadow:none;height:34px;font-weight:550;font-size:13px;white-space:nowrap}
#appearance .tab.active:after{content:"";position:absolute;bottom:-1px;left:15%;right:15%;height:2px;background:var(--ink);border-radius:4px}
.preview-wrap{padding:0 0 6px}
.pv-card{padding:11px 12px;gap:0 9px}
.pv-body{padding-top:4px}
.pv-q:before,.pv-q:after{content:none}
#appearance .body{padding:0;display:block;overflow:visible}
#appearance .pane{gap:0}
#appearance .seg{padding:3px;gap:2px}
#appearance .seg button{font-size:12px;padding:0 3px;height:33px;font-weight:550}
#appearance .seg .active{background:var(--ink);color:var(--ink-fg);box-shadow:none}
#appearance .seg[data-bind=avatarStyle]{grid-template-columns:1fr 1fr;grid-auto-flow:row}
#appearance .seg[data-bind=qtPreset]{grid-template-columns:1fr 1fr;grid-auto-flow:row}
#appearance .lbl{font-size:13.5px}
#appearance .lbl .sub{display:none}
#appearance .row{flex-wrap:wrap;gap:7px}
#appearance .step-btn{width:30px;height:30px}
#appearance .stepper{gap:4px;margin-left:auto}
#appearance .chip{height:29px}
#appearance .sub{font-size:12px;color:var(--sub);line-height:1.55}
#appearance .swatches{gap:8px;flex-wrap:wrap}
#appearance .sw{width:24px;height:24px}
#appearance .group input[type=range]{height:26px;touch-action:pan-y}
#appearance .row>.seg{margin-left:auto;max-width:100%}
#appearance .row>.swatches{flex-basis:100%}
#appearance .row:has(.stepper)>.lbl{min-width:0}
#appearance .row:has(.stepper) .stepper{flex-wrap:wrap}
#appearance .controls .row{height:34px;font-size:13px;flex-wrap:nowrap}
#appearance .controls .row+ .row{height:41px;border-top:1px solid var(--line);padding-top:7px}
.switch{width:42px;height:25px;background:var(--surf2);padding:3px;border-radius:16px}
.switch:after{display:block;width:19px;height:19px;content:"";border-radius:50%;background:var(--card);transition:transform .17s var(--ease);box-shadow:0 1px 3px rgba(0,0,0,.14)}
.switch[aria-checked=true]{background:var(--ink)}
.switch[aria-checked=true]:after{transform:translateX(17px)}
.switch:disabled{opacity:.45}
#reset-all{margin:2px auto 8px;height:36px;padding:0 16px}
#material-demo{padding:10px;border-radius:12px;background:radial-gradient(ellipse at 15% 0%,#bdcfe3 10%,transparent 60%),linear-gradient(120deg,#6684a5 30%,#425176 31%,#b6b0cd 68%,#ebd2bd 69%)}
#material-demo>div{padding:10px 12px;border-radius:10px;color:var(--ink);background:var(--grid-glass-color);-webkit-backdrop-filter:var(--grid-blur);backdrop-filter:var(--grid-blur);font-size:13px;line-height:1.5}
#glass-controls{display:grid;gap:8px}
#glass-controls input{width:100%;margin:0}
#glass-controls label{font-size:13px}
#glass-controls output{font-size:12px;color:var(--sub);font-variant-numeric:tabular-nums}
@media(max-width:355px){.book{width:86vw;padding-inline:9px}.book .group{padding:10px}#appearance .tabs{gap:4px}#appearance .tab{font-size:12px}#appearance .swatches{gap:5px}#appearance .seg button{font-size:11.5px}#bar #pair{gap:5px;padding-left:0}}
@media(max-height:480px){.book{padding-top:5px;gap:5px}.book>header{min-height:34px}.preview-wrap{display:none}}
#bar #pair {padding:0;gap:9px;min-width:0;flex:1;width:auto;height:42px}
#bar .names {min-width:0;max-width:calc(100% - 78px);line-height:1.25}
#bar .names b,#live {font-size:13px;font-weight:600;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
#clock {font-size:11px;line-height:14px;font-variant-numeric:tabular-nums}
#bar[data-error] #pair {background:rgba(230,78,69,.11)}
#bar[data-error] #live {color:#ffaba4}
:host([light]) #bar[data-error] #live {color:#a92c25}
#bar[data-typing] #pair {background:rgba(85,151,247,.12)}
#bar[data-typing] #live {animation:signal .3s var(--ease)}
@keyframes signal {from{opacity:.2;transform:translateY(3px)}}
#shade {position:fixed;inset:0;z-index:1;background:rgba(10,12,20,.2);pointer-events:auto;touch-action:none}
#bar,#bar button {touch-action:pinch-zoom}
#bar {--drop:0px;--pad:8px}
#bar[data-center=quick]{--drop:120px}
#bar[data-center=more]{--drop:185px}
#bar::before {bottom:calc(-1 * var(--drop));transition:bottom .24s var(--spring)}
#bar #archive,#bar #tools {height:42px;width:42px}
#bar #archive .back,#bar[data-page] #archive .lines{display:none}
#bar[data-page] #archive .back{display:block}
#bar #pair[aria-expanded=true]{background:var(--surf)}
#center{position:absolute;left:0;right:0;top:48px;height:var(--drop);overflow:hidden;visibility:visible;transition:height .24s var(--spring),visibility .24s;display:flex;flex-direction:column;padding-inline:var(--pad)}
#center[aria-hidden=true]{visibility:hidden;pointer-events:none}
#chooser {display:flex;align-items:center;gap:3px;border-top:1px solid var(--line);padding-block:4px}
#bar #chooser button{font-size:12px;font-weight:550;color:var(--sub);padding:0 13px;width:auto;height:32px;border-radius:16px}
#bar #chooser button[aria-pressed=true]{background:var(--ink);color:var(--ink-fg)}
#chooser i{margin-left:auto;display:block;width:24px;height:4px;background:var(--line);border-radius:4px;margin-right:11px}
.tiles {display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;animation:tileIn .21s var(--ease)}
#more {grid-template-columns:repeat(3,minmax(0,1fr))}
#quick:has(#records[hidden]){grid-template-columns:repeat(3,minmax(0,1fr))}
#bar .tiles button {height:62px;width:100%;border-radius:17px;align-content:center;gap:6px;background:var(--surf);font-size:12px;font-weight:500;line-height:1.2;transition:transform .14s}
#bar .tiles button:active{transform:scale(.95);background:var(--surf2)}
#bar .tiles svg{stroke-width:1.65;width:21px;height:21px}
@keyframes tileIn {from{opacity:.25;transform:translateY(-6px) scale(.985)}}
#library .book{width:min(100%,680px);margin:0 auto;border-radius:0;padding-inline:clamp(12px,3.5vw,20px);box-shadow:none}
#library[open] .book{animation:pageIn .2s var(--ease) both}
#library[leaving] .book{animation:pageIn .16s ease-in reverse both}
@keyframes pageIn{from{opacity:0;transform:translateY(-12px)}}
@media(max-height:300px){#bar[data-center=more]{--drop:142px}#bar .tiles button{height:45px;gap:2px}}
@media(max-width:350px){#bar #pair{gap:4px}#bar .face{width:25px;height:25px}#bar .names{max-width:calc(100% - 59px)}#bar .names b,#live{font-size:12px}}
:host([choosing]){z-index:2147482900!important}


:host([quiet]) *, :host([quiet]) *::before,:host([quiet]) *::after,:host([quiet]) dialog::backdrop{transition:none!important;animation:none!important}

</style>
<div id="shade" hidden></div>
<nav id="bar" aria-label="Grid 悬浮顶栏">
<button id="archive" aria-label="API 连接" title="API 连接"><svg viewBox="0 0 24 24"><path class="lines" d="M4 6h16M4 12h11M4 18h16"/><path class="back" d="M13 5l-7 7 7 7M6 12h14"/></svg></button>
<button id="pair" aria-expanded="false" aria-controls="center" title="快捷功能"><span class="face char"></span><span class="names"><b id="pairname"></b><span id="live" role="status" hidden></span><small id="clock"></small></span><span class="face user"></span></button>
<button id="tools" aria-expanded="false" title="控制中心" aria-label="控制中心" aria-controls="center"><svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></svg></button>
<div id="center" aria-hidden="true" inert><div id="chooser"><button data-to="quick">快捷功能</button><button data-to="more">更多工具</button><i></i></div><div class="tiles" id="quick"></div><div class="tiles" id="more" hidden></div></div>
</nav>
<dialog id="library" aria-label="Grid Minimal">
<div class="book">
<header><strong>Grid Minimal</strong><div class="tools-row"><button id="quick-toggle" class="sq" title="切换日夜"></button><button class="sq" id="dismiss" aria-label="关闭"><svg viewBox="0 0 24 24"><path d="m6 6 12 12M6 18 18 6"/></svg></button></div></header>
<div class="seg"><button id="profileTab">档案</button><button id="historyTab">记录</button></div>
<button id="groupMore" class="icon-btn" hidden>读取全部群聊摘要</button><div id="notice" role="status"></div>
<section id="profile" class="scroller">
<div class="group"><div class="identity"><span class="face char"></span><strong class="cut" id="who"></strong><span class="face user"></span></div>
<div class="stats"><div><b id="duration">—</b>相伴天数</div><div><b id="sessions">—</b>对话数</div><div><b id="since">—</b>最早消息</div><div><b id="total">—</b>累计消息</div></div>
<div class="tools-row"><button class="primary" id="newchat">＋ 新建对话</button><button class="manage">管理记录</button></div></div>
<div class="group"><div class="row"><button class="sq" id="prev" aria-label="上个月">‹</button><button id="month" title="回到本月"></button><button class="sq" id="next" aria-label="下个月">›</button></div>
<div id="days"></div><div id="calinfo"></div><div class="tools-row"><button id="scan">同步全部日期</button></div></div>
</section>
<div id="searchrow" class="tools-row" hidden><input id="find" type="search" placeholder="搜索标题或末条消息" aria-label="搜索记录"><button id="refresh" style="flex:0 0 44px">刷新</button><button class="manage" style="flex:0 0 44px">管理</button></div>
<section id="history" class="scroller" hidden><div id="hint"></div><div id="entries"></div></section>
<section id="appearance" class="scroller" hidden>
<div class="preview-wrap"><div class="pv-card"><div class="pv-av" id="pv-av" data-av="threads"><span>林</span></div><div class="pv-head"><span class="pv-name">林川</span><span class="pv-meta">#101 · 实时预览</span></div><div class="pv-body" id="pv-body">沿着海岸走了很久，远处的灯塔终于亮了。<q class="pv-q" id="pv-q">“再走一会儿吧。”</q> <em id="pv-em">潮水快退了。</em><div class="pv-bq" id="pv-bq">夜色安静，窗外晚风轻拂。</div></div></div></div>
<div class="tabs" role="tablist"><button type="button" class="tab active" data-tab="ui">界面</button><button type="button" class="tab" data-tab="text">正文</button><button type="button" class="tab" data-tab="extra">引用</button></div>
<div class="body">
<div class="pane active" data-pane="ui">
<div class="group"><div class="lbl">主题日夜模式 <span class="sub">APPEARANCE</span></div><div class="seg" data-bind="mode"><button type="button" data-val="night">夜间</button><button type="button" data-val="day">日间</button><button type="button" data-val="auto">自动</button></div></div>
<div class="group">
<div class="lbl">聊天背景</div>
<div class="seg" data-bind="wallpaper"><button type="button" data-val="grid">跟随日夜</button><button type="button" data-val="tt">酒馆壁纸</button></div>
<div class="sub" id="wallpaper-note"></div>
</div>
<div class="group">
<div class="lbl">消息卡片</div>
<div class="seg" data-bind="material"><button type="button" data-val="solid">纯色</button><button type="button" data-val="glass">毛玻璃</button></div>
<div id="glass-controls">
<div id="material-demo"><div>薄雾散去，远处的灯塔亮了。</div></div>
<label class="row" for="rng-glassOpacity">底色浓度<output id="val-glassOpacity"></output></label>
<input id="rng-glassOpacity" type="range" min="40" max="96" step="1">
<label class="row" for="rng-glassBlur">模糊强度<output id="val-glassBlur"></output></label>
<input id="rng-glassBlur" type="range" min="0" max="24" step="1">
<div class="sub" id="glass-note"></div>
</div></div>
<div class="group"><div class="lbl">头像处理方式 <span class="sub">INS / THREADS</span></div><div class="seg" data-bind="avatarStyle"><button type="button" data-val="threads">Threads</button><button type="button" data-val="ins">故事环</button><button type="button" data-val="circle">极简纯圆</button><button type="button" data-val="square">圆角方标</button></div><div class="row"><span class="sub">头像尺寸</span><div class="stepper"><button type="button" class="step-btn" data-step="avatarSize:-1">−</button><span class="val" id="val-avatarSize">40px</span><button type="button" class="step-btn" data-step="avatarSize:1">+</button></div></div><input type="range" id="rng-avatarSize" min="34" max="48" step="1"/></div>
<div class="group"><div class="lbl">底部输入框样式 <span class="sub">COMPOSER</span></div><div class="seg" data-bind="inputStyle"><button type="button" data-val="float">悬浮胶囊</button><button type="button" data-val="dock">底部贴合</button></div></div>
<div class="group controls"><div class="row"><span>双头像顶栏</span><button role="switch" class="switch" aria-label="双头像顶栏" data-option="header"></button></div><div class="row"><span>档案与记录</span><button role="switch" class="switch" aria-label="档案与记录" data-option="archive"></button></div><div class="row"><span>发送气泡动画</span><button role="switch" class="switch" aria-label="发送气泡动画" data-option="bubble"></button></div><div class="row"><span>减少动效</span><button role="switch" class="switch" aria-label="减少动效" data-option="reduceMotion"></button></div><div class="row"><span>省电模式</span><button role="switch" class="switch" aria-label="省电模式" data-option="lowPower"></button></div><span class="sub">省电模式会暂停时钟和动效，群聊仅按需读取摘要。</span></div>
<div class="group"><div class="lbl">设置面板入口 <span class="sub">LAUNCHER</span></div><div class="seg" data-bind="entryMode"><button type="button" data-val="float">加贴边按钮</button><button type="button" data-val="menu">顶栏 + 菜单</button></div><span class="sub">轻点或下拉顶栏。左边打开 API，中间打开快捷功能，右边打开更多工具。</span></div>
</div>
<div class="pane" data-pane="text">
<div class="group">
<div class="row"><span class="lbl">正文字体大小</span><div class="stepper"><button type="button" class="step-btn" data-step="chatSize:-0.5">−</button><span class="val" id="val-chatSize">16px</span><button type="button" class="step-btn" data-step="chatSize:0.5">+</button></div></div><input type="range" id="rng-chatSize" min="12" max="22" step="0.5"/>
<div class="row"><span class="lbl">正文行高 (行距)</span><div class="stepper"><button type="button" class="step-btn" data-step="chatLh:-0.02">−</button><span class="val" id="val-chatLh">1.72</span><button type="button" class="step-btn" data-step="chatLh:0.02">+</button></div></div><input type="range" id="rng-chatLh" min="1.4" max="2.2" step="0.02"/>
<div class="row"><span class="sub">正文字重</span><div class="seg" data-bind="chatWeight" style="width:200px"><button type="button" data-val="400">常规</button><button type="button" data-val="450">适中</button><button type="button" data-val="500">加粗</button></div></div>
<div class="row"><span class="sub">正文字色 (当前模式)</span><div class="swatches" id="sw-chatColor"><button type="button" class="chip" data-auto="chatColor">跟随默认</button><button type="button" class="sw" data-col="#f2f2f7" style="background:#f2f2f7"></button><button type="button" class="sw" data-col="#d1d1d6" style="background:#d1d1d6"></button><button type="button" class="sw" data-col="#ebe3d5" style="background:#ebe3d5"></button><button type="button" class="sw" data-col="#16161a" style="background:#16161a"></button><label class="color-pick" title="自定义颜色">+<input type="color" id="pick-chatColor"/></label></div></div>
</div>
<div class="group">
<div class="lbl">“” 对话引号样式 <span class="sub">DIALOGUE</span></div>
<div class="seg" data-bind="qtPreset"><button type="button" data-val="pill">胶囊底色</button><button type="button" data-val="threads">虚线着重</button><button type="button" data-val="pure">纯净高亮</button><button type="button" data-val="outline">细线描边</button></div>
<div class="row"><span class="lbl">对话字号</span><div class="stepper"><button type="button" class="chip" id="btn-qtFollow">跟随正文</button><button type="button" class="step-btn" data-step="qtSize:-0.5">−</button><span class="val" id="val-qtSize">15.5px</span><button type="button" class="step-btn" data-step="qtSize:0.5">+</button></div></div><input type="range" id="rng-qtSize" min="12" max="22" step="0.5"/>
<div class="row"><span class="sub">对话字重与斜体</span><div style="display:flex;gap:5px;align-items:center"><div class="seg" data-bind="qtWeight" style="width:186px"><button type="button" data-val="400">400</button><button type="button" data-val="500">500</button><button type="button" data-val="600">600</button><button type="button" data-val="700">粗</button></div><button type="button" class="chip" id="btn-qtItalic">斜体</button></div></div>
<div class="row"><span class="sub">对话字色</span><div class="swatches" id="sw-qtColor"><button type="button" class="chip" data-auto="qtColor">默认</button><button type="button" class="sw" data-col="#ffffff" style="background:#fff"></button><button type="button" class="sw" data-col="#b8b8c0" style="background:#b8b8c0"></button><button type="button" class="sw" data-col="#e6c89c" style="background:#e6c89c"></button><button type="button" class="sw" data-col="#a8c7fa" style="background:#a8c7fa"></button><button type="button" class="sw" data-col="#14161a" style="background:#14161a"></button><label class="color-pick" title="自定义对话字色">+<input type="color" id="pick-qtColor"/></label></div></div>
<div class="row" id="row-qtBg"><span class="sub">胶囊底色</span><div class="swatches" id="sw-qtBg"><button type="button" class="chip" data-auto="qtBg">默认</button><button type="button" class="sw" data-col="#2c2c30" style="background:#2c2c30"></button><button type="button" class="sw" data-col="#34302c" style="background:#34302c"></button><button type="button" class="sw" data-col="#f1f2f6" style="background:#f1f2f6"></button><button type="button" class="sw" data-col="#ebe6dc" style="background:#ebe6dc"></button><label class="color-pick" title="自定义胶囊底色">+<input type="color" id="pick-qtBg"/></label></div></div>
</div>
</div>
<div class="pane" data-pane="extra">
<div class="group">
<div class="row"><span class="lbl">*斜体 / 心理动作描写*</span><div class="seg" data-bind="emStyle" style="width:146px"><button type="button" data-val="italic">斜体</button><button type="button" data-val="normal">强制正体</button></div></div>
<div class="row"><span class="sub">斜体字号</span><div class="stepper"><button type="button" class="chip" id="btn-emFollow">跟随正文</button><button type="button" class="step-btn" data-step="emSize:-0.5">−</button><span class="val" id="val-emSize">跟随</span><button type="button" class="step-btn" data-step="emSize:0.5">+</button></div></div><input type="range" id="rng-emSize" min="12" max="21" step="0.5"/>
<div class="row"><span class="sub">斜体字色</span><div class="swatches" id="sw-emColor"><button type="button" class="chip" data-auto="emColor">跟随默认</button><button type="button" class="sw" data-col="#a0a0a8" style="background:#a0a0a8"></button><button type="button" class="sw" data-col="#7d7d87" style="background:#7d7d87"></button><button type="button" class="sw" data-col="#c4b5a5" style="background:#c4b5a5"></button><label class="color-pick" title="自定义斜体颜色">+<input type="color" id="pick-emColor"/></label></div></div>
</div>
<div class="group">
<div class="row"><span class="lbl">&gt; 引用块 / 旁白卡片</span><div class="stepper"><button type="button" class="step-btn" data-step="bqSize:-0.5">−</button><span class="val" id="val-bqSize">15px</span><button type="button" class="step-btn" data-step="bqSize:0.5">+</button></div></div><input type="range" id="rng-bqSize" min="12" max="20" step="0.5"/>
<div class="row"><span class="sub">旁白字色</span><div class="swatches" id="sw-bqColor"><button type="button" class="chip" data-auto="bqColor">跟随默认</button><button type="button" class="sw" data-col="#98989f" style="background:#98989f"></button><button type="button" class="sw" data-col="#d1d1d6" style="background:#d1d1d6"></button><button type="button" class="sw" data-col="#5c5c66" style="background:#5c5c66"></button><label class="color-pick" title="自定义旁白颜色">+<input type="color" id="pick-bqColor"/></label></div></div>
</div>
</div>
</div><button type="button" class="icon-btn" id="reset-all">恢复默认外观</button></section></div></dialog>
<button id="fab" type="button" title="Grid 主题与排版设置" aria-label="打开主题设置"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 3.5a8.5 8.5 0 0 0 0 17Z" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="8.5"/></svg></button>
`;
    const $ = (sel) => shadow.querySelector(sel);
    const fab = $('#fab');
    const root = d.documentElement,
      bar = $('#bar'),
      lib = $('#library'),
      toolsBtn = $('#tools');
    const holder = d.getElementById('top-settings-holder');
    let expanded = false,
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

    const put = (id, value) => {
      const n = $('#' + id);
      if (n.textContent !== String(value)) n.textContent = value;
    };
    const strip = (v) => String(v ?? '').replace(/\.jsonl$/i, '');
    const current = () => {
      let ctx;
      try {
        ctx = w.SillyTavern?.getContext?.();
      } catch {}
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
    function avatar(kind, name, src) {
      for (const n of shadow.querySelectorAll('.face.' + kind)) {
        const value = name + '|' + (src || '');
        if (n.dataset.key === value) continue;
        n.dataset.key = value;
        n.textContent = Array.from(name)[0] || '·';
        if (src) {
          const img = d.createElement('img');
          img.alt = '';
          img.onerror = () => img.remove();
          img.src = src;
          n.append(img);
        }
      }
    }
    function refreshBar() {
      if (dead || d.hidden) return;
      const x = current(),
        c = x.c;
      const name = x.key ? x.name + ' · ' + x.user : 'Grid Minimal';
      put('pairname', name);
      put('who', name);
      clockTick();
      let charSrc = '',
        userSrc = '';
      try {
        if (x.key && !x.group && x.subject.avatar && x.subject.avatar !== 'none')
          charSrc =
            c.getThumbnailUrl?.('avatar', x.subject.avatar) || '/characters/' + encodeURIComponent(x.subject.avatar);
        const file = c.userAvatar || w.user_avatar;
        userSrc =
          d.querySelector('#user_avatar_block .selected img')?.src ||
          (file && c.getThumbnailUrl?.('persona', file)) ||
          d.querySelector('#chat .mes[is_user="true"] .avatar img')?.src;
      } catch {}
      avatar('char', x.name, charSrc);
      avatar('user', x.user, userSrc);
      if (lastKey !== x.token) {
        lastKey = x.token;
        if (lib.open && !lib.hasAttribute('leaving') && $('#appearance').hidden) {
          $('#find').value = '';
          loadBook();
        }
      }
    }
    const motion = w.matchMedia('(prefers-reduced-motion: reduce)');
    const quiet = () => cfg.lowPower || cfg.reduceMotion || motion.matches;
    let minuteTimer = 0,
      panelTimer = 0,
      closeTimer = 0,
      sendFrame = 0,
      searchTimer = 0;
    const played = new WeakSet();
    function clockTick() {
      w.clearTimeout(minuteTimer);
      if (dead || d.hidden || !cfg.header || !current().key) return;
      if (cfg.lowPower) {
        put('clock', 'Grid Minimal');
        return;
      }
      put('clock', new Date().toTimeString().slice(0, 5));
      minuteTimer = w.setTimeout(clockTick, 60020 - (Date.now() % 60000));
    }
    // TT samples body and #bg1 for the native window beyond the WebView.
    // Keep its original image, fitting and per-chat locks intact.
    let backdropModule, backdropKey = '';
    function syncBackdrop() {
      const key = resolveMode() + '/' + cfg.wallpaper;
      if (backdropKey === key || !d.getElementById('bg1')) return;
      backdropKey = key;
      backdropModule ??= import('/scripts/window-backdrop.js').catch(() => null);
      backdropModule.then((mod) => {
        if (!dead && key === backdropKey) mod?.applyWindowBackdrop?.();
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
      put('wallpaper-note', cfg.wallpaper === 'grid' ? '自动切换浅灰和深灰底色。' :
        root.classList.contains('tt-oled-background') ? '请先在 TT 关闭 OLED 纯黑背景。' : '使用酒馆背景页选中的图片，保留聊天锁定。');
      put('glass-note', cfg.lowPower ? '省电模式下仅保留透明度。' : cfg.wallpaper === 'grid' ?
        '示例使用渐变底图。选择酒馆壁纸后，聊天里能看到模糊效果。' : '底色越浓，文字越清晰。模糊设为 0 可只保留透明度。');
    }
    function updateOptions() {
      root.dataset.gridHeader = cfg.header ? 'floating' : 'plain';
      root.dataset.gridMotion = quiet() ? 'quiet' : 'normal';
      host.toggleAttribute('quiet', quiet());
      bar.hidden = !cfg.header;
      $('#records').hidden = !cfg.archive;
      if (!cfg.header) center('');

      $('#profileTab').hidden = $('#historyTab').hidden = !cfg.archive;
      $('.book > .seg').hidden = !cfg.archive || pageShown==='appearance';
      const panel = d.getElementById(PANEL_ID);
      panel?.querySelectorAll('button').forEach((b, i) => {
        if (i) b.hidden = !cfg.archive;
      });
      for (const btn of shadow.querySelectorAll('[data-option]')) {
        btn.setAttribute('aria-checked', String(cfg[btn.dataset.option]));
        btn.disabled = btn.dataset.option === 'bubble' && quiet();
        if (btn.disabled) btn.setAttribute('aria-checked', 'false');
      }
      const meta = d.querySelector('meta[name="theme-color"]');
      const tint = resolveMode() === 'day' ? '#f5f5f7' : '#161618';
      if (meta && meta.content !== tint) meta.content = tint;
      syncMaterial();
      syncBackdrop();
      setTools(expanded);
      clockTick();
    }
    function configureOptions() {
      shadow.querySelectorAll('[data-option]').forEach(
        (btn) =>
          (btn.onclick = () => {
            const key = btn.dataset.option;
            cfg[key] = !cfg[key];
            if (key === 'archive' && !cfg.archive) {
              stopRead();
              model = null;
              $('#entries').replaceChildren();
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
    function drawerState() {
      syncRail();
      const visible = !!holder?.querySelector('.drawer-content.openDrawer,.drawer-icon.openIcon');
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
        // TT closes the previous panel before opening the next. Keep a solid surface during its delay.
        if (!switchingPanel) {
          root.removeAttribute('data-grid-panel');
          setTools(false);
        }
      }
    }
    let switchingPanel = false,
      queuedToggle = null,
      previous = null;
    function freePrevious() {
      previous?.removeAttribute('data-grid-previous');
      previous = null;
    }
    function beforeToggle(e) {
      const toggle = e.target.closest?.('.drawer-toggle');
      if (!toggle || !holder?.contains(toggle)) return;
      if (switchingPanel && previous?.parentElement === toggle.parentElement && !e.isTrusted) return;
      // TT awaits the old drawer's exit. Only forward the last tap when the new one is ready.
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
      if (queuedToggle === 'close') panelTimer = w.setTimeout(() => { queuedToggle = null; }, 600);
      root.removeAttribute('data-grid-panel');
      if (!holder.querySelector('.openDrawer.pinnedOpen')) setTools(false);
      holder.querySelectorAll(':scope>.drawer>.drawer-content.openDrawer:not(.pinnedOpen)').forEach((panel) => {
        panel.parentElement.querySelector(':scope>.drawer-toggle>.drawer-icon')?.click();
      });
    }
    const floatingPicker = '.select2-dropdown,.ui-autocomplete,[role="listbox"],[role="menu"],dialog[open]';
    const popupTargets = floatingPicker + ',.select2-container,.popup,.ui-widget,' +
      '[data-popper-placement],#toast-container,#shadow_popup,#world_popup,.text_pole';
    function onEscape(e) {
      if (e.key === 'Escape' && shown) { e.preventDefault(); center(''); return; }
      if (e.key === 'Escape' && expanded && !lib.open && !e.defaultPrevented &&
          !e.target.closest?.('.select2-container,.select2-dropdown,dialog,.popup,[role="listbox"]') &&
          !d.querySelector('.select2-container--open,dialog[open],[aria-expanded="true"][aria-haspopup="listbox"]')) {
        closeNative();
        setTools(false);
      }
    }
    // Only store neutral UI positions. Keep the query and conversation context in memory.
    const navKey = 'grid.sidebar.v1';
    let resumePage = 'profile', pageShown = '', bookKey = '', search = '', pageLimit = 50;
    const offsets = { profile: 0, history: 0, ui: 0, text: 0, extra: 0 };
    try {
      const nav = JSON.parse(w.sessionStorage.getItem(navKey));
      if (['profile', 'history', 'appearance'].includes(nav?.page)) resumePage = nav.page;
      if (['ui', 'text', 'extra'].includes(nav?.tab)) activeTab = nav.tab;
      for (const key of ['ui', 'text', 'extra']) offsets[key] = clamp(nav?.[key], 0, 100000);
    } catch {}
    function rememberPage() {
      if (!lib.open || !pageShown) return;
      const key = pageShown === 'appearance' ? activeTab : pageShown;
      if (key !== 'history' || !loading) offsets[key] = Math.max(0, $('#' + pageShown).scrollTop);
      if (pageShown === 'history') search = $('#find').value;
      try {
        const { ui, text, extra } = offsets;
        w.sessionStorage.setItem(navKey, JSON.stringify({ page: pageShown, tab: activeTab, ui, text, extra }));
      } catch {}
    }
    function restorePage() {
      if (!pageShown || !lib.open) return;
      const key = pageShown === 'appearance' ? activeTab : pageShown;
      $('#' + pageShown).scrollTop = offsets[key];
    }
    function selectPane(tab) {
      activeTab = tab;
      shadow.querySelectorAll('.tab').forEach((t) => t.classList.toggle('active', t.dataset.tab === tab));
      shadow.querySelectorAll('.pane').forEach((p) => p.classList.toggle('active', p.dataset.pane === tab));
    }
    selectPane(activeTab);
    function fadeTab(page) {
      rememberPage();
      resumePage = pageShown = page;
      const appearance = page === 'appearance',
        profile = page === 'profile';
      $('.book > .seg').hidden=appearance;
      $('.book header strong').textContent=appearance?'外观与排版':'档案与记录';
      if(!appearance)archivePage=page;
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
    }
    function openSidebar(page) {
      center('');
      if (dead) return;
      if (!cfg.archive) page = 'appearance';
      if (lib.hasAttribute('leaving')) closeBook();
      if (!lib.open) {
        closeNative();
        setTools(false);
        refreshBar();
        lib.removeAttribute('leaving');
        lib.showModal();
      }
      fadeTab(page);
    }
    function closeSidebar() {
      if (!lib.open || lib.hasAttribute('leaving')) return;
      stopRead();
      if (quiet()) {
        closeBook();
        return;
      }
      lib.setAttribute('leaving', '');
      closeTimer = w.setTimeout(closeBook, 170);
    }
    function activity() {
      if (d.hidden) {
        w.clearTimeout(minuteTimer);
        w.cancelAnimationFrame(sendFrame);
        sendFrame = 0;
        if (lib.open) closeBook();
      } else {
        refreshBar();
        ensureExtMenuItem();
        installPanel();
      }
    }
    function bindEvents() {
      const { c } = current(),
        events = c.eventTypes || c.event_types;
      for (const type of [
        'GENERATION_STARTED','GENERATION_ENDED','GENERATION_STOPPED','GENERATION_ERROR',
        'CHAT_CHANGED',
        'CHARACTER_EDITED',
        'PERSONA_CHANGED',
        'APP_READY',
        'MESSAGE_SENT',
        'USER_MESSAGE_RENDERED',
      ]) {
        const key = events?.[type];
        const callback = ({
          GENERATION_STARTED: generation, GENERATION_ENDED: finishGeneration,
          GENERATION_STOPPED: finishGeneration, GENERATION_ERROR: () => { finishGeneration(); showError(); },
          CHAT_CHANGED: () => { resetStatus(); refreshBar(); },
          USER_MESSAGE_RENDERED: animateSend, MESSAGE_SENT: animateSend,
        })[type] || refreshBar;
        if (key && c.eventSource?.on) {
          c.eventSource.on(key, callback);
          unsub.push(() => c.eventSource.removeListener?.(key, callback));
        }
      }
    }
    const preset = d.getElementById('left-nav-panel');
    const apiPane = d.getElementById('rm_api_block');
    const scroll = preset?.querySelector('.scrollableInner');
    // Keep TT and BaiBai controls in their original DOM and scroll container.
    const sideNodes = [];
    const positions = { entries: 0, generation: 0, advanced: 0 };
    let side = null, section = 'entries', archivePage = 'profile';
    const nativeToggle = panel => panel?.parentElement.querySelector(':scope > .drawer-toggle');
    function launch(panel) {
      if (!panel) return;
      if (switchingPanel) { queuedToggle = nativeToggle(panel); return; }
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
      const veil = addUI(holder,'grid-veil','',false);
      veil.onclick = () => { if (side) nativeToggle(side)?.click(); };
      const top = addUI(apiPane,'grid-switch',
        '<strong>API 连接</strong><button type="button" aria-label="关闭"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M6 18L18 6"/></svg></button>');
      top.lastChild.onclick = () => nativeToggle(apiPane)?.click();
      const tabs=addUI(preset,'grid-categories','<button type="button" data-cat="entries">条目</button><button type="button" data-cat="generation">生成参数</button><button type="button" data-cat="advanced">高级</button>');
      const presetBox = preset.querySelector('#openai_api-presets > div');
      if (presetBox) {
        const actions = addUI(presetBox,'grid-actions','<button type="button" aria-label="更多预设操作" aria-expanded="false">•••</button>');
        actions.firstChild.onclick = () => {
          const on = presetBox.toggleAttribute('data-actions');
          actions.firstChild.setAttribute('aria-expanded',String(on));
        };
        unsub.push(()=>presetBox.removeAttribute('data-actions'));
      }
      function select(next) {
        if (preset.dataset.gridCat) positions[section]=scroll.scrollTop;
        section=next;
        preset.dataset.gridCat=next;
        for(const btn of tabs.children) btn.setAttribute('aria-pressed',String(btn.dataset.cat===next));
        scroll.scrollTop=positions[next];
      }
      select(section);
      tabs.onclick=e=>{if(e.target.dataset.cat) select(e.target.dataset.cat)};
      const main=d.getElementById('main_api');
      const syncType=()=>preset.toggleAttribute('data-grid-completion',main?.value==='openai' && !!preset.querySelector('#completion_prompt_manager'));
      main?.addEventListener('change',syncType);
      syncType();
      const picker=d.getElementById('settings_preset_openai');
      const resetScroll=()=>{positions.entries=0;if(section==='entries')scroll.scrollTop=0};
      picker?.addEventListener('change',resetScroll);
      unsub.push(()=>{
        main?.removeEventListener('change',syncType);
        picker?.removeEventListener('change',resetScroll);
        sideNodes.forEach(n=>n.remove());
        delete preset.dataset.gridCat;
        preset.removeAttribute('data-grid-completion');
        root.removeAttribute('data-grid-side');

      });
    }
    // Keep the original TT drawers and let their own toggles control open/close.
    function syncRail() {
      if (switchingPanel && !holder?.querySelector('.drawer-content.openDrawer')) return;
      side = cfg.header && apiPane?.matches('.openDrawer:not(.pinnedOpen)') ? apiPane : null;
      root.toggleAttribute('data-grid-side', !!side);
      bar.classList.toggle('expanded', !!side);
      if (preset?.matches('.openDrawer')) {
        preset.toggleAttribute('data-grid-completion', d.getElementById('main_api')?.value === 'openai' &&
          !!preset.querySelector('#completion_prompt_manager'));
      }
      const inPage = cfg.header && !!holder?.querySelector('.drawer-content.openDrawer:not(.pinnedOpen)');
      bar.toggleAttribute('data-page', inPage);
      $('#archive').setAttribute('aria-label', inPage ? '返回聊天' : 'API 连接');
      $('#archive').title = inPage ? '返回聊天' : 'API 连接';
      if (side) center('');
    }

    let shown = '', alertTimer = 0, typing = false, failed = false;
    const quick = $('#pair'), sheet = $('#center'), shade = $('#shade');
    function center(page) {
      shown = page; host.toggleAttribute('choosing', !!page);
      bar.dataset.center = page;
      shade.hidden = !page;
      sheet.inert = !page;
      sheet.setAttribute('aria-hidden', String(!page));
      for (const name of ['quick','more']) {
        const on = page === name;
        (name === 'quick' ? quick : toolsBtn).setAttribute('aria-expanded', String(on));
        // The closing deck is inert but keeps its tiles while the capsule contracts.
        if (page) $('#' + name).hidden = !on;
        $('[data-to="' + name + '"]').setAttribute('aria-pressed', String(on));
      }
    }
    function headerState() {
      $('#live').textContent = failed ? '⚠ 发生错误' : typing ? '正在输入中 ···' : '';
      $('#live').hidden = !(failed || typing);
      $('#pairname').hidden = failed || typing;
      bar.toggleAttribute('data-error', failed);
      bar.toggleAttribute('data-typing', typing && !failed);
    }
    function generation(type, opts, dryRun) {
      if (dryRun || type === 'quiet') return;
      failed = false;
      typing = true;
      w.clearTimeout(alertTimer);
      headerState();
    }
    function finishGeneration() {
      typing = false;
      headerState();
    }
    function showError() {
      if (!cfg.header || d.hidden) return;
      failed = true;
      headerState();
      w.clearTimeout(alertTimer);
      alertTimer = w.setTimeout(() => { failed = false; headerState(); }, 3800);
    }
    function resetStatus() {
      w.clearTimeout(alertTimer);
      failed = false;
      finishGeneration();
    }
    function initCenter() {
      const buttons = [
        ['quick','presets','预设','M3 7h5m4 0h9M3 17h9m4 0h5M8 5h4v4H8zM12 15h4v4h-4z','ai-config-button'],
        ['quick','world','世界书','M12 6Q8 3 3 5v14q5-2 9 1 4-3 9-1V5q-5-2-9 1v14','WI-SP-button'],
        ['quick','studio','外观','M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 3v18M9 4v16M6 6v12'],
        ['quick','records','档案记录','M3 4h18v5H3zM5 9v11h14V9M10 13h4'],
        ['more','addons','扩展','M4 4h6a2.5 2.5 0 1 1 5 0h5v6a2.5 2.5 0 1 1 0 5v5H4v-5a2.5 2.5 0 1 0 0-5z','extensions-settings-button'],
        ['more','personas','人设','M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M8.5 10v1m7-1v1M8 14q4 5 8 0','persona-management-button'],
        ['more','characters','角色','M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 20q0-6 8-6t8 6z','rightNavHolder'],
        ['more','format','格式','M4 7V4h16v3M12 4v16M8 20h8','advanced-formatting-button'],
        ['more','wall','背景','M3 4h18v16H3zM3 16l6-6 5 5 3-3 4 4M16 8v.5','backgrounds-button'],
        ['more','prefs','设置','M12 2l9 5v10l-9 5-9-5V7zM15 12a3 3 0 1 0-6 0 3 3 0 1 0 6 0','user-settings-button'],
      ];
      for (const [page,id,label,path,drawer] of buttons) {
        const btn = d.createElement('button');
        btn.id = id;
        btn.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' + path + '"/></svg><span>' + label + '</span>';
        btn.onclick = () => {
          center('');
          if (id === 'studio') return openSheet();
          if (id === 'records') return openSidebar(archivePage);
          launch(d.getElementById(drawer)?.querySelector(':scope > .drawer-content'));
        };
        $('#' + page).append(btn);
      }
      const openApi = () => { center(''); launch(apiPane); };
      $('#archive').onclick = () => {
        if (bar.hasAttribute('data-page')) { center(''); closeNative(); }
        else openApi();
      };
      quick.onclick = () => center(shown === 'quick' ? '' : 'quick');
      toolsBtn.onclick = () => center(shown === 'more' ? '' : 'more');
      shade.onclick = () => center('');
      for (const b of sheet.querySelectorAll('[data-to]')) b.onclick = () => center(b.dataset.to);
      center('');
      // TT auto-closes drawers on document touchstart. Keep the current page while choosing.
      for (const el of [bar,shade]) for (const evt of ['mousedown','touchstart'])
        el.addEventListener(evt, e => e.stopPropagation(), {passive:true});
      let start, suppress = 0;
      bar.addEventListener('touchstart', e => {
        suppress = 0;
        start = null;
        if (e.touches.length !== 1) return;
        const {clientX:x,clientY:y} = e.touches[0], r = bar.getBoundingClientRect();
        if (x < 14 || x > w.innerWidth-14) return;
        start = { x, y, time:e.timeStamp, inside:sheet.contains(e.target), pos:(x-r.left)/r.width };
      }, {passive:true});
      bar.addEventListener('touchmove', e => {
        if (start && (e.touches.length !== 1 || Math.abs(e.touches[0].clientX-start.x)>26)) start=null;
      }, {passive:true});
      bar.addEventListener('touchcancel', () => { start=null; });
      bar.addEventListener('touchend', e => {
        const s=start; start=null;
        if (!s || switchingPanel) return;
        const t=e.changedTouches[0], dy=t.clientY-s.y, dx=Math.abs(t.clientX-s.x);
        if (Math.abs(dy)<46 || Math.abs(dy)<2.4*dx || e.timeStamp-s.time>750) return;
        if (e.cancelable) e.preventDefault();
        suppress=w.performance.now()+280;
        if (s.inside) {
          if (dy<0) center(shown==='quick' ? 'more' : '');
          else center(shown==='more' ? 'quick' : '');
        } else if (dy<0) center('');
        else if (s.pos<.24) openApi();
        else center(s.pos>.76 ? 'more' : 'quick');
      }, {passive:false});
      bar.addEventListener('click',e=>{
        if(e.isTrusted && e.detail && w.performance.now()<suppress){e.preventDefault(); e.stopImmediatePropagation();}
      },true);
      // Observe only the toast container and its creation, never streamed chat content.
      const toast = new w.MutationObserver(changes=>{
        if (changes.some(c=>Array.from(c.addedNodes).some(n=>n.matches?.('.toast-error')))) showError();
      });
      let container;
      function watchToast() {
        const next=d.getElementById('toast-container');
        if (container===next) return;
        container=next; toast.disconnect();
        if (container) {
          toast.observe(container,{childList:true});
          if (container.querySelector('.toast-error')) showError();
        }
      }
      const bodyWatch=new w.MutationObserver(watchToast);
      bodyWatch.observe(d.body,{childList:true});
      watchToast();
      unsub.push(()=>{toast.disconnect();bodyWatch.disconnect();w.clearTimeout(alertTimer);});
    }


    function initTT() {
      initRail();
      initCenter();
      if(resumePage==='history') archivePage='history';
      installPanel();
      configureOptions();
      watchDrawers();
      refreshBar();
      clearance();
      const meta = d.querySelector('meta[name="theme-color"]'),
        old = meta?.content;
      holder?.addEventListener('click', beforeToggle, true);
      d.addEventListener('keydown', onEscape);
      d.addEventListener('visibilitychange', activity);
      motion.addEventListener?.('change', updateOptions);
      unsub.push(() => {
        freePrevious();
        if (meta) meta.content = old;
        w.clearTimeout(minuteTimer);
        w.clearTimeout(panelTimer);
        w.clearTimeout(closeTimer);
        w.clearTimeout(searchTimer);
        w.cancelAnimationFrame(sendFrame);
        holder?.removeEventListener('click', beforeToggle, true);
        d.removeEventListener('keydown', onEscape);
        d.removeEventListener('visibilitychange', activity);
        motion.removeEventListener?.('change', updateOptions);
        ['data-grid-header', 'data-grid-motion', 'data-grid-panel'].forEach((k) => root.removeAttribute(k));
      });
      let attempts = 0,
        timer;
      function connect() {
        if (dead) return;
        if (current().c.eventSource?.on) {
          bindEvents();
          refreshBar();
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
      if (!expanded || e.composedPath().includes(host) || holder?.contains(e.target) ||
          e.target.closest?.(popupTargets)) return;
      if (switchingPanel) closeNative();
      // TT decides whether an outside press closes a drawer. Never hide a live panel.
      if (!holder?.querySelector('.drawer-content.openDrawer')) setTools(false);
    }
    d.addEventListener('pointerdown', outside, true);
    // Select2 mounts under body. TT's html handler exempts results, but misses the search field.
    // Keep native focus, scrolling, clicks and Select2's result handlers intact.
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
    // A native click is delivered after a tap or keyboard activation, never during a pan.
    function personaTap(e) {
      const tile = e.target.closest?.('#user_avatar_block .avatar-container');
      if (!tile || quiet() || e.target.closest('button,input,a,[draggable="true"]:not(img)')) return;
      tile.animate?.([{ transform: 'scale(1)' }, { transform: 'scale(.974)', offset: .36 },
        { transform: 'scale(1)' }], { duration: 185, easing: 'ease-out' });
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
    function closeBook() {
      rememberPage();
      pageShown = '';
      w.clearTimeout(closeTimer);
      w.clearTimeout(searchTimer);
      lib.removeAttribute('leaving');
      stopRead();
      if (lib.open) lib.close();
      model = null;
      days.clear();
      $('#entries').replaceChildren();
      $('#find').value = '';
    }
    function openBook(profile) {
      openSidebar(profile ? 'profile' : 'history');
    }
    function nativeAction(id) {
      const btn = d.getElementById(id);
      if (!btn) {
        put('notice', '请在 TT 的聊天菜单中操作');
        return;
      }
      closeBook();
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
    lib.addEventListener('cancel', (e) => {
      e.preventDefault();
      closeSidebar();
    });
    lib.onclick = (e) => {
      if (e.target === lib) closeSidebar();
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
    const fresh = (version, x) => !dead && lib.open && pending === version && current().token === x.token;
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
      if (!cfg.archive || d.hidden || !lib.open) return;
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
      } catch {}
      let raw = [],
        failed = 0;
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
            } catch {
              failed++;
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
        put('notice', failed ? '部分群聊摘要暂不可用' : '');
      } catch {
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
            '<button class="go"><strong class="cut"></strong><span class="mini"></span><span class="summary"></span></button><button class="pin"></button>';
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
            } catch {
              put('notice', '置顶仅在本次打开期间有效');
            }
            renderList();
          };
          list.append(line);
        }
        if (cursor < rows.length) {
          const btn = d.createElement('button');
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
        refreshBar();
        return;
      }
      if (r.active) {
        closeBook();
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
      closeBook();
      try {
        await run.apply(x.c, x.group ? [x.c.groupId, r.id] : [r.id]);
      } catch {
        if (!dead) {
          openBook(false);
          put('notice', '切换失败，请从「管理」打开记录');
        }
      } finally {
        switching = false;
        refreshBar();
      }
    }
    const dateCache = new Map();
    function archiveKey(x, r) {
      return JSON.stringify([x.key, r.id]);
    }
    function revision(r) {
      return r.ts && r.count != null ? String(r.ts) + '/' + r.count : '';
    }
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
        failed = 0;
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
        } catch {
          failed++;
        }
        await new Promise((done) => w.setTimeout(done, cfg.lowPower ? 64 : 16));
      }
      if (!fresh(version, x)) return;
      detail = '已统计 ' + days.size + ' 个聊天日' + (failed ? '，' + failed + ' 个对话未能读取' : '');
      calendar();
      $('#scan').disabled = !failed;
      $('#scan').textContent = failed ? '重试未读日期' : '日期已同步';
    };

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
      closeBook();
      drawers.disconnect();
      changed.disconnect();
      sizes?.disconnect();
      w.cancelAnimationFrame(frame);
      unsub.forEach((f) => {
        try {
          f();
        } catch {}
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
    function openSheet() {
      openSidebar('appearance');
    }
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
      const effMode = resolveMode(),
        rootEl = d.documentElement;
      rootEl.setAttribute('data-grid-mode', effMode);
      rootEl.setAttribute('data-grid-avatar', cfg.avatarStyle);
      rootEl.setAttribute('data-grid-input', cfg.inputStyle);
      rootEl.dataset.gridWallpaper = cfg.wallpaper;
      rootEl.dataset.gridMaterial = cfg.material;
      let st = d.getElementById(STYLE_ID);
      if (!st) {
        st = d.createElement('style');
        st.id = STYLE_ID;
        d.head.appendChild(st);
      }
      const nextCss = buildVarsCss(cfg, effMode).replace(':root{', ':root[data-grid-mode]{');
      if (st.textContent !== nextCss) st.textContent = nextCss;
      host.toggleAttribute('light', effMode === 'day');
      updateOptions();
      syncEntryMode();
      syncSheetUI();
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
      if (k === 'glassOpacity' || k === 'glassBlur') rng.addEventListener('change', saveCfg);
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
      if (dead) return;
      dead = true;
      cleanupTT();
      d.getElementById(PANEL_ID)?.remove();
      w.removeEventListener('pagehide', onHide);
      try {
        if (lib.open) lib.close();
      } catch (_) {}
      host.remove();
      d.getElementById(STYLE_ID)?.remove();
      d.getElementById(EXT_ITEM_ID)?.remove();
      root.style.removeProperty('--grid-glass-opacity');
      root.style.removeProperty('--grid-blur');
      root.removeAttribute('data-grid-material');
      root.removeAttribute('data-grid-wallpaper');
      backdropModule?.then((mod) => mod?.applyWindowBackdrop?.());
      ['data-grid-mode', 'data-grid-avatar', 'data-grid-input'].forEach((a) => d.documentElement.removeAttribute(a));
      d.removeEventListener('pointerdown', onDocDown, true);
      sysLightMq.removeEventListener?.('change', onSysScheme);
      w.removeEventListener('resize', onResize);
      w.visualViewport?.removeEventListener('resize', onResize);
      if (w.__gridThemeStudio === api) delete w.__gridThemeStudio;
    }
    const api = { open: openSheet, close: closeSidebar, destroy, apply: applyTheme };
    w.__gridThemeStudio = api;
    function onHide(event) {
      if (!event.persisted) destroy();
    }
    window.addEventListener('pagehide', onHide);
  }
  if (d.readyState === 'loading' || !d.body) d.addEventListener('DOMContentLoaded', mount, { once: true });
  else mount();
})();
