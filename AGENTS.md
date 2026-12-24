# 巅峰飞驰 · Agent 开发指南

这是单人拉力计时游戏，包含一条砂石山路和五条铺装城市赛道。玩家从车库选车，读路书、控速过弯、漂移蓄能，在合适的直道释放增压。成绩按赛道保存在浏览器本地。维护时同时考虑键盘、触屏和可断网运行的单文件版。

## 从克隆到第一次修改

- 使用 Git、Node.js 24 和 npm。在根目录执行 `npm start`，它用固定版本的 pnpm 安装锁定依赖并启动 Vite。后续用 `npm run dev`。需要新增依赖时使用 pnpm，保持仓库只有 pnpm 锁文件。
- 首次接手可用 [`$apex-rally-dev`](.agents/skills/apex-rally-dev/SKILL.md)。涉及 3D 模型、镜头、物理、特效或音频，按需读取 [`$threejs-game-dev`](.agents/skills/threejs-game-dev/SKILL.md) 的对应参考；涉及赛车级音乐、音效、授权素材或离线音频，读取 [`$apex-rally-audio`](.agents/skills/apex-rally-audio/SKILL.md)。界面、布局与焦点参见 [`$ui-ux-pro-max`](.agents/skills/ui-ux-pro-max/SKILL.md)。
- 回归测试和故障复现使用 [`$apex-rally-test`](.agents/skills/apex-rally-test/SKILL.md)，部署排查使用 [`$apex-rally-pages`](.agents/skills/apex-rally-pages/SKILL.md)。其他 Agent 可直接读取对应的 SKILL.md。改动技能后运行 `node scripts/check-skills.mjs`，新增引用和本地资源一并提交。
- [README](README.md) 面向玩家和开发者，包含键位、资源说明和启动命令。以下规则描述当前实现。用户要求改变玩法时，同步更新受影响的文档和测试。

## 一帧游戏如何运行

1. **输入与界面**。src/App.tsx 收集事件。菜单由 src/navigation.ts 管理按钮焦点，方向键移动，Enter 或空格确认，Esc 返回。对话框优先，关闭后恢复入口焦点。比赛中 WASD 或方向键驾驶，Shift 手刹，空格增压。新增按钮同时验证键盘和触屏，避免一次确认触发下一界面的操作。
2. **状态与时间**。src/game.ts 的 Zustand 状态控制 `menu → intro → count → race → finish → results`。暂停、车库和指南是附加状态。键位集合 keys 与每帧更新的 car 独立于 React 渲染。src/World.tsx 在 useFrame 限制单帧时间，并拆为每步最多 0.01 秒的 step(dt)。暂停时停止推进，重开时检查速度、计时、能量、碰撞与声音是否重置。
3. **驾驶与反馈**。src/handling.ts 的 drive 计算转向、侧滑、抓地力和增压。car.d 是沿赛道的米数，car.x 是横向偏移，car.v 用米每秒，界面显示时乘 3.6。角度用弧度，时间用秒。有效漂移按距离和侧滑角蓄能，满格后可等待直道最多 1.75 秒，增压持续 3 秒。手刹、刹车、路肩和碰撞都可能中断增压。碰撞、翻滚、飞跃、冲线与成绩写入由 game.ts 处理。
4. **表现**。src/World.tsx 将赛道坐标映射到 Three.js 场景，更新车轮、镜头和特效。src/car.ts 的模型供赛道与 src/Preview.tsx 共用。车型在 src/vehicles.ts 注册，车库按车号保存选择。当前五车共用操控参数。新增车型时检查车号、预览、引擎盖、驾驶舱、刹车灯和尾焰。音频在 src/sound.ts，天气和视觉反馈分别见 src/climate.ts、src/effects.ts。

## 赛道编辑

- 赛道视图按 [`$apex-rally-views`](.agents/skills/apex-rally-views/SKILL.md) 对照 SS 01 验收。执行 `node scripts/stage-views.mjs` 复拍同车同机位，查看发车构图、路面、地标、弯道、桥隧和终点。
- 在 src/stages.ts 为城市赛道定义稳定 ID、区段、桥隧、动态天气和高程控制点。src/route.ts 生成路书及沿路坐标，供驾驶、碰撞、特效、渲染和小地图共用。保持弯道和事件有序，检查终点后的相机采样余量。
- 城市建筑、地标和路侧坡面在 src/cityscape.ts，路面、立面和远景材质在 src/cityMaterials.ts。为标志性建筑留足视距，避免在弯心内侧布置遮挡车道的地形或建筑。地形沿里程分块，复用实例化网格。
- 高程剖面显示最高与最低点之差。修改坡度后检查高速下坡制动、贴地镜头、桥隧过渡和盲弯路书。
- `apex-stage` 记录选图。`recordKey` 按城市赛道 ID 和长度隔离成绩，SS 01 继续读取 `apex-ss01-15800`。用 `npm test` 核对路线约束，用 `node scripts/cities.mjs` 验证键盘选图及逐条完赛。附加 `--compare` 会用同一控制器跑 SS 01，便于对比节奏。

### SS 01 路线

当前全程 15.80 km。以下里程用于定位复现点，精确数据以 [src/road.ts](src/road.ts) 为准。

