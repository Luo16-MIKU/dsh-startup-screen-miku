/* ============================================================================
 * dsh-startup-screen-miku — Host 半侧
 * ----------------------------------------------------------------------------
 * 独立的二次开发插件：继承自 dsh-startup-screen（MIT，沈宏宏），
 * Miku Edition 二次开发与独立插件化由 三九感冒绫（Luo16-MIKU）完成。
 * 包名 / 插件 id / 路由 / 配置文件 / 全局对象均使用独立命名空间，
 * 详见仓库根目录 NOTICE.md。
 *
 * 做三件事：
 *   1) 在 index.html 里注入「启动界面」：首屏兜底黑幕 + 关键 CSS + 配置 + 运行时
 *   2) 提供 /dsh-startup-miku/splash.css · splash.js · config 三个路由
 *   3) 把配置持久化到 ~/.dsh/dsh-startup-miku.json（设置页经 /dsh-startup-miku/config 读写）
 *      新配置不存在时只读回退到改名前的 dsh-startup.json，保存始终写新文件。
 *
 * 说明：配置刻意不走 settings 命名空间，而是自带一份 JSON + 自带设置面板
 * （与 dsh-meme 同款做法），这样不受 dsh-settings 版本变更影响。
 * ========================================================================== */

import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const PACKAGE_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const DSH_HOME = process.env.DSH_HOME || path.join(os.homedir(), '.dsh')
const CONFIG_FILE = path.join(DSH_HOME, 'dsh-startup-miku.json')
/* 改名前的配置路径（上游 / fork 阶段共用）：仅用于首次读取迁移，不再写入。 */
const LEGACY_CONFIG_FILE = path.join(DSH_HOME, 'dsh-startup.json')

const NS = 'dsh-startup-screen-miku'
const ROUTE_BASE = '/dsh-startup-miku'

/** 插件版本：读自己的 package.json，避免源码与版本号两处各写一份。
    读不到就退回占位符（设置页会显示它，不会显示 undefined）。 */
const PLUGIN_VERSION = (() => {
  try {
    const pkg = JSON.parse(fs.readFileSync(path.join(PACKAGE_ROOT, 'package.json'), 'utf8'))
    const v = String(pkg.version || '').trim()
    return v || '0.0.0'
  } catch (err) {
    return '0.0.0'
  }
})()

