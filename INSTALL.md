# 安装、更新与排障 · dsh-startup-screen-miku 1.0.0

`dsh-startup-screen-miku` 是继承自 [dsh-startup-screen](https://github.com/6shenhonghong9/dsh-startup-screen)（MIT，原作者沈宏宏）的**独立二次开发插件**，完整继承 / 改动 / 素材声明见 [NOTICE.md](NOTICE.md)。首个独立版本 `1.0.0` 派生自 fork 阶段的 Miku Edition `1.9.0-miku.1`。

## 安装 / 更新

```powershell
git clone https://github.com/Luo16-MIKU/dsh-startup-screen.git dsh-startup-screen-miku
cd dsh-startup-screen-miku
# 使用能启动当前 DSH Desktop 的 CLI；桌面端建议先完整退出
dsh plugin --profile desktop add link:<仓库绝对路径>\dsh-startup-screen-miku
```

已有克隆则 `git pull` 后**完全退出并重新启动宿主**。仅刷新页面可能仍加载旧客户端 bundle。仓库名与 git remote 以当前 fork 为准。

从旧包名 `dsh-startup-screen`（fork 阶段）迁移：先 `dsh plugin --profile desktop remove dsh-startup-screen`，再按上面命令安装新包名。本插件与上游 `dsh-startup-screen` 使用不同的插件 id、路由 `/dsh-startup-miku/*`、配置文件 `dsh-startup-miku.json` 与独立运行时命名空间，可以并列安装；但两者都是启动覆盖层，请只启用其中一个。新配置不存在时只读回退到旧配置 `~/.dsh/dsh-startup.json`，保存始终写入 `~/.dsh/dsh-startup-miku.json`。Node.js 仅用于测试/预览，运行时由 DSH 提供环境。

## 验证（1.0.0）

1. 设置 → 启动动画 · Miku Edition 应有三组独立控制：Miku 语音、界面音效（非语音）、播放/交互；还可切换主题、界面语言、身份、颜色。
2. 保存后完全退出再启动：首屏界面显形即开口；按键/确认可听到界面提示音，终幕有和弦；关闭 Miku 语音不影响提示音，关闭界面音效不影响 Miku。
3. 左下 `SYNC TEMPO` 实时变速但不断音；终幕内粉外青双弧与半径内的刻度盘、数据梳环、双色相位光迹、呼吸微环按同倍率旋转，并在暂歇时停下，不再有外扩巨型缎带遮挡。
4. `npm run preview` 打开实时预览：右侧调参台与设置面板镜像同一草稿；逐项试主题、倍率、语言、身份、语音、音效后重新播放，应全部生效。
5. `npm test` 完全离线，含 Host、运行时、客户端、预览 HTTP、桌面启动与 Miku 专项，不会改写实际用户配置。

## 白屏 / 无声排障

- 浏览器控制台筛选 `[dsh-startup-screen-miku]`；先确认客户端版本 `1.0.0`，且没有同时启用其他启动动画插件。确认本地链接插件目录是更新后的仓库；必要时关闭宿主进程后重启。
- 样式/初始化异常会 fail-open 移除覆盖层；若设置页已启用但仍白屏，先禁用其他启动动画插件并保留控制台堆栈。
- 有动画但无人声：检查「启用 Miku 语音」、`voiceVolume` 非零、系统输出未静音；浏览器自动播放策略可能要求首次按键/点击解锁。18 条母带随包，无网不应导致缺失。
- 无人声但有按键/转场声属于正常分层：检查语音开关而非界面音效开关。反过来终幕只有人声没有原创旋律/和弦，请检查「启用界面音效」及 `sfx:"audio"|"synth"`。
- 想临时停用：设置中关闭启用，或 `dsh plugin --profile desktop remove dsh-startup-screen-miku`。
- 预览若无声，用 `npm run preview` 的 HTTP 地址，不要依赖 `file://` 的音频权限；预览草稿绝不写真实设置。
