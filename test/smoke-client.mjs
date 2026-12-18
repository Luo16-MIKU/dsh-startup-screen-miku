/* ============================================================================
 * 浏览器半侧冒烟测试 —— 不装进 DSH，直接按 ModuleLoader 的加载方式把
 * lib/client.js 跑起来，并用一套极小的 React stub 真渲染一遍设置面板，
 * 验证：bundle 协议 / 注册 id / slots.inject 参数 / 读配置 / 改身份名称 /
 *       保存 POST 体 / 恢复默认 / 立即预览。
 * 用法：node smoke-client.mjs
 * ========================================================================== */
import fs from 'node:fs'
import vm from 'node:vm'
import { fileURLToPath } from 'node:url'

let pass = 0
let fail = 0
function check(label, ok, extra) {
  if (ok) { pass++; console.log('  ok   ' + label) }
  else { fail++; console.log('  FAIL ' + label + (extra !== undefined ? '  → ' + extra : '')) }
}

/* ── 极小的 React stub：够跑函数组件 + useState/useEffect ────────────────── */
const hooks = []
let hookIndex = 0
const ranEffects = new Set()
const React = {
  createElement(type, props, ...children) {
    const kids = children.length === 0 ? undefined : children.length === 1 ? children[0] : children
    return { type, props: Object.assign({}, props || {}, { children: kids }) }
  },
  useState(init) {
    const i = hookIndex++
    if (hooks[i] === undefined) hooks[i] = typeof init === 'function' ? init() : init
    return [hooks[i], (next) => { hooks[i] = typeof next === 'function' ? next(hooks[i]) : next }]
  },
  useEffect(fn) {
    const i = hookIndex++
    if (!ranEffects.has(i)) { ranEffects.add(i); fn() }
  },
  useStateReset() {},
}
function resetHooks() { hookIndex = 0 }

/* ── window / document stub ──────────────────────────────────────────────── */
const styleTags = []
const createdInputs = []
const downloads = []
const blobs = []
class FakeBlob { constructor(parts, opts) { this.parts = parts || []; this.type = (opts && opts.type) || ''; blobs.push(this) } }
const fakeURL = { createObjectURL(blob) { return 'blob:stub/' + blobs.indexOf(blob) }, revokeObjectURL() {} }
const documentStub = {
  querySelector: () => null,
  createElement: (tag) => {
    const el = {
      tag, dataset: {}, style: {},
      set textContent(v) { this._t = v }, get textContent() { return this._t },
      addEventListener(type, fn) { (this._listeners || (this._listeners = {}))[type] = fn },
      remove() { this._removed = true },
      click() {
        if (tag === 'input') createdInputs.push(this)
        else if (tag === 'a') downloads.push({ download: this.download, href: this.href, anchor: this })
      },
    }
    return el
  },
  head: { appendChild: (el) => styleTags.push(el) },
  body: { appendChild() {}, removeChild() {} },
}

let loaded = null
const windowStub = {
  __ModuleLoader__: { load: (entry) => { loaded = entry } },
  addEventListener() {},
  location: { reload() { windowStub.__reloaded = true } },
}

/* ── fetch stub ──────────────────────────────────────────────────────────── */
const CFG = {
  enabled: true, mode: 'session', theme: 'light', speed: 1,
  requireInteraction: true, allowSkip: true, sound: true, soundVolume: 0.5,
  voice: true, voiceSource: 'tts', voiceLang: 'en', voiceName: '', voiceRate: 1, voicePitch: 1, voiceVolume: 0.9,
  identity: 'JOYCE MOORE', identityId: '0087', accessLevel: '3',
  brand1: 'DEEPSEEK', brand2: 'SYNTHESIZE INTELLIGENCE', brand3a: 'HARNESS', brand3b: 'OS',
  orgZh: '深度求索', orgEn: 'DEEPSEEK', orgSub: 'DEEPSEEK HARNESS',
  welcomeBox: 'DEEPSEEK HARNESS', footer: 'POWERED BY DEEPSEEK',
  accent: '#39c5bb', glitchA: '#ff4fa3', glitchB: '#00a6c4',
}
let versionInResponse = '9.9.9'
const requests = []
const fetchStub = (url, init) => {
  requests.push({ url, init })
  const isPost = init && init.method === 'POST'
  const body = isPost ? JSON.parse(init.body) : null
  let config = CFG
  if (body && body.action === 'reset') config = Object.assign({}, CFG)
  else if (body && body.patch) config = Object.assign({}, CFG, body.patch)
  return Promise.resolve({
    json: () => Promise.resolve(isPost
      ? { ok: true, version: versionInResponse, config, defaults: CFG }
      : { ok: true, version: versionInResponse, config, defaults: CFG, file: 'C:\\\\Users\\\\x\\\\.dsh\\\\dsh-startup-miku.json' }),
  })
}

