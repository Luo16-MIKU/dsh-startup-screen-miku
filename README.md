# dsh-startup-screen-miku · Miku Edition

> DeepSeek Harness 的六幕可交互开机动画：保留上游暖白 / 暗夜档案底板与排版，加入初音未来青绿 × 绯红数字舞台，终幕是纯 SVG / CSS 现场绘制的全息黑胶。

![终幕全息黑胶](docs/screenshots/dark-vinyl.jpg)

**版本 `1.0.0`**（首个独立插件版本，派生自 fork 阶段 Miku Edition `1.9.0-miku.1`）

## 来源与二次开发声明

- **独立二次开发插件**：包名 / 插件 id 为 `dsh-startup-screen-miku`，基于上游 [dsh-startup-screen](https://github.com/6shenhonghong9/dsh-startup-screen)（作者：沈宏宏 / LeeRolling，**MIT License**）二次开发，不是上游官方版本，与上游无隶属或背书关系。
- **演进路径**：上游提交 `872ae01` → fork [Luo16-MIKU/dsh-startup-screen](https://github.com/Luo16-MIKU/dsh-startup-screen) 的 Miku Edition（`1.9.0-miku.1`）→ 本独立插件。
- **署名与许可**：沿用 MIT 许可，[LICENSE](LICENSE) 保留原作者版权声明 `Copyright (c) 2026 沈宏宏`，并补充二次开发版权 `Copyright (c) 2026 三九感冒绫 (Luo16-MIKU)`。
- 继承范围、重写清单与角色 / 语音素材声明见 [NOTICE.md](NOTICE.md)；声库与音效来源见 [docs/VOICE.md](docs/VOICE.md)。

## 功能概览

- **开场鲸鱼标识**：黑幕中的 DeepSeek 鲸鱼沿用原动画时序，以短促的先描边、后填充（约 0.7s + 0.3s）点亮；约 12s 的第三幕「接收访问需求」再以先描边、后填充的方式重绘鲸鱼 logo，并与统一时钟同步变速。
- **六幕开机流程**：访问许可 → 身份确认 → 接收需求 → 读取权限 → 核验通过 → 欢迎 / 终幕；支持主体确认、长按约 2.5 秒（鼠标 / 触屏，或按住空格 / 回车）或快速三连硬跳过。
- **唯一语音来源**：18 条随包 `mikuTTS` RVC 母带（日 / 英 / 中各六句），支持单一语言、自定义六句、随机池 + 固定槽位；没有浏览器 TTS 或其他回退人声。界面提示音与终幕旋律独立成层，可单独开关和调音量。
- **全息黑胶终幕**：31 道同心密纹、`r64` 双色唱标、轴孔、掠光呼吸与反向主弧，盘面左右两侧有固定朝向的半透明红色机械风 `0` / `1` 标志（已精简最亮的外圈拖尾弧线）；全部由声明式 SVG / CSS 绘制，不创建 Canvas、WebGL 或额外 rAF。唱片透明度、尺寸、X / Y / Z 偏移、线条透明度、转速、唱纹、掠光与辉光可在设置中调整。
- **同步变速**：开场内 `SYNC TEMPO` 支持 `0.50×–3.00×`，语音只改播放速率，字幕、进度、CSS / SVG 动画与黑胶共用同一时基并同步暂停 / 继续。
- **双主题与不透明底板**：暖白档案 / 暗夜霓虹可切换；底板始终不透明，旧玻璃参数会被忽略。
- **设置面板 + 本地预览工作台**：设置 → 启动动画 · Miku Edition（9 个分组，含「界面特效」与「文案」）；`npm run preview` 提供零依赖调参台，与设置弹窗镜像同一草稿，绝不写入真实 DSH 配置。预览台覆盖全部文案字段（主 / 副标题、品牌行、黑幕、终幕黑框与页脚）及界面特效强度；支持拖动进度条自由定位到任意时间点（0–11.98s，自动停帧，可继续播放）；设置面板与预览台均支持一键导出 / 导入 JSON 参数（白名单校验，导入只改草稿，仍需保存）。

## 安装 / 更新 / 迁移

要求 Node.js ≥ 20（用于测试与预览；运行时由 DSH 提供环境）。插件未发布 npm 包，可直接从 GitHub 源码安装：

```powershell
# web profile（桌面端把 web 换成 desktop）
dsh plugin --profile web add github:Luo16-MIKU/dsh-startup-screen-miku
# dsh 不在 PATH 时改用 DeepSeek Harness 自带 CLI
```

也可以克隆到本地后用链接安装：

```powershell
git clone https://github.com/Luo16-MIKU/dsh-startup-screen-miku.git dsh-startup-screen-miku
# 桌面端建议先完全退出
dsh plugin --profile desktop add link:<仓库绝对路径>\dsh-startup-screen-miku
# web profile 把 desktop 换成 web
```

本项目授权 [DSH Plugin](https://dsh-plugin.org/) 收录本仓库，并在该站展示插件信息。

- **更新**：`git pull` 后**完全退出并重新启动** DeepSeek Harness；仅刷新页面可能仍加载旧客户端 bundle。
- **从旧包名迁移**：先 `dsh plugin --profile desktop remove dsh-startup-screen`，再按上面命令安装。首次读取会自动沿用旧配置 `~/.dsh/dsh-startup.json`，保存后写入新路径 `~/.dsh/dsh-startup-miku.json`。
- 本插件与上游使用独立插件 id、路由 `/dsh-startup-miku/*`、根节点 `#dsh-startup-miku-root` 与运行时命名空间，可并列安装；但两者都是启动覆盖层，请只启用其中一个。

## 设置项

设置 → 启动动画 · Miku Edition：

| 分组 | 选项与默认值 |
|---|---|
| 播放 | 启用（默认开）、播放时机 `session / daily / always`、初始速度 `0.5–3.0×` |
| 身份资料 | 身份名称 `JOYCE MOORE`、编号 `0087`、权限等级 `3` |
| 交互 | 前两步人工确认、允许跳过（统一控制 Esc / Skip、三连、长按（鼠标 / 空格 / 回车）） |
| Miku 语音 | 开关、试听、音量 `0–100%`（默认 90%）、编排与语种 / 槽位 |
| 界面音效 | 非语音提示与氛围开关、音量 `0–100%`（默认 60%）、实现 `audio`（原版采样优先 + Web Audio 兜底）/ `synth`（纯合成） |
| 视觉 | 主题、界面显示语言 `zh / en / ja`、强调色 / 故障色、始终不透明说明 |
| 界面特效 | 环境漂浮字符（`01 / ♪ / ♫ / 39`）开关、环境字符强度 `0–200%`（默认 100%）、故障色散强度 `0–200%`（默认 100%，0 = 关闭）、扫描线强度 `0–100%`（默认 100%）、背景纹理强度 `0–100%`（默认 100%，控制档案水印 / 颗粒 / 暗角）、终幕 MIKU 声音铭牌开关 |
| 唱片特效 | **唱片透明度** `0–100%`（默认 100%）、**唱片尺寸** `0%–200%`（默认 100%，整体缩放唱片组件，滑条旁可直接输入百分比）、**唱片 X 偏移** `-100%–100%`（默认 0%，水平偏移）、**唱片 Y 偏移** `-100%–100%`（默认 0%，垂直偏移）、**唱片景深 Z** `-400–400px`（默认 0px，前后景深）、**线条透明度** `0–100%`（默认 100%，控制主弧、端点圆点、刻度与数据环）、**唱片转速** `0–3×`（默认 1×，0 = 静止；基准 8.4 秒/圈）、**唱纹强度** `0–200%`、**全息掠光** `0–200%`、**辉光强度** `0–300%`；与全局倍率相乘，改后点「立即预览」或保存后下次启动生效 |
| 文案 | 品牌、黑幕、欢迎框与页脚文字 |

配置保存在 `~/.dsh/dsh-startup-miku.json`（或 `$DSH_HOME/dsh-startup-miku.json`）。Host 对枚举、数组、颜色与数值区间做白名单归一化；路由前缀 `/dsh-startup-miku`，音频路由只放行 18 条 Miku 母带与 2 条原版界面提示采样。

## 预览与测试

```powershell
npm run preview   # 127.0.0.1 本地调参台（或运行 打开预览.cmd）
npm test          # 离线冒烟：Host / 运行时 / 设置面板 / 预览 / 桌面自举 / Miku 专项
```

预览直接加载生产 `lib/splash.js` / `lib/splash.css` 与随包素材；右侧调参台与设置弹窗共享草稿，草稿只存在浏览器内。进度条拖动 / 点击会按统一时间线停帧定位（可继续播放或再次拖动）；「导出参数 / 导入参数」使用带插件标识的 JSON 信封，与设置面板通用。`npm test` 不修改真实 `~/.dsh` 配置、不访问网络或 TTS。

## 声音素材

- 语音：`lib/assets/miku-{ja,en,zh}-{01..06}.mp3`，由 `John6666/mikuTTS` 远程推理生成的社区 RVC 模型产出，属非官方 Miku 风格近似；生成参数与校验见 [docs/VOICE.md](docs/VOICE.md)、[docs/voice-manifest.json](docs/voice-manifest.json)。
- 界面音效：原版 `sfx-tick.mp3`、`sfx-ticks-run.mp3` 采样 + Web Audio 合成的按键、确认、读数、转场与终幕旋律，不含可识别人声。
- 初音未来（Hatsune Miku）相关权利归 Crypton Future Media, Inc. 等权利方所有；本项目为非官方同人二次开发，不附带官方声库、录音或商业素材。

## 文件结构

| 路径 | 职责 |
|---|---|
| `lib/index.js` | Host：默认值、配置校验与落盘、路由与 index.html 注入、旧配置回退 |
| `lib/client.js` | 设置面板与桌面端自举兜底 |
| `lib/splash.js` | 运行时：六幕流程、统一时钟、音频、全息黑胶与 fail-open |
| `lib/splash.css` | 双主题样式、黑胶材质与 reduced-motion 规则 |
| `lib/assets/` | 18 条 Miku 语音母带 + 2 条原版界面提示采样 |
| `preview/` | 零依赖本地预览服务器、调参台与设置面板镜像 |
| `test/` | 离线冒烟测试；`docs/` 文档、声库清单与截图 |

启动失败时 Host 与运行时都会 fail-open：移除覆盖层并解锁页面滚动，控制台可筛选 `[dsh-startup-screen-miku]` 排查。若同时启用了其他启动动画插件，请只保留一个。
