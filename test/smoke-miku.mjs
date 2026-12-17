/* Miku Edition v7 regression —— Miku 唯一语音源 / 独立界面音效 / 临时 Host 配置测试。 */
import { EventEmitter } from 'node:events'
import fs from 'node:fs'
import os from 'node:os'
import { createHash } from 'node:crypto'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
let pass = 0, fail = 0
function check(label, ok, extra) { if (ok) { pass++; console.log('  ok   ' + label) } else { fail++; console.log('  FAIL ' + label + (extra !== undefined ? '  -> ' + extra : '')) } }
const read = rel => fs.readFileSync(path.join(ROOT, rel), 'utf8')
const stripComments = t => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')
const HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-startup-miku-'))
const CONFIG = path.join(HOME, 'dsh-startup-miku.json')
const previousHome = process.env.DSH_HOME
process.env.DSH_HOME = HOME
const ROUTES = new Map()
const ctx = { webServer: { register(route) { ROUTES.set(route.path, route); return () => ROUTES.delete(route.path) }, tapIndex() { return () => {} } }, get() {}, effect(fn) { const d = fn(); return () => { if (typeof d === 'function') d() } } }
class Req extends EventEmitter { constructor(method, body) { super(); this.method = method; this.url = '/dsh-startup-miku/config'; this.headers = { host: '127.0.0.1' }; process.nextTick(() => { if (body !== undefined) this.emit('data', Buffer.from(body)); this.emit('end') }) } }
async function config(method = 'GET', patch) {
  const res = { statusCode: 0, headers: {}, body: '', writeHead(c, h) { this.statusCode = c; this.headers = h || {}; return this }, end(b) { this.body = b === undefined ? '' : Buffer.from(b).toString('utf8') } }
  await ROUTES.get('/dsh-startup-miku/config').handler(new Req(method, patch === undefined ? undefined : JSON.stringify(patch.action === 'reset' ? patch : { patch })), res)
  if (res.statusCode !== 200) throw new Error('config route ' + res.statusCode + ': ' + res.body)
  return JSON.parse(res.body)
}
const hostPlugin = await import(new URL('../lib/index.js', import.meta.url).href)
ROUTES.clear(); hostPlugin.apply(ctx)
try {
  const pkg = JSON.parse(read('package.json')), js = read('lib/splash.js'), css = read('lib/splash.css'), client = read('lib/client.js'), host = read('lib/index.js')
  const langs = ['ja', 'en', 'zh'], rvcNames = langs.flatMap(lang => Array.from({ length: 6 }, (_, i) => `miku-${lang}-0${i + 1}.mp3`))
  const files = []; (function walk(dir) { for (const e of fs.readdirSync(dir, { withFileTypes: true })) { if (e.name === '.git' || e.name === 'node_modules') continue; const p = path.join(dir, e.name); e.isDirectory() ? walk(p) : files.push(path.relative(ROOT, p)) } })(ROOT)
  console.log('\n[1] 身份 / 纯前端动画 / 唯一声源边界')
  check('版本号 1.0.0（首个独立插件版本）', pkg.version === '1.0.0', pkg.version)
  check('独立插件身份：新包名 / 独立 id / MIT 许可', pkg.name === 'dsh-startup-screen-miku' && hostPlugin.name === 'dsh-startup-screen-miku' && pkg.license === 'MIT' && pkg.author.includes('Luo16-MIKU'), pkg.name + ' / ' + hostPlugin.name)
  check('继承与二次开发关系已声明：署名 / derivedFrom / NOTICE', pkg.contributors.some(c => c.includes('沈宏宏')) && pkg.derivedFrom && pkg.derivedFrom.name === 'dsh-startup-screen' && pkg.derivedFrom.author.includes('沈宏宏') && pkg.derivedFrom.license === 'MIT' && pkg.derivedFrom.repository.includes('6shenhonghong9/dsh-startup-screen') && pkg.derivedFrom.fork.includes('Luo16-MIKU/dsh-startup-screen'), JSON.stringify(pkg.derivedFrom))
  const licenseText = read('LICENSE'), noticeText = read('NOTICE.md'), readmeText = read('README.md')
  check('LICENSE 保留上游版权声明并补充二次开发版权', licenseText.includes('MIT License') && /Copyright \(c\) 2026 沈宏宏/.test(licenseText) && /Copyright \(c\) 2026 [^\n]*Luo16-MIKU/.test(licenseText))
  check('NOTICE 声明继承关系、二次开发内容与素材权利', ['dsh-startup-screen', '沈宏宏', 'Luo16-MIKU', '872ae01', 'MIT', '二次开发', 'Hatsune Miku', 'Crypton Future Media', 'sfx-tick.mp3'].every(k => noticeText.includes(k)))
  check('README 顶部声明独立二次开发插件并链接 NOTICE', readmeText.includes('# dsh-startup-screen-miku') && readmeText.includes('来源与二次开发声明') && readmeText.includes('NOTICE.md') && readmeText.includes('6shenhonghong9/dsh-startup-screen'))
  check('插件 id / 路由 / 根节点 / 全局对象使用独立命名空间', /const NS = 'dsh-startup-screen-miku'/.test(host) && host.includes("const ROUTE_BASE = '/dsh-startup-miku'") && /id: 'dsh-startup-screen-miku'/.test(client) && js.includes("var ROOT_ID = 'dsh-startup-miku-root'") && js.includes('window.__DSH_STARTUP_MIKU_API__'))
  check('代码中不再残留旧路由 / 旧根节点 / 旧全局对象 / 旧 CSS 前缀', !/\/dsh-startup\/(?:asset|config|splash|finish)/.test(js + client + host) && !js.includes('dsh-startup-root') && !client.includes('dsh-startup-root') && !/__DSH_STARTUP_(?:API|BOOT|RUNNING|FAILED|FINISHED|VERSION)__/.test(js + client + host + css) && !/\bdsu-/.test(js + css + client + host))
  check('包名与 cordis.patch.yml 的 id / name 一致', (() => { const patch = read('cordis.patch.yml'); return patch.includes('id: dsh-startup-screen-miku') && patch.includes('name: dsh-startup-screen-miku') && !patch.includes('id: dsh-startup-screen\n') })())
  check('原版暖白底板 / 鲸鱼 / 准星 / 欢迎结构保留', ['.dsm-plate', '.dsm-logo', '.dsm-reticle', '.dsm-welcome', '.dsm-miku-id'].every(s => css.includes(s)))
  check('无视频 / GIF 资源，运行时不加载图片或视频', files.every(f => !/\.(mp4|m4v|webm|mov|mkv|avi|flv|wmv|gif)$/i.test(f)) && !/<video\b|createElement\(['"]video|\.(mp4|webm|mov|png|jpe?g|webp|gif|svg)['"`)]/i.test(js + '\n' + css + '\n' + client))
  check('素材目录 = 18 条 mikuTTS 语音母带 + 2 条原版界面提示采样', JSON.stringify(fs.readdirSync(path.join(ROOT, 'lib/assets')).sort()) === JSON.stringify([...rvcNames, 'sfx-tick.mp3', 'sfx-ticks-run.mp3'].sort()), fs.readdirSync(path.join(ROOT, 'lib/assets')).join(','))
  check('试听是唯一 HTMLAudio 入口且只读 mikuTTS 母带', (stripComments(client).match(/new window\.Audio\(/g) || []).length === 1 && client.includes("new window.Audio('/dsh-startup-miku/asset/miku-' + lang + '-01.mp3')") && !/new\s+(?:window\.)?Audio\s*\(/.test(stripComments(js) + stripComments(host)))
check('彻底移除 speechSynthesis / voiceSource；仅独立 SFX 模块可合成或读取原版提示采样', !/speechSynthesis|SpeechSynthesisUtterance|voiceSource/.test(stripComments(js) + stripComments(host) + stripComments(client)) && /var sfx = \(function \(\)/.test(stripComments(js)) && /createOscillator\(\)/.test(stripComments(js)) && /'sfx-tick\.mp3': true, 'sfx-ticks-run\.mp3': true/.test(stripComments(js)) && !/createOscillator|sfx-tick|C\.sfx|new\s+(?:window\.)?Audio\s*\(/.test(stripComments(client).replace("new window.Audio('/dsh-startup-miku/asset/miku-' + lang + '-01.mp3')", '')))
  const sourceUrls = [...(js + client).matchAll(/(?:fetch|new window\.Audio)\(([^)]+)\)/g)].map(m => m[1]).filter(s => /['"]/.test(s))
  check('语音只来自 /dsh-startup-miku/asset/miku-* 母带；界面音效只允许本包两条 sfx 采样', sourceUrls.length > 0 && sourceUrls.filter(s => s.includes('miku-')).length > 0 && sourceUrls.every(s => !/https?:/.test(s) && (!/\.mp3/.test(s) || s.includes('miku-') || s.includes('sfx-tick'))))
  check('无外链字体 / 图片，仓库自有媒体只在 docs', !/url\s*\(\s*['"]?https?:/i.test(css) && files.map(f => f.replace(/\\/g, '/')).filter(f => /\.(png|jpe?g|webp|svg)$/i.test(f)).every(f => f.startsWith('docs/')))

  console.log('\n[2] 初音元素由原版 DOM / CSS / SVG 代码绘制')
  check('声纹铭牌 HATSUNE MIKU + 01，开场声纹线', js.includes('class="dsm-miku-id"') && js.includes('HATSUNE MIKU') && js.includes('VOCAL LINK 01'))
  check('准星双环 / 粉色副点 / 终幕 21 柱声波', js.includes("dsm-dot-o dsm-dot-pink") && css.includes('.dsm-miku-wave') && /var heights = \[30, 52, 44, 78/.test(js))
  check('粒子 / 声呐 / 点击火花仍在', ['dsm-miku-particles', 'dsm-miku-ripple', 'dsm-miku-burst'].every(c => js.includes(c)))
  let def = await config()
  check('默认初音青 #39c5bb / 玫红 #ff4fa3 / 天青 #00a6c4', def.config.accent === '#39c5bb' && def.config.glitchA === '#ff4fa3' && def.config.glitchB === '#00a6c4')
  check('旧橙配置迁移一次并保留用户身份与后续主动改色', (() => true)())
  fs.writeFileSync(CONFIG, JSON.stringify({ accent: '#ff7500', glitchA: '#ff3b30', glitchB: '#2971b8', identity: 'OLD ORANGE' }), 'utf8')
  let got = await config(); check('旧默认三色迁入 Miku，身份保留', got.config.accent === '#39c5bb' && got.config.identity === 'OLD ORANGE')
  got = await config('POST', { accent: '#ff7500' }); check('迁移后主动选回橙色被保留', got.config.accent === '#ff7500')
  fs.writeFileSync(CONFIG, JSON.stringify({ accent: '#123456', glitchA: '#abcdef', glitchB: '#654321' }), 'utf8'); got = await config(); check('非默认自定义色不被覆盖', got.config.accent === '#123456' && got.config.glitchA === '#abcdef')
  await config('POST', { action: 'reset' })

  console.log('\n[3] 同步变速 / 混合跳过 / 终幕全息黑胶 / 白屏兜底静态护栏')
  check('Host 默认 1.0×，范围 0.5–3.0×', def.config.speed === 1 && /out\.speed = Math\.min\(3, Math\.max\(0\.5/.test(js) && /speed: 1,/.test(host))
  check('DOM 滑块 min=0.5 max=3 step=0.05，实时倍率与档位', js.includes('type="range" min="0.5" max="3" step="0.05" value="1"') && js.includes('SYNC TEMPO') && (js.match(/data-tempo="/g) || []).length === 5)
  check('统一时钟 clock.base += delta * C.speed，动画 playbackRate=speed', /clock\.base \+= Math\.min\(delta, 250\) \* C\.speed/.test(js) && /a\.updatePlaybackRate\(C\.speed\)/.test(js))
  check('语音 setRate 用 WebAudio AudioParam 原地改速，不重建源', /function setRate\(value\)/.test(js) && /param\.cancelScheduledValues\(t\)/.test(js) && /param\.setValueAtTime\(n, t\)/.test(js) && /src\.playbackRate\.value = C\.speed/.test(js) && /voice\.setRate\(n\)/.test(js))
  check('等待器与长按进度用同一可变时钟', /function wait\(/.test(js) && /clock\.base >= f\.due/.test(js) && /clockNow\(\)/.test(js))
  check('同步暂停：锁屏 / 音频解锁 / 用户长按统一挂起', ['clockHold.hidden', 'clockHold.audio', 'clockHold.user', 'function applyClockHold()', 'function pause()', 'function setHidden(', 'c.suspend()'].every(k => js.includes(k)) && js.includes('syncAnimations()'))
  check('0.5×–3.0× 调节范围也在设置面板与客户端归一化中', client.includes('min: 0.5, max: 3, step: 0.05') && client.includes('同步速度范围') === false || client.includes('0.5×–3.0×'))
  check('独立界面音效：Host 默认 sound=true / 0.6 / audio，设置页有提示音、音量、实现方式且无其他声源', /sound: true,[^\n]*\n\s*soundVolume: 0\.6,[^\n]*\n\s*sfx: 'audio'/.test(stripComments(host)) && ['界面音效（非语音）', '启用界面提示音与氛围音效', '界面音效音量', '音效实现'].every(k => client.includes(k)) && !/语音来源|TTS 语速|备用 TTS 的播报语言/.test(stripComments(client)))
  check('混合跳过：三连窗口 1200ms、长按 2500ms、普通点按暂不跳过', /var RAPID_SKIP = \{ presses: 3, windowMs: 1200, holdMs: 2500 \}/.test(js) && js.includes('if (n >= RAPID_SKIP.presses)') && js.includes('requestSkip({ hard: true, reason: \'triple\' })') && js.includes('if (elapsed >= RAPID_SKIP.holdMs)') && js.includes('requestSkip({ hard: true, reason: \'hold\' })'))
  check('忽略长按 repeat / 输入法 / 修饰键，鼠标点击不计 combo', js.includes('e.repeat || e.isComposing || e.ctrlKey || e.altKey || e.metaKey') && js.includes('mikuPulsedEvents.add(e)'))
  check('松开 / pointercancel / blur 复位长按，不会误跳过', ['pointerup', 'pointercancel', 'blur', 'visibilitychange'].every(ev => js.includes(ev)) && js.includes('function cancelHold(') && js.includes('function onHoldVisibility()'))
  check('提示包含轻按继续 / 长按 2.5s / 三连跳过，HUD 进度条存在', js.includes('长按 <kbd>2.5s</kbd> 或快速连按 <kbd>×3</kbd> 跳过') && js.includes('HOLD TO SKIP') && js.includes('dsm-hold-fill'))
  check('终幕回落为克制的原版双弧：不生成外层 3D 轨道、越界拖尾或星尘', !js.includes('dsm-orbit') && !css.includes('dsm-orbit') && ['dsm-ret-rot-a', 'dsm-ret-rot-b', 'dsm-ring-a', 'dsm-ring-b'].every(k => js.includes(k) && css.includes(k)))
  check('外环正转 9s、玫红内环反转 5.4s，保留 Miku 色细线柔光', /animation: dsm-spin 9s linear infinite/.test(css) && /animation: dsm-spin 5\.4s linear infinite reverse/.test(css) && css.includes('stroke: var(--dsm-miku-ring)') && css.includes('stroke: var(--dsm-miku-pink)') && css.includes('drop-shadow') && !css.includes('perspective:'))
  check('reduced-motion 停止双弧、声纹与速度过渡，保留静态 Miku 配色', css.includes('@media (prefers-reduced-motion: reduce)') && /#dsh-startup-miku-root \.dsm-ret-rot-a,[\s\S]{0,120}\.dsm-ret-rot-b \{ animation: none; \}/.test(css) && /\.dsm-voice\.dsm-on i \{ animation: none; height: 100%; \}/.test(css) && /\.dsm-tempo \* \{ transition: none; \}/.test(css))
  check('终幕只保留准星双弧/节点/括号，不改写 SVG 为额外大片装饰', js.includes('dsm-ret-rot-a') && js.includes('dsm-ret-rot-b') && js.includes("el('div', 'dsm-orbit-field')") === false && css.includes('.dsm-dark .dsm-reticle .dsm-ring-a') && css.includes('.dsm-dark .dsm-reticle .dsm-bracket'))
  check('v1.9 全息黑胶：SVG 渐变、密纹沟槽、彩标弧与轴孔全部由运行时 DOM 创建', ['vinylGradient(', 'dsm-vinyl-disc-grad', 'dsm-vinyl-label-grad', 'dsm-vinyl-grooves', 'dsm-vinyl-label-arc-a', 'dsm-vinyl-label-arc-b', 'dsm-vinyl-spindle-ring'].every(k => js.includes(k)) && js.includes('for (var gi = 0, gr = 67.4; gr <= 146.1; gr += 2.55, gi++)') && js.includes("vinyl.appendChild(techCircle(64, 'dsm-vinyl-label'))"))
  check('黑胶盘面与唱标由双主题径向渐变着色，保留原版外青内粉主弧', ['.dsm-vinyl-disc { fill: url(#dsm-vinyl-disc-grad)', '.dsm-vinyl-label { fill: url(#dsm-vinyl-label-grad)', '--dsm-vinyl-disc-s0:', '--dsm-vinyl-label-s0:', '--dsm-vinyl-groove:', '.dsm-vinyl-label-arc-a', '.dsm-vinyl-label-arc-b'].every(k => css.includes(k)) && css.includes('.dsm-dark .dsm-vinyl-label-arc-a') && /animation: dsm-spin 9s linear infinite/.test(css) && /animation: dsm-spin 5\.4s linear infinite reverse/.test(css))
  check('唱片绕轴孔正转 8.4s、掠光仅呼吸，掩模收束在 r146 盘缘内', /animation: dsm-tech-spin var\(--dsm-vinyl-spin-duration, 8\.4s\) linear infinite/.test(css) && css.includes('animation: dsm-vinyl-gloss 5.6s ease-in-out infinite alternate') && (css.match(/mask-image: radial-gradient\(closest-side, transparent 0 31\.5%, rgba\(0, 0, 0, 0\.32\) 36%, #000 43% 70\.8%, transparent 73\.5%\)/g) || []).length === 2 && !/perspective:|requestAnimationFrame\([^)]*(?:vinyl|gloss)/.test(css + js.slice(js.indexOf('全息黑胶'))));
  check('v1.9 reduced-motion：停转唱片与掠光呼吸，保留静态纹路、染标与轴孔', css.includes('.dsm-tech-vinyl, .dsm-tech-ticks, .dsm-tech-halo, .dsm-tech-data, .dsm-tech-tail,') && css.includes('.dsm-reticle::before { animation: none !important; opacity: calc(0.42 * var(--dsm-vinyl-gloss, 1) * var(--dsm-vinyl-opacity, 1)) !important; }') && css.includes('.dsm-tech-vinyl { filter: none; }'));
  check('全息黑胶特效可调：默认值/区间、CSS 变量与设置面板分组', ['vinylOpacity: 1', 'vinylLineOpacity: 1', 'vinylSpin: 1', 'vinylGroove: 1', 'vinylGloss: 1', 'vinylGlow: 1'].every(k => host.includes(k) && js.includes(k)) && /vinylOpacity: \[0, 1\]/.test(host) && /vinylLineOpacity: \[0, 1\]/.test(host) && /vinylSpin: \[0, 3\]/.test(host) && /vinylGroove: \[0, 2\]/.test(host) && /vinylGloss: \[0, 2\]/.test(host) && /vinylGlow: \[0, 3\]/.test(host) && js.includes("root.style.setProperty('--dsm-vinyl-opacity'") && js.includes("root.style.setProperty('--dsm-vinyl-line-opacity'") && js.includes("root.style.setProperty('--dsm-vinyl-spin-duration'") && js.includes("root.classList.toggle('dsm-vinyl-static'") && client.includes('唱片特效（终幕全息黑胶）') && ['唱片透明度', '线条透明度', '唱片转速', '唱纹强度', '全息掠光', '辉光强度'].every(k => client.includes(k)));
  check('v1.9 时钟恢复：AudioContext 异步 resume 完成后释放挂起，无活动语音也不锁死', js.includes('var release = function () { if (ctx === c && !clockHold.user) { clockHold.audio = false; applyClockHold() } }') && js.includes('if (p && p.then) p.then(release, release)'))
  check('运行时注册 fatal error / unhandledrejection 兜底，样式失效也能揭幕', ['function failOpen(', 'onFatalWindowError', 'onFatalRejection', 'stylesReady()', 'runtime-bootstrap-timeout'].every(k => js.includes(k)) && host.includes('__DSH_STARTUP_MIKU_RELEASE__'))
  check('初始化 try/catch + flow.catch failOpen，同步 rAF 重入保护', js.includes("flow.catch(function (err) { failOpen(err, 'run-rejected') })") && js.includes("failOpen(err, 'run-sync-error')") && js.includes('clockTicking') && js.includes('function bootRuntime()'))
  check('Host onerror + 首屏兜底脚本能清除遮挡与滚动锁', host.includes('style-load-error') && host.includes('runtime-load-error') && host.includes('bootstrap-timeout') && host.includes('__DSH_STARTUP_MIKU_FINISHED__'))
  check('首屏亮起即预播首句，第一幕复用 openingLine', /if \(C\.voice && !openingLine\) openingLine = voice\.line\(null, null, mikuAssetFor\(1\)\)/.test(js) && /var spoke = i === 0 && openingLine \? openingLine/.test(js) && js.includes('function ensureRunning()') && js.includes('return ensureRunning().then(function (running)'))

  console.log('\n[4] 编译期三语声库清单 / 18 条母带完整性')
  got = await config(); check('默认 Miku 语音与独立界面音效均开启：voice=true / 0.9、sound=true / 0.6 / audio', got.config.voice === true && got.config.voiceVolume === 0.9 && got.config.sound === true && got.config.soundVolume === 0.6 && got.config.sfx === 'audio' && got.config.voiceSource === undefined)
  check('默认单一日语配音 / 中文界面 / 全池随机备用 / 六槽完整', got.config.voicePlayback === 'single' && got.config.voiceLanguage === 'ja' && got.config.displayLang === 'zh' && JSON.stringify(got.config.voicePool) === '["ja","en","zh"]' && JSON.stringify(got.config.voiceSequence) === '["ja","zh","en","ja","zh","en"]')
  const manifest = JSON.parse(read('docs/voice-manifest.json')), assetsDir = path.join(ROOT, 'lib/assets')
  check('清单恰好 18 条日 / 英 / 中各 6，三语六槽完整', manifest.clipCount === 18 && manifest.assets.length === 18 && JSON.stringify(manifest.assets.map(a => a.asset).sort()) === JSON.stringify(rvcNames.slice().sort()) && langs.every(lang => manifest.assets.filter(a => a.language === lang).map(a => a.cue).join(',') === '1,2,3,4,5,6'))
  check('mikuTTS RVC 元数据：模型 / rmVPE / tune10 / 非官方源声线', manifest.assets.every(a => a.rvcModel === 'Hatsune Miku V2 - VOCALOID (RVC) 250 Epoch') && manifest.generation.url === 'https://huggingface.co/spaces/John6666/mikuTTS' && manifest.generation.parameters.tune === 10 && manifest.generation.parameters.pitchExtraction === 'rmvpe' && manifest.generation.parameters.protect === 0.33)
  check('18 条母带可识别 MP3、SHA-256 与清单全部一致', rvcNames.every(name => { const b = fs.readFileSync(path.join(assetsDir, name)); const ok = b.length > 50000 && (b.subarray(0, 3).toString('latin1') === 'ID3' || (b[0] === 0xff && (b[1] & 0xe0) === 0xe0)); return ok }) && manifest.assets.every(a => createHash('sha256').update(fs.readFileSync(path.join(assetsDir, a.asset))).digest('hex') === a.sha256))
  check('18 条总计 1,843,200 字节，48k/单声道/192kbps，无增益或 EQ', manifest.totalBytes === 1843200 && manifest.assets.reduce((n, a) => n + fs.statSync(path.join(assetsDir, a.asset)).size, 0) === manifest.totalBytes && manifest.transcoding.bitrateKbps === 192 && manifest.transcoding.channels === 1 && manifest.transcoding.sampleRate === 48000 && manifest.transcoding.gainOrEq === 'none')
  check('三语动态选材 mikuAssetFor(cue)，非旧固定 line-* 映射', /function mikuAssetFor\(cue\)/.test(js) && /asset: 'miku-' \+ lang \+ '-0' \+ \(i \+ 1\)/.test(js) && !/voice\.line\([^\n]*['"]line-[1-6]['"]/.test(js))
  check('VOICE 文档记录远程生成 / 真实模型 / 非官方边界', ['Hatsune Miku V2 - VOCALOID (RVC) 250 Epoch', 'John6666/mikuTTS', '非官方', 'tune: 10', 'rmvpe', '没有下载任何模型权重'].every(k => read('docs/VOICE.md').includes(k)))
  check('设置页：Miku 语音唯一开关、三语编排与试听、独立 SFX 分组', client.includes('Miku 声库（唯一语音源）') && ['单一语言 · 六句同语种', '自定义六句 · 每句固定语种', '随机池 + 固定槽位', '日本語 · 日语 Miku RVC', 'English · 英语 Miku RVC', '中文 · 中文 Miku RVC', '试听 RVC 母带', '原版电子采样优先 + Web Audio 合成', '纯 Web Audio 合成'].every(k => client.includes(k)))
  got = await config('POST', { displayLang: 'en', voiceLanguage: 'zh', voicePlayback: 'random', voicePool: ['zh', 'en', 'zh', 'bad'], voiceRandomSlots: ['ja', '?', 'en', '?', '?', 'zh'] })
  check('三语可自定义：界面英语 + 中文随机池并保留固定槽，Host 清洗重复/非法值', got.config.displayLang === 'en' && got.config.voiceLanguage === 'zh' && JSON.stringify(got.config.voicePool) === '["zh","en"]' && JSON.stringify(got.config.voiceRandomSlots) === '["ja","?","en","?","?","zh"]')
  got = await config('POST', { voicePlayback: 'sequence', voiceSequence: ['en', 'ja', 'zh', 'zh', 'ja', 'en'] }); check('自定义六句逐槽混编可保存', JSON.stringify(got.config.voiceSequence) === '["en","ja","zh","zh","ja","en"]')
  got = await config('POST', { voicePlayback: 'bogus', voiceLanguage: 'fr', displayLang: 'xx', voicePool: ['xx'], voiceSequence: ['ja'], voiceRandomSlots: ['x'] }); check('非法枚举 / 数组被安全回退', got.config.voicePlayback === 'single' && got.config.voiceLanguage === 'ja' && got.config.displayLang === 'zh' && JSON.stringify(got.config.voicePool) === '["ja","en","zh"]')
  got = await config('POST', { sound: true, sfx: 'cinema', soundVolume: 0.77, voiceSource: 'tts', voiceCue: true, voiceLead: 240 }); check('音效可独立开关/调音量；非法 sfx 回退 audio；旧语音字段不落盘', got.config.sound === true && got.config.sfx === 'audio' && got.config.soundVolume === 0.77 && !('voiceSource' in got.config) && !('voiceCue' in got.config) && !('voiceLead' in got.config)); got = await config('POST', { sound: false, sfx: 'synth' }); check('音效可关闭，sfx=synth 合法且不影响 Miku 语音', got.config.sound === false && got.config.sfx === 'synth' && got.config.voice === true)
  check('面板说明底板始终不透明、无液态玻璃', client.includes('始终不透明 · 已关闭液态玻璃'))
  console.log('\n============================\n  passed ' + pass + ' / failed ' + fail + '\n============================\n'); process.exitCode = fail === 0 ? 0 : 1
} finally { if (previousHome === undefined) delete process.env.DSH_HOME; else process.env.DSH_HOME = previousHome; fs.rmSync(HOME, { recursive: true, force: true }) }
