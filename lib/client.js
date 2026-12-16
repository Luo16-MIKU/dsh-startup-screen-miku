/**
 * dsh-startup-screen — 浏览器半侧（设置页「启动动画」）
 * ----------------------------------------------------------------------------
 * 以 dsh.client bundle 格式加载（手写 ModuleLoader bundle，无需构建）：
 * 在 DSH 设置里注册一个 `settings.section`，用来改启动动画的身份名称、
 * 权限等级、配色、速度、交互开关等等。
 *
 * 数据不走 settings 命名空间，而是走 Host 半侧自带的 HTTP API
 * （GET/POST /dsh-startup/config）——与 dsh-meme 同款做法，少受
 * dsh-settings 版本变更影响。注册 id 必须等于 loader entry 名
 * （dsh-startup-screen），否则 ModuleLoader 会报
 * "loaded without registering dsh-startup-screen"。
 */
window.__ModuleLoader__.load({
  id: 'dsh-startup-screen',
  factory: (require) => {
    var module = { exports: {} }
    var exports = module.exports
    Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' })

    var react = require('react')
    var h = react.createElement

    var API = '/dsh-startup/config'

    /* ── CSS ─────────────────────────────────────────────────────────────── */
    var CSS = [
      '.__ss_root{max-width:620px;display:flex;flex-direction:column;gap:14px;font-size:13px;color:var(--dsw-alias-label-primary)}',
      '.__ss_version{font-family:ui-monospace,Consolas,monospace;font-size:12px;letter-spacing:.04em;color:var(--dsw-alias-label-tertiary)}',
      '.__ss_group{border:1px solid var(--dsw-alias-border-l2);border-radius:10px;padding:12px 14px;display:flex;flex-direction:column;gap:11px}',
      '.__ss_groupTitle{font-size:11px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:var(--dsw-alias-label-tertiary)}',
      '.__ss_toc{position:sticky;top:0;z-index:2;display:flex;flex-wrap:wrap;gap:6px;padding:6px 0 8px;margin:0 0 2px;background:var(--dsw-alias-bg-layer-1,transparent)}',
      '.__ss_tocItem{font:inherit;font-size:12px;line-height:1;padding:5px 10px;border-radius:999px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-3);color:var(--dsw-alias-label-secondary);cursor:pointer}',
      '.__ss_tocItem:hover{color:var(--dsw-alias-label-primary);border-color:var(--dsw-alias-state-business-primary)}',
      '.__ss_tocItem:active{transform:translateY(1px)}',
      '.__ss_field{display:flex;flex-direction:column;gap:5px}',
      '.__ss_label{font-size:12px;font-weight:600;color:var(--dsw-alias-label-primary)}',
      '.__ss_hint{font-size:11px;line-height:1.55;color:var(--dsw-alias-label-tertiary)}',
      '.__ss_note{display:flex;flex-direction:column;gap:4px;font-size:11px;line-height:1.6;color:var(--dsw-alias-label-secondary);border-left:2px solid #39c5bb;padding:8px 10px;border-radius:0 8px 8px 0;background:linear-gradient(90deg,rgba(57,197,187,.10),rgba(255,79,163,.04))}',
      '.__ss_note b{font-size:12px;color:var(--dsw-alias-label-primary)}',
      '.__ss_row{display:flex;align-items:center;gap:10px;flex-wrap:wrap}',
      '.__ss_input{border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-3);font:inherit;color:var(--dsw-alias-label-primary);border-radius:8px;padding:6px 10px;font-size:13px;box-sizing:border-box;width:100%;outline:none}',
      '.__ss_input:focus{border-color:var(--dsw-alias-state-business-primary)}',
      '.__ss_inputMono{font-family:ui-monospace,Consolas,monospace;font-size:12px;letter-spacing:.06em}',
      '.__ss_select{border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-3);color:var(--dsw-alias-label-primary);border-radius:8px;padding:6px 8px;font:inherit;font-size:13px;min-width:180px}',
      '.__ss_check{display:flex;align-items:flex-start;gap:8px;cursor:pointer}',
      '.__ss_check input{margin-top:2px;accent-color:var(--dsw-alias-state-business-primary)}',
      '.__ss_checkText{display:flex;flex-direction:column;gap:2px}',
      '.__ss_two{display:grid;grid-template-columns:1fr 1fr;gap:10px}',
      '.__ss_actions{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:2px}',
      /* 底部固定操作条：滚到哪都够得着「保存」 */
      '.__ss_actionsSticky{position:sticky;bottom:-2px;z-index:3;margin-top:0;padding:9px 0 7px;background:var(--dsw-alias-bg-layer-1,transparent);border-top:1px solid var(--dsw-alias-border-l2);box-shadow:0 -10px 18px -14px rgba(0,0,0,.45);display:flex;flex-direction:column;gap:6px}',
      '.__ss_barHint{font-size:11px;line-height:1.5;color:var(--dsw-alias-label-tertiary);word-break:break-all}',
      '.__ss_barFile{display:block;opacity:.85;font-family:ui-monospace,Consolas,monospace;font-size:10.5px}',
      '.__ss_dirty{font-size:12px;color:var(--dsw-alias-state-business-primary,#c26a00);font-weight:600}',
      '.__ss_btn{border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-3);color:var(--dsw-alias-label-primary);border-radius:8px;padding:6px 14px;font:inherit;font-size:13px;cursor:pointer}',
      '.__ss_btn:hover:not(:disabled){border-color:var(--dsw-alias-state-business-primary)}',
      '.__ss_btn:disabled{opacity:.5;cursor:default}',
      '.__ss_btnPrimary{border-color:var(--dsw-alias-state-business-primary,#3964fe);background:var(--dsw-alias-state-business-primary,#3964fe);color:#fff}',
      '.__ss_status{font-size:12px;color:var(--dsw-alias-label-tertiary)}',
      '.__ss_ok{font-size:12px;color:var(--dsw-alias-state-business-primary)}',
      '.__ss_err{font-size:12px;color:var(--dsw-alias-state-error-primary,#f85149)}',
      '.__ss_swatch{width:38px;height:26px;padding:0;border:1px solid var(--dsw-alias-border-l2);border-radius:6px;background:transparent;cursor:pointer}',
      '.__ss_preview{margin-top:2px;border:1px dashed var(--dsw-alias-border-l2);border-radius:10px;padding:10px 12px;display:flex;align-items:center;justify-content:space-between;gap:12px}',
      '.__ss_previewText{font-size:12px;color:var(--dsw-alias-label-tertiary);line-height:1.5}',
      '.__ss_slots{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px 12px}',
      '.__ss_slot .__ss_select{width:100%;min-width:0}',
      '.__ss_slotLabel{font-size:11px;font-weight:600;color:var(--dsw-alias-label-secondary)}',
      '.__ss_slot .__ss_slotLabel{margin-bottom:4px}',
      '.__ss_pool{display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border:1px solid var(--dsw-alias-border-l2);border-radius:999px;font-size:12px;cursor:pointer}',
      '.__ss_pool input{accent-color:#39c5bb;margin:0}',
      '.__ss_voiceBadge{display:inline-flex;align-items:center;gap:7px;padding:4px 9px;border:1px solid rgba(57,197,187,.45);border-radius:999px;font:11px ui-monospace,Consolas,monospace;color:#19a99e;background:rgba(57,197,187,.08)}',
      '.__ss_voiceBadge i{display:inline-block;width:6px;height:6px;border-radius:50%;background:#39c5bb;box-shadow:0 0 8px #39c5bb}'
    ].join('')
    var tagId = 'dsh-startup-screen/main.css'
    if (typeof document !== 'undefined' && document.querySelector('style[data-plugin-css="' + tagId + '"]') === null) {
      var tag = document.createElement('style')
      tag.dataset.plugin = 'dsh-startup-screen'
      tag.dataset.pluginCss = tagId
      tag.textContent = CSS
      document.head.appendChild(tag)
    }

    /* ── 表单原子 ────────────────────────────────────────────────────────── */
    function Field(props) {
      return h('div', { className: '__ss_field' },
        h('label', { className: '__ss_label' }, props.label),
        props.children,
        props.hint ? h('div', { className: '__ss_hint' }, props.hint) : null
      )
    }

    function TextInput(props) {
      return h('input', {
        className: '__ss_input' + (props.mono ? ' __ss_inputMono' : ''),
        type: 'text',
        value: props.value == null ? '' : String(props.value),
        placeholder: props.placeholder || '',
        maxLength: props.maxLength || 64,
        spellCheck: false,
        onChange: (e) => props.onChange(e.target.value)
      })
    }

    function Select(props) {
      return h('select', {
        className: '__ss_select',
        value: props.value,
        onChange: (e) => props.onChange(e.target.value)
      }, props.options.map((o) => h('option', { key: o[0], value: o[0] }, o[1])))
    }

    function Check(props) {
      return h('label', { className: '__ss_check' },
        h('input', {
          type: 'checkbox',
          checked: !!props.checked,
          onChange: (e) => props.onChange(e.target.checked)
        }),
        h('span', { className: '__ss_checkText' },
          h('span', null, props.label),
          props.hint ? h('span', { className: '__ss_hint' }, props.hint) : null
        )
      )
    }

    function ColorInput(props) {
      return h('input', {
        className: '__ss_swatch',
        type: 'color',
        value: props.value,
        onChange: (e) => props.onChange(e.target.value)
      })
    }

    function Range(props) {
      return h('div', { className: '__ss_row' },
        h('input', {
          type: 'range',
          min: props.min, max: props.max, step: props.step || 0.05,
          value: props.value,
          style: { flex: '1 1 200px' },
          onChange: (e) => props.onChange(Number(e.target.value))
        }),
        h('span', { className: '__ss_status' }, props.display)
      )
    }

    /* ── 语音：读系统里可用的音色，女声排在前面 ─────────────────────────── */
    var NATURAL_HINTS = ['natural', 'neural', 'online', 'premium', 'enhanced', 'siri', 'google']
    var FEMALE_HINTS = [
      'aria', 'jenny', 'michelle', 'emma', 'ava', 'libby', 'sonia', 'maisie',
      'zira', 'samantha', 'karen', 'moira', 'tessa', 'victoria', 'serena', 'allison',
      'susan', 'fiona', 'hazel', 'female', 'woman',
      'xiaoxiao', 'xiaoyi', 'xiaomo', 'huihui', 'yaoyao', '晓晓', '晓伊', '女声'
    ]
    var MALE_HINTS = ['david', 'mark', 'guy', 'ryan', 'george', 'daniel', 'alex', 'fred',
      'male', 'yunxi', 'yunjian', 'kangkang']

    function hits(name, list) {
      for (var i = 0; i < list.length; i++) if (name.indexOf(list[i]) !== -1) return true
      return false
    }
    /** 神经网络音色优先，其次女声，最后剔掉男声 —— 和运行时 splash.js 的打分口径一致 */
    function scoreVoice(name, lang, want) {
      var sc = 0
      if (hits(name, NATURAL_HINTS)) sc += 60
      if (hits(name, FEMALE_HINTS)) sc += 40
      if (hits(name, MALE_HINTS)) sc -= 45
      if (String(lang || '').indexOf(want) === 0) sc += 25
      return sc
    }

    function readVoices() {
      try {
        var s = window.speechSynthesis
        if (!s || typeof s.getVoices !== 'function') return []
        var list = s.getVoices() || []
        var want = 'en'
        var scored = list.map(function (v, i) {
          var name = String(v.name || '').toLowerCase()
          return {
            v: v,
            natural: hits(name, NATURAL_HINTS),
            female: hits(name, FEMALE_HINTS),
            sc: scoreVoice(name, String(v.lang || '').toLowerCase(), want),
            i: i
          }
        })
        scored.sort(function (a, b) {
          if (a.sc !== b.sc) return b.sc - a.sc
          return a.i - b.i
        })
        return scored.map(function (x) { return x.v })
      } catch (e) { return [] }
    }

    function speakSample(text, draft) {
      try {
        var s = window.speechSynthesis
        if (!s) return false
        s.cancel()
        var u = new window.SpeechSynthesisUtterance(text || 'Access permission required.')
        var list = readVoices()
        var target = null
        for (var i = 0; i < list.length; i++) if (list[i].name === draft.voiceName) target = list[i]
        if (target) { u.voice = target; u.lang = target.lang }
        u.rate = Math.min(2, Math.max(0.5, Number(draft.voiceRate) || 1))
        u.pitch = Math.min(2, Math.max(0, Number(draft.voicePitch) || 1))
        u.volume = Math.min(1, Math.max(0, draft.voiceVolume == null || draft.voiceVolume === '' ? 0.9 : Number(draft.voiceVolume)))
        if (draft.voiceLang === 'zh') { u.text = '需要访问许可，验证通过。'; u.lang = 'zh-CN' }
        s.speak(u)
        return true
      } catch (e) { return false }
    }

    function VoicePicker(props) {
      var [list, setList] = react.useState(readVoices)
      react.useEffect(function () {
        var s = window.speechSynthesis
        if (!s) return
        var on = function () { setList(readVoices()) }
        try { s.addEventListener('voiceschanged', on) } catch (e) {}
        var t = setTimeout(on, 400)
        return function () {
          try { s.removeEventListener('voiceschanged', on) } catch (e) {}
          clearTimeout(t)
        }
      }, [])
      var auto = window.__DSH_STARTUP_API__ && window.__DSH_STARTUP_API__.voice
      var opts = [['', '自动（优先神经网络女声）' + (auto ? ' → ' + auto : '')]].concat(
        list.map(function (v) {
          var name = String(v.name || '').toLowerCase()
          var mark = hits(name, NATURAL_HINTS) ? '★ ' : (hits(name, FEMALE_HINTS) ? '♀ ' : '')
          return [v.name, mark + v.name + ' · ' + (v.lang || '')]
        })
      )
      return h('div', { className: '__ss_field' },
        h('label', { className: '__ss_label' }, '音色'),
        h('div', { className: '__ss_row' },
          h(Select, { value: props.value || '', options: opts, onChange: props.onChange }),
          h('button', {
            className: '__ss_btn',
            type: 'button',
            onClick: props.onPreview
          }, '试听')
        ),
        h('div', { className: '__ss_hint' },
          list.length
            ? '★ = 神经网络音色（念长句自然，推荐）；♀ = 女声但多为老式拼接合成，念长句会发塑料。'
              + '共 ' + list.length + ' 个，已按"神经网络 → 女声 → 排除男声"排好序。'
            : '这台机器暂时读不到系统音色（浏览器可能要等 voiceschanged，或系统没装英语语音包）。'
        )
      )
    }

    /* ── 面板 ────────────────────────────────────────────────────────────── */
    /* 本地兜底默认值：Host 半侧若是旧版本（配置里还没有语音字段），
       面板也要能正常显示这些控件，而不是一片 undefined。 */
    var FALLBACK = {
      voice: true, voiceLang: 'en', voiceName: '', voiceRate: 0.88, voicePitch: 0.85,
      accent: '#39c5bb', glitchA: '#ff4fa3', glitchB: '#00a6c4', paletteRevision: 2,
      voiceVolume: 0.9, voiceCue: true, voiceLead: 240, voiceSource: 'asset',
      displayLang: 'zh', voicePlayback: 'single', voiceLanguage: 'ja',
      voicePool: ['ja', 'en', 'zh'], voiceSequence: ['ja', 'zh', 'en', 'ja', 'zh', 'en'],
      voiceRandomSlots: ['ja', 'zh', 'en', '?', '?', '?'],
      sound: true, soundVolume: 0.5,
      glass: false
    }
    function num(v, d) {
      var n = Number(v)
      return isFinite(n) ? n : d
    }

    /* 版本号的来源，按可靠性排序：
       1) 面板自己从 /dsh-startup/config 拿到的（Host 读的是它自己的 package.json）
       2) Host 往 index 里注入的 window.__DSH_STARTUP_VERSION__
          —— 桌面端走浏览器半侧自举时没有 1，就靠这一条
       3) 下面这个常量：两份都没拿到时的兜底，别让面板显示 undefined
       版本号本身只在 lib/index.js 里读一次，这里不重复维护。 */
    var FALLBACK_VERSION = '1.4.0-miku.5'
    function readInjectedVersion() {
      try {
        var v = window.__DSH_STARTUP_VERSION__
        return v ? String(v) : ''
      } catch (e) { return '' }
    }

    /* Miku RVC 试听：直接播放 Host 内置的对应语种第 01 句；同一时间只留一个。 */
    var mikuAudition = null
    function previewMikuSample(lang, draft) {
      try {
        if (mikuAudition) { try { mikuAudition.pause() } catch (e) {} mikuAudition = null }
        var a = new window.Audio('/dsh-startup/asset/miku-' + lang + '-01.mp3')
        a.volume = Math.max(0, Math.min(1, num(draft && draft.voiceVolume, 0.9)))
        mikuAudition = a
        var played = a.play()
        if (played && typeof played.catch === 'function') played.catch(function () {})
      } catch (e) {}
    }
    var MIKU_LANGS_UI = [['ja', '日语'], ['en', 'English'], ['zh', '中文']]
    var MIKU_LINES_UI = ['01 · 授予许可', '02 · 身份确认', '03 · 接入请求', '04 · 读取权限', '05 · 核验通过', '06 · 欢迎 / 终幕']
    var MIKU_PLAN_STORE_UI = 'dsh-startup-screen:miku-voice-plan'
    /* 读取开场实际采用的语言序列（随机抽签结果已由 splash.js 写盘），只展示校验过的枚举。 */
    function readLastMikuPlan() {
      try {
        var saved = JSON.parse(window.localStorage.getItem(MIKU_PLAN_STORE_UI) || 'null')
        if (!saved || !Array.isArray(saved.lines) || saved.lines.length !== 6) return null
        var langs = []
        for (var i = 0; i < saved.lines.length; i++) {
          var lang = saved.lines[i] && saved.lines[i].lang
          if (['ja', 'en', 'zh'].indexOf(lang) === -1) return null
          langs.push(lang)
        }
        var when = ''
        try {
          var dt = new Date(saved.at)
          if (!isNaN(dt.getTime())) when = dt.toLocaleTimeString('zh-CN', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })
        } catch (e) {}
        return { langs: langs, mode: saved.mode, when: when }
      } catch (e) { return null }
    }

    function Panel() {
      var [draft, setDraft] = react.useState(null)
      var [defaults, setDefaults] = react.useState(null)
      var [file, setFile] = react.useState('')
      var [version, setVersion] = react.useState(readInjectedVersion)
      var [error, setError] = react.useState(null)
      var [notice, setNotice] = react.useState(null)
      var [busy, setBusy] = react.useState(false)
      /* 有未保存的改动时，底部固定操作条上会亮一个点 */
      var [dirty, setDirty] = react.useState(false)

      function load() {
        setError(null)
        return fetch(API, { headers: { Accept: 'application/json' } })
          .then((r) => r.json())
          .then((j) => {
            if (!j || j.ok !== true) throw new Error((j && j.error) || 'load failed')
            setDraft(Object.assign({}, FALLBACK, j.config))
            setDefaults(Object.assign({}, FALLBACK, j.defaults))
            setDirty(false)
            setFile(j.file || '')
            if (j.version) setVersion(String(j.version))
          })
          .catch((e) => setError('读取配置失败：' + String(e && e.message ? e.message : e)))
      }

      react.useEffect(() => { load() }, [])

      function set(key, value) {
        setNotice(null)
        setDirty(true)
        setDraft((d) => Object.assign({}, d, { [key]: value }))
      }

      /* 多选抽取池：至少保留一个语种；清空最后一个等价于恢复「日 / 英 / 中」全选。 */
      function toggleVoicePool(code, on) {
        var cur = Array.isArray(draft.voicePool) ? draft.voicePool.slice() : ['ja', 'en', 'zh']
        if (on) { if (cur.indexOf(code) === -1) cur.push(code) }
        else { cur = cur.filter(function (x) { return x !== code }) }
        if (!cur.length) cur = ['ja', 'en', 'zh']
        set('voicePool', cur)
      }
      /* 六个槽位分别更新；数组长度固定 6，不允许从界面注入任意值。 */
      function setVoiceSlot(key, index, value) {
        var fb = key === 'voiceRandomSlots'
          ? ['ja', 'zh', 'en', '?', '?', '?'] : ['ja', 'zh', 'en', 'ja', 'zh', 'en']
        var cur = (Array.isArray(draft[key]) && draft[key].length === 6 ? draft[key] : fb).slice()
        cur[index] = value
        set(key, cur)
      }

      function save() {
        if (!draft) return
        setBusy(true); setNotice(null); setError(null)
        fetch(API, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ patch: draft })
        })
          .then((r) => r.json())
          .then((j) => {
            if (!j || j.ok !== true) throw new Error((j && j.error) || 'save failed')
            setDraft(j.config)
            setDirty(false)
            setNotice('已保存。下次打开 DSH 生效；点「立即预览」可以先看效果。')
          })
          .catch((e) => setError('保存失败：' + String(e && e.message ? e.message : e)))
          .then(() => setBusy(false))
      }

      function reset() {
        setBusy(true); setNotice(null); setError(null)
        fetch(API, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'reset' })
        })
          .then((r) => r.json())
          .then((j) => {
            if (!j || j.ok !== true) throw new Error((j && j.error) || 'reset failed')
            setDraft(j.config)
            setDirty(false)
            setNotice('已恢复默认。')
          })
          .catch((e) => setError('恢复默认失败：' + String(e && e.message ? e.message : e)))
          .then(() => setBusy(false))
      }

      /** 用宿主里已经注入好的配置做一次即时预览；没有就退回刷新页面。 */
      function preview() {
        var api = window.__DSH_STARTUP_API__
        if (api && typeof api.replay === 'function') {
          var threw = false
          try { api.replay() } catch (e) { threw = true }
          /* 双保险：重挂失败时（旧实现会静默什么都不做）1.2 秒后直接刷新页面，
             保证「立即预览」这个按钮永远有反应。 */
          setTimeout(function () {
            if (threw) { window.location.reload(); return }
            var root = document.getElementById('dsh-startup-root')
            var running = window.__DSH_STARTUP_RUNNING__ === true
            if (!root && !running) window.location.reload()
          }, 1200)
          return
        }
        window.location.reload()
      }

      /* 版本号常驻顶部，不进骨架屏 —— 它不依赖配置接口，
         接口挂了也该看得见当前装的是哪一版。 */
      var versionLine = h('div', { className: '__ss_version' }, '版本 v' + (version || FALLBACK_VERSION))

      if (!draft) {
        return h('div', { className: '__ss_root' },
          versionLine,
          h('div', { className: '__ss_status' }, error ? error : '读取配置中…'),
          error ? h('div', { className: '__ss_actions' },
            h('button', { className: '__ss_btn', onClick: load }, '重试')
          ) : null
        )
      }

      var modeOptions = [
        ['session', '每个浏览器会话一次'],
        ['daily', '每天一次'],
        ['always', '每次打开都播放']
      ]

      /* 分类目录：点一下平滑滚到对应分组。分组节点用 __ss_group_<key> 做锚点。 */
      var GROUPS = [
        ['play', '播放'],
        ['identity', '身份资料'],
        ['interact', '交互'],
        ['voice', '语音与音效'],
        ['visual', '视觉'],
        ['text', '文案']
      ]
      function jumpTo(key) {
        if (typeof document === 'undefined' || !document.getElementById) return
        var node = document.getElementById('__ss_group_' + key)
        if (!node) return
        if (typeof node.scrollIntoView === 'function') {
          node.scrollIntoView({ block: 'start', behavior: 'smooth' })
        }
      }
      var toc = h('div', { className: '__ss_toc', key: 'toc' },
        GROUPS.map(function (g) {
          return h('button', {
            key: g[0],
            type: 'button',
            className: '__ss_tocItem',
            onClick: function () { jumpTo(g[0]) }
          }, g[1])
        })
      )

      return h('div', { className: '__ss_root' },
        versionLine,
        toc,

        /* 开关 */
        h('div', { className: '__ss_group', id: '__ss_group_play' },
          h('div', { className: '__ss_groupTitle' }, '播放'),
          h(Check, {
            label: '启用启动动画',
            hint: '关闭后直接进主界面，不再显示启动界面。',
            checked: draft.enabled,
            onChange: (v) => set('enabled', v)
          }),
          h(Field, { label: '播放时机' },
            h(Select, { value: draft.mode, options: modeOptions, onChange: (v) => set('mode', v) })
          ),
          h(Field, { label: '速度倍率', hint: '0.35 慢放 · 1 原速 · 3 快放；参考片时长约 27 秒，默认整套约 16 秒。' },
            h('div', { className: '__ss_row' },
              h('input', {
                type: 'range', min: 0.35, max: 3, step: 0.05,
                value: draft.speed,
                style: { flex: '1 1 240px' },
                onChange: (e) => set('speed', Number(e.target.value))
              }),
              h('span', { className: '__ss_status' }, Number(draft.speed).toFixed(2) + '×')
            )
          )
        ),

        /* 身份 */
        h('div', { className: '__ss_group', id: '__ss_group_identity' },
          h('div', { className: '__ss_groupTitle' }, '身份资料'),
          h(Field, {
            label: '身份名称',
            hint: '终幕「欢迎 xxx 访问 / WELCOME, XXX」里的 xxx，也出现在第二步的身份卡上。'
          }, h(TextInput, { value: draft.identity, placeholder: '例如：JOYCE MOORE', onChange: (v) => set('identity', v) })),
          h('div', { className: '__ss_two' },
            h(Field, { label: '身份编号', hint: '显示在第二步身份卡上，建议用数字（如 0087）。' },
              h(TextInput, { value: draft.identityId, mono: true, onChange: (v) => set('identityId', v) })),
            h(Field, { label: '权限等级' },
              h(TextInput, { value: draft.accessLevel, mono: true, onChange: (v) => set('accessLevel', v) }))
          )
        ),

        /* 交互 */
        h('div', { className: '__ss_group', id: '__ss_group_interact' },
          h('div', { className: '__ss_groupTitle' }, '交互'),
          h(Check, {
            label: '需要人工确认',
            hint: '第 1、2 步停下来等按钮 / Enter / 空格；关闭则整段自动播放。',
            checked: draft.requireInteraction,
            onChange: (v) => set('requireInteraction', v)
          }),
          h(Check, {
            label: '允许跳过',
            hint: '右上角显示 SKIP，按 Esc 也能直接进主界面。',
            checked: draft.allowSkip,
            onChange: (v) => set('allowSkip', v)
          })
        ),

        /* 语音与音效 */
        h('div', { className: '__ss_group', id: '__ss_group_voice' },
          h('div', { className: '__ss_groupTitle' }, '语音与音效'),
          h(Check, {
            label: '虚拟歌姬播报（Miku RVC 机械声库 · 日 / 英 / 中）',
            hint: '内置三套共 18 条 RVC 推理母带：先将原句送入基础朗读声线，再由 Hatsune Miku V2 - VOCALOID (RVC) 250 Epoch 模型转换，Tune = 10，保留电子歌姬的机械音色。'
              + '这是公开 MikuTTS Space 社区模型生成的非官方 Miku 风格近似声库，不是官方 CV、不是原版电影旁白，也没有克隆真人。'
              + '动画会等当前这句放完再走下一步；浏览器要求先有一次点击才准出声。',
            checked: draft.voice,
            onChange: (v) => set('voice', v)
          }),
          h(Field, {
            label: '语音来源',
            hint: 'Miku RVC 机械声库 = 三语各六句已随插件内置，可自定义语种 / 顺序 / 随机池，开箱即用；'
              + '系统 TTS = 浏览器 / 操作系统自己的声线，只是应急播报，不会自动变成 Miku。'
              + '仅内置文件缺失或拉取失败时才回落到系统 TTS。'
          },
            h(Select, {
              value: draft.voiceSource || 'asset',
              options: [['asset', 'Miku RVC 机械声库（内置 · 推荐）'], ['tts', '系统 TTS（备用 · 非 Miku）']],
              onChange: (v) => set('voiceSource', v)
            })
          ),
          h(Field, { label: '备用 TTS 的播报语言', hint: '仅「系统 TTS」使用；内置 Miku RVC 声库的语言由下面的「配音编排」独立控制。' },
            h(Select, {
              value: draft.voiceLang,
              options: [['en', '英语（系统默认女声）'], ['zh', '中文（系统声线）'], ['both', '中英各念一遍']],
              onChange: (v) => set('voiceLang', v)
            })
          ),
          draft.voice && draft.voiceSource === 'tts' ? h(VoicePicker, {
            value: draft.voiceName,
            onChange: (v) => set('voiceName', v),
            onPreview: () => speakSample(null, draft)
          }) : null,
          draft.voice && draft.voiceSource === 'tts' ? h('div', { className: '__ss_two' },
            h(Field, { label: 'TTS 语速' },
              h(Range, { value: num(draft.voiceRate, 1), min: 0.5, max: 2, display: num(draft.voiceRate, 1).toFixed(2) + '×', onChange: (v) => set('voiceRate', v) })
            ),
            h(Field, { label: 'TTS 音调' },
              h(Range, { value: num(draft.voicePitch, 1), min: 0, max: 2, display: num(draft.voicePitch, 1).toFixed(2), onChange: (v) => set('voicePitch', v) })
            )
          ) : null,
          draft.voice && draft.voiceSource === 'tts' ? h(Field, { label: '开口前留白', hint: '仅系统 TTS：提示音后停顿多久再开口。内置声库有自己的母带节奏。' },
            h(Range, {
              value: num(draft.voiceLead, 240), min: 0, max: 1200, step: 20,
              display: Math.round(num(draft.voiceLead, 240)) + ' ms',
              onChange: (v) => set('voiceLead', v)
            })
          ) : null,
          draft.voice && draft.voiceSource !== 'tts' ? h('div', { className: '__ss_field', id: '__ss_miku_cast' },
            (function () {
              var last = readLastMikuPlan()
              if (!last) return null
              var names = { ja: '日', en: '英', zh: '中' }
              return h('div', { className: '__ss_note', id: '__ss_miku_last_plan' },
                h('b', null, '上次实际配音序列' + (last.mode === 'random' ? ' · 随机抽取结果' : last.mode === 'sequence' ? ' · 自定义六句' : ' · 单一语言')),
                h('span', { style: { fontFamily: 'ui-monospace,Consolas,monospace', letterSpacing: '.04em' } }, last.langs.map(function (lang, idx) { return ('0' + (idx + 1)) + '·' + names[lang] }).join('  →  ') + (last.when ? '    @ ' + last.when : '')),
                h('span', null, '这是开场真实播放的六条母带语种；每次启动或重播随机槽位都会重新抽取并覆盖这条记录。')
              )
            })(),
            h('span', { className: '__ss_voiceBadge' }, h('i'), 'VOCAL LINK // 01 · MIKU RVC'),
            h(Field, {
              label: '配音编排',
              hint: '只改配音，不改界面。单一语言 = 六句同语种；自定义六句 = 为每句固定语种；随机池 = 固定槽位照播，标「现场随机」的槽位在每次启动 / 重播时独立抽取（可重复），实际结果写入 localStorage。'
            },
              h(Select, {
                value: draft.voicePlayback || 'single',
                options: [
                  ['single', '单一语言 · 六句同语种'],
                  ['sequence', '自定义六句 · 每句固定语种'],
                  ['random', '随机池 + 固定槽位']
                ],
                onChange: (v) => set('voicePlayback', v)
              })
            ),
            (!draft.voicePlayback || draft.voicePlayback === 'single') ? h(Field, {
              label: '配音语言',
              hint: '六句统一语种。三条母带都由同一个 Miku RVC 机械音色模型转换：日语 Nanami / 英语 Aria / 中文 Xiaoxiao 只作为旋律与读音的源声线。'
            },
              h(Select, {
                value: draft.voiceLanguage || 'ja',
                options: [['ja', '日本語 · 日语 Miku RVC'], ['en', 'English · 英语 Miku RVC'], ['zh', '中文 · 中文 Miku RVC']],
                onChange: (v) => set('voiceLanguage', v)
              })
            ) : null,
            draft.voicePlayback === 'sequence' ? h('div', { className: '__ss_field' },
              h('label', { className: '__ss_label' }, '六句配音 · 逐句选择语种'),
              h('div', { className: '__ss_slots' }, MIKU_LINES_UI.map(function (label, idx) {
                var seq = Array.isArray(draft.voiceSequence) && draft.voiceSequence.length === 6
                  ? draft.voiceSequence : ['ja', 'zh', 'en', 'ja', 'zh', 'en']
                return h('div', { className: '__ss_slot', key: 'seq' + idx },
                  h('div', { className: '__ss_slotLabel' }, label),
                  h(Select, {
                    value: seq[idx],
                    options: [['ja', '日语 Miku'], ['en', 'English Miku'], ['zh', '中文 Miku']],
                    onChange: (v) => setVoiceSlot('voiceSequence', idx, v)
                  })
                )
              })),
              h('div', { className: '__ss_hint' }, '例：01 日语开场 → 04 英语读取 → 06 中文欢迎。每句都对应一条独立 RVC 母带。')
            ) : null,
            draft.voicePlayback === 'random' ? h('div', { className: '__ss_field' },
              h(Field, {
                label: '随机抽取池 · 可多选',
                hint: '只有设为「现场随机」的槽位会抽签，每次独立，可能连续抽到同一语种；固定为日 / 英 / 中的槽位不受影响。至少保留一个池内语种。'
              },
                h('div', { className: '__ss_row' }, MIKU_LANGS_UI.map(function (item) {
                  var pool = Array.isArray(draft.voicePool) ? draft.voicePool : ['ja', 'en', 'zh']
                  return h('label', { className: '__ss_pool', key: item[0] },
                    h('input', {
                      type: 'checkbox',
                      checked: pool.indexOf(item[0]) !== -1,
                      onChange: (e) => toggleVoicePool(item[0], e.target.checked)
                    }),
                    h('span', null, item[1] + ' Miku')
                  )
                }))
              ),
              h('div', { className: '__ss_slots' }, MIKU_LINES_UI.map(function (label, idx) {
                var slots = Array.isArray(draft.voiceRandomSlots) && draft.voiceRandomSlots.length === 6
                  ? draft.voiceRandomSlots : ['ja', 'zh', 'en', '?', '?', '?']
                return h('div', { className: '__ss_slot', key: 'rnd' + idx },
                  h('div', { className: '__ss_slotLabel' }, label),
                  h(Select, {
                    value: slots[idx],
                    options: [['ja', '固定 · 日语'], ['en', '固定 · English'], ['zh', '固定 · 中文'], ['?', '现场随机 · 抽取池']],
                    onChange: (v) => setVoiceSlot('voiceRandomSlots', idx, v)
                  })
                )
              })),
              h('div', { className: '__ss_hint' }, '默认：01 / 02 / 03 固定三种语言，04 / 05 / 06 从抽取池独立随机。开场界面与首句仍按你的设置固定。')
            ) : null,
            h(Field, {
              label: '试听 RVC 母带',
              hint: '分别试听日语 / English / 中文的第 01 句（访问许可）；只用于确认声线，真正开场会按上方六槽位编排播放。'
            },
              h('div', { className: '__ss_row' }, MIKU_LANGS_UI.map(function (item) {
                return h('button', {
                  key: 'audition-' + item[0],
                  className: '__ss_btn',
                  type: 'button',
                  onClick: () => previewMikuSample(item[0], draft)
                }, '♪ 试听 ' + item[1] + ' Miku')
              }))
            )
          ) : null,
          draft.voice ? h(Field, { label: '音量' },
            h(Range, { value: num(draft.voiceVolume, 0.9), min: 0, max: 1, display: Math.round(num(draft.voiceVolume, 0.9) * 100) + '%', onChange: (v) => set('voiceVolume', v) })
          ) : null,
          draft.voice ? h(Check, {
            label: '播报前提示音',
            hint: '念台词之前先响两声轻提示，让声库播报更有系统接入的仪式感；试听按钮不叠加提示音。',
            checked: draft.voiceCue,
            onChange: (v) => set('voiceCue', v)
          }) : null,
          h(Check, {
            label: '界面音效',
            hint: '咔哒 / 双音确认 / 过场噪声扫频 / 结尾和声钟。'
              + '默认用插件内置的「哒」素材，也可以改成全部现场合成。',
            checked: draft.sound,
            onChange: (v) => set('sound', v)
          }),
          draft.sound ? h(Field, {
            label: '音效来源',
            hint: '素材 = lib/assets 随包提供的「哒 / 哒哒」（推荐）；现场合成 = 不读任何音频文件，用 WebAudio 生成。'
          },
            h(Select, {
              value: draft.sfx || 'audio',
              options: [['audio', '内置素材（推荐）'], ['synth', '现场合成']],
              onChange: (v) => set('sfx', v)
            })
          ) : null,
          draft.sound ? h(Field, { label: '音效音量' },
            h(Range, { value: num(draft.soundVolume, 0.5), min: 0, max: 1, display: Math.round(num(draft.soundVolume, 0.5) * 100) + '%', onChange: (v) => set('soundVolume', v) })
          ) : null
        ),

        /* 视觉 */
        h('div', { className: '__ss_group', id: '__ss_group_visual' },
          h('div', { className: '__ss_groupTitle' }, '视觉'),
          h(Field, { label: '主题' },
            h(Select, {
              value: draft.theme,
              options: [['light', '浅色 · 暖白档案底板（初音青舞台灯）'], ['dark', '深色 · 暗夜声库底板（霓虹声纹）']],
              onChange: (v) => set('theme', v)
            })
          ),
          h(Field, {
            label: '动画显示语言',
            hint: '控制六幕标题、副标题、逐字日志、身份栏、按钮、按键提示、欢迎语与黑幕外框的文案。与配音语言完全独立：可以日语字幕配中文声线，或 English UI 配日语声线。品牌 / MIKU 01 等视觉字样不翻译。'
          },
            h(Select, {
              value: draft.displayLang || 'zh',
              options: [['zh', '简体中文 · 原版排版'], ['en', 'English · Terminal English'], ['ja', '日本語 · 電子歌姫']],
              onChange: (v) => set('displayLang', v)
            })
          ),
          h('div', { className: '__ss_note', id: '__ss_opaque_note' },
            h('b', null, '始终不透明 · 已关闭液态玻璃'),
            h('span', null, 'Miku Edition 移除了半透明底板、背景磨砂和本体模糊：启动时只显示原版暖白 / 暗夜底板，不再露出 DSH 后台窗口，也不会因为等待背景模糊而拖慢动画。旧配置中的玻璃参数会被自动忽略。')
          ),
          h('div', { className: '__ss_two' },
            h(Field, { label: '强调色 · 初音青' },
              h('div', { className: '__ss_row' },
                h(ColorInput, { value: draft.accent, onChange: (v) => set('accent', v) }),
                h('span', { className: '__ss_status' }, draft.accent)
              )
            ),
            h(Field, { label: '故障色 · 天青' },
              h('div', { className: '__ss_row' },
                h(ColorInput, { value: draft.glitchB, onChange: (v) => set('glitchB', v) }),
                h('span', { className: '__ss_status' }, draft.glitchB)
              )
            )
          ),
          h(Field, { label: '故障色 · 电子玫红' },
            h('div', { className: '__ss_row' },
              h(ColorInput, { value: draft.glitchA || '#ff4fa3', onChange: (v) => set('glitchA', v) }),
              h('span', { className: '__ss_status' }, draft.glitchA || '#ff4fa3')
            )
          )
        ),

        /* 文案 */
        h('div', { className: '__ss_group', id: '__ss_group_text' },
          h('div', { className: '__ss_groupTitle' }, '文案'),
          h('div', { className: '__ss_two' },
            h(Field, { label: '左上 · 主标题' }, h(TextInput, { value: draft.brand1, onChange: (v) => set('brand1', v) })),
            h(Field, { label: '左上 · 产品行' },
              h('div', { className: '__ss_row' },
                h(TextInput, { value: draft.brand3a, onChange: (v) => set('brand3a', v) }),
                h('span', { className: '__ss_status' }, '+'),
                h(TextInput, { value: draft.brand3b, onChange: (v) => set('brand3b', v) })
              )
            )
          ),
          h(Field, { label: '左上 · 副标题' }, h(TextInput, { value: draft.brand2, maxLength: 40, onChange: (v) => set('brand2', v) })),
          h('div', { className: '__ss_two' },
            h(Field, { label: '黑幕 · 中文' }, h(TextInput, { value: draft.orgZh, onChange: (v) => set('orgZh', v) })),
            h(Field, { label: '黑幕 · 英文' }, h(TextInput, { value: draft.orgEn, mono: true, onChange: (v) => set('orgEn', v) }))
          ),
          h('div', { className: '__ss_two' },
            h(Field, { label: '黑幕 · 小字' }, h(TextInput, { value: draft.orgSub, mono: true, onChange: (v) => set('orgSub', v) })),
            h(Field, { label: '终幕 · 黑框' }, h(TextInput, { value: draft.welcomeBox, onChange: (v) => set('welcomeBox', v) }))
          ),
          h(Field, { label: '右下 · 页脚' }, h(TextInput, { value: draft.footer, mono: true, onChange: (v) => set('footer', v) }))
        ),

        /* 预览说明 + 配置文件路径都已并到底部固定操作条，这里不再重复 */

        h('div', { className: '__ss_actionsSticky' },
          h('div', { className: '__ss_actions' },
            h('button', {
              className: '__ss_btn __ss_btnPrimary',
              disabled: busy,
              onClick: save
            }, busy ? '处理中…' : '保存'),
            h('button', { className: '__ss_btn', onClick: preview }, '立即预览'),
            h('button', { className: '__ss_btn', disabled: busy, onClick: reset }, '恢复默认'),
            h('button', { className: '__ss_btn', disabled: busy, onClick: load }, '放弃修改'),
            dirty ? h('span', { className: '__ss_dirty' }, '● 未保存') : null,
            notice ? h('span', { className: '__ss_ok' }, notice) : null,
            error ? h('span', { className: '__ss_err' }, error) : null
          ),
          h('div', { className: '__ss_barHint' },
            '预览会按当前「已保存」的配置重播一次；想先看新配置，先点保存再预览。',
            file ? h('span', { className: '__ss_barFile' }, '配置文件：' + file) : null
          )
        )
      )
    }

    /* ── 桌面端自举 ──────────────────────────────────────────────────────── */
    /* Host 半侧靠 ctx.webServer.tapIndex 往 index.html 里注入启动界面。
       web profile 一定走这条路；但 Electron 也可能改用 file:// + IPC 直接下发
       前端（dsh-host-webserver 的注释就写着 "Electron uses file:// plus IPC
       instead"），那时 index 注入整条不生效。所以浏览器半侧自己兜一层：
       没被 Host 接管时，由本侧建根节点 + 拉 splash.css/splash.js 自举。

       判定全在 window 上，不去猜宿主类型：
         __DSH_STARTUP_BOOT__  Host 已经注入过（index）/ 本侧已经自举过（client）
         __DSH_STARTUP_SKIP__  Host 侧的兜底脚本已判定"这次不播"
         __DSH_STARTUP__       配置已就位（Host 注入的）
       Host 判定失效时不该被静默吃掉，所以这里在拦到 SKIP 之前，还要看一眼
       Host 侧根本没跑过（BOOT 标记为空）这种情况：把兜底脚本的同款判定补做一遍。 */
    var BOOT_ROUTE = '/dsh-startup'

    function readFlag(store, key) {
      try {
        var s = window[store]
        return s ? s.getItem(key) : null
      } catch (e) { return null }
    }

    function writeFlag(store, key, value) {
      try {
        var s = window[store]
        if (s) s.setItem(key, value)
      } catch (e) { /* 隐私模式下可能抛，忽略 */ }
    }

    function markBooted() {
      try { window.__DSH_STARTUP_BOOT__ = 'client' } catch (e) { /* noop */ }
    }

    /** 挂一个 <script src>；失败时调 fail(err)。 */
    function loadScript(src, fail) {
      var s = document.createElement('script')
      s.src = src
      s.async = false
      if (typeof fail === 'function') {
        s.addEventListener('load', function () { fail(null) })
        s.addEventListener('error', function () { fail(new Error('script load failed: ' + src)) })
      }
      ;(document.head || document.documentElement).appendChild(s)
    }

    /** 挂一份 <link rel=stylesheet>；失败时调 fail(err)。 */
    function loadCss(href, fail) {
      var link = document.createElement('link')
      link.rel = 'stylesheet'
      link.href = href
      if (typeof fail === 'function') {
        link.addEventListener('load', function () { fail(null) })
        link.addEventListener('error', function () { fail(new Error('css load failed: ' + href)) })
      }
      ;(document.head || document.documentElement).appendChild(link)
    }

    /** 移除根节点、解开滚动锁定 —— 自举任何一步失败都要把页面还回去。 */
    function release(ok) {
      if (ok) return
      try {
        var r = document.getElementById('dsh-startup-root')
        if (r && r.parentNode) r.parentNode.removeChild(r)
        if (document.documentElement.classList) document.documentElement.classList.remove('dsu-lock')
        if (document.body && document.body.style) document.body.style.overflow = ''
        window.__DSH_STARTUP_FAILED__ = true
      } catch (e) { /* 兜底不再抛 */ }
    }

    function injectRoot(cfg, onReady) {
      var root = document.getElementById('dsh-startup-root')
      if (!root) {
        root = document.createElement('div')
        root.id = 'dsh-startup-root'
        document.body.appendChild(root)
      }
      root.className = 'dsu-root dsu-boot'
      if (document.documentElement.classList) document.documentElement.classList.add('dsu-lock')
      if (document.body && document.body.style) document.body.style.overflow = 'hidden'

      /* 样式与运行时都从 Host 路由取 —— 同一份文件，不额外维护内联副本 */
      var failed = false
      var cssReady = false
      var scriptReady = false
      var readyCalled = false
      function guard(err) {
        if (err) {
          if (!failed && typeof console !== 'undefined' && console.warn) {
            console.warn('[dsh-startup-screen] 启动界面自举失败，已放开页面：', err.message)
          }
          failed = true
          release(false)
          return
        }
        if (cssReady && scriptReady && !readyCalled) {
          readyCalled = true
          release(true)
          /* 只有真的挂上了才算播过：失败时不留标记，下次还能重试 */
          if (typeof onReady === 'function') {
            try { onReady() } catch (e) { /* 记标记失败不影响播放 */ }
          }
        }
      }

      loadCss(BOOT_ROUTE + '/splash.css', function (err) {
        if (err) { guard(err); return }
        cssReady = true
        guard(null)
      })

      /* 配置先落 window：splash.js 载入时直接读它 */
      window.__DSH_STARTUP__ = cfg || {}
      try {
        delete window.__DSH_STARTUP_LOADED__
      } catch (e) { window.__DSH_STARTUP_LOADED__ = undefined }
      loadScript(BOOT_ROUTE + '/splash.js?t=' + Date.now(), function (err) {
        if (err) { guard(err); return }
        scriptReady = true
        guard(null)
      })

      /* 自愈：样式与脚本都拿到了、这个标记还在，就说明动画没接管，放行 */
      setTimeout(function () {
        try {
          var r = document.getElementById('dsh-startup-root')
          if (r && r.className && r.className.indexOf('dsu-boot') !== -1) release(false)
        } catch (e) { /* 兜底不再抛 */ }
      }, 9000)
    }

    function selfBoot() {
      try {
        if (typeof window === 'undefined' || typeof document === 'undefined') return
        if (!document.body) return
        if (window.__DSH_STARTUP_BOOT__) return          /* 已被 Host 或本侧接管 */
        if (window.__DSH_STARTUP__) return               /* 配置已在页面上：Host 注入过 */
        if (document.getElementById('dsh-startup-root')) return
        /* 已经出过错的地方不要再扑一次 */
        if (window.__DSH_STARTUP_FAILED__ === true) return
        markBooted()
        fetch(API, { headers: { Accept: 'application/json' } })
          .then(function (r) { return r.json() })
          .then(function (j) { return j && j.ok === true ? j.config : null })
          .catch(function () { return null })
          .then(function (cfg) {
            cfg = cfg || { enabled: true, mode: 'session', speed: 1 }
            if (cfg.enabled === false) return
            var today = new Date().toISOString().slice(0, 10)
            if (cfg.mode === 'session' && readFlag('sessionStorage', 'dsh-startup-screen:shown') === '1') return
            if (cfg.mode === 'daily' && readFlag('localStorage', 'dsh-startup-screen:day') === today) return
            /* 回填判定标记：放到「样式与脚本都拿到之后」再写（与 Host 侧 finish() 语义一致）。
               自举失败时不留标记，这一整个会话还能再试。 */
            return injectRoot(cfg, function () {
              if (cfg.mode === 'session') writeFlag('sessionStorage', 'dsh-startup-screen:shown', '1')
              if (cfg.mode === 'daily') writeFlag('localStorage', 'dsh-startup-screen:day', today)
            })
          })
          .catch(function () { /* 自举失败就算了，页面本来就是好的 */ })
      } catch (e) { /* 自举是兜底，绝不许把宿主带崩 */ }
    }

    /* ── 插件 ────────────────────────────────────────────────────────────── */
    var inject = ['slots']

    function apply(ctx) {
      /* 桌面端兜底：Host 的 index 注入不生效时，由这里自举启动界面。
         正常 web 流程下 __DSH_STARTUP__/__DSH_STARTUP_BOOT__ 已就位，本调用直接返回。 */
      selfBoot()
      ctx.slots.inject('settings.section', function () {
        return ctx.slots.register(
          { name: 'settings.section', id: 'startup-screen', order: 26, label: '启动动画' },
          function () { return h(Panel, {}) }
        )
      })
    }

    exports.apply = apply
    exports.inject = inject
    return module.exports
  }
})
