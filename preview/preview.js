(function () {
  'use strict';

  /* dsh-startup-screen-miku Miku Edition · preview workbench
   * The preview has exactly one draft. Both the side console and the settings
   * mock render from SCHEMA and write through the same event handler. */

  var DEFAULTS = window.__PREVIEW_DEFAULTS__;
  if (!DEFAULTS) return;
  var $ = function (selector) { return document.querySelector(selector); };
  var clone = function (value) { return JSON.parse(JSON.stringify(value)); };
  var draft = clone(DEFAULTS);
  var api = window.__DSH_STARTUP_MIKU_API__;
  var auditionAudio = null;
  var modalSnapshot = null;
  var liveToneTimer = null;
  var currentNotice = $('#notice');

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function clamp(value, min, max) { return Math.min(max, Math.max(min, Number(value))); }
  function setNotice(message, tone) {
    if (!currentNotice) currentNotice = $('#notice');
    currentNotice.textContent = message;
    currentNotice.dataset.tone = tone || 'info';
  }

  var LANG_OPTIONS = [['ja', '日语 · JP'], ['en', 'English · EN'], ['zh', '中文 · ZH']];
  var GROUPS = [
    { id: 'core', title: '核心演出', tag: 'CORE', open: true, fields: [
      { key: 'theme', label: '界面主题', type: 'select', options: [['dark', '暗夜霓虹 · dark'], ['light', '暖白档案 · light']] },
      { key: 'speed', label: '同步倍率', type: 'range', min: 0.5, max: 3, step: 0.1, hint: '实时改变 Miku 语音速率，并同步字幕、进度条、CSS 动效与终幕轨道。' },
      { key: 'displayLang', label: '界面显示语言', type: 'select', options: [['zh', '简体中文'], ['en', 'English'], ['ja', '日本語']], hint: '与语音语种独立：可用日文界面搭配中文配音。' },
      { key: 'identity', label: '身份名称', type: 'text', maxlength: 32, placeholder: 'JOYCE MOORE' },
      { key: 'identityId', label: '身份编号', type: 'text', maxlength: 12, placeholder: '0087' },
      { key: 'accessLevel', label: '权限等级标记', type: 'text', maxlength: 8, placeholder: '3' }
    ] },
    { id: 'voice', title: 'Miku 语音 · 唯一语音源', tag: 'VOICE', open: true, fields: [
      { key: 'voice', label: '启用 Miku 语音', type: 'checkbox', hint: '仅播放内置 mikuTTS / RVC 机械声库；关闭后不朗读，不影响下面的非语音提示音。' },
      { key: 'voiceVolume', label: '语音音量', type: 'range', min: 0, max: 1, step: 0.01, hint: '与界面音效音量彼此独立，可在播放中实时调整。' },
      { key: 'voicePlayback', label: '六句配音编排', type: 'select', wide: true, options: [['single', '整段同语种 · single'], ['sequence', '逐句定制 · sequence'], ['random', '随机池 + 固定槽位 · random']] },
      { key: 'voiceLanguage', label: '整段语种', type: 'select', options: LANG_OPTIONS, showKey: 'voicePlayback', showValues: ['single'], hint: '六句全部使用同一种语言。' },
      { key: 'voicePool', label: '随机抽取池（可多选）', type: 'pool', wide: true, showKey: 'voicePlayback', showValues: ['random'], hint: '至少保留一种语言；每次重播重新抽签。' },
      { key: 'voiceSequence', label: '逐句固定编排 · 六幕各锁定一个语种', type: 'slots', wide: true, allowWildcard: false, showKey: 'voicePlayback', showValues: ['sequence'] },
      { key: 'voiceRandomSlots', label: '随机模式槽位 · 锁定语种或交给现场抽签', type: 'slots', wide: true, allowWildcard: true, showKey: 'voicePlayback', showValues: ['random'], hint: '「?」为现场随机，其余槽位保持锁定；重播会应用新的编排。' }
    ] },
    { id: 'sound', title: '界面音效 · 提示音与氛围', tag: 'SFX', open: true, fields: [
      { key: 'sound', label: '启用提示音与氛围音效', type: 'checkbox', hint: '恢复非语音氛围：按键、确认、节奏刻度、磁回收束、授权上行与终幕和弦。与 Miku 语音独立开关。' },
      { key: 'soundVolume', label: '音效音量', type: 'range', min: 0, max: 1, step: 0.01, hint: '独立于 Miku 语音音量。首次点击/按键后浏览器才允许 AudioContext 出声。' },
      { key: 'sfx', label: '音效合成方式', type: 'select', wide: true, options: [['audio', '原版电子采样优先 + Web Audio 补充 · audio'], ['synth', '纯 Web Audio 合成 · synth']], hint: 'audio 优先恢复内置 sfx-tick / sfx-ticks-run 采样，并补齐合成层；synth 只保留代码合成。两者均无非 Miku 语音。' }
    ] },
    { id: 'motion', title: '交互与跳过', tag: 'INPUT', open: false, fields: [
      { key: 'requireInteraction', label: '前两步等待用户确认', type: 'checkbox', hint: '开启：需授权后进入身份确认；关闭：自动推进六幕。' },
      { key: 'allowSkip', label: '允许主动跳过', type: 'checkbox', hint: 'Enter / Space / 点击推进；三连或长按可跳过。关闭后隐藏跳过入口，正式结束前仍保留异常兜底。' }
    ] },
    { id: 'look', title: 'Miku 主题色', tag: 'PALETTE', open: false, fields: [
      { key: 'accent', label: '初音青 · 主色', type: 'color' },
      { key: 'glitchA', label: '电子玫红 · 故障色', type: 'color' },
      { key: 'glitchB', label: '天青 · 辅助色', type: 'color' }
    ] },
    { id: 'vinyl', title: '终幕全息黑胶', tag: 'VINYL', open: false, fields: [
      { key: 'vinylOpacity', label: '唱片透明度', type: 'range', min: 0, max: 1, step: 0.05, hint: '0% 隐藏黑胶盘面、唱纹与掠光；外圈主弧与刻度另由「线条透明度」控制。' },
      { key: 'vinylLineOpacity', label: '线条透明度', type: 'range', min: 0, max: 1, step: 0.05, hint: '主弧、端点圆点、刻度与数据环等线条：0% 隐藏，100% 默认。' },
      { key: 'vinylSpin', label: '唱片转速', type: 'range', min: 0, max: 3, step: 0.05, hint: '基准每圈 8.4 秒；0 = 静止。与 SYNC TEMPO 全局倍率相乘。' },
      { key: 'vinylGroove', label: '唱纹强度', type: 'range', min: 0, max: 2, step: 0.05, hint: '同心唱纹显影强度：0% 隐藏，100% 默认，200% 最浓。' },
      { key: 'vinylGloss', label: '全息掠光', type: 'range', min: 0, max: 2, step: 0.05, hint: '盘面高光扫掠强弱；0% 关闭。' },
      { key: 'vinylGlow', label: '辉光强度', type: 'range', min: 0, max: 3, step: 0.05, hint: '唱片外发光与柔光罩强弱；0% 关闭。' }
    ] },
    { id: 'policy', title: '启动策略', tag: 'HOST', open: false, fields: [
      { key: 'enabled', label: '启用启动动画', type: 'checkbox', hint: '预览中关闭会显示待机页；重新勾选并重播即可恢复。' },
      { key: 'mode', label: '正式启动出现时机', type: 'select', wide: true, options: [['session', '每个会话首次 · session'], ['daily', '每天首次 · daily'], ['always', '每次启动 · always']], hint: 'mode 由正式 DSH Host 判定；预览始终允许手动重播，只原样传给运行时，不更改安装配置。' }
    ] }
  ];
  var FIELDS = {};
  GROUPS.forEach(function (group) { group.fields.forEach(function (field) { FIELDS[field.key] = field; }); });

  function formatValue(key, value) {
    if (key === 'speed') return Number(value).toFixed(1) + '×';
    if (key === 'vinylSpin') return Number(value) > 0 ? Number(value).toFixed(2) + '×' : '静止';
    if (key === 'voiceVolume' || key === 'soundVolume' || key === 'vinylOpacity' || key === 'vinylLineOpacity' || key === 'vinylGroove' || key === 'vinylGloss' || key === 'vinylGlow') return Math.round(Number(value) * 100) + '%';
    return String(value);
  }

  function renderControl(prefix, field) {
    var type = field.type;
    if (type === 'pool' || type === 'slots') return renderComposite(prefix, field);
    var wrap = el('label', 'pv-field' + (field.wide ? ' pv-wide' : ''));
    wrap.dataset.pvWrap = field.key;
    if (field.showKey) { wrap.dataset.pvShowKey = field.showKey; wrap.dataset.pvShowValues = field.showValues.join('|'); }
    wrap.appendChild(el('span', 'pv-field-label', field.label));
    var input;
    if (type === 'select') {
      input = el('select');
      field.options.forEach(function (option) { var o = el('option', '', option[1]); o.value = option[0]; input.appendChild(o); });
    } else if (type === 'range') {
      input = el('input'); input.type = 'range'; input.min = field.min; input.max = field.max; input.step = field.step;
      var box = el('span', 'pv-range-wrap'); box.appendChild(input);
      var out = el('output', 'pv-range-value'); out.dataset.pvOutput = field.key; out.htmlFor = prefix + '-' + field.key; box.appendChild(out); wrap.appendChild(box);
    } else if (type === 'checkbox') {
      input = el('input'); input.type = 'checkbox'; input.className = 'pv-check';
    } else if (type === 'color') {
      input = el('input'); input.type = 'color';
    } else {
      input = el('input'); input.type = 'text'; input.maxLength = field.maxlength || 64; input.placeholder = field.placeholder || ''; input.spellcheck = false; input.autocomplete = 'off';
    }
    if (type !== 'range') wrap.appendChild(input);
    input.id = prefix + '-' + field.key; input.dataset.pvKey = field.key;
    if (type === 'range') input.setAttribute('aria-label', field.label);
    if (field.hint) wrap.appendChild(el('span', 'pv-field-hint', field.hint));
    return wrap;
  }

  function renderComposite(prefix, field) {
    var wrap = el('div', 'pv-field pv-wide' + (field.type === 'slots' ? ' pv-slots-field' : ' pv-pool-field'));
    wrap.dataset.pvWrap = field.key;
    if (field.showKey) { wrap.dataset.pvShowKey = field.showKey; wrap.dataset.pvShowValues = field.showValues.join('|'); }
    wrap.appendChild(el('div', 'pv-field-label', field.label));
    if (field.type === 'pool') {
      var row = el('div', 'pv-pool'); row.setAttribute('role', 'group'); row.setAttribute('aria-label', field.label);
      LANG_OPTIONS.forEach(function (option) {
        var lab = el('label'); var check = el('input'); check.type = 'checkbox'; check.dataset.pvKey = field.key; check.dataset.pvValue = option[0]; check.id = prefix + '-' + field.key + '-' + option[0];
        lab.appendChild(check); lab.appendChild(document.createTextNode(option[1])); row.appendChild(lab);
      });
      wrap.appendChild(row);
    } else {
      var grid = el('div', 'pv-slots');
      for (var index = 0; index < 6; index++) {
        var slot = el('label', 'pv-slot'); slot.dataset.pvSlot = field.key + '-' + index;
        slot.appendChild(el('span', '', '0' + (index + 1)));
        var select = el('select'); select.dataset.pvKey = field.key; select.dataset.pvIndex = String(index); select.id = prefix + '-' + field.key + '-' + index; select.setAttribute('aria-label', field.label + ' 第 ' + (index + 1) + ' 句');
        LANG_OPTIONS.forEach(function (option) { var o = el('option', '', option[1]); o.value = option[0]; select.appendChild(o); });
        if (field.allowWildcard) { var wild = el('option', '', '? 随机'); wild.value = '?'; select.appendChild(wild); }
        slot.appendChild(select); grid.appendChild(slot);
      }
      wrap.appendChild(grid);
    }
    if (field.hint) wrap.appendChild(el('span', 'pv-field-hint', field.hint));
    return wrap;
  }

  function renderAudition() {
    var row = el('div', 'pv-audition');
    row.appendChild(el('span', 'pv-audition-label', '试听 Miku 声线 · 仅播放内置 mikuTTS 母带第 01 句'));
    [['ja', '▶ 日本語'], ['en', '▶ English'], ['zh', '▶ 中文']].forEach(function (pair) {
      var button = el('button', 'pv-chip', pair[1]); button.type = 'button'; button.dataset.pvAudition = pair[0]; button.title = '试听 miku-' + pair[0] + '-01.mp3'; row.appendChild(button);
    });
    return row;
  }

  function renderGroup(container, prefix, group, open) {
    var details = el('details', 'pv-group'); details.open = open; details.dataset.group = group.id;
    var summary = el('summary', '', group.title); summary.dataset.tag = group.tag; details.appendChild(summary);
    var body = el('div', 'pv-group-body');
    group.fields.forEach(function (field) { body.appendChild(renderControl(prefix, field)); });
    if (group.id === 'voice') body.appendChild(renderAudition());
    details.appendChild(body); container.appendChild(details);
  }

  function renderAll() {
    var consoleHost = $('#consoleFields'), modalHost = $('#modalFields');
    GROUPS.forEach(function (group, index) {
      renderGroup(consoleHost, 'pv', group, !!group.open);
      /* Settings mock opens every group so no option can hide behind a forgotten accordion. */
      renderGroup(modalHost, 'modal', group, true);
    });
  }

  function syncControls() {
    document.querySelectorAll('[data-pv-key]').forEach(function (input) {
      var key = input.dataset.pvKey, value = draft[key];
      if (input.dataset.pvValue) input.checked = Array.isArray(value) && value.indexOf(input.dataset.pvValue) >= 0;
      else if (input.dataset.pvIndex !== undefined) { var next = String(value[Number(input.dataset.pvIndex)]); if (input.value !== next) input.value = next; }
      else if (input.type === 'checkbox') input.checked = value !== false;
      else { var text = String(value); if (input.value !== text) input.value = text; }
    });
    document.querySelectorAll('[data-pv-output]').forEach(function (out) { out.textContent = formatValue(out.dataset.pvOutput, draft[out.dataset.pvOutput]); out.value = out.textContent; });
    document.querySelectorAll('[data-pv-show-key]').forEach(function (wrap) { wrap.hidden = wrap.dataset.pvShowValues.split('|').indexOf(String(draft[wrap.dataset.pvShowKey])) < 0; });
    document.querySelectorAll('[data-pv-slot]').forEach(function (slot) {
      var input = slot.querySelector('select');
      slot.classList.toggle('is-wild', !!input && input.value === '?');
    });
  }

  function stopAudition() { if (auditionAudio) { try { auditionAudio.pause(); } catch (e) {} auditionAudio = null; } }
  function audition(lang) {
    stopAudition();
    if (location.protocol === 'file:') { setNotice('file:// 页面不能加载声库。请运行「打开预览.cmd」或 npm run preview 后再试听。', 'warn'); return; }
    if (!/^(ja|en|zh)$/.test(lang)) return;
    try {
      var audio = new Audio('/dsh-startup-miku/asset/miku-' + lang + '-01.mp3');
      audio.volume = clamp(Number(draft.voiceVolume), 0, 1); auditionAudio = audio;
      audio.addEventListener('ended', function () { if (auditionAudio === audio) auditionAudio = null; });
      var promise = audio.play();
      if (promise && promise.catch) promise.catch(function () { setNotice('试听未能播放：请先与页面交互，或检查声库是否已随插件安装。', 'error'); });
      else setNotice('正在试听 ' + lang + '-01 · 音量 ' + Math.round(audio.volume * 100) + '%。', 'live');
    } catch (e) { setNotice('当前浏览器不支持试听内置声库。', 'error'); }
  }

  function flashLive(message) {
    setNotice(message, 'live'); if (liveToneTimer) clearTimeout(liveToneTimer);
    liveToneTimer = setTimeout(function () { if (currentNotice.dataset.tone === 'live') setNotice('实时调试中：控件改动会立即同步到当前预览；可随时暂停 / 继续或重新播放。', 'info'); }, 2600);
  }
  function isRunning() { return !!(window.__DSH_STARTUP_MIKU_RUNNING__ === true && window.__DSH_STARTUP_MIKU_FINISHED__ !== true && api); }
  function onePatch(key, value) { var patch = {}; patch[key] = value; return patch; }
  function diffPatch(before, after) {
    var patch = {};
    Object.keys(after).forEach(function (key) {
      if (JSON.stringify(before[key]) !== JSON.stringify(after[key])) patch[key] = after[key];
    });
    return patch;
  }
  function liveApply(patch, message) {
    api = window.__DSH_STARTUP_MIKU_API__ || api;
    if (!isRunning() || !api || typeof api.updateConfig !== 'function') return false;
    try { api.updateConfig(patch); } catch (e) { setNotice('实时应用失败：' + (e && e.message ? e.message : String(e)), 'error'); return false; }
    if (message) flashLive(message);
    return true;
  }
  function pauseHoldByUser() {
    api = window.__DSH_STARTUP_MIKU_API__ || api;
    if (!api || !isRunning()) return false;
    var clock = {};
    try { clock = api.clock || {}; } catch (e) {}
    return !!(clock.hold && clock.hold.user);
  }
  function syncPauseButton() {
    var button = $('#btnPause');
    if (!button) return;
    var paused = pauseHoldByUser();
    var label = paused ? '▶ 继续' : '⏸ 暂停';
    if (button.textContent !== label) button.textContent = label;
    button.setAttribute('aria-pressed', paused ? 'true' : 'false');
    button.title = paused ? '继续播放启动动画与 Miku 语音' : '暂停启动动画与 Miku 语音，停帧观察当前画面';
  }
  function togglePause() {
    api = window.__DSH_STARTUP_MIKU_API__ || api;
    if (!api || !isRunning()) {
      setNotice('当前没有正在播放的启动动画；点「重新播放」开始后再暂停。', 'warn');
      syncPauseButton();
      return false;
    }
    if (pauseHoldByUser()) {
      try { api.resume(); } catch (e) { setNotice('继续播放失败：' + (e && e.message ? e.message : String(e)), 'error'); return false; }
      setNotice('已继续播放：统一时钟、Miku 语音与 CSS / WAAPI 动画从暂停帧恢复。', 'live');
    } else {
      try { api.pause(); } catch (e) { setNotice('暂停失败：' + (e && e.message ? e.message : String(e)), 'error'); return false; }
      setNotice('已暂停：统一时钟、Miku 语音与 CSS / WAAPI 动画已冻结；仍可实时调参，点「继续」恢复。', 'live');
    }
    syncPauseButton();
    return true;
  }

  function onFieldInput(event) {
    var input = event.target; var key = input.dataset.pvKey;
    if (!key || !(key in draft)) return;
    var field = FIELDS[key] || { label: key };
    if (input.dataset.pvValue) {
      var selected = Array.prototype.slice.call(document.querySelectorAll('[data-pv-key="' + key + '"][data-pv-value]')).filter(function (box) { return box.checked; }).map(function (box) { return box.dataset.pvValue; });
      if (!selected.length) { input.checked = true; setNotice('随机池至少保留一种语言。', 'warn'); return; }
      draft[key] = ['ja', 'en', 'zh'].filter(function (lang) { return selected.indexOf(lang) >= 0; });
      syncControls();
      if (liveApply(onePatch(key, draft[key]), '实时编排：随机池 → ' + draft[key].join(' / ') + '，后续台词立即按新池抽取。')) return;
      setNotice(formatNoticeForDraft(field), 'info'); return;
    }
    if (input.dataset.pvIndex !== undefined) {
      draft[key][Number(input.dataset.pvIndex)] = input.value;
      syncControls();
      if (liveApply(onePatch(key, draft[key].slice()), '实时编排：' + field.label + ' 已更新，后续台词立即采用。')) return;
      setNotice(formatNoticeForDraft(field), 'info'); return;
    }
    if (input.type === 'checkbox') {
      draft[key] = input.checked;
      syncControls();
      if (key === 'enabled') { replay(); return; }
      if (liveApply(onePatch(key, draft[key]), '实时应用：' + field.label + ' → ' + (input.checked ? '开启' : '关闭') + '。')) return;
      setNotice(formatNoticeForDraft(field), 'info'); return;
    }
    if (input.type === 'range') {
      var value = key === 'speed' ? Math.round(Number(input.value) * 10) / 10 : Math.round(Number(input.value) * 100) / 100;
      draft[key] = value; syncControls();
      api = window.__DSH_STARTUP_MIKU_API__ || api;
      if (key === 'speed' && isRunning()) { try { api.setTempo(value, { persist: false }); } catch (e) {} flashLive('实时变速：' + value.toFixed(1) + '× 已同步到 Miku 语音、界面时间轴与终幕轨道。'); }
      else if (key === 'voiceVolume' && isRunning()) { try { api.setVoiceVolume(value); } catch (e) {} flashLive('实时音量：Miku 语音 ' + Math.round(value * 100) + '%，正在播放的母带已应用。'); }
      else if (key === 'soundVolume' && isRunning()) { try { api.setSfxVolume(value); } catch (e) {} flashLive('实时音量：界面音效 ' + Math.round(value * 100) + '%，下一次触发立即采用。'); }
      else if (liveApply(onePatch(key, value), '实时应用：' + field.label + ' → ' + formatValue(key, value) + '，当前画面已同步。')) { /* live */ }
      else setNotice(formatNoticeForDraft(field), 'info');
      return;
    }
    draft[key] = input.value; syncControls();
    if (liveApply(onePatch(key, draft[key]), '实时应用：' + field.label + ' → ' + draft[key] + '，当前画面已同步。')) return;
    setNotice(formatNoticeForDraft(field), 'info');
  }
  function formatNoticeForDraft(field) {
    if (field.key === 'speed') return '已设定倍率 ' + Number(draft.speed).toFixed(1) + '×。点「重新播放」从第一幕开始同步应用。';
    return '草稿已修改：' + field.label + '。当前未播放，点「重新播放」应用；也可打开「设置面板预览」查看完整表单。';
  }

  function replay() {
    stopAudition();
    if (!api) api = window.__DSH_STARTUP_MIKU_API__;
    var cfg = clone(draft); window.__DSH_PREVIEW_APPLIED__ = clone(cfg);
    var disabled = $('#disabledView');
    if (!cfg.enabled) {
      try { if (api && api.dispose) api.dispose(); } catch (e) {}
      disabled.hidden = false; setNotice('已关闭「启用启动动画」。当前为待机预览，未播放语音或音效。', 'warn'); return false;
    }
    disabled.hidden = true;
    if (!api) { setNotice('运行时尚未就绪；请通过「打开预览.cmd」或 npm run preview 启动本地预览。', 'error'); return false; }
    setNotice('正在按当前草稿重新启动：theme=' + cfg.theme + ' · speed=' + Number(cfg.speed).toFixed(1) + '× · ' + cfg.displayLang + '。', 'live');
    try { api.replay(cfg); } catch (e) { setNotice('重播失败：' + (e && e.message ? e.message : String(e)), 'error'); return false; }
    syncPauseButton();
    return true;
  }
  function resetDefaults() {
    draft = clone(DEFAULTS); syncControls();
    var ok = replay(); if (!ok && draft.enabled !== false) return;
    if (draft.enabled !== false) setNotice('已恢复 Miku Edition 预览默认值并重新播放。', 'live');
  }

  function openSettings() {
    modalSnapshot = clone(draft); syncControls(); var dialog = $('#settingsDialog');
    if (typeof dialog.showModal === 'function') { if (!dialog.open) dialog.showModal(); } else dialog.setAttribute('open', '');
  }
  function closeSettings(apply) {
    var dialog = $('#settingsDialog');
    var edited = clone(draft);
    if (!apply && modalSnapshot) { draft = clone(modalSnapshot); syncControls(); }
    if (!apply && modalSnapshot) {
      var rollback = diffPatch(edited, draft);
      if (Object.keys(rollback).length) {
        if ('enabled' in rollback) replay();
        else liveApply(rollback, '已取消设置修改，当前画面已回滚到打开弹窗前的状态。');
      }
    }
    if (dialog.open) { if (typeof dialog.close === 'function') dialog.close(); else dialog.removeAttribute('open'); }
    modalSnapshot = null;
    if (apply) replay();
  }

  function readout() {
    api = window.__DSH_STARTUP_MIKU_API__ || api;
    var clockEl = $('#roClock'), voiceEl = $('#roVoice'), sfxEl = $('#roSfx');
    if (!clockEl) return;
    if (draft.enabled === false) { clockEl.textContent = '待机 · 启用启动动画后重播'; voiceEl.textContent = '—'; sfxEl.textContent = '—'; return; }
    if (!api) { clockEl.textContent = '运行时尚未就绪'; voiceEl.textContent = '—'; sfxEl.textContent = '—'; return; }
    var clock = null, audio = null, sfxState = null;
    try { clock = api.clock; audio = api.audio; sfxState = api.sfx; } catch (e) {}
    if (window.__DSH_STARTUP_MIKU_FAILED__ === true) {
      clockEl.textContent = '兜底揭幕 · ' + (window.__DSH_STARTUP_MIKU_FAIL_REASON__ || 'runtime-error'); voiceEl.textContent = '已停止'; sfxEl.textContent = '已停止'; return;
    }
    if (window.__DSH_STARTUP_MIKU_FINISHED__ === true) { clockEl.textContent = '已谢幕 · 可重新播放'; voiceEl.textContent = '已停止'; sfxEl.textContent = '已停止'; return; }
    if (clock) clockEl.textContent = (clock.running ? 't + ' : '待启动 · ') + (Math.max(0, Number(clock.now) || 0) / 1000).toFixed(2) + ' s · ' + Number(api.tempo || draft.speed).toFixed(1) + '×' + (clock.paused ? ' · 暂停' : '');
    if (audio) {
      if (audio.muted) voiceEl.textContent = '已关闭（不影响界面音效）';
      else if (audio.state === 'playing' && audio.asset) voiceEl.textContent = audio.asset + ' · ' + Number(audio.rate).toFixed(1) + '× · ' + audio.context;
      else voiceEl.textContent = (audio.state || 'idle') + ' · ' + Number(audio.rate).toFixed(1) + '× · ' + audio.context;
    }
    if (sfxState) {
      if (!sfxState.enabled) sfxEl.textContent = '已关闭';
      else {
        var c = sfxState.counts || {}, total = 0; Object.keys(c).forEach(function (k) { total += Number(c[k]) || 0; });
        sfxEl.textContent = sfxState.mode + ' · ' + sfxState.context + ' · 活跃 ' + sfxState.active + ' · 触发 ' + total + (sfxState.mode === 'audio' ? (sfxState.tick ? ' · 采样✓' : ' · 采样…') : '');
      }
    }
    syncPauseButton();
  }

  function syncDockLayout() {
    var docked = !$('#previewConsole').classList.contains('pv-collapsed');
    document.documentElement.classList.toggle('pv-dock-open', docked);
  }

  renderAll();
  syncControls();
  syncDockLayout();
  window.addEventListener('resize', syncDockLayout);
  $('#consoleFields').addEventListener('input', onFieldInput);
  $('#modalFields').addEventListener('input', onFieldInput);
  $('#consoleFields').addEventListener('click', function (event) { var button = event.target.closest('[data-pv-audition]'); if (button) audition(button.dataset.pvAudition); });
  $('#modalFields').addEventListener('click', function (event) { var button = event.target.closest('[data-pv-audition]'); if (button) audition(button.dataset.pvAudition); });
  $('#btnReplay').addEventListener('click', replay);
  $('#btnPause').addEventListener('click', togglePause);
  $('#btnReset').addEventListener('click', resetDefaults);
  $('#btnSettings').addEventListener('click', openSettings);
  $('#btnClean').addEventListener('click', function () { $('#previewConsole').classList.add('pv-collapsed'); $('#consoleCollapse').setAttribute('aria-expanded', 'false'); syncDockLayout(); });
  $('#consoleCollapse').addEventListener('click', function () { var collapsed = $('#previewConsole').classList.toggle('pv-collapsed'); this.setAttribute('aria-expanded', collapsed ? 'false' : 'true'); syncDockLayout(); });
  $('#dialogClose').addEventListener('click', function () { closeSettings(false); });
  $('#dialogCancel').addEventListener('click', function () { closeSettings(false); });
  $('#dialogApply').addEventListener('click', function () { closeSettings(true); });
  $('#settingsDialog').addEventListener('cancel', function (event) { event.preventDefault(); closeSettings(false); });
  $('#settingsDialog').addEventListener('click', function (event) { if (event.target === this) closeSettings(false); });

  if (location.protocol === 'file:') setNotice('当前是 file:// 直开：浏览器会拦截 Miku 声库与音效采样。请运行「打开预览.cmd」或 npm run preview 启动本地实时预览。', 'warn');
  setInterval(readout, 160); readout(); syncPauseButton();

  /* Small local QA / console handle. Nothing here is shipped to the DSH app bundle. */
  window.__DSH_PREVIEW__ = {
    getDraft: function () { return clone(draft); }, getDefaults: function () { return clone(DEFAULTS); }, schema: GROUPS,
    setDraft: function (patch) { Object.assign(draft, clone(patch || {})); syncControls(); }, replay: replay, reset: resetDefaults, audition: audition,
    isRunning: isRunning, pause: togglePause, togglePause: togglePause,
    applyLive: function (patch) {
      Object.assign(draft, clone(patch || {})); syncControls();
      return liveApply(patch || {}, '已实时应用调试补丁。');
    }
  };
})();
