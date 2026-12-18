/* ============================================================================
 * dsh-startup-screen-miku — 启动动画运行时（浏览器端，零依赖）
 * ----------------------------------------------------------------------------
 * 由 Host 半侧注入到 index.html，在 React 应用挂载之前接管首屏：
 *
 *   第一幕  黑幕 + DeepSeek 鲸鱼标识／"深度求索"／"DEEPSEEK"（字距收紧 + 扫光）
 *   过场    过曝洗白（黑 → 灰 → 暖白底板），对应参考片的硬切洗白
 *   第二幕  暖白"技术档案"底板：左上品牌块左→右擦出、右下 POWERED BY、进度条
 *   序列    需要访问许可 → 身份资料确认 → 接收访问需求 → 读取完毕 → 验证通过
 *           → 欢迎 <身份名称> 访问；每步中文大字 + 英文等宽字幕 + 底部长句日志
 *   交互    第 1、2 步等待用户确认（按钮 / Enter / 空格 / 点击），可跳过
 *   终幕    WELCOME TO / [DEEPSEEK HARNESS] / 鲸鱼标识，青红色散故障后揭幕
 *
 * 配置来自 window.__DSH_STARTUP_MIKU__（Host 侧注入），也可用
 * window.__DSH_STARTUP_MIKU_API__.replay() 重播。
 * ========================================================================== */
