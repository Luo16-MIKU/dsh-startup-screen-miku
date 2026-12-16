# dsh-startup-screen · Miku Edition

> 给 DeepSeek Harness 的开机六幕，加一层初音未来的数字舞台。  
> **只做开头可交互的几段**：保留上游纯代码暖白档案底板、鲸鱼标识、排版与节奏；不引入视频、壁纸、PNG/SVG 人物图或外部字体。  
> Fork 维护：[Luo16-MIKU/dsh-startup-screen](https://github.com/Luo16-MIKU/dsh-startup-screen) · 感谢原作者 [沈宏宏 / LeeRolling](https://github.com/6shenhonghong9) 的 [上游源码](https://github.com/6shenhonghong9/dsh-startup-screen)。

![Miku Edition 终幕：霓虹声纹与欢迎画面](docs/screenshots/dark-welcome.png)

## 看得到的变化：更炫，但底板仍是原版

- **初音青 × 电子玫红**：默认调色从上游档案橙换成初音青 `#39c5bb`、玫红 `#ff4fa3`、天青 `#00a6c4`；旧版出厂橙色会一次性迁移，自己选过的自定义颜色保留。
- **Miku 只作为视觉层加入**：左上角 `01 / HATSUNE MIKU / VOCAL LINK` 声纹铭牌、进度条流光、标题下细线、身份卡描边、按钮 `01` 光标与三色扫光。原版暖白或暗夜底板、海报式大字、鲸鱼线稿都保留，没有新增人物底图。
- **让开场动起来**：纯 DOM/CSS 制作的开场声纹柱、`01 / ♪ / 39` 漂浮音符字符、每幕一圈圈扩散的声呐、重绘的初音青/玫红准星、点击火花、扫光按钮，以及终幕 `HATSUNE MIKU 初音ミク` 波形签名。全部由代码实时绘制。
- **交互没有变成装饰**：第 1 幕「需要访问许可」和第 2 幕「身份资料确认」可点按钮或按 `Enter` / `Space`；确认后自动走完接收、读取、核验、欢迎四幕。底部声纹柱随开始说话、结束、点击或取消实时起落。
- **快速跳过**：在可交互的两幕内，`Enter` 或 `Space` 于 1.2 秒滑动窗口内快速连按 **3 次**即淡出并跳过开场，不等后面几句播完。普通单击仍只推进一步；长按 repeat、输入法组合、带修饰键的按键、鼠标点击不计入三连；`allowSkip: false` 时三连也尊重禁用。提前离开会停掉正在加载/播放的母带、清除看门狗与按键监听。
- **保留 reduced-motion 与原生界面音效**：系统偏好减少动效时停掉装饰性循环；`sfx-tick.mp3`、`sfx-ticks-run.mp3` 仍是原版界面音效，没有混入 Miku 声库。

| 浅色 · 身份核验与声呐 | 深色 · 悬停按钮的 `01` 扫光 |
|---|---|
| ![浅色开场](docs/screenshots/light-identity.png) | ![深色悬停](docs/screenshots/dark-hover.jpg) |

## 听得到的升级：真实 RVC 机械音，不是自写 DSP 模拟

内置 **18 条日 / 英 / 中三语各六句的真实 RVC 推理母带**，合计 1,843,200 字节。使用公开社区 Space `John6666/mikuTTS` 的 `Hatsune Miku V2 - VOCALOID (RVC) 250 Epoch` 模型，以 `tune: 10`、`rmvpe`、高索引补偿保留电子歌姬的明亮机械音色。日语 Nanami / 英语 Aria / 中文 Xiaoxiao 只作读音与旋律的源声线，最终都经过 Miku RVC 转换。随后由本地编码器转成 48 kHz 单声道 192 kbps MP3，**没有加增益、EQ 或混响**。
> 这是非官方、社区模型的 Miku 风格近似声库，不是官方声优、官方声库或角色演唱录音，也不声称官方授权。完整模型、文本、源声线、哈希、生成与验证见 [docs/VOICE.md](docs/VOICE.md) 与 [docs/voice-manifest.json](docs/voice-manifest.json)。旧版自写的模拟试听及旧 `line-*.mp3` 已移除。

**本次执行策略**：优先远程。18 条全部远程生成，本机没有下载任何模型权重，只取回输出音频；因此不触发本地拉取判据。若将来要降级到本地推理，规则是权重与缺失依赖合计 `< 2GB` 才可以拉取，`>= 2GB` 不拉取并说明原因。
### 全部可自定义的声音选项

设置 → 启动动画 → Miku 声库面板中调整（保存到 `~/.dsh/dsh-startup.json`）：

| 选项 | 用户可选手项 | 说明 |
|---|---|---|
| 语音来源 | **Miku RVC 机械声库（内置 · 推荐）** / 系统 TTS（备用 · 非 Miku） | 默认 `asset` 播放真实 RVC 母带；读取失败才自动回落系统朗读。`tts` 是显式选择的备用，不是 Miku 机械音 |
| 语音播报 | 开 / 关 | 关人声不影响开场视觉与界面音效 |
| 动画显示语言 | 简体中文 · 原版排版 / English · Terminal English / 日本語 · 電子歌姫 | 只控制画面文字与列表呈现；**独立于配音语种**，可中文界面配日语机械音 || 配音编排 · 单一语言 | `ja` 日本語 / `en` English / `zh` 中文 | 六句全部播同一语种的六条 Miku 母带；默认日语 Miku + 中文界面 |
| 配音编排 · 自定义六句 | 六个槽位分别选 `ja` / `en` / `zh` | 每句固定一种语言，例如 01 日语、03 英语、06 中文欢迎；每条对应独立母带 |
| 配音编排 · 随机池 + 固定槽位 | 池可多选 `ja` / `en` / `zh`；每槽可锁定某语种或选 `?` 随机 | 每个 `?` 槽在开局抽取，允许重复；池只选一种时整段即该语种。混合固定槽位可做固定开场 + 随机中段 || 试听 RVC 母带 | 日本語 / English / 中文 | 通过插件自己的 Host 素材接口即时试听对应语种第 01 句，与开场共用互斥音频，取消会停播 |
| 音量 / 备用 TTS 语速、音高、音色 | 滑块 / 下拉 | 音量作用于母带；音色、语速、音高用于备用 TTS（母带是固定录音，不被变调） |
| 身份与主题 | 身份名称、编号、权限等级、浅色暖白/深色、初音青/玫红/天青 | 欢迎语随身份与显示语言换行文；改色不引入图片，切回默认恢复初音配色 |

面板提供语音来源、语音开关、三种编排和逐句选择，以及三个试听按钮；开场启动时会把本次实际播放的六槽语言序列写入浏览器 `localStorage`，设置页「上次实际配音序列」可回看（随机模式下即真实抽签结果，每次重播覆盖）。随机池的空选或非法值在 Host 侧会安全归一化，不信任客户端传入的任意文件名或脚本。运行时不联网 TTS，也不在本地加载模型；发音来自随包静态母带。
## 安装与预览

环境：DeepSeek Harness，Node.js ≥ 20。本 fork 是本地插件源码，**没有以同名发布新的 npm 包**；请用仓库链接或路径安装。

```powershell
git clone https://github.com/Luo16-MIKU/dsh-startup-screen.git
# 若 dsh 不在 PATH，先用 DeepSeek Harness 安装目录中的 dsh，并建议完全退出桌面端
dsh plugin --profile desktop add link:<仓库绝对路径>\dsh-startup-screen
# 重新打开 DeepSeek Harness；在设置 → 启动动画中调整选项
git pull   # 以后更新
```

也可以直接打开 [preview/index.html](preview/index.html) 看纯代码开场演示；预览不带插件 Host 的 RVC 素材接口时，可看视觉但不能代替 DSH 内试听。命令行热装与诊断脚本沿用上游 `安装.cmd`、`tools/install.ps1`、`tools/doctor.ps1`。不要同时启用上游同名插件，以免两套客户端争抢同一冷启动入口。
## 配置字段速查

```jsonc
{
  "enabled": true,
  "voice": true,
  "theme": "light",                     // 原版暖白默认；可切 dark
  "accent": "#39c5bb",                  // 初音青；可自定义
  "glitchA": "#ff4fa3", "glitchB": "#00a6c4",
  "displayLang": "zh",                  // zh | en | ja（动画显示语言）
  "voiceSource": "asset",               // asset=Miku RVC 母带 | tts=系统备用
  "voicePlayback": "single",            // single | sequence | random
  "voiceLanguage": "ja",                // single 使用：ja | en | zh
  "voiceSequence": ["ja", "zh", "en", "ja", "zh", "en"],
  "voiceRandomSlots": ["ja", "zh", "en", "?", "?", "?"],
  "voicePool": ["ja", "en", "zh"],
  "allowSkip": true,                    // 三连跳过仍受此开关约束
  "requireInteraction": true,
  "glass": false
}
```
`voiceSequence` 的六个槽位对应 `sequence` 的固定编排；在 `single` 下只看 `voiceLanguage`，在 `random` 下固定槽位忽略池并采用指定语言、`?` 从 `voicePool` 抽取。界面切换写回配置，随机模式实际抽中的序列按次记录，不把一次随机结果固化成以后每次的选择。原版身份、编号、权限等级、显示速度、语速、音高、音色、主题等设置继续兼容。

## 源码地图、边界与测试

- `lib/splash.js`：六幕状态机、三语 L10N、实时 DOM/SVG 准星、纯代码粒子/声呐/火花、三连跳过、RVC 播放与计划选择；无外部媒体库，无 `<video>`，无额外人物图。
- `lib/splash.css`：原版暖白底板与鲸鱼、初音配色、8 组新增关键帧、按钮/文字/声波/无障碍 reduced-motion。
- `lib/client.js`：设置界面与三语试听、Miku 声库选项与旧控件清理。
- `lib/index.js`：Host 默认值、旧配色迁移、安全白名单、素材路由（读取 `lib/assets`）。
- `lib/assets/`：恰好 18 条 `miku-ja-01.mp3` … `miku-zh-06.mp3` + 2 条原版界面音效；无视频、GIF、PNG 背景。
- `docs/`：白皮书、机器可读清单、渲染截图；`test/`：回归与安全测试。
```powershell
npm test                 # 仅本地、离线、不改真实用户配置
node test/smoke-miku.mjs # Miku 视觉/三连/声库/选项专项
```

开发时另用真实 Chromium 对 18 条母带做 `decodeAudioData`、自然播完与逐幕端到端检查，对中文/英语/日语 UI、单语/自定义/随机模式、三连跳过与配置迁移做了回归。开发用的生成、编码与 QA 临时脚本不进入仓库或运行时。

## Credits & License

原始 dsh-startup-screen 的代码、版式与鲸鱼角色由原作者贡献，遵循仓库 MIT 许可；Miku Edition 的视觉、交互、语音选项及 RVC 母带由 fork 维护者添加。Hatsune Miku / 初音ミク及 RVC 社区模型涉及各自权利方；详见 [docs/VOICE.md](docs/VOICE.md)，如用于再分发请自行确认适用条款。