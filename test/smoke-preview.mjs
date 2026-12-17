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
  const keys = ['enabled', 'mode', 'theme', 'speed', 'requireInteraction', 'allowSkip', 'voice', 'voiceVolume', 'voicePlayback', 'voiceLanguage', 'voicePool', 'voiceSequence', 'voiceRandomSlots', 'sound', 'soundVolume', 'sfx', 'displayLang', 'identity', 'identityId', 'accessLevel', 'accent', 'glitchA', 'glitchB', 'paletteRevision', 'glass', 'vinylOpacity', 'vinylLineOpacity', 'vinylSpin', 'vinylGroove', 'vinylGloss', 'vinylGlow'];
  check('预览草稿默认值覆盖运行时全部 31 个字段', keys.every(k => new RegExp('(?:^|[,{ ])' + k + ':').test(html)), keys.filter(k => !new RegExp('(?:^|[,{ ])' + k + ':').test(html)).join(','));
  for (const [label, k] of [['主题','theme'],['同步倍率','speed'],['界面显示语言','displayLang'],['启用 Miku 语音','voice'],['语音音量','voiceVolume'],['配音编排','voicePlayback'],['随机池','voicePool'],['随机模式槽位','voiceRandomSlots'],['界面氛围音效开关','sound'],['界面音效音量','soundVolume'],['音效实现','sfx'],['允许跳过','allowSkip'],['启动策略','enabled'],['唱片透明度','vinylOpacity'],['线条透明度','vinylLineOpacity'],['唱片转速','vinylSpin'],['唱纹强度','vinylGroove'],['全息掠光','vinylGloss'],['辉光强度','vinylGlow']]) check('调参台暴露可编辑字段：' + label, preview.includes("key: '" + k + "'"));
  check('唱片特效分组进入预览 schema，默认 6 项齐全', preview.includes("id: 'vinyl'") && preview.includes("title: '终幕全息黑胶'") && ['vinylOpacity', 'vinylLineOpacity', 'vinylSpin', 'vinylGroove', 'vinylGloss', 'vinylGlow'].every(k => new RegExp('key: \'' + k + '\'[^\\n]*type: \'range\'').test(preview)));
  check('唱片滑条读数格式化：转速 0 显示静止，其余按百分比', preview.includes("key === 'vinylSpin'") && preview.includes("'静止'") && preview.includes("Math.round(Number(value) * 100) + '%'"));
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
  check('预览健康检查标明独立插件身份', r.status === 200 && JSON.parse(r.body).plugin === 'dsh-startup-screen-miku');
  check('版本与预览测试已纳入 npm test', pkg.version === '1.0.0' && pkg.scripts.test.includes('smoke-preview.mjs'));
} finally { await new Promise(resolve => server.close(resolve)); }
console.log('\n============================\n  passed ' + pass + ' / failed ' + fail + '\n============================\n');
process.exitCode = fail === 0 ? 0 : 1;
