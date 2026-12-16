# dsh-startup-screen · Miku Edition

> **DeepSeek Harness 冷启动动画的初音未来主题定制分支。**
> 原版的暖白档案底板、鲸鱼角色、六幕流程与交互节奏都保留；换上 **初音青 × 电子玫红** 的舞台灯，加入少量真正参与互动的 Miku 元素，并把六句开场台词重调成 **电子歌姬式的机械音**。

[![Version](https://img.shields.io/badge/version-1.4.0--miku.4-ff4fa3)](./package.json)
[![License](https://img.shields.io/badge/license-MIT-39c5bb)](./LICENSE)

这是一个**非官方个人定制 fork**，基于 [6shenhonghong9/dsh-startup-screen](https://github.com/6shenhonghong9/dsh-startup-screen) 的上游源码（1.3.1）。颜色、动效、交互反馈、三连跳过和声纹都写在运行时里；机械声库是 lib/assets/ 内实际可播放的 MP3，不是只改说明或贴图。

![欢迎终幕：故障重影、初音色声波与 Miku 签名](./docs/screenshots/dark-welcome.png)

## 视觉与互动：只加元素，不换底板

默认仍是上游的**浅色暖白档案底板**，可切到深色；没有新增角色立绘、背景图、字体、贴纸、动画 GIF 或视频，也没有自绘一个新角色来替换原版鲸鱼。Miku 只以配色、数字 01、初音ミク文字签名、声纹与音符粒子出现。

| 场景 | 原版保留 | Miku Edition 加入 |
|---|---|---|
| 开场黑幕 | 黑幕 + 原版 DeepSeek 鲸鱼标识、扫光 | 青 / 粉微光、标识下方声纹线与 HATSUNE MIKU // VOCAL LINK 01 |
| 整段 HUD | 原版字体、网格、进度条、版式 | 品牌旁常驻 01 · HATSUNE MIKU · VOCAL LINK 声纹铭牌和微型电平表 |
| 整段背景层 | 原版暖白 / 暗夜底板与纵向版式线 | 少量低对比度的 01、39、♪、♫、✦ 字符缓缓上浮；只在当前启动层内，不进入聊天，不是壁纸 |
| 访问许可 / 身份确认 | 原版两幕文案、资料卡、Enter / Space / 点击交互 | 青色描边按钮；悬停时青→薄荷→玫红渐变流过、01 门牌点亮；按键或点击时电平表跳动、按钮旁溅出音符火花，三圈声呐环从中央向外扩散 |
| 接收访问需求 / 读取权限 | 原版鲸鱼符号、点阵、右上 HEX 数据流 | 鲸鱼描线用主题色；HEX 流加入 HATSUNE MIKU // VOICE BANK 01；进度条带流动的青粉高光 |
| 核验通过 | 原版大环、内弧、旋转光点与居中标题 | 大环 / 内弧改为青与玫红，叠加细声呐环、渐变光点和双色晕光 |
| 欢迎终幕 | 原版 WELCOME TO / DEEPSEEK HARNESS / 鲸鱼 / 欢迎语 / 故障色散 | 青 / 粉故障重影；品牌下方新增 21 根纯 CSS 动态声波与 HATSUNE MIKU 初音ミク · 01 // LINKED |

动效全部由原版 DOM、CSS、SVG 和少量运行时代码生成。新增 CSS 有八组关键帧，并保留 prefers-reduced-motion 降级；新增的声呐、火花、音符只在启动遮罩内播放，揭幕时会随遮罩一起消失。

| 深色 · 悬停按钮 | 深色 · 互动后的字符粒子与声纹铭牌 |
|---|---|
| ![互动时按钮渐变与 01 徽标](./docs/screenshots/dark-hover.jpg) | ![访问许可页的初音青舞台灯](./docs/screenshots/dark-grant.png) |
| **浅色 · 暖白原版的声呐舞台** | **深色 · 欢迎终幕** |
| ![暖白底板并未替换，只是叠加 Miku 色彩与声呐](./docs/screenshots/light-identity.png) | ![故障欢迎语、初音青与玫红声波](./docs/screenshots/dark-welcome.png) |

> 截图来自本地真实 Chromium 回放；静态图只作展示，不参与安装后的启动渲染。

## 初音式机械音

默认开启内置机械声库（voiceSource: "asset"，voice: true）。六句仍是原来的日语开场白，但已经重新调声，不再是原先的自然女声 + 轻合唱，也不是把你系统里的 TTS 换个标签：

- 音高先量化到半音格并整体提亮；再以**带限锯齿波喉音载波**替换元音段的谐波相位，保留原辅音的气声与齿音，让声音带出电子歌姬明亮、略硬、带金属感的合成唱歌质感。
- 叠加延迟进入的轻微颤音、三路失谐合唱与周期性电平颤动；之后做谐波激励、EQ 提亮与软限幅，得到更接近合成器的音色。
- 这是本项目从六句既有日语合成语音出发、用自写 DSP 调出的 **非官方 Miku 风格近似声库**；没有使用也不包含官方音频、Crypton 官方语音库、游戏或动漫采样，不是官方初音未来声线克隆。机械声库以 24 kHz / 单声道 / 96 kbps MP3 交付；详细参数见 [docs/VOICE.md](./docs/VOICE.md)，也可直接播放 [六句连播试听](./docs/voice-preview.mp3)（文档专用混音，13.07 秒）。

| 幕 | 日语台词 | 中文意思 |
|---|---|---|
| 1 | アクセス許可、承認してね！ | 请批准访问许可哦！ |
| 2 | アイディー、確認中！ | 正在核对身份！ |
| 3 | リクエスト、受信！ | 已收到请求！ |
| 4 | 権限、スキャン中！ | 权限扫描中！ |
| 5 | 認証完了、オールグリーン！ | 认证完成，全部通过！ |
| 6 | リンク完了！ようこそ、セッションへ。わたしと歌おうね！ | 连接完成！欢迎来到会话。和我一起歌唱吧！ |

语音开始时底部电平柱点亮，播完或被跳过时熄灭。设置页可选「系统 TTS（备用 · 非 Miku）」回到系统的朗读声；关闭语音或静音则只保留视觉和两个原版界面提示音。三连跳过会立即停掉正在播放的内置语音，不会在揭幕后继续响。

## 三次快速按键：直接进入主界面

- 只在**访问许可**或**身份确认**两段等待交互的阶段计数。每次都是独立 keydown，三次都落在 **1200 ms 滚动窗口**内，第三下立即 requestSkip()，淡出到 DSH 主界面，不等欢迎终幕和后续自动段落播完。
- 可以混按 Enter / Space；前两下照常推进，第三下触发快速揭幕。鼠标点击照常操作，但只触发视觉脉冲，不会冒充键盘计数凑满三连。
- 长按 repeat、Ctrl / Alt / Meta 组合键、输入法组合、Esc、右键原生 SKIP 都不计数；只按一次或节奏不够快时按原流程播放。关闭设置中的「允许跳过」后，快速三连也不生效。
- 左上铭牌实时反馈 ONLINE → SYNC 01 → LINK 02 → SKIP!，微型电平表随每次节奏脉冲变化；过期输入自动清出窗口。

## 安装与预览

需要 Node.js ≥ 20 与可用的 DeepSeek Harness。建议先完全退出 DSH 桌面端再安装；Windows PowerShell 示例：

```powershell
git clone https://github.com/Luo16-MIKU/dsh-startup-screen.git
cd dsh-startup-screen
# 指向本仓库的绝对路径，例如 C:\plugins\dsh-startup-screen
dsh plugin --profile desktop add link:<本仓库绝对路径>
```

普通 dsh web 环境去掉 --profile desktop。仓库未发布到 npm，安装源就是本 fork 的工作树。重启 DSH 后会在启动时播放。设置页可切换浅色 / 深色底板，强调色默认 初音青 #39c5bb，故障双色默认 玫红 #ff4fa3 / 天青 #00a6c4；内置机械声库是默认语音来源。

不想先装插件，也可以直接用浏览器打开 [preview/index.html](./preview/index.html) 看六幕动画。声音受浏览器自动播放策略限制时，按一次页面或继续按钮后启用；也可以在设置中切换声库。预览不写入 DSH 配置。

### 已有旧版配置？

| 情况 | 本分支的处理 |
|---|---|
| 旧版中原封未动的橙色 #ff7500 / 红色 #ff3b30 / 蓝色 #2971b8 | 首次读取时迁移为初音青 / 玫红 / 天青，并记下 paletteRevision: 2 |
| 你自己选过的其他强调色、身份名称、编号、速度、模式等 | 不覆盖；继续使用你的设置 |
| 迁移后你又主动把强调色选回橙色 | 仍然保留，不会每次启动都被改回青色 |
| 旧配置没有机械声库字段 | 新版本沿用统一默认：voice: true、voiceSource: "asset" |

升级前想保留旧观感，先备份 ~/.dsh/dsh-startup.json。本仓库测试只读写系统临时目录，不碰真实配置。

## 只保留开头可交互的几段：没有视频资源

上游这份源码本来就是纯代码的启动动画，不是视频播放器。本 fork 核对过完整工作树：

- 没有 .mp4 / .m4v / .webm / .mov / .mkv / .avi / .flv / .wmv 等视频资源，也没有视频播放组件、解码器、直播 / 壁纸功能或动态 GIF；没有需要从上游删掉的视频模块。
- 运行时不需要新增位图、外链字体、在线资源或额外的角色插画。原版鲸鱼仍是 SVG 路径，Miku 铭牌、粒子、声呐、火花、声波都是 DOM + CSS。
- lib/assets/ 中仍只有 8 个内置 MP3：line-1..6.mp3 是重新合成后的六句初音式机械语音，sfx-tick.mp3 与 sfx-ticks-run.mp3 是未改动的原版界面音效。没有新增视频、背景或额外音乐素材。
- docs/screenshots/ 的静态图只用于 README，不参与安装后的启动渲染。没有替换原版底板，也没有绘制新的底图。

## 验证

```powershell
npm test
```

依次执行上游及本分支的冒烟测试。test/smoke-miku.mjs 额外覆盖：

- 原版底板、鲸鱼与纯代码边界仍在；仓库及运行时没有视频 / GIF / 新增图片资源；素材仍只有 8 个 MP3。
- 初音青、玫红、天青默认色、旧版三色一次迁移、自定义颜色保留；启动底板不透明。
- 字符粒子、声呐环、互动火花、七柱开场声纹、21 柱终幕声波及其关键帧；prefers-reduced-motion 降级仍在。
- 快速跳过固定为 3 次 / 1200 ms 滑动窗口，自动重复、修饰键和鼠标不计数，关闭跳过开关后失效。
- 默认使用内置机械声库而非系统 TTS；设置页标注了备用 TTS 不是 Miku；播放登记可取消，跳过 / 揭幕 / dispose 会停止缓冲声源并熄灭电平柱。

另外用真实 Chromium 内核逐帧回放检查了浅色 / 深色六幕、悬停、声呐、字符粒子与终幕声波；用本地 HTTP 实测六句机械语音均被解码并自然播完，无 TTS 回落，三连在第三次输入时直接淡出并取消正在播放的语音。音频分析验证重新编码后可正常解码、音高落在目标半音附近、谐波高频能量较原始语音明显提高；**音色听感建议在有扬声器的环境试听 [line-6.mp3](./lib/assets/line-6.mp3)**。

## 结构

```text
lib/
  index.js         Host：默认配置、旧色迁移、资源注入
  client.js        设置面板回退配置、Miku 主题 / 声库文案
  splash.js        六幕运行时、Miku 色板、粒子 / 声呐 / 火花、三连跳过、声源登记
  splash.css       原版底板 + Miku 覆盖层与八组新关键帧
  assets/          6 句机械调声的日语台词 + 2 个原版界面音效
docs/VOICE.md      机械声库的四层处理流程、参数、试听与关闭方法
preview/index.html 独立六幕预览
test/              上游冒烟测试 + smoke-miku.mjs（Miku Edition 回归）
```

## 上游与许可

- 原项目与原始设计：[6shenhonghong9/dsh-startup-screen](https://github.com/6shenhonghong9/dsh-startup-screen)，原作者 **沈宏宏**。
- 本 fork：[Luo16-MIKU/dsh-startup-screen](https://github.com/Luo16-MIKU/dsh-startup-screen)，仅作非官方 Miku 主题定制，不代表上游或 Crypton Future Media 官方发布。
- 继续遵循原仓库的 [MIT License](./LICENSE)；原版台词文本、原版界面音效及初音未来相关名称归各自权利人。机械声库是本分支自写的非官方合成近似，不包含官方声库、采样或商业秘密。