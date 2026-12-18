/* v7 preview regression: zero-dependency HTTP workbench, live routing and schema guard. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const require = createRequire(import.meta.url);
const read = rel => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const { createPreviewServer } = require('../preview/server.cjs');
const pkg = JSON.parse(read('package.json'));
const preview = read('preview/preview.js'), css = read('preview/preview.css'), html = read('preview/index.html');
let pass = 0, fail = 0;
const check = (label, ok, extra) => { if (ok) { pass++; console.log('  ok   ' + label) } else { fail++; console.log('  FAIL ' + label + (extra !== undefined ? ' -> ' + extra : '')) } };
const server = createPreviewServer();
await new Promise((resolve, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', resolve); });
const base = 'http://127.0.0.1:' + server.address().port;
try {
  console.log('\n[1] 本地预览服务器与静态资源');
  const get = async (route, init) => { const r = await fetch(base + route, init); return { status: r.status, type: r.headers.get('content-type') || '', body: await r.text() }; };
  let r = await get('/preview/');
  check('GET /preview/ 200 HTML 并含离线预览接线', r.status === 200 && /text\/html/.test(r.type) && ['__PREVIEW_DEFAULTS__', '../lib/splash.js', './preview.js', './preview.css'].every(s => r.body.includes(s)));
  r = await get('/preview/preview.js');
  check('以前 404 的 preview.js 现已同源提供 200', r.status === 200 && /javascript/.test(r.type) && r.body.includes('function syncDockLayout') && r.body.length > 10000, r.status + ' ' + r.body.length);
  r = await get('/preview/preview.css');
  check('以前 404 的 preview.css 现已同源提供 200，含停靠防遮挡规则', r.status === 200 && /text\/css/.test(r.type) && r.body.includes('html.pv-dock-open #dsh-startup-miku-root { right: 400px; }'), r.status + ' ' + r.body.length);
  r = await get('/lib/splash.js');
  check('预览真实加载生产运行时即 lib/splash.js', r.status === 200 && r.body.includes('__DSH_STARTUP_MIKU_API__') && r.body.includes('mikuTTS'));
  r = await get('/lib/splash.css');
  check('预览真实加载生产样式即 lib/splash.css', r.status === 200 && r.body.includes('.dsm-reticle .dsm-ring-a'));
  r = await get('/dsh-startup-miku/asset/sfx-tick.mp3');
  check('预览可读取原版按键提示采样 sfx-tick.mp3', r.status === 200 && r.type === 'audio/mpeg' && r.body.length > 1000);
  r = await get('/dsh-startup-miku/asset/sfx-ticks-run.mp3');
  check('预览可读取读数采样 sfx-ticks-run.mp3', r.status === 200 && r.type === 'audio/mpeg' && r.body.length > 10000);
  r = await get('/dsh-startup-miku/asset/miku-en-03.mp3');
  check('预览可读取 Miku 母带', r.status === 200 && r.type === 'audio/mpeg' && r.body.length > 50000);

  console.log('\n[2] 预览写入隔离与路径边界');
  r = await get('/dsh-startup-miku/config', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{"patch":{"voice":false}}' });
  check('草稿 POST /config 只返回 preview 标记，声明未落盘', r.status === 200 && r.body.includes('"preview":true') && r.body.includes('"persisted":false'));
  r = await get('/dsh-startup-miku/config');
  check('预览服务器不提供真实 GET 配置', r.status === 405);
  for (const bad of ['/package.json', '/preview/../test/smoke-host.mjs', '/lib/../../outside.txt', '/dsh-startup-miku/asset/../../package.json', '/dsh-startup-miku/asset/other.mp3']) {
    r = await get(bad); check('拒绝非白名单路径 ' + bad, r.status === 403 || r.status === 404, String(r.status));
  }

  console.log('\n[3] 调参台与真实运行时字段对齐');
  const keys = ['enabled', 'mode', 'theme', 'speed', 'requireInteraction', 'allowSkip', 'voice', 'voiceVolume', 'voicePlayback', 'voiceLanguage', 'voicePool', 'voiceSequence', 'voiceRandomSlots', 'sound', 'soundVolume', 'sfx', 'displayLang', 'identity', 'identityId', 'accessLevel', 'brand1', 'brand2', 'brand3a', 'brand3b', 'orgZh', 'orgEn', 'orgSub', 'welcomeBox', 'footer', 'accent', 'glitchA', 'glitchB', 'paletteRevision', 'glass', 'vinylOpacity', 'vinylSize', 'vinylLineOpacity', 'vinylSpin', 'vinylGroove', 'vinylGloss', 'vinylGlow', 'vinylX', 'vinylY', 'vinylZ', 'ambient', 'ambientIntensity', 'glitchStrength', 'scanlineStrength', 'backdropStrength', 'welcomeSign'];
  check('预览草稿默认值覆盖运行时全部 50 个字段', keys.length === 50 && keys.every(k => new RegExp('(?:^|[,{ ])' + k + ':').test(html)), keys.filter(k => !new RegExp('(?:^|[,{ ])' + k + ':').test(html)).join(','));
  for (const [label, k] of [['主题','theme'],['同步倍率','speed'],['界面显示语言','displayLang'],['启用 Miku 语音','voice'],['语音音量','voiceVolume'],['配音编排','voicePlayback'],['随机池','voicePool'],['随机模式槽位','voiceRandomSlots'],['界面氛围音效开关','sound'],['界面音效音量','soundVolume'],['音效实现','sfx'],['允许跳过','allowSkip'],['启动策略','enabled'],['唱片透明度','vinylOpacity'],['唱片尺寸','vinylSize'],['唱片 X 偏移','vinylX'],['唱片 Y 偏移','vinylY'],['唱片景深 Z','vinylZ'],['线条透明度','vinylLineOpacity'],['唱片转速','vinylSpin'],['唱纹强度','vinylGroove'],['全息掠光','vinylGloss'],['辉光强度','vinylGlow'],['环境漂浮字符','ambient'],['环境字符强度','ambientIntensity'],['故障色散强度','glitchStrength'],['扫描线强度','scanlineStrength'],['背景纹理强度','backdropStrength'],['终幕 MIKU 声音铭牌','welcomeSign'],['主标题','brand1'],['副标题','brand2'],['产品行前段','brand3a'],['产品行后段','brand3b'],['黑幕中文','orgZh'],['黑幕英文','orgEn'],['黑幕小字','orgSub'],['终幕黑框','welcomeBox'],['页脚','footer']]) check('调参台暴露可编辑字段：' + label, preview.includes("key: '" + k + "'"));
  check('界面特效分组进入预览 schema，6 项齐全且强度区间正确', preview.includes("id: 'fx'") && preview.includes("title: '界面特效'") && preview.includes("key: 'ambient', label: '环境漂浮字符（01 / ♪ / ♫ / 39）', type: 'checkbox'") && preview.includes("key: 'welcomeSign'") && /key: 'ambientIntensity'[^\n]*type: 'range', min: 0, max: 2, step: 0\.05/.test(preview) && /key: 'glitchStrength'[^\n]*type: 'range', min: 0, max: 2, step: 0\.05/.test(preview) && /key: 'scanlineStrength'[^\n]*type: 'range', min: 0, max: 1, step: 0\.05/.test(preview) && /key: 'backdropStrength'[^\n]*type: 'range', min: 0, max: 1, step: 0\.05/.test(preview));
  check('文案分组进入预览 schema，9 个文本字段齐全并限长 64', preview.includes("id: 'text'") && preview.includes("title: '文案'") && ['brand1', 'brand2', 'brand3a', 'brand3b', 'orgZh', 'orgEn', 'orgSub', 'welcomeBox', 'footer'].every(k => new RegExp("key: '" + k + "'[^\\n]*type: 'text', maxlength: 64").test(preview)));
  check('新特效强度按百分比格式化读数', preview.includes("key === 'ambientIntensity'") && preview.includes("key === 'glitchStrength'") && preview.includes("key === 'scanlineStrength'") && preview.includes("key === 'backdropStrength'"));
  check('唱片特效分组进入预览 schema，默认 10 项齐全', preview.includes("id: 'vinyl'") && preview.includes("title: '终幕全息黑胶'") && ['vinylOpacity', 'vinylSize', 'vinylX', 'vinylY', 'vinylZ', 'vinylLineOpacity', 'vinylSpin', 'vinylGroove', 'vinylGloss', 'vinylGlow'].every(k => new RegExp('key: \'' + k + '\'[^\\n]*type: \'range\'').test(preview)));
  check('唱片滑条读数格式化：转速 0 显示静止，尺寸/强度按百分比，XYZ 显示百分比与 px', preview.includes("key === 'vinylSpin'") && preview.includes("'静止'") && preview.includes("Math.round(Number(value) * 100) + '%'") && preview.includes("key === 'vinylX' || key === 'vinylY'") && preview.includes("key === 'vinylZ'") && preview.includes("Math.round(Number(value)) + 'px'"));
  check('唱片尺寸 0–200% 与 XYZ 偏移可手输并夹取范围', preview.includes("min: 0, max: 2, step: 0.01, editable: true, inputMin: 0, inputMax: 200") && preview.includes("number.type = 'number'") && preview.includes('number.dataset.pvNumber = field.key') && preview.includes("document.querySelectorAll('[data-pv-number]')") && preview.includes('clamp(numberValue, lo, hi)') && css.includes('.pv-field input[type="number"]'));
  check('音效不再缺失：sound/soundVolume/sfx 三个字段齐全', preview.includes("options: [['audio',") && preview.includes("['synth',") && preview.includes("key: 'soundVolume'"));
  check('实时通道：倍率、语音音量、音效音量均调用运行时 API', ['api.setTempo(value', 'api.setVoiceVolume(value)', 'api.setSfxVolume(value)'].every(s => preview.includes(s)));
  check('拖滑块/开关/编排共用同一草稿并镜像两个面板', preview.includes("document.querySelectorAll('[data-pv-key]').forEach") && preview.includes("renderGroup(consoleHost, 'pv'") && preview.includes("renderGroup(modalHost, 'modal'"));
  check('设置弹窗取消恢复快照、保存立即重播', preview.includes('if (!apply && modalSnapshot) { draft = clone(modalSnapshot); syncControls(); }') && preview.includes('if (apply) replay();'));
  check('恢复默认后按新值重播，不再只有旧按钮刷新', preview.includes("draft = clone(DEFAULTS); syncControls();") && preview.includes('var ok = replay();'));
  check('已停止运行时与启动时均能重播：重新抓取最新 API', preview.includes('api = window.__DSH_STARTUP_MIKU_API__ || api;'));
  check('窄屏兼容：停靠让位只在宽桌面启用，窄屏回落底部面板', css.includes('@media (min-width: 1180px)') && css.includes('@media (max-width: 900px)') && preview.includes("window.addEventListener('resize', syncDockLayout)"));
  check('收起/纯净欣赏/展开同步恢复舞台宽度', (preview.match(/syncDockLayout\(\);/g) || []).length >= 3 && preview.includes("addEventListener('resize', syncDockLayout)") && css.includes('.pv-console.pv-collapsed .pv-scroll'));
  check('预览不引用远程脚本或样式', !/https?:\/\//.test(preview + css + html) && !/<script[^>]+src="https?:/.test(html));
  r = await get('/__preview/health');
  check('实时调试通道：所有控件经 updateConfig 增量同步', preview.includes('api.updateConfig(patch)') && preview.includes('function liveApply(patch, message)') && preview.includes('applyLive: function (patch)'));
  check('暂停 / 继续：按钮、API 调用与按钮态同步', ['id="btnPause"', 'aria-pressed="false"'].every(s => html.includes(s)) && ['api.pause()', 'api.resume()', 'clock.hold && clock.hold.user', 'function togglePause()', 'syncPauseButton();'].every(s => preview.includes(s)) && css.includes('#btnPause[aria-pressed="true"]') && /\.pv-actions \{[^}]*grid-template-columns: 1\.1fr \.78fr \.78fr/.test(css));
  check('弹窗取消实时回滚、启动开关实时生效', preview.includes('function diffPatch(before, after)') && preview.includes("liveApply(rollback, '已取消设置修改，当前画面已回滚到打开弹窗前的状态。')") && preview.includes("if (key === 'enabled') { replay(); return; }"));
  check('实时调试 / 暂停继续说明与预览页脚同步', html.includes('实时调试：改动控件会立即同步到当前预览') && html.includes('实时调试 / 暂停继续') && preview.includes('实时调试中：控件改动会立即同步到当前预览'));

  console.log('\n[4] 预览进度定位与参数一键导入导出');
  check('预览页含进度滑条 0–11980 step 20 与读秒 / 阶段标签', html.includes('id="pvProgress"') && html.includes('min="0" max="11980" step="20"') && html.includes('id="pvProgressLabel"') && css.includes('.pv-progress') && preview.includes('var PROGRESS_MAX = 11980') && preview.includes('PROGRESS_STAGES'));
  check('进度滑块 input 140ms 防抖、change 立即 seek 并更新草稿快照', preview.includes("progressEl.addEventListener('input', onProgressInput)") && preview.includes("progressEl.addEventListener('change', commitProgress)") && preview.includes('progressTimer = setTimeout(function () { progressTimer = null; seekTo(ms); }, 140)') && preview.includes('function seekTo(ms)') && preview.includes('api.seek(ms, cfg)') && preview.includes('function progressStage(ms)'));
  check('定位期间静音，完成后提示停帧可继续或继续拖动', preview.includes('定位期间静音') && preview.includes('当前画面已停帧。点「继续」从此处播放，或继续拖动进度条。') && preview.includes('正在定位到 ') && preview.includes('__DSH_STARTUP_MIKU_SEEKING__') && preview.includes('__DSH_STARTUP_MIKU_SEEK_DONE__'));
  check('进度条同步读秒，拖动与定位期间不被 readout 回写', preview.includes('Date.now() >= progressHoldUntil') && preview.includes('paintProgress(clamp(Number(clock.now) || 0, 0, PROGRESS_MAX))') && preview.includes('seekPending != null'));
  check('导入导出按钮与隐藏 JSON 文件输入齐全', html.includes('id="btnExport"') && html.includes('id="btnImport"') && html.includes('id="pvImportFile"') && html.includes('accept=".json,application/json"'));
  check('导出为带插件 / kind / schema 的 JSON 信封并下载文件', preview.includes("plugin: 'dsh-startup-screen-miku', kind: 'preview-config', schema: 1") && preview.includes('dsh-startup-screen-miku-config.json') && preview.includes('URL.createObjectURL') && preview.includes('URL.revokeObjectURL'));
  check('导入按字段类型白名单校验并合并草稿后立即重播', preview.includes('function sanitizeImportedConfig(raw)') && preview.includes('function importConfigText(text)') && preview.includes("field.type === 'checkbox'") && preview.includes("field.type === 'range'") && preview.includes('clamp(n, field.min, field.max)') && preview.includes("raw.plugin !== undefined && raw.plugin !== 'dsh-startup-screen-miku'") && preview.includes('Number(raw.schema) > 1') && preview.includes('已导入参数并立即按新配置重播。') && preview.includes('pvImportFile'));
  check('恢复默认 / 重播 / 导入都会清理进度计时与定位状态', preview.includes('progressTimer = null') && (preview.match(/progressHoldUntil = 0; seekPending = null/g) || []).length >= 2);
  check('预览健康检查标明独立插件身份', r.status === 200 && JSON.parse(r.body).plugin === 'dsh-startup-screen-miku');
  check('版本与预览测试已纳入 npm test', pkg.version === '1.0.0' && pkg.scripts.test.includes('smoke-preview.mjs'));
} finally { await new Promise(resolve => server.close(resolve)); }
console.log('\n============================\n  passed ' + pass + ' / failed ' + fail + '\n============================\n');
process.exitCode = fail === 0 ? 0 : 1;