/* ── 按 ModuleLoader 的方式加载 bundle ───────────────────────────────────── */
console.log('\n[1] bundle 协议（window.__ModuleLoader__.load）')
const CLIENT_BUNDLE = fileURLToPath(new URL('../lib/client.js', import.meta.url))
const code = fs.readFileSync(CLIENT_BUNDLE, 'utf8')
const sandbox = {
  window: windowStub, document: documentStub, fetch: fetchStub,
  console, Promise, Object, Array, JSON, String, Number, Math, Date, Error,
  setTimeout, clearTimeout, Symbol, Blob: FakeBlob, URL: fakeURL,
}
sandbox.globalThis = sandbox
vm.createContext(sandbox)
vm.runInContext(code, sandbox, { filename: 'client.js' })
check('调用了 ModuleLoader.load', loaded !== null)
check('注册 id 等于 loader entry 名（否则会报 loaded without registering）', loaded && loaded.id === 'dsh-startup-screen-miku', loaded && loaded.id)
check('提供了 factory', loaded && typeof loaded.factory === 'function')

console.log('\n[2] factory 导出形状')
const requireStub = (name) => {
  if (name === 'react') return React
  throw new Error('unexpected require: ' + name)
}
const mod = loaded.factory(requireStub)
check('exports.inject = ["slots"]', Array.isArray(mod.inject) && mod.inject.length === 1 && mod.inject[0] === 'slots', JSON.stringify(mod.inject))
check('exports.apply 是函数', typeof mod.apply === 'function')
check('注入了插件样式 <style data-plugin-css>', styleTags.length === 1 && styleTags[0].dataset.pluginCss === 'dsh-startup-screen-miku/main.css', styleTags.length + ' 个')

console.log('\n[3] ctx.slots 注册 settings.section')
let registration = null
const ctx = {
  slots: {
    inject(name, fn) { check('slots.inject 的槽位名 = settings.section', name === 'settings.section', name); return fn() },
    register(options, render) { registration = { options, render }; return { dispose() {} } },
  },
}
mod.apply(ctx)
check('注册了 settings.section', registration !== null)
check('options.name 正确', registration && registration.options.name === 'settings.section', registration && registration.options.name)
check('options.id = startup-screen-miku', registration && registration.options.id === 'startup-screen-miku', registration && registration.options.id)
check('options.label = 启动动画 · Miku Edition（字符串，由注册方本地化）', registration && registration.options.label === '启动动画 · Miku Edition', registration && registration.options.label)
check('options.order 是数字', registration && typeof registration.options.order === 'number', registration && registration.options.order)
check('render 是函数', registration && typeof registration.render === 'function')

/* ── 真渲染面板 ──────────────────────────────────────────────────────────── */
function walk(node, out = []) {
  if (node === null || node === undefined) return out
  if (typeof node !== 'object') return out          /* 文本节点本身不收集 */
  if (Array.isArray(node)) { node.forEach((n) => walk(n, out)); return out }
  if (node.type) {
    /* 函数组件要展开（Field / Check / TextInput… 都不用 hooks，直接调用即可） */
    if (typeof node.type === 'function') return walk(node.type(node.props || {}), out)
    out.push(node)
    walk(node.props && node.props.children, out)
  }
  return out
}
function find(node, pred) { return walk(node).find(pred) }
const flush = () => new Promise((r) => setTimeout(r, 0))
/* render 返回的是 h(Panel, {}) 这个元素，要真正调用 Panel 才拿得到树 */
function renderPanel() {
  const el = registration.render({ close() {} })
  resetHooks()
  return el.type(el.props)
}

