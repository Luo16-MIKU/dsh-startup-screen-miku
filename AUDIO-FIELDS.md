# 音频 / 速度 / 预览字段参考

适用版本：`1.0.0`（`dsh-startup-screen-miku`）。实时预览调参台、设置面板镜像、Host 白名单与运行时消费字段对齐；`npm test` 中的 `smoke-preview` 守护预览草稿覆盖全部 25 个运行时字段。

## 语音与界面音效（独立）

| 字段 | 类型与范围 | 默认 | 说明 |
|---|---|---|---|
| `voice` | boolean | `true` | Miku 语音开关；关＝不播任何语音台词，无其他 TTS/人声回退；非语音提示音仍由 `sound` 控制 |
| `voiceVolume` | `0.0–1.0` | `0.9` | Miku 母带输出增益，运行时可调，不重启当前句 |
| `voiceLanguage` | `zh/en/ja` | `ja` | `voicePlayback:"single"` 时使用 |
| `voicePlayback` | `single/sequence/random` | `single` | 统一、自定义六槽、随机池 |
| `voiceSequence` | 六元素语言数组 | 合法默认 | `sequence` 使用；每项 `zh/en/ja` |
| `voiceRandomSlots` | 六元素 `zh/en/ja/?` 数组 | 合法默认 | `random` 使用；固定槽不随机，池不能为空 |
| `voicePool` | 非空语言数组 | 三语 | 随机抽取池；可重复抽取 |
| `sound` | boolean | `true` | 非语音界面提示音与氛围音效总开关；不影响 Miku 语音 |
| `soundVolume` | `0.0–1.0` | `0.6` | 界面音效独立增益；运行时可调，不影响语音音量 |
| `sfx` | `"audio"` / `"synth"` | `"audio"` | `audio`=原版 `sfx-tick`/`sfx-ticks-run` 采样优先、Web Audio 补充并兜底；`synth`=纯 Web Audio 合成；预览草稿之外的值由 Host 归一为 `audio` |

界面音效为原版电子采样 + 合成短音、滤波噪声、扫频、终幕原创「初音・破晓」合成和弦旋律（Am(add9) → Fmaj7 → C(add9)）；不包含可识别的人声。语音只有 18 条随包 Miku RVC 母带。请求名仅允许 `miku-{ja,en,zh}-{01..06}.mp3`、`sfx-tick.mp3`、`sfx-ticks-run.mp3`。来源见 `docs/VOICE.md`。

## 节奏与播放

| 字段 | 类型与范围 | 默认 | 说明 |
|---|---|---|---|
| `speed` | `0.5–3.0` | `1.0` | 开场初始倍率，左下 `SYNC TEMPO` 与预览可实时调整；显示两位小数，档位 `0.5/1/1.5/2/3` |
| `allowSkip` | boolean | `true` | 统一控制三连、长按与 Esc/跳过按钮 |
| `requireInteraction` | boolean | `true` | 是否在前两幕等待确认 |
| `enabled` | boolean | `true` | 插件总开关 |
| `mode` | `session/daily/always` | `session` | 每会话一次 / 每日一次 / 每次启动 |

## 显示与交互

| 字段 | 取值 | 默认 | 说明 |
|---|---|---|---|
| `displayLang` | `zh/en/ja` | `zh` | 只切界面字幕，不切声音 |
| `theme` | `dark/light` | `light` | Host 出厂暖白档案；可切暗夜霓虹。预览草稿为便于展示默认 `dark`，不会写回 Host |
| `identity` / `identityId` / `accessLevel` | 清洗后的短文本 | `JOYCE MOORE` / `0087` / `3` | 欢迎语与身份 HUD；预览可即时改并重播 |
| `accent` / `glitchA` / `glitchB` | 十六进制颜色 | `#39c5bb` / `#ff4fa3` / `#00a6c4` | 初音青、绯红、天青 |
| `glass` | boolean | `false`（强制） | 旧玻璃字段只为迁移兼容保留；始终不透明、不模糊、不采样背景，不可开启 |
| `paletteRevision` | 内部整数 | `2` | 旧橙色默认色迁移；自定义色保留 |

已移除且不会恢复：`voiceSource`（旧系统 TTS/外部源选择）。旧版 `sfx` 非法枚举归一为 `audio`，不再把 `sound`/`soundVolume`/`sfx` 丢弃；`glass` 归一为 `false`。预览不写磁盘：保存/重播只更新浏览器草稿并通过真实运行时 API 重演。

## 预览故障与修复范围

- v6 旧预览通过内联脚本维护一套过期设置项与重播函数，与新运行时字段脱节，导致音效缺失、部分弹窗修改取消后污染草稿、恢复默认不重播、停止后 API 引用失效。
- v7 `preview/preview.js` 使用单一 `draft` + `syncControls()` 镜像右侧调参台与弹窗；保存/重播统一调用最新 `window.__DSH_STARTUP_MIKU_API__.replay`；三路实时 API 通道只改音频参数；草稿保留，取消弹窗恢复快照，恢复默认重置后重播。
- 通过本地 `preview/server.cjs` 提供真实脚本与音频；`file://` 下浏览器可能拒绝 Web Audio，所以需要用 `npm run preview`。
