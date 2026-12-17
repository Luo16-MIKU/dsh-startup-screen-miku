# 来源与二次开发声明 / NOTICE

**dsh-startup-screen-miku**（Miku Edition）是一个**独立的二次开发插件**（derivative work），不是 [dsh-startup-screen](https://github.com/6shenhonghong9/dsh-startup-screen) 的官方版本，也不代表原作者发布、维护或背书。

## 继承关系

| 层级 | 项目 | 作者 / 维护者 | 说明 |
|---|---|---|---|
| 上游 | [dsh-startup-screen](https://github.com/6shenhonghong9/dsh-startup-screen) | 沈宏宏（LeeRolling） | 六幕可交互开机动画、暖白 / 暗夜档案底板、鲸鱼线稿与准星排版、设置页与 Host 路由骨架、白屏 fail-open 防护思路 |
| Fork 阶段 | [Luo16-MIKU/dsh-startup-screen](https://github.com/Luo16-MIKU/dsh-startup-screen) | 三九感冒绫（Luo16-MIKU） | 自上游提交 `872ae01` 起加入初音未来主题、Miku RVC 语音、同步变速、独立界面音效、全息黑胶终幕与实时预览工作台，演进至 Miku Edition `1.9.0-miku.1` |
| 本插件 | **dsh-startup-screen-miku**（仓库目录同名） | 三九感冒绫（Luo16-MIKU） | 在 Miku Edition `1.9.0-miku.1` 基础上重新整理为独立插件：独立包名 / 插件 id / 路由 / 配置 / 运行时命名空间，并补齐继承与二次开发声明。首个独立版本号 `1.0.0` |

本插件的 git 历史完整保留了上游提交与 fork 阶段提交，可追溯每一次变更。

## 许可

本项目沿用上游的 **MIT License**，完整文本见 [LICENSE](LICENSE)。

- 原始版权声明 `Copyright (c) 2026 沈宏宏` 依据 MIT 许可完整保留。
- 二次开发与独立插件化部分的版权归 三九感冒绫（Luo16-MIKU）所有。
- MIT 许可允许使用、复制、修改、合并、发布、分发、再许可及销售，但要求在所有副本或重要部分中保留上述版权声明与许可声明。

## 保留的上游成果

- 六幕启动流程与交互结构（访问许可 → 身份确认 → 接收需求 → 读取权限 → 核验通过 → 欢迎 / 终幕）、暖白档案 / 暗夜底板、DeepSeek 鲸鱼标识（取自 DSH 自带 favicon 路径）、准星与 HUD 排版。
- 设置面板「`settings.section`」注册方式、Host 侧 HTTP 配置接口与 `cordis.patch.yml` bundle 挂载方式。
- 白屏 / 黑屏 fail-open 揭幕、看门狗超时、滚动锁释放等稳定性护栏的设计思路。
- 原版非语音界面提示采样：`lib/assets/sfx-tick.mp3`、`lib/assets/sfx-ticks-run.mp3`。

## 二次开发与重写部分

Miku Edition 的改动范围已远超局部修改，`lib/splash.js`、`lib/splash.css`、`lib/client.js`、`lib/index.js` 与 `preview/` 基本重写或大幅扩展，主要新增 / 改动如下：

- 初音未来青绿 × 绯红主题（`#39c5bb` / `#ff4fa3` / `#00a6c4`），双主题（暖白档案 / 暗夜霓虹），并移除液态玻璃与背景模糊，启动底板始终不透明。
- 18 条随包三语（日 / 英 / 中）Miku RVC 语音母带，以及六幕配音编排（单语种 / 逐句定制 / 随机池 + 固定槽位）、设置页试听。
- 统一时基与 `0.5×–3.0×` 实时同步变速：语音只改 `AudioParam.playbackRate`，字幕、进度、CSS/SVG 动画与终幕黑胶共用同一倍率与暂停状态。
- 首屏即开口、长按约 2.5 秒 / 三连硬跳过并立即止声、语音音量与界面音效音量互相独立。
- 独立界面音效层：原版采样优先 + Web Audio 合成的按键、确认、读数、转场氛围，以及原创终幕旋律「初音・破晓」（Am(add9) → Fmaj7 → C(add9)）。
- 全息黑胶终幕：31 道同心密纹、`r64` 双色唱标、轴孔、掠光呼吸与反向主弧，全部由声明式 SVG / CSS 在运行时生成。
- 零依赖本地实时预览工作台（`preview/`）：右侧调参台与设置面板镜像共享同一草稿，实时通道只改音频参数，预览草稿绝不写入真实 DSH 配置。
- 独立插件化：包名与插件 id 改为 `dsh-startup-screen-miku`，路由前缀 `/dsh-startup-miku/*`，配置文件 `dsh-startup-miku.json`（首次读取时自动回退旧 `dsh-startup.json`，保存只写新路径），全局对象 `__DSH_STARTUP_MIKU_*`，根节点 `#dsh-startup-miku-root`，CSS 前缀 `dsm-`，设置面板样式前缀 `__dssm_`，存储键前缀 `dsh-startup-screen-miku:`。与上游 `dsh-startup-screen` 不再共享包名、插件 id 或运行时命名空间；两者可并列安装，但都是启动覆盖层，请只启用其中一个。

## 语音、角色与第三方素材声明

- 18 条 Miku 语音母带由公开的 `John6666/mikuTTS`（Hugging Face Space）远程推理生成的社区 RVC 模型产出。社区 RVC 属于非官方 Miku 风格近似，不是官方声库、官方声优或角色演唱母带；生成参数、读音源、后处理与校验见 [docs/VOICE.md](docs/VOICE.md) 与 [docs/voice-manifest.json](docs/voice-manifest.json)。
- 初音未来（Hatsune Miku）的角色、名称与形象相关权利归 Crypton Future Media, Inc. 等权利方所有。本项目为非官方同人二次开发，不随附任何官方角色录音、官方声库或商业素材，也不代表权利方立场。
- 界面提示采样 `sfx-tick.mp3`、`sfx-ticks-run.mp3` 来自上游项目；其余界面音效与终幕旋律由运行时 Web Audio 现场合成，不落盘。
- 文档截图位于 `docs/screenshots/`，仅用于展示本插件界面。

## 问题反馈

如发现本插件的问题，请反馈到本插件的仓库 / Fork 维护者（Luo16-MIKU），而不是上游 `dsh-startup-screen` 的 issue 区。