console.log('\n[4] 面板渲染 + 读取配置')
let tree = renderPanel()
check('首屏显示"读取配置中…"', JSON.stringify(tree).includes('读取配置中'), JSON.stringify(tree).slice(0, 80))
await flush(); await flush()
tree = renderPanel()
check('GET /dsh-startup-miku/config 被调用', requests.some((r) => r.url === '/dsh-startup-miku/config' && (!r.init || !r.init.method)), requests.map((r) => (r.init && r.init.method) || 'GET').join(','))
const texts = walk(tree).filter((n) => typeof n.props.children === 'string').map((n) => n.props.children)
check('渲染出「身份名称」字段', texts.includes('身份名称'), texts.slice(0, 12).join('/'))
check('渲染出「身份编号」字段', texts.includes('身份编号'))

/* 面板顶部：原来的大段说明已移除，改成版本号 */
const versionNode = find(tree, (n) => n.props && n.props.className === '__dssm_version')
check('顶部渲染出版本号节点 __dssm_version', !!versionNode, versionNode && String(versionNode.props.children))
check('版本号取自 /dsh-startup-miku/config 返回的 version', versionNode && versionNode.props.children === '版本 v9.9.9', versionNode && String(versionNode.props.children))
check('已删除原来那段「启动界面：黑幕…」说明', !JSON.stringify(tree).includes('启动界面：'), '')
check('已删除 __dssm_lead 样式类', !JSON.stringify(tree).includes('__dssm_lead'), '')
check('渲染出「权限等级」字段', texts.includes('权限等级'))
const idInput = find(tree, (n) => n.type === 'input' && n.props.type === 'text' && n.props.value === 'JOYCE MOORE')
check('身份名称输入框回填了当前配置', !!idInput, idInput && idInput.props.value)
check('渲染出「启动动画」开关', texts.includes('启用启动动画'))
check('渲染出「启用 Miku 语音」唯一开关', texts.includes('启用 Miku 语音（mikuTTS RVC 机械声库 · 日 / 英 / 中）'))
check('已移除「语音来源」选择（只保留 Miku）', !texts.includes('语音来源') && !texts.includes('TTS 备用'))
check('提供独立的 Miku「配音语言」选项', texts.includes('配音语言'))
check('Miku 语音与界面音效是独立开关', texts.includes('启用 Miku 语音（mikuTTS RVC 机械声库 · 日 / 英 / 中）') && texts.includes('界面音效（非语音）') && texts.includes('启用界面提示音与氛围音效') && !texts.includes('虚拟歌姬播报（Miku RVC 机械声库 · 日 / 英 / 中）'))
check('旧的「电影旁白」一键预设已移除', !texts.some((t) => t.includes('套用「电影旁白」档')))
check('语音音量与界面音效音量独立，不恢复 TTS 语速/音调旋钮', texts.includes('音量') && texts.includes('界面音效音量') && !texts.some((t) => t.includes('TTS 语速') || t.includes('TTS 音调')))
check('渲染出「立即预览」按钮', !!find(tree, (n) => n.type === 'button' && n.props.children === '立即预览'))
check('渲染出「恢复默认」按钮', !!find(tree, (n) => n.type === 'button' && n.props.children === '恢复默认'))

console.log('\n[5] 改身份名称 → 保存')
idInput.props.onChange({ target: { value: '琉璃' } })
tree = renderPanel()
const idInput2 = find(tree, (n) => n.type === 'input' && n.props.type === 'text')
check('改名后输入框值为「琉璃」', idInput2.props.value === '琉璃', idInput2.props.value)
const saveBtn = find(tree, (n) => n.type === 'button' && n.props.children === '保存')
check('找到保存按钮', !!saveBtn)
saveBtn.props.onClick()
await flush(); await flush(); await flush()
const post = requests.filter((r) => r.init && r.init.method === 'POST').pop()
check('POST 到 /dsh-startup-miku/config', post && post.url === '/dsh-startup-miku/config', post && post.url)
check('POST 体是 {patch:{identity:"琉璃",...}}', post && JSON.parse(post.init.body).patch.identity === '琉璃', post && post.init.body.slice(0, 90))
check('Content-Type 是 application/json', post && post.init.headers['Content-Type'] === 'application/json')
tree = renderPanel()
check('保存后提示已保存', JSON.stringify(tree).includes('已保存'), '')