| 里程（km） | 区段 | 建议检查点 |
| --- | --- | --- |
| 0–4.20 | 雪岭天路 | 0.81 首次飞跃，1.82 入隧道，检查落地与光照 |
| 4.20–8.20 | 赤峡林海 | 4.256–4.704 长桥，6.66–7.09 隧道，检查桥面衔接和路书 |
| 8.20–12.10 | 云端冰脊 | 8.784–9.20 桥，9.28 与 9.52 连续反向弯，检查雨雪抓地力 |
| 12.10–15.80 | 落日长坡 | 13.96–14.26 隧道，15.01 飞跃，检查冲线计时与成绩保存 |

- turns 每项是入弯里程、弧长、出弯航向。左右方向和难度由相邻航向之差生成。保持里程有序，核对弯道结束位置、相邻事件及路书预告时机。
- 用 heading、elevation、point、slope 统一车辆和地形坐标。改分段时同时检查 sectors、sectorAt、src/terrain.ts、天气里程、HUD 和测试中的固定距离。保留终点后镜头和车辆需要的采样余量。

## Agent 开发流程

1. **定位问题**。查看 `git status -sb` 和相关差异，保留已有工作。先复现问题或明确可观察的验收条件。驾驶问题记录车型、里程、天气、视角和按键顺序。
2. **圈定改动**。沿输入、状态、模拟、渲染的顺序定位原因，优先修改负责该行为的模块。涉及多端时先说明网页、离线和触屏各自的影响。不要顺带更换基础框架或改写无关文件。
3. **实现与回归**。运行 `npm run build`。浏览器测试首次运行前执行 `npx playwright install chromium`。网页脚本固定访问 127.0.0.1:5173，先确认该端口运行的是当前工作区。按下表选择测试，新增行为补相应断言。
4. **交付**。执行 `git diff --check`，检查新增文件、资源授权与实际差异。报告已验证行为、未覆盖项和已知限制。提交前核对作者、提交者、远端和登录身份，使用贡献者自己的身份。仅在用户授权的范围内提交、推送和发布。

## 经验沉淀与工作流优化

- 只有能改变后续决策、减少重复排查或约束高风险操作的经验才沉淀；一次性的偶发现象不扩写成规则。
- 可复用经验优先写入最接近的 Skill：音频写入 `apex-rally-audio`，视图写入 `apex-rally-views`，测试写入 `apex-rally-test`。跨领域的流程约束才写入本节。
- 每条沉淀至少说明：触发场景、正确判断、实施位置、验证命令、已知边界。来源、许可和外部服务限制必须写清楚。
- 新增或修改 Skill 后运行 `node scripts/check-skills.mjs`；若引用了脚本、参考或资源，确认它们同一提交可用。不要把完整聊天记录、临时日志或未经验证的猜测放进 Skill。
- 每次交付前检查“这次是否发现可复用经验”：若有，先更新 Skill/参考，再运行验证，最后与功能改动一起提交；若没有，不为了形式新增文档。

| 改动 | 验证命令或场景 |
| --- | --- |
| 车库、焦点、键位 | `node scripts/keyboard.mjs`，只用键盘选车、发车、暂停和返回，检查刷新后选车记忆。逐车测试用 `node scripts/fleet.mjs` |
| 手感、漂移、增压 | `node scripts/boost.mjs`，验证未满格、满格、刹车中断和触屏 |
| 赛道、结算、天气 | `node scripts/stage.mjs`、`node scripts/effects.mjs`，检查重开、记录、翻滚恢复 |
| 模型、镜头、布局 | `node scripts/look.mjs race`，检查各视角，并核对窄屏和横屏 |
| 离线与资源 | 网页构建后执行 `node scripts/portable.mjs`，再运行 `node scripts/keyboard.mjs offline`、`node scripts/offline-music.mjs` 和 `node scripts/look.mjs touch offline` |

## 构建与发布

- Vite 使用相对路径，兼容 GitHub Pages 项目子路径。离线版由 scripts/portable.mjs 将资源嵌入 dist/Apex-Rally.html。每次重建网页后需重新生成离线版。public 下的本地可选录音可能被打包，公开发布前核对授权。
- 修改源码使用 main 或功能分支。向 main 提 PR 会运行检查。推送到 main 或手动运行 main 的 [工作流](.github/workflows/pages.yml) 会在检查通过后同步产物到 gh-pages 根目录。发布时会清理旧产物，不要在该分支维护源码。
- 发布排查依次检查构建、浏览器测试、产物同步、Pages 构建和线上 [version.txt](https://v1xingyue.github.io/fc-game/version.txt)。版本文件应匹配触发构建的源码提交。gh-pages 自己的提交哈希不同。Fork 默认只执行检查。独立发布前需按 [CONTRIBUTING.md](CONTRIBUTING.md) 配置发布分支、Pages 来源和 DEPLOY_PAGES 变量。工作流自动读取本站网址。

## 制作路线与文档

[ROADMAP.md](ROADMAP.md) 是制作计划的唯一来源。区分已上线功能、待测目标和候选范围。里程碑通过后附上可复查的构建或测试证据，更新阶段与日期。新增候选任务无需改动游戏代码。

执行 `npm run build` 时，scripts/roadmap.mjs 将路线图生成为 dist/roadmap/index.html。沿用二级标题的两位章节编号，检查章节跳转、窄屏表格、打印与外链。不要手改 dist。更新资源时同步维护 [CREDITS.md](CREDITS.md)，检查网页 NOTICES.txt 和离线 HTML 的 notices 模板。
