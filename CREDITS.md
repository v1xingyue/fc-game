# 巅峰飞驰 · 资源与署名

项目由 v1xingyue 发起。源代码、创作脚本和贡献历史见 https://github.com/v1xingyue/fc-game 。

项目自有内容尚未指定开源许可。下表说明来源与制作方式，第三方内容遵循各自的许可。

## 游戏内容

| 文件或内容 | 来源与制作方式 |
| --- | --- |
| 赛车、地形、道路和天气 | 项目代码实时生成，见 src/car.ts、src/terrain.ts、src/road.ts 和 src/effects.ts |
| 五城街景与远景 | src/cityscape.ts、src/cityMaterials.ts 程序化生成，云层取自 public/sky.png |
| docs/start-grid.jpg、docs/stages/ | scripts/stage-views.mjs 在游戏中实机截图 |
| public/rush.png、public/sky.png | 使用图像生成工具制作的封面与山景 |
| public/redline.mp3 | 《红线脉冲》，由 scripts/redline.cjs 合成 |
| public/over-the-pass.mp3、public/arrival.mp3 | 《越过风口》及冲线尾声，编曲见 scripts/score.cjs |
| public/music/race-night-drive-full.mp3、public/music/gravel-rally-tension-full.mp3 | 使用 Sound 生成的原创器乐赛车完整循环曲；无第三方采样或歌词，用于比赛配乐 |
| public/music/mountain-pulse-rally.mp3 | 使用 Sound 生成的原创无歌词器乐赛车完整循环曲；无第三方采样，用于可切换的比赛配乐 |
| 引擎、雨声、碰撞与换挡 | src/sound.ts 使用 Web Audio 合成 |
| public/sfx/ui-*、boost-rise、impact-low | Kenney sound effects（经 OpenGameArt CC0 镜像获取），用于 UI、增压与碰撞采样层；未改编为独立音轨 |
| public/sfx/engine-*、car-passby、race-swoosh | Mixkit 免费音效库的车辆/高速预览素材，嵌入游戏作为音效层使用，不单独再分发 |
| PixelFX 屏幕特效 | [patch-gg/pixelfx](https://github.com/patch-gg/pixelfx)，MIT；用于雨雪、落地、碰撞、增压和冲线的像素特效层 |

《越过风口》和冲线尾声使用 S. Christian Collins 的 GeneralUser GS 音色库渲染。仓库仅提供成品录音和编曲代码。该音色库允许音乐制作及商业录音，其作者也说明部分历史采样来源无法完全追溯。音色库与说明见 https://github.com/mrbumpy409/GeneralUser-GS 。

## 第三方内容

- 标题字体 Ma Shan Zheng 和数字字体 Barlow Condensed 均按 SIL Open Font License 1.1 分发。完整条款在 public/title-license.txt 和 public/barlow-license.txt。
- 网页构建输出 NOTICES.txt，单文件 HTML 的 notices 模板包含相应声明。React Three Fiber 8.18.0 的 npm 包未附许可文本，仓库从 https://github.com/pmndrs/react-three-fiber/blob/v8.18.0/LICENSE 保留该版本的 MIT 许可。
- UI UX Pro Max 的本地检索脚本和数据采用 MIT 许可，见 .agents/skills/ui-ux-pro-max/LICENSE。它们仅用于开发。
- Android 外壳使用 [Capacitor 8](https://github.com/ionic-team/capacitor)（Ionic，MIT），版本由 pnpm-lock.yaml 锁定。其 core 与 android 许可随 NOTICES.txt 打入 APK。AndroidX（Android Open Source Project）、Kotlin（JetBrains）和 Apache Cordova（Apache Software Foundation）采用 Apache 2.0；许可全文及 Cordova 14.0.1 NOTICE 保存在 licenses/，来源分别为 https://www.apache.org/licenses/LICENSE-2.0.txt 和 https://github.com/apache/cordova-android/blob/rel/14.0.1/NOTICE ，同样打入 NOTICES.txt。应用图标和启动图目前沿用 Capacitor 工程模板。
- 可选录音 public/never-look-back.mp3 不随项目提供。项目不授予其使用或再分发权。公开发布前请使用干净的工作区。

新增素材时，请记录路径、作者、来源、许可、改动及署名方式。保留第三方许可和所需声明。

Kenney 音效来源：[OpenGameArt CC0 镜像](https://github.com/zuujis-cc0/opengameart-kenney-sound-effect)，原始素材为 Kenney，按 CC0 使用。PixelFX 代码与特效按 MIT 许可使用；本项目只调用其运行时模块，未修改库源文件。
