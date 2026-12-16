/* ============================================================================
 * Miku Edition 回归测试 —— 不启动浏览器、不改动真实 DSH 配置。
 * 覆盖：原版底板与纯代码标记 / 无视频资源 / 初音配色与旧版默认色迁移 / 三连跳过护栏。
 * 用法：node test/smoke-miku.mjs
 * ========================================================================== */
import { EventEmitter } from 'node:events'
import fs from 'node:fs'
import os from 'node:os'
import { createHash } from 'node:crypto'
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
  check('版本为 Miku Edition 预发布版本', pkg.version === '1.4.0-miku.5', pkg.version)
  const langs = ['ja', 'en', 'zh']
  const rvcNames = langs.flatMap(lang => Array.from({ length: 6 }, (_, i) => `miku-${lang}-0${i + 1}.mp3`))
  check('仓库指向 personal fork', pkg.repository.url === 'git+https://github.com/Luo16-MIKU/dsh-startup-screen.git', pkg.repository.url)
  check('保留原作者并署名 fork 维护者', pkg.author === '沈宏宏' && pkg.contributors.includes('Luo16-MIKU'))
  check('原有暖白档案底板 / 鲸鱼角色 / 六幕关键词保留在 CSS', ['.dsu-plate', '.dsu-logo', '.dsu-reticle', '.dsu-welcome', '.dsu-miku-id'].every(s => css.includes(s)))
  const files = []
  ;(function walk(dir) { for (const e of fs.readdirSync(dir, { withFileTypes: true })) { if (e.name === '.git' || e.name === 'node_modules') continue; const p = path.join(dir, e.name); e.isDirectory() ? walk(p) : files.push(path.relative(ROOT, p)) } })(ROOT)
  check('仓库不存在视频 / GIF 资源', files.every(f => !/\.(mp4|m4v|webm|mov|mkv|avi|flv|wmv|gif)$/i.test(f)), files.filter(f => /\.(mp4|webm|mov|gif)$/i.test(f)).join(', '))
  check('运行时不加载视频或新图片资源', !/<video\b|createElement\(['"]video|\.(mp4|webm|mov|png|jpe?g|webp|gif|svg)['"`)]/i.test(js + '\n' + css + '\n' + client))
  check('运行时不引入外部字体 / 图片 URL', !/url\s*\(\s*['"]?https?:/i.test(css))
  check('素材目录仅有 18 条三语 RVC 母带 + 2 条原版界面音效', JSON.stringify(fs.readdirSync(path.join(ROOT, 'lib/assets')).sort()) === JSON.stringify([...rvcNames, 'sfx-tick.mp3', 'sfx-ticks-run.mp3'].sort()))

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
  check('鼠标点击只触发节奏电位，不计入三连', /function onClick\(e\) \{[\s\S]{0,190}mikuPulse\(e\); fin\(\)/.test(js) && js.includes('mikuPulsedEvents.add(e)'))
  check('完成 / 清理时移除键盘监听并清定时器', js.includes("document.removeEventListener('keydown', onMikuRapidKey, true)") && js.includes('cleanupMikuRapid()'))
  check('提示文案说明 Enter / Space 快速连按三次', js.includes('快速连按 <kbd>×3</kbd> 立即跳过'))

  console.log('\n[5] Miku 风格音源与统一不透明界面')
  let gotVoice = await config()
  check('内置声库是默认语音来源（开箱即用）', gotVoice.config.voiceSource === 'asset' && gotVoice.config.voice === true, gotVoice.config.voiceSource)
  check('Host 默认参数与 Miku 版一致', /voiceSource: 'asset'/.test(read('lib/index.js')) && /glass: false/.test(read('lib/index.js')) && /out\.glass = false/.test(read('lib/index.js')))
  const assetsDir = path.join(ROOT, 'lib/assets')
  const manifest = JSON.parse(read('docs/voice-manifest.json'))
  const manifestNames = manifest.assets.map(a => a.asset).sort()
  check('发行清单恰好列出 18 条 RVC 母带（日 / 英 / 中各 6 条）', manifest.clipCount === 18 && manifest.assets.length === 18 && JSON.stringify(manifestNames) === JSON.stringify(rvcNames.slice().sort()))
  check('清单覆盖三语种、六个槽位且文本完整', langs.every(lang => manifest.assets.filter(a => a.language === lang).map(a => a.cue).join(',') === '1,2,3,4,5,6') && manifest.assets.every(a => a.text.trim().length > 0 && a.sourceVoice.endsWith('Neural-Female') && a.rvcModel === 'Hatsune Miku V2 - VOCALOID (RVC) 250 Epoch'))
  check('18 条母带均为可识别的 MP3 文件', rvcNames.every(name => { const b = fs.readFileSync(path.join(assetsDir, name)); return b.length > 50000 && (b.subarray(0, 3).toString('latin1') === 'ID3' || (b[0] === 0xff && (b[1] & 0xe0) === 0xe0)) }))
  check('18 条母带的 SHA-256 与编码清单逐个一致', manifest.assets.every(a => createHash('sha256').update(fs.readFileSync(path.join(assetsDir, a.asset))).digest('hex') === a.sha256))
  check('18 条母带总计 1,843,200 字节，均为 48 kHz / 单声道 / 192 kbps 转码', manifest.totalBytes === 1843200 && manifest.assets.reduce((n, a) => n + fs.statSync(path.join(assetsDir, a.asset)).size, 0) === manifest.totalBytes && manifest.transcoding.bitrateKbps === 192 && manifest.transcoding.channels === 1 && manifest.transcoding.sampleRate === 48000 && manifest.transcoding.gainOrEq === 'none')
  check('母带清单记录远程执行、公开 Space、模型与调声参数', manifest.generation.execution.startsWith('remote public API') && manifest.generation.url === 'https://huggingface.co/spaces/John6666/mikuTTS' && manifest.generation.parameters.tune === 10 && manifest.generation.parameters.pitchExtraction === 'rmvpe' && manifest.generation.parameters.protect === 0.33)
  check('运行时由 mikuAssetFor 动态返回三语 RVC 素材，不再把旧 line-* 传给播放器', /asset: 'miku-' \+ lang \+ '-0' \+ \(i \+ 1\)/.test(js) && /function mikuAssetFor\(cue\)/.test(js) && !/voice\.line\([^\n]*['"]line-[1-6]['"]/.test(js) && /return item \? item\.asset : null/.test(js))
  check('两个原版界面音效未混入声库替换', fs.existsSync(path.join(assetsDir, 'sfx-tick.mp3')) && fs.existsSync(path.join(assetsDir, 'sfx-ticks-run.mp3')))
  const voiceDoc = read('docs/VOICE.md')
  check('机械音色文档写明真实 RVC 模型、三语源声线、远程生成与非官方边界', ['Hatsune Miku V2 - VOCALOID (RVC) 250 Epoch', 'John6666/mikuTTS', 'Nanami', 'Aria', 'Xiaoxiao', '非官方', 'tune: 10', 'rmvpe', '没有下载任何模型权重'].every(k => voiceDoc.includes(k)))
  check('README 如实说明三语机械声库、独立显示语言与自定义编排', ['18', 'RVC', '单一语言', '自定义六句', '随机池', '动画显示语言'].every(k => read('README.md').includes(k)))
  check('设置面板标注默认 RVC 机械声库与备用 TTS 的边界', client.includes('RVC') && client.includes('Miku RVC 机械声库（内置 · 推荐）') && client.includes('系统 TTS（备用 · 非 Miku）'))
  check('Host 不再暴露玻璃默认值 / 范围', !/glassOpacity|glassBlur|glassSaturate|glassBackdropBlur/.test(read('lib/index.js')))
  gotVoice = await config('POST', { glass: true, glassOpacity: 0.4, glassBlur: 24 })
  check('旧版 glass:true 被忽略且不落盘', gotVoice.config.glass === false && gotVoice.config.glassOpacity === undefined && gotVoice.config.glassBlur === undefined, JSON.stringify(gotVoice.config))
  gotVoice = await config('POST', { action: 'reset' })
  check('设置页暴露 Miku 声库并标明 TTS 只是备用', client.includes('Miku RVC 机械声库（内置 · 推荐）') && client.includes('系统 TTS（备用 · 非 Miku）') && client.includes('非官方 Miku 风格近似声库'))
  check('设置页提供 3 种配音编排 / 3 种动画显示语言', ['单一语言 · 六句同语种', '自定义六句 · 每句固定语种', '随机池 + 固定槽位', '简体中文 · 原版排版', 'English · Terminal English', '日本語 · 電子歌姫'].every(k => client.includes(k)))
  check('设置页提供逐句语种、随机池多选、随机槽位与三语试听', ['voiceSequence', 'voiceRandomSlots', 'voicePool', 'toggleVoicePool', 'setVoiceSlot', '试听 RVC 母带', 'previewMikuSample(lang, draft)'].every(k => client.includes(k)) && client.includes("'/dsh-startup/asset/miku-' + lang + '-01.mp3'"))
  check('随机抽签写入的同源计划可在设置页回看实际六槽语种序列', client.includes("MIKU_PLAN_STORE_UI = 'dsh-startup-screen:miku-voice-plan'") && client.includes('function readLastMikuPlan()') && client.includes("id: '__ss_miku_last_plan'") && client.includes('随机抽取结果') && client.includes("names = { ja: '日', en: '英', zh: '中' }") && js.includes("MIKU_PLAN_STORE = 'dsh-startup-screen:miku-voice-plan'") && js.includes('rememberMikuPlan()'))
  check('Host / 运行时默认：单一日语配音、中文界面、全池随机备用、序列与随机槽完整', gotVoice.config.voicePlayback === 'single' && gotVoice.config.voiceLanguage === 'ja' && gotVoice.config.displayLang === 'zh' && JSON.stringify(gotVoice.config.voicePool) === '["ja","en","zh"]' && JSON.stringify(gotVoice.config.voiceSequence) === '["ja","zh","en","ja","zh","en"]' && JSON.stringify(gotVoice.config.voiceRandomSlots) === '["ja","zh","en","?","?","?"]')
  gotVoice = await config('POST', { displayLang: 'en', voiceLanguage: 'zh', voicePlayback: 'random', voicePool: ['zh', 'en', 'zh', 'bad'], voiceRandomSlots: ['ja', '?', 'en', '?', '?', 'zh'] })
  check('保存三语自定义配置：界面英语配中文声库并保留随机池 / 固定槽位', gotVoice.config.displayLang === 'en' && gotVoice.config.voiceLanguage === 'zh' && gotVoice.config.voicePlayback === 'random' && JSON.stringify(gotVoice.config.voicePool) === '["zh","en"]' && JSON.stringify(gotVoice.config.voiceRandomSlots) === '["ja","?","en","?","?","zh"]', JSON.stringify(gotVoice.config.voicePool))
  gotVoice = await config('POST', { voicePlayback: 'sequence', voiceSequence: ['en', 'ja', 'zh', 'zh', 'ja', 'en'] })
  check('保存逐句混编：六槽位固定语种', gotVoice.config.voicePlayback === 'sequence' && JSON.stringify(gotVoice.config.voiceSequence) === '["en","ja","zh","zh","ja","en"]')
  gotVoice = await config('POST', { voicePlayback: 'bogus', voiceLanguage: 'fr', displayLang: 'xx', voicePool: ['xx'], voiceSequence: ['ja', 'ja'], voiceRandomSlots: ['ja', '?', '??'] })
  check('非法枚举 / 数组被 Host 安全回退，不注入任意值', gotVoice.config.voicePlayback === 'single' && gotVoice.config.voiceLanguage === 'ja' && gotVoice.config.displayLang === 'zh' && JSON.stringify(gotVoice.config.voicePool) === '["ja","en","zh"]' && JSON.stringify(gotVoice.config.voiceSequence) === '["ja","zh","en","ja","zh","en"]' && JSON.stringify(gotVoice.config.voiceRandomSlots) === '["ja","zh","en","?","?","?"]')
  gotVoice = await config('POST', { voiceSource: 'tts' })
  check('仍可切回系统 TTS 备用，且不会把显式 TTS 设置误写成 asset', gotVoice.config.voiceSource === 'tts')
  check('旧「电影旁白」预设和玻璃控件已移除', !client.includes('套用「电影旁白」档') && !/glassOpacity|glassBlur|glassSaturate|glassBackdropBlur/.test(client))
  check('面板说明启动底板不透明', client.includes('始终不透明 · 已关闭液态玻璃') && client.includes('移除了半透明底板、背景磨砂和本体模糊'))

  console.log('\n[6] 更炫酷的纯代码动效护栏')
  check('环境字符粒子、互动火花、声呐层均已接入 DOM', ['dsu-miku-particles', 'dsu-miku-ripple', 'dsu-miku-burst'].every(c => js.includes(c)))
  check('启动声纹、每幕声呐、点击火花、同步门牌均有实现', ['function bootEq(pink)', 'function mikuBeat()', 'function mikuBurst()', 'function mikuPulse(e)'].every(c => js.includes(c)))
  check('CSS 新增 8 组关键帧且保留 reduced-motion', ['dsu-miku-boot-bar', 'dsu-miku-float', 'dsu-miku-sonar', 'dsu-miku-spark-fly', 'dsu-miku-flow', 'dsu-miku-glint', 'dsu-miku-rule-flow', 'dsu-miku-slat-breathe'].every(k => css.includes('@keyframes ' + k)) && css.includes('@media (prefers-reduced-motion: reduce)'))
  check('应用本体模糊兜底已完全移除', !/blurAppBackdrop|restoreAppBackdrop|blurredNodes|backdropOn|C\.glass/.test(js))
  check('纯代码边界仍成立：没有外链媒体或新增图片文件', !/url\s*\(\s*['"]?https?:/i.test(css) && files.filter(f => f.startsWith('lib/')).every(f => !/\.(mp4|webm|mov|gif|png|jpe?g|webp|svg)$/i.test(f)))

  console.log('\n[7] 声库真实播放与快速跳过')
  check('素材播放使用统一的可取消声源登记', /function startTracked\(c, src, g, onDone\)/.test(js) && /liveSources\.push\(entry\)/.test(js) && /function stopAll\(\)/.test(js) && /entry\.src\.stop\(\)/.test(js))
  check('跳过 / 揭幕 / dispose 都会停止声库缓冲，而不只停系统 TTS', /stop: function \(\) \{ try \{ if \(supported\) window\.speechSynthesis\.cancel\(\) \} catch \(e\) \{\} audio\.stop\(\); setMeter\(false\) \}/.test(js) && js.includes('audio.stop()'))
  check('电平柱在语音开始时点亮、完成或被取消时熄灭', /setMeter\(true\)\s+return audio\.playAssetAndWait\(asset, 0\.85\)\.then\(function \(ms\) \{\s+setMeter\(false\)/.test(js))

  console.log('\n============================')
  console.log('  passed ' + pass + ' / failed ' + fail)
  console.log('============================\n')
  process.exitCode = fail === 0 ? 0 : 1
} finally {
  fs.rmSync(HOME, { recursive: true, force: true })
  if (previousHome === undefined) delete process.env.DSH_HOME
  else process.env.DSH_HOME = previousHome
}