/** 默认配置：字段与 lib/splash.js 的 DEFAULTS 一一对应。 */
const DEFAULTS = {
  enabled: true,
  mode: 'session',            // always | session | daily
  theme: 'light',             // light | dark
  speed: 1,                   // 0.5–3.0×；语音、时间轴和轨道动画共用这一倍率
  requireInteraction: true,
  allowSkip: true,
  voice: true,                // 仅播放内置 mikuTTS RVC 母带；false = 不播放语音
  voiceVolume: 0.9,
  sound: true,                // 非语音界面音效：按键、确认、转场、终幕和弦（启用时需浏览器允许音频）
  soundVolume: 0.6,           // 音效独立音量（0–1），与 Miku 语音音量分开
  sfx: 'audio',               // audio=内置原版电子采样优先、Web Audio 补充与兜底；synth=纯 Web Audio
  displayLang: 'zh',          // 动画显示语言：zh | en | ja（与配音语言独立）
  voicePlayback: 'single',    // single=整段同语言 | sequence=自定义六句 | random=随机池+固定槽位
  voiceLanguage: 'ja',        // single 模式使用的语言：ja | en | zh
  voicePool: ['ja', 'en', 'zh'], // random 模式的抽取池（可多选）
  voiceSequence: ['ja', 'zh', 'en', 'ja', 'zh', 'en'], // sequence 模式六个固定槽位
  voiceRandomSlots: ['ja', 'zh', 'en', '?', '?', '?'], // random 模式：ja/en/zh=锁定，?=现场随机
  identity: 'JOYCE MOORE',    // ← 设置页里可改的「身份名称」
  identityId: '0087',
  accessLevel: '3',
  brand1: 'DEEPSEEK',
  brand2: 'SYNTHESIZE INTELLIGENCE',
  brand3a: 'HARNESS',
  brand3b: 'OS',
  orgZh: '深度求索',
  orgEn: 'DEEPSEEK',
  orgSub: 'DEEPSEEK HARNESS',
  welcomeBox: 'DEEPSEEK HARNESS',
  footer: 'POWERED BY DEEPSEEK',
  accent: '#39c5bb',            // 初音青
  glitchA: '#ff4fa3',           // 电子玫红
  glitchB: '#00a6c4',           // 天青
  paletteRevision: 2,           // 2 = Miku Edition 默认配色；旧配置的出厂橙色会自动迁入
  vinylOpacity: 1,              // 终幕全息黑胶整体透明度（0–1）
  vinylSize: 1,                 // 终幕唱片组件整体尺寸倍率（0–2）
  vinylLineOpacity: 1,          // 主弧 / 端点圆点 / 刻度等醒目线条透明度（0–1）
  vinylSpin: 1,                 // 黑胶转速倍率（0 = 静止；基准 8.4s/圈）
  vinylGroove: 1,               // 唱纹强度倍率（0–2）
  vinylGloss: 1,                // 全息掠光强度倍率（0–2）
  vinylGlow: 1,                 // 唱片辉光强度倍率（0–3）
  vinylX: 0,                    // 唱片水平偏移，相对唱片宽度的百分比（-100–100）
  vinylY: 0,                    // 唱片垂直偏移，相对唱片高度的百分比（-100–100）
  vinylZ: 0,                    // 唱片景深偏移，像素（-400–400）
  ambient: true,                // 环境漂浮字符（01 / ♪ / ♫ / 39）
  ambientIntensity: 1,          // 环境漂浮字符强度倍率（0–2）
  glitchStrength: 1,            // 色散故障强度倍率（0–2；0 = 关闭）
  scanlineStrength: 1,          // 一次性扫描线强度（0–1）
  backdropStrength: 1,          // 背景档案水印 / 颗粒 / 暗角强度（0–1）
  welcomeSign: true,            // 终幕 HATSUNE MIKU 声音铭牌
  /* 启动幕始终是不透明底板；旧配置的 glass / voiceSource 等字段不再落盘。 */
  glass: false
}

const TEXT_KEYS = [
  'identity', 'identityId', 'accessLevel',
  'brand1', 'brand2', 'brand3a', 'brand3b',
  'orgZh', 'orgEn', 'orgSub', 'welcomeBox', 'footer'
]
const COLOR_KEYS = ['accent', 'glitchA', 'glitchB']
/* 上游 1.3.x 的出厂色。只在旧配置没有 paletteRevision 且颜色仍为原厂值时迁移，
   不覆盖用户明确保存过的其他自定义颜色。 */
const LEGACY_COLOR_DEFAULTS = { accent: '#ff7500', glitchA: '#ff3b30', glitchB: '#2971b8' }
const ENUMS = {
  mode: ['always', 'session', 'daily'],
  theme: ['light', 'dark'],
  displayLang: ['zh', 'en', 'ja'],
  voicePlayback: ['single', 'sequence', 'random'],
  voiceLanguage: ['ja', 'en', 'zh'],
  sfx: ['audio', 'synth']
}
const VOICE_LANGS = ['ja', 'en', 'zh']
const RANDOM_SLOT_TOKENS = ['ja', 'en', 'zh', '?']

