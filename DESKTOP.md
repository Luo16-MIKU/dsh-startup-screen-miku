# DSH Desktop 兼容与更新说明

适用版本：`1.9.0-miku.1`。

- 入口由 `lib/index.js` 注册，设置由 `lib/client.js` 提供，注入目标 `@deepseek-ai/dsh-client-ui-settings`。启动层只在配置启用且样式就绪时挂载。
- 配置位于 `$DSH_HOME/dsh-startup.json`，默认 `~/.dsh/dsh-startup.json`。`voice`/`voiceVolume` 与 `sound`/`soundVolume`/`sfx` 分离：语音仅 18 条 Miku RVC 母带；界面提示音使用原版两个电子采样并在 `audio` 模式可用 Web Audio 兜底，`synth` 则纯合成。
- Host 归一化枚举和范围：`speed` 钳到 `0.5–3.0`；`voicePlayback` 为 `single/sequence/random`；数组、颜色、音量等校验后传入运行时。旧 `voiceSource` 不恢复；`sound`/`soundVolume`/`sfx` 继续有效；`glass` 为兼容保留但运行时强制 `false`，底板始终不透明。
- **更新本地插件**：对链接的仓库目录 `git pull` 或同步新提交，然后完全退出 DSH Desktop 的所有进程并重启。架构改变/客户端 bundle 更新仅靠设置页刷新不能保证重载；重启后设置页底部应显示 Miku Edition 版本 `1.9.0-miku.1`。
- **预览调参**：`npm run preview` 启零依赖回环服务器；右侧调参台宽屏停靠不遮挡舞台，窄屏回落底部；编辑同时镜像设置弹窗；实时参数与重播草稿分离。预览配置写入恒返回 `preview:true,persisted:false`，不触碰 DSH 配置。
- **恢复优先**：启动脚本错误 Host 移除根并解锁页面；运行时异常/初始化超时/进度停滞走 fail-open 并广播 `dsh-startup:done`；不留下白屏、黑幕或透明点击层。
- **动效与性能**：终幕是纯 SVG / CSS 绘制的全息黑胶：31 道密纹盘面以 8.4 秒／圈自转，烟熏黑胶与薄荷珠光胶片两套径向渐变，`r64` 双色唱标与轴孔，掠光只做 5.6 秒呼吸；原来的内外主弧保留 9s／5.4s 反向相位。所有动画与语音共享倍率和暂停状态，恢复时等待异步 `AudioContext.resume()` 后释放时钟。不创建 Canvas、WebGL 或额外 rAF。`prefers-reduced-motion` 下停止黑胶自转与掠光呼吸，保留静态密纹、染标、轴孔、低对比 HUD、语音、文字与倍率。
- 不依赖在线 TTS、RVC 推理或模型下载；运行与 `npm test` 只读取仓库已随包的音频素材。