(function () {
  'use strict'

  if (window.__DSH_STARTUP_MIKU_LOADED__) return
  /* Host/自举的 CSS/脚本加载失败可能已经宣布本次启动作废；迟到的运行时不得再建覆盖层。 */
  if (window.__DSH_STARTUP_MIKU_FAILED__ === true) return
  window.__DSH_STARTUP_MIKU_LOADED__ = true

  var ROOT_ID = 'dsh-startup-miku-root'

  /* ── 失效即揭幕（fail-open）──────────────────────────────────────────────
   * 启动层绝不能把自己的异常变成用户的白屏/黑屏。无论是初始化同步抛错、
   * 动画 Promise 拒绝，还是运行中未捕获异常，都立即可逆地拆掉覆盖层并解锁；
   * 已经正常 finish 后不再介入。 */
  var fatalErrorBound = false
  function failOpen(err, reason, force) {
    if (typeof GEN !== 'undefined' && window.__DSH_STARTUP_MIKU_GEN__ !== GEN) return
    if (window.__DSH_STARTUP_MIKU_FAILED__ === true) return
    if (!force && window.__DSH_STARTUP_MIKU_FINISHED__ === true) return
    window.__DSH_STARTUP_MIKU_FAILED__ = true
    window.__DSH_STARTUP_MIKU_FAIL_REASON__ = reason || 'runtime-error'
    try { if (err) window.__DSH_STARTUP_MIKU_ERROR__ = String((err && (err.stack || err.message)) || err) } catch (e0) {}
    try { if (err) console.warn('[dsh-startup-screen-miku] 启动异常，已安全揭幕：', err) } catch (e1) {}
    try { finished = true } catch (e2) {}
    try { if (typeof disarmStall === 'function') disarmStall() } catch (e3) {}
    try { if (typeof cleanupMikuRapid === 'function') cleanupMikuRapid() } catch (e4) {}
    try { if (typeof stopClock === 'function') stopClock() } catch (e5) {}
    try { if (typeof releaseAll === 'function') releaseAll() } catch (e6) {}
    try { if (typeof stopHex === 'function') stopHex() } catch (e7) {}
    try { if (typeof clockTimer !== 'undefined' && clockTimer) { clearInterval(clockTimer); clockTimer = null } } catch (e8) {}
    try { if (typeof voice !== 'undefined' && voice && voice.stop) voice.stop() } catch (e9) {}
    try { if (typeof sfx !== 'undefined' && sfx && sfx.stop) sfx.stop() } catch (e9b) {}
    try { if (typeof chromeSync !== 'undefined' && chromeSync && chromeSync.show) chromeSync.show() } catch (e10) {}
    try { unbindFatalErrors() } catch (e11) {}
    try {
      var r = document.getElementById(ROOT_ID)
      if (r && r.parentNode) r.parentNode.removeChild(r)
    } catch (e12) {}
    try {
      document.documentElement.classList.remove('dsm-lock')
      document.documentElement.style.overflow = ''
      if (document.body) document.body.style.overflow = ''
    } catch (e13) {}
    try {
      window.__DSH_STARTUP_MIKU_RUNNING__ = false
      window.__DSH_STARTUP_MIKU_FINISHED__ = true
      window.dispatchEvent(new CustomEvent('dsh-startup-miku:failed'))
    } catch (e14) {}
  }
  function onFatalWindowError(event) {
    failOpen((event && (event.error || event.message)) || 'window error', 'window-error')
  }
  function onFatalRejection(event) {
    failOpen((event && event.reason) || 'unhandled rejection', 'unhandled-rejection')
  }
  function unbindFatalErrors() {
    if (!fatalErrorBound) return
    fatalErrorBound = false
    try { window.removeEventListener('error', onFatalWindowError) } catch (e0) {}
    try { window.removeEventListener('unhandledrejection', onFatalRejection) } catch (e1) {}
  }
  function bindFatalErrors() {
    if (fatalErrorBound) return
    fatalErrorBound = true
    window.addEventListener('error', onFatalWindowError)
    window.addEventListener('unhandledrejection', onFatalRejection)
  }
  bindFatalErrors()

  /* ── DeepSeek 官方鲸鱼标识（取自 DSH 自带 favicon.svg 的路径数据）──────── */
  var WHALE_PATH =
    'M48.8354 10.0479C48.3232 9.79199 48.1025 10.2798 47.8032 10.5278C47.7007 10.6079 ' +
    '47.6143 10.7119 47.5273 10.8076C46.7793 11.624 45.9048 12.1597 44.7622 12.0957C43.0923 ' +
    '12 41.666 12.5356 40.4058 13.8398C40.1377 12.2319 39.2476 11.272 37.8926 10.6558C37.1836 ' +
    '10.3359 36.4668 10.0156 35.9702 9.31982C35.6235 8.82373 35.5293 8.27197 35.356 ' +
    '7.72754C35.2456 7.3999 35.1353 7.06396 34.7651 7.00781C34.3633 6.94385 34.2056 7.2876 ' +
    '34.0479 7.57568C33.418 8.75195 33.1733 10.0479 33.1973 11.3599C33.2524 14.312 34.4736 ' +
    '16.6641 36.8999 18.3359C37.1758 18.5278 37.2466 18.7197 37.1597 19C36.9946 19.5757 ' +
    '36.7974 20.1357 36.624 20.7119C36.5137 21.0801 36.3486 21.1597 35.9624 21C34.6309 ' +
    '20.4321 33.481 19.5918 32.4644 18.5757C30.7393 16.8721 29.1792 14.9917 27.2334 ' +
    '13.52C26.7764 13.1758 26.3193 12.856 25.8467 12.5518C23.8618 10.584 26.1069 8.96777 ' +
    '26.627 8.77588C27.1704 8.57568 26.8159 7.8877 25.0591 7.896C23.3022 7.90381 21.6953 ' +
    '8.50391 19.647 9.30371C19.3477 9.42383 19.0322 9.51172 18.7095 9.58398C16.8501 9.22363 ' +
    '14.9199 9.14355 12.9033 9.37598C9.10596 9.80762 6.07275 11.6396 3.84326 14.7681C1.16455 ' +
    '18.5278 0.53418 22.7998 1.30664 27.2559C2.11768 31.9521 4.46582 35.8398 8.07373 ' +
    '38.8799C11.8159 42.0322 16.1255 43.5762 21.041 43.2803C24.0269 43.104 27.3516 42.6963 ' +
    '31.1016 39.4561C32.0469 39.936 33.0396 40.1279 34.686 40.272C35.9546 40.3921 37.1758 ' +
    '40.208 38.1211 40.0078C39.6021 39.688 39.4995 38.2881 38.9639 38.0322C34.623 35.9678 ' +
    '35.5762 36.8081 34.71 36.1279C36.9155 33.4639 40.2402 30.6958 41.54 21.728C41.6426 ' +
    '21.0161 41.5557 20.5679 41.54 19.9917C41.5322 19.6396 41.6108 19.5039 42.0049 ' +
    '19.4639C43.0923 19.3359 44.1479 19.0317 45.1167 18.4878C47.9292 16.9199 49.064 14.3438 ' +
    '49.3315 11.2559C49.3711 10.7837 49.3237 10.2959 48.8354 10.0479ZM24.3262 ' +
    '37.8398C20.1196 34.4639 18.0791 33.3521 17.2358 33.3999C16.4482 33.4482 16.5898 ' +
    '34.3682 16.7632 34.9678C16.9443 35.5601 17.1812 35.9683 17.5117 36.4878C17.7402 ' +
    '36.832 17.8979 37.3442 17.2832 37.728C15.9282 38.584 13.5728 37.4399 13.4624 ' +
    '37.3838C10.7207 35.7358 8.42822 33.5601 6.81348 30.584C5.25342 27.7197 4.34766 ' +
    '24.6479 4.19775 21.3677C4.1582 20.5757 4.38672 20.2959 5.15869 20.1519C6.17529 ' +
    '19.96 7.22314 19.9199 8.23926 20.0718C12.5327 20.7119 16.1885 22.6719 19.2529 ' +
    '25.7759C21.002 27.5439 22.3252 29.6558 23.6885 31.7202C25.1377 33.9121 26.6978 36 ' +
    '28.6831 37.7119C29.3843 38.312 29.9434 38.7681 30.479 39.104C28.8643 39.2881 26.1699 ' +
    '39.3281 24.3262 37.8398ZM26.3433 24.6001C26.3433 24.248 26.6191 23.9678 26.9658 ' +
    '23.9678C27.0444 23.9678 27.1152 23.9839 27.1782 24.0078C27.2651 24.04 27.3438 ' +
    '24.0879 27.4067 24.1602C27.5171 24.272 27.5801 24.4321 27.5801 24.6001C27.5801 ' +
    '24.9521 27.3042 25.2319 26.9575 25.2319C26.6108 25.2319 26.3433 24.9521 26.3433 ' +
    '24.6001ZM32.6064 27.8799C32.2046 28.0479 31.8027 28.1919 31.4165 28.208C30.8179 ' +
    '28.2397 30.1641 27.9922 29.8096 27.688C29.2583 27.2158 28.8643 26.9521 28.6987 ' +
    '26.1279C28.6279 25.7759 28.6675 25.2319 28.7305 24.9199C28.8721 24.248 28.7144 ' +
    '23.8159 28.2495 23.4238C27.8716 23.104 27.3911 23.0161 26.8633 23.0161C26.666 ' +
    '23.0161 26.4849 22.9277 26.3511 22.856C26.1304 22.7441 25.9492 22.4639 26.1226 ' +
    '22.1201C26.1777 22.0078 26.4458 21.7358 26.5088 21.688C27.2256 21.272 28.0527 ' +
    '21.4077 28.8169 21.7197C29.5259 22.0161 30.0615 22.5601 30.834 23.3281C31.6216 ' +
    '24.2559 31.7632 24.5117 32.2124 25.208C32.5669 25.752 32.8901 26.312 33.1104 ' +
    '26.9521C33.2446 27.3521 33.0713 27.6802 32.6064 27.8799Z'

  /* ── 默认配置（与 Host 侧 lib/index.js 的 DEFAULTS 保持一致）──────────── */
  var DEFAULTS = {
    enabled: true,
    mode: 'session',            // always | session | daily
    theme: 'light',             // light | dark
    speed: 1,                   // 0.5–3.0×：语音 playbackRate 与所有动画共用
    requireInteraction: true,
    allowSkip: true,
    voice: true,                // 语音只播放 mikuTTS RVC 母带；false = 不播放语音
    voiceVolume: 0.9,
    sound: true,                // 非语音界面音效（按键/确认/转场/终幕）；不引入任何其他语音声源
    soundVolume: 0.6,           // 界面音效独立音量
    sfx: 'audio',               // audio=原版采样优先 + Web Audio 补充；synth=纯 Web Audio
    displayLang: 'zh',
    voicePlayback: 'single',
    voiceLanguage: 'ja',
    voicePool: ['ja', 'en', 'zh'],
    voiceSequence: ['ja', 'zh', 'en', 'ja', 'zh', 'en'],
    voiceRandomSlots: ['ja', 'en', 'zh', '?', '?', '?'],
    identity: 'JOYCE MOORE',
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
    accent: '#39c5bb',
    glitchA: '#ff4fa3',
    glitchB: '#00a6c4',
    paletteRevision: 2,
    vinylOpacity: 1,
    vinylSize: 1,
    vinylLineOpacity: 1,
    vinylSpin: 1,
    vinylGroove: 1,
    vinylGloss: 1,
    vinylGlow: 1,
    vinylX: 0,
    vinylY: 0,
    vinylZ: 0,
    ambient: true,
    ambientIntensity: 1,
    glitchStrength: 1,
    scanlineStrength: 1,
    backdropStrength: 1,
    welcomeSign: true
  }

  /* ── 序列脚本：中文主字 + 英文等宽字幕 + 底部日志 ───────────────────────
     画面文本只负责显示；实际发声由下方 Miku 声库按 slot 1…6 选择随包母带：
       miku-<lang>-01.mp3 → 访问许可      miku-<lang>-02.mp3 → 身份确认
       miku-<lang>-03.mp3 → 接收需求      miku-<lang>-04.mp3 → 读取权限
       miku-<lang>-05.mp3 → 核验通过      miku-<lang>-06.mp3 → 欢迎 / 终幕
     18 条 mikuTTS RVC 母带是唯一语音来源。非语音氛围音另走下方独立 SFX 引擎：
     两枚原版电子采样 + Web Audio 合成的确认/转场/终幕和弦，绝不朗读文字。 */
  var STEPS = [
    {
      zh: '需要访问许可',
      en: 'ACCESS PERMISSION REQUIRED',
      log: '等待用户授权…',
      logEn: 'AWAITING OPERATOR CONSENT',
      badge: 'AUTHORIZATION',
      action: 'grant',
      btnZh: '授予访问权限',
      btnEn: 'GRANT ACCESS',
      hold: 900,
      progress: 0.34
    },
    {
      zh: '身份资料确认',
      en: 'IDENTITY VERIFICATION',
      log: '核对身份资料…',
      logEn: 'MATCHING OPERATOR RECORD',
      badge: 'IDENTITY',
      action: 'confirm',
      btnZh: '确认身份',
      btnEn: 'CONFIRM IDENTITY',
      hold: 700,
      progress: 0.5
    },
    {
      zh: '接收访问需求',
      en: 'ACCESS REQUEST RECEIVED',
      log: '接收访问需求，建立会话通道…',
      logEn: 'HANDSHAKE ESTABLISHED',
      badge: 'REQUEST',
      action: 'auto',
      hold: 1200,
      progress: 0.66,
      assembleLogo: true
    },
    {
      zh: '开始读取权限',
      en: 'PERMISSION READ STARTED',
      log: '开始读取权限，索引工作区与会话…',
      logEn: 'READING PERMISSION SET',
      badge: 'READ',
      action: 'auto',
      hold: 1200,
      progress: 0.8,
      hex: true
    },
    {
      zh: '读取完毕 · 核验通过',
      en: 'READ COMPLETE · VERIFIED',
      log: '读取完毕，核验通过，权限已授予',
      logEn: 'PERMISSION AUTHORIZED',
      badge: 'VERIFY',
      action: 'auto',
      hold: 1600,
      progress: 0.93,
      reticle: true
    }
  ]

  /* ── 界面语言：与配音语言完全独立 ─────────────────────────────────────────
     画面文案是界面语言（默认中文，保留原版），声库是另一组选项。
     每个语言包都包含同一套语义槽位；新增语言只需在此表补一项。 */
  var L10N = {
    zh: {
      selfCheck: { title: '系统自检中…', sub: 'SYSTEM SELF-CHECK' },
      finalLog: { title: '身份验证完成，会话已建立', sub: 'IDENTITY VERIFIED · SESSION ESTABLISHED' },
      welcome: function (name) { return '欢迎 ' + name + ' 访问' },
      hintSkip: '按 <kbd>Enter</kbd> / <kbd>Space</kbd> 或点击继续 <span class="dsm-hint-sep">·</span> 长按 <kbd>2.5s</kbd> 或快速连按 <kbd>×3</kbd> 跳过',
      hintPlain: '按 <kbd>Enter</kbd> / <kbd>Space</kbd>，或点击按钮继续',
      card: ['身份名称', '身份编号', '权限等级'],
      steps: [
        { title: '需要访问许可', sub: 'ACCESS PERMISSION REQUIRED', log: '等待用户授权…', logSub: 'AWAITING OPERATOR CONSENT', btn: '授予访问权限', btnSub: 'GRANT ACCESS' },
        { title: '身份资料确认', sub: 'IDENTITY VERIFICATION', log: '核对身份资料…', logSub: 'MATCHING OPERATOR RECORD', btn: '确认身份', btnSub: 'CONFIRM IDENTITY' },
        { title: '接收访问需求', sub: 'ACCESS REQUEST RECEIVED', log: '接收访问需求，建立会话通道…', logSub: 'HANDSHAKE ESTABLISHED' },
        { title: '开始读取权限', sub: 'PERMISSION READ STARTED', log: '开始读取权限，索引工作区与会话…', logSub: 'READING PERMISSION SET' },
        { title: '读取完毕 · 核验通过', sub: 'READ COMPLETE · VERIFIED', log: '读取完毕，核验通过，权限已授予', logSub: 'PERMISSION AUTHORIZED' }
      ]
    },
    en: {
      selfCheck: { title: 'System Self-Check', sub: 'INITIALIZING VOCAL LINK // 01' },
      finalLog: { title: 'Identity Verified · Session Established', sub: 'ACCESS GRANTED // WELCOME TO DEEPSEEK HARNESS' },
      welcome: function (name) { return 'Welcome, ' + name },
      hintSkip: 'Press <kbd>Enter</kbd> / <kbd>Space</kbd> or click to continue <span class="dsm-hint-sep">·</span> hold <kbd>2.5s</kbd> or tap <kbd>×3</kbd> quickly to skip',
      hintPlain: 'Press <kbd>Enter</kbd> / <kbd>Space</kbd>, or click the button to continue',
      card: ['Identity Name', 'Identity ID', 'Access Level'],
      steps: [
        { title: 'Access Permission Required', sub: '// AUTHORIZATION // AWAITING OPERATOR', log: 'Awaiting operator authorization…', logSub: 'AWAITING OPERATOR CONSENT', btn: 'Grant Access', btnSub: 'AUTHORIZE' },
        { title: 'Identity Verification', sub: '// IDENTITY // MATCHING RECORD', log: 'Matching operator record…', logSub: 'MATCHING OPERATOR RECORD', btn: 'Confirm Identity', btnSub: 'CONFIRM' },
        { title: 'Access Request Received', sub: '// REQUEST // HANDSHAKE ESTABLISHED', log: 'Receiving access request, establishing session channel…', logSub: 'HANDSHAKE ESTABLISHED' },
        { title: 'Permission Read Started', sub: '// READ // INDEXING PERMISSION SET', log: 'Reading permissions. Indexing workspace and sessions…', logSub: 'READING PERMISSION SET' },
        { title: 'Read Complete · Verified', sub: '// VERIFIED // PERMISSION AUTHORIZED', log: 'Read complete. Verified. Access authorized.', logSub: 'PERMISSION AUTHORIZED' }
      ]
    },
    ja: {
      selfCheck: { title: 'システムチェック中…', sub: 'SYSTEM SELF-CHECK' },
      finalLog: { title: '本人確認が完了し、セッションを確立しました', sub: 'IDENTITY VERIFIED · SESSION ESTABLISHED' },
      welcome: function (name) { return 'ようこそ、' + name + ' さん' },
      hintSkip: '<kbd>Enter</kbd> / <kbd>Space</kbd> またはボタンで続行 <span class="dsm-hint-sep">·</span> <kbd>2.5s</kbd> 長押し／<kbd>×3</kbd> 高速入力でスキップ',
      hintPlain: '<kbd>Enter</kbd> / <kbd>Space</kbd> またはボタンで続行',
      card: ['オペレーター名', '認証番号', 'アクセス権限'],
      steps: [
        { title: 'アクセス許可が必要です', sub: 'ACCESS PERMISSION REQUIRED', log: 'オペレーターの承認を待機中…', logSub: 'AWAITING OPERATOR CONSENT', btn: 'アクセスを許可', btnSub: 'GRANT ACCESS' },
        { title: '身元情報の確認', sub: 'IDENTITY VERIFICATION', log: 'オペレーター情報を照合中…', logSub: 'MATCHING OPERATOR RECORD', btn: '本人確認', btnSub: 'CONFIRM IDENTITY' },
        { title: 'アクセス要求を受信', sub: 'ACCESS REQUEST RECEIVED', log: 'アクセス要求を受信、セッションを確立中…', logSub: 'HANDSHAKE ESTABLISHED' },
        { title: '権限の読み取りを開始', sub: 'PERMISSION READ STARTED', log: '権限を読み取り中、ワークスペースとセッションを検索…', logSub: 'READING PERMISSION SET' },
        { title: '読み取り完了・認証済み', sub: 'READ COMPLETE · VERIFIED', log: '読み取り完了、認証済み。アクセスを許可しました。', logSub: 'PERMISSION AUTHORIZED' }
      ]
    }
  }

  /* ── Miku RVC 声库：六槽位编排 ─────────────────────────────────────────────
     18 个内置母带按 miku-{ja,en,zh}-{01..06}.mp3 命名。
     single   : 六句全用 voiceLanguage。
     sequence : 逐一使用 voiceSequence[0..5]。
     random   : voiceRandomSlots 固定语言 / '?' 时从 voicePool 每槽独立抽签。
     所有实际选择（包括随机结果）在 plan.lines 中，可通过 API.voicePlan 读取。 */
  var MIKU_LANGS = ['ja', 'en', 'zh']
  var MIKU_POOL_FALLBACK = ['ja', 'en', 'zh']
  var MIKU_SEQ_FALLBACK = ['ja', 'zh', 'en', 'ja', 'zh', 'en']
  var MIKU_SLOTS_FALLBACK = ['ja', 'zh', 'en', '?', '?', '?']
  var MIKU_PLAN_STORE = 'dsh-startup-screen-miku:miku-voice-plan'

  function cleanMikuLangs(value, fallback) {
    if (!Array.isArray(value)) return fallback.slice()
    var seen = []
    for (var i = 0; i < value.length; i++) {
      if (MIKU_LANGS.indexOf(value[i]) !== -1 && seen.indexOf(value[i]) === -1) seen.push(value[i])
    }
    return seen.length ? seen : fallback.slice()
  }
  function cleanMikuSlots(value, random, fallback) {
    if (!Array.isArray(value) || value.length !== 6) return fallback.slice()
    var allowed = random ? MIKU_LANGS.concat(['?']) : MIKU_LANGS
    return value.every(function (v) { return allowed.indexOf(v) !== -1 }) ? value.slice() : fallback.slice()
  }
  function buildMikuPlan(c) {
    var mode = ['single', 'sequence', 'random'].indexOf(c.voicePlayback) !== -1 ? c.voicePlayback : DEFAULTS.voicePlayback
    var single = MIKU_LANGS.indexOf(c.voiceLanguage) !== -1 ? c.voiceLanguage : DEFAULTS.voiceLanguage
    var pool = cleanMikuLangs(c.voicePool, MIKU_POOL_FALLBACK)
    var seq = cleanMikuSlots(c.voiceSequence, false, MIKU_SEQ_FALLBACK)
    var slots = cleanMikuSlots(c.voiceRandomSlots, true, MIKU_SLOTS_FALLBACK)
    var lines = []
    for (var i = 0; i < 6; i++) {
      var lang = single
      var roll = null
      if (mode === 'sequence') lang = seq[i]
      else if (mode === 'random') {
        if (slots[i] === '?') {
          /* 每次启动 / 重播都重新抽签；注入 Math.random 可直接复现测试。 */
          var r = Math.min(pool.length - 1, Math.max(0, Math.floor(Number(Math.random()) * pool.length) || 0))
          roll = { pool: pool.slice(), draw: r + 1 }
          lang = pool[r]
        } else lang = slots[i]
      }
      lines.push({ cue: i + 1, lang: lang, asset: 'miku-' + lang + '-0' + (i + 1), random: roll })
    }
    return { mode: mode, single: single, pool: pool, sequence: seq, slots: slots, lines: lines }
  }
  function rememberMikuPlan() {
    try {
      window.localStorage.setItem(MIKU_PLAN_STORE, JSON.stringify({
        at: new Date().toISOString(), mode: mikuPlan.mode, lines: mikuPlan.lines
      }))
    } catch (e) { /* 隐私模式或单测假窗口没有 localStorage，不影响放映 */ }
  }
  function mikuAssetFor(cue) {
    var item = mikuPlan.lines[cue - 1]
    return item ? item.asset + '.mp3' : null
  }

  function cfg(source) {
    var raw = (source && typeof source === 'object')
      ? source
      : ((window.__DSH_STARTUP_MIKU__ && typeof window.__DSH_STARTUP_MIKU__ === 'object')
        ? window.__DSH_STARTUP_MIKU__
        : {})
    var out = {}
    for (var k in DEFAULTS) if (Object.prototype.hasOwnProperty.call(DEFAULTS, k)) out[k] = DEFAULTS[k]
    for (var k2 in raw) {
      if (Object.prototype.hasOwnProperty.call(raw, k2) && raw[k2] !== undefined && raw[k2] !== null) {
        out[k2] = raw[k2]
      }
    }
    out.speed = Math.min(3, Math.max(0.5, Number(out.speed) || 1))
    function clampNum(key, lo, hi, fallback) {
      var n = Number(out[key])
      out[key] = Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : fallback
    }
    clampNum('vinylOpacity', 0, 1, DEFAULTS.vinylOpacity)
    clampNum('vinylSize', 0, 2, DEFAULTS.vinylSize)
    clampNum('vinylLineOpacity', 0, 1, DEFAULTS.vinylLineOpacity)
    clampNum('vinylSpin', 0, 3, DEFAULTS.vinylSpin)
    clampNum('vinylGroove', 0, 2, DEFAULTS.vinylGroove)
    clampNum('vinylGloss', 0, 2, DEFAULTS.vinylGloss)
    clampNum('vinylGlow', 0, 3, DEFAULTS.vinylGlow)
    clampNum('vinylX', -100, 100, DEFAULTS.vinylX)
    clampNum('vinylY', -100, 100, DEFAULTS.vinylY)
    clampNum('vinylZ', -400, 400, DEFAULTS.vinylZ)
    clampNum('ambientIntensity', 0, 2, DEFAULTS.ambientIntensity)
    clampNum('glitchStrength', 0, 2, DEFAULTS.glitchStrength)
    clampNum('scanlineStrength', 0, 1, DEFAULTS.scanlineStrength)
    clampNum('backdropStrength', 0, 1, DEFAULTS.backdropStrength)
    out.ambient = out.ambient !== false && out.ambient !== 'false' && out.ambient !== 0 && out.ambient !== '0'
    out.welcomeSign = out.welcomeSign !== false && out.welcomeSign !== 'false' && out.welcomeSign !== 0 && out.welcomeSign !== '0'
    var sv = Number(out.soundVolume)
    out.soundVolume = Number.isFinite(sv) ? Math.min(1, Math.max(0, sv)) : DEFAULTS.soundVolume
    out.sound = out.sound !== false && out.sound !== 'false' && out.sound !== 0 && out.sound !== '0'
    out.sfx = out.sfx === 'synth' ? 'synth' : 'audio'
    out.glass = false // 永远不透明：即使旧配置传来 glass:true，也不重磨砂、不透明、不等背景采样
    out.identity = String(out.identity || DEFAULTS.identity).slice(0, 48)
    /* 代号取身份名称里的字母数字；纯中文名字取不到时退回 OPERATOR */
    out.identityId = String(out.identityId || out.identity).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12)
    if (!out.identityId) out.identityId = 'OPERATOR'
    return out
  }

  /* ── 预览进度定位（seek）───────────────────────────────────────────────
   * 预览工作台在重播前写入 window.__DSH_STARTUP_MIKU_SEEK_MS__。
   * 新实例静音启动，把统一时钟的等待器按 0 → 目标毫秒虚拟推进，不真实等待；
   * 到达目标后停帧并置为用户暂停，点「继续」即可从该进度接着播放。 */
  var SEEK_MAX_MS = 11980
  var seekRequest = null
  try {
    if (window.__DSH_STARTUP_MIKU_SEEK_MS__ != null) {
      var seekRawMs = Number(window.__DSH_STARTUP_MIKU_SEEK_MS__)
      try { delete window.__DSH_STARTUP_MIKU_SEEK_MS__ } catch (e0) { window.__DSH_STARTUP_MIKU_SEEK_MS__ = undefined }
      if (Number.isFinite(seekRawMs)) seekRequest = Math.max(0, Math.min(SEEK_MAX_MS, seekRawMs))
    }
  } catch (e1) { /* 忽略非法请求 */ }
  var seekMode = seekRequest != null
  var seekTarget = seekRequest == null ? 0 : seekRequest
  var seekBackup = null

  var C = cfg()
  /* 语音编排与显示语言必须在配置归一之后建立；否则会读到尚未赋值的 C。 */
  var mikuPlan = buildMikuPlan(C)
  var txt = L10N[C.displayLang] || L10N.zh
  if (!L10N[C.displayLang]) C.displayLang = 'zh'
  if (seekMode) {
    /* 虚拟推进期间静音，避免语音/音效在快进时叠加触发。 */
    seekBackup = { voice: C.voice, sound: C.sound }
    C.voice = false
    C.sound = false
  }

  /* ── 桌面端标题栏同步（Windows · Windows Controls Overlay）─────────────────
     DeepSeek Harness Desktop 在 Windows 上用 titleBarOverlay 画最小化/最大化/关闭，
     底色跟随应用主题。于是启动动画播放时右上角会留一块与应用主题同色的方块：
     第一幕纯黑时是一条亮带，暖白底板阶段三个深色图标压在浅色块上，色差刺眼。
     这里把 preload 用来测色的隐藏探针改成完全透明，逼它发出
     setTitleBarOverlay({ color: rgba(0,0,0,0), symbolColor: rgba(0,0,0,0) })：
     overlay 与按钮图标一起消失，启动界面直接透上来，任何一幕都天然无缝。
     这正是桌面端欢迎窗自己的写法（titleBarOverlay.color 就是 '#00000000'）。
     探针的 var() 由最近一层声明解析，只改 <html> 上的 token 会被主题层遮蔽，
     所以主路径直改探针自身的内联样式，token 一并改当作双保险。
     揭幕 / 跳过 / 自举失败 / 9 秒兜底一律还原；浏览器与 macOS 下整段空转。
     任何一步失败都静默降级 —— 标题栏保持原样，动画绝不受影响。 */
  var chromeSync = (function () {
    var CLEAR = 'rgba(0, 0, 0, 0)'
    var VARS = ['--dsw-specific-sidebar-fill', '--dsw-alias-label-primary']
    var MAX_HOLD_MS = 60000          /* 硬上限：万一动画卡住，别把按钮永久藏住 */
    var rootEl = document.documentElement
    var state = { applied: false, probe: null, settledHits: 0 }
    var savedVars = {}
    var retryTimers = []
    var keepAlive = null
    var holdTimer = null

    function isDesktopWin() {
      try {
        var nav = (typeof window !== 'undefined' && window.navigator) ||
          (typeof navigator !== 'undefined' ? navigator : null)
        if (!nav || !/Win/.test(nav.userAgent || '')) return false
        /* 判据不只认协议字符串：桌面端还会在文档上打 data-windows-titlebar 标记，
           任一个命中即认为是 Windows 桌面端，避免协议改名后整段静默失效 */
        var loc = (typeof window !== 'undefined' && window.location) ||
          (typeof location !== 'undefined' ? location : null)
        if (loc && loc.protocol === 'dsh-app:') return true
        var de = document.documentElement
        return !!(de && de.hasAttribute && de.hasAttribute('data-windows-titlebar'))
      } catch (e) { return false }
    }

    /* preload 的探针是 span，内联 background-color 的声明值里带这个 token 名 */
    function findProbe() {
      try {
        if (!document.querySelector) return null
        var el = document.querySelector('span[style*="dsw-specific-sidebar-fill"]')
        if (el) return el
        /* 兜底：某些实现不把内联样式暴露给属性选择器 */
        if (!document.querySelectorAll) return null
        var spans = document.querySelectorAll('span')
        for (var i = 0; i < spans.length; i++) {
          var s = spans[i]
          if (!s.style || typeof s.style.getPropertyValue !== 'function') continue
          var bg = s.style.getPropertyValue('background-color')
          if (bg && bg.indexOf('--dsw-specific-sidebar-fill') !== -1) return s
        }
      } catch (e) { /* 兜底不再抛 */ }
      return null
    }

    /* preload 观察 head 的 childList 与 body 的 style；两条一起打，任一条生效即可 */
    function poke() {
      try {
        if (document.head) {
          var st = document.createElement('style')
          st.setAttribute('data-dsm-chrome-poke', '1')
          st.textContent = '/*dsm-poke*/'
          document.head.appendChild(st)
          if (st.parentNode) st.parentNode.removeChild(st)
        }
      } catch (e) { /* 兜底不再抛 */ }
      try {
        if (document.body && document.body.style) {
          document.body.style.setProperty('--dsm-chrome-poke', String(Date.now() % 1000000))
          document.body.style.removeProperty('--dsm-chrome-poke')
        }
      } catch (e) { /* 兜底不再抛 */ }
    }

    /** 探针是否已经真的透明了；拿不到计算样式就当作「未确认」，继续补打。 */
    function settled() {
      try {
        var p = state.probe
        if (!p || p.isConnected === false) return false
        if (typeof getComputedStyle !== 'function') return false
        return getComputedStyle(p).backgroundColor === CLEAR
      } catch (e) { return false }
    }

    function apply() {
      try {
        /* 探针可能被应用重挂（主题切换 / 热重载）：缓存节点一旦脱离文档就重找，
           否则会对着死节点空打，标题栏在动画中途突然回到主题色 */
        var probe = state.probe
        if (!probe || probe.isConnected === false) probe = state.probe = findProbe()
        if (probe) {
          probe.style.setProperty('background-color', CLEAR)
          probe.style.setProperty('color', CLEAR)
        }
        if (rootEl) for (var j = 0; j < VARS.length; j++) rootEl.style.setProperty(VARS[j], CLEAR)
        poke()
      } catch (e) { /* 兜底不再抛 */ }
    }

    function stopTimers() {
      for (var r = 0; r < retryTimers.length; r++) clearTimeout(retryTimers[r])
      retryTimers = []
      if (keepAlive) { clearInterval(keepAlive); keepAlive = null }
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = null }
    }

    function hide() {
      if (!isDesktopWin()) return
      try {
        if (!state.applied) {
          state.applied = true
          state.settledHits = 0
          for (var i = 0; i < VARS.length; i++) savedVars[VARS[i]] = rootEl.style.getPropertyValue(VARS[i])
          state.probe = findProbe()
          /* 万一动画卡住不揭幕，到点强制还原，绝不把三个按钮永久藏住 */
          holdTimer = setTimeout(show, MAX_HOLD_MS)
        }
        apply()
        /* defer 注入路径下 splash.js 可能早于 preload 装探针：补打几次 */
        for (var r = 0; r < retryTimers.length; r++) clearTimeout(retryTimers[r])
        retryTimers = []
        var delays = [140, 520, 1400]
        for (var d = 0; d < delays.length; d++) retryTimers.push(setTimeout(apply, delays[d]))
        /* 自愈：应用挂载过程中若它自己重发（主题就绪）也拉回透明；
           已经连续两次确认透明就收手，别一直空打 IPC */
        if (!keepAlive) {
          keepAlive = setInterval(function () {
            if (!state.applied) return
            if (settled()) {
              if (++state.settledHits >= 2) { clearInterval(keepAlive); keepAlive = null }
              return
            }
            state.settledHits = 0
            apply()
          }, 600)
        }
      } catch (e) { /* 兜底不再抛 */ }
    }

    function show() {
      if (!state.applied) return
      state.applied = false
      try {
        stopTimers()
        var probe = state.probe
        if (probe) {
          probe.style.removeProperty('background-color')
          probe.style.removeProperty('color')
        }
        if (rootEl) {
          for (var k = 0; k < VARS.length; k++) {
            if (savedVars[VARS[k]]) rootEl.style.setProperty(VARS[k], savedVars[VARS[k]])
            else rootEl.style.removeProperty(VARS[k])
          }
        }
        poke()
        state.probe = null
        state.settledHits = 0
      } catch (e) { /* 兜底不再抛 */ }
    }

    /* 双保险：无论从哪条路退出（揭幕 / 跳过 / 自举失败 / 9 秒兜底），
       #dsh-startup-miku-root 一被移除就还原标题栏 */
    var observerInstalled = false
    function installObserver() {
      if (observerInstalled) return
      observerInstalled = true
      try {
        if (typeof MutationObserver !== 'function' || !document.body) return
        var mo = new MutationObserver(function (muts) {
          for (var m = 0; m < muts.length; m++) {
            var nodes = muts[m].removedNodes
            for (var n = 0; nodes && n < nodes.length; n++) {
              if (nodes[n] && nodes[n].nodeType === 1 && nodes[n].id === ROOT_ID) { show(); return }
            }
          }
        })
        mo.observe(document.body, { childList: true })
      } catch (e) { /* 兜底不再抛 */ }
    }
    if (document.body) installObserver()
    else if (document.addEventListener) document.addEventListener('DOMContentLoaded', installObserver)

    return { hide: hide, show: show, isDesktopWin: isDesktopWin }
  })()

  /* 排查 / 冒烟测试用的把手：只读开关，不改变插件行为 */
  try { window.__DSH_STARTUP_MIKU_CHROME__ = chromeSync } catch (e) { /* noop */ }

  /* 代际号：replay 会重新挂一份脚本，旧脚本的时间线必须立刻失效 */
  var GEN = (window.__DSH_STARTUP_MIKU_GEN__ = (window.__DSH_STARTUP_MIKU_GEN__ || 0) + 1)
  function stale() { return window.__DSH_STARTUP_MIKU_GEN__ !== GEN }
  function noop() {}

  /* 停滞看门狗：任意一幕卡住（音频不 resolve / 音频设备切换 / 音频上下文被挂起）都要放行。
     每推进一幕重新上弦；等用户操作时 disarm，不把正在犹豫的人踢出去。 */
  var STALL_MS = 15000
  var stallTimer = null
  function disarmStall() {
    if (stallTimer) { clearTimeout(stallTimer); stallTimer = null }
  }
  function armStall() {
    disarmStall()
    var budget = STALL_MS / Math.min(1, C.speed || 1)
    stallTimer = setTimeout(function tick() {
      if (finished || stale()) return
      /* 用户暂停 / 页面隐藏 / 音频上下文被系统挂起属于主动等待，不消耗停滞预算。 */
      if (clock.paused) { stallTimer = setTimeout(tick, 400); return }
      window.__DSH_STARTUP_MIKU_STALLED__ = true
      try { console.warn('[dsh-startup-screen-miku] 时间线停滞超过 ' + Math.round(budget) + 'ms，强制揭幕') } catch (e) { /* noop */ }
      finish()
    }, budget)
  }

  /** 拆掉当前实例：停时间线、清定时器、停语音、解滚动锁、摘根节点。replay 前必须先调它。 */
  function dispose() {
    finished = true
    unbindFatalErrors()
    disarmStall()
    try { cleanupMikuRapid() } catch (e) { /* noop */ }
    endStartupExposure()
    try { stopClock() } catch (e) { /* noop */ }
    try { releaseAll() } catch (e) { /* noop */ }
    try { stopHex() } catch (e) { /* noop */ }
    if (clockTimer) { clearInterval(clockTimer); clockTimer = null }
    try { voice.stop() } catch (e) { /* noop */ }
    try { sfx.stop() } catch (e) { /* noop */ }
    try {
      document.documentElement.classList.remove('dsm-lock')
      document.documentElement.style.overflow = ''
      if (document.body) document.body.style.overflow = ''
    } catch (e) { /* noop */ }
    try {
      var r = document.getElementById(ROOT_ID)
      if (r && r.parentNode) r.parentNode.removeChild(r)
    } catch (e) { /* noop */ }
    /* 把"这一轮的状态"也清干净：新实例要重新置位 RUNNING，
       否则它自己的 9 秒兜底会因为 RUNNING 还是 true 而永远不生效 */
    try {
      window.__DSH_STARTUP_MIKU_RUNNING__ = false
      window.__DSH_STARTUP_MIKU_FINISHED__ = false
      if (window.__DSH_STARTUP_MIKU_SEEK_OWNER__ === GEN) {
        window.__DSH_STARTUP_MIKU_SEEKING__ = false
        try { delete window.__DSH_STARTUP_MIKU_SEEK_OWNER__ } catch (eOwner) { /* noop */ }
      }
    } catch (e) { /* noop */ }
  }

  /** 重播：先用 nextConfig 覆盖本次配置（设置页预览未保存草稿），再拆旧实例并重新挂载运行时。 */
  function injectSelf(nextConfig) {
    if (nextConfig && typeof nextConfig === 'object' && !(typeof Event === 'function' && nextConfig instanceof Event)) {
      var merged = {}
      var base = window.__DSH_STARTUP_MIKU__ || {}
      for (var bk in base) if (Object.prototype.hasOwnProperty.call(base, bk)) merged[bk] = base[bk]
      for (var nk in nextConfig) if (Object.prototype.hasOwnProperty.call(nextConfig, nk)) merged[nk] = nextConfig[nk]
      window.__DSH_STARTUP_MIKU__ = merged
    }
    var prev = window.__DSH_STARTUP_MIKU_API__
    if (prev && typeof prev.dispose === 'function' && prev.dispose !== noop) {
      try { prev.dispose() } catch (e) { /* 旧实例拆不干净也不能挡住重播 */ }
    }
    window.__DSH_STARTUP_MIKU_LOADED__ = false
    var old = document.getElementById(ROOT_ID)
    if (old && old.parentNode) old.parentNode.removeChild(old)
    window.__DSH_STARTUP_MIKU_SKIP__ = false

    /* 先把之前注入过的运行时脚本摘掉：同一个 src 反复挂会留下多条执行上下文，
       某些浏览器还会因为"同一 URL 已执行过"而直接跳过 —— 重播就静默失效了 */
    try {
      var stale = document.querySelectorAll('script[data-dsh-startup-miku-runtime]')
      for (var i = 0; i < stale.length; i++) {
        if (stale[i] && stale[i].parentNode) stale[i].parentNode.removeChild(stale[i])
      }
    } catch (e) { /* noop */ }

    var s = document.createElement('script')
    try { s.setAttribute('data-dsh-startup-miku-runtime', '1') } catch (e) { /* noop */ }
    /* 正式运行时由 Host 路由提供（加时间戳绕开缓存）；
       离线预览页会把相对路径写进 __DSH_STARTUP_MIKU_SCRIPT_URL__，file:// 下不加查询串。 */
    if (window.__DSH_STARTUP_MIKU_SCRIPT_URL__) {
      s.src = window.__DSH_STARTUP_MIKU_SCRIPT_URL__
    } else {
      s.src = '/dsh-startup-miku/splash.js?t=' + Date.now()
    }
    document.head.appendChild(s)
    return s
  }

  /* Host 侧的首屏兜底脚本已经判定"这次不播"（未启用 / 本会话已播 / 今日已播）：
     这里不再建 DOM，但仍然暴露 API，方便设置页按需重播。 */
  if (window.__DSH_STARTUP_MIKU_SKIP__ === true) {
    window.__DSH_STARTUP_MIKU_API__ = {
      replay: injectSelf,
      skip: function () {},
      finish: function () {},
      dispose: noop,
      config: C
    }
    return
  }

  /* 最后一道保险：脚本连 run() 都没进去（404 / 语法错 / 被拦）时，9 秒后无条件放行。
     判的是「有没有开始跑」而不是类名 —— `dsm-boot` 在 run() 之前就被摘掉了，
     按类名判等于永不生效（这正是旧实现漏掉的那类卡死）。 */
  setTimeout(function () {
    if (window.__DSH_STARTUP_MIKU_RUNNING__ === true || window.__DSH_STARTUP_MIKU_FINISHED__ === true) return
    failOpen(null, 'runtime-bootstrap-timeout')
  }, 9000)

  /* ── 小工具 ───────────────────────────────────────────────────────────── */
  function el(tag, cls, text) {
    var n = document.createElement(tag)
    if (cls) n.className = cls
    if (text != null) n.textContent = text
    return n
  }

  function svgWhale(cls) {
    var ns = 'http://www.w3.org/2000/svg'
    var svg = document.createElementNS(ns, 'svg')
    svg.setAttribute('viewBox', '0 0 50 50')
    svg.setAttribute('aria-hidden', 'true')
    if (cls) svg.setAttribute('class', cls)
    var p = document.createElementNS(ns, 'path')
    p.setAttribute('d', WHALE_PATH)
    p.setAttribute('fill-rule', 'nonzero')
    svg.appendChild(p)
    return svg
  }

  /** 逐字渐显：比逐字截断更稳（居中排版不会因为字宽变化而抖动） */
  function typeIn(host, text, stagger) {
    host.textContent = ''
    var frag = document.createDocumentFragment()
    var n = 0
    for (var i = 0; i < text.length; i++) {
      var ch = text.charAt(i)
      if (ch === ' ') {
        frag.appendChild(document.createTextNode('\u00a0'))
        continue
      }
      var s = el('span', 'dsm-ch', ch)
      s.style.transitionDelay = Math.round(n * stagger) + 'ms'
      frag.appendChild(s)
      n++
    }
    host.appendChild(frag)
  }

  function setIn(node, on, cls) {
    if (!node) return
    node.classList.toggle(cls || 'dsm-in', !!on)
  }

  /* ── DOM 搭建 ─────────────────────────────────────────────────────────── */
  var root = document.getElementById(ROOT_ID)
  if (!root) {
    root = el('div')
    root.id = ROOT_ID
    root.className = 'dsm-root'
    document.body.appendChild(root)
  }
  beginStartupExposure()
  paintVisualConfig()

  /* 启动期对外契约：
     1) body[data-dsh-startup-miku-running] —— 第三方只需一条 CSS 就能自己隐身；
     2) window.dshwRegisterMask(root) —— 浮层管理器据此把启动界面算进「当前最高可见层」。
     两者都在实例创建时登记、收尾时撤销，幂等且不抛。 */
  var unregisterMask = null
  function beginStartupExposure() {
    try {
      if (document.body) document.body.setAttribute('data-dsh-startup-miku-running', '')
    } catch (e) { /* noop */ }
    try {
      if (typeof window.dshwRegisterMask === 'function' && !unregisterMask) {
        unregisterMask = window.dshwRegisterMask(root)
      }
    } catch (e) { unregisterMask = null }
  }
  function endStartupExposure() {
    try {
      if (document.body) document.body.removeAttribute('data-dsh-startup-miku-running')
    } catch (e) { /* noop */ }
    try {
      if (typeof unregisterMask === 'function') unregisterMask()
    } catch (e) { /* noop */ }
    unregisterMask = null
  }

  /* Miku Edition：不透明优先。不读取任何玻璃透明 / 磨砂参数，不碰应用本体的 filter。
     这里仍主动清掉类名，避免热更新时残留旧版 dsm-glass。 */
  root.classList.remove('dsm-glass')

  var ui = {}
  var clockTimer = null
  var liveStep = -1
  var html =
    '<div class="dsm-plate"></div>' +
    '<div class="dsm-vignette"></div>' +
    '<div class="dsm-watermark"></div>' +
    '<div class="dsm-grain"></div>' +
    '<div class="dsm-black">' +
      '<div class="dsm-black-inner"></div>' +
      '<div class="dsm-sweep"></div>' +
    '</div>' +
    '<div class="dsm-wash"></div>' +
    '<header class="dsm-brand">' +
      '<div class="dsm-brand-1"></div><div class="dsm-brand-2"></div>' +
      '<div class="dsm-brand-3"><b></b><span></span></div>' +
    '</header>' +
    '<div class="dsm-miku-id" aria-hidden="true">' +
      '<span class="dsm-miku-id-num">01</span>' +
      '<span class="dsm-miku-id-copy"><b>HATSUNE MIKU</b><em>VOCAL LINK // <span class="dsm-miku-state">ONLINE</span></em></span>' +
      '<span class="dsm-miku-eq"><i></i><i></i><i></i><i></i><i></i></span>' +
    '</div>' +
    '<div class="dsm-miku-particles" aria-hidden="true"></div>' +
    '<div class="dsm-miku-ripple" aria-hidden="true"><i></i><i></i><i></i></div>' +
    '<div class="dsm-stepcount">[ 00 / 06 ] INIT</div>' +
    '<div class="dsm-center">' +
      '<div class="dsm-status"><span class="dsm-status-zh"></span><i class="dsm-caret"></i></div>' +
      '<div class="dsm-sub-en"></div>' +
      '<div class="dsm-rule"></div>' +
      '<div class="dsm-logo"></div>' +
      '<div class="dsm-dots" hidden></div>' +
    '</div>' +
    '<div class="dsm-idline"></div>' +
    '<div class="dsm-reticle"></div>' +
    '<div class="dsm-hex"></div>' +
    '<div class="dsm-welcome">' +
      '<div class="dsm-w1">WELCOME TO</div>' +
      '<div class="dsm-w2"></div>' +
      '<div class="dsm-w3"></div>' +
      '<div class="dsm-w4"></div>' +
      '<div class="dsm-miku-sign" aria-hidden="true">' +
        '<span class="dsm-miku-sign-name"><b>HATSUNE MIKU</b><i>初音ミク</i></span>' +
        '<span class="dsm-miku-wave"></span>' +
        '<span class="dsm-miku-sign-code"><b>01</b> // LINKED</span>' +
      '</div>' +
    '</div>' +
    '<div class="dsm-action">' +
      '<div class="dsm-card" hidden></div>' +
      '<button class="dsm-btn" type="button">' +
        '<span class="dsm-btn-zh"></span><span class="dsm-btn-en"></span>' +
      '</button>' +
      '<div class="dsm-hint"></div>' +
    '</div>' +
    '<div class="dsm-hold" role="progressbar" aria-label="Hold 2.5 seconds to skip" aria-valuemin="0" aria-valuemax="2500" aria-valuenow="0" aria-hidden="true">' +
      '<div class="dsm-hold-head"><span>HOLD TO SKIP</span><output class="dsm-hold-time">0.0 / 2.5s</output></div>' +
      '<div class="dsm-hold-track"><i class="dsm-hold-fill"></i></div>' +
    '</div>' +
    '<div class="dsm-frame">' +
      '<i class="dsm-corner dsm-c-tl"></i><i class="dsm-corner dsm-c-tr"></i>' +
      '<i class="dsm-corner dsm-c-bl"></i><i class="dsm-corner dsm-c-br"></i>' +
      '<div class="dsm-scanline"></div>' +
    '</div>' +
    '<div class="dsm-slats"></div>' +
    '<div class="dsm-voice"><i></i><i></i><i></i><i></i><i></i></div>' +
    '<div class="dsm-tempo" role="group" aria-label="语音与动画同步速度 / Playback speed">' +
      '<div class="dsm-tempo-head"><span class="dsm-tempo-label"><i></i>SYNC TEMPO</span><output class="dsm-tempo-value" aria-live="off">1.00×</output></div>' +
      '<input class="dsm-tempo-range" type="range" min="0.5" max="3" step="0.05" value="1" aria-label="同步变速倍率 / Playback speed">' +
      '<div class="dsm-tempo-presets" role="group" aria-label="速度档位 / Presets">' +
        '<button type="button" data-tempo="0.5">0.5×</button>' +
        '<button type="button" data-tempo="1">1×</button>' +
        '<button type="button" data-tempo="1.5">1.5×</button>' +
        '<button type="button" data-tempo="2">2×</button>' +
        '<button type="button" data-tempo="3">3×</button>' +
      '</div>' +
    '</div>' +
    '<div class="dsm-meta"><span class="dsm-meta-1"></span><span class="dsm-meta-2"></span></div>' +
    '<div class="dsm-skip">SKIP ▸</div>' +
    '<footer class="dsm-foot"><span></span><i></i></footer>' +
    '<div class="dsm-subtitle">' +
      '<span class="dsm-sub-zh"></span><span class="dsm-sub-en2"></span>' +
    '</div>' +
    '<div class="dsm-progress"><i></i></div>' +
    '<div class="dsm-bloom"></div>' +
    '<div class="dsm-streak"></div>' +
    '<div class="dsm-flash"></div>' +
    '<div class="dsm-miku-burst" aria-hidden="true"></div>'

  root.innerHTML = html

  function q(sel) { return root.querySelector(sel) }
  ui.plate = q('.dsm-plate')
  ui.watermark = q('.dsm-watermark')
  ui.black = q('.dsm-black')
  ui.blackInner = q('.dsm-black-inner')
  ui.sweep = q('.dsm-sweep')
  ui.wash = q('.dsm-wash')
  ui.flash = q('.dsm-flash')
  ui.bloom = q('.dsm-bloom')
  ui.streak = q('.dsm-streak')
  ui.vignette = q('.dsm-vignette')
  ui.brand = q('.dsm-brand')
  ui.center = q('.dsm-center')
  ui.brand1 = q('.dsm-brand-1')
  ui.brand2 = q('.dsm-brand-2')
  ui.brand3b = q('.dsm-brand-3 b')
  ui.brand3s = q('.dsm-brand-3 span')
  ui.stepcount = q('.dsm-stepcount')
  ui.status = q('.dsm-status')
  ui.statusZh = q('.dsm-status-zh')
  ui.caret = q('.dsm-caret')
  ui.subEn = q('.dsm-sub-en')
  ui.rule = q('.dsm-rule')
  ui.logo = q('.dsm-logo')
  ui.dots = q('.dsm-dots')
  ui.idline = q('.dsm-idline')
  ui.reticle = q('.dsm-reticle')
  ui.hex = q('.dsm-hex')
  ui.welcome = q('.dsm-welcome')
  ui.w1 = q('.dsm-w1')
  ui.w2 = q('.dsm-w2')
  ui.w3 = q('.dsm-w3')
  ui.w4 = q('.dsm-w4')
  ui.action = q('.dsm-action')
  ui.card = q('.dsm-card')
  ui.btn = q('.dsm-btn')
  ui.btnZh = q('.dsm-btn-zh')
  ui.btnEn = q('.dsm-btn-en')
  ui.hint = q('.dsm-hint')
  ui.hold = q('.dsm-hold')
  ui.holdFill = q('.dsm-hold-fill')
  ui.holdTime = q('.dsm-hold-time')
  ui.skip = q('.dsm-skip')
  ui.foot = q('.dsm-foot')
  ui.footText = q('.dsm-foot span')
  ui.subZh = q('.dsm-sub-zh')
  ui.subEn2 = q('.dsm-sub-en2')
  ui.progress = q('.dsm-progress')
  ui.bar = q('.dsm-progress i')
  ui.frame = q('.dsm-frame')
  ui.scanline = q('.dsm-scanline')
  ui.slats = q('.dsm-slats')
  ui.voice = q('.dsm-voice')
  ui.tempo = q('.dsm-tempo')
  ui.tempoRange = q('.dsm-tempo-range')
  ui.tempoOut = q('.dsm-tempo-value')
  ui.tempoPresets = Array.prototype.slice.call(root.querySelectorAll('.dsm-tempo-presets button'))
  ui.meta = q('.dsm-meta')
  ui.meta1 = q('.dsm-meta-1')
  ui.meta2 = q('.dsm-meta-2')
  ui.mikuId = q('.dsm-miku-id')
  ui.mikuState = q('.dsm-miku-state')
  ui.mikuWave = q('.dsm-miku-wave')
  ui.mikuParticles = q('.dsm-miku-particles')
  ui.mikuRipple = q('.dsm-miku-ripple')
  ui.mikuBurst = q('.dsm-miku-burst')

  /* 内容填充 */
  ui.brand1.textContent = C.brand1
  ui.brand2.textContent = C.brand2
  ui.brand3b.textContent = C.brand3a
  ui.brand3s.textContent = C.brand3b
  ui.footText.textContent = C.footer
  ui.w2.textContent = C.welcomeBox
  ui.w4.textContent = txt.welcome(C.identity)
  ui.idline.textContent = '· ID CONFIRMED : ' + C.identityId

  ;(function blackStage() {
    var inner = ui.blackInner
    var whale = svgWhale('dsm-whale')
    ui.blackWhale = whale
    inner.appendChild(whale)
    inner.appendChild(el('div', 'dsm-black-zh', C.orgZh))
    var en = el('div', 'dsm-black-en', C.orgEn)
    inner.appendChild(en)
    inner.appendChild(el('div', 'dsm-black-sub', C.orgSub))
    var mikuBoot = el('div', 'dsm-miku-boot')
    function bootEq(pink) {
      var eq = el('span', 'dsm-miku-boot-eq' + (pink ? ' dsm-miku-boot-eq-pink' : ''))
      var heights = [36, 68, 46, 100, 62, 86, 34]
      for (var k = 0; k < heights.length; k++) {
        var iv = el('i')
        iv.style.height = heights[k] + '%'
        eq.appendChild(iv)
      }
      return eq
    }
    mikuBoot.appendChild(el('i', 'dsm-miku-boot-rule'))
    mikuBoot.appendChild(bootEq(false))
    mikuBoot.appendChild(el('span', null, 'HATSUNE MIKU  //  VOCAL LINK 01'))
    mikuBoot.appendChild(bootEq(true))
    mikuBoot.appendChild(el('i', 'dsm-miku-boot-rule dsm-miku-pink'))
    inner.appendChild(mikuBoot)
    ui.blackEn = en
  })()

  ;(function logoStage() {
    ui.logo.appendChild(svgWhale())
    ui.logo.appendChild(el('div', 'dsm-logolabel', 'D E E P S E E K'))
  })()

  ;(function welcomeLogo() {
    ui.w3.appendChild(svgWhale())
    ui.w3.appendChild(el('span', 'dsm-w3label', 'D E E P S E E K  ·  H A R N E S S'))
  })()

  ;(function mikuWaveform() {
    if (!ui.mikuWave) return
    var heights = [30, 52, 44, 78, 62, 100, 72, 46, 84, 54, 36, 58, 88, 64, 96, 70, 48, 80, 40, 56, 28]
    for (var m = 0; m < heights.length; m++) {
      var bar = el('i')
      bar.style.height = heights[m] + '%'
      bar.style.animationDelay = (-((m * 137) % 900)) + 'ms'
      ui.mikuWave.appendChild(bar)
    }
  })()

  ;(function mikuAmbientGlyphs() {
    if (!ui.mikuParticles) return
    /* 只在原版留白里漂浮的轻量字符，不是底图：01 / 音符 / 39，全部是页面上的文字节点。 */
    var lanes = [
      ['01', 7, 31, 15, 17, 18, -5, 0], ['♪', 16, 57, 12, 21, -26, 10, 1], ['10', 12, 82, 11, 23, 22, -3, 0],
      ['01', 25, 17, 13, 19, 28, -8, 1], ['♫', 30, 81, 13, 20, -14, 12, 0], ['01', 36, 12, 11, 18, 20, -4, 0],
      ['10', 41, 89, 12, 22, -28, 11, 1], ['01', 48, 16, 12, 19, 28, -6, 0], ['♪', 54, 84, 14, 24, -12, 9, 1],
      ['39', 61, 10, 11, 17, 23, 6, 0], ['01', 69, 89, 13, 21, -22, -7, 0], ['♫', 76, 23, 15, 20, 24, 8, 1],
      ['01', 82, 70, 13, 18, -17, -4, 0], ['39', 87, 51, 11, 22, 20, 8, 1], ['01', 94, 31, 14, 19, -22, -9, 0],
      ['10', 91, 82, 11, 24, 16, 12, 0], ['♪', 85, 13, 12, 20, 24, -7, 1], ['01', 20, 89, 14, 22, -24, -6, 0],
      ['01', 66, 92, 11, 21, 22, 5, 0], ['♫', 9, 16, 14, 23, 16, 9, 1], ['01', 51, 91, 10, 18, -28, 6, 0]
    ]
    for (var g = 0; g < lanes.length; g++) {
      var p = lanes[g]
      var node = el('span', 'dsm-miku-particle' + (p[7] ? ' dsm-miku-particle-pink' : '') + (p[0] === '01' || p[0] === '39' || p[0] === '10' ? ' dsm-miku-particle-fig' : ''))
      node.textContent = p[0]
      node.style.left = p[1] + '%'
      node.style.top = p[2] + '%'
      node.style.fontSize = p[3] + 'px'
      node.style.animationDuration = p[4] + 's'
      node.style.animationDelay = p[5] + 's'
      node.style.setProperty('--miku-drift', p[6] + 'px')
      node.style.setProperty('--miku-alpha', (p[7] ? 0.27 : 0.22).toString())
      ui.mikuParticles.appendChild(node)
    }
  })()

  ;(function watermark() {
    var boxes = [
      [0.60, 0.02, 0.16, 0.96], [0.78, 0.02, 0.16, 0.96], [0.96, 0.02, 0.16, 0.96],
      [0.05, 0.02, 0.10, 0.5]
    ]
    for (var i = 0; i < boxes.length; i++) {
      var b = boxes[i]
      var n = el('div', 'dsm-wm')
      n.style.left = (b[0] * 100) + '%'
      n.style.top = (b[1] * 100) + '%'
      n.style.width = (b[2] * 100) + '%'
      n.style.height = (b[3] * 100) + '%'
      ui.watermark.appendChild(n)
    }
  })()

  /* 左侧六格阶段柱 + 品牌块下方的小字数据行 + 实时时钟 */
  ;(function slatsAndMeta() {
    for (var i = 0; i < STEPS.length + 1; i++) ui.slats.appendChild(el('i', 'dsm-slat'))
    ui.meta1.textContent = 'REV 0.1.0 · WEB PROFILE'
    paintClock()
    clockTimer = setInterval(paintClock, 1000)
  })()

  ;(function reticle() {
    var ns = 'http://www.w3.org/2000/svg'
    var svg = document.createElementNS(ns, 'svg')
    svg.setAttribute('viewBox', '0 0 400 400')
    /* Miku Tech HUD：全部收在 r≤172 的准星画布里，沿用同一条 WAAPI 时间轴。
       刻度盘 / 声库数据环 / 双马尾光迹 / 微分环 / 呼吸脉冲都只是细线，
       不新增外层容器，也不向画布外溢出。减少动态时只留静态刻度。 */
    function techCircle(r, cls) {
      var c = document.createElementNS(ns, 'circle')
      c.setAttribute('class', cls)
      c.setAttribute('cx', '200'); c.setAttribute('cy', '200'); c.setAttribute('r', String(r))
      return c
    }
    function techText(cls, y, value) {
      var t = document.createElementNS(ns, 'text')
      t.setAttribute('class', cls)
      t.setAttribute('x', '200'); t.setAttribute('y', String(y)); t.setAttribute('text-anchor', 'middle')
      t.textContent = value
      return t
    }
    /* 全息黑胶：把终幕准星本身做成一张正在转的唱片。
       SVG 渐变、唱纹、彩色唱标与中心轴孔全部是代码绘制；唱片随统一时钟旋转。
       主唱纹 r67–r146 的线宽/明暗略作交替，模拟密纹唱片的沟槽层次。 */
    var defs = document.createElementNS(ns, 'defs')
    function vinylGradient(id, cls, offsets) {
      var grad = document.createElementNS(ns, 'radialGradient')
      grad.setAttribute('id', id)
      grad.setAttribute('cx', '38%')
      grad.setAttribute('cy', '31%')
      grad.setAttribute('r', '82%')
      for (var k = 0; k < offsets.length; k++) {
        var stop = document.createElementNS(ns, 'stop')
        stop.setAttribute('offset', offsets[k])
        stop.setAttribute('class', cls + k)
        grad.appendChild(stop)
      }
      return grad
    }
    defs.appendChild(vinylGradient('dsm-vinyl-disc-grad', 'dsm-vinyl-disc-s', [0, 0.28, 0.55, 0.79, 1]))
    defs.appendChild(vinylGradient('dsm-vinyl-label-grad', 'dsm-vinyl-label-s', [0, 0.48, 0.8, 1]))
    svg.appendChild(defs)

    var vinyl = document.createElementNS(ns, 'g')
    vinyl.setAttribute('class', 'dsm-tech-vinyl')
    vinyl.appendChild(techCircle(146, 'dsm-vinyl-disc'))
    var grooves = document.createElementNS(ns, 'g')
    grooves.setAttribute('class', 'dsm-vinyl-grooves')
    var grooveKinds = ['', '', ' dsm-vinyl-groove-hi', '', ' dsm-vinyl-groove-soft', '', '']
    for (var gi = 0, gr = 67.4; gr <= 146.1; gr += 2.55, gi++) {
      grooves.appendChild(techCircle(gr, 'dsm-vinyl-groove' + grooveKinds[gi % grooveKinds.length]))
    }
    vinyl.appendChild(grooves)
    vinyl.appendChild(techCircle(64, 'dsm-vinyl-label'))
    vinyl.appendChild(techCircle(59.5, 'dsm-vinyl-label-rim'))
    var la = techCircle(55, 'dsm-vinyl-label-arc dsm-vinyl-label-arc-a'); vinyl.appendChild(la)
    var lb = techCircle(55, 'dsm-vinyl-label-arc dsm-vinyl-label-arc-b'); vinyl.appendChild(lb)
    vinyl.appendChild(techCircle(49, 'dsm-vinyl-label-fine'))
    vinyl.appendChild(techCircle(42, 'dsm-vinyl-label-code'))
    vinyl.appendChild(techCircle(8.2, 'dsm-vinyl-spindle-ring'))
    vinyl.appendChild(techCircle(4.1, 'dsm-vinyl-spindle'))
    svg.appendChild(vinyl)
    /* 盘面左右两侧的机械风半透明红色 0 / 1：固定朝向，不随唱纹一起旋转。 */
    var mikuMark = document.createElementNS(ns, 'g')
    mikuMark.setAttribute('class', 'dsm-vinyl-miku-mark')
    function markPath(cls, d) {
      var mp = document.createElementNS(ns, 'path')
      mp.setAttribute('class', cls)
      mp.setAttribute('d', d)
      return mp
    }
    mikuMark.appendChild(markPath('dsm-vinyl-miku-zero', 'M84 138 H116 L138 160 V224 L116 246 H84 L62 224 V160 Z M90 156 H110 L120 166 V218 L110 228 H90 L80 218 V166 Z'))
    mikuMark.appendChild(markPath('dsm-vinyl-miku-one', 'M300 138 H314 V228 H336 V246 H272 V228 H294 V172 L276 190 L262 176 Z'))
    svg.appendChild(mikuMark)
    var ticks = document.createElementNS(ns, 'g')
    ticks.setAttribute('class', 'dsm-tech-ticks')
    for (var ti = 0; ti < 72; ti++) {
      var major = ti % 3 === 0
      var tr = (ti * 5 - 90) * Math.PI / 180
      var r0 = major ? 160 : 166, r1 = 172
      var tick = document.createElementNS(ns, 'line')
      tick.setAttribute('class', major ? 'dsm-tech-tick dsm-tech-major' : 'dsm-tech-tick')
      tick.setAttribute('x1', (200 + r0 * Math.cos(tr)).toFixed(2)); tick.setAttribute('y1', (200 + r0 * Math.sin(tr)).toFixed(2))
      tick.setAttribute('x2', (200 + r1 * Math.cos(tr)).toFixed(2)); tick.setAttribute('y2', (200 + r1 * Math.sin(tr)).toFixed(2))
      ticks.appendChild(tick)
    }
    svg.appendChild(ticks)
    svg.appendChild(techCircle(158, 'dsm-tech-halo'))
    svg.appendChild(techCircle(136, 'dsm-tech-data'))
    svg.appendChild(techCircle(91, 'dsm-tech-micro'))
    svg.appendChild(techCircle(76, 'dsm-tech-pulse'))
    svg.appendChild(techText('dsm-tech-label', 70, '♪ HATSUNE MIKU // 01 ♪'))
    svg.appendChild(techText('dsm-tech-label dsm-tech-label-pink', 337, 'VOCAL SYNTH // 39 ♪'))
    function arc(cx, cy, r, a0, a1, cls, cap) {
      var rad = function (d) { return (d - 90) * Math.PI / 180 }
      var x0 = cx + r * Math.cos(rad(a0)), y0 = cy + r * Math.sin(rad(a0))
      var x1 = cx + r * Math.cos(rad(a1)), y1 = cy + r * Math.sin(rad(a1))
      var large = (a1 - a0) > 180 ? 1 : 0
      var p = document.createElementNS(ns, 'path')
      p.setAttribute('d', 'M' + x0.toFixed(2) + ' ' + y0.toFixed(2) +
        ' A' + r + ' ' + r + ' 0 ' + large + ' 1 ' + x1.toFixed(2) + ' ' + y1.toFixed(2))
      p.setAttribute('class', cls)
      if (cap) p.setAttribute('stroke-linecap', cap)
      return { node: p, x: x1, y: y1, x0: x0, y0: y0 }
    }
    var gA = document.createElementNS(ns, 'g')
    gA.setAttribute('class', 'dsm-ret-rot-a')
    /* 300° 弧，缺口留在正下方 6 点钟方向：底部字幕永远不会被压到，
       弧末端圆点落在 5 点钟位置，和原片一致。 */
    var a = arc(200, 200, 150, 215, 505, 'dsm-ring-a', 'round')
    gA.appendChild(a.node)
    var da = document.createElementNS(ns, 'circle')
    da.setAttribute('class', 'dsm-dot-a')
    da.setAttribute('cx', a.x.toFixed(2)); da.setAttribute('cy', a.y.toFixed(2)); da.setAttribute('r', '7')
    gA.appendChild(da)
    svg.appendChild(gA)

    var gB = document.createElementNS(ns, 'g')
    gB.setAttribute('class', 'dsm-ret-rot-b')
    var b = arc(200, 200, 104, 200, 490, 'dsm-ring-b', 'round')
    gB.appendChild(b.node)
    var db = document.createElementNS(ns, 'circle')
    db.setAttribute('class', 'dsm-dot-b')
    db.setAttribute('cx', b.x0.toFixed(2)); db.setAttribute('cy', b.y0.toFixed(2)); db.setAttribute('r', '4')
    gB.appendChild(db)
    svg.appendChild(gB)

    var gC = document.createElementNS(ns, 'g')
    var bl = arc(200, 200, 62, 118, 242, 'dsm-bracket', 'round')
    var br = arc(200, 200, 62, 298, 62, 'dsm-bracket', 'round')
    gC.appendChild(bl.node); gC.appendChild(br.node)
    svg.appendChild(gC)

    var pts = [[152, 132], [252, 268], [278, 150]]
    for (var i = 0; i < pts.length; i++) {
      var c = document.createElementNS(ns, 'circle')
      c.setAttribute('class', i === 1 ? 'dsm-dot-o dsm-dot-pink' : 'dsm-dot-o')
      c.setAttribute('cx', pts[i][0]); c.setAttribute('cy', pts[i][1]); c.setAttribute('r', '2.8')
      svg.appendChild(c)
    }
    ui.reticle.appendChild(svg)

  })()

  /* ── 统一时间轴 / 同步变速 ──────────────────────────────────────────────
   * 所有等待、CSS 动画与 WAAPI 动画都只看 C.speed；语音 BufferSource 也用它。
   * rAF 只累计「没暂停时的墙钟增量 × 倍率」，不依赖帧率累加，所以掉帧不会
   * 让动画/文字走慢；视觉动画由浏览器合成线程播放，再用 Animation.playbackRate
   * 套用同一倍率，因此不用逐帧 setState 也能实时换挡。
   * 隐藏窗口或 WebAudio 被系统挂起时，时钟和所有动画一起冻结，恢复后续播。 */
  var timers = []
  var waiters = []
  var skipped = false
  var finished = false
  var openingLine = null /* 首句预热：主界面一露出就起播，第一幕直接复用同一个 Promise */
  var hexTimer = null
  var rawNow = (window.performance && typeof window.performance.now === 'function')
    ? function () { return window.performance.now() }
    : function () { return Date.now() }
  var raf = window.requestAnimationFrame
    ? window.requestAnimationFrame.bind(window)
    : function (cb) { return setTimeout(function () { cb(rawNow()) }, 16) }
  var clock = { running: false, base: 0, last: rawNow(), paused: false, raf: 0 }
  var clockTicking = false
  var clockHold = { hidden: false, audio: false, user: false }
  var heldAnimations = typeof WeakSet === 'function' ? new WeakSet() : null

  function ms(base) { return Math.max(0, Number(base) || 0) }

  function clockNow() {
    if (!clock.running) return clock.base
    var t = rawNow()
    if (!clock.paused) {
      var delta = Math.max(0, t - clock.last)
      /* 某些桌面壳从睡眠恢复会给出巨大的 delta；只按一帧上限追，避免画面瞬跳 */
      clock.base += Math.min(delta, 250) * C.speed
    }
    clock.last = t
    return clock.base
  }

  function syncAnimations() {
    if (!root || typeof root.getAnimations !== 'function') return
    var list
    try { list = root.getAnimations({ subtree: true }) } catch (e) { return }
    for (var i = 0; i < list.length; i++) {
      var a = list[i]
      try {
        if (a.playbackRate !== C.speed && typeof a.updatePlaybackRate === 'function') a.updatePlaybackRate(C.speed)
        if (a.playbackRate !== C.speed) a.playbackRate = C.speed
        if (clock.paused) {
          if (a.playState === 'running') {
            a.pause()
            if (heldAnimations) heldAnimations.add(a)
          }
        } else if (heldAnimations && heldAnimations.has(a)) {
          heldAnimations.delete(a)
          if (a.playState === 'paused') a.play()
        }
      } catch (e2) { /* 已结束的 transition / 浏览器不支持的动画忽略 */ }
    }
  }

  function applyClockHold() {
    var shouldPause = !!(clockHold.hidden || clockHold.audio || clockHold.user)
    if (clock.paused === shouldPause) return
    clock.last = rawNow()
    clock.paused = shouldPause
    root.dataset.clock = shouldPause ? 'paused' : 'running'
    syncAnimations()
  }

  function heartbeat() {
    /* 给宿主白屏看门狗：只有 JS 主线程真的在跑、时间线仍活着才更新。 */
    window.__DSH_STARTUP_MIKU_HEARTBEAT__ = Date.now()
  }

  function pumpWaiters() {
    var snapshot = waiters.slice()
    for (var i = 0; i < snapshot.length; i++) {
      var f = snapshot[i]
      if (f && f.due != null && !f.done && clock.base >= f.due) {
        try { f() } catch (e) { /* 单个等待回调出错不能拖停时间轴 */ }
      }
    }
  }

  function clockTick() {
    if (finished) { clock.raf = 0; return }
    /* 真实浏览器里 rAF 异步触发；同步 polyfill/测试桩若立刻回调，不能无限递归。 */
    if (clockTicking) return
    clockTicking = true
    try {
      clockNow()
      heartbeat()
      syncAnimations()
      pumpWaiters()
      clock.raf = raf(clockTick)
    } finally { clockTicking = false }
  }

  function startClock() {
    if (clock.running) return
    clock.running = true
    clock.base = 0
    clock.last = rawNow()
    clock.raf = raf(clockTick)
  }

  function stopClock() {
    clock.running = false
    if (clock.raf && window.cancelAnimationFrame) window.cancelAnimationFrame(clock.raf)
    clock.raf = 0
  }

  function wait(base) {
    return new Promise(function (resolve) {
      if (skipped || finished) return resolve()
      var done = false
      function fin() {
        if (done) return
        done = true
        var i = waiters.indexOf(fin)
        if (i >= 0) waiters.splice(i, 1)
        resolve()
      }
      var delay = ms(base)
      if (delay <= 0) return fin()
      fin.done = false
      fin.due = clockNow() + delay
      waiters.push(fin)
    })
  }

  function waitAction() {
    return new Promise(function (resolve) {
      if (skipped || !C.requireInteraction || seekMode) return resolve()
      /* 等用户操作期间不上弦：正在犹豫的人不该被看门狗踢出去 */
      disarmStall()
      var done = false
      function fin() {
        if (done) return
        done = true
        cleanup()
        armStall()
        resolve()
      }
      function onKey(e) {
        if (!isMikuAdvanceKey(e) || e.repeat || e.isComposing || e.ctrlKey || e.altKey || e.metaKey) return
        if (isKeyboardControl(e.target)) return
        /* 允许跳过时由 keyup 区分轻点与长按；不允许跳过时保持按下即推进。 */
        if (C.allowSkip) return
        e.preventDefault(); mikuPulse(e); fin()
      }
      function onKeyUp(e) {
        if (!isMikuAdvanceKey(e) || e.isComposing || e.ctrlKey || e.altKey || e.metaKey) return
        if (isKeyboardControl(e.target)) return
        if (!C.allowSkip) return
        if (hold.suppressKeyTap) { e.preventDefault(); hold.suppressKeyTap = false; return }
        e.preventDefault(); mikuPulse(e); fin()
      }
      function onClick(e) {
        e.preventDefault()
        if (e.currentTarget === ui.action && ui.btn.contains(e.target)) return // 只让按钮自己的监听触发一次
        mikuPulse(e); fin()
      }
      function cleanup() {
        ui.btn.removeEventListener('click', onClick)
        ui.action.removeEventListener('click', onClick)
        document.removeEventListener('keydown', onKey)
        document.removeEventListener('keyup', onKeyUp)
        var i = waiters.indexOf(fin)
        if (i >= 0) waiters.splice(i, 1)
      }
      ui.btn.addEventListener('click', onClick)
      ui.action.addEventListener('click', onClick)
      document.addEventListener('keydown', onKey)
      document.addEventListener('keyup', onKeyUp)
      waiters.push(fin)
    })
  }

  function releaseAll() {
    for (var i = 0; i < timers.length; i++) clearTimeout(timers[i])
    timers.length = 0
    var list = waiters.slice()
    waiters.length = 0
    for (var j = 0; j < list.length; j++) { try { list[j]() } catch (err) { /* noop */ } }
  }

  function setProgress(p) {
    var pct = Math.max(0, Math.min(1, p))
    ui.bar.style.width = Math.round(pct * 100) + '%'
  }

  /** 六格阶段柱：走过的压暗、当前的拉满并点亮主题橙 */
  function setSlats(active) {
    var items = ui.slats.children
    for (var i = 0; i < items.length; i++) {
      var idx = i + 1
      items[i].classList.toggle('dsm-on', idx === active)
      items[i].classList.toggle('dsm-past', idx < active)
    }
  }

  /** 扫描线自上而下扫一遍（底板洗白后一次，验准时再一次） */
  function sweep() {
    if (!ui.scanline) return
    ui.scanline.classList.remove('dsm-go')
    void ui.scanline.offsetWidth
    ui.scanline.classList.add('dsm-go')
  }

  function paintClock() {
    var d = new Date()
    var pad = function (n) { return (n < 10 ? '0' : '') + n }
    ui.meta2.textContent = pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds())
  }

  function setSubtitle(zh, en) {
    ui.subZh.classList.remove('dsm-in')
    ui.subEn2.classList.remove('dsm-in')
    wait(140).then(function () {
      if (finished) return
      ui.subZh.textContent = zh || ''
      ui.subEn2.textContent = en || ''
      ui.subZh.classList.add('dsm-in')
      if (en) ui.subEn2.classList.add('dsm-in')
    })
  }

  function setStepCount(i, code) {
    var totalSteps = STEPS.length + 1
    ui.stepcount.textContent = '[ ' + String(i).padStart(2, '0') + ' / ' +
      String(totalSteps).padStart(2, '0') + ' ] ' + code
    /* 每一幕换岗时让 HUD 的细光栅从上向下巡场一次；纯 CSS 动画，可被倍率/暂停统一调度。 */
    if (ui.frame) {
      ui.frame.classList.remove('dsm-sig')
      void ui.frame.offsetWidth
      ui.frame.classList.add('dsm-sig')
    }
  }

  function startHex() {
    var lines = 12
    function line() {
      var s = ''
      for (var i = 0; i < 26; i++) {
        s += '0123456789ABCDEF'.charAt(Math.floor(Math.random() * 16))
        if (i % 2 === 1) s += ' '
      }
      return s
    }
    function paint() {
      /* 原版十六进制瀑布保留，第三行嵌入声库铭牌（避开顶部渐隐遮罩）。 */
      var out = [' ', ' ', '<span class="dsm-hex-sign">HATSUNE MIKU // VOICE BANK 01</span>']
      for (var i = 0; i < lines - 1; i++) out.push(line())
      ui.hex.innerHTML = out.join('<br>')
    }
    paint()
    ui.hex.classList.add('dsm-in')
    sfx.tickRun()
    /* 采样共享时钟：累计走过 110ms 才刷新一行，换挡立即改变雨速。 */
    var hexPaintedAt = clockNow()
    hexTimer = setInterval(function () {
      var t = clockNow()
      if (t - hexPaintedAt >= 110) { hexPaintedAt = t; paint() }
    }, 32)
  }
  function stopHex() {
    if (hexTimer) { clearInterval(hexTimer); hexTimer = null }
    ui.hex.classList.remove('dsm-in')
  }

  /* ── 氛围音效引擎（与语音完全独立）────────────────────────────────────
   * 语音的唯一来源仍是上面的 18 条 mikuTTS RVC 母带；本引擎只合成/播放非语音音效。
   * audio 模式：先使用原版 sfx-tick.mp3 / sfx-ticks-run.mp3，缺文件或解码失败时
   *             无缝退回 Web Audio 合成。synth 模式：全部由 Web Audio 即时合成。
   * 转场 noise、双音确认、上行 reveal 与终幕四音和弦均为合成，不加载外部文件。
   * 自动播放策略：首次真实手势解锁；未解锁时不把开场音排队到首次点击时突然齐响。 */
  var sfx = (function () {
    var ASSETS = { 'sfx-tick.mp3': true, 'sfx-ticks-run.mp3': true }
    var ctx = null, master = null, buffers = {}, loading = {}, active = [], unlocked = false
    var counts = { tick: 0, confirm: 0, tickRun: 0, step: 0, sweep: 0, rise: 0, chime: 0, assets: 0, synth: 0 }
    function gainVolume() { var n = Number(C.soundVolume); return Math.max(0, Math.min(1, isFinite(n) ? n : DEFAULTS.soundVolume)) }
    function enabled() { return C.sound !== false && !finished && !skipped }
    function ac() {
      if (ctx) return ctx
      try {
        var AC = window.AudioContext || window.webkitAudioContext
        if (!AC) return null
        ctx = new AC()
        master = ctx.createGain()
        master.gain.value = gainVolume()
        master.connect(ctx.destination)
      } catch (e) { ctx = null; master = null }
      return ctx
    }
    function canPlay() {
      if (!enabled()) return false
      var c = ac()
      if (!c) return false
      /* 放行规则：系统已自动允许播放，或本次会话已经由真实手势解锁。 */
      if (c.state === 'running') return true
      if (!unlocked) return false
      if (c.state === 'suspended' && c.resume) { try { var p = c.resume(); if (p && p.catch) p.catch(noop) } catch (e) {} }
      return true
    }
    function track(node) {
      active.push(node)
      node.onended = function () { var i = active.indexOf(node); if (i !== -1) active.splice(i, 1) }
    }
    function url(name) { return '/dsh-startup-miku/asset/' + encodeURIComponent(name) }
    function loadAsset(name) {
      if (!ASSETS[name] || buffers[name]) return Promise.resolve(buffers[name] || null)
      if (loading[name]) return loading[name]
      var c = ctx
      if (!c && (C.sfx !== 'audio')) return Promise.resolve(null)
      if (!c) c = ac()
      if (!c || !c.decodeAudioData || typeof fetch !== 'function') return Promise.resolve(null)
      var pending
      try {
        pending = fetch(url(name), { cache: 'force-cache' }).then(function (r) {
          if (!r || !r.ok) throw new Error('sfx http ' + (r && r.status))
          return r.arrayBuffer()
        }).then(function (buf) {
          return new Promise(function (resolve, reject) {
            try {
              var ret = c.decodeAudioData(buf, resolve, reject)
              if (ret && typeof ret.then === 'function') ret.then(resolve, reject)
            } catch (e) { reject(e) }
          })
        }).then(function (decoded) {
          if (decoded) buffers[name] = decoded
          delete loading[name]
          return decoded || null
        }).catch(function () { delete loading[name]; return null })
      } catch (e) { delete loading[name]; return Promise.resolve(null) }
      loading[name] = pending
      return pending
    }
    function preload() {
      if (!enabled() || C.sfx === 'synth') return
      var c = ac()
      if (!c) return
      loadAsset('sfx-tick.mp3')
      loadAsset('sfx-ticks-run.mp3')
    }
    function remove(node) { var i = active.indexOf(node); if (i !== -1) active.splice(i, 1) }
    function playAsset(name, gain, rate) {
      if (C.sfx !== 'audio' || !canPlay() || !buffers[name] || !ctx) return false
      var src = null, g = null
      try {
        src = ctx.createBufferSource(); g = ctx.createGain()
        src.buffer = buffers[name]
        src.playbackRate.value = Math.max(0.5, Math.min(3, Number(rate) || 1))
        g.gain.value = Math.max(0, gain || 0)
        src.connect(g); g.connect(master)
        var end = function () { remove(src); var i = active.indexOf(g); if (i !== -1) active.splice(i, 1) }
        src.onended = end
        active.push(src, g)
        counts.assets++
        src.start()
        return true
      } catch (e) { if (src) remove(src); if (g) remove(g); return false }
    }
    /* 单个带包络的振荡器。glide 目标存在时做指数滑音，模拟原版电子提示的质感。 */
    function tone(freq, dur, type, gain, delay, glide) {
      if (!canPlay() || !ctx) return
      try {
        var t = ctx.currentTime + Math.max(0, delay || 0)
        var osc = ctx.createOscillator(), g = ctx.createGain()
        osc.type = type || 'sine'
        osc.frequency.setValueAtTime(Math.max(20, freq), t)
        if (glide) osc.frequency.exponentialRampToValueAtTime(Math.max(20, glide), t + dur * 0.9)
        var peak = Math.max(0.0002, Math.min(0.5, gain))
        g.gain.setValueAtTime(0.0001, t)
        g.gain.exponentialRampToValueAtTime(peak, t + Math.min(0.018, dur * 0.25))
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
        osc.connect(g); g.connect(master)
        var end = function () { remove(osc); remove(g) }
        osc.onended = end
        active.push(osc, g)
        counts.synth++
        osc.start(t); osc.stop(t + dur + 0.03)
      } catch (e) { /* 单个音色失败不能阻断动画。 */ }
    }
    /* 带通扫频噪声：洗白/揭幕时的空气感转场，不包含任何语音成分。 */
    function noise(dur, gain) {
      if (!canPlay() || !ctx) return
      try {
        var length = Math.max(1, Math.floor(ctx.sampleRate * dur))
        var buf = ctx.createBuffer(1, length, ctx.sampleRate), data = buf.getChannelData(0)
        for (var i = 0; i < length; i++) data[i] = Math.random() * 2 - 1
        var src = ctx.createBufferSource(); src.buffer = buf
        var filter = ctx.createBiquadFilter(); filter.type = 'bandpass'; filter.Q.value = 0.8
        var g = ctx.createGain(), t = ctx.currentTime
        filter.frequency.setValueAtTime(420, t)
        filter.frequency.exponentialRampToValueAtTime(3200, t + dur * 0.55)
        filter.frequency.exponentialRampToValueAtTime(780, t + dur)
        g.gain.setValueAtTime(0.0001, t)
        g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t + dur * 0.28)
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
        src.connect(filter); filter.connect(g); g.connect(master)
        var end = function () { remove(src); remove(filter); remove(g) }
        src.onended = end
        active.push(src, filter, g)
        counts.synth++
        src.start(t)
      } catch (e) { /* 无噪声能力时静默降级。 */ }
    }
    function tick() {
      if (!canPlay()) return
      counts.tick++
      if (!playAsset('sfx-tick.mp3', 0.56)) tone(1480, 0.055, 'triangle', 0.105, 0)
    }
    function confirm() {
      if (!canPlay()) return
      counts.confirm++
      if (!playAsset('sfx-tick.mp3', 0.86)) { tone(1046.5, 0.085, 'triangle', 0.12, 0); tone(1568, 0.12, 'triangle', 0.1, 0.07) }
    }
    function tickRun() {
      if (!canPlay()) return
      counts.tickRun++
      if (!playAsset('sfx-ticks-run.mp3', 0.5)) {
        for (var i = 0; i < 5; i++) tone(1174.66 + (i % 2) * 196, 0.045, 'square', 0.035, i * 0.07)
      }
    }
    function step() {
      if (!canPlay()) return
      counts.step++
      if (!playAsset('sfx-tick.mp3', 0.42)) { tone(880, 0.055, 'sine', 0.075, 0); tone(1320, 0.085, 'sine', 0.065, 0.06) }
    }
    function sweep() {
      if (!canPlay()) return
      counts.sweep++; noise(0.58, 0.15)
    }
    function rise() {
      if (!canPlay()) return
      counts.rise++
      tone(220, 1.05, 'sine', 0.12, 0, 660)
      tone(440, 0.9, 'triangle', 0.035, 0.1, 990)
    }
    function chime() {
      if (!canPlay()) return
      counts.chime++
      /* 「初音・破晓」：原创的 WebAudio 合成欢迎乐句，无采样、无歌词。
         Am(add9) → Fmaj7 → C(add9) → G/B → C 的级进上行：先留一点夜的悬念，
         再把大三度推出来，像冷色屏幕逐渐亮成暖光，作为整场启动的收束。 */
      var lift = [
        /* 夜幕根音与上行的五声音阶铃：A3 → E4 G4 A4 C5 E5，克制、留白 */
        [110.00, 2.20, 'sine', 0.080, 0.00],
        [220.00, 1.60, 'sine', 0.055, 0.00],
        [329.63, 0.95, 'triangle', 0.045, 0.06],
        [392.00, 1.25, 'sine', 0.102, 0.17],
        [440.00, 1.25, 'triangle', 0.060, 0.28],
        [523.25, 1.35, 'sine', 0.116, 0.40],
        [659.25, 1.55, 'sine', 0.090, 0.56],
        /* Fmaj7 暖垫展开：F3 A3 C4 E4，加厚的不是音量而是希望 */
        [130.81, 2.15, 'sine', 0.052, 0.48],
        [174.61, 1.85, 'triangle', 0.045, 0.48],
        [261.63, 1.85, 'sine', 0.058, 0.52],
        [329.63, 1.85, 'sine', 0.043, 0.56],
        /* 转调落点 C 大三和弦：G3 C4 E4 G4 C5，完整而明亮的解决 */
        [196.00, 2.20, 'sine', 0.054, 0.96],
        [261.63, 2.35, 'triangle', 0.070, 1.00],
        [329.63, 2.45, 'sine', 0.094, 1.02],
        [392.00, 2.40, 'sine', 0.090, 1.08],
        [523.25, 2.55, 'sine', 0.125, 1.14],
        [659.25, 2.50, 'triangle', 0.052, 1.22],
        /* 最高处的星尘：G5 → B5 → D6 → E6 → G6 → B6 → C7，轻柔而不刺耳 */
        [783.99, 1.95, 'sine', 0.070, 1.30],
        [987.77, 1.85, 'sine', 0.050, 1.46],
        [1174.66, 1.55, 'sine', 0.036, 1.62],
        [1318.51, 1.75, 'sine', 0.055, 1.48],
        [1567.98, 1.45, 'sine', 0.033, 1.78],
        [1975.53, 1.35, 'sine', 0.023, 1.94],
        /* 最后落在高八度 C7：像晨光里的第一声铃，只留很轻的尾韵。 */
        [2093.00, 1.15, 'sine', 0.016, 2.18]
      ]
      for (var ci = 0; ci < lift.length; ci++) tone(lift[ci][0], lift[ci][1], lift[ci][2], lift[ci][3], lift[ci][4])
    }
    function unlock() {
      if (!enabled()) return
      unlocked = true
      var c = ac()
      if (!c) return
      if ((c.state === 'suspended' || c.state === 'interrupted') && c.resume) { try { var p = c.resume(); if (p && p.catch) p.catch(noop) } catch (e) {} }
    }
    function pause() { if (ctx && ctx.state === 'running' && ctx.suspend) { try { var p = ctx.suspend(); if (p && p.catch) p.catch(noop) } catch (e) {} } }
    function resume() { if (!unlocked || !enabled()) return; if (ctx && ctx.state === 'suspended' && ctx.resume) { try { var p = ctx.resume(); if (p && p.catch) p.catch(noop) } catch (e) {} } }
    function setVolume(v) {
      C.soundVolume = Math.min(1, Math.max(0, Number(v) || 0))
      if (master) { try { master.gain.setTargetAtTime(gainVolume(), ctx.currentTime, 0.025) } catch (e) { master.gain.value = gainVolume() } }
      return C.soundVolume
    }
    function stop() {
      var copy = active.slice(); active.length = 0
      for (var i = 0; i < copy.length; i++) {
        var n = copy[i]
        try { if (typeof n.stop === 'function') n.stop() } catch (e) {}
        try { n.onended = null } catch (e) {}
        try { if (typeof n.disconnect === 'function') n.disconnect() } catch (e) {}
      }
      buffers = {}; loading = {}
    }
    function status() {
      return {
        enabled: enabled(), mode: C.sfx, volume: gainVolume(), unlocked: unlocked, supported: !!ctx,
        context: ctx ? ctx.state : 'none', tick: !!buffers['sfx-tick.mp3'], tickRun: !!buffers['sfx-ticks-run.mp3'],
        active: active.length, counts: { tick: counts.tick, confirm: counts.confirm, tickRun: counts.tickRun, step: counts.step, sweep: counts.sweep, rise: counts.rise, chime: counts.chime, assets: counts.assets, synth: counts.synth }
      }
    }
    return { attach: preload, loadAsset: loadAsset, unlock: unlock, pause: pause, resume: resume, setVolume: setVolume, stop: stop, status: status, tick: tick, confirm: confirm, tickRun: tickRun, step: step, sweep: sweep, rise: rise, chime: chime }
  })()

  /* ── 语音引擎：只播放 Miku RVC 母带（Web Audio，单一来源）───────────────
   * 允许清单 = miku-{ja,en,zh}-0{1..6}.mp3，18 条均由 mikuTTS 生成。
   * 不使用 speechSynthesis / SpeechSynthesisUtterance / Audio 元素 / 音效振荡器。
   * BufferSource.playbackRate 与动画时钟共用 C.speed；AudioContext.suspend()
   * 同时冻结时间线。只换 rate，不重建 source，所以换挡不会中断或重播。 */
  var voice = (function () {
    var ALLOWED = /^miku-(?:ja|en|zh)-0[1-6]\.mp3$/
    var AC = window.AudioContext || window.webkitAudioContext
    var ctx = null
    var master = null
    var meter = null
    var buffers = {}
    var pending = {}
    var active = null
    var state = 'idle'

    function clampGain(v) { v = Number(v); return isFinite(v) ? Math.min(1, Math.max(0, v)) : 0.9 }
    function paintState() {
      if (meter) meter.classList.toggle('dsm-on', state === 'playing')
      try { root.dataset.voiceState = state; root.dataset.audio = ctx ? ctx.state : 'unavailable' } catch (e) {}
    }
    function setState(next) { state = next; paintState() }

    function onCtxState() {
      if (!ctx || !active || active.released || finished) return
      if (ctx.state === 'running') {
        if (clockHold.audio) { clockHold.audio = false; applyClockHold() }
        setState('playing')
      } else if (ctx.state === 'suspended' || ctx.state === 'interrupted') {
        clockHold.audio = true
        applyClockHold()
        setState('suspended')
      }
    }

    function getCtx() {
      if (ctx) return ctx
      if (typeof AC !== 'function') return null
      try {
        try { ctx = new AC({ latencyHint: 'interactive' }) } catch (e1) { ctx = new AC() }
        master = ctx.createGain()
        master.gain.value = Math.min(1, clampGain(C.voiceVolume) * 1.1)
        master.connect(ctx.destination)
        ctx.onstatechange = onCtxState
      } catch (e) { ctx = null; master = null }
      return ctx
    }

    function ensureRunning() {
      var c = getCtx()
      if (!c) return Promise.resolve(false)
      if (c.state === 'running') return Promise.resolve(true)
      return new Promise(function (resolve) {
        var done = false
        var timer = 0
        function finish(ok) {
          if (done) return
          done = true
          c.removeEventListener('statechange', check)
          if (timer) clearTimeout(timer)
          resolve(ok)
        }
        function check() { if (c.state === 'running') finish(true) }
        c.addEventListener('statechange', check)
        try { var p = c.resume(); if (p && p.catch) p.catch(function () {}) } catch (e) {}
        if (c.state === 'running') return finish(true)
        if (C.requireInteraction === false) timer = setTimeout(function () { finish(c.state === 'running') }, 600)
      })
    }

    function unlock() {
      var c = getCtx()
      if (!c) return
      if (c.state === 'running') return
      try { var p = c.resume(); if (p && p.catch) p.catch(function () {}) } catch (e) {}
    }

    function load(name) {
      name = String(name || '')
      if (!ALLOWED.test(name)) return Promise.reject(new Error('disallowed audio asset: ' + name))
      if (buffers[name]) return Promise.resolve(buffers[name])
      if (pending[name]) return pending[name]
      var c = getCtx()
      if (!c) return Promise.reject(new Error('Web Audio unavailable'))
      if (typeof fetch !== 'function') return Promise.reject(new Error('fetch unavailable'))
      pending[name] = fetch('/dsh-startup-miku/asset/' + encodeURIComponent(name), { cache: 'force-cache' })
        .then(function (res) {
          if (!res.ok) throw new Error('asset ' + name + ' HTTP ' + res.status)
          return res.arrayBuffer()
        })
        .then(function (data) {
          return new Promise(function (resolve, reject) {
            var maybe
            try { maybe = c.decodeAudioData(data, resolve, reject) } catch (e) { reject(e); return }
            if (maybe && typeof maybe.then === 'function') maybe.then(resolve, reject)
          })
        })
        .then(function (buf) {
          if (!buf || !(buf.duration > 0)) throw new Error('empty audio asset ' + name)
          buffers[name] = buf
          return buf
        })
        .catch(function (err) { delete pending[name]; throw err })
      return pending[name]
    }

    function detach(entry) {
      try { entry.src.onended = null } catch (e) {}
      try { entry.src.disconnect() } catch (e) {}
      try { entry.gain.disconnect() } catch (e) {}
    }
    function release(entry) {
      if (!entry || entry.released) return
      entry.released = true
      if (active === entry) active = null
      try { entry.src.stop() } catch (e) {}
      detach(entry)
      if (entry.resolve) entry.resolve({ played: false, stopped: true, asset: entry.asset })
    }

    function play(name) {
      if (!C.voice || finished || skipped) return Promise.resolve({ played: false, muted: !C.voice })
      if (!ALLOWED.test(String(name || ''))) return Promise.resolve({ played: false, error: 'disallowed asset' })
      setState('loading')
      return load(name).then(function (buf) {
        if (!C.voice || finished || skipped) { setState('silent'); return { played: false, stopped: true } }
        return ensureRunning().then(function (running) {
          if (!running) { setState('silent'); return { played: false, unavailable: true } }
          var c = getCtx()
          if (!c || !master || finished || skipped) { setState('silent'); return { played: false, stopped: true } }
          if (active) release(active)
          return new Promise(function (resolve) {
            var src = c.createBufferSource()
            var gain = c.createGain()
            var entry = { src: src, gain: gain, asset: name, nativeDuration: buf.duration, startAt: c.currentTime, released: false, resolve: resolve }
            src.buffer = buf
            /* 新 source 从第一帧就使用当前倍率；不能等 active 赋值后再 setRate，
               否则首句会先以 1.0× 起播，造成音画不同步。 */
            src.playbackRate.value = C.speed
            gain.gain.value = 1
            src.connect(gain)
            gain.connect(master)
            setRate(C.speed)
            src.onended = function () {
              if (entry.released) return
              entry.released = true
              if (active === entry) active = null
              detach(entry)
              if (!finished && !skipped) setState('silent')
              resolve({ played: true, asset: name, nativeDuration: buf.duration })
            }
            active = entry
            try { src.start(0) } catch (e) {
              release(entry)
              setState('error')
              return
            }
            setState('playing')
          })
        })
      }).catch(function (err) {
        setState('error')
        window.__DSH_STARTUP_MIKU_AUDIO_ERROR__ = String((err && err.message) || err)
        return { played: false, error: window.__DSH_STARTUP_MIKU_AUDIO_ERROR__ }
      })
    }

    function stop() {
      if (active) release(active)
      if (state !== 'idle') setState('silent')
    }

    function setRate(value) {
      var n = Math.min(3, Math.max(0.5, Number(value) || 1))
      C.speed = n
      if (!active || active.released) return n
      try {
        var c = getCtx()
        var t = c ? c.currentTime : 0
        var param = active.src.playbackRate
        /* 先取消旧自动化，再按同一音频时钟切到新倍率；不重建 BufferSource。 */
        param.cancelScheduledValues(t)
        param.setValueAtTime(n, t)
      } catch (e) {}
      return n
    }

    function setVolume(value) {
      C.voiceVolume = clampGain(value)
      if (master) {
        try { master.gain.setValueAtTime(Math.min(1, C.voiceVolume * 1.1), ctx.currentTime) } catch (e) { master.gain.value = Math.min(1, C.voiceVolume * 1.1) }
      }
      return C.voiceVolume
    }

    function pause() {
      clockHold.user = true
      applyClockHold()
      var c = ctx
      if (c && c.state === 'running') { try { var p = c.suspend(); if (p && p.catch) p.catch(function () {}) } catch (e) {} }
    }
    function resume() {
      clockHold.user = false
      var c = getCtx()
      if (c && c.state !== 'running') {
        try {
          var p = c.resume()
          if (p && p.catch) p.catch(noop)
          /* AudioContext.resume() 是异步的：即使此刻没有在播的语音（例如此刻正处于终幕），
             也必须在上下文真正 running 后释放时钟，不能依赖 onCtxState 的 active 分支。 */
          var release = function () { if (ctx === c && !clockHold.user) { clockHold.audio = false; applyClockHold() } }
          if (p && p.then) p.then(release, release)
        } catch (e) {}
      }
      /* 若上下文本来就 running，这里直接放行；否则由上面的异步回调释放。 */
      if (!c || c.state === 'running') { clockHold.audio = false; applyClockHold() }
    }
    function setHidden(hidden) {
      clockHold.hidden = !!hidden
      applyClockHold()
      var c = ctx
      if (!c) return
      try {
        if (hidden && c.state === 'running') { var p = c.suspend(); if (p && p.catch) p.catch(function () {}) }
        else if (!hidden && c.state !== 'running' && !clockHold.user) { var q = c.resume(); if (q && q.catch) q.catch(function () {}) }
      } catch (e) {}
    }

    function attach(node) { meter = node || null; paintState() }
    function status() {
      var now = ctx ? ctx.currentTime : 0
      return {
        engine: 'mikuTTS-RVC / Web Audio',
        state: state, context: ctx ? ctx.state : 'unavailable', muted: !C.voice,
        rate: C.speed, asset: active ? active.asset : null,
        nativeDuration: active ? active.nativeDuration : 0,
        elapsed: active ? Math.max(0, now - active.startAt) : 0
      }
    }

    return {
      attach: attach, load: load, line: function (_en, _zh, asset) { return play(asset) },
      stop: stop, unlock: unlock, setRate: setRate, setVolume: setVolume,
      pause: pause, resume: resume, setHidden: setHidden, status: status,
      current: function () { return 'MIKU RVC · ' + (active ? active.asset : 'ready') + ' · ' + C.speed.toFixed(2) + '×' },
      supported: function () { return typeof AC === 'function' }
    }
  })()

  /* 接线：只预载本次 voicePlan 选出的六条 Miku 母带；首次真实手势解锁 AudioContext。 */
  voice.attach(q('.dsm-voice'))
  sfx.attach()
  if (C.voice) {
    for (var pre = 1; pre <= 6; pre++) { var preAsset = mikuAssetFor(pre); if (preAsset) voice.load(preAsset).catch(noop) }
  }
  ;(function wireVoiceUnlock() {
    var unlocked = false
    function unlock() {
      if (unlocked) return
      unlocked = true
      voice.unlock()
      sfx.unlock()
      document.removeEventListener('pointerdown', unlock, true)
      document.removeEventListener('keydown', unlock, true)
      document.removeEventListener('touchstart', unlock, true)
    }
    document.addEventListener('pointerdown', unlock, true)
    document.addEventListener('keydown', unlock, true)
    document.addEventListener('touchstart', unlock, true)
    document.addEventListener('visibilitychange', function () { voice.setHidden(!!document.hidden) })
  })()

  /* ── Miku 互动：快速三连 / 节奏反馈 ───────────────────────────────────
   * 仅统计用户亲手按下的 Enter / 空格（一次 keydown 计一次，长按 repeat 不算）。
   * 保留原按钮的单击推进逻辑；这里并行跟踪 1.2 秒滑动窗口。
   * 前两下照常推进许可/身份两幕；三下都落在窗口内时，第三下直接 requestSkip()，
   * 立即揭幕，不等待语音、欢迎语或后续自动段落播完。
   * 混按 Enter 与空格同样计数；鼠标点击只触发节奏反馈，不冒充三连。 */
  var RAPID_SKIP = { presses: 3, windowMs: 1200, holdMs: 2500 }
  /* 按住超过 400ms 才算长按尝试：之后的松手不再触发 click 推进，避免长按被当成「点击继续」。 */
  var HOLD_TAP_MS = 400
  var miku = { armed: false, times: [], resetTimer: null, tapTimer: null }
  var hold = { active: false, pointerId: null, key: null, startAt: 0, raf: 0, armed: false, suppressClick: false, clickTimer: 0, suppressKeyTap: false, keyTimer: 0 }
  function isMikuAdvanceKey(e) {
    return e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar' || e.key === 'Space'
  }
  function holdKeyOf(e) {
    if (e.key === 'Enter') return 'Enter'
    if (e.key === ' ' || e.key === 'Spacebar' || e.key === 'Space') return 'Space'
    return null
  }
  /* 变速条 / SKIP 自身以及覆盖层外的表单控件不吃长按与空格回车。 */
  function isKeyboardControl(target) {
    if (!target || typeof target.closest !== 'function') return false
    if (target.closest('.dsm-tempo, .dsm-skip')) return true
    if (root.contains(target)) return false
    return !!target.closest('button, input, textarea, select, a, [contenteditable="true"], [role="button"]')
  }
  function mikuStatus(text) { if (ui.mikuState) ui.mikuState.textContent = text }
  function mikuPaintCombo(n) {
    if (!ui.mikuId) return
    ui.mikuId.classList.toggle('dsm-c1', n >= 1)
    ui.mikuId.classList.toggle('dsm-c2', n >= 2)
    ui.mikuId.classList.toggle('dsm-c3', n >= 3)
  }
  /* 同一次按键 / 点击可能同时到达多个监听器：每个事件只允许触发一次节拍反馈。 */
  var mikuPulsedEvents = typeof WeakSet === 'function' ? new WeakSet() : null
  function mikuBeat() {
    if (!ui.mikuRipple || finished) return
    root.classList.remove('dsm-miku-beat')
    void ui.mikuRipple.offsetWidth
    root.classList.add('dsm-miku-beat')
  }
  function mikuBurst() {
    if (!ui.mikuBurst || finished || !ui.btn || !ui.action.classList.contains('dsm-in')) return
    var rr = root.getBoundingClientRect()
    var br = ui.btn.getBoundingClientRect()
    if (!rr.width || !br.height) return
    ui.mikuBurst.style.left = (br.left + br.width / 2 - rr.left) + 'px'
    ui.mikuBurst.style.top = (br.top + br.height / 2 - rr.top) + 'px'
    ui.mikuBurst.innerHTML = ''
    var glyphs = ['♪', '01', '✦', '♫', '39', '01', '♪', '10', '✦', '01', '♫', '01']
    for (var b = 0; b < glyphs.length; b++) {
      var sp = el('span', 'dsm-miku-spark' + (b % 3 === 1 ? ' dsm-miku-spark-pink' : ''))
      sp.textContent = glyphs[b]
      var angle = (-166 + b * 15 + (b % 3) * 4) * Math.PI / 180
      var dist = 46 + (b % 4) * 19
      sp.style.setProperty('--dx', Math.cos(angle) * dist + 'px')
      sp.style.setProperty('--dy', Math.sin(angle) * dist + 'px')
      sp.style.setProperty('--rot', ((b % 2 ? -1 : 1) * (18 + b * 7)) + 'deg')
      sp.style.setProperty('--lag', ((b % 4) * 16) + 'ms')
      ui.mikuBurst.appendChild(sp)
    }
  }
  function mikuPulse(e) {
    if (!ui.mikuId) return
    if (e && mikuPulsedEvents) {
      if (mikuPulsedEvents.has(e)) return
      mikuPulsedEvents.add(e)
    }
    root.classList.remove('dsm-miku-tap')
    void ui.mikuId.offsetWidth
    root.classList.add('dsm-miku-tap')
    mikuBurst()
    sfx.tick()
    if (miku.tapTimer) clearTimeout(miku.tapTimer)
    miku.tapTimer = setTimeout(function () {
      root.classList.remove('dsm-miku-tap')
      miku.tapTimer = null
    }, 300)
  }
  function mikuReset() {
    miku.times = []
    if (miku.resetTimer) { clearTimeout(miku.resetTimer); miku.resetTimer = null }
    mikuPaintCombo(0)
    mikuStatus('ONLINE')
  }

  /* ── 长按跳过：墙钟 2.5s，不乘 tempo；进度条按真实按压时长填满 ─────────── */
  function paintHold(elapsed) {
    if (!ui.hold || !ui.holdFill) return
    var clamped = Math.max(0, Math.min(RAPID_SKIP.holdMs, elapsed))
    var ratio = clamped / RAPID_SKIP.holdMs
    ui.holdFill.style.transform = 'scaleX(' + ratio.toFixed(4) + ')'
    ui.holdTime.textContent = (clamped / 1000).toFixed(1) + ' / 2.5s'
    ui.hold.setAttribute('aria-valuenow', Math.round(clamped))
  }
  function cancelHold() {
    if (!hold.active && !hold.raf && !ui.hold.classList.contains('dsm-in')) return
    hold.active = false
    hold.armed = false
    hold.pointerId = null
    hold.key = null
    if (hold.raf) { if (window.cancelAnimationFrame) window.cancelAnimationFrame(hold.raf); hold.raf = 0 }
    if (ui.btn) ui.btn.classList.remove('dsm-holding', 'dsm-hold-done')
    if (ui.hold) {
      ui.hold.classList.remove('dsm-in', 'dsm-done')
      ui.hold.setAttribute('aria-hidden', 'true')
      paintHold(0)
    }
  }
  function armSuppressClick() {
    hold.suppressClick = true
    if (hold.clickTimer) clearTimeout(hold.clickTimer)
    hold.clickTimer = setTimeout(function () { hold.suppressClick = false; hold.clickTimer = 0 }, 350)
  }
  function armSuppressKeyTap() {
    hold.suppressKeyTap = true
    if (hold.keyTimer) clearTimeout(hold.keyTimer)
    hold.keyTimer = setTimeout(function () { hold.suppressKeyTap = false; hold.keyTimer = 0 }, 350)
  }
  function onHoldClick(e) {
    if (!hold.suppressClick) return
    e.preventDefault()
    e.stopPropagation()
    hold.suppressClick = false
  }
  function holdTick() {
    hold.raf = 0
    if (!hold.active || finished || skipped) return
    var elapsed = rawNow() - hold.startAt
    if (elapsed >= RAPID_SKIP.holdMs) {
      /* 先让进度条到 100%，再同步硬切；不进入揭幕淡出，也不等待语音。 */
      hold.active = false
      hold.armed = false
      hold.pointerId = null
      hold.key = null
      armSuppressClick()
      paintHold(RAPID_SKIP.holdMs)
      if (ui.hold) ui.hold.classList.add('dsm-done')
      if (ui.btn) ui.btn.classList.remove('dsm-holding')
      requestSkip({ hard: true, reason: 'hold' })
      return
    }
    paintHold(elapsed)
    hold.raf = raf(holdTick)
  }
  function beginHold(key, pointerId, target) {
    if (hold.active) cancelHold()
    if (hold.clickTimer) { clearTimeout(hold.clickTimer); hold.clickTimer = 0 }
    hold.suppressClick = false
    sfx.tick()
    hold.active = true
    hold.armed = true
    hold.key = key || null
    hold.pointerId = pointerId === undefined ? null : pointerId
    hold.startAt = rawNow()
    if (ui.btn) ui.btn.classList.add('dsm-holding')
    if (hold.pointerId != null) {
      try {
        var cap = target && typeof target.setPointerCapture === 'function' ? target : root
        if (cap && typeof cap.setPointerCapture === 'function') cap.setPointerCapture(hold.pointerId)
      } catch (err) {}
    }
    if (ui.hold) { ui.hold.classList.add('dsm-in'); ui.hold.classList.remove('dsm-done'); ui.hold.setAttribute('aria-hidden', 'false') }
    paintHold(0)
    hold.raf = raf(holdTick)
  }
  function onHoldDown(e) {
    if (!C.allowSkip || finished || skipped) return
    if (e.button !== undefined && e.button !== 0) return
    if (e.isPrimary === false) return
    /* 变速条与 SKIP 自身是独立交互，不在这里抢成长按。 */
    var target = e.target
    if (target && typeof target.closest === 'function' && target.closest('.dsm-tempo, .dsm-skip')) return
    beginHold(null, e.pointerId, target)
  }
  function onHoldUp(e) {
    if (!hold.active) return
    if (hold.key) {
      /* 键盘长按只由 keyup / 失焦 / 隐藏取消，不受指针事件干扰。 */
      if (e && e.type && e.type.indexOf('pointer') === 0) return
      if (rawNow() - hold.startAt >= HOLD_TAP_MS) armSuppressKeyTap()
      cancelHold()
      return
    }
    if (e && e.pointerId !== undefined && hold.pointerId !== null && e.pointerId !== hold.pointerId) return
    /* 已经按了超过轻点阈值才松手：这是长按取消，不能落成 click 推进。 */
    if (rawNow() - hold.startAt >= HOLD_TAP_MS) armSuppressClick()
    cancelHold()
  }
  function onHoldVisibility() {
    if (!document.hidden || !hold.active) return
    if (hold.key && rawNow() - hold.startAt >= HOLD_TAP_MS) armSuppressKeyTap()
    cancelHold()
  }
  function cleanupMikuRapid() {
    document.removeEventListener('keydown', onMikuRapidKey, true)
    document.removeEventListener('keyup', onMikuKeyUp, true)
    root.removeEventListener('pointerdown', onHoldDown)
    root.removeEventListener('click', onHoldClick, true)
    window.removeEventListener('pointerup', onHoldUp, true)
    window.removeEventListener('pointercancel', onHoldUp, true)
    window.removeEventListener('blur', onHoldUp)
    document.removeEventListener('visibilitychange', onHoldVisibility)
    cancelHold()
    if (hold.clickTimer) { clearTimeout(hold.clickTimer); hold.clickTimer = 0 }
    hold.suppressClick = false
    if (hold.keyTimer) { clearTimeout(hold.keyTimer); hold.keyTimer = 0 }
    hold.suppressKeyTap = false
    if (miku.resetTimer) { clearTimeout(miku.resetTimer); miku.resetTimer = null }
    if (miku.tapTimer) { clearTimeout(miku.tapTimer); miku.tapTimer = null }
  }
  function onMikuRapidKey(e) {
    if (!isMikuAdvanceKey(e) || e.repeat || e.isComposing || e.ctrlKey || e.altKey || e.metaKey) return
    if (isKeyboardControl(e.target)) return
    if (!C.allowSkip || finished || skipped) return
    /* 按住空格 / 回车：与指针长按共用进度条与 2.5s 硬跳过；是否算轻点交给 keyup。 */
    if (hold.keyTimer) { clearTimeout(hold.keyTimer); hold.keyTimer = 0 }
    hold.suppressKeyTap = false
    e.preventDefault()
    beginHold(holdKeyOf(e), null, null)
  }
  function onMikuKeyUp(e) {
    if (!isMikuAdvanceKey(e) || e.isComposing || e.ctrlKey || e.altKey || e.metaKey) return
    if (isKeyboardControl(e.target)) return
    if (!C.allowSkip) return
    e.preventDefault()
    if (finished || skipped) return
    var k = holdKeyOf(e)
    if (hold.keyTimer) { clearTimeout(hold.keyTimer); hold.keyTimer = 0 }
    if (hold.active && hold.key === k) {
      var elapsed = rawNow() - hold.startAt
      if (elapsed >= HOLD_TAP_MS) {
        /* 长按取消：不落成轻点，不推进交互，也不计入三连。 */
        armSuppressKeyTap()
        cancelHold()
        return
      }
      cancelHold()
    }
    if (hold.suppressKeyTap) { hold.suppressKeyTap = false; return }
    if (!miku.armed) return
    var now = rawNow()
    miku.times = miku.times.filter(function (t) { return now - t <= RAPID_SKIP.windowMs })
    miku.times.push(now)
    var n = miku.times.length
    if (n >= RAPID_SKIP.presses) {
      /* 急事通道：第三下不触发任何庆祝反馈、状态字或淡出，直接硬切到主界面。 */
      miku.times = []
      if (miku.resetTimer) { clearTimeout(miku.resetTimer); miku.resetTimer = null }
      requestSkip({ hard: true, reason: 'triple' })
      return
    }
    mikuPulse(e)
    mikuPaintCombo(n)
    mikuStatus(n === 1 ? 'SYNC 01' : 'LINK 02')
    if (miku.resetTimer) clearTimeout(miku.resetTimer)
    miku.resetTimer = setTimeout(mikuReset, RAPID_SKIP.windowMs + 20)
  }
  document.addEventListener('keydown', onMikuRapidKey, true)
  document.addEventListener('keyup', onMikuKeyUp, true)
  root.addEventListener('pointerdown', onHoldDown)
  root.addEventListener('click', onHoldClick, true)
  window.addEventListener('pointerup', onHoldUp, true)
  window.addEventListener('pointercancel', onHoldUp, true)
  window.addEventListener('blur', onHoldUp)
  document.addEventListener('visibilitychange', onHoldVisibility)

  /* 视觉配置统一出口：初始化与预览台实时调试共用同一组 CSS 变量。 */
  function paintVisualConfig() {
    root.classList.toggle('dsm-dark', C.theme === 'dark')
    root.style.setProperty('--dsm-speed', String(C.speed))
    root.style.setProperty('--dsm-accent', C.accent)
    root.style.setProperty('--dsm-glitch-a', C.glitchA)
    root.style.setProperty('--dsm-glitch-b', C.glitchB)
    root.style.setProperty('--dsm-vinyl-opacity', String(C.vinylOpacity))
    root.style.setProperty('--dsm-vinyl-size', String(C.vinylSize))
    root.style.setProperty('--dsm-vinyl-x', String(C.vinylX) + '%')
    root.style.setProperty('--dsm-vinyl-y', String(C.vinylY) + '%')
    root.style.setProperty('--dsm-vinyl-z', String(C.vinylZ) + 'px')
    root.style.setProperty('--dsm-vinyl-line-opacity', String(C.vinylLineOpacity))
    root.style.setProperty('--dsm-vinyl-groove-strength', String(C.vinylGroove))
    root.style.setProperty('--dsm-vinyl-gloss', String(C.vinylGloss))
    root.style.setProperty('--dsm-vinyl-glow', String(C.vinylGlow))
    root.style.setProperty('--dsm-vinyl-spin-duration', (C.vinylSpin > 0 ? 8.4 / C.vinylSpin : 8.4).toFixed(3) + 's')
    root.classList.toggle('dsm-vinyl-static', !(C.vinylSpin > 0))
    root.style.setProperty('--dsm-ambient-strength', String(C.ambient === false ? 0 : C.ambientIntensity))
    root.style.setProperty('--dsm-glitch-strength', String(C.glitchStrength))
    root.style.setProperty('--dsm-scanline-strength', String(C.scanlineStrength))
    root.style.setProperty('--dsm-backdrop-strength', String(C.backdropStrength))
    root.classList.toggle('dsm-hide-miku-sign', C.welcomeSign === false)
  }

  /* 预览台实时调试：只增量应用当前改动，不重播时间线。
     影响下一幕的字段（配音编排 / 跳过 / 语言 / 身份 / 音效模式）立即写回 C，
     当前画面能改写的文案与开关同步刷新；无法回改的历史语音保持原样。 */
  function updateLive(patch) {
    if (!patch || typeof patch !== 'object') return C
    var changed = []
    for (var key in patch) {
      if (Object.prototype.hasOwnProperty.call(patch, key) &&
          Object.prototype.hasOwnProperty.call(DEFAULTS, key) &&
          patch[key] !== undefined) changed.push(key)
    }
    if (!changed.length) return C
    var merged = {}
    for (var k in DEFAULTS) if (Object.prototype.hasOwnProperty.call(DEFAULTS, k)) merged[k] = C[k]
    for (var i = 0; i < changed.length; i++) merged[changed[i]] = patch[changed[i]]
    var next = cfg(merged)
    for (var k2 in DEFAULTS) if (Object.prototype.hasOwnProperty.call(DEFAULTS, k2)) C[k2] = next[k2]
    txt = L10N[C.displayLang] || L10N.zh
    if (!L10N[C.displayLang]) C.displayLang = 'zh'
    function touches(keys) {
      for (var j = 0; j < keys.length; j++) if (changed.indexOf(keys[j]) >= 0) return true
      return false
    }
    if (touches(['theme', 'accent', 'glitchA', 'glitchB', 'vinylOpacity', 'vinylSize', 'vinylLineOpacity', 'vinylSpin', 'vinylGroove', 'vinylGloss', 'vinylGlow', 'vinylX', 'vinylY', 'vinylZ', 'ambient', 'ambientIntensity', 'glitchStrength', 'scanlineStrength', 'backdropStrength', 'welcomeSign'])) paintVisualConfig()
    if (touches(['speed'])) setTempo(C.speed, { persist: false })
    if (touches(['voice', 'voiceVolume'])) {
      if (C.voice === false) voice.stop()
      voice.setVolume(C.voiceVolume)
    }
    if (touches(['sound', 'soundVolume', 'sfx'])) {
      if (C.sound === false) sfx.stop()
      else if (touches(['sound', 'sfx'])) sfx.attach()
      sfx.setVolume(C.soundVolume)
    }
    if (touches(['voicePlayback', 'voiceLanguage', 'voicePool', 'voiceSequence', 'voiceRandomSlots'])) {
      mikuPlan = buildMikuPlan(C)
      rememberMikuPlan()
      if (C.voice) {
        for (var cue = 1; cue <= 6; cue++) {
          var asset = mikuAssetFor(cue)
          if (asset) voice.load(asset).catch(noop)
        }
      }
    }
    if (touches(['displayLang', 'identity', 'identityId', 'accessLevel', 'allowSkip', 'brand1', 'brand2', 'brand3a', 'brand3b', 'orgZh', 'orgEn', 'orgSub', 'welcomeBox', 'footer'])) refreshLiveText(changed)
    return C
  }

  function refreshLiveText(changed) {
    var langChanged = changed.indexOf('displayLang') >= 0
    var identityChanged = changed.indexOf('identity') >= 0 || changed.indexOf('identityId') >= 0 || changed.indexOf('accessLevel') >= 0
    ui.brand1.textContent = C.brand1
    ui.brand2.textContent = C.brand2
    ui.brand3b.textContent = C.brand3a
    ui.brand3s.textContent = C.brand3b
    ui.footText.textContent = C.footer
    ui.w2.textContent = C.welcomeBox
    ui.w4.textContent = txt.welcome(C.identity)
    ui.idline.textContent = '· ID CONFIRMED : ' + C.identityId
    if (ui.skip) ui.skip.hidden = !C.allowSkip
    if (liveStep >= 0 && liveStep < STEPS.length) {
      var loc = txt.steps[liveStep]
      if (langChanged) {
        typeIn(ui.statusZh, loc.title, loc.title.length > 20 ? 30 : 46)
        typeIn(ui.subEn, loc.sub, 13)
        ui.status.classList.add('dsm-in')
        ui.subEn.classList.add('dsm-in')
        ui.subZh.textContent = loc.log
        ui.subEn2.textContent = loc.logSub
        ui.subEn2.classList.toggle('dsm-in', !!loc.logSub)
      }
      if (ui.action && ui.action.classList.contains('dsm-in')) {
        if (langChanged || identityChanged) {
          ui.btnZh.textContent = loc.btn
          ui.btnEn.textContent = loc.btnSub
          paintConfirmCard()
        }
        ui.hint.innerHTML = C.allowSkip ? txt.hintSkip : txt.hintPlain
        ui.btn.classList.toggle('dsm-hold-ready', !!C.allowSkip)
      }
    } else if (liveStep === 5) {
      ui.subZh.textContent = txt.finalLog.title
      ui.subEn2.textContent = txt.finalLog.sub
      ui.subEn2.classList.add('dsm-in')
    } else if (liveStep === -1 && langChanged && (ui.status.classList.contains('dsm-in') || ui.statusZh.textContent)) {
      typeIn(ui.statusZh, txt.selfCheck.title, 46)
      typeIn(ui.subEn, txt.selfCheck.sub, 13)
      ui.subZh.textContent = txt.selfCheck.title
      ui.subEn2.textContent = txt.selfCheck.sub
    }
  }

  /* ── 简易同步变速 UI：0.5×–3.0× ─────────────────────────────────────────
   * 拖动滑块即时 updatePlaybackRate + WebAudio.playbackRate，不重建音源。
   * 档位按钮与显示倍率由同一个 setTempo 入口更新；变更去抖保存到 Host。 */
  var tempoSaveTimer = null
  function normalizeTempo(value) {
    var n = Number(value)
    if (!isFinite(n)) n = 1
    return Math.min(3, Math.max(0.5, Math.round(n * 100) / 100))
  }
  function paintTempo() {
    root.style.setProperty('--dsm-speed', String(C.speed))
    if (ui.tempoOut) ui.tempoOut.textContent = C.speed.toFixed(2) + '×'
    if (ui.tempoRange && document.activeElement !== ui.tempoRange) ui.tempoRange.value = String(C.speed)
    if (ui.tempo) ui.tempo.setAttribute('aria-label', '同步速度 ' + C.speed.toFixed(2) + '×：语音与动画使用同一倍率')
    for (var i = 0; i < ui.tempoPresets.length; i++) {
      var b = ui.tempoPresets[i]
      var on = Math.abs(Number(b.getAttribute('data-tempo')) - C.speed) < 0.001
      b.classList.toggle('dsm-on', on)
      b.setAttribute('aria-pressed', on ? 'true' : 'false')
    }
    try { root.dataset.tempo = C.speed.toFixed(2) } catch (e) {}
  }
  function persistTempo() {
    if (tempoSaveTimer) clearTimeout(tempoSaveTimer)
    tempoSaveTimer = setTimeout(function () {
      tempoSaveTimer = null
      try {
        fetch('/dsh-startup-miku/config', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ speed: C.speed })
        }).catch(noop)
      } catch (e) { /* 预览页没有 Host API 时只改当前放映 */ }
    }, 260)
  }
  function setTempo(value, opts) {
    var n = normalizeTempo(value)
    C.speed = n
    voice.setRate(n)
    paintTempo()
    syncAnimations()
    if (!opts || opts.persist !== false) persistTempo()
    return n
  }
  if (ui.tempoRange) ui.tempoRange.addEventListener('input', function (e) { setTempo(e.target.value) })
  ui.tempoPresets.forEach(function (b) {
    b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); sfx.tick(); setTempo(b.getAttribute('data-tempo')) })
  })
  paintTempo()

  /* ── 时间线 ───────────────────────────────────────────────────────────── */
  function run() {
    /* 标记「时间线真的跑起来了」：9 秒兜底只放行"压根没跑"的情况，不误杀正常播放 */
    window.__DSH_STARTUP_MIKU_RUNNING__ = true
    if (seekMode) {
      window.__DSH_STARTUP_MIKU_SEEKING__ = true
      window.__DSH_STARTUP_MIKU_SEEK_OWNER__ = GEN
      /* 虚拟定位：只置位时钟，不启动真实 rAF 累积；由 driveSeek 手动推进 base。 */
      clock.running = true
      clock.base = 0
      clock.last = rawNow()
      clock.paused = true
      root.dataset.clock = 'paused'
    } else {
      startClock()
    }
    rememberMikuPlan()
    if (!seekMode) armStall()
    /* 第一幕就是纯黑：先把桌面端标题栏整层透明化，按钮与色块一并消失 */
    chromeSync.hide()
    return Promise.resolve()
      /* 第一幕：黑幕 --> DeepSeek 标识 */
      .then(function () { return wait(820) })
      .then(function () {
        ui.blackInner.classList.add('dsm-in')
        openWhale()
        sfx.rise()
        return wait(240)
      })
      .then(function () {
        ui.blackEn.classList.add('dsm-tighten')
        return wait(880)
      })
      .then(function () {
        ui.sweep.classList.add('dsm-go')
        return wait(760)
      })
      /* 过场：过曝洗白 */
      .then(function () {
        ui.blackInner.classList.add('dsm-out')
        sfx.sweep()
        ui.wash.style.transition = 'opacity ' + ms(220) + 'ms linear'
        ui.wash.style.opacity = '1'
        return wait(260)
      })
      .then(function () {
        ui.plate.style.transition = 'opacity ' + ms(900) + 'ms ease'
        ui.plate.style.opacity = '1'
        /* Miku Edition：底板与根节点始终不透明，不再透出或模糊宿主界面。 */
        ui.watermark.style.transition = 'opacity ' + ms(1100) + 'ms ease'
        ui.watermark.style.opacity = '1'
        ui.wash.style.transition = 'opacity ' + ms(720) + 'ms cubic-bezier(.2,.9,.2,1)'
        ui.wash.style.opacity = '0'
        ui.black.style.transition = 'opacity ' + ms(720) + 'ms ease'
        ui.black.style.opacity = '0'
        return wait(760)
      })
      /* 第二幕：品牌块 / 页脚 / 进度条 */
      .then(function () {
        ui.brand.classList.add('dsm-in')
        ui.foot.classList.add('dsm-in')
        ui.stepcount.classList.add('dsm-in')
        ui.idline.classList.add('dsm-in')
        ui.frame.classList.add('dsm-in')
        ui.slats.classList.add('dsm-in')
        ui.meta.classList.add('dsm-in')
        ui.vignette.classList.add('dsm-in')
        ui.voice.classList.add('dsm-in')
        if (ui.tempo) ui.tempo.classList.add('dsm-in')
        ui.mikuId.classList.add('dsm-in')
        root.classList.add('dsm-miku-live')
        /* 不等 700ms 的揭幕缓冲：主界面元素开始显形的这一帧就起播第一句。
           后续 stepLoop(0) 复用 openingLine，绝不能在这里和那里各播一次。 */
        if (C.voice && !openingLine) openingLine = voice.line(null, null, mikuAssetFor(1))
        setProgress(0.12)
        setStepCount(0, 'BOOT')
        setSlats(0)
        setSubtitle(txt.selfCheck.title, txt.selfCheck.sub)
        if (C.allowSkip) ui.skip.classList.add('dsm-in')
        return wait(700)
      })
      .then(function () { ui.black.style.display = 'none'; sweep() })
      /* 六个阶段 */
      .then(function () { return stepLoop() })
      /* 终幕 */
      .then(function () { return finale() })
      .catch(function (err) {
        try { console.warn('[dsh-startup-screen-miku] 动画异常，直接揭幕：', err) } catch (e2) {}
        return finish()
      })
  }

  /* ── 预览进度虚拟推进器 ────────────────────────────────────────────────
   * 不真实等待：反复把 clock.base 跳到最早到期的 wait() 时间点并泵送等待器，
   * 让 Promise 链在微任务里推进到目标毫秒。之后把有限动画收尾到终态，
   * 无限动画留给时钟暂停冻结，并把控制权交回正常的 rAF 时钟循环。 */
  function seekFlush() {
    return new Promise(function (resolve) { setTimeout(resolve, 0) })
  }
  function seekNextDue() {
    var min = Infinity
    for (var i = 0; i < waiters.length; i++) {
      var w = waiters[i]
      if (w && !w.done && w.due != null && w.due < min) min = w.due
    }
    return min
  }
  function seekFinishFiniteAnimations() {
    if (!root || typeof root.getAnimations !== 'function') return
    var list
    try { list = root.getAnimations({ subtree: true }) } catch (e) { return }
    for (var i = 0; i < list.length; i++) {
      var a = list[i]
      try {
        var timing = a.effect && typeof a.effect.getComputedTiming === 'function' ? a.effect.getComputedTiming() : null
        var end = timing && timing.endTime
        if (end == null || !isFinite(end)) continue
        if (a.playState === 'finished' || a.playState === 'idle') continue
        if (typeof a.finish === 'function') a.finish()
      } catch (e2) { /* 不支持 finish 的动画忽略 */ }
    }
  }
  function seekFinalize() {
    if (finished || stale() || !seekMode) return
    seekMode = false
    if (seekBackup) {
      C.voice = seekBackup.voice
      C.sound = seekBackup.sound
      seekBackup = null
    }
    clock.base = seekTarget
    clock.last = rawNow()
    seekFinishFiniteAnimations()
    clockHold.user = true
    clock.paused = false
    applyClockHold()
    if (!clock.raf) clock.raf = raf(clockTick)
    if (!finished && !skipped) armStall()
    try {
      if (window.__DSH_STARTUP_MIKU_SEEK_OWNER__ === GEN) {
        window.__DSH_STARTUP_MIKU_SEEKING__ = false
        window.__DSH_STARTUP_MIKU_SEEK_DONE__ = seekTarget
        delete window.__DSH_STARTUP_MIKU_SEEK_OWNER__
      }
    } catch (e) { /* noop */ }
  }
  function driveSeek() {
    if (!seekMode) return
    var guard = 0
    function loop() {
      if (finished || stale() || !seekMode || guard++ > 4000) return Promise.resolve()
      return seekFlush().then(function () {
        if (finished || stale() || !seekMode) return
        var due = seekNextDue()
        if (!isFinite(due) || due > seekTarget) return
        if (due > clock.base) clock.base = due
        pumpWaiters()
        return loop()
      })
    }
    loop().then(function () {
      if (finished || stale() || !seekMode) return
      /* 等一帧让 stepLoop 里的 rAF 类名落地，再多冲一次微任务。 */
      return new Promise(function (resolve) {
        var done = false
        function go() { if (!done) { done = true; resolve() } }
        try { raf(go) } catch (e) { /* fallback below */ }
        setTimeout(go, 80)
      })
    }).then(function () {
      if (finished || stale() || !seekMode) return
      return seekFlush()
    }).then(function () {
      seekFinalize()
    }).catch(function () {
      seekFinalize()
    })
  }

  function stepLoop() {
    var chain = Promise.resolve()
    STEPS.forEach(function (step, i) {
      chain = chain.then(function () {
        if (finished || stale()) return
        armStall()
        var n = i + 1
        /* 身份读数讲的是「身份已确认」，只属于前两幕。第 3 幕起是「接收访问需求」，
           这句信息已经过期，跟着身份核验一起退场，不再一路挂到终幕。 */
        if (i >= 2) { ui.idline.classList.remove('dsm-in'); miku.armed = false } // 自动幕不再接收三连节奏
        setStepCount(n, step.badge)
        setSlats(n)
        mikuBeat()
        sfx.step()
        setProgress(step.progress)
        /* 画面文案跟随显示语言；配音槽位由 voicePlan 决定，两者互不绑死。 */
        liveStep = i
        var loc = txt.steps[i]
        setSubtitle(loc.log, loc.logSub)
        /* 语音与逐字渐显同刻起头。voice 只认 mikuAssetFor(n) 的 RVC 母带；
           语音关闭或解码失败只会静音，绝不回退到任何其他声源。 */
        var spoke = i === 0 && openingLine ? openingLine : voice.line(null, null, mikuAssetFor(n))

        ui.status.classList.toggle('dsm-zhline', true)
        /* 先摘掉 dsm-in 并强制一次样式计算，新的逐字 span 才会重新走渐显动画 */
        ui.status.classList.remove('dsm-in')
        ui.subEn.classList.remove('dsm-in')
        void ui.status.offsetWidth
        typeIn(ui.statusZh, loc.title, loc.title.length > 20 ? 30 : 46)
        typeIn(ui.subEn, loc.sub, 13)
        ui.caret.classList.toggle('dsm-on', !!step.action && step.action !== 'auto')
        requestAnimationFrame(function () {
          if (finished) return
          ui.status.classList.add('dsm-in')
          ui.subEn.classList.add('dsm-in')
        })
        ui.rule.classList.add('dsm-in')

        if (step.assembleLogo) assembleLogo()
        if (step.reticle) {
          /* 照原片：准星出现时中央只留状态字，鲸鱼标识和虚线收掉，别挤成一团 */
          ui.logo.classList.remove('dsm-in')
          ui.dots.hidden = true
          ui.reticle.classList.add('dsm-in')
          sweep()
        }
        if (step.hex) startHex()

        /* 画面基准时长与语音同时走：先并行等「最少停留」与「Miku 念完」，
           谁更长就以谁为准，再统一留 240ms 收句。两者都由同一时钟/倍率驱动。
           speaking 因暂停而延后时，hold 也自动晚结束，不会出现音画错位。 */
        function holdFor(spoken) {
          return Promise.all([wait(step.hold), spoken]).then(function () { return wait(240) })
        }

        if (step.action === 'grant' || step.action === 'confirm') {
          showAction(step)
          return waitAction().then(function () {
            hideAction()
            sfx.confirm()
            ui.caret.classList.remove('dsm-on')
            return spoke
          }).then(function () { return wait(320) })
        }
        if (step.hex) {
          return holdFor(spoke).then(function () { stopHex() })
        }
        return holdFor(spoke)
      })
    })
    return chain
  }

  /* 开场黑幕鲸鱼：短促的一笔描边再落墨填实，直接嵌在原开场 ~2.7s 时序里。 */
  function openWhale() {
    var path = ui.blackWhale && ui.blackWhale.querySelector('path')
    if (!path || typeof path.getTotalLength !== 'function') return
    try {
      var len = path.getTotalLength()
      path.style.fill = 'rgba(248, 255, 254, 0)'
      path.style.stroke = '#f8fffe'
      path.style.strokeWidth = '1.35'
      path.style.strokeLinejoin = 'round'
      path.style.strokeLinecap = 'round'
      path.style.strokeDasharray = len
      path.style.strokeDashoffset = len
      var draw = path.animate(
        [{ strokeDashoffset: len }, { strokeDashoffset: 0 }],
        { duration: ms(720), easing: 'cubic-bezier(.55,.06,.24,1)', fill: 'forwards' }
      )
      try { draw.playbackRate = C.speed } catch (e) {}
      wait(740).then(function () {
        if (finished || !path.isConnected) return
        try {
          var fill = path.animate(
            [{ fill: 'rgba(248,255,254,0)', strokeOpacity: 1 }, { fill: 'rgba(248,255,254,1)', strokeOpacity: 0 }],
            { duration: ms(320), easing: 'ease', fill: 'forwards' }
          )
          try { fill.playbackRate = C.speed } catch (e2) {}
        } catch (e3) { path.style.fill = '#f8fffe' }
      })
    } catch (err) { path.style.fill = '' }
  }

  /* 第三幕「接收访问需求」约 12s 处：鲸鱼标识先一笔描边，再落墨填实。 */
  function assembleLogo() {
    ui.logo.classList.add('dsm-in')
    ui.dots.hidden = false
    var path = ui.logo.querySelector('path')
    if (path && typeof path.getTotalLength === 'function') {
      try {
        var len = path.getTotalLength()
        path.style.fill = 'none'
        path.style.stroke = 'var(--dsm-miku-ring)'
        path.style.strokeWidth = '1.4'
        path.style.strokeDasharray = len
        path.style.strokeDashoffset = len
        /* 参考片的"一笔画成"：先勾线，再落墨成面 */
        path.animate(
          [{ strokeDashoffset: len }, { strokeDashoffset: 0 }],
          { duration: ms(1400), easing: 'cubic-bezier(.55,.06,.24,1)', fill: 'forwards' }
        )
        wait(1450).then(function () {
          if (finished || !path.isConnected) return
          path.style.transition = 'fill 420ms ease, stroke-width 420ms ease'
          path.style.fill = ''
          path.style.strokeWidth = '0'
        })
      } catch (err) { /* Web Animations 不可用时直接落墨 */ }
    }
    return wait(300)
  }

  function paintConfirmCard() {
    if (ui.card.hidden) return
    ui.card.innerHTML = ''
    /* 标签跟随界面语言；名称 / 编号 / 等级仍来自用户配置。 */
    var rows = [
      [txt.card[0], C.identity, true],
      [txt.card[1], C.identityId, false],
      [txt.card[2], C.accessLevel, false]
    ]
    rows.forEach(function (r) {
      var row = el('div', 'dsm-card-row')
      row.appendChild(el('span', null, r[0]))
      row.appendChild(el('b', r[2] ? 'dsm-zhname' : null, r[1]))
      ui.card.appendChild(row)
    })
  }

  function showAction(step) {
    var loc = txt.steps[STEPS.indexOf(step)]
    ui.btnZh.textContent = loc.btn
    ui.btnEn.textContent = loc.btnSub
    ui.card.hidden = step.action !== 'confirm'
    if (step.action === 'confirm') paintConfirmCard()
    miku.armed = true
    ui.hint.innerHTML = C.allowSkip ? txt.hintSkip : txt.hintPlain
    ui.action.classList.add('dsm-in')
    ui.btn.classList.add('dsm-pulse')
    if (C.allowSkip) ui.btn.classList.add('dsm-hold-ready')
  }

  function hideAction() {
    cancelHold()
    ui.action.classList.remove('dsm-in')
    ui.btn.classList.remove('dsm-pulse', 'dsm-hold-ready', 'dsm-holding')
    if (ui.hold) { ui.hold.classList.remove('dsm-in', 'dsm-done'); ui.hold.setAttribute('aria-hidden', 'true') }
  }

  function finale() {
    if (finished || stale()) return Promise.resolve()
    armStall()
    liveStep = 5
    setStepCount(6, 'WELCOME')
    setSlats(6)
    mikuBeat()
    sfx.chime()
    setProgress(1)
    /* 底部日志和终幕里的「欢迎 xxx 访问」区分开，避免同一句出现两遍 */
    setSubtitle(txt.finalLog.title, txt.finalLog.sub)
    /* 终幕欢迎语：第 6 条 mikuTTS RVC 母带在欢迎文案亮起时开播；只此一个声源。 */
    var welcome = null

    ui.status.classList.remove('dsm-in')
    ui.subEn.classList.remove('dsm-in')
    ui.rule.classList.remove('dsm-in')
    ui.reticle.classList.remove('dsm-in')
    stopHex()
    /* 中央区（状态行/分隔线/鲸鱼/虚线）整体退场：不清掉会和 WELCOME 版式叠字 */
    ui.center.classList.add('dsm-off')
    ui.dots.hidden = true

    return wait(360)
      .then(function () {
        ui.welcome.classList.add('dsm-in')
        ui.idline.classList.remove('dsm-in')
        /* 欢迎文案亮起的同一刻开口 —— 早于画面会让人以为「话没说完画面就跳了」 */
        welcome = voice.line(null, null, mikuAssetFor(6))
        return wait(420)
      })
      .then(function () {
        /* 结尾色散故障：分片位移 + 0.5px 模糊 + 混合模式，读起来像镜头色散 */
        var targets = [ui.w1, ui.w2, ui.w4]
        targets.forEach(function (t) {
          t.classList.add('dsm-glitch')
          t.setAttribute('data-text', t.textContent)
        })
        ui.w2.classList.add('dsm-glitch-box')   /* 黑底白字那块换加色混合 */
        void ui.welcome.offsetWidth
        targets.forEach(function (t) { t.classList.add('dsm-on') })
        return wait(640)
      })
      /* 光晕从中心炸开 + 变形光条横扫 + 文字青色 halation */
      .then(function () {
        root.classList.add('dsm-peak')
        ui.bloom.classList.add('dsm-go')
        ui.streak.classList.add('dsm-go')
        return wait(430)
      })
      /* 光晕最亮那一下补一记极短高光（是"眨一下"，不是长时间糊白） */
      .then(function () {
        ui.flash.style.transition = 'opacity ' + ms(70) + 'ms linear'
        ui.flash.style.opacity = '0.72'
        return wait(90)
      })
      .then(function () {
        ui.flash.style.transition = 'opacity ' + ms(340) + 'ms cubic-bezier(0.4, 0, 0.2, 1)'
        ui.flash.style.opacity = '0'
        return wait(320)
      })
      /* 欢迎语没播完就不揭幕（素材缺失时这个 Promise 立刻 resolve，不影响节奏） */
      .then(function () { return welcome })
      /* 揭幕：整个机位后撤 + 轻微失焦，比单纯淡出更有镜头感 */
      .then(function () {
        root.classList.add('dsm-handoff')
        return wait(780)
      })
      .then(function () { return finish() })
  }

  function finish(opts) {
    if (finished) return
    var hard = !!(opts && opts.hard)
    finished = true
    window.__DSH_STARTUP_MIKU_FINISHED__ = true
    if (window.__DSH_STARTUP_MIKU_SEEK_OWNER__ === GEN) {
      window.__DSH_STARTUP_MIKU_SEEKING__ = false
      try { delete window.__DSH_STARTUP_MIKU_SEEK_OWNER__ } catch (eOwner) { /* noop */ }
    }
    disarmStall()
    /* 揭幕即还原桌面端标题栏（root 被移除时 MutationObserver 还会再兜一次） */
    chromeSync.show()
    endStartupExposure()
    releaseAll()
    stopClock()
    stopHex()
    cleanupMikuRapid()
    voice.stop()
    try { sfx.stop() } catch (eSfx) { /* noop */ }
    unbindFatalErrors()
    if (tempoSaveTimer) { clearTimeout(tempoSaveTimer); tempoSaveTimer = null }
    if (clockTimer) { clearInterval(clockTimer); clockTimer = null }
    try {
      if (C.mode === 'session') window.sessionStorage.setItem('dsh-startup-screen-miku:shown', '1')
      if (C.mode === 'daily') {
        window.localStorage.setItem('dsh-startup-screen-miku:day', new Date().toISOString().slice(0, 10))
      }
    } catch (err) { /* 隐私模式下不可写，忽略 */ }
    /* 解锁：Host 注入的关键样式用 html.dsm-lock 锁滚动，这里必须一并摘掉，
       否则揭幕后主界面会永远滚不动。 */
    document.documentElement.classList.remove('dsm-lock')
    document.documentElement.style.overflow = ''
    if (document.body) document.body.style.overflow = ''
    root.classList.remove('dsm-boot')
    if (hard) {
      /* 硬切：不进入 dsm-gone 过渡，不保留残影或定时器；同步还原主界面。 */
      root.style.transition = 'none'
      root.style.opacity = '0'
      root.style.pointerEvents = 'none'
      root.classList.add('dsm-hard-cut')
      if (root.parentNode) root.parentNode.removeChild(root)
      try { window.dispatchEvent(new CustomEvent('dsh-startup-miku:done')) } catch (err) { /* noop */ }
      return
    }
    root.classList.add('dsm-gone')
    /* 此时时钟已停；按揭幕瞬间的倍率换算淡出墙钟，快档不拖尾、慢档不硬切。 */
    setTimeout(function () {
      if (root && root.parentNode) root.parentNode.removeChild(root)
      try { window.dispatchEvent(new CustomEvent('dsh-startup-miku:done')) } catch (err) { /* noop */ }
    }, Math.max(120, Math.round(900 / C.speed)))
  }

  function requestSkip(opts) {
    if (skipped || finished) return
    skipped = true
    window.__DSH_STARTUP_MIKU_SKIP_REASON__ = (opts && opts.reason) || 'manual'
    releaseAll()
    finish(opts)
  }

  if (ui.skip) {
    ui.skip.hidden = !C.allowSkip
    ui.skip.addEventListener('click', function (e) { e.stopPropagation(); if (C.allowSkip) requestSkip() })
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && C.allowSkip) requestSkip()
  })

  /* 对外 API：settings 面板里的"立即预览"按钮和重播都走它 */
  window.__DSH_STARTUP_MIKU_API__ = {
    /* 仅预览内置 mikuTTS 母带；关闭语音后任何调用都静默。 */
    speak: function (asset) { return voice.line(null, null, asset || mikuAssetFor(1)) },
    get voice() { return voice.current() },
    get audio() { return voice.status() },
    get sfx() { return sfx.status() },
    setSfxVolume: sfx.setVolume,
    setVoiceVolume: voice.setVolume,
    get clock() { return { now: clockNow(), running: clock.running, paused: clock.paused, hold: { hidden: clockHold.hidden, audio: clockHold.audio, user: clockHold.user } } },
    get tempo() { return C.speed },
    setTempo: setTempo,
    updateConfig: updateLive,
    pause: function () { voice.pause(); sfx.pause() },
    resume: function () { voice.resume(); sfx.resume() },
    /* 预览进度定位：以 nextConfig 重新挂载，并直接停在目标毫秒（0–11980）。 */
    seek: function (ms, nextConfig) {
      var value = Number(ms)
      if (!isFinite(value)) value = 0
      value = Math.max(0, Math.min(SEEK_MAX_MS, value))
      try {
        window.__DSH_STARTUP_MIKU_SEEK_MS__ = value
        window.__DSH_STARTUP_MIKU_SEEK_DONE__ = null
      } catch (eSeek) { /* noop */ }
      injectSelf(nextConfig)
      return value
    },
    /* 本次实际配音编排：逐句 lang / asset；随机模式还含每次抽签的池与结果。 */
    get voicePlan() { return JSON.parse(JSON.stringify(mikuPlan)) },
    replay: injectSelf,
    skip: requestSkip,
    finish: finish,
    dispose: dispose,
    config: C
  }

  /* 锁滚动，动画期间不露出下面的应用 */
  document.documentElement.classList.add('dsm-lock')
  document.documentElement.style.overflow = 'hidden'
  if (document.body) document.body.style.overflow = 'hidden'
  setProgress(0.05)
  root.classList.remove('dsm-boot')

  /* 样式表没到位就不展示半成品：Host/自举注入的 link 已失败或为空时立即揭幕。 */
  function stylesReady() {
    try {
      var link = document.querySelector('link[href*="/dsh-startup-miku/splash.css"]')
      if (!link) return true
      return !!(link.sheet && link.sheet.cssRules && link.sheet.cssRules.length > 0)
    } catch (e) { return false }
  }
  function bootRuntime() {
    if (finished || stale() || window.__DSH_STARTUP_MIKU_FAILED__ === true) return
    if (!stylesReady()) { failOpen(new Error('startup stylesheet unavailable'), 'stylesheet-unavailable'); return }
    try {
      var flow = run()
      if (flow && typeof flow.catch === 'function') flow.catch(function (err) { failOpen(err, 'run-rejected') })
      if (seekMode) driveSeek()
    } catch (err) { failOpen(err, 'run-sync-error') }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootRuntime)
  } else {
    bootRuntime()
  }
})()
