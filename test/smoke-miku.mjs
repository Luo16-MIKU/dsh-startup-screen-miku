/* ============================================================================
 * Miku Edition 回归测试 —— 不启动浏览器、不改动真实 DSH 配置。
 * 覆盖：原版底板与纯代码标记 / 无视频资源 / 初音配色与旧版默认色迁移 / 三连跳过护栏。
 * 用法：node test/smoke-miku.mjs
 * ========================================================================== */
import { EventEmitter } from 'node:events'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
let pass = 0
let fail = 0
function check(label, ok, extra) {
  if (ok) { pass++; console.log('  ok   ' + label) }
  else { fail++; console.log('  FAIL ' + label + (extra !== undefined ? '  -> ' + extra : '')) }
}
const read = rel => fs.readFileSync(path.join(ROOT, rel), 'utf8')

/* ── 临时配置目录：只写系统临时目录，结束后删除 ─────────────────────────── */
const HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-startup-miku-'))
const CONFIG = path.join(HOME, 'dsh-startup.json')
const previousHome = process.env.DSH_HOME
process.env.DSH_HOME = HOME
const ROUTES = new Map()
const ctx = {
  webServer: {
    register(route) {
      if (ROUTES.has(route.path)) throw new Error('duplicate route ' + route.path)
      ROUTES.set(route.path, route)
      return () => ROUTES.delete(route.path)
    },
    tapIndex() { return () => {} },
  },
  get() { return undefined },
  effect(fn) { const d = fn(); return () => { if (typeof d === 'function') d() } },
}
class Req extends EventEmitter {
  constructor(method, body) {
    super(); this.method = method; this.url = '/dsh-startup/config'; this.headers = { host: '127.0.0.1' }
    process.nextTick(() => { if (body !== undefined) this.emit('data', Buffer.from(body)); this.emit('end') })
  }
}
async function config(method = 'GET', patch) {
  const res = { statusCode: 0, headers: {}, body: '', writeHead(c, h) { this.statusCode = c; this.headers = h || {}; return this }, end(b) { this.body = b === undefined ? '' : Buffer.from(b).toString('utf8') } }
  await ROUTES.get('/dsh-startup/config').handler(new Req(method, patch === undefined ? undefined : JSON.stringify(patch.action === 'reset' ? patch : { patch })), res)
  if (res.statusCode !== 200) throw new Error('config route ' + res.statusCode + ': ' + res.body)
  return JSON.parse(res.body)
}

const hostPlugin = await import(new URL('../lib/index.js', import.meta.url).href)
ROUTES.clear()
hostPlugin.apply(ctx)

