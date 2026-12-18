/**
 * dsh-startup-screen-miku — 浏览器半侧（设置页「启动动画 · Miku Edition」）
 * ----------------------------------------------------------------------------
 * 以 dsh.client bundle 格式加载（手写 ModuleLoader bundle，无需构建）：
 * 在 DSH 设置里注册一个 `settings.section`，用来改启动动画的身份名称、
 * 权限等级、配色、速度、交互开关等等。
 *
 * 数据不走 settings 命名空间，而是走 Host 半侧自带的 HTTP API
 * （GET/POST /dsh-startup-miku/config）——与 dsh-meme 同款做法，少受
 * dsh-settings 版本变更影响。注册 id 必须等于 loader entry 名
 * （dsh-startup-screen-miku），否则 ModuleLoader 会报
 * "loaded without registering dsh-startup-screen-miku"。
 */
window.__ModuleLoader__.load({
  id: 'dsh-startup-screen-miku',
  factory: (require) => {
    var module = { exports: {} }
    var exports = module.exports
    Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' })

    var react = require('react')
    var h = react.createElement

    var API = '/dsh-startup-miku/config'

    /* ── CSS ─────────────────────────────────────────────────────────────── */
    var CSS = [
      '.__dssm_root{max-width:620px;display:flex;flex-direction:column;gap:14px;font-size:13px;color:var(--dsw-alias-label-primary)}',
      '.__dssm_version{font-family:ui-monospace,Consolas,monospace;font-size:12px;letter-spacing:.04em;color:var(--dsw-alias-label-tertiary)}',
      '.__dssm_group{border:1px solid var(--dsw-alias-border-l2);border-radius:10px;padding:12px 14px;display:flex;flex-direction:column;gap:11px}',
      '.__dssm_groupTitle{font-size:11px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:var(--dsw-alias-label-tertiary)}',
      '.__dssm_toc{position:sticky;top:0;z-index:2;display:flex;flex-wrap:wrap;gap:6px;padding:6px 0 8px;margin:0 0 2px;background:var(--dsw-alias-bg-layer-1,transparent)}',
      '.__dssm_tocItem{font:inherit;font-size:12px;line-height:1;padding:5px 10px;border-radius:999px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-3);color:var(--dsw-alias-label-secondary);cursor:pointer}',
      '.__dssm_tocItem:hover{color:var(--dsw-alias-label-primary);border-color:var(--dsw-alias-state-business-primary)}',
      '.__dssm_tocItem:active{transform:translateY(1px)}',
      '.__dssm_field{display:flex;flex-direction:column;gap:5px}',
      '.__dssm_label{font-size:12px;font-weight:600;color:var(--dsw-alias-label-primary)}',
      '.__dssm_hint{font-size:11px;line-height:1.55;color:var(--dsw-alias-label-tertiary)}',
      '.__dssm_note{display:flex;flex-direction:column;gap:4px;font-size:11px;line-height:1.6;color:var(--dsw-alias-label-secondary);border-left:2px solid #39c5bb;padding:8px 10px;border-radius:0 8px 8px 0;background:linear-gradient(90deg,rgba(57,197,187,.10),rgba(255,79,163,.04))}',
      '.__dssm_note b{font-size:12px;color:var(--dsw-alias-label-primary)}',
      '.__dssm_row{display:flex;align-items:center;gap:10px;flex-wrap:wrap}',
      '.__dssm_numWrap{display:inline-flex;align-items:center;gap:4px;flex:none}',
      '.__dssm_num{width:74px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-3);color:var(--dsw-alias-label-primary);border-radius:8px;padding:5px 8px;font:inherit;font-size:12px;text-align:right;box-sizing:border-box;outline:none}',
      '.__dssm_num:focus{border-color:var(--dsw-alias-state-business-primary)}',
      '.__dssm_numUnit{font-size:12px;color:var(--dsw-alias-label-tertiary)}',
      '.__dssm_input{border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-3);font:inherit;color:var(--dsw-alias-label-primary);border-radius:8px;padding:6px 10px;font-size:13px;box-sizing:border-box;width:100%;outline:none}',
      '.__dssm_input:focus{border-color:var(--dsw-alias-state-business-primary)}',
      '.__dssm_inputMono{font-family:ui-monospace,Consolas,monospace;font-size:12px;letter-spacing:.06em}',
      '.__dssm_select{border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-3);color:var(--dsw-alias-label-primary);border-radius:8px;padding:6px 8px;font:inherit;font-size:13px;min-width:180px}',
      '.__dssm_check{display:flex;align-items:flex-start;gap:8px;cursor:pointer}',
      '.__dssm_check input{margin-top:2px;accent-color:var(--dsw-alias-state-business-primary)}',
      '.__dssm_checkText{display:flex;flex-direction:column;gap:2px}',
      '.__dssm_two{display:grid;grid-template-columns:1fr 1fr;gap:10px}',
      '.__dssm_actions{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:2px}',
      /* 底部固定操作条：滚到哪都够得着「保存」 */
      '.__dssm_actionsSticky{position:sticky;bottom:-2px;z-index:3;margin-top:0;padding:9px 0 7px;background:var(--dsw-alias-bg-layer-1,transparent);border-top:1px solid var(--dsw-alias-border-l2);box-shadow:0 -10px 18px -14px rgba(0,0,0,.45);display:flex;flex-direction:column;gap:6px}',
      '.__dssm_barHint{font-size:11px;line-height:1.5;color:var(--dsw-alias-label-tertiary);word-break:break-all}',
      '.__dssm_barFile{display:block;opacity:.85;font-family:ui-monospace,Consolas,monospace;font-size:10.5px}',
      '.__dssm_dirty{font-size:12px;color:var(--dsw-alias-state-business-primary,#c26a00);font-weight:600}',
      '.__dssm_btn{border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-3);color:var(--dsw-alias-label-primary);border-radius:8px;padding:6px 14px;font:inherit;font-size:13px;cursor:pointer}',
      '.__dssm_btn:hover:not(:disabled){border-color:var(--dsw-alias-state-business-primary)}',
      '.__dssm_btn:disabled{opacity:.5;cursor:default}',
      '.__dssm_btnPrimary{border-color:var(--dsw-alias-state-business-primary,#3964fe);background:var(--dsw-alias-state-business-primary,#3964fe);color:#fff}',
      '.__dssm_status{font-size:12px;color:var(--dsw-alias-label-tertiary)}',
      '.__dssm_ok{font-size:12px;color:var(--dsw-alias-state-business-primary)}',
      '.__dssm_err{font-size:12px;color:var(--dsw-alias-state-error-primary,#f85149)}',
      '.__dssm_swatch{width:38px;height:26px;padding:0;border:1px solid var(--dsw-alias-border-l2);border-radius:6px;background:transparent;cursor:pointer}',
      '.__dssm_preview{margin-top:2px;border:1px dashed var(--dsw-alias-border-l2);border-radius:10px;padding:10px 12px;display:flex;align-items:center;justify-content:space-between;gap:12px}',
      '.__dssm_previewText{font-size:12px;color:var(--dsw-alias-label-tertiary);line-height:1.5}',
      '.__dssm_slots{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px 12px}',
      '.__dssm_slot .__dssm_select{width:100%;min-width:0}',
      '.__dssm_slotLabel{font-size:11px;font-weight:600;color:var(--dsw-alias-label-secondary)}',
      '.__dssm_slot .__dssm_slotLabel{margin-bottom:4px}',
      '.__dssm_pool{display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border:1px solid var(--dsw-alias-border-l2);border-radius:999px;font-size:12px;cursor:pointer}',
      '.__dssm_pool input{accent-color:#39c5bb;margin:0}',
      '.__dssm_voiceBadge{display:inline-flex;align-items:center;gap:7px;padding:4px 9px;border:1px solid rgba(57,197,187,.45);border-radius:999px;font:11px ui-monospace,Consolas,monospace;color:#19a99e;background:rgba(57,197,187,.08)}',
      '.__dssm_voiceBadge i{display:inline-block;width:6px;height:6px;border-radius:50%;background:#39c5bb;box-shadow:0 0 8px #39c5bb}'
    ].join('')
    var tagId = 'dsh-startup-screen-miku/main.css'
    if (typeof document !== 'undefined' && document.querySelector('style[data-plugin-css="' + tagId + '"]') === null) {
      var tag = document.createElement('style')
      tag.dataset.plugin = 'dsh-startup-screen-miku'
      tag.dataset.pluginCss = tagId
      tag.textContent = CSS
      document.head.appendChild(tag)
    }

    /* ── 表单原子 ────────────────────────────────────────────────────────── */
    function Field(props) {
      return h('div', { className: '__dssm_field' },
        h('label', { className: '__dssm_label' }, props.label),
        props.children,
        props.hint ? h('div', { className: '__dssm_hint' }, props.hint) : null
      )
    }

    function TextInput(props) {
      return h('input', {
        className: '__dssm_input' + (props.mono ? ' __dssm_inputMono' : ''),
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
        className: '__dssm_select',
        value: props.value,
        onChange: (e) => props.onChange(e.target.value)
      }, props.options.map((o) => h('option', { key: o[0], value: o[0] }, o[1])))
    }

    function Check(props) {
      return h('label', { className: '__dssm_check' },
        h('input', {
          type: 'checkbox',
          checked: !!props.checked,
          onChange: (e) => props.onChange(e.target.checked)
        }),
        h('span', { className: '__dssm_checkText' },
          h('span', null, props.label),
          props.hint ? h('span', { className: '__dssm_hint' }, props.hint) : null
        )
      )
    }

    function ColorInput(props) {
      return h('input', {
        className: '__dssm_swatch',
        type: 'color',
        value: props.value,
        onChange: (e) => props.onChange(e.target.value)
      })
    }

    function Range(props) {
      var editable = props.editable === true
      var inputValue = props.inputValue != null ? props.inputValue : props.value
      function onNumber(e) {
        var raw = e.target.value
        if (raw === '' || !isFinite(Number(raw))) return
        var n = Number(raw)
        var lo = props.inputMin != null ? props.inputMin : props.min
        var hi = props.inputMax != null ? props.inputMax : props.max
        n = Math.min(hi, Math.max(lo, n))
        props.onChange(props.fromInput ? props.fromInput(n) : n)
      }
      return h('div', { className: '__dssm_row' },
        h('input', {
          type: 'range',
          min: props.min, max: props.max, step: props.step || 0.05,
          value: props.value,
          style: { flex: '1 1 200px' },
          onChange: (e) => props.onChange(Number(e.target.value))
        }),
        editable
          ? h('span', { className: '__dssm_numWrap' },
              h('input', {
                type: 'number',
                className: '__dssm_num',
                min: props.inputMin != null ? props.inputMin : props.min,
                max: props.inputMax != null ? props.inputMax : props.max,
                step: props.inputStep != null ? props.inputStep : (props.step || 1),
                value: String(inputValue),
                onChange: onNumber
              }),
              props.unit ? h('span', { className: '__dssm_numUnit' }, props.unit) : null
            )
          : h('span', { className: '__dssm_status' }, props.display)
      )
    }

    /* ── 面板 ────────────────────────────────────────────────────────────── */
    /* 本地兜底默认值：Host 半侧若是旧版本（配置里还没有语音字段），
       面板也要能正常显示这些控件，而不是一片 undefined。 */
    var FALLBACK = {
      enabled: true, mode: 'session', theme: 'light', speed: 1, requireInteraction: true, allowSkip: true,
      voice: true, voiceVolume: 0.9, sound: true, soundVolume: 0.6, sfx: 'audio',
      accent: '#39c5bb', glitchA: '#ff4fa3', glitchB: '#00a6c4', paletteRevision: 2,
      vinylOpacity: 1, vinylSize: 1, vinylLineOpacity: 1, vinylSpin: 1, vinylGroove: 1, vinylGloss: 1, vinylGlow: 1,
      vinylX: 0, vinylY: 0, vinylZ: 0,
      ambient: true, ambientIntensity: 1, glitchStrength: 1, scanlineStrength: 1, backdropStrength: 1, welcomeSign: true,
      displayLang: 'zh', voicePlayback: 'single', voiceLanguage: 'ja',
      voicePool: ['ja', 'en', 'zh'], voiceSequence: ['ja', 'zh', 'en', 'ja', 'zh', 'en'],
      voiceRandomSlots: ['ja', 'zh', 'en', '?', '?', '?'],
      glass: false
    }
    function num(v, d) {
      var n = Number(v)
      return isFinite(n) ? n : d
    }

    /* 版本号的来源，按可靠性排序：
       1) 面板自己从 /dsh-startup-miku/config 拿到的（Host 读的是它自己的 package.json）
       2) Host 往 index 里注入的 window.__DSH_STARTUP_MIKU_VERSION__
          —— 桌面端走浏览器半侧自举时没有 1，就靠这一条
       3) 下面这个常量：两份都没拿到时的兜底，别让面板显示 undefined
       版本号本身只在 lib/index.js 里读一次，这里不重复维护。 */
    var FALLBACK_VERSION = '1.0.0'
    function readInjectedVersion() {
      try {
        var v = window.__DSH_STARTUP_MIKU_VERSION__
        return v ? String(v) : ''
      } catch (e) { return '' }
    }

    /* Miku RVC 试听：直接播放 Host 内置的对应语种第 01 句；同一时间只留一个。 */
    var mikuAudition = null
    function previewMikuSample(lang, draft) {
      try {
        if (mikuAudition) { try { mikuAudition.pause() } catch (e) {} mikuAudition = null }
        var a = new window.Audio('/dsh-startup-miku/asset/miku-' + lang + '-01.mp3')
        a.volume = Math.max(0, Math.min(1, num(draft && draft.voiceVolume, 0.9)))
        mikuAudition = a
        var played = a.play()
        if (played && typeof played.catch === 'function') played.catch(function () {})
      } catch (e) {}
    }
    var MIKU_LANGS_UI = [['ja', '日语'], ['en', 'English'], ['zh', '中文']]
    var MIKU_LINES_UI = ['01 · 授予许可', '02 · 身份确认', '03 · 接入请求', '04 · 读取权限', '05 · 核验通过', '06 · 欢迎 / 终幕']
    var MIKU_PLAN_STORE_UI = 'dsh-startup-screen-miku:miku-voice-plan'
    /* 导入参数白名单：与 Host normalize 使用同一组区间 / 枚举 / 颜色字段。 */
    var RANGES_UI = {
      speed: [0.5, 3], voiceVolume: [0, 1], soundVolume: [0, 1],
      vinylOpacity: [0, 1], vinylSize: [0, 2], vinylLineOpacity: [0, 1],
      vinylSpin: [0, 3], vinylGroove: [0, 2], vinylGloss: [0, 2], vinylGlow: [0, 3],
      vinylX: [-100, 100], vinylY: [-100, 100], vinylZ: [-400, 400],
      ambientIntensity: [0, 2], glitchStrength: [0, 2], scanlineStrength: [0, 1], backdropStrength: [0, 1]
    }
    var ENUMS_UI = {
      mode: ['always', 'session', 'daily'], theme: ['light', 'dark'],
      displayLang: ['zh', 'en', 'ja'], voicePlayback: ['single', 'sequence', 'random'],
      voiceLanguage: ['ja', 'en', 'zh'], sfx: ['audio', 'synth']
    }
    var COLOR_KEYS_UI = ['accent', 'glitchA', 'glitchB']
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
        var api = window.__DSH_STARTUP_MIKU_API__
        if (api && typeof api.replay === 'function') {
          var threw = false
          /* 预览直接用当前草稿重播，包含尚未保存的改动；保存仍然只由「保存」按钮落盘。 */
          try { api.replay(Object.assign({}, defaults || {}, draft || {})) } catch (e) { threw = true }
          /* 双保险：重挂失败时（旧实现会静默什么都不做）1.2 秒后直接刷新页面，
             保证「立即预览」这个按钮永远有反应。 */
          setTimeout(function () {
            if (threw) { window.location.reload(); return }
            var root = document.getElementById('dsh-startup-miku-root')
            var running = window.__DSH_STARTUP_MIKU_RUNNING__ === true
            if (!root && !running) window.location.reload()
          }, 1200)
          return
        }
        window.location.reload()
      }

      /** 导出当前草稿为 JSON 文件（含全部设置字段，便于预览台 / 另一台机器导入）。 */
      function exportConfig() {
        if (!draft) return
        var payload = {
          plugin: 'dsh-startup-screen-miku', kind: 'settings-config', schema: 1,
          version: version || FALLBACK_VERSION, exportedAt: new Date().toISOString(),
          config: Object.assign({}, draft)
        }
        try {
          var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
          var url = URL.createObjectURL(blob)
          var a = document.createElement('a')
          a.href = url
          a.download = 'dsh-startup-screen-miku-config.json'
          a.style.display = 'none'
          document.body.appendChild(a)
          a.click()
          a.remove()
          setTimeout(function () { try { URL.revokeObjectURL(url) } catch (e) {} }, 1500)
          setError(null)
          setNotice('已导出当前草稿参数为 JSON；导入后仍需点「保存」写入磁盘。')
        } catch (e) {
          setError('导出失败：' + String(e && e.message ? e.message : e))
        }
      }

      /** 把导入文本校验后合并进当前草稿；不自动落盘，保存按钮仍是唯一写入入口。 */
      function applyImportText(text) {
        var data
        try { data = JSON.parse(String(text)) } catch (e) { setError('导入失败：JSON 解析失败'); return }
        if (!data || typeof data !== 'object' || Array.isArray(data)) { setError('导入失败：文件不是有效的参数对象'); return }
        if (data.plugin !== undefined && data.plugin !== 'dsh-startup-screen-miku') { setError('导入失败：不是本插件的参数文件'); return }
        if (data.schema !== undefined && Number(data.schema) > 1) { setError('导入失败：参数文件版本过新，请升级插件'); return }
        var source = data.config !== undefined ? data.config : data
        if (!source || typeof source !== 'object' || Array.isArray(source)) { setError('导入失败：config 字段不是有效的参数对象'); return }
        var base = Object.assign({}, FALLBACK, defaults || {}, draft || {})
        var next = Object.assign({}, draft || FALLBACK)
        var used = 0
        Object.keys(base).forEach(function (key) {
          if (!Object.prototype.hasOwnProperty.call(source, key)) return
          var value = source[key], baseline = base[key], nextValue
          if (typeof baseline === 'boolean') {
            if (typeof value !== 'boolean') return
            nextValue = value
          } else if (typeof baseline === 'number') {
            var n = Number(value)
            if (!Number.isFinite(n)) return
            var range = RANGES_UI[key]
            nextValue = range ? Math.min(range[1], Math.max(range[0], n)) : n
          } else if (Array.isArray(baseline)) {
            if (!Array.isArray(value)) return
            if (key === 'voicePool') {
              var seen = []
              for (var i = 0; i < value.length; i++) {
                if (['ja', 'en', 'zh'].indexOf(value[i]) !== -1 && seen.indexOf(value[i]) === -1) seen.push(value[i])
              }
              if (!seen.length) return
              nextValue = seen
            } else {
              if (value.length !== 6) return
              var allow = key === 'voiceRandomSlots' ? ['ja', 'en', 'zh', '?'] : ['ja', 'en', 'zh']
              if (!value.every(function (t) { return typeof t === 'string' && allow.indexOf(t) !== -1 })) return
              nextValue = value.slice()
            }
          } else if (typeof baseline === 'string') {
            if (typeof value !== 'string') return
            if (ENUMS_UI[key]) {
              if (ENUMS_UI[key].indexOf(value) === -1) return
              nextValue = value
            } else if (COLOR_KEYS_UI.indexOf(key) !== -1) {
              if (!/^#[0-9a-fA-F]{3,8}$/.test(value.trim())) return
              nextValue = value.trim()
            } else {
              nextValue = value.slice(0, 64)
            }
          } else return
          next[key] = nextValue; used++
        })
        if (!used) { setError('导入失败：文件中没有可识别的参数'); return }
        next.paletteRevision = 2
        next.glass = false
        setError(null)
        setDraft(next)
        setDirty(true)
        setNotice('已导入参数到草稿，请点「保存」写入磁盘，或先点「立即预览」查看效果。')
      }

      function importConfig() {
        try {
          var input = document.createElement('input')
          input.type = 'file'
          input.accept = '.json,application/json'
          input.style.display = 'none'
          input.addEventListener('change', function () {
            var f = input.files && input.files[0]
            if (!f) { try { input.remove() } catch (e0) {} return }
            var onText = function (text) {
              applyImportText(text)
              try { input.remove() } catch (e1) {}
            }
            var onErr = function () {
              setError('导入失败：读取文件失败')
              try { input.remove() } catch (e2) {}
            }
            if (typeof f.text === 'function') f.text().then(onText, onErr)
            else {
              try {
                var reader = new window.FileReader()
                reader.onload = function () { onText(String(reader.result || '')) }
                reader.onerror = onErr
                reader.readAsText(f)
              } catch (e3) { onErr() }
            }
          })
          document.body.appendChild(input)
          input.click()
        } catch (e) {
          setError('导入失败：当前环境不支持文件选择')
        }
      }

      /* 版本号常驻顶部，不进骨架屏 —— 它不依赖配置接口，
         接口挂了也该看得见当前装的是哪一版。 */
      var versionLine = h('div', { className: '__dssm_version' }, '版本 v' + (version || FALLBACK_VERSION))

      if (!draft) {
        return h('div', { className: '__dssm_root' },
          versionLine,
          h('div', { className: '__dssm_status' }, error ? error : '读取配置中…'),
          error ? h('div', { className: '__dssm_actions' },
            h('button', { className: '__dssm_btn', onClick: load }, '重试')
          ) : null
        )
      }

      var modeOptions = [
        ['session', '每个浏览器会话一次'],
        ['daily', '每天一次'],
        ['always', '每次打开都播放']
      ]

      /* 分类目录：点一下平滑滚到对应分组。分组节点用 __dssm_group_<key> 做锚点。 */
      var GROUPS = [
        ['play', '播放'],
        ['identity', '身份资料'],
        ['interact', '交互'],
        ['voice', '语音'],
        ['sfx', '界面音效'],
        ['visual', '视觉'],
        ['fx', '界面特效'],
        ['vinyl', '唱片特效'],
        ['text', '文案']
      ]
      function jumpTo(key) {
        if (typeof document === 'undefined' || !document.getElementById) return
        var node = document.getElementById('__dssm_group_' + key)
        if (!node) return
        if (typeof node.scrollIntoView === 'function') {
          node.scrollIntoView({ block: 'start', behavior: 'smooth' })
        }
      }
      var toc = h('div', { className: '__dssm_toc', key: 'toc' },
        GROUPS.map(function (g) {
          return h('button', {
            key: g[0],
            type: 'button',
            className: '__dssm_tocItem',
            onClick: function () { jumpTo(g[0]) }
          }, g[1])
        })
      )

      return h('div', { className: '__dssm_root' },
        versionLine,
        toc,

        /* 开关 */
        h('div', { className: '__dssm_group', id: '__dssm_group_play' },
          h('div', { className: '__dssm_groupTitle' }, '播放'),
          h(Check, {
            label: '启用启动动画',
            hint: '关闭后直接进主界面，不再显示启动界面。',
            checked: draft.enabled,
            onChange: (v) => set('enabled', v)
          }),
          h(Field, { label: '播放时机' },
            h(Select, { value: draft.mode, options: modeOptions, onChange: (v) => set('mode', v) })
          ),
          h(Field, { label: '速度倍率（语音 · 动画 · 轨道同步）', hint: '0.50× 慢放 · 1.00× 原速 · 3.00× 快放，作为下次启动的初始倍率。开场左下角 SYNC TEMPO 可在播放中实时调速，不重启语音。' },
            h('div', { className: '__dssm_row' },
              h('input', {
                type: 'range', min: 0.5, max: 3, step: 0.05,
                value: draft.speed,
                style: { flex: '1 1 240px' },
                onChange: (e) => set('speed', Number(e.target.value))
              }),
              h('span', { className: '__dssm_status' }, Number(draft.speed).toFixed(2) + '×')
            )
          )
        ),

        /* 身份 */
        h('div', { className: '__dssm_group', id: '__dssm_group_identity' },
          h('div', { className: '__dssm_groupTitle' }, '身份资料'),
          h(Field, {
            label: '身份名称',
            hint: '终幕「欢迎 xxx 访问 / WELCOME, XXX」里的 xxx，也出现在第二步的身份卡上。'
          }, h(TextInput, { value: draft.identity, placeholder: '例如：JOYCE MOORE', onChange: (v) => set('identity', v) })),
          h('div', { className: '__dssm_two' },
            h(Field, { label: '身份编号', hint: '显示在第二步身份卡上，建议用数字（如 0087）。' },
              h(TextInput, { value: draft.identityId, mono: true, onChange: (v) => set('identityId', v) })),
            h(Field, { label: '权限等级' },
              h(TextInput, { value: draft.accessLevel, mono: true, onChange: (v) => set('accessLevel', v) }))
          )
        ),

        /* 交互 */
        h('div', { className: '__dssm_group', id: '__dssm_group_interact' },
          h('div', { className: '__dssm_groupTitle' }, '交互'),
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

        /* Miku 声库：唯一语音来源；非语音的界面音效在下一组单独控制。 */
        h('div', { className: '__dssm_group', id: '__dssm_group_voice' },
          h('div', { className: '__dssm_groupTitle' }, 'Miku 声库（唯一语音源）'),
          h(Check, {
            label: '启用 Miku 语音（mikuTTS RVC 机械声库 · 日 / 英 / 中）',
            hint: '全部语音只来自随包的 18 条 mikuTTS RVC 推理母带（Hatsune Miku V2 - VOCALOID (RVC) 250 Epoch，Tune = 10），不调用系统 TTS、在线朗读或任何其他语音。'
              + '关闭后不播放语音，也不会切换其他声源；按键、转场与终幕和弦由下方独立的「界面音效」控制。非官方 Miku 风格近似声库；首句在界面显形时立即开播，左下角倍率可实时改变语速而不重建音源。',
            checked: draft.voice,
            onChange: (v) => set('voice', v)
          }),
          draft.voice ? h('div', { className: '__dssm_field', id: '__dssm_miku_cast' },
            (function () {
              var last = readLastMikuPlan()
              if (!last) return null
              var names = { ja: '日', en: '英', zh: '中' }
              return h('div', { className: '__dssm_note', id: '__dssm_miku_last_plan' },
                h('b', null, '上次实际配音序列' + (last.mode === 'random' ? ' · 随机抽取结果' : last.mode === 'sequence' ? ' · 自定义六句' : ' · 单一语言')),
                h('span', { style: { fontFamily: 'ui-monospace,Consolas,monospace', letterSpacing: '.04em' } }, last.langs.map(function (lang, idx) { return ('0' + (idx + 1)) + '·' + names[lang] }).join('  →  ') + (last.when ? '    @ ' + last.when : '')),
                h('span', null, '这是开场真实播放的六条母带语种；每次启动或重播随机槽位都会重新抽取并覆盖这条记录。')
              )
            })(),
            h('span', { className: '__dssm_voiceBadge' }, h('i'), 'VOCAL LINK // 01 · MIKU RVC'),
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
            draft.voicePlayback === 'sequence' ? h('div', { className: '__dssm_field' },
              h('label', { className: '__dssm_label' }, '六句配音 · 逐句选择语种'),
              h('div', { className: '__dssm_slots' }, MIKU_LINES_UI.map(function (label, idx) {
                var seq = Array.isArray(draft.voiceSequence) && draft.voiceSequence.length === 6
                  ? draft.voiceSequence : ['ja', 'zh', 'en', 'ja', 'zh', 'en']
                return h('div', { className: '__dssm_slot', key: 'seq' + idx },
                  h('div', { className: '__dssm_slotLabel' }, label),
                  h(Select, {
                    value: seq[idx],
                    options: [['ja', '日语 Miku'], ['en', 'English Miku'], ['zh', '中文 Miku']],
                    onChange: (v) => setVoiceSlot('voiceSequence', idx, v)
                  })
                )
              })),
              h('div', { className: '__dssm_hint' }, '例：01 日语开场 → 04 英语读取 → 06 中文欢迎。每句都对应一条独立 RVC 母带。')
            ) : null,
            draft.voicePlayback === 'random' ? h('div', { className: '__dssm_field' },
              h(Field, {
                label: '随机抽取池 · 可多选',
                hint: '只有设为「现场随机」的槽位会抽签，每次独立，可能连续抽到同一语种；固定为日 / 英 / 中的槽位不受影响。至少保留一个池内语种。'
              },
                h('div', { className: '__dssm_row' }, MIKU_LANGS_UI.map(function (item) {
                  var pool = Array.isArray(draft.voicePool) ? draft.voicePool : ['ja', 'en', 'zh']
                  return h('label', { className: '__dssm_pool', key: item[0] },
                    h('input', {
                      type: 'checkbox',
                      checked: pool.indexOf(item[0]) !== -1,
                      onChange: (e) => toggleVoicePool(item[0], e.target.checked)
                    }),
                    h('span', null, item[1] + ' Miku')
                  )
                }))
              ),
              h('div', { className: '__dssm_slots' }, MIKU_LINES_UI.map(function (label, idx) {
                var slots = Array.isArray(draft.voiceRandomSlots) && draft.voiceRandomSlots.length === 6
                  ? draft.voiceRandomSlots : ['ja', 'zh', 'en', '?', '?', '?']
                return h('div', { className: '__dssm_slot', key: 'rnd' + idx },
                  h('div', { className: '__dssm_slotLabel' }, label),
                  h(Select, {
                    value: slots[idx],
                    options: [['ja', '固定 · 日语'], ['en', '固定 · English'], ['zh', '固定 · 中文'], ['?', '现场随机 · 抽取池']],
                    onChange: (v) => setVoiceSlot('voiceRandomSlots', idx, v)
                  })
                )
              })),
              h('div', { className: '__dssm_hint' }, '默认：01 / 02 / 03 固定三种语言，04 / 05 / 06 从抽取池独立随机。开场界面与首句仍按你的设置固定。')
            ) : null,
            h(Field, {
              label: '试听 RVC 母带',
              hint: '分别试听日语 / English / 中文的第 01 句（访问许可）；只用于确认声线，真正开场会按上方六槽位编排播放。'
            },
              h('div', { className: '__dssm_row' }, MIKU_LANGS_UI.map(function (item) {
                return h('button', {
                  key: 'audition-' + item[0],
                  className: '__dssm_btn',
                  type: 'button',
                  onClick: () => previewMikuSample(item[0], draft)
                }, '♪ 试听 ' + item[1] + ' Miku')
              }))
            )
          ) : null,
          draft.voice ? h(Field, { label: '音量' },
            h(Range, { value: num(draft.voiceVolume, 0.9), min: 0, max: 1, display: Math.round(num(draft.voiceVolume, 0.9) * 100) + '%', onChange: (v) => set('voiceVolume', v) })
          ) : null,
        ),

        /* 非语音氛围音效：与 Miku 语音音量、开关、声源模式完全独立。 */
        h('div', { className: '__dssm_group', id: '__dssm_group_sfx' },
          h('div', { className: '__dssm_groupTitle' }, '界面音效（非语音）'),
          h(Check, {
            label: '启用界面提示音与氛围音效',
            hint: '按键/点击的电子 tick、确认音、十六进制读取声、开场上行、过一次转场噪声与终幕 E–G♯–B 铃音和弦。它们只负责氛围，不朗读任何文字；语音仍仅来自 Miku 声库。',
            checked: draft.sound !== false,
            onChange: (v) => set('sound', v)
          }),
          draft.sound !== false ? h(Field, {
            label: '界面音效音量',
            hint: '独立于上方的 Miku 语音音量。语音关闭时仍可单独开启氛围音效。'
          }, h(Range, {
            value: num(draft.soundVolume, 0.6), min: 0, max: 1,
            display: Math.round(num(draft.soundVolume, 0.6) * 100) + '%',
            onChange: (v) => set('soundVolume', v)
          })) : null,
          draft.sound !== false ? h(Field, {
            label: '音效实现',
            hint: '原版采样：优先使用两枚原版电子提示 MP3，缺失或解码失败时自动改用 Web Audio；纯合成：全部由 Web Audio 即时合成。两种模式都包含开场、按键、确认、转场与终幕音。浏览器禁止自动播放时，会在首次按键或点击后启用。'
          }, h(Select, {
            value: draft.sfx || 'audio',
            options: [['audio', '原版电子采样优先 + Web Audio 合成'], ['synth', '纯 Web Audio 合成']],
            onChange: (v) => set('sfx', v)
          })) : null
        ),

        /* 视觉 */
        h('div', { className: '__dssm_group', id: '__dssm_group_visual' },
          h('div', { className: '__dssm_groupTitle' }, '视觉'),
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
          h('div', { className: '__dssm_note', id: '__dssm_opaque_note' },
            h('b', null, '始终不透明 · 已关闭液态玻璃'),
            h('span', null, 'Miku Edition 移除了半透明底板、背景磨砂和本体模糊：启动时只显示原版暖白 / 暗夜底板，不再露出 DSH 后台窗口，也不会因为等待背景模糊而拖慢动画。旧配置中的玻璃参数会被自动忽略。')
          ),
          h('div', { className: '__dssm_two' },
            h(Field, { label: '强调色 · 初音青' },
              h('div', { className: '__dssm_row' },
                h(ColorInput, { value: draft.accent, onChange: (v) => set('accent', v) }),
                h('span', { className: '__dssm_status' }, draft.accent)
              )
            ),
            h(Field, { label: '故障色 · 天青' },
              h('div', { className: '__dssm_row' },
                h(ColorInput, { value: draft.glitchB, onChange: (v) => set('glitchB', v) }),
                h('span', { className: '__dssm_status' }, draft.glitchB)
              )
            )
          ),
          h(Field, { label: '故障色 · 电子玫红' },
            h('div', { className: '__dssm_row' },
              h(ColorInput, { value: draft.glitchA || '#ff4fa3', onChange: (v) => set('glitchA', v) }),
              h('span', { className: '__dssm_status' }, draft.glitchA || '#ff4fa3')
            )
          )
        ),

        /* 界面特效：环境字符 / 故障色散 / 扫描线 / 背景纹理 / 终幕铭牌 */
        h('div', { className: '__dssm_group', id: '__dssm_group_fx' },
          h('div', { className: '__dssm_groupTitle' }, '界面特效'),
          h(Check, {
            label: '环境漂浮字符（01 / ♪ / ♫ / 39）',
            hint: '留白处缓慢漂浮的 Miku 字符层；关闭后只保留主体画面，不影响六幕流程与唱片。',
            checked: draft.ambient !== false,
            onChange: (v) => set('ambient', v)
          }),
          draft.ambient !== false ? h(Field, {
            label: '环境字符强度',
            hint: '漂浮字符的整体显影强度：0% 隐藏，100% 默认，200% 最浓。'
          }, h(Range, {
            value: num(draft.ambientIntensity, 1), min: 0, max: 2, step: 0.05,
            display: Math.round(num(draft.ambientIntensity, 1) * 100) + '%',
            onChange: (v) => set('ambientIntensity', v)
          })) : null,
          h(Field, {
            label: '故障色散强度',
            hint: '文字红蓝色散副本的位移与显影强度：0% 关闭，100% 默认，200% 最夸张。'
          }, h(Range, {
            value: num(draft.glitchStrength, 1), min: 0, max: 2, step: 0.05,
            display: Math.round(num(draft.glitchStrength, 1) * 100) + '%',
            onChange: (v) => set('glitchStrength', v)
          })),
          h(Field, {
            label: '扫描线强度',
            hint: '底板切换与核验通过时自上而下扫过的单次扫描线：0% 隐藏，100% 默认。'
          }, h(Range, {
            value: num(draft.scanlineStrength, 1), min: 0, max: 1, step: 0.05,
            display: Math.round(num(draft.scanlineStrength, 1) * 100) + '%',
            onChange: (v) => set('scanlineStrength', v)
          })),
          h(Field, {
            label: '背景纹理强度',
            hint: '背景档案水印块、细颗粒噪点与暗角的整体强度：0% 为纯色底板，100% 默认。'
          }, h(Range, {
            value: num(draft.backdropStrength, 1), min: 0, max: 1, step: 0.05,
            display: Math.round(num(draft.backdropStrength, 1) * 100) + '%',
            onChange: (v) => set('backdropStrength', v)
          })),
          h(Check, {
            label: '终幕 MIKU 声音铭牌',
            hint: '欢迎语下方「HATSUNE MIKU 初音ミク · 声纹 · 01 // LINKED」铭牌；关闭后只隐藏这行装饰。',
            checked: draft.welcomeSign !== false,
            onChange: (v) => set('welcomeSign', v)
          })
        ),

        /* 终幕黑胶特效：透明度 / 尺寸 / 转速 / 唱纹 / 掠光 / 辉光 */
        h('div', { className: '__dssm_group', id: '__dssm_group_vinyl' },
          h('div', { className: '__dssm_groupTitle' }, '唱片特效（终幕全息黑胶）'),
          h(Field, {
            label: '唱片透明度',
            hint: '0% 隐藏黑胶盘面、唱纹与掠光；外圈主弧与刻度另由「线条透明度」控制，100% 为默认。'
          }, h(Range, {
            value: num(draft.vinylOpacity, 1), min: 0, max: 1, step: 0.05,
            display: Math.round(num(draft.vinylOpacity, 1) * 100) + '%',
            onChange: (v) => set('vinylOpacity', v)
          })),
          h(Field, {
            label: '唱片尺寸',
            hint: '终幕全息黑胶组件（盘面、唱标、刻度与外圈弧线）整体缩放：0%–200%，100% 为默认；右侧数字框可直接输入百分比。'
          }, h(Range, {
            value: num(draft.vinylSize, 1), min: 0, max: 2, step: 0.01,
            editable: true, unit: '%', inputMin: 0, inputMax: 200, inputStep: 1,
            inputValue: Math.round(num(draft.vinylSize, 1) * 100),
            fromInput: (v) => Math.round(v) / 100,
            display: Math.round(num(draft.vinylSize, 1) * 100) + '%',
            onChange: (v) => set('vinylSize', v)
          })),
          h(Field, {
            label: '唱片 X 偏移',
            hint: '水平偏移，-100% ～ 100%（相对唱片自身宽度）；右侧数字框可直接输入，0% 居中。'
          }, h(Range, {
            value: num(draft.vinylX, 0), min: -100, max: 100, step: 1,
            editable: true, unit: '%', inputMin: -100, inputMax: 100, inputStep: 1,
            inputValue: Math.round(num(draft.vinylX, 0)),
            onChange: (v) => set('vinylX', v)
          })),
          h(Field, {
            label: '唱片 Y 偏移',
            hint: '垂直偏移，-100% ～ 100%（相对唱片自身高度）；0% 居中。'
          }, h(Range, {
            value: num(draft.vinylY, 0), min: -100, max: 100, step: 1,
            editable: true, unit: '%', inputMin: -100, inputMax: 100, inputStep: 1,
            inputValue: Math.round(num(draft.vinylY, 0)),
            onChange: (v) => set('vinylY', v)
          })),
          h(Field, {
            label: '唱片景深 Z',
            hint: '前后景深偏移，-400px ～ 400px（配合透视）；正值靠近略放大，负值远离略缩小，0px 为默认。'
          }, h(Range, {
            value: num(draft.vinylZ, 0), min: -400, max: 400, step: 1,
            editable: true, unit: 'px', inputMin: -400, inputMax: 400, inputStep: 1,
            inputValue: Math.round(num(draft.vinylZ, 0)),
            onChange: (v) => set('vinylZ', v)
          })),
          h(Field, {
            label: '线条透明度',
            hint: '主弧、端点圆点、刻度与数据环等线条的透明度：0% 隐藏，100% 为默认。'
          }, h(Range, {
            value: num(draft.vinylLineOpacity, 1), min: 0, max: 1, step: 0.05,
            display: Math.round(num(draft.vinylLineOpacity, 1) * 100) + '%',
            onChange: (v) => set('vinylLineOpacity', v)
          })),
          h(Field, {
            label: '唱片转速',
            hint: '基准每圈 8.4 秒；0 = 静止。与开场内 SYNC TEMPO 的全局倍率相乘。'
          }, h(Range, {
            value: num(draft.vinylSpin, 1), min: 0, max: 3, step: 0.05,
            display: num(draft.vinylSpin, 1) > 0 ? num(draft.vinylSpin, 1).toFixed(2) + '×' : '静止',
            onChange: (v) => set('vinylSpin', v)
          })),
          h('div', { className: '__dssm_two' },
            h(Field, {
              label: '唱纹强度',
              hint: '同心唱纹的显影强度：0% 隐藏，100% 默认，200% 最浓。'
            }, h(Range, {
              value: num(draft.vinylGroove, 1), min: 0, max: 2, step: 0.05,
              display: Math.round(num(draft.vinylGroove, 1) * 100) + '%',
              onChange: (v) => set('vinylGroove', v)
            })),
            h(Field, {
              label: '全息掠光',
              hint: '盘面高光扫掠的强弱：0% 关闭。'
            }, h(Range, {
              value: num(draft.vinylGloss, 1), min: 0, max: 2, step: 0.05,
              display: Math.round(num(draft.vinylGloss, 1) * 100) + '%',
              onChange: (v) => set('vinylGloss', v)
            }))
          ),
          h(Field, {
            label: '辉光强度',
            hint: '唱片外发光与柔光罩的强弱：0% 关闭。'
          }, h(Range, {
            value: num(draft.vinylGlow, 1), min: 0, max: 3, step: 0.05,
            display: Math.round(num(draft.vinylGlow, 1) * 100) + '%',
            onChange: (v) => set('vinylGlow', v)
          }))
        ),

        /* 文案 */
        h('div', { className: '__dssm_group', id: '__dssm_group_text' },
          h('div', { className: '__dssm_groupTitle' }, '文案'),
          h('div', { className: '__dssm_two' },
            h(Field, { label: '左上 · 主标题' }, h(TextInput, { value: draft.brand1, onChange: (v) => set('brand1', v) })),
            h(Field, { label: '左上 · 产品行' },
              h('div', { className: '__dssm_row' },
                h(TextInput, { value: draft.brand3a, onChange: (v) => set('brand3a', v) }),
                h('span', { className: '__dssm_status' }, '+'),
                h(TextInput, { value: draft.brand3b, onChange: (v) => set('brand3b', v) })
              )
            )
          ),
          h(Field, { label: '左上 · 副标题' }, h(TextInput, { value: draft.brand2, maxLength: 40, onChange: (v) => set('brand2', v) })),
          h('div', { className: '__dssm_two' },
            h(Field, { label: '黑幕 · 中文' }, h(TextInput, { value: draft.orgZh, onChange: (v) => set('orgZh', v) })),
            h(Field, { label: '黑幕 · 英文' }, h(TextInput, { value: draft.orgEn, mono: true, onChange: (v) => set('orgEn', v) }))
          ),
          h('div', { className: '__dssm_two' },
            h(Field, { label: '黑幕 · 小字' }, h(TextInput, { value: draft.orgSub, mono: true, onChange: (v) => set('orgSub', v) })),
            h(Field, { label: '终幕 · 黑框' }, h(TextInput, { value: draft.welcomeBox, onChange: (v) => set('welcomeBox', v) }))
          ),
          h(Field, { label: '右下 · 页脚' }, h(TextInput, { value: draft.footer, mono: true, onChange: (v) => set('footer', v) }))
        ),

        /* 预览说明 + 配置文件路径都已并到底部固定操作条，这里不再重复 */

        h('div', { className: '__dssm_actionsSticky' },
          h('div', { className: '__dssm_actions' },
            h('button', {
              className: '__dssm_btn __dssm_btnPrimary',
              disabled: busy,
              onClick: save
            }, busy ? '处理中…' : '保存'),
            h('button', { className: '__dssm_btn', onClick: preview }, '立即预览'),
            h('button', { className: '__dssm_btn', disabled: busy, onClick: reset }, '恢复默认'),
            h('button', { className: '__dssm_btn', disabled: busy, onClick: load }, '放弃修改'),
            h('button', { className: '__dssm_btn', onClick: exportConfig }, '导出参数'),
            h('button', { className: '__dssm_btn', onClick: importConfig }, '导入参数'),
            dirty ? h('span', { className: '__dssm_dirty' }, '● 未保存') : null,
            notice ? h('span', { className: '__dssm_ok' }, notice) : null,
            error ? h('span', { className: '__dssm_err' }, error) : null
          ),
          h('div', { className: '__dssm_barHint' },
            '立即预览会按当前草稿重播（包括尚未保存的改动）；保存后才写入磁盘并在下次启动沿用。导出参数会下载当前草稿 JSON，导入参数只修改草稿，仍需保存。预览与设置页共用同一路由，请先看完再关闭。',
            file ? h('span', { className: '__dssm_barFile' }, '配置文件：' + file) : null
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
         __DSH_STARTUP_MIKU_BOOT__  Host 已经注入过（index）/ 本侧已经自举过（client）
         __DSH_STARTUP_MIKU_SKIP__  Host 侧的兜底脚本已判定"这次不播"
         __DSH_STARTUP_MIKU__       配置已就位（Host 注入的）
       Host 判定失效时不该被静默吃掉，所以这里在拦到 SKIP 之前，还要看一眼
       Host 侧根本没跑过（BOOT 标记为空）这种情况：把兜底脚本的同款判定补做一遍。 */
    var BOOT_ROUTE = '/dsh-startup-miku'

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
      try { window.__DSH_STARTUP_MIKU_BOOT__ = 'client' } catch (e) { /* noop */ }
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

    /** 移除根节点、解开滚动锁定 —— 自举任何一步失败／超时都把页面还回去。 */
    function release(ok) {
      if (ok) return
      try {
        var r = document.getElementById('dsh-startup-miku-root')
        if (r && r.parentNode) r.parentNode.removeChild(r)
        if (document.documentElement.classList) document.documentElement.classList.remove('dsm-lock')
        if (document.documentElement.style) document.documentElement.style.overflow = ''
        if (document.body && document.body.style) document.body.style.overflow = ''
        window.__DSH_STARTUP_MIKU_RUNNING__ = false
        window.__DSH_STARTUP_MIKU_FAILED__ = true
      } catch (e) { /* 兜底不再抛 */ }
    }

    function injectRoot(cfg, onReady) {
      var root = document.getElementById('dsh-startup-miku-root')
      if (!root) {
        root = document.createElement('div')
        root.id = 'dsh-startup-miku-root'
        document.body.appendChild(root)
      }
      root.className = 'dsm-root dsm-boot'
      if (document.documentElement.classList) document.documentElement.classList.add('dsm-lock')
      if (document.body && document.body.style) document.body.style.overflow = 'hidden'

      /* 样式与运行时都从 Host 路由取 —— 同一份文件，不额外维护内联副本。 */
      var failed = false
      var cssReady = false
      var scriptReady = false
      var readyCalled = false
      var readyTimer = 0
      var watchdog = 0
      function clearTimers() {
        if (readyTimer) { clearTimeout(readyTimer); readyTimer = 0 }
        if (watchdog) { clearTimeout(watchdog); watchdog = 0 }
      }
      function runtimeStarted() {
        return window.__DSH_STARTUP_MIKU_FAILED__ !== true &&
          (window.__DSH_STARTUP_MIKU_RUNNING__ === true || window.__DSH_STARTUP_MIKU_FINISHED__ === true)
      }
      function guard(err) {
        if (failed || readyCalled) return
        if (err) {
          failed = true
          clearTimers()
          window.__DSH_STARTUP_MIKU_FAIL_REASON__ = 'client-bootstrap'
          if (typeof console !== 'undefined' && console.warn) {
            console.warn('[dsh-startup-screen-miku] 启动界面自举失败，已放开页面：', err.message)
          }
          release(false)
          return
        }
        if (!cssReady || !scriptReady) return
        /* load 事件只说明脚本下载完，不代表运行时真的接管了（语法错、初始化抛错也触发 load）。
           必须等 RUNNING / FINISHED 握手成功后才算启动成功并写已播放标记。 */
        if (window.__DSH_STARTUP_MIKU_FAILED__ === true) {
          guard(new Error('runtime failed: ' + (window.__DSH_STARTUP_MIKU_FAIL_REASON__ || window.__DSH_STARTUP_MIKU_ERROR__ || 'unknown')))
          return
        }
        if (runtimeStarted()) {
          readyCalled = true
          clearTimers()
          release(true)
          if (typeof onReady === 'function') {
            try { onReady() } catch (e) { /* 记标记失败不影响播放 */ }
          }
          return
        }
        if (!readyTimer) {
          readyTimer = setTimeout(function () {
            readyTimer = 0
            if (failed || readyCalled) return
            guard(null)
          }, 350)
        }
      }

      loadCss(BOOT_ROUTE + '/splash.css', function (err) {
        if (err) { guard(err); return }
        cssReady = true
        guard(null)
      })

      /* 配置先落 window：splash.js 载入时直接读它 */
      window.__DSH_STARTUP_MIKU__ = cfg || {}
      try {
        delete window.__DSH_STARTUP_MIKU_LOADED__
      } catch (e) { window.__DSH_STARTUP_MIKU_LOADED__ = undefined }
      loadScript(BOOT_ROUTE + '/splash.js?t=' + Date.now(), function (err) {
        if (err) { guard(err); return }
        scriptReady = true
        guard(null)
      })

      /* 总看门狗：不仅看 dsm-boot 类名，还看运行时是否真的接管。初始化中途报错、
         或延迟到 DOMContentLoaded 的启动卡住，都不会留下透明覆盖层/滚动锁。 */
      watchdog = setTimeout(function () {
        watchdog = 0
        if (failed || readyCalled) return
        guard(new Error(window.__DSH_STARTUP_MIKU_RUNNING__ === true && window.__DSH_STARTUP_MIKU_FINISHED__ !== true
          ? 'startup handshake timeout'
          : 'startup runtime unavailable'))
      }, 9000)
    }

    function selfBoot() {
      try {
        if (typeof window === 'undefined' || typeof document === 'undefined') return
        if (!document.body) return
        if (window.__DSH_STARTUP_MIKU_BOOT__) return          /* 已被 Host 或本侧接管 */
        if (window.__DSH_STARTUP_MIKU__) return               /* 配置已在页面上：Host 注入过 */
        if (document.getElementById('dsh-startup-miku-root')) return
        /* 已经出过错的地方不要再扑一次 */
        if (window.__DSH_STARTUP_MIKU_FAILED__ === true) return
        markBooted()
        fetch(API, { headers: { Accept: 'application/json' } })
          .then(function (r) { return r.json() })
          .then(function (j) { return j && j.ok === true ? j.config : null })
          .catch(function () { return null })
          .then(function (cfg) {
            cfg = cfg || { enabled: true, mode: 'session', speed: 1 }
            if (cfg.enabled === false) return
            var today = new Date().toISOString().slice(0, 10)
            if (cfg.mode === 'session' && readFlag('sessionStorage', 'dsh-startup-screen-miku:shown') === '1') return
            if (cfg.mode === 'daily' && readFlag('localStorage', 'dsh-startup-screen-miku:day') === today) return
            /* 回填判定标记：放到「样式与脚本都拿到之后」再写（与 Host 侧 finish() 语义一致）。
               自举失败时不留标记，这一整个会话还能再试。 */
            return injectRoot(cfg, function () {
              if (cfg.mode === 'session') writeFlag('sessionStorage', 'dsh-startup-screen-miku:shown', '1')
              if (cfg.mode === 'daily') writeFlag('localStorage', 'dsh-startup-screen-miku:day', today)
            })
          })
          .catch(function () { /* 自举失败就算了，页面本来就是好的 */ })
      } catch (e) { /* 自举是兜底，绝不许把宿主带崩 */ }
    }

    /* ── 插件 ────────────────────────────────────────────────────────────── */
    var inject = ['slots']

    function apply(ctx) {
      /* 桌面端兜底：Host 的 index 注入不生效时，由这里自举启动界面。
         正常 web 流程下 __DSH_STARTUP_MIKU__/__DSH_STARTUP_MIKU_BOOT__ 已就位，本调用直接返回。 */
      selfBoot()
      ctx.slots.inject('settings.section', function () {
        return ctx.slots.register(
          { name: 'settings.section', id: 'startup-screen-miku', order: 26, label: '启动动画 · Miku Edition' },
          function () { return h(Panel, {}) }
        )
      })
    }

    exports.apply = apply
    exports.inject = inject
    return module.exports
  }
})
