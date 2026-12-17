# Miku TTS 语音与界面音效白皮书

适用版本：`1.0.0`（`dsh-startup-screen-miku`，继承并二次开发自 `dsh-startup-screen`，详见仓库根目录 NOTICE.md）

## 1. 语音唯一来源：Miku；界面氛围单独成层

**人声/语音只有一层**：18 条由 `John6666/mikuTTS` 生成的 Miku RVC 语音，位于 `lib/assets/miku-{ja,en,zh}-{01..06}.mp3`。它们既是运行时台词，也是设置页试听素材；没有浏览器 TTS、原版电影旁白或其他回退人声。

**界面氛围是独立的非语音层**：随包原版 `lib/assets/sfx-tick.mp3`、`lib/assets/sfx-ticks-run.mp3`（来自上游仓库的电子提示采样），以及运行时 Web Audio 合成器产生的短音、滤波噪声、气流扫频与终幕和弦。它们由独立的 `sound` / `soundVolume` / `sfx` 控制，不是 TTS，也不属于 Miku 台词。

- 模型：`Hatsune Miku V2 - VOCALOID (RVC) 250 Epoch`
- 推理：`tune: 10`、`rmvpe`、`index_rate 1`、`protect 0.33`（平均音高由推理自动提取）
- 读音源：日语 Nanami、英语 Aria、中文 Xiaoxiao 的 Edge 神经声线；**最终输出全部由 Miku RVC 转换**，不是这些声线的原始 TTS。
- 后处理：40 kHz、16-bit、单声道 WAV 经 windowed-sinc Lanczos a=8 重采样至 48 kHz，再编码 MP3 192 kbps CBR。无额外增益、EQ、混响、压缩或降噪。
- 限制：社区 RVC 属于非官方 Miku 风格近似，不是官方声库、官方声优或角色演唱母带。读音源承担发音与韵律，再经转换；不宣称达到真人级或官方级 Miku 演唱质量。

## 2. 三语六句

| 幕 | 日文台词 | 英文台词 | 中文台词 |
|---|---|---|---|
| 01 访问许可 | アクセス許可が必要だよ。続けるには、承認してね！ | Access authorization is required. Please authorize access to continue. | 需要访问授权。请完成授权后继续。 |
| 02 身份确认 | 本人確認を進めているよ！ | Identity verification is now in progress. | 身份核验正在进行。 |
| 03 接收需求 | アクセスリクエストを受け取ったよ。安全な接続を確立しているよ！ | Access request received. Establishing a secure connection. | 已收到访问请求。正在建立安全连接。 |
| 04 读取权限 | システムの権限を読み込んでいるよ。少し待ってね！ | Reading system permissions. Please stand by. | 正在读取系统权限，请稍候。 |
| 05 核验通过 | 確認が完了したよ。アクセスを許可したよ！ | Verification complete. Access granted. | 核验完成。已授予访问权限。 |
| 06 欢迎 | DeepSeek Harness へようこそ！ | Welcome to DeepSeek Harness | 欢迎使用 DeepSeek Harness。 |

注：以上为提交给读音合成的台词；第六幕运行时欢迎标题按身份名称动态拼接，不影响已生成母带的读音。完整原文、源声线与时长以 `docs/voice-manifest.json` 为准。


## 3. 远程生成与本地体积判断

执行策略按要求：**优先远程执行/使用远程资源；只有远程受限时才评估本地拉取**。

- 本次采用方案：**远程生成**。18 条全由公开 Hugging Face Space 的远程 `mikuTTS` API 推理后取回；本机只做重采样/转码与封装，没有下载任何模型权重、索引、底模或完整 TTS 依赖环境。
- 本次本地权重/缺失依赖拉取体积：**0 字节（不适用）**。没有因本地拉取而占用模型缓存。
- 若未来远程不可用、计划改为本地生成，则先统计所需权重文件 + 缺失环境依赖的总大小：**总大小 < 2 GB 才允许拉取；总大小 ≥ 2 GB 不拉取并说明限制**。运行插件、设置试听和 `npm test` 都不需要该步骤、不联网取模型。

## 4. 母带清单

共 **18 条 / 1,843,200 字节**；MP3 采样率 48 kHz、单声道、192 kbps。以下时长取母带封装，实际解码因 MP3 帧边界略有毫秒级尾差，运行时间轴以真实 `AudioBuffer.duration` 为准。

| 文件 | 时长 | 文件 | 时长 | 文件 | 时长 |
|---|---:|---|---:|---|---:|
| `miku-ja-01.mp3` | 5.74s | `miku-en-01.mp3` | 6.20s | `miku-zh-01.mp3` | 4.26s |
| `miku-ja-02.mp3` | 3.00s | `miku-en-02.mp3` | 3.58s | `miku-zh-02.mp3` | 2.50s |
| `miku-ja-03.mp3` | 6.36s | `miku-en-03.mp3` | 5.48s | `miku-zh-03.mp3` | 4.38s |
| `miku-ja-04.mp3` | 5.34s | `miku-en-04.mp3` | 4.54s | `miku-zh-04.mp3` | 3.16s |
| `miku-ja-05.mp3` | 4.98s | `miku-en-05.mp3` | 4.42s | `miku-zh-05.mp3` | 3.82s |
| `miku-ja-06.mp3` | 3.00s | `miku-en-06.mp3` | 2.62s | `miku-zh-06.mp3` | 2.76s |

每个母带的 SHA-256、字节数、推理 WAV 哈希、原始生成参数与转码信息见 `docs/voice-manifest.json`；快速核验：