console.log('\n[6] 恢复默认 / 立即预览')
const resetBtn = find(tree, (n) => n.type === 'button' && n.props.children === '恢复默认')
resetBtn.props.onClick()
await flush(); await flush()
const resetPost = requests.filter((r) => r.init && r.init.method === 'POST').pop()
check('恢复默认 POST {action:"reset"}', resetPost && JSON.parse(resetPost.init.body).action === 'reset', resetPost && resetPost.init.body)

windowStub.__DSH_STARTUP_MIKU_API__ = { replay() { windowStub.__replayed = true } }
tree = renderPanel()
const previewBtn = find(tree, (n) => n.type === 'button' && n.props.children === '立即预览')
previewBtn.props.onClick()
check('立即预览调用 __DSH_STARTUP_MIKU_API__.replay()', windowStub.__replayed === true)
delete windowStub.__DSH_STARTUP_MIKU_API__
previewBtn.props.onClick()
check('没有 API 时回退到 location.reload()', windowStub.__reloaded === true)

console.log('\n[7] 面板与 README 对齐（唯一 Miku 声源 / 故障色 / 同步倍率范围）')
{
  const t = renderPanel()
  const labels = []
  const collect = (n) => {
    if (!n || typeof n !== 'object') return
    if (n.props && typeof n.props.label === 'string') labels.push(n.props.label)
    if (n.props && typeof n.props.children === 'string') labels.push(n.props.children)
    const kids = n.props && n.props.children
    if (Array.isArray(kids)) kids.forEach(collect)
    else if (kids && typeof kids === 'object') collect(kids)
  }
  collect(t)
  check('恢复独立界面音效分组：总开关、音量与实现方式', labels.some((l) => l.indexOf('启用界面提示音与氛围音效') !== -1) && labels.includes('界面音效音量') && labels.some((l) => l.indexOf('音效实现') !== -1) && !labels.some((l) => l.indexOf('音效来源') !== -1 || l.indexOf('备用 TTS') !== -1), labels.filter((l) => l.indexOf('音效') !== -1).join('|'))
  check('面板有「故障色 · 电子玫红」控件', labels.some((l) => l.indexOf('故障色 · 电子玫红') !== -1))
  check('旧「音效」二选一页签已删，只有界面氛围音效开关', labels.filter((l) => l === '音效').length === 0 && labels.filter((l) => l === '启用界面提示音与氛围音效').length === 1)

  const ranges = []
  const findRange = (n) => {
    if (!n || typeof n !== 'object') return
    if (n.props && typeof n.props.max === 'number' && typeof n.props.min === 'number') ranges.push(n.props)
    const kids = n.props && n.props.children
    if (Array.isArray(kids)) kids.forEach(findRange)
    else if (kids && typeof kids === 'object') findRange(kids)
  }
  findRange(t)
  check('同步速度范围为 0.5×–3.0×、步进 0.05、默认 1.0×', ranges.some((r) => r.min === 0.5 && r.max === 3 && r.step === 0.05) && ranges.some((r) => r.min === 0.5 && r.value === 1), ranges.map((r) => r.min + '–' + r.max + '@' + r.step).join('; '))
}