/** 配置来自 HTTP JSON，数组字段逐个校验；绝不把任意对象带进运行时或页面。 */
function cleanVoiceLanguages(value, fallback) {
  if (!Array.isArray(value)) return fallback.slice()
  const seen = []
  for (const lang of value) if (VOICE_LANGS.includes(lang) && !seen.includes(lang)) seen.push(lang)
  return seen.length ? seen : fallback.slice()
}
function cleanVoiceSlots(value, withWildcard, fallback) {
  if (!Array.isArray(value) || value.length !== 6) return fallback.slice()
  const allowed = withWildcard ? RANDOM_SLOT_TOKENS : VOICE_LANGS
  return value.every((token) => typeof token === 'string' && allowed.includes(token)) ? value.slice() : fallback.slice()
}
const BOOL_KEYS = ['enabled', 'requireInteraction', 'allowSkip', 'voice', 'sound', 'ambient', 'welcomeSign', 'glass']
/** 数值字段的合法区间（越界即夹取）。 */
const RANGES = {
  speed: [0.5, 3],
  voiceVolume: [0, 1],
  soundVolume: [0, 1],
  vinylOpacity: [0, 1],
  vinylSize: [0, 2],
  vinylLineOpacity: [0, 1],
  vinylSpin: [0, 3],
  vinylGroove: [0, 2],
  vinylGloss: [0, 2],
  vinylGlow: [0, 3],
  vinylX: [-100, 100],
  vinylY: [-100, 100],
  vinylZ: [-400, 400],
  ambientIntensity: [0, 2],
  glitchStrength: [0, 2],
  scanlineStrength: [0, 1],
  backdropStrength: [0, 1]
}

function normalize(input) {
  const out = { ...DEFAULTS }
  const src = input && typeof input === 'object' ? input : {}
  for (const key of Object.keys(DEFAULTS)) {
    if (!(key in src) || src[key] === undefined || src[key] === null) continue
    const value = src[key]
    if (BOOL_KEYS.includes(key)) {
      out[key] = value === true || value === 'true' || value === 1 || value === '1'
    } else if (ENUMS[key]) {
      out[key] = ENUMS[key].includes(value) ? value : DEFAULTS[key]
    } else if (key === 'speed' || RANGES[key]) {
      const [lo, hi] = RANGES[key] || RANGES.speed
      const n = Number(value)
      out[key] = Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : DEFAULTS[key]
    } else if (COLOR_KEYS.includes(key)) {
      const s = String(value).trim()
      out[key] = /^#[0-9a-fA-F]{3,8}$/.test(s) ? s : DEFAULTS[key]
    } else if (TEXT_KEYS.includes(key)) {
      out[key] = String(value).slice(0, 64)
    } else {
      out[key] = value
    }
  }
  if (!(Number(src.paletteRevision) >= 2)) {
    for (const key of COLOR_KEYS) {
      if (String(out[key]).toLowerCase() === LEGACY_COLOR_DEFAULTS[key]) out[key] = DEFAULTS[key]
    }
  }
  out.paletteRevision = 2
  out.glass = false // 不透明优先：禁用半透明底板、背景采样与本体模糊
  out.voicePool = cleanVoiceLanguages(out.voicePool, DEFAULTS.voicePool)
  out.voiceSequence = cleanVoiceSlots(out.voiceSequence, false, DEFAULTS.voiceSequence)
  out.voiceRandomSlots = cleanVoiceSlots(out.voiceRandomSlots, true, DEFAULTS.voiceRandomSlots)
  if (!String(out.identity).trim()) out.identity = DEFAULTS.identity
  if (!String(out.identityId).trim()) {
    out.identityId = String(out.identity).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12)
  }
  if (!String(out.identityId).trim()) out.identityId = 'OPERATOR'
  return out
}

function readConfig() {
  for (const file of [CONFIG_FILE, LEGACY_CONFIG_FILE]) {
    try {
      return normalize(JSON.parse(fs.readFileSync(file, 'utf8')))
    } catch (err) { /* 新文件不存在或损坏时尝试旧路径，最后回退出厂默认值 */ }
  }
  return { ...DEFAULTS }
}

function writeConfig(next) {
  const cfg = normalize(next)
  fs.mkdirSync(path.dirname(CONFIG_FILE), { recursive: true })
  const tmp = CONFIG_FILE + '.tmp'
  fs.writeFileSync(tmp, JSON.stringify(cfg, null, 2), 'utf8')
  fs.renameSync(tmp, CONFIG_FILE)
  return cfg
}

/** 静态文件按 mtime 缓存，改完插件刷新页面即生效。 */
function makeReader(rel) {
  let cache = null
  return function read() {
    const file = path.join(PACKAGE_ROOT, rel)
    try {
      const st = fs.statSync(file)
      if (!cache || cache.mtimeMs !== st.mtimeMs) {
        cache = { mtimeMs: st.mtimeMs, text: fs.readFileSync(file, 'utf8') }
      }
      return cache.text
    } catch (err) {
      return ''
    }
  }
}

