# 来源与二次开发声明 / NOTICE

**dsh-startup-screen-miku**（Miku Edition）是**独立的二次开发插件**（derivative work），不是 [dsh-startup-screen](https://github.com/6shenhonghong9/dsh-startup-screen) 的官方版本，也不代表原作者发布、维护或背书。

## 继承关系

| 层级 | 项目 | 作者 / 维护者 | 说明 |
|---|---|---|---|
| 上游 | [dsh-startup-screen](https://github.com/6shenhonghong9/dsh-startup-screen) | 沈宏宏（LeeRolling） | 六幕开机流程与交互结构、暖白 / 暗夜档案底板、鲸鱼线稿与准星排版、设置页与 Host 路由骨架、fail-open 防护思路 |
| Fork 阶段 | [Luo16-MIKU/dsh-startup-screen](https://github.com/Luo16-MIKU/dsh-startup-screen) | 三九感冒绫（Luo16-MIKU） | 自上游提交 `872ae01` 起加入初音未来主题、Miku RVC 语音、同步变速、独立界面音效、全息黑胶终幕与预览工作台，演进至 `1.9.0-miku.1` |
| 本插件 | **[dsh-startup-screen-miku](https://github.com/Luo16-MIKU/dsh-startup-screen-miku)** | 三九感冒绫（Luo16-MIKU） | 在 Miku Edition 基础上整理为独立插件：独立包名 / 插件 id / 路由 / 配置 / 运行时命名空间，首个独立版本 `1.0.0` |

git 历史完整保留上游与 fork 阶段提交。

## 许可

沿用上游 **MIT License**，完整文本见 [LICENSE](LICENSE)：

- 原始版权声明 `Copyright (c) 2026 沈宏宏` 依 MIT 许可完整保留。
- 二次开发与独立插件化部分版权归 三九感冒绫（Luo16-MIKU）所有。
- MIT 许可允许使用、复制、修改、合并、发布、分发、再许可及销售，但须在所有副本或重要部分中保留版权声明与许可声明。

## 继承与二次开发边界

保留的上游成果：六幕流程与交互结构、暖白 / 暗夜底板、DeepSeek 鲸鱼标识、准星与 HUD 排版、`settings.section` 注册与 `cordis.patch.yml` 挂载方式、fail-open 揭幕思路，以及原版非语音提示采样 `lib/assets/sfx-tick.mp3`、`lib/assets/sfx-ticks-run.mp3`。

Miku Edition 重写 / 扩展部分：初音青 × 绯红双主题（`#39c5bb` / `#ff4fa3` / `#00a6c4`）；始终不透明底板；18 条三语 Miku RVC 语音母带与编排 / 试听；统一时基与 `0.5×–3.0×` 实时变速；独立界面音效与终幕旋律；全息黑胶终幕及透明度 / 线条透明度 / 转速 / 唱纹 / 掠光 / 辉光设置；零依赖本地预览工作台。

独立命名空间：包名 / 插件 id `dsh-startup-screen-miku`，路由 `/dsh-startup-miku/*`，配置 `dsh-startup-miku.json`（只读回退旧 `dsh-startup.json`），全局对象 `__DSH_STARTUP_MIKU_*`，根节点 `#dsh-startup-miku-root`，CSS 前缀 `dsm-`，设置面板样式前缀 `__dssm_`，存储键前缀 `dsh-startup-screen-miku:`。与上游可并列安装，但两者都是启动覆盖层，请只启用其中一个。

## 语音、角色与第三方素材

- 18 条 Miku 语音母带由公开的 `John6666/mikuTTS`（Hugging Face Space）远程推理生成的社区 RVC 模型产出，属非官方 Miku 风格近似，不是官方声库、官方声优或角色演唱母带；详见 [docs/VOICE.md](docs/VOICE.md) 与 [docs/voice-manifest.json](docs/voice-manifest.json)。
- 初音未来（Hatsune Miku）的角色、名称与形象相关权利归 Crypton Future Media, Inc. 等权利方所有。本项目为非官方同人二次开发，不随附任何官方角色录音、官方声库或商业素材，也不代表权利方立场。
- 界面采样 `sfx-tick.mp3`、`sfx-ticks-run.mp3` 来自上游项目；其余界面音效与终幕旋律由运行时 Web Audio 合成，不落盘。
- `docs/screenshots/` 截图仅用于展示本插件界面。

问题请反馈到本插件维护者（Luo16-MIKU）的 [独立仓库 issue 区](https://github.com/Luo16-MIKU/dsh-startup-screen-miku/issues)，而非上游 `dsh-startup-screen` issue 区。
