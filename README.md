# dsh-startup-screen · Miku Edition

> **DeepSeek Harness 冷启动动画的初音未来主题定制分支。**
> 原版的暖白档案底板、鲸鱼角色、版式、六幕流程和真声台词都保留；只给动画换上一套 **初音青 × 电子玫红** 的舞台灯，并加入少量真正参与互动的 Miku 元素。

[![Version](https://img.shields.io/badge/version-1.4.0--miku.1-ff4fa3)](./package.json)
[![License](https://img.shields.io/badge/license-MIT-39c5bb)](./LICENSE)

这是一个**非官方个人定制 fork**，基于 [6shenhonghong9/dsh-startup-screen](https://github.com/6shenhonghong9/dsh-startup-screen) 的上游源码（1.3.1）。不是只改说明或贴图的主题包：颜色、交互反馈、声纹和跳过逻辑都直接写在运行时代码里。

![六幕核验：初音青外环与电子玫红内环](./docs/screenshots/dark-verify.jpg)

## 视觉与互动

| 场景 | 原版保留 | Miku Edition 加入 |
|---|---|---|
| 开场黑幕 | 黑幕 + 原版 DeepSeek 鲸鱼标识、扫光 | 左下初音青 / 右上玫红的微光，标识下方声纹线与 `HATSUNE MIKU // VOCAL LINK 01` |
| 整段 HUD | 原版字体、网格、进度条、版式 | 品牌下方出现 `01 · HATSUNE MIKU · VOCAL LINK` 声纹铭牌与五柱微型电平表 |
| 访问许可 / 身份确认 | 原版两幕文案、资料卡、Enter / Space / 点击交互 | 初音青描边按钮；悬停时青→薄荷→玫红渐变掠过、深色文字、发光和 `01` 门牌；按键或点击时电平表跳动 |
| 读取权限 | 原版鲸鱼符号、点阵、右上随机 HEX 数据流 | 鲸鱼描线用主题色；HEX 流加入 `HATSUNE MIKU // VOICE BANK 01` 签名 |
| 核验通过 | 原版大白环、内弧、旋转光点与居中标题 | 原版 SVG 准星改成初音青 / 玫红双环、渐变光点和双色晕光 |
| 欢迎终幕 | 原版 `WELCOME TO` / `DEEPSEEK HARNESS` / 鲸鱼 / 欢迎语 / 故障色散与扫光 | 青 / 玫红故障重影；品牌下方新增 21 根纯 CSS 动态声波与 `HATSUNE MIKU 初音ミク · 01 // LINKED` |

声纹、电平表、声波全部由运行时的 DOM、CSS 和原版 SVG 生成：**没有新增角色立绘、背景图、字体、音频、视频或动画 GIF**。所以这里展示的 Miku 是电子歌姬式的色彩、数字 `01`、片假名签名、声纹/波形和故障美学，不是把一张初音插画盖在原动画上。

| 深色 · 互动悬停 | 深色 · 读取权限 |
|---|---|
| ![互动时按钮渐变与徽标](./docs/screenshots/dark-hover.jpg) | ![读取权限的 HUD 与 HEX 签名](./docs/screenshots/dark-read.jpg) |
| **深色 · 欢迎终幕** | **浅色 · 核验通过** |
| ![欢迎终幕的故障文字与声波](./docs/screenshots/dark-welcome.jpg) | ![暖白原版底板上的初音青与玫红](./docs/screenshots/light-verify.jpg) |

三连跳过的过程也会在左上角的铭牌上留下反馈：`ONLINE → SYNC 01 → LINK 02 → SKIP!`，微型电平表逐级点亮为青→粉。鼠标点击只触发节奏脉冲，不会冒充键盘三连。

### 三次快速按键：直接跳过后续动画

- 在**访问许可**或**身份确认**的交互阶段，连续按 **Enter** 或 **Space** 三次，每次都是独立 keydown；三次都落在 **1200 ms 滚动窗口**内，第三下立即 `requestSkip()`，直接淡出到 DSH 主界面。
- 可混按 Enter / Space，例如 `Enter → Space → Enter`。前两下照常推进，第三下才快速揭幕，不再等欢迎语、终幕或后续自动段落播完。
- 窗口是滚动的：间隔约 0.54 秒、总跨度仍在 1.2 秒内的三次输入可以跳过；过期输入会自动清出窗口，铭牌回到 `ONLINE`。
- 长按 `repeat`、带 Ctrl / Alt / Meta 的组合键、输入法组合、鼠标点击、Esc 和右上角原生 `SKIP` 都**不计数**。单击或只按一次键的流程不变。
- 关闭设置中的「允许跳过」后，快速三连也不生效；原版跳过按钮的规则不变。

> 按得够快，三下就够；不需要等语音播完。

## 安装与预览

需要 Node.js ≥ 20 与可用的 DeepSeek Harness。建议先完全退出 DSH 桌面端再安装；Windows PowerShell 示例：

```powershell
git clone https://github.com/Luo16-MIKU/dsh-startup-screen.git
cd dsh-startup-screen
# 指向本仓库的绝对路径，例如 C:\plugins\dsh-startup-screen
dsh plugin --profile desktop add link:<本仓库绝对路径>
```

普通 `dsh web` 环境把 `--profile desktop` 去掉即可。仓库未发布到 npm，安装源就是本 fork 的工作树。重启 DSH 后会在启动时播放新主题。设置页中可切换浅色 / 深色底板，强调色默认 `初音青 #39c5bb`，故障双色默认 `玫红 #ff4fa3` / `天青 #00a6c4`。

不想先装插件，也可以直接用浏览器打开 [`preview/index.html`](./preview/index.html) 看六幕动画。声音可能受浏览器自动播放策略限制，点一下页面或继续按钮后即可启用；预览不写入 DSH 配置。

### 已有旧版配置？

| 情况 | 本分支的处理 |
|---|---|
| 旧版中原封未动的橙色 `#ff7500` / 红色 `#ff3b30` / 蓝色 `#2971b8` | 首次读取时迁移为初音青 / 玫红 / 天青，并记下 `paletteRevision: 2` |
| 你自己选过的其他强调色、身份名称、编号、速度、模式等 | 不覆盖；继续使用你的设置 |
| 迁移后你又主动把强调色选回橙色 | 仍然保留，不会每次启动都被改回青色 |

升级前想保留旧观感，先备份 `~/.dsh/dsh-startup.json`。本仓库的测试只读写系统临时目录，不会碰真实配置。

## 只保留开头可交互的几段：没有视频资源

上游这份源码的定位本来就是**纯代码的启动动画**，不是视频播放器。本 fork 核对过完整工作树：

- 没有 `.mp4 / .m4v / .webm / .mov / .mkv / .avi / .flv / .wmv` 等视频文件，也没有视频播放组件、解码器、直播/壁纸功能或动态 GIF；
- 运行时不需要任何新增位图、SVG 文件或在线资源；原版鲸鱼仍是 SVG 路径，新声纹全部是 CSS；
- `lib/assets/` 中只有原版随附的 8 个 `.mp3`（台词与界面音效），未新增音源，也未删除原版的语音仪式感。静音可在设置中关闭；
- `docs/screenshots/` 里是本分支实机逐幕截图，只用于 README 静态展示，不参与安装后的启动渲染。

因此没有需要从上游删除的视频模块，也没有把视频静帧拿来当底图；本次定制没有替换原版底板。

## 验证

```powershell
npm test
```

会依次执行原版的 Host、Splash 运行时、设置面板、桌面自举四套冒烟测试，以及本分支新增的 [`test/smoke-miku.mjs`](./test/smoke-miku.mjs)。新增回归覆盖：

- 原版底板与纯代码标记仍在；仓库及运行时无视频 / 新增图片资源；
- 初音青、玫红、天青默认色与设置面板文案；
- 旧版出厂三色只迁移一次，自定义与主动选回的颜色被保留；
- 快速跳过的 3 次 / 1200 ms 参数、忽略自动重复与修饰键、鼠标不计数的静态护栏。

此外已用真实 Chromium 内核逐帧回放检查浅色 / 深色六幕、开场扫光、悬停渐变、终幕故障与声波。动态交互实测：Enter x3 在第三下即进入淡出；Space x3 与混合按键同样生效；间隔过长会过期不跳过；长按 `repeat`、Ctrl+Enter、鼠标连点、关闭「允许跳过」均不触发快进；单击仍按原版节奏推进。

## 结构

```text
lib/
  index.js         Host：默认配置、旧色迁移、注入资源
  client.js        设置面板回退配置、主题与配色文案
  splash.js        六幕运行时、Miku 色板、声纹 DOM、节奏跳过
  splash.css       原版底板 + Miku 主题覆盖层与动画
  assets/          原版 8 个 mp3，无视频
preview/index.html 独立六幕预览
test/              原版冒烟测试 + smoke-miku.mjs
docs/screenshots/  Miku Edition 实机截图
```

## 上游与许可

- 原项目与原始设计：[6shenhonghong9/dsh-startup-screen](https://github.com/6shenhonghong9/dsh-startup-screen)，原作者 **沈宏宏**。
- 本 fork：[Luo16-MIKU/dsh-startup-screen](https://github.com/Luo16-MIKU/dsh-startup-screen)，仅做非官方 Miku 主题定制，不代表上游或 Crypton Future Media 官方发布。
- 继续遵循原仓库的 [MIT License](./LICENSE)；原版台词、音效及任何初音未来相关名称/形象的权利归各自权利人所有。上游更新不会自动进入本分支，合并时请避免把定制色板和跳过逻辑覆盖掉。
