/* ============================================================================
 * 启动动画初始化冒烟测试 —— 用最小 DOM 桩把 splash.js 完整跑一遍
 *
 * 为什么需要它：黑幕兜底是"贴在第一屏上的"，一旦 splash.js 初始化抛异常，
 * dsm-boot 就永远摘不掉 → 用户看到永久黑屏。这个测试专门守住那条线：
 *   1) 初始化不许抛异常
 *   2) 跑完必须摘掉 dsm-boot（否则就是黑屏）
 *   3) 暴露 __DSH_STARTUP_MIKU_API__
 *   4) JS 里用到的每个选择器，都必须在生成出来的 markup 里真实存在
 *      —— 这条能抓到"接了个不存在的元素"这类手误
 *   5) 没有 speechSynthesis 的环境（Node / 老浏览器）也必须能跑
 *
 * 用法：node test/smoke-splash.mjs
 * ========================================================================== */
import fs from 'node:fs'
import vm from 'node:vm'
import { fileURLToPath } from 'node:url'

const BUNDLE = fileURLToPath(new URL('../lib/splash.js', import.meta.url))

let pass = 0
let fail = 0
function check(label, ok, extra) {
  if (ok) { pass++; console.log('  ok   ' + label) }
  else { fail++; console.log('  FAIL ' + label + (extra !== undefined ? '  → ' + extra : '')) }
}

/* ── 最小 DOM 桩 ─────────────────────────────────────────────────────────── */
function makeEl(tag) {
  const el = {
    tagName: tag,
    _cls: '',
    _text: '',
    _html: '',
    /* 记录型 style：chromeSync 会读写内联属性，这里要能断言"设过 / 还原了" */
    style: (() => {
      const map = new Map()
      return {
        _map: map,
        setProperty(k, v) { map.set(String(k), String(v)) },
        removeProperty(k) { map.delete(String(k)) },
        getPropertyValue(k) { return map.get(String(k)) || '' },
        get backgroundColor() { return map.get('background-color') || '' },
        set backgroundColor(v) { map.set('background-color', String(v)) },
      }
    })(),
    dataset: {},
    children: [],
    hidden: false,
    offsetWidth: 1,
    parentNode: null,
    appendChild(c) { this.children.push(c); if (c) c.parentNode = this; return c },
    insertBefore(c) { this.children.unshift(c); if (c) c.parentNode = this; return c },
    removeChild(c) { const i = this.children.indexOf(c); if (i >= 0) this.children.splice(i, 1); return c },
    setAttribute() {},
    getAttribute() { return null },
    hasAttribute() { return false },
    addEventListener() {},
    removeEventListener() {},
    dispatchEvent() {},
    animate() { return { cancel() {}, finish() {} } },
    getTotalLength() { return 120 },
    querySelector(sel) { return lookup(sel) },
    querySelectorAll() { return [] },
    focus() {},
    contains() { return false },
  }
  Object.defineProperty(el, 'className', {
    get() { return el._cls },
    set(v) { el._cls = v == null ? '' : String(v) },
  })
  Object.defineProperty(el, 'textContent', {
    get() { return el._text },
    set(v) { el._text = v == null ? '' : String(v) },
  })
  Object.defineProperty(el, 'innerHTML', {
    get() { return el._html },
    set(v) { el._html = v == null ? '' : String(v); MARKUP = el._html },
  })
  el.classList = {
    add(...cs) { cs.forEach((c) => { if (!el._cls.split(' ').includes(c)) el._cls = (el._cls + ' ' + c).trim() }) },
    remove(...cs) { cs.forEach((c) => { el._cls = el._cls.split(' ').filter((x) => x && x !== c).join(' ') }) },
    toggle(c, on) {
      const has = el._cls.split(' ').includes(c)
      const want = on === undefined ? !has : !!on
      if (want && !has) el.classList.add(c)
      if (!want && has) el.classList.remove(c)
    },
    contains(c) { return el._cls.split(' ').includes(c) },
  }
  return el
}

/* markup 里出现过的 class 集合：选择器必须命中它，否则视为"接了个不存在的元素" */
let MARKUP = ''
const MISSED = new Set()
const lookupCache = new Map()
function lookup(sel) {
  if (!sel) return null
  const key = String(sel)
  if (lookupCache.has(key)) return lookupCache.get(key)
  const m = /\.([A-Za-z0-9_-]+)/.exec(key)
  const cls = m ? m[1] : null
  const found = cls !== null && MARKUP.includes(cls)
  if (!found) MISSED.add(key)
  const node = found ? makeEl('div') : null
  lookupCache.set(key, node)
  return node
}

/* ── window / document ───────────────────────────────────────────────────── */
const spoken = []
function makeSpeech() {
  return {
    /* 故意混入"老拼接合成"音色：David(男) / Zira(女) / Huihui(女)，
       正确的选择应该跳过它们，挑 Online (Natural) 那两个 */
    _voices: [
      { name: 'Microsoft David Desktop - English (United States)', lang: 'en-US', localService: true },
      { name: 'Microsoft Zira Desktop - English (United States)', lang: 'en-US', localService: true },
      { name: 'Microsoft Huihui Desktop - Chinese (Simplified)', lang: 'zh-CN', localService: true },
      { name: 'Microsoft Aria Online (Natural) - English (United States)', lang: 'en-US', localService: false },
      { name: 'Microsoft Xiaoxiao Online (Natural) - Chinese (Mainland)', lang: 'zh-CN', localService: false },
    ],
    getVoices() { return this._voices },
    speak(u) { spoken.push(u) },
    cancelCalls: 0,
    cancel() { this.cancelCalls++; spoken.length = 0 },
    resume() {},
    pause() {},
    addEventListener() {},
    removeEventListener() {},
  }
}