const readSplashCss = makeReader('lib/splash.css')
const readSplashJs = makeReader('lib/splash.js')

/** 内联脚本里绝对不能出现 `</script>`。 */
function safeJson(value) {
  return JSON.stringify(value).replace(/</g, '\\u003c').replace(/\u2028|\u2029/g, '')
}

/** 首屏兜底：在应用挂载前先把窗口盖住，避免闪出界面本体。 */
const CRITICAL_CSS = [
  'html.dsm-lock,html.dsm-lock body{overflow:hidden!important}',
  /* DSH 0.2.1 起 index.html 会先写一条 :root{color-scheme:light}body{background-color:#fff;--dsh-boot-bg:#fff}，
     我们的覆盖层插入前/玻璃透明时都会露出这层白 → 启动期一律压成黑色（与黑幕开场一致）。 */
  'html.dsm-lock body{background-color:#000!important}',
  ':root{--dsh-boot-bg:#000}',
  '#dsh-startup-miku-root.dsm-boot{position:fixed;inset:0;z-index:2147483000;background:#000}'
].join('')

const BOOTSTRAP_JS = `(function(){try{
var c=window.__DSH_STARTUP_MIKU__||{};
var root=document.getElementById('dsh-startup-miku-root');
function release(reason){
try{var r=document.getElementById('dsh-startup-miku-root');if(r&&r.parentNode)r.parentNode.removeChild(r);document.documentElement.classList.remove('dsm-lock');document.documentElement.style.overflow='';if(document.body)document.body.style.overflow='';window.__DSH_STARTUP_MIKU_RUNNING__=false;window.__DSH_STARTUP_MIKU_FAILED__=true;window.__DSH_STARTUP_MIKU_FAIL_REASON__=reason||'bootstrap';}catch(e){}
}
window.__DSH_STARTUP_MIKU_RELEASE__=release;
var off=!c.enabled;
if(!off&&c.mode==='session'&&sessionStorage.getItem('dsh-startup-screen-miku:shown')==='1')off=true;
if(!off&&c.mode==='daily'&&localStorage.getItem('dsh-startup-screen-miku:day')===new Date().toISOString().slice(0,10))off=true;
if(off){window.__DSH_STARTUP_MIKU_SKIP__=true;if(root&&root.parentNode)root.parentNode.removeChild(root);}
else{document.documentElement.classList.add('dsm-lock');/* 首屏保险：运行时没有真正开始就无条件揭幕，绝不让覆盖层/滚动锁滞留成白屏。 */setTimeout(function(){try{if(window.__DSH_STARTUP_MIKU_RUNNING__===true||window.__DSH_STARTUP_MIKU_FINISHED__===true)return;release('bootstrap-timeout');}catch(e){}},9000);}
}catch(e){try{document.documentElement.classList.remove('dsm-lock');var bad=document.getElementById('dsh-startup-miku-root');if(bad&&bad.parentNode)bad.parentNode.removeChild(bad);window.__DSH_STARTUP_MIKU_FAILED__=true;}catch(_){}} })()`

const name = NS
const inject = ['webServer', 'connection']

/**
 * 取得 HTTP 载体服务。
 *
 * web profile 与桌面端（DeepSeek Harness Desktop）都会挂 `@deepseek-ai/dsh-web-app`，
 * 其中 `webserver` 这一行提供 `webServer`；但 Electron 也可能改成 `file://` + IPC
 * 直接下发前端（`dsh-host-webserver` 的文档注释就写着 "Electron uses file:// plus
 * IPC instead"）。那种情况下没有 webServer，本插件不该把一颗 fiber 炸掉 ——
 * 交给客户端半侧自举（`lib/client.js` 的 selfBoot）。
 */