try {
  console.log('\n[1] 源码身份 / 原版底板 / 纯代码素材边界')
  const pkg = JSON.parse(read('package.json'))
  const js = read('lib/splash.js')
  const css = read('lib/splash.css')
  const client = read('lib/client.js')
  check('版本为 Miku Edition 预发布版本', pkg.version === '1.4.0-miku.1', pkg.version)
  check('仓库指向 personal fork', pkg.repository.url === 'git+https://github.com/Luo16-MIKU/dsh-startup-screen.git', pkg.repository.url)
  check('保留原作者并署名 fork 维护者', pkg.author === '沈宏宏' && pkg.contributors.includes('Luo16-MIKU'))
  check('原有暖白档案底板 / 鲸鱼角色 / 六幕关键词保留在 CSS', ['.dsu-plate', '.dsu-logo', '.dsu-reticle', '.dsu-welcome', '.dsu-miku-id'].every(s => css.includes(s)))
  const files = []
  ;(function walk(dir) { for (const e of fs.readdirSync(dir, { withFileTypes: true })) { if (e.name === '.git' || e.name === 'node_modules') continue; const p = path.join(dir, e.name); e.isDirectory() ? walk(p) : files.push(path.relative(ROOT, p)) } })(ROOT)
  check('仓库不存在视频 / GIF 资源', files.every(f => !/\.(mp4|m4v|webm|mov|mkv|avi|flv|wmv|gif)$/i.test(f)), files.filter(f => /\.(mp4|webm|mov|gif)$/i.test(f)).join(', '))
  check('运行时不加载视频或新图片资源', !/<video\b|createElement\(['"]video|\.(mp4|webm|mov|png|jpe?g|webp|gif|svg)['"`)]/i.test(js + '\n' + css + '\n' + client))
  check('运行时不引入外部字体 / 图片 URL', !/url\s*\(\s*['"]?https?:/i.test(css))
  check('音效仍只有原版素材目录内的 mp3', fs.readdirSync(path.join(ROOT, 'lib/assets')).every(f => f.endsWith('.mp3')) && fs.readdirSync(path.join(ROOT, 'lib/assets')).length === 8)

  console.log('\n[2] 初音元素由 DOM / CSS / SVG 代码绘制')
  check('DOM 有声纹铭牌 HATSUNE MIKU + 01', js.includes('class="dsu-miku-id"') && js.includes('class="dsu-miku-id-num">01') && js.includes('HATSUNE MIKU'))
  check('原版 SVG 准星改为初音青 / 玫红双环与玫红副色点', js.includes("i === 1 ? 'dsu-dot-o dsu-dot-pink' : 'dsu-dot-o'") && css.includes('.dsu-reticle .dsu-ring-b') && css.includes('.dsu-reticle .dsu-dot-o.dsu-dot-pink'))
  check('开场声纹线与终幕声波均存在', js.includes('VOCAL LINK 01') && js.includes('dsu-miku-sign-name') && js.includes('dsu-miku-wave'))
  check('终幕声波由 JS 创建 21 根纯 CSS 柱', /var heights = \[30, 52, 44, 78, 62, 100, 72, 46, 84, 54, 36, 58, 88, 64, 96, 70, 48, 80, 40, 56, 28\]/.test(js) && js.includes("var bar = el('i')") && js.includes('ui.mikuWave.appendChild(bar)'))
  const def = await config()
  check('默认主题色 = 初音青 #39c5bb', def.config.accent === '#39c5bb' && def.defaults.accent === '#39c5bb', def.config.accent)
  check('默认故障双色 = 玫红 / 天青', def.config.glitchA === '#ff4fa3' && def.config.glitchB === '#00a6c4', def.config.glitchA + ' / ' + def.config.glitchB)
  check('调色板修订号写入默认配置', def.defaults.paletteRevision === 2)
  check('界面文案同步为 Miku 主题标签', client.includes('浅色 · 暖白档案底板（初音青舞台灯）') && client.includes('深色 · 暗夜声库底板（霓虹声纹）'))

  console.log('\n[3] 旧版出厂橙色迁移（只迁移一次，保留自定义）')
  fs.writeFileSync(CONFIG, JSON.stringify({ accent: '#ff7500', glitchA: '#ff3b30', glitchB: '#2971b8', identity: 'OLD ORANGE' }), 'utf8')
  let got = await config()
  check('旧默认橙 / 红 / 蓝 → 初音青 / 玫红 / 天青', got.config.accent === '#39c5bb' && got.config.glitchA === '#ff4fa3' && got.config.glitchB === '#00a6c4')
  check('迁移视为修订 2 且保留旧身份', got.config.paletteRevision === 2 && got.config.identity === 'OLD ORANGE')
  got = await config('POST', { identity: 'MIKU FAN' })
  check('保存后修订号落盘', got.config.paletteRevision === 2 && got.config.identity === 'MIKU FAN')
  got = await config('POST', { accent: '#ff7500' })
  check('迁移后用户主动选回橙色会被保留', got.config.accent === '#ff7500' && got.config.paletteRevision === 2, got.config.accent)
  fs.writeFileSync(CONFIG, JSON.stringify({ accent: '#123456', glitchA: '#abcdef', glitchB: '#654321' }), 'utf8')
  got = await config()
  check('旧配置里的非出厂自定义颜色不被覆盖', got.config.accent === '#123456' && got.config.glitchA === '#abcdef' && got.config.glitchB === '#654321')
  got = await config('POST', { action: 'reset' })
  check('恢复默认回到初音主题', got.config.accent === '#39c5bb' && got.config.glitchA === '#ff4fa3' && got.config.glitchB === '#00a6c4')

  console.log('\n[4] 三连跳过的静态护栏')
  check('节奏参数明确为 3 次 / 1200ms 滑动窗口', /var RAPID_SKIP = \{ presses: 3, windowMs: 1200 \}/.test(js))
  check('忽略长按 repeat / 输入法组合 / 修饰键', js.includes("e.repeat || e.isComposing || e.ctrlKey || e.altKey || e.metaKey"))
  check('跳过仅在两段交互等待已武装且 allowSkip 开启时生效', js.includes('if (!C.allowSkip || !miku.armed || finished || skipped) return'))
  check('第三次达到阈值直接 requestSkip()', /if \(n >= RAPID_SKIP\.presses\)[\s\S]{0,240}requestSkip\(\)/.test(js))
  check('鼠标点击只触发节奏电位，不计入三连', /function onClick\(e\) \{ e\.preventDefault\(\); mikuPulse\(\); fin\(\) \}/.test(js))
  check('完成 / 清理时移除键盘监听并清定时器', js.includes("document.removeEventListener('keydown', onMikuRapidKey, true)") && js.includes('cleanupMikuRapid()'))
  check('提示文案说明 Enter / Space 快速连按三次', js.includes('快速连按 <kbd>×3</kbd> 立即跳过'))

  console.log('\n============================')
  console.log('  passed ' + pass + ' / failed ' + fail)
  console.log('============================\n')
  process.exitCode = fail === 0 ? 0 : 1
} finally {
  fs.rmSync(HOME, { recursive: true, force: true })
  if (previousHome === undefined) delete process.env.DSH_HOME
  else process.env.DSH_HOME = previousHome
}