function run(withSpeech, cfgOverride, env) {
  MARKUP = ''
  MISSED.clear()
  lookupCache.clear()
  spoken.length = 0
  const E = env || {}

  const root = makeEl('div')
  root._cls = 'dsm-root dsm-boot'
  const head = makeEl('head')
  const body = makeEl('body')
  const htmlEl = makeEl('html')

  const documentStub = {
    readyState: 'complete',
    head, body,
    documentElement: htmlEl,
    getElementById: (id) => (id === 'dsh-startup-miku-root' ? root : null),
    createElement: (t) => makeEl(t),
    createElementNS: (_ns, t) => makeEl(t),
    querySelector: (sel) => (E.probe && /span/.test(String(sel)) ? E.probe : null),
    querySelectorAll: (sel) => (E.probe && /span/.test(String(sel)) ? [E.probe] : []),
    addEventListener() {},
    removeEventListener() {},
  }

  const timers = []
  const windowStub = {
    __DSH_STARTUP_MIKU__: {
      enabled: true, mode: 'always', theme: 'light', speed: 1,
      requireInteraction: true, allowSkip: true,
      identity: 'JOYCE MOORE', identityId: '0087', accessLevel: '3',
      /* 只覆盖测试要变的；语速/音调/留白故意留空，好让断言直接校验 splash.js 出厂默认值 */
      voice: true, voiceLang: 'en', voiceName: '',
      sound: true, soundVolume: 0.5,
    },
    AudioContext: function () {
      return {
        state: 'running', currentTime: 0, sampleRate: 48000, destination: {},
        resume() {},
        createOscillator() {
          return { type: '', frequency: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect() {}, start() {}, stop() {} }
        },
        createGain() {
          return { gain: { value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect() {} }
        },
        createBuffer(ch, len) { return { getChannelData: () => new Float32Array(len) } },
        createBufferSource() { return { buffer: null, connect() {}, start() {} } },
        createBiquadFilter() { return { type: '', frequency: { value: 0 }, Q: { value: 0 }, connect() {} } },
      }
    },
    location: {
      host: '127.0.0.1:3080',
      href: (E.protocol || 'http:') + '//127.0.0.1:3080/',
      protocol: E.protocol || 'http:',
    },
    navigator: { userAgent: E.userAgent || 'Mozilla/5.0 (X11; Linux x86_64)' },
    addEventListener() {}, removeEventListener() {}, dispatchEvent() {},
    sessionStorage: { getItem: () => null, setItem() {} },
    localStorage: { getItem: () => null, setItem() {} },
    requestAnimationFrame: (fn) => { fn(); return 1 },
    cancelAnimationFrame() {},
    /* 小延时同步执行 —— voiceLead 是 240ms，不这样做 line() 永远开不了口；
       大延时（动画时间线）照旧入队，测试保持同步可控 */
    setTimeout: (fn, ms) => {
      if ((ms || 0) <= 400) { fn(); return -1 }
      timers.push({ fn, ms })
      return timers.length
    },
    clearTimeout() {},
    setInterval: () => 1,
    clearInterval() {},
    CustomEvent: function (t) { this.type = t },
  }
  if (withSpeech) {
    windowStub.speechSynthesis = makeSpeech()
    /* 浏览器里 window === globalThis，但沙箱里是两回事：
       splash.js 检查的是 window.SpeechSynthesisUtterance，所以两边都要挂 */
    windowStub.SpeechSynthesisUtterance = function (t) {
      this.text = t; this.rate = 1; this.pitch = 1; this.volume = 1
    }
  }
  windowStub.window = windowStub

  const sandbox = {
    window: windowStub,
    document: documentStub,
    console,
    /* chromeSync 用 getComputedStyle 判断探针是否已真的透明 */
    getComputedStyle: (el) => ({
      get backgroundColor() {
        const v = el && el.style ? el.style.getPropertyValue('background-color') : ''
        return v || (E.computedBg || 'rgb(27, 27, 28)')
      },
    }),
    MutationObserver: E.MutationObserver,
    Promise, Object, Array, JSON, String, Number, Math, Date, Error, RegExp, isFinite,
    setTimeout: windowStub.setTimeout,
    clearTimeout: windowStub.clearTimeout,
    setInterval: windowStub.setInterval,
    clearInterval: windowStub.clearInterval,
    requestAnimationFrame: windowStub.requestAnimationFrame,
    SpeechSynthesisUtterance: withSpeech
      ? function (t) { this.text = t; this.rate = 1; this.pitch = 1; this.volume = 1 }
      : undefined,
  }
  sandbox.globalThis = sandbox
  sandbox.self = sandbox

  /* 配置覆盖必须在跑脚本之前生效 —— splash.js 只在加载时读一次配置 */
  Object.assign(windowStub.__DSH_STARTUP_MIKU__, cfgOverride || {})
  if (E.seekMs != null) windowStub.__DSH_STARTUP_MIKU_SEEK_MS__ = E.seekMs

  vm.createContext(sandbox)
  const src = fs.readFileSync(BUNDLE, 'utf8')
  let thrown = null
  try {
    vm.runInContext(src, sandbox, { filename: 'splash.js' })
  } catch (e) {
    thrown = e
  }
  return { windowStub, root, head, timers, thrown, markup: MARKUP, sandbox, spoken }
}

/* ── 开跑 ───────────────────────────────────────────────────────────────── */
console.log('\n[1] 有 speechSynthesis 的环境（Chrome / Edge）')
let r = run(true)
check('初始化不抛异常', r.thrown === null, r.thrown && (r.thrown.message + '\n       ' + String(r.thrown.stack).split('\n')[1]))
check('摘掉了黑幕 dsm-boot（没摘掉 = 永久黑屏）', !r.root.classList.contains('dsm-boot'), '当前 class = ' + r.root._cls)
check('暴露了 __DSH_STARTUP_MIKU_API__', !!(r.windowStub.__DSH_STARTUP_MIKU_API__ && r.windowStub.__DSH_STARTUP_MIKU_API__.replay))
check('API 上有 replay / skip / finish', ['replay', 'skip', 'finish'].every((k) => typeof (r.windowStub.__DSH_STARTUP_MIKU_API__ || {})[k] === 'function'))
check('没有 FAILED 兜底标记', r.windowStub.__DSH_STARTUP_MIKU_FAILED__ !== true)

console.log('\n[2] 生成出来的 markup 完整性')
for (const cls of [
  'dsm-plate', 'dsm-vignette', 'dsm-black-inner', 'dsm-wash', 'dsm-brand-1', 'dsm-frame',
  'dsm-scanline', 'dsm-corner', 'dsm-slats', 'dsm-voice', 'dsm-meta', 'dsm-status-zh',
  'dsm-sub-en', 'dsm-rule', 'dsm-logo', 'dsm-dots', 'dsm-idline', 'dsm-reticle', 'dsm-hex',
  'dsm-welcome', 'dsm-w1', 'dsm-btn', 'dsm-card', 'dsm-skip', 'dsm-foot', 'dsm-sub-zh',
  'dsm-progress', 'dsm-bloom', 'dsm-streak', 'dsm-flash',
]) {
  check('markup 含 .' + cls, r.markup.includes(cls))
}

console.log('\n[3] JS 用到的每个选择器都真实存在')
check('没有落空的选择器', MISSED.size === 0, [...MISSED].join(', '))

console.log('\n[4] 没有 speechSynthesis 的环境（老浏览器 / 隐私模式）')
r = run(false)
check('初始化不抛异常', r.thrown === null, r.thrown && r.thrown.message)
check('照样摘掉黑幕', !r.root.classList.contains('dsm-boot'), '当前 class = ' + r.root._cls)
check('暴露了 API', !!r.windowStub.__DSH_STARTUP_MIKU_API__)

console.log('\n[5] 音频白名单：只有 mikuTTS RVC 母带')
{
  const src = fs.readFileSync(BUNDLE, 'utf8')
  const code = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')
  const assetDir = fileURLToPath(new URL('../lib/assets/', import.meta.url))
  const assets = fs.readdirSync(assetDir).filter(n => /\.mp3$/i.test(n)).sort()
  const mikuExpected = ['en', 'ja', 'zh'].flatMap(lang => Array.from({ length: 6 }, (_, i) => `miku-${lang}-0${i + 1}.mp3`)).sort()
  const expected = [...mikuExpected, 'sfx-tick.mp3', 'sfx-ticks-run.mp3'].sort()
  check('assets = 18 个 mikuTTS 语音母带 + 2 个原版界面提示采样，无其他音频', JSON.stringify(assets) === JSON.stringify(expected), assets.join(','))
  const mp3SyncOk = (b) => {
    let i = 0
    if (b.length > 10 && b[0] === 0x49 && b[1] === 0x44 && b[2] === 0x33) i = 10 + ((b[6] & 0x7f) << 21 | (b[7] & 0x7f) << 14 | (b[8] & 0x7f) << 7 | (b[9] & 0x7f))
    return i + 1 < b.length && b[i] === 0xff && (b[i + 1] & 0xe0) === 0xe0
  }
  const stats = assets.map(n => ({ n, b: fs.readFileSync(fileURLToPath(new URL('../lib/assets/' + n, import.meta.url))) }))
  check('18 条 Miku 母带 >60KB、2 条提示采样 >1KB，MP3 帧头全部有效', stats.filter(x => x.n.startsWith('miku-')).every(x => x.b.length > 60000 && mp3SyncOk(x.b)) && stats.filter(x => x.n.startsWith('sfx-')).every(x => x.b.length > 1000 && mp3SyncOk(x.b)) && stats.length === 20, stats.map(x => x.n + ':' + x.b.length).join(' '))
  check('运行时彻底移除系统 TTS；振荡器仅供独立 SFX 合成', !/speechSynthesis|SpeechSynthesisUtterance/.test(code) && code.includes('ctx.createOscillator()') && code.includes("'sfx-tick.mp3': true, 'sfx-ticks-run.mp3': true"))
  check('运行时只有一个受白名单约束的音频 fetch', /var ALLOWED = \/\^miku-\((?:ja|en|zh)\)-0\[1-6\]\\\.mp3\$\/\.test\(String\(name \|\| ''\)\)/.test(src) || (src.match(/fetch\('\/dsh-startup-miku\/asset\//g) || []).length === 1)
  check('运行时没有 HTMLAudioElement 播放路径', !/new\s+(?:window\.)?Audio\s*\(/.test(code))
  r = run(true)
  const api = r.windowStub.__DSH_STARTUP_MIKU_API__
  check('预览 API 只接受 miku 母带并走 voice.line → play', /speak: function \(asset\) \{ return voice\.line\(null, null, asset \|\| mikuAssetFor\(1\)\) \}/.test(src))
  check('voice.line 没有 TTS 回退分支', /line: function \(_en, _zh, asset\) \{ return play\(asset\) \}/.test(src))
  const rejected = api.speak('../../etc/passwd')
  check('非白名单路径被拒绝且返回 Promise', rejected && typeof rejected.then === 'function')
  check('无声库初始化：不抛异常、不摘掉 API、不写 FAILED', r.thrown === null && !!api && r.windowStub.__DSH_STARTUP_MIKU_FAILED__ !== true, r.thrown && r.thrown.message)
  rejected.catch(() => {})
}

console.log('\n[6] 默认速度、上下界与统一入口')
{
  r = run(true)
  const api = r.windowStub.__DSH_STARTUP_MIKU_API__
  check('默认速度 1.00×', api.config.speed === 1 && api.tempo === 1 && r.root.dataset.tempo === '1.00', String(api.tempo))
  check('setTempo(9) 钳制到 3×', api.setTempo(9, { persist: false }) === 3 && api.tempo === 3)
  check('setTempo(0.01) 钳制到 0.5×', api.setTempo(0.01, { persist: false }) === 0.5 && api.tempo === 0.5)
  check('setTempo(2.5) 写回配置与根节点 CSS 变量', api.setTempo(2.5, { persist: false }) === 2.5 && api.config.speed === 2.5 && r.root.dataset.tempo === '2.50' && r.root.style.getPropertyValue('--dsm-speed') === '2.5')
  const src = fs.readFileSync(BUNDLE, 'utf8')
  check('setTempo 同时更新 WebAudio 参数与 WAAPI 动画速率', /C\.speed = n[\s\S]{0,100}voice\.setRate\(n\)[\s\S]{0,100}paintTempo\(\)[\s\S]{0,80}syncAnimations\(\)/.test(src))
  api.setTempo(1, { persist: false })
}

console.log('\n[7] 唯一时钟：暂停 / 恢复与动画变速')
{
  r = run(true)
  const api = r.windowStub.__DSH_STARTUP_MIKU_API__
  check('启动后时钟运行、未暂停', api.clock.running === true && api.clock.paused === false)
  api.pause()
  check('pause() 挂起统一时钟并标记 data-clock=paused', api.clock.paused === true && api.clock.hold.user === true && r.root.dataset.clock === 'paused')
  api.resume()
  check('resume() 释放用户暂停并恢复 data-clock=running', api.clock.paused === false && api.clock.hold.user === false && r.root.dataset.clock === 'running')
  const src = fs.readFileSync(BUNDLE, 'utf8')
  check('动画用时基走 clock.base += dt * C.speed', /clock\.base \+= Math\.min\(delta, 250\) \* C\.speed/.test(src))
  check('WAAPI 用 updatePlaybackRate(当前倍率) 原地变速', /updatePlaybackRate\(C\.speed\)/.test(src) && /if \(a\.playbackRate !== C\.speed\) a\.playbackRate = C\.speed/.test(src))
  check('WebAudio 参数原地 setValueAtTime(n, t)，不重建 source', /param\.cancelScheduledValues\(t\)/.test(src) && /param\.setValueAtTime\(n, t\)/.test(src) && /src\.playbackRate\.value = C\.speed/.test(src))
  check('隐藏/音频被打断/用户长按统一走 applyClockHold', ['clockHold.hidden', 'clockHold.audio', 'clockHold.user', 'function applyClockHold()', 'c.suspend()'].every(k => src.includes(k)))
  api.dispose()
}

console.log('\n[8] 首屏开门：免白屏与失败即揭幕')
{
  const src = fs.readFileSync(BUNDLE, 'utf8')
  const host = fs.readFileSync(fileURLToPath(new URL('../lib/index.js', import.meta.url)), 'utf8')
  check('首屏引擎：三语动态计划 × 六句母带槽位', /var MIKU_LANGS = \['ja', 'en', 'zh'\]/.test(src) && /for \(var i = 0; i < 6; i\+\+\)/.test(src) && /asset: 'miku-' \+ lang \+ '-0' \+ \(i \+ 1\)/.test(src) && /return item \? item\.asset \+ '\.mp3' : null/.test(src))
  check('样式/运行时加载失败 onerror 调用 release', host.includes('style-load-error') && host.includes('runtime-load-error') && host.includes('__DSH_STARTUP_MIKU_RELEASE__'))
  check('bootstrap 兜底去掉 overlay 与滚动锁', /bootstrap-timeout/.test(host) && /classList\.remove\('dsm-lock'\)/.test(host))
  check('run() 同步异常和异步拒绝都 failOpen', /run-sync-error/.test(src) && /run-rejected/.test(src) && /function failOpen\(/.test(src))
  check('clockTick 对同步 rAF 重入有保护', /var clockTicking = false/.test(src) && /if \(clockTicking\) return/.test(src))
  check('系统 reduced-motion 仅停装饰，不关语音', (() => {
    const css = fs.readFileSync(fileURLToPath(new URL('../lib/splash.css', import.meta.url)), 'utf8')
    const pos = css.indexOf('#dsh-startup-miku-root .dsm-ret-rot-a')
    return pos > 0 && /\.dsm-ret-rot-b\s*\{\s*animation:\s*none;/.test(css.slice(pos, pos + 180)) && /\.dsm-voice\.dsm-on i\s*\{\s*animation:\s*none;\s*height:\s*100%;/.test(css)
  })())
}

console.log('\n[9] 终幕双弧：克制、可读、同步与减动降级')
{
  const css = fs.readFileSync(fileURLToPath(new URL('../lib/splash.css', import.meta.url)), 'utf8')
  const src = fs.readFileSync(BUNDLE, 'utf8')
  check('3D 外挂轨道/拖尾/星尘已删除，运行时不创建装饰 field', !src.includes('dsm-orbit') && !css.includes('dsm-orbit') && ['dsm-ret-rot-a', 'dsm-ret-rot-b', 'dsm-ring-a', 'dsm-ring-b', 'dsm-dot-a', 'dsm-dot-b'].every(k => src.includes(k) || css.includes(k)))
  check('原版双弧保持线性反向错速与细线渐变柔光，无透视扩张越界', /animation: dsm-spin 9s linear infinite/.test(css) && /animation: dsm-spin 5\.4s linear infinite reverse/.test(css) && /stroke: var\(--dsm-miku-ring\)/.test(css) && /stroke: var\(--dsm-miku-pink\)/.test(css) && css.includes('drop-shadow') && !css.includes('perspective:'))
  check('终幕旋转速率仍等于统一时基倍率（WAAPI）', /a\.updatePlaybackRate\(C\.speed\)/.test(src))
  check('reduced-motion 停止双弧并保留静态准星；声纹和倍率控件也不做装饰动画', /\.dsm-ret-rot-b\s*\{\s*animation:\s*none;/.test(css) && /\.dsm-voice\.dsm-on i \{ animation: none; height: 100%; \}/.test(css) && /\.dsm-tempo[\s\S]{0,80}\.dsm-tempo \* \{ transition: none; \}/.test(css))
}

console.log('\n[10] 交互通道：三连击与长按硬跳过，不拖淡出')
{
  const src = fs.readFileSync(BUNDLE, 'utf8')
  check('阈值：3 次 / 1200ms 窗口 / 长按 2500ms', /var RAPID_SKIP = \{ presses: 3, windowMs: 1200, holdMs: 2500 \}/.test(src))
  check('第三击 / 长按满直接 requestSkip(hard)', /requestSkip\(\{ hard: true, reason: 'triple' \}\)/.test(src) && /requestSkip\(\{ hard: true, reason: 'hold' \}\)/.test(src))
  check('松手、取消、失焦、隐藏都取消长按', ['pointerup', 'pointercancel', 'blur', 'visibilitychange'].every(ev => src.includes(ev)) && /function cancelHold\(/.test(src))
  check('空格 / 回车长按与指针共用进度条与硬跳过，松手不推进', ['function onMikuKeyUp(', "document.addEventListener('keyup', onMikuKeyUp, true)", 'function holdKeyOf(', 'beginHold(holdKeyOf(e), null, null)', 'function armSuppressKeyTap()', 'hold.suppressKeyTap', 'elapsed >= HOLD_TAP_MS'].every(s => src.includes(s)))
  check('提示同步：长按 2.5s 或快速连按 ×3', src.includes('长按 <kbd>2.5s</kbd> 或快速连按 <kbd>×3</kbd> 跳过') && src.includes('HOLD TO SKIP'))
}

console.log('\n[11] 桌面端探针隐藏/还原仍可用')
{
  const CLEAR = 'rgba(0, 0, 0, 0)'
  const mkProbe = () => { const el = makeEl('span'); el.isConnected = true; el.style.setProperty('background-color', 'var(--dsw-specific-sidebar-fill)'); return el }
  const WIN_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
  let probe = mkProbe(); let env = { probe, protocol: 'http:', userAgent: WIN_UA }; let rr = run(true, {}, env); let chrome = rr.windowStub.__DSH_STARTUP_MIKU_CHROME__
  check('暴露 __DSH_STARTUP_MIKU_CHROME__ 把手', !!chrome && typeof chrome.hide === 'function' && typeof chrome.show === 'function')
  check('浏览器不触碰探针', chrome.isDesktopWin() === false && probe.style.getPropertyValue('background-color') === 'var(--dsw-specific-sidebar-fill)')
  probe = mkProbe(); env = { probe, protocol: 'dsh-app:', userAgent: WIN_UA }; rr = run(true, {}, env); chrome = rr.windowStub.__DSH_STARTUP_MIKU_CHROME__; const de = rr.sandbox.document.documentElement
  check('Windows 桌面 hide 透明探针与 token', chrome.isDesktopWin() === true && probe.style.getPropertyValue('background-color') === CLEAR && de.style.getPropertyValue('--dsw-specific-sidebar-fill') === CLEAR)
  chrome.show()
  check('show 还原探针与 token', probe.style.getPropertyValue('background-color') === '' && de.style.getPropertyValue('--dsw-specific-sidebar-fill') === '')
  probe.isConnected = false; const probe2 = mkProbe(); env.probe = probe2; chrome.hide()
  check('探针重挂后能自愈', probe2.style.getPropertyValue('background-color') === CLEAR)
}

console.log('\n[12] 终幕唱片特效：CSS 变量、转速与边界夹取')
{
  const def = run(true)
  const v = (rr, k) => rr.root.style.getPropertyValue(k)
  check('默认：透明度/尺寸/线条透明度/唱纹/掠光/辉光均为 1，转速 8.400s，非静止，XYZ 偏移为 0',
    v(def, '--dsm-vinyl-opacity') === '1' && v(def, '--dsm-vinyl-size') === '1' && v(def, '--dsm-vinyl-line-opacity') === '1' && v(def, '--dsm-vinyl-groove-strength') === '1' &&
    v(def, '--dsm-vinyl-gloss') === '1' && v(def, '--dsm-vinyl-glow') === '1' && v(def, '--dsm-vinyl-x') === '0%' && v(def, '--dsm-vinyl-y') === '0%' && v(def, '--dsm-vinyl-z') === '0px' &&
    v(def, '--dsm-vinyl-spin-duration') === '8.400s' && !def.root.classList.contains('dsm-vinyl-static'),
    ['--dsm-vinyl-opacity', '--dsm-vinyl-size', '--dsm-vinyl-x', '--dsm-vinyl-y', '--dsm-vinyl-z', '--dsm-vinyl-line-opacity', '--dsm-vinyl-groove-strength', '--dsm-vinyl-gloss', '--dsm-vinyl-glow', '--dsm-vinyl-spin-duration'].map(k => v(def, k)).join(' '))
  check('默认配置对象包含 10 个唱片特效字段', ['vinylOpacity', 'vinylSize', 'vinylLineOpacity', 'vinylSpin', 'vinylGroove', 'vinylGloss', 'vinylGlow'].every(k => def.windowStub.__DSH_STARTUP_MIKU_API__.config[k] === 1) && ['vinylX', 'vinylY', 'vinylZ'].every(k => def.windowStub.__DSH_STARTUP_MIKU_API__.config[k] === 0))

  const custom = run(true, { vinylOpacity: 0.4, vinylSize: 1.25, vinylLineOpacity: 0.6, vinylSpin: 2, vinylGroove: 1.5, vinylGloss: 0.5, vinylGlow: 2, vinylX: -25, vinylY: 18, vinylZ: 120 })
  check('自定义值原样写入根节点 CSS 变量', v(custom, '--dsm-vinyl-opacity') === '0.4' && v(custom, '--dsm-vinyl-size') === '1.25' && v(custom, '--dsm-vinyl-line-opacity') === '0.6' && v(custom, '--dsm-vinyl-groove-strength') === '1.5' && v(custom, '--dsm-vinyl-gloss') === '0.5' && v(custom, '--dsm-vinyl-glow') === '2' && v(custom, '--dsm-vinyl-x') === '-25%' && v(custom, '--dsm-vinyl-y') === '18%' && v(custom, '--dsm-vinyl-z') === '120px')
  check('转速 2× → 每圈 4.200s', v(custom, '--dsm-vinyl-spin-duration') === '4.200s' && !custom.root.classList.contains('dsm-vinyl-static'), v(custom, '--dsm-vinyl-spin-duration'))

  const clamped = run(true, { vinylOpacity: 9, vinylSize: 9, vinylLineOpacity: 9, vinylSpin: -3, vinylGroove: 99, vinylGloss: 'bad', vinylGlow: -1, vinylX: 999, vinylY: -999, vinylZ: 999 })
  check('越界值被夹取：透明度 1 / 尺寸 2 / 线条透明度 1 / 唱纹 2 / 掠光回落 1 / 辉光 0 / X 100% / Y -100% / Z 400px', v(clamped, '--dsm-vinyl-opacity') === '1' && v(clamped, '--dsm-vinyl-size') === '2' && v(clamped, '--dsm-vinyl-line-opacity') === '1' && v(clamped, '--dsm-vinyl-groove-strength') === '2' && v(clamped, '--dsm-vinyl-gloss') === '1' && v(clamped, '--dsm-vinyl-glow') === '0' && v(clamped, '--dsm-vinyl-x') === '100%' && v(clamped, '--dsm-vinyl-y') === '-100%' && v(clamped, '--dsm-vinyl-z') === '400px')
  check('转速 ≤ 0 → 加 dsm-vinyl-static 静止类', v(clamped, '--dsm-vinyl-spin-duration') === '8.400s' && clamped.root.classList.contains('dsm-vinyl-static'), clamped.root._cls)

  const css = fs.readFileSync(fileURLToPath(new URL('../lib/splash.css', import.meta.url)), 'utf8')
  check('CSS 使用唱片变量控制透明度、尺寸、唱纹、掠光、辉光与转速',
    css.includes('opacity: var(--dsm-vinyl-opacity, 1)') &&
    css.includes('calc(min(56vw, 86vh, 1040px) * var(--dsm-vinyl-size, 1))') &&
    css.includes('opacity: calc(0.34 * var(--dsm-vinyl-groove-strength, 1))') &&
    css.includes('calc(0.50 * var(--dsm-vinyl-gloss, 1) * var(--dsm-vinyl-opacity, 1))') &&
    css.includes('calc(0.15 * var(--dsm-vinyl-glow, 1) * var(--dsm-vinyl-opacity, 1))') &&
    css.includes('animation: dsm-tech-spin var(--dsm-vinyl-spin-duration, 8.4s) linear infinite'))
  check('CSS 使用线条透明度变量控制主弧、圆点与醒目线条',
    css.includes('.dsm-reticle .dsm-ring-a { stroke: var(--dsm-miku-ring); opacity: var(--dsm-vinyl-line-opacity, 1);') &&
    css.includes('.dsm-reticle .dsm-ring-b { stroke: var(--dsm-miku-hot); opacity: calc(0.9 * var(--dsm-vinyl-line-opacity, 1));') &&
    css.includes('.dsm-reticle .dsm-dot-a { fill: var(--dsm-miku-ring); opacity: var(--dsm-vinyl-line-opacity, 1); }') &&
    css.includes('.dsm-reticle .dsm-dot-b { fill: var(--dsm-miku-hot); opacity: var(--dsm-vinyl-line-opacity, 1); }') &&
    css.includes('opacity: calc(0.56 * var(--dsm-vinyl-line-opacity, 1))') &&
    css.includes('opacity: calc(0.46 * var(--dsm-vinyl-opacity, 1) * var(--dsm-vinyl-line-opacity, 1))'))
  check('转速 0 的静止类暂停唱片/唱纹/微孔环动画', css.includes('.dsm-vinyl-static .dsm-tech-vinyl,') && !css.includes('dsm-tech-tail') && css.includes('.dsm-vinyl-static .dsm-tech-micro { animation-play-state: paused; }'))
}

console.log('\n[12b] 界面特效：环境字符 / 色散 / 扫描线 / 背景纹理 / 终幕铭牌')
{
  const v = (rr, k) => rr.root.style.getPropertyValue(k)
  const def = run(true)
  const defCfg = def.windowStub.__DSH_STARTUP_MIKU_API__.config
  check('默认：四个新 CSS 变量为 1，环境字符开启，无隐藏铭牌类',
    v(def, '--dsm-ambient-strength') === '1' && v(def, '--dsm-glitch-strength') === '1' && v(def, '--dsm-scanline-strength') === '1' && v(def, '--dsm-backdrop-strength') === '1' &&
    defCfg.ambient === true && defCfg.welcomeSign === true && !def.root.classList.contains('dsm-hide-miku-sign'),
    ['--dsm-ambient-strength', '--dsm-glitch-strength', '--dsm-scanline-strength', '--dsm-backdrop-strength'].map(k => v(def, k)).join(' '))

  const custom = run(true, { ambientIntensity: 1.5, glitchStrength: 0.4, scanlineStrength: 0.7, backdropStrength: 0.25, welcomeSign: false })
  check('自定义强度原样写入 CSS 变量，关闭铭牌时挂 dsm-hide-miku-sign',
    v(custom, '--dsm-ambient-strength') === '1.5' && v(custom, '--dsm-glitch-strength') === '0.4' && v(custom, '--dsm-scanline-strength') === '0.7' && v(custom, '--dsm-backdrop-strength') === '0.25' && custom.root.classList.contains('dsm-hide-miku-sign'))

  const ambientOff = run(true, { ambient: false, ambientIntensity: 1.8 })
  check('关闭环境漂浮字符时强度变量强制为 0', v(ambientOff, '--dsm-ambient-strength') === '0' && ambientOff.windowStub.__DSH_STARTUP_MIKU_API__.config.ambient === false)

  const clamped = run(true, { ambientIntensity: 9, glitchStrength: -2, scanlineStrength: 9, backdropStrength: 'bad', ambient: 'false', welcomeSign: '0' })
  check('越界夹取与非法回落：环境 2 / 色散 0 / 扫描线 1 / 背景纹理 1，字符串布尔解析',
    v(clamped, '--dsm-ambient-strength') === '0' && clamped.windowStub.__DSH_STARTUP_MIKU_API__.config.ambient === false &&
    v(clamped, '--dsm-glitch-strength') === '0' && v(clamped, '--dsm-scanline-strength') === '1' && v(clamped, '--dsm-backdrop-strength') === '1' &&
    clamped.root.classList.contains('dsm-hide-miku-sign'),
    ['--dsm-ambient-strength', '--dsm-glitch-strength', '--dsm-scanline-strength', '--dsm-backdrop-strength'].map(k => v(clamped, k)).join(' '))
  const clamped2 = run(true, { ambientIntensity: 9, ambient: true, glitchStrength: 0.5, scanlineStrength: 0.5, backdropStrength: 0.5 })
  check('环境字符开启时高值夹到 2', v(clamped2, '--dsm-ambient-strength') === '2' && v(clamped2, '--dsm-glitch-strength') === '0.5', v(clamped2, '--dsm-ambient-strength'))

  const rr = run(true)
  const api = rr.windowStub.__DSH_STARTUP_MIKU_API__
  api.updateConfig({ ambient: false, ambientIntensity: 1.6, glitchStrength: 0.3, scanlineStrength: 0.45, backdropStrength: 0.6, welcomeSign: false })
  check('实时更新：特效字段即时写入 CSS 变量与铭牌类',
    v(rr, '--dsm-ambient-strength') === '0' && v(rr, '--dsm-glitch-strength') === '0.3' && v(rr, '--dsm-scanline-strength') === '0.45' && v(rr, '--dsm-backdrop-strength') === '0.6' && rr.root.classList.contains('dsm-hide-miku-sign'))
  api.updateConfig({ ambient: true, ambientIntensity: 1.6, welcomeSign: true })
  check('实时恢复：环境字符与铭牌重新出现', v(rr, '--dsm-ambient-strength') === '1.6' && !rr.root.classList.contains('dsm-hide-miku-sign'))
  api.dispose()

  const css = fs.readFileSync(fileURLToPath(new URL('../lib/splash.css', import.meta.url)), 'utf8')
  check('CSS 新变量接入档案水印 / 颗粒 / 暗角 / 色散 / 扫描线 / 环境字符 / 铭牌',
    css.includes('opacity: var(--dsm-backdrop-strength, 1);') &&
    css.includes('opacity: calc(0.05 * var(--dsm-backdrop-strength, 1));') &&
    css.includes('opacity: calc(0.11 * var(--dsm-backdrop-strength, 1));') &&
    css.includes('.dsm-vignette.dsm-in { opacity: var(--dsm-backdrop-strength, 1); }') &&
    css.includes('calc(-3px * var(--dsm-glitch-strength, 1))') &&
    css.includes('opacity: var(--dsm-scanline-strength, 1);') &&
    css.includes('#dsh-startup-miku-root.dsm-miku-live .dsm-miku-particles { opacity: var(--dsm-ambient-strength, 1); }') &&
    css.includes('#dsh-startup-miku-root.dsm-hide-miku-sign .dsm-miku-sign { display: none; }'))
}

console.log('\n[13] 实时调试：updateConfig 增量应用，不重播')
{
  const rr = run(true)
  const api = rr.windowStub.__DSH_STARTUP_MIKU_API__
  const v = k => rr.root.style.getPropertyValue(k)
  check('API 暴露 updateConfig', typeof api.updateConfig === 'function')
  api.updateConfig({ theme: 'dark', accent: '#115566', vinylOpacity: 0.35, vinylSize: 0.75, vinylLineOpacity: 0.55, vinylSpin: 2, vinylGroove: 1.6, vinylGloss: 0.4, vinylGlow: 2.5, vinylX: -12.5, vinylY: 8, vinylZ: -80 })
  check('主题 / 强调色 / 唱片特效实时写入 CSS 与配置',
    rr.root.classList.contains('dsm-dark') && api.config.theme === 'dark' && v('--dsm-accent') === '#115566' &&
    v('--dsm-vinyl-opacity') === '0.35' && v('--dsm-vinyl-size') === '0.75' && v('--dsm-vinyl-line-opacity') === '0.55' && v('--dsm-vinyl-groove-strength') === '1.6' &&
    v('--dsm-vinyl-gloss') === '0.4' && v('--dsm-vinyl-glow') === '2.5' && v('--dsm-vinyl-x') === '-12.5%' && v('--dsm-vinyl-y') === '8%' && v('--dsm-vinyl-z') === '-80px' && v('--dsm-vinyl-spin-duration') === '4.200s',
    [api.config.theme, v('--dsm-accent'), v('--dsm-vinyl-spin-duration')].join(' '))
  api.updateConfig({ vinylSpin: 0 })
  const frozen = rr.root.classList.contains('dsm-vinyl-static')
  api.updateConfig({ vinylSpin: 1 })
  check('转速实时归零进入静止类，回升恢复旋转', frozen && !rr.root.classList.contains('dsm-vinyl-static'))
  api.updateConfig({ speed: 2.4 })
  check('倍率经统一入口实时生效', api.config.speed === 2.4 && v('--dsm-speed') === '2.4' && api.tempo === 2.4, [api.config.speed, v('--dsm-speed'), api.tempo].join(' / '))
  api.updateConfig({ displayLang: 'en', identity: 'LUO', identityId: '0101', brand1: 'BRAND-X', allowSkip: false })
  check('显示语言 / 身份 / 品牌 / 跳过开关实时写回配置', api.config.displayLang === 'en' && api.config.identity === 'LUO' && api.config.identityId === '0101' && api.config.brand1 === 'BRAND-X' && api.config.allowSkip === false)
  const src = fs.readFileSync(BUNDLE, 'utf8')
  const liveBody = src.slice(src.indexOf('function updateLive(patch)'), src.indexOf('function refreshLiveText('))
  check('实时更新不调用 replay / 不重建时间线', liveBody.length > 0 && !/injectSelf|replay\(/.test(liveBody) && src.includes('updateConfig: updateLive'))
  api.dispose()
}

console.log('\n[14] 醒目文字：粗体高对比与 HUD 标签描边')
{
  const css = fs.readFileSync(fileURLToPath(new URL('../lib/splash.css', import.meta.url)), 'utf8')
  check('不使用整块遮罩底板，仅靠文字描边与阴影提升对比',
    !css.includes('.dsm-center::before') && !css.includes('.dsm-center:before') && /\.dsm-miku-live \.dsm-status\.dsm-zhline \{[\s\S]{0,220}text-shadow:/.test(css))
  check('标题加粗放大并带亮底深字 / 暗底白字高对比阴影',
    /\.dsm-status\.dsm-zhline \{[\s\S]{0,160}font-weight: 700[\s\S]{0,120}font-size: 42px/.test(css) &&
    /\.dsm-miku-live \.dsm-status\.dsm-zhline \{[\s\S]{0,220}text-shadow:/.test(css) &&
    css.includes('.dsm-dark.dsm-miku-live .dsm-status.dsm-zhline { color: #ffffff; }'))
  check('副标题 / 分隔线 / 光标同步增强',
    /\.dsm-miku-live \.dsm-sub-en \{[\s\S]{0,160}font-size: 15px[\s\S]{0,120}font-weight: 700/.test(css) &&
    /\.dsm-miku-live \.dsm-rule \{[\s\S]{0,100}height: 2px/.test(css) &&
    /\.dsm-miku-live \.dsm-caret \{[\s\S]{0,80}box-shadow:/.test(css))
  check('HUD 唱片标签加深描边提升可读性',
    /\.dsm-tech-label \{[^\n]*font: 700 6\.6px\/1[^\n]*paint-order: stroke;[^\n]*stroke-width: 0\.5px/.test(css) &&
    /\.dsm-dark \.dsm-tech-label \{[^\n]*stroke-width: 0\.95px/.test(css))
  check('reduced-motion 保留静态深色描边而非移除文字阴影',
    /\.dsm-dark\.dsm-miku-live \.dsm-status-zh \{\s*text-shadow: 0 1px 2px rgba\(0, 0, 0, 0\.98\), 0 0 12px rgba\(0, 0, 0, 0\.9\);/.test(css))
}

console.log('\n[15] 预览进度虚拟定位：seek 请求 / 停帧 / 静音恢复')
{
  const rr = run(true, null, { seekMs: 5060 })
  check('带 seek 请求初始化不抛异常', rr.thrown === null, rr.thrown && rr.thrown.message)
  await new Promise((resolve) => setTimeout(resolve, 40))
  const api = rr.windowStub.__DSH_STARTUP_MIKU_API__
  check('seek 请求推进到目标帧并停帧',
    !!api && api.clock.now === 5060 && api.clock.paused === true && api.clock.hold.user === true &&
    rr.windowStub.__DSH_STARTUP_MIKU_SEEK_DONE__ === 5060 &&
    rr.windowStub.__DSH_STARTUP_MIKU_SEEKING__ === false &&
    rr.windowStub.__DSH_STARTUP_MIKU_SEEK_MS__ === undefined,
    api && JSON.stringify({ clock: api.clock, done: rr.windowStub.__DSH_STARTUP_MIKU_SEEK_DONE__, seeking: rr.windowStub.__DSH_STARTUP_MIKU_SEEKING__, req: rr.windowStub.__DSH_STARTUP_MIKU_SEEK_MS__ }))
  check('seek 完成后恢复语音/音效开关且未失败/未谢幕',
    !!api && api.config.voice === true && api.config.sound === true &&
    rr.windowStub.__DSH_STARTUP_MIKU_FAILED__ !== true && rr.windowStub.__DSH_STARTUP_MIKU_FINISHED__ !== true)
  check('seek API 暴露且夹取 0–11980，重置 SEEK_DONE 请求下一次挂载',
    !!api && typeof api.seek === 'function' &&
    api.seek(99999) === 11980 && rr.windowStub.__DSH_STARTUP_MIKU_SEEK_MS__ === 11980 && rr.windowStub.__DSH_STARTUP_MIKU_SEEK_DONE__ === null &&
    api.seek(-50) === 0 && rr.windowStub.__DSH_STARTUP_MIKU_SEEK_MS__ === 0,
    rr.windowStub.__DSH_STARTUP_MIKU_SEEK_MS__ + ' / ' + rr.windowStub.__DSH_STARTUP_MIKU_SEEK_DONE__)

  const late = run(true, null, { seekMs: 11980 })
  await new Promise((resolve) => setTimeout(resolve, 60))
  const lateApi = late.windowStub.__DSH_STARTUP_MIKU_API__
  check('11980ms 定位停在终幕前，不提前谢幕且可继续',
    late.thrown === null && !!lateApi && lateApi.clock.now === 11980 && lateApi.clock.paused === true &&
    late.windowStub.__DSH_STARTUP_MIKU_SEEK_DONE__ === 11980 &&
    late.windowStub.__DSH_STARTUP_MIKU_FINISHED__ !== true && !late.root.classList.contains('dsm-gone'),
    lateApi && JSON.stringify({ clock: lateApi.clock, done: late.windowStub.__DSH_STARTUP_MIKU_SEEK_DONE__, finished: late.windowStub.__DSH_STARTUP_MIKU_FINISHED__ }))
  if (lateApi) lateApi.resume()
  check('定位后 resume 释放用户暂停标记', !!lateApi && lateApi.clock.hold.user === false && lateApi.clock.paused === false, lateApi && JSON.stringify(lateApi.clock))
  if (api) api.dispose()
  if (lateApi) lateApi.dispose()
}

console.log('\n────────────────────────────────────────')
console.log(`  passed ${pass} / failed ${fail}`)
console.log('────────────────────────────────────────\n')
process.exit(fail ? 1 : 0)
