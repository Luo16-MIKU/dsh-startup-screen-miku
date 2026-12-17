# 语音与音效说明

适用版本：`1.0.0`（`dsh-startup-screen-miku`，继承并二次开发自 `dsh-startup-screen`，见 [NOTICE.md](../NOTICE.md)）。

## 语音唯一来源

18 条语音母带位于 `lib/assets/miku-{ja,en,zh}-{01..06}.mp3`，既是六幕台词，也是设置页试听素材；运行时没有浏览器 TTS、外部朗读或其他人声回退。

- 模型：`Hatsune Miku V2 - VOCALOID (RVC) 250 Epoch`
- 生成：公开 Hugging Face Space `John6666/mikuTTS` 远程推理，参数 `tune: 10`、`rmvpe`、`index_rate 1`、`protect 0.33`
- 读音源：日语 Nanami、英语 Aria、中文 Xiaoxiao 的 Edge 神经声线；最终输出全部经 Miku RVC 转换
- 后处理：40 kHz 16-bit 单声道 WAV → 48 kHz → 192 kbps CBR MP3，无增益或 EQ
- 边界：社区 RVC 属于**非官方** Miku 风格近似，不是官方声库、声优或角色演唱母带
- 远程生成时本机**没有下载任何模型权重**或推理环境；运行插件、试听与 `npm test` 均不联网、不读取模型

三语六句完整台词、时长、SHA-256、源声线与生成参数见 [voice-manifest.json](voice-manifest.json)。18 条母带共 1,843,200 字节，文件名为固定白名单 `miku-{ja,en,zh}-{01..06}.mp3`。

## 界面音效（非语音）

独立由 `sound` / `soundVolume` / `sfx` 控制，不含可识别人声：

- `audio`（默认）：优先使用上游原版采样 `sfx-tick.mp3`、`sfx-ticks-run.mp3`，缺失或失败时由 Web Audio 补充兜底
- `synth`：全部由 Web Audio 即时合成
- 覆盖按键轻点、确认双音、连续读数、转场气流与原创终幕旋律「初音・破晓」（Am(add9) → Fmaj7 → C(add9)）；合成的音效不落盘

## 播放行为

- **编排**：`voicePlayback` 支持 `single`（六句同语种）、`sequence`（逐槽固定语种）、`random`（固定槽 + `?` 现场随机，可重复）；上次实际序列只写入浏览器本地存储用于回看。
- **首屏起播**：根节点显形即尝试播放第一句；受浏览器自动播放策略限制时，首次按键 / 点击解锁。普通确认不打断当前句。
- **同步变速**：`speed` 范围 `0.5–3.0`，默认 `1.0`；只修改 `AudioBufferSourceNode` 的播放速率，不重建节点，不引入其他声源。字幕、进度与 CSS / SVG 动画共用同一倍率与暂停状态。
- **异常隔离**：素材或音频上下文不可用时静音继续，不创建替代人声；界面采样失败仅界面音效回退到合成器。`prefers-reduced-motion` 下停止黑胶自转、掠光呼吸与装饰环，保留静态画面、文字、语音与倍率。
- **白屏防护**：初始化异常或超时统一 fail-open，移除启动层、解锁页面并派发 `dsh-startup-miku:done`；控制台诊断前缀 `[dsh-startup-screen-miku]`。