function resolveWebServer(ctx) {
  try {
    const viaGet = typeof ctx.get === 'function' ? ctx.get('webServer') : undefined
    if (viaGet) return viaGet
  } catch (err) { /* 取不到就当没有 */ }
  return ctx.webServer
}

function hasRoutes(server) {
  return !!server && typeof server.register === 'function' && typeof server.tapIndex === 'function'
}

function apply(ctx) {
  const disposers = []
  const webServer = resolveWebServer(ctx)

  /** 没有可注册路由的 HTTP 载体：桌面端若走 IPC 下发前端就是这种形态。
      什么都不注册（plugin 仍然 APPLIED，不报错），页面由客户端半侧自举。 */
  if (!hasRoutes(webServer)) {
    try {
      ctx.logger?.warn?.(
        '[' + NS + '] 当前 profile 没有可用的 webServer（桌面端可能用 file:// + IPC 下发前端）；' +
        'Host 半侧跳过路由与首屏注入，改由浏览器半侧自举启动界面。'
      )
    } catch (err) { /* 日志失败不影响加载 */ }
    return
  }

  /** 浏览器信任栅栏：自定义路由必须过一遍，否则可被任意网页读写。 */
  function rejected(req, res) {
    try {
      const conn = (typeof ctx.get === 'function' ? ctx.get('connection') : undefined) || ctx.connection
      if (!conn || typeof conn.requestRejection !== 'function') return false
      const code = conn.requestRejection(req)
      if (code === undefined || code === null || code === false) return false
      res.statusCode = typeof code === 'number' ? code : 403
      res.end()
      return true
    } catch (err) {
      return false
    }
  }

  function registerRoute(route) {
    const inner = route && route.handler
    const wrapped = Object.assign({}, route, {
      handler: async (req, res) => {
        if (rejected(req, res)) return
        return inner(req, res)
      }
    })
    return webServer.register(wrapped)
  }

  function sendJson(res, code, payload) {
    const body = Buffer.from(JSON.stringify(payload), 'utf8')
    res.writeHead(code, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'Content-Length': String(body.length)
    })
    res.end(body)
  }

  function readBody(req, limit = 64 * 1024) {
    return new Promise((resolve) => {
      let size = 0
      const chunks = []
      req.on('data', (c) => {
        size += c.length
        if (size > limit) {
          req.destroy()
          resolve('')
          return
        }
        chunks.push(c)
      })
      req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')))
      req.on('error', () => resolve(''))
    })
  }

  function sendText(res, type, text) {
    const body = Buffer.from(text, 'utf8')
    res.writeHead(200, {
      'Content-Type': type,
      'Cache-Control': 'no-store',
      'Content-Length': String(body.length)
    })
    res.end(body)
  }

  disposers.push(registerRoute({
    kind: 'exact',
    path: ROUTE_BASE + '/splash.css',
    handler: (req, res) => sendText(res, 'text/css; charset=utf-8', readSplashCss())
  }))

  disposers.push(registerRoute({
    kind: 'exact',
    path: ROUTE_BASE + '/splash.js',
    handler: (req, res) => sendText(res, 'application/javascript; charset=utf-8', readSplashJs())
  }))

  /* 音频素材白名单：18 条 mikuTTS 生成的三语 RVC 母带负责全部语音；
     两枚原版非语音电子提示采样负责按键/读取氛围。其余转场与终幕和弦由浏览器
     Web Audio 合成，不加载任何在线或系统 TTS 音频。 */
  disposers.push(registerRoute({
    kind: 'prefix',
    path: ROUTE_BASE + '/asset',
    handler: (req, res) => {
      const name = path.basename(decodeURIComponent((req.url || '').split('?')[0]))
      if (!/^(?:miku-(?:ja|en|zh)-0[1-6]|sfx-tick|sfx-ticks-run)\.mp3$/.test(name)) {
        res.writeHead(404); res.end(); return
      }
      const file = path.join(PACKAGE_ROOT, 'lib', 'assets', name)
      let bytes
      try { bytes = fs.readFileSync(file) } catch (err) {
        res.writeHead(404); res.end(); return
      }
      res.writeHead(200, {
        'Content-Type': 'audio/mpeg',
        'Cache-Control': 'public, max-age=86400',
        'Content-Length': String(bytes.length)
      })
      res.end(bytes)
    }
  }))

  disposers.push(registerRoute({
    kind: 'exact',
    path: ROUTE_BASE + '/config',
    handler: async (req, res) => {
      const method = (req.method || 'GET').toUpperCase()
      if (method === 'GET') {
        sendJson(res, 200, { ok: true, version: PLUGIN_VERSION, config: readConfig(), defaults: DEFAULTS, file: CONFIG_FILE })
        return
      }
      if (method !== 'POST') {
        sendJson(res, 405, { ok: false, error: 'method not allowed' })
        return
      }
      const text = await readBody(req)
      let payload = {}
      try {
        payload = text ? JSON.parse(text) : {}
      } catch (err) {
        sendJson(res, 400, { ok: false, error: 'invalid json' })
        return
      }
      try {
        if (payload && payload.action === 'reset') {
          const cfgNow = writeConfig(DEFAULTS)
          sendJson(res, 200, { ok: true, version: PLUGIN_VERSION, config: cfgNow, defaults: DEFAULTS })
          return
        }
        const current = readConfig()
        const patch = payload && typeof payload.patch === 'object' && payload.patch ? payload.patch : payload
        const cfgNow = writeConfig({ ...current, ...patch })
        sendJson(res, 200, { ok: true, version: PLUGIN_VERSION, config: cfgNow, defaults: DEFAULTS })
      } catch (err) {
        sendJson(res, 500, { ok: false, error: String((err && err.message) || err) })
      }
    }
  }))

  disposers.push(webServer.tapIndex((html) => {
    if (!html || html.includes(ROUTE_BASE + '/splash.js')) return html
    const cfg = readConfig()
    const head =
      /* onerror 立即 fail-open；即使内联处理器被 CSP 拦下，BOOTSTRAP_JS 的看门狗仍会释放。 */
      '<link rel="stylesheet" href="' + ROUTE_BASE + '/splash.css" data-dsh-startup-miku-style="1" onerror="window.__DSH_STARTUP_MIKU_RELEASE__&&window.__DSH_STARTUP_MIKU_RELEASE__(\'style-load-error\')">' +
      '<style id="dsh-startup-miku-critical">' + CRITICAL_CSS + '</style>'
    const body =
      '<div id="dsh-startup-miku-root" class="dsm-root dsm-boot"></div>' +
      '<script>window.__DSH_STARTUP_MIKU_BOOT__="index";window.__DSH_STARTUP_MIKU_VERSION__=' + safeJson(PLUGIN_VERSION) + ';window.__DSH_STARTUP_MIKU__=' + safeJson(cfg) + ';' + BOOTSTRAP_JS + '</script>' +
      '<script defer src="' + ROUTE_BASE + '/splash.js" data-dsh-startup-miku-runtime="host" onerror="window.__DSH_STARTUP_MIKU_RELEASE__&&window.__DSH_STARTUP_MIKU_RELEASE__(\'runtime-load-error\')"></script>'

    let out = html
    if (out.includes('</head>')) out = out.replace('</head>', head + '</head>')
    else out = head + out
    if (out.includes('<body>')) out = out.replace('<body>', '<body>' + body)
    else if (out.includes('</body>')) out = out.replace('</body>', body + '</body>')
    else out = out + body
    return out
  }))

  ctx.effect(() => () => {
    for (const dispose of disposers) {
      try { dispose() } catch (err) { /* noop */ }
    }
  })
}

/* 导出形状对齐 DSH 内部插件（如 dsh-host-open-in-app）：
   只给具名 name / inject / apply。
   两点刻意不做：
   1) 不导出 default —— cordis-plugin-loader 的 unwrapExports 是
      `exports.default ?? exports`，一旦有 default 就只认 default，
      两边都写反而多一个"改一处忘一处"的坑；
   2) 不导出 Config —— Cordis 约定 Config 是 schemastery schema，
      我这份只是普通默认值对象，当 schema 用会炸。本插件也不吃 profile 配置。 */
export { apply, inject, name }