console.log('\n[8] 「立即预览」入口必须永远有反应（1.2.1 回归防线）')
{
  check('preview 用当前草稿重播并 catch replay 抛错', /try \{ api\.replay\(Object\.assign\(\{\}, defaults \|\| \{\}, draft \|\| \{\}\)\) \} catch \(e\) \{ threw = true \}/.test(code))
  check('replay 之后有兜底刷新（1.2 秒看根节点 / RUNNING）', /__DSH_STARTUP_MIKU_RUNNING__/.test(code) && /setTimeout\(function \(\)/.test(code))
  check('重挂失败时退回 location.reload()', /window\.location\.reload\(\)/.test(code))
}

console.log('\n[9] 液态玻璃面板控件')
{
  const t = renderPanel()
  const labels = []
  const collect = (n) => {
    if (!n || typeof n !== 'object') return
    if (n.props && typeof n.props.label === 'string') labels.push(n.props.label)
    if (n.props && typeof n.props.children === 'string') labels.push(n.props.children)
    const kids = n.props && n.props.children
    if (Array.isArray(kids)) kids.forEach(collect)
    else if (kids && typeof kids === 'object') collect(kids)
  }
  collect(t)
  check('渲染出始终不透明的说明卡', labels.some((l) => l.indexOf('始终不透明 · 已关闭液态玻璃') !== -1), labels.filter((l) => l.indexOf('玻璃') !== -1).join('|'))
  check('Miku Edition 不再渲染玻璃开关 / 滑条', !labels.some((l) => l.indexOf('液态玻璃') !== -1 && l.indexOf('已关闭') === -1) && !labels.includes('玻璃不透明度') && !labels.includes('磨砂模糊') && !labels.includes('玻璃饱和度') && !labels.includes('背景模糊'))
  check('面板源码已无旧玻璃参数绑定', !/glassOpacity|glassBlur|glassSaturate|glassBackdropBlur|glassWallpaper/.test(code))
  check('FALLBACK 明确 opaque：glass:false 且不含玻璃数值', /glass: false/.test(code) && !/glass: true, glassOpacity/.test(code))
  check('说明卡样式使用青→粉渐变（非玻璃磨砂）', /.__dssm_note\{/.test(code) && /linear-gradient/.test(code))
}

console.log('\n[10] 设置页分类目录（点击平滑滚动）')
{
  check('有目录容器 .__dssm_toc', /__dssm_toc/.test(code))
  check('目录项是按钮并可点击', /__dssm_tocItem/.test(code) && /onClick: function \(\) \{ jumpTo\(/.test(code))
  check('滚动用 scrollIntoView + smooth', /scrollIntoView\(\{ block: 'start', behavior: 'smooth' \}\)/.test(code))
  const groups = ['play', 'identity', 'interact', 'voice', 'sfx', 'visual', 'fx', 'vinyl', 'text']
  check('九个分类都有锚点分组名（含独立 sfx / fx / vinyl）', groups.every((g) => code.indexOf("'" + g + "'") !== -1), groups.join(','))
  check('分组节点都挂了 id 锚点', (code.match(/id: '__dssm_group_/g) || []).length === 9, String((code.match(/id: '__dssm_group_/g) || []).length))

  const t2 = renderPanel()
  const ids = []
  const walkId = (n) => {
    if (!n || typeof n !== 'object') return
    if (n.props && typeof n.props.id === 'string') ids.push(n.props.id)
    const kids = n.props && n.props.children
    if (Array.isArray(kids)) kids.forEach(walkId)
    else if (kids && typeof kids === 'object') walkId(kids)
  }
  walkId(t2)
  check('渲染出的面板里真的有九个锚点 id', groups.every((g) => ids.indexOf('__dssm_group_' + g) !== -1), ids.join(','))

  /* 底部操作条固定在视口内：滚到哪都能点到「保存」 */
  check('操作条用了 sticky 固定', /__dssm_actionsSticky/.test(code) && /position:sticky/.test(code))
  check('sticky 贴在底部', /__dssm_actionsSticky\{[^}]*bottom:/.test(code))
  check('有未保存状态提示', /__dssm_dirty/.test(code) && /未保存/.test(code))
  check('「立即预览」也在底部操作条里（和保存并排）', /__dssm_actionsSticky[\s\S]{0,400}立即预览/.test(code))
  check('预览说明也并进操作条，明确包含未保存草稿', /__dssm_barHint/.test(code) && /立即预览会按当前草稿重播（包括尚未保存的改动）/.test(code))
  check('配置文件路径也在操作条里', /__dssm_barFile/.test(code) && /配置文件：/.test(code))
  check('改动置 dirty、保存/恢复/放弃都会清除', /setDirty\(true\)/.test(code) && (code.match(/setDirty\(false\)/g) || []).length >= 3, String((code.match(/setDirty\(false\)/g) || []).length))
}

console.log('\n[11] 唱片特效设置（终幕全息黑胶）')
{
  const t = renderPanel()
  const labels = []
  const collect = (n) => {
    if (!n || typeof n !== 'object') return
    if (n.props && typeof n.props.label === 'string') labels.push(n.props.label)
    if (n.props && typeof n.props.children === 'string') labels.push(n.props.children)
    const kids = n.props && n.props.children
    if (Array.isArray(kids)) kids.forEach(collect)
    else if (kids && typeof kids === 'object') collect(kids)
  }
  collect(t)
  check('有独立「唱片特效（终幕全息黑胶）」分组', labels.some((l) => l.indexOf('唱片特效（终幕全息黑胶）') !== -1))
  check('十个唱片控件齐全：透明度 / 尺寸 / X 偏移 / Y 偏移 / 景深 Z / 线条透明度 / 转速 / 唱纹 / 掠光 / 辉光', ['唱片透明度', '唱片尺寸', '唱片 X 偏移', '唱片 Y 偏移', '唱片景深 Z', '线条透明度', '唱片转速', '唱纹强度', '全息掠光', '辉光强度'].every((k) => labels.includes(k)), labels.filter((l) => l.indexOf('唱片') !== -1 || l.indexOf('线条') !== -1 || l.indexOf('唱纹') !== -1 || l.indexOf('掠光') !== -1 || l.indexOf('辉光') !== -1).join('|'))
  check('FALLBACK 含 10 个唱片字段且默认值正确', ['vinylOpacity: 1', 'vinylSize: 1', 'vinylLineOpacity: 1', 'vinylSpin: 1', 'vinylGroove: 1', 'vinylGloss: 1', 'vinylGlow: 1', 'vinylX: 0', 'vinylY: 0', 'vinylZ: 0'].every((k) => code.includes(k)))
  check('面板草稿绑定 10 个字段并写入 set()', ['set(\'vinylOpacity\'', 'set(\'vinylSize\'', 'set(\'vinylLineOpacity\'', 'set(\'vinylSpin\'', 'set(\'vinylGroove\'', 'set(\'vinylGloss\'', 'set(\'vinylGlow\'', 'set(\'vinylX\'', 'set(\'vinylY\'', 'set(\'vinylZ\''].every((k) => code.includes(k)))
  const ranges = []
  const findRange = (n) => {
    if (!n || typeof n !== 'object') return
    if (n.props && typeof n.props.max === 'number' && typeof n.props.min === 'number') ranges.push(n.props)
    const kids = n.props && n.props.children
    if (Array.isArray(kids)) kids.forEach(findRange)
    else if (kids && typeof kids === 'object') findRange(kids)
  }
  findRange(t)
  check('透明度 0–1 / 尺寸 0–2（步进 0.01）/ 转速 0–3 / 唱纹 0–2 / 掠光 0–2 / 辉光 0–3',
    ranges.some((r) => r.min === 0 && r.max === 1 && r.step === 0.05 && r.value === 1) &&
    ranges.some((r) => r.min === 0 && r.max === 2 && r.step === 0.01 && r.value === 1) &&
    ranges.filter((r) => r.min === 0 && r.max === 3 && r.step === 0.05 && r.value === 1).length >= 2 &&
    ranges.filter((r) => r.min === 0 && r.max === 2 && r.step === 0.05 && r.value === 1).length >= 2,
    ranges.map((r) => r.min + '–' + r.max + '@' + r.step + '=' + r.value).join('; '))
  check('唱片 X/Y/Z 偏移范围 -100–100 / -100–100 / -400–400，尺寸与偏移支持手输数字', ranges.filter((r) => r.min === -100 && r.max === 100 && r.step === 1 && r.value === 0).length >= 2 && ranges.some((r) => r.min === -400 && r.max === 400 && r.step === 1 && r.value === 0) && code.includes("type: 'number'") && code.includes('editable: true') && code.includes('fromInput: (v) => Math.round(v) / 100') && code.includes('inputMax: 200'))
  check('目录新增「唱片特效」入口', code.includes("['vinyl', '唱片特效']"))
}

console.log('\n[11b] 界面特效设置（漂浮字符 / 色散 / 扫描线 / 背景纹理 / 终幕铭牌）')
{
  const t = renderPanel()
  const labels = []
  const collect = (n) => {
    if (!n || typeof n !== 'object') return
    if (n.props && typeof n.props.label === 'string') labels.push(n.props.label)
    if (n.props && typeof n.props.children === 'string') labels.push(n.props.children)
    const kids = n.props && n.props.children
    if (Array.isArray(kids)) kids.forEach(collect)
    else if (kids && typeof kids === 'object') collect(kids)
  }
  collect(t)
  check('有独立「界面特效」分组与目录入口', labels.includes('界面特效') && code.includes("['fx', '界面特效']"))
  check('五个特效控件齐全：环境字符开关与强度 / 故障色散 / 扫描线 / 背景纹理 / 终幕铭牌',
    labels.some((l) => l.indexOf('环境漂浮字符（01 / ♪ / ♫ / 39）') !== -1) && labels.includes('环境字符强度') &&
    labels.includes('故障色散强度') && labels.includes('扫描线强度') && labels.includes('背景纹理强度') &&
    labels.includes('终幕 MIKU 声音铭牌'),
    labels.filter((l) => /环境|故障色散|扫描线|背景纹理|MIKU 声音铭牌/.test(l)).join('|'))
  check('FALLBACK 含 6 个新特效字段且默认值正确', ['ambient: true', 'ambientIntensity: 1', 'glitchStrength: 1', 'scanlineStrength: 1', 'backdropStrength: 1', 'welcomeSign: true'].every((k) => code.includes(k)))
  check('面板草稿绑定 6 个字段并写入 set()', ["set('ambient'", "set('ambientIntensity'", "set('glitchStrength'", "set('scanlineStrength'", "set('backdropStrength'", "set('welcomeSign'"].every((k) => code.includes(k)))
  check('导入白名单新增四组区间（0–2 / 0–2 / 0–1 / 0–1）', /ambientIntensity: \[0, 2\]/.test(code) && /glitchStrength: \[0, 2\]/.test(code) && /scanlineStrength: \[0, 1\]/.test(code) && /backdropStrength: \[0, 1\]/.test(code))
}

console.log('\n[12] 一键导出 / 导入参数（设置面板）')
{
  let t = renderPanel()
  const exportBtn = find(t, (n) => n.type === 'button' && n.props.children === '导出参数')
  const importBtn = find(t, (n) => n.type === 'button' && n.props.children === '导入参数')
  check('底部操作条渲染出「导出参数」/「导入参数」按钮', !!exportBtn && !!importBtn)
  exportBtn.props.onClick()
  const dl = downloads[downloads.length - 1]
  const blob = blobs[blobs.length - 1]
  const payload = JSON.parse(blob.parts[0])
  check('导出下载 JSON 信封（settings-config / schema 1）并移除临时链接触发', dl && dl.download === 'dsh-startup-screen-miku-config.json' && dl.href.indexOf('blob:') === 0 && dl.anchor._removed === true && blob.type === 'application/json' && payload.plugin === 'dsh-startup-screen-miku' && payload.kind === 'settings-config' && payload.schema === 1 && payload.exportedAt && payload.config && payload.config.identity === 'JOYCE MOORE', JSON.stringify(payload).slice(0, 160))
  t = renderPanel()
  check('导出后提示明确仍需保存', JSON.stringify(t).includes('已导出当前草稿参数'))

  const inputsBefore = createdInputs.length
  importBtn.props.onClick()
  const input = createdInputs[createdInputs.length - 1]
  check('导入按钮创建 .json 文件选择器并触发选择', createdInputs.length === inputsBefore + 1 && input.tag === 'input' && input.type === 'file' && String(input.accept).includes('.json'))
  const postsBeforeImport = requests.filter((r) => r.init && r.init.method === 'POST').length
  input.files = [{
    text: () => Promise.resolve(JSON.stringify({
      plugin: 'dsh-startup-screen-miku', kind: 'settings-config', schema: 1,
      config: {
        identity: 'IMPORTED', identityId: 'X'.repeat(99), speed: 99, vinylSize: -3,
        theme: 'bogus', accent: 'not-color', allowSkip: false,
        ambient: false, ambientIntensity: 99, glitchStrength: -2, scanlineStrength: 0.4,
        backdropStrength: 0.4, welcomeSign: false,
        voicePool: ['zh', 'bad', 'zh'], voiceRandomSlots: ['ja', '?', 'en', '?', '?', 'zh']
      }
    }))
  }]
  input._listeners.change.call(input)
  await flush(); await flush(); await flush()
  t = renderPanel()
  check('导入后回填草稿并标记未保存（不自动 POST 落盘）',
    !!find(t, (n) => n.type === 'input' && n.props.type === 'text' && n.props.value === 'IMPORTED') &&
    JSON.stringify(t).includes('未保存') && JSON.stringify(t).includes('已导入参数到草稿') &&
    requests.filter((r) => r.init && r.init.method === 'POST').length === postsBeforeImport)
  const exportBtn2 = find(t, (n) => n.type === 'button' && n.props.children === '导出参数')
  exportBtn2.props.onClick()
  const imported = JSON.parse(blobs[blobs.length - 1].parts[0]).config
  check('导入校验：区间夹取 / 枚举与颜色回退 / 文本截断 64 / 随机池去重',
    imported.identity === 'IMPORTED' && imported.speed === 3 && imported.vinylSize === 0 &&
    imported.theme === 'light' && imported.accent === '#39c5bb' && imported.allowSkip === false &&
    imported.identityId.length === 64 && JSON.stringify(imported.voicePool) === '["zh"]' &&
    JSON.stringify(imported.voiceRandomSlots) === '["ja","?","en","?","?","zh"]' &&
    imported.glass === false && imported.paletteRevision === 2,
    JSON.stringify({ speed: imported.speed, size: imported.vinylSize, theme: imported.theme, accent: imported.accent, idLen: imported.identityId.length, pool: imported.voicePool }))
  check('导入校验：界面特效区间夹取 / 开关布尔校验',
    imported.ambient === false && imported.ambientIntensity === 2 && imported.glitchStrength === 0 &&
    imported.scanlineStrength === 0.4 && imported.backdropStrength === 0.4 && imported.welcomeSign === false,
    JSON.stringify({ ambient: imported.ambient, ai: imported.ambientIntensity, gs: imported.glitchStrength, ss: imported.scanlineStrength, bs: imported.backdropStrength, ws: imported.welcomeSign }))

  const importBtn2 = find(t, (n) => n.type === 'button' && n.props.children === '导入参数')
  importBtn2.props.onClick()
  const badInput = createdInputs[createdInputs.length - 1]
  badInput.files = [{ text: () => Promise.resolve('{oops') }]
  badInput._listeners.change.call(badInput)
  await flush(); await flush()
  t = renderPanel()
  check('坏 JSON 给出错误提示且不破坏草稿', JSON.stringify(t).includes('导入失败：JSON 解析失败') && !!find(t, (n) => n.type === 'input' && n.props.type === 'text' && n.props.value === 'IMPORTED'))

  const importBtn3 = find(t, (n) => n.type === 'button' && n.props.children === '导入参数')
  importBtn3.props.onClick()
  const wrongInput = createdInputs[createdInputs.length - 1]
  wrongInput.files = [{ text: () => Promise.resolve(JSON.stringify({ plugin: 'other-plugin', config: { identity: 'NOPE' } })) }]
  wrongInput._listeners.change.call(wrongInput)
  await flush(); await flush()
  t = renderPanel()
  check('拒绝其他插件参数文件', JSON.stringify(t).includes('导入失败：不是本插件的参数文件') && !!find(t, (n) => n.type === 'input' && n.props.type === 'text' && n.props.value === 'IMPORTED'))
}

console.log('\n============================')
console.log(`  通过 ${pass} / 失败 ${fail}`)
console.log('============================\n')
process.exit(fail === 0 ? 0 : 1)
