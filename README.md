# 巅峰飞驰 · APEX RALLY

一款可在浏览器运行的 3D 拉力计时游戏。从五台原创赛车中选一台，挑战雪岭天路、五条城市赛道或高空特技轨道。支持键盘、触屏和断网游玩。

[在线开赛](https://v1xingyue.github.io/fc-game/) · [单文件离线版](https://v1xingyue.github.io/fc-game/Apex-Rally.html) · [参与开发](CONTRIBUTING.md) · [游戏制作路线图](https://v1xingyue.github.io/fc-game/roadmap/) · [反馈问题](https://github.com/v1xingyue/fc-game/issues/new/choose) · [资源署名](CREDITS.md)

[![GitHub Actions](https://github.com/v1xingyue/fc-game/actions/workflows/pages.yml/badge.svg?branch=main)](https://github.com/v1xingyue/fc-game/actions/workflows/pages.yml)

![极光在雪岭天路发车区准备起跑](docs/start-grid.jpg)

用支持 WebGL 2 的浏览器打开游戏，按 Enter 或空格快速开始，随机抽取赛道并进入倒计时。推荐横屏，戴耳机游玩。离线版请右键链接选择「链接另存为」，下载后用浏览器打开 HTML，所有资源均已内嵌。手机文件管理器的预览功能可能禁用脚本。

## 制作进度

目前处于前期制作。下一步拟用雪岭天路 8.20–10.82 km 试验分段练习、两种驾驶风格和个人幽灵车。首发范围和日期待评审。

[阅读制作路线图](https://v1xingyue.github.io/fc-game/roadmap/) · [查看 Markdown 与参与修改](ROADMAP.md)

## 加入项目

- **玩家**可以提交复现步骤、手柄或键盘布局建议，以及设备适配反馈。请在报告中附上[线上版本号](https://v1xingyue.github.io/fc-game/version.txt)。
- **开发者**可以从[入门任务](ROADMAP.md#入门任务)挑选一项，按[贡献指南](CONTRIBUTING.md)提交 PR。普通开发只需要 Git、Node.js 和浏览器，Codex 可选。
- **美术和音乐创作者**可以参与车身涂装、环境和音效设计。提交前请说明素材来源和许可，参见[资源清单](CREDITS.md)。

## 一键启动与 Codex 开发

准备 Git 和 Node.js 24（含 npm），在终端执行以下命令。

```sh
git clone https://github.com/v1xingyue/fc-game.git && cd fc-game && npm start
```

首次启动需要联网。脚本用 npx 调用 pnpm 12.14.0，按锁文件安装依赖并启动 Vite。打开终端显示的本地网址即可游玩。按 Ctrl+C 停止，后续在项目目录运行 `npm run dev` 即可。

[AGENTS.md](AGENTS.md) 说明游戏运行逻辑、赛道路线、Agent 开发流程和后续开发建议。

### 用 Codex 开发

已安装并登录 Codex CLI 的开发者，也可以直接从新目录克隆并启动开发会话。

```sh
git clone https://github.com/v1xingyue/fc-game.git && cd fc-game && codex '使用 $apex-rally-dev 启动游戏，了解项目结构，等待我的开发任务。'
```

如果已经克隆，在 Codex 中打开仓库根目录，或在该目录执行 `codex`。确认信任该项目后，在新会话输入 `$` 选择技能。七套技能随 Git 分发，无需另装到个人目录。

| 技能 | 可直接输入的任务 |
| --- | --- |
| [`$apex-rally-dev`](.agents/skills/apex-rally-dev/SKILL.md) | 启动游戏，定位漂移充能逻辑 |
| [`$apex-rally-views`](.agents/skills/apex-rally-views/SKILL.md) | 对照雪岭天路使用固定机位复拍赛道，检查视野、地标与 HUD |
| [`$threejs-game-dev`](.agents/skills/threejs-game-dev/SKILL.md) | 设计一辆新车，在车库与赛道验证模型和镜头 |
| [`$ui-ux-pro-max`](.agents/skills/ui-ux-pro-max/SKILL.md) | 检查窄屏菜单、焦点和触屏交互 |
| [`$apex-rally-test`](.agents/skills/apex-rally-test/SKILL.md) | 测试键盘选车、增压与离线启动 |
| [`$apex-rally-pages`](.agents/skills/apex-rally-pages/SKILL.md) | 核对 gh-pages 的发布状态和线上版本 |
| [`$apex-rally-audio`](.agents/skills/apex-rally-audio/SKILL.md) | 设计赛车级音效、授权素材和离线音频管线 |

Three.js 技能包含 13 份项目参考。UI 检索使用仓库里的 Python 3 标准库脚本和 CSV，无需 API 密钥。安装 Python 3 后可运行 `node scripts/check-skills.mjs` 检查技能文件、参考链接与检索功能。仅启动游戏无需 Python 或 Codex。

## 车库与键盘导航

主菜单默认选中「快速开始」。按两次 → 选中「车库」，按 Enter 或空格进入。用 ← → 预览旋转的 3D 赛车，确认后保存选择并返回主菜单，按 Esc 放弃预览。五辆车共用驾驶参数和赛段纪录。

| 车号 | 车型 | 外观特征 |
| --- | --- | --- |
| 07 赤峰 | 四门拉力赛车 | 白橙涂装、高位尾翼 |
| 23 极光 | 宽体双门轿跑 | 蓝绿涂装、贯穿式尾灯 |
| 36 闪电 | 两厢拉力赛车 | 黄黑条纹、四盏辅助灯、车顶尾翼 |
| 58 山魈 | 越野竞速皮卡 | 绿色单排车身、货斗防滚架、绑带备胎 |
| 91 烈焰 | 复古 GT 跑车 | 红白双条纹、鸭尾、四圆尾灯 |

菜单用 ↑ ↓ 切换行，← → 切换同行按钮，Enter 或空格确认。Esc 关闭弹窗，暂停时按 Esc 继续。操作指南在小屏幕上可用 ↑ ↓ 翻页。

![五车车库中的 91 号烈焰](docs/garage.jpg)

## 赛道选择

从「快速开始」按 → 选中「选择地图」，按 Enter 或空格进入。用 ← → 预览平面路线和高程剖面，确认后直接进入这条赛道的比赛，按 Esc 返回首页。最近游玩的赛道和各赛道的个人最佳成绩分别保存在浏览器中。

五条城市赛道均为 15.00 km，取材于真实地貌和建筑风格，采用虚构封闭路线。原有 4.20–5.00 km 城市短赛道纪录单独保留，新路线独立计时。高差为赛道最高点与最低点之差。

| 赛道 | 长度 | 高差 | 驾驶特点 |
| --- | ---: | ---: | --- |
| 北京 · [京北城关](docs/stages/beijing-grid.jpg) | 15.00 km | 326 m | 城门与烽台之间爬升，穿过山口后连续折返 |
| 上海 · [浦江高架](docs/stages/shanghai-bridge.jpg) | 15.00 km | 108 m | 石库门、玻璃楼群、跨江桥与高架落地匝道 |
| 广州 · [珠江云山](docs/stages/guangzhou-street.jpg) | 15.00 km | 274 m | 从骑楼、江堤驶入白云山，在阵雨中攻上坡盲弯 |
| 重庆 · [两江立交](docs/stages/chongqing-bridge.jpg) | 15.00 km | 397 m | 层叠楼台、双层桥、四段穿山隧道和陡坡折返 |
| 深圳 · [深湾梧桐](docs/stages/shenzhen-bend.jpg) | 15.00 km | 334 m | 滨海科技区长直道、梧桐山爬升和盐田回湾下坡 |

### 凌空飞环

在「选择地图」中选最右侧的「SS 07 · 特技」。这条海上高架轨道全长 5.20 km，高差 371 m。三种视角都会随车倒转，容易晕动的玩家请留意。小地图把垂直回环展开，显示前方的转向，选图时的高程剖面显示实际高度。

- 0.18 km 进入第一个垂直回环，保持油门，沿车道中心行驶。赛车会贴轨通过倒悬段，正常过环不计入碰撞翻滚。
- 0.78 km 开始爬升 271 m，越过坡顶后俯冲，1.90 km 进入最高的回环。
- 2.63 km 开始螺旋翻滚，动态天气下会遇到阵雨。出弯后准备再次爬坡。
- 3.80 km 开始大俯冲，途中反向翻滚。4.50 km 进入最后一个回环，出环后向右修正，直冲终点。

### 雪岭天路

SS 01 是一条 15.80 公里的单人砂石计时赛道，包含 44 个弯道、3 座桥、4 条隧道和 9 处飞跃。倒计时期间按住油门。数字 2 比 3 更急，入弯前先收油或刹车。车头有循迹辅助，转向控制弯道走线，冲上路肩会减速。最快成绩保存在当前浏览器本地，清理站点数据或变更文件位置可能重置成绩。旧版 4.20 公里纪录保留在原存储键，不与长赛道混排。

| 起点里程 | 区段 | 驾驶提示 |
| --- | --- | --- |
| 0 km | 雪岭天路 | 雨天入弯提前收油，弯中用短促手刹积攒能量 |
| 4.20 km | 赤峡林海 | 过区段门后，在红色桁架桥上释放超增压 |
| 8.20 km | 云端冰脊 | 风雪过桥后注意急弯，过坡顶保持车身稳定 |
| 12.10 km | 落日长坡 | 利用出弯直线和最后 276 米冲刺 |

| 操作 | 键盘 |
| --- | --- |
| 加速、刹车、左右转向 | WASD 或方向键 |
| 手刹漂移 | Shift |
| 满格释放超增压 | 空格或点击能量条 |
| 下一首配乐 | N |
| 追尾、引擎盖、驾驶舱 | C |
| 附近路线 / 全程示意图 | G 或点右上角地图 |
| 暂停、继续 | Esc / P |
| 重新发车 | R |
| 循环切换动态天气、夕阳、雷雨、风雪 | T |
| 单独开关配乐 | B |
| 全部静音 | M |
| 开始、跳过开场 | Enter 或空格 |
| 切换全屏 | F |

比赛右上角显示实时赛道地图和已行驶里程。附近模式的箭头指示车头方向，白线是前方路线，橙线是已跑过的路。按 G 或点击地图切换到全程示意图，橙点表示当前位置，方格旗标记终点。全程图横向放大弯道，方便观察路线。

触屏左侧控制方向，右侧控制手刹、刹车和油门。点击右上角相机切换视角。

动态天气因赛道而异。雪岭天路由山谷雨转为冰脊风雪，城市赛道按路线安排晴天、阵雨和隧道内的天气变化。也可以点主菜单左下角或暂停面板里的天气名称。固定天气下，雨雪同样会降低抓地力。各天气共用个人最佳成绩。

按住转向键，短按 Shift，松手刹并小幅反打。速度超过约 40 km/h、轮胎接地且车身产生侧滑后开始计入充能。能量按有效漂移距离和角度累积。满格后在直道按空格或点右下角能量条，持续增压 3 秒。提前按下时最多等待 1.75 秒，超时不扣能量。刹车、手刹、碰撞或驶上路肩会提前结束增压。车速超过 108 km/h 且横向速度超过 8 m/s 时，侧撞边界可能触发翻滚。镜头会临时切回车外，约 1.55 秒后恢复驾驶。最后 60 米和腾空时不触发翻滚。

## 本地开发

使用 Node.js 24 和 pnpm 12。

```sh
pnpm install
pnpm dev --host 127.0.0.1 --port 5173
```

构建网页后再输出独立离线文件。

```sh
npm run build:offline
```

网页入口位于 dist/index.html，需用 HTTP 服务打开。独立离线入口为 dist/Apex-Rally.html，可双击运行。

## 部署

向 `main` 提交 PR 或推送代码时，[GitHub Actions](https://github.com/v1xingyue/fc-game/actions/workflows/pages.yml) 会检查类型，构建网页和单文件离线版，并用 Chromium 测试漂移、超增压、触屏操作和离线音乐播放。

PR 和未启用部署的 Fork 只运行检查。主仓库推送到 `main` 或在 Actions 中选择 `main` 手动运行时，全部检查通过后，工作流将 `dist/` 同步到 `gh-pages` 分支根目录并请求构建。[GitHub Pages](https://v1xingyue.github.io/fc-game/) 的发布来源为 `gh-pages` 的 `/ (root)`。日常开发在功能分支进行，发布分支由工作流维护。Fork 独立部署见[贡献指南](CONTRIBUTING.md)。[version.txt](https://v1xingyue.github.io/fc-game/version.txt) 记录线上版本对应的源码提交。

## 测试

Node.js 24 下运行 `npm test` 可快速检查赛道分段、路书和道路连续性，无需浏览器。完整离线回归用 `npm run build:offline` 和 `npm run test:offline`，需要先安装 Playwright 对应的 Chromium。

安装 Playwright 对应的 Chromium 后，在本地开发服务器运行时执行以下命令。第一个脚本在浏览器里用加速模拟推进赛段，检查成绩、重开和记录持久化。第二个脚本检查天气、音频、漂移和翻滚恢复。第三个脚本验证切歌、漂移充能、键盘和触屏增压以及刹车中断。第四个脚本测试离线版触摸输入。第五个脚本在断网环境下验证单文件版的曲目切换和暂停恢复。

```sh
pnpm exec playwright install chromium
node scripts/stage.mjs
node scripts/effects.mjs
node scripts/boost.mjs
node scripts/look.mjs touch offline
node scripts/offline-music.mjs
# 验证菜单导航、选车记忆和键盘发车
node scripts/keyboard.mjs
node scripts/keyboard.mjs offline
# 逐车验证车库、选车存档、上赛道和车内视角
node scripts/fleet.mjs
node scripts/fleet.mjs offline
```

## 许可与资源

项目源码目前公开可读，项目自有代码和素材的开源许可尚未确定。公开仓库本身不代表获得了自由修改和再分发的授权。第三方字体、依赖和工具按各自许可使用，详见 [CREDITS.md](CREDITS.md) 和构建生成的 `NOTICES.txt`。

游戏通过 React Three Fiber 和 Three.js 实时渲染，车模、地形、路面和粒子由代码生成。PixelFX（MIT）用于雨雪、落地、碰撞、增压和冲线的像素特效层。引擎使用 Mixkit 车辆录音与 Web Audio 参数化层叠加，换挡、风雨、碰撞和轮胎声由 Web Audio 与 Kenney CC0 采样共同驱动。路书只显示图标和文字，不含语音。标题字体 Ma Shan Zheng 的许可证见 public/title-license.txt，数字字体 Barlow Condensed 的许可证见 public/barlow-license.txt。

公开版默认播放《红线脉冲》，按 N 可切换到《越过风口》。所有音乐均从游戏文件加载。

本地可选曲目《永远不回头》不随仓库分发。如有可用的[合唱版录音](https://music.163.com/song?id=187938)（约 5 分 07 秒），可将文件放到 `public/never-look-back.mp3`，重启开发服务器或重新构建，游戏会将其设为首曲。该文件已被 Git 忽略，但本机构建的网页和离线 HTML 都会包含它。公开分享这类构建产物前请确认分发授权。

原创配乐《红线脉冲》使用 168 BPM 的电子节拍与合成器。运行 `node scripts/redline.cjs` 可通过 FFmpeg 重新生成 public/redline.mp3。

原创配乐《越过风口》和冲线尾声已渲染为 public/over-the-pass.mp3 与 public/arrival.mp3。编曲脚本为 scripts/score.cjs。若要重新渲染，另备 FFmpeg、js-synthesizer 1.13 和 S. Christian Collins 的 [GeneralUser GS 音色库](https://github.com/mrbumpy409/GeneralUser-GS)，运行 `node scripts/score.cjs /path/to/GeneralUser-GS.sf2`。正常游玩和打包无需这些额外依赖。

当前为单赛段街机版，采用沿赛道的简化动力学和预设翻滚动作。没有联网排名或渐进式车损。未使用《飞驰人生 3》的电影画面或演员录音。