```powershell
Get-ChildItem lib/assets/miku-*.mp3 | ForEach-Object {
  "{0} {1} {2}" -f $_.Name, $_.Length, (Get-FileHash $_.FullName -Algorithm SHA256).Hash.ToLower()
}
```

模型/素材权利归各权利方；项目不提供官方角色录音或商业档声库。


## 5. 编排、首屏起播与同步

- **编排**：`single` 六幕同一语种；`sequence` 六槽各选 `ja/en/zh`；`random` 的固定槽使用锁定语种，`?` 槽每次从语音池随机，可重复。非法旧值由 Host 归一化；上次实际结果只写浏览器本地存储用于回看。
- **唯一入口**：运行时只由 `voice.line(lang,cue)` 加载 `/dsh-startup-miku/asset/miku-${lang}-0${cue}.mp3`，固定名与白名单有源码对照测试。设置页试听共用互斥播放器，切歌不会叠音。
- **首屏起播**：开场根节点显形后，`run()` 不等用户确认就先触发第一句；`AudioContext` 创建时请求 `interactive` 延迟，首次合法手势会自动 `resume`。预加载未结束则解码完成立即播。等待用户期间第一句可以先播完；普通确认遇到仍在播的当前句，会等它自然收尾后再进入下一幕，不重启这一句。
- **同倍率不断音**：`speed` 范围 `0.5–3.0`，默认 `1.0`。滑块 `input` 实时更新并保存；档位按钮为 `0.5× / 1× / 1.5× / 2× / 3×`。播放器写同一个 `AudioBufferSourceNode.playbackRate` 的 `AudioParam`，不重建节点；原生重采样会使音高随速度变化，不做独立变调或时间拉伸，也不引入第二种声音。
- **时钟**：开场状态机、CSS 扫光/声呐/声纹/进度条与终幕全息黑胶的播放速率、暂停状态都由 `C.speed` 换算。唱片盘面以 8.4s／圈匀速绕轴心旋转，保留外圈 9s、内圈 5.4s 反向的主弧；掠光只呼吸、不旋转。它们通过 Web Animations `updatePlaybackRate()` 与语音倍率同步；暂停时盘面、掠光、仪表环、HUD 与语音一同停住，恢复后继续。`AudioContext.resume()` 异步完成时会显式释放时钟，即使终幕已无活动语音也不会锁死。全部装饰是声明式 SVG / CSS，不使用 Canvas、WebGL 或额外 rAF。浏览器输出缓冲固有延迟无法由脚本消除，验收目标是无明显音画漂移。

- **结束**：自动幕等待台词播完且达到最短停留再继续；普通确认不打断当前台词，只推进到下一幕并等它自然收句。硬跳过立即 `stop()` 并拒绝后续调度。`allowSkip:false` 同时禁用三连、长按与右上角跳过。
- **快捷键**：可确认的两幕中，`Enter` / `Space` 在 1.2 秒内连按 3 次硬跳过；按住 `Enter` / `Space` / 主按钮约 2.5 秒也硬跳过，`HOLD TO SKIP` 进度用未缩放的真实时间。普通单击只确认当前步。
- **异常隔离**：素材缺失、解码失败、音频上下文不可用时只记录诊断并静音前进，不创建替代人声，不阻断揭幕。界面采样缺失时只有界面音效可回退到 Web Audio 合成；Miku 语音不调用该合成器。`prefers-reduced-motion` 时黑胶自转、掠光呼吸、双弧及装饰环全部停止；保留静态密纹、染标、轴孔与柔光准星，文字、倍率与语音仍有效。

## 5A. 非语音界面音效（v7 恢复）

| 时机 | `sfx:"audio"`（默认） | `sfx:"synth"`（仅 Web Audio） |
|---|---|---|
| 轻点 / 方向输入 | `sfx-tick.mp3` 轻触发（增益约 0.56） | 1480 Hz 三角短音 |
| 确认 / 按键提交 | `sfx-tick.mp3` 更亮触发（约 0.86），采样缺失时双音兜底 | 1046.5 Hz + 1568 Hz 三角双音 |
| 读数节点 / 自动推进读数 | `sfx-ticks-run.mp3` 连续读数采样（约 0.5） | 五连方波短脉冲 |
| 步骤转场 | `sfx-tick.mp3` 低增益触发 | 880 Hz + 1320 Hz 正弦双音 |
| 转场气流、上升、终幕原创「初音・破晓」合成旋律 | 原版采样或缺失时 Web Audio 混合 | 纯 Web Audio 合成 |

- 启用条件：`sound:true` 且对应音量非零、AudioContext 可运行；与 `voice` 独立。关闭语音不会关闭音效，反之亦然。
- 音量：`voiceVolume` 默认 0.9，`soundVolume` 默认 0.6；设置页与预览调参台均独立可调。已运行中的 `setSfxVolume` 只调整界面音效增益，不改语音。
- 路由白名单：除 18 个 Miku 文件名外，仅允许 `sfx-tick.mp3` 与 `sfx-ticks-run.mp3`；不加载任意远程或用户音频。
- 采样仍是上游原版资源；合成音由本插件的 Web Audio 调度器现场产生，不落盘、不引入外部模型或新音频依赖。

## 6. 白屏与诊断

运行时启动前检查样式是否就绪；同步异常、初始化 Promise 被拒、推进超时等走统一 fail-open：停止音频与 RAF、移除启动根节点、解锁滚动恢复宿主界面并派发 `dsh-startup-miku:done`。Host 在启动脚本错误时立即清理并恢复页面。可在浏览器控制台筛选 `[dsh-startup-screen-miku]` 诊断；若无启动层，先确认插件版本 `1.0.0`、仅启用本插件 并无旧同名插件冲突。
