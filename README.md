# dsh-startup-screen-miku · Miku Edition

> 给 DeepSeek Harness 的六幕开机流程，加入初音未来的数字舞台。
> **只做开头可交互的几段**：保留上游暖白/暗夜档案底板、鲸鱼线稿、排版与仪式感；不使用视频、人物贴图或壁纸。

## 来源与二次开发声明

- **独立二次开发插件**：本插件包名 / 插件 id 为 `dsh-startup-screen-miku`，是基于上游 [dsh-startup-screen](https://github.com/6shenhonghong9/dsh-startup-screen)（作者：沈宏宏 / LeeRolling，**MIT License**）的二次开发作品，不是上游官方版本，与上游无隶属或背书关系。
- **演进路径**：上游提交 `872ae01` → fork [Luo16-MIKU/dsh-startup-screen](https://github.com/Luo16-MIKU/dsh-startup-screen) 的 Miku Edition（`1.9.0-miku.1`）→ 本独立插件 `dsh-startup-screen-miku`。
- **署名与许可**：沿用 MIT 许可，[LICENSE](LICENSE) 完整保留原作者版权声明 `Copyright (c) 2026 沈宏宏`，并补充二次开发部分版权 `Copyright (c) 2026 三九感冒绫 (Luo16-MIKU)`。
- **继承与改动清单**：上游保留内容、Miku Edition 重写内容、语音 / 角色 / 第三方素材声明详见 [NOTICE.md](NOTICE.md)。

![v1.9 全息黑胶实时预览：密纹唱片、双色唱标与实时调参台](docs/screenshots/dark-vinyl.jpg)

**当前版本 `1.0.0`**（首个独立插件版本，派生自 Miku Edition `1.9.0-miku.1`）

- **语音只来自 Miku**：18 条随包的 `mikuTTS` RVC 推理母带（日 / 英 / 中各六句）是唯一人类语音。不包含浏览器 TTS、电影旁白或其他回退人声。原版 `sfx-tick.mp3`、`sfx-ticks-run.mp3` 与 Web Audio 合成器只负责**非语音**的按键、确认、读数、转场和终幕氛围音效。
- **实时同步变速**：开场左下角 `SYNC TEMPO` 支持 `0.50×–3.00×`，默认 `1.00×`；可拖滑块或点 `0.5× / 1× / 1.5× / 2× / 3×`。正在播放的语音只改 `AudioSource.playbackRate` / `AudioParam`，不重建、不重启。字幕、进度、CSS/SVG 动画（含全息准星各层）共用同一时基与倍率并随语音播放状态同步暂停或继续；界面提示音和终幕旋律独立由「界面音效」开关与音量控制。
- **首屏即开口**：界面开始显形就调用首句播放。受浏览器自动播放策略限制时，第一次按键/点击会解锁语音；已在播放的句子不会被普通单击抢断，确认计数等它自然收句后推进。此前的第一幕黑色过场已删除，不再先等一整段动画。
- **全息黑胶终幕（v1.9）**：最后几个圆圈升级为一张由运行时代码现场绘制的唱片。盘面有 **31 道同心密纹**，深色主题是带银青反光的烟熏全息黑胶，暖白主题是通透的薄荷／珠光胶片；`r64` 双色渐变唱标上保留青粉印字弧，中央 `r8.2 / r4.1` 轴孔像一枚微型准星。整张唱片绕轴心以 **8.4 秒／圈**匀速旋转，原外青内粉双主弧保留 **9 秒／5.4 秒**反向相位，`r136` 数据梳环、`r158` 刻度盘与 `HATSUNE MIKU // 01`、`VOCAL SYNTH // 39` 环标共同转动。掠光来自盘面 `::before` 的径向掩模与锥形渐变，只做 5.6 秒的克制动效呼吸，不进行越界拖尾、3D 透视或大面积粒子。全部是声明式 SVG / CSS，不创建 Canvas、WebGL 或额外 rAF。
- **全流程科技感**：启动鲸标背后有青粉双色相位环；底板微电路点阵缓慢漂移；进入 BOOT、六幕或 WELCOME 时 HUD 扫描光栅纵向巡场；标题有薄青粉灯边、分隔线有流动数据包、欢迎光盒与小鲸徽标有克制的全息呼吸。仍是纯 DOM / CSS / SVG，不新增图片、视频或在线字体。
- **交互与氛围**：普通 `Enter` / `Space` / 点击确认；可长按主按钮或 `Enter` / `Space` 约 **2.5 秒**（真实时间）或快速三连硬跳过并停止当前语音。按键有轻点声，确认有声码，读数节点有连续采样音，转场有气流与上扬，终幕播放原创上行的「初音・破晓」合成旋律（Am(add9) → Fmaj7 → C(add9) 及高音星屑）。语音音量和界面音效音量互相独立。

| 实时同步变速 · 全息黑胶终幕 | 暖白档案 · 同一运行时钟 |
|---|---|
| ![深色调参台](docs/screenshots/preview-dark-console.jpg) | ![暖白调参台](docs/screenshots/preview-light-console.jpg) |

## 实时预览工作台（v7 重构，v8 精修，v9 黑胶实时预览）

```powershell
npm run preview          # 零依赖本地服务器，仅在 127.0.0.1 监听并自动打开浏览器
```

右侧「实时预览 · 调参台」与设置面板镜像同一份草稿。v6 预览中部分设置无效的根因是旧预览内联脚本与新运行时的字段/控制流脱节；本版将预览重写为独立的 `preview.js`、`preview.css`，并由测试守护：

- **每个设置真的可调**：预览草稿覆盖全部 25 个运行时字段；可编辑项包括主题（暗夜霓虹/暖白档案）、同步倍率、界面语言、身份名称/编号/权限等级、Miku 语音开关/音量/编排/随机池、**界面音效开关/音量/实现**、颜色与强调色、允许跳过等。
- **即时通道**：拖动倍率、语音音量、界面音效音量直接调用运行中的 `setTempo` / `setVoiceVolume` / `setSfxVolume`，正在播放的语音不会重播；其他参数改的是草稿，点击「重新播放」或「保存并预览」按当前草稿应用并重播。
- **双面板镜像**：右侧调参台和「设置面板预览」弹窗共享同一草稿；未保存草稿会在重播之间保留；取消弹窗只回滚弹窗内未保存的修改；「恢复默认」重置并重播。
- **首屏可见**：预览容器直接嵌入生产 `lib/splash.js`、`lib/splash.css` 与原版素材，不再维护一套过期动画副本；预览服务器的配置写入只返回 `preview:true,persisted:false`，绝不落盘真实 DSH 设置。
- **不遮挡舞台**：宽桌面下右侧停靠让出 400px，标题、HUD 准星与日志在剩余舞台中居中且不被裁切；窄屏回落底部滚动面板；收起/纯净欣赏恢复全宽。

![预览内嵌设置面板](docs/screenshots/preview-settings.jpg)

## 声音设计：人声与界面音效分层

| 层 | 内容 | 开关 / 音量 | 说明 |
|---|---|---|---|
| Miku 语音 | `lib/assets/miku-{ja,en,zh}-{01..06}.mp3` | 设置中的「启用 Miku 语音」/ `voice`、`voiceVolume` | 唯一人声；首次显形即播，关掉即全程静音，没有其他 TTS 回退 |
| 界面提示与氛围 | 原版 `sfx-tick.mp3`、`sfx-ticks-run.mp3` + 运行时 Web Audio 合成 | 设置中独立的「界面音效」/ `sound`、`soundVolume`、`sfx` | 非语音；`audio` 模式优先原版采样，缺少文件或失败时由合成器兜底；`synth` 模式仅合成 |

提示音是刻意保留的第二层氛围，不与 Miku 台词混为一个开关。旧配置的 `sound` / `soundVolume` / `sfx` 重新生效；旧的系统 TTS 与 `voiceSource` 字段仍不会恢复。详细来源和许可见 [docs/VOICE.md](docs/VOICE.md)。

## 全部可自定义选项

设置 → 启动动画 · Miku Edition：

| 分组 | 选项 | 行为 |
|---|---|---|
| 播放 | 启用、播放时机、速度倍率 | `session / daily / always`；初始速度 `0.5–3.0×`，开场后可在 `SYNC TEMPO` 实时调整 |
| Miku 语音 | 启用语音、试听、音量、编排 | 18 条母带、3 种语种；单一语言、自定义六句或随机池 + 固定槽位；试听只播 Miku 首句 |
| 界面音效（非语音） | 启用提示与氛围音效、音量、实现 | 独立于语音；`audio`=原版采样优先 + WebAudio 补充；`synth`=纯 Web Audio |
| 动画显示语言 | `zh` / `en` / `ja` | 只改画面文案，与配音语种独立 |
| 身份与界面 | 名称、编号、权限等级、主题、自定义色 | 浅色暖白 / 深色暗夜；初音青、绯红、天青可改 |
| 交互 | 要求按钮确认、允许跳过 | 跳过开关同时管控 Esc/Skip、三连、长按；启动底板始终不透明，旧玻璃开关被强制关闭 |

## 安装、更新与开发

要求 Node.js ≥ 20。本插件未发布 npm 包，使用 git 链接安装：

```powershell
git clone https://github.com/Luo16-MIKU/dsh-startup-screen.git dsh-startup-screen-miku
# 若 dsh 不在 PATH，请用 DeepSeek Harness 自带 CLI；桌面端建议先完全退出
dsh plugin --profile desktop add link:<仓库绝对路径>\dsh-startup-screen-miku
# 更新已有链接安装：拉取后重启 DeepSeek Harness → 设置 → 启动动画 · Miku Edition
git pull
```

从旧包名 `dsh-startup-screen`（fork 阶段）迁移：先 `dsh plugin --profile desktop remove dsh-startup-screen` 再按上面命令安装；首次读取会自动沿用旧配置 `~/.dsh/dsh-startup.json`，保存后写入新路径 `~/.dsh/dsh-startup-miku.json`。本插件与上游 `dsh-startup-screen` 使用独立插件 id、路由、配置与运行时命名空间，可以并列安装；但两者都是启动覆盖层，请只启用其中一个。更新本地插件后请**完全退出再启动桌面端**，只刷新页面不能清除旧客户端模块。诊断见 [INSTALL.md](INSTALL.md)、[DESKTOP.md](DESKTOP.md)；预览亦可直接 `npm run preview`（或上游兼容的 `打开预览.cmd`）。

## 配置示例

```jsonc
{
  "enabled": true,
  "mode": "session",
  "theme": "dark",
  "speed": 1.0,                    // 0.5–3.0，开场实时调后可用预览/设置保存
  "requireInteraction": true,
  "allowSkip": true,
  "voice": true,                   // 唯一人声：随包 Miku RVC 母带
  "voiceVolume": 0.9,
  "voicePlayback": "single",       // single | sequence | random
  "voiceLanguage": "ja",           // single 使用
  "voiceSequence": ["ja", "zh", "en", "ja", "zh", "en"],
  "voiceRandomSlots": ["ja", "zh", "en", "?", "?", "?"],
  "voicePool": ["ja", "en", "zh"],
  "sound": true,                   // 非语音界面提示音与终幕氛围
  "soundVolume": 0.6,              // 独立于 voiceVolume
  "sfx": "audio",                  // audio=原版采样优先+合成兜底 | synth=纯合成
  "displayLang": "zh",             // zh | en | ja，只影响画面文字
  "identity": "JOYCE MOORE",
  "identityId": "0087",
  "accessLevel": "3",
  "accent": "#39c5bb",
  "glitchA": "#ff4fa3",
  "glitchB": "#00a6c4"
}
```

配置存于 `~/.dsh/dsh-startup-miku.json`（或 `$DSH_HOME/dsh-startup-miku.json`）；新文件不存在时只读回退到改名前的 `dsh-startup.json`，保存始终写入新文件。Host 对枚举、数组长度、语种、颜色和数值区间做白名单归一化；语音素材路由只放行 18 个 Miku 固定名及 2 个原版界面音效名；路由前缀为 `/dsh-startup-miku`，根节点为 `#dsh-startup-miku-root`。字段细节见 [AUDIO-FIELDS.md](AUDIO-FIELDS.md)。

## 架构与同步时钟

| 文件 | 职责 |
|---|---|
| `lib/index.js` | Host 默认值、白名单校验、18+2 音频素材路由、旧配置路径回退读取、HTTP 配置/完成接口 |
| `lib/client.js` | DSH 设置页、Miku 语音编排预览、独立音效分组、试听 |
| `lib/splash.js` | 六幕运行时：共享时钟、Web Audio、实时变速、界面音效合成/采样、原创终幕旋律、首屏播放、长按/三连、全息黑胶盘面／密纹／唱标与仪表生成、fail-open |
| `lib/splash.css` | 初音青×绯红双主题、微电路底板、相位环、扫描光栅、数据包、全息黑胶双主题材质与掠光、仪表环与 reduced motion |
| `lib/assets/` | 18 条 Miku RVC 母带 + 2 条原版界面提示采样；无视频素材 |
| `preview/` | 零依赖本地服务器、调参台、设置面板镜像、钉扎素材加载真实运行时 |

统一时基位于 `lib/splash.js` 的 `clock`：倍率修改后，时钟相位与当前语音位置对齐，后续预测使用同一倍率。`syncAnimations()` 通过 Web Animations 的 `updatePlaybackRate()` 同步 CSS / SVG 动画的倍率与暂停状态，覆盖黑胶盘面 8.4 秒自转、掠光 5.6 秒呼吸、原主弧 9 秒／5.4 秒反向相位，以及刻度盘、数据环与 HUD 灯效。语音的 `pause()`／`resume()` 走音频时钟；`AudioContext.resume()` 是异步的，恢复完成后会显式释放挂起，因此终幕没有活动语音时也不会把统一时钟锁在暂停态。全部装饰由浏览器合成器处理，不创建 Canvas、WebGL 或额外 rAF；终幕不使用伸出盘面的巨型缎带、3D 轨道或遮挡 HUD 的粒子。

## 白屏修复说明

旧流程中可能出现脚本未就绪即展示、样式表加载失败、初始化异常或后台节流久等。v7 的双侧护栏：

1. Host 在样式 `onerror` 时不展示；运行时检查关键节点/方法存在后才启动。
2. 初始化同步异常、Promise 拒绝、首段播放或推进超时统一 fail-open：停止音频/RAF、移除 `#dsh-startup-miku-root`、解锁 `html/body`、派发 `dsh-startup-miku:done`。
3. 心跳看门狗可识别推进停滞；音频解码失败只影响该声源，不回退其他 TTS，也不阻断揭幕。
4. 完成路径清理监听、定时器、AudioContext 与覆盖层。预览有独立错误状态；失败不会写真实设置。

## 自测

```powershell
npm test                    # Host / 运行时 / 设置面板 / 预览服务器 / 桌面自举 / Miku 专项
npm run preview             # 人工验收调参台；终端会打印 127.0.0.1 地址
git status --short
```

`npm test` 完全离线，不改真实 `~/.dsh` 配置，不访问 TTS。人工验收：

1. 打开预览：右侧调参台应显示主题、倍率、界面语言、身份、Miku 语音、界面音效全部可编辑；切换主题/身份/界面语言后点「重新播放」应生效。
2. 在语音播放时拖倍率、语音音量、界面音效音量：读数即时变化，不重启当前句；语音时长随倍率缩短/延长，HUD 准星、字幕与扫描节奏同步。
3. 打开「设置面板预览」改倍率/主题/关闭 Miku 语音，保存并预览应立即重播；再取消应回滚未保存值；「恢复默认」应即时复位并重播。
4. 在预览底部收起/纯净欣赏再展开：舞台恢复全宽；关闭静音按钮后语音静音；关闭界面音效后按键与终幕无声但 Miku 仍正常播报。
5. 听按键轻点、确认双音、读数采样、转场气流、读数连续采样及终幕原创「初音・破晓」旋律；把界面音效切为 `synth` 后重播，提示与氛围仍由合成器提供。
6. 第一幕界面显形即应开始首句；普通确认不抢断当前句，三连与长按约 2.5 秒可立即揭幕并止声。
7. 系统开启减少动态效果后重开：网格漂移、扫描光栅、相位环、数据包、欢迎灯效与黑胶自转／掠光呼吸全部静止或隐藏；黑胶保留静态密纹、染标、轴孔与低对比 HUD，文字、语音与倍率仍可用。

工程回归包括真实 Chromium 无头 CDP、预览 HTTP 测试及静态契约；开发脚本不随插件运行。详细测试输出与提交记录见仓库历史。
