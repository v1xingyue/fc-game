---
name: apex-rally-views
description: 为巅峰飞驰制作或验收赛道场景、发车构图、HUD、小地图和三种驾驶视角。以 SS 01 雪岭天路为参照，复拍同机位画面，排查穿模、遮挡与城市辨识度。
---

# 巅峰飞驰赛道视图标准

在 fc-game 仓库根目录操作。先读 AGENTS.md。使用当前构建的 SS 01 作为对照，[发车参考图](../../../docs/start-grid.jpg)用于比较车身比例、路面细节和景深。当前 HUD 还包含右上角小地图。

## 复拍对照画面

在 Node.js 24 环境启动项目，确认 127.0.0.1:5173 对应当前工作区。首次测试按项目说明安装 Playwright Chromium。使用[固定机位脚本](../../../scripts/stage-views.mjs)。

- 快速对比发车区用 `node scripts/stage-views.mjs --grid`。只查一张图可用 `node scripts/stage-views.mjs snow-ridge beijing`，参数是 src/stages.ts 的稳定 ID。
- 完整复拍用 `node scripts/stage-views.mjs`。输出目录由脚本打印。脚本经首页选择地图，用 23 极光、1080 × 675、像素比 1，在相同视角采样。按文件名比较各图同一组画面。
- 检查生成的图片。脚本 PASS 代表场景已加载、HUD 里程可读且没有捕获浏览器错误。画面质量由下面的可见条件判断。脚本设置车辆里程和视角，另跑完整驾驶测试验证计时。

## 画面验收

| 机位 | 检查内容 | 发现问题时优先查看 |
| --- | --- | --- |
| grid 发车 | 车尾在下方居中，车轮和尾翼完整，左右赛旗引向起跑线。门楣能读出赛道名，黑白格贴合坡面，倒计时位于车顶上方 | src/World.tsx 的追尾镜头，src/terrain.ts 的发车门与起跑线 |
| street 起步后 55 m | 近景可见轮迹、标线或砂石纹理。路肩与护栏有层次，中景有当地建筑或植被，远景含天际线和云层。至少两种线索能区分城市 | src/cityscape.ts 的街区和地标，src/cityMaterials.ts 的立面、路面和远景 |
| bend 第三区段急弯前 | 进弯方向、外侧箭头与路书一致，能看清出弯一侧。树、岩石、墙面和建筑都在可行驶区域外 | 对比 road.heading、road.point、弯道内侧偏移和地形边缘 |
| bridge 首桥 | 桥墩在桥面下方，桥塔与缆索在护栏外侧。水面与远景接合，桥头和桥尾无裂缝 | src/terrain.ts 的桥面、分块和支撑，src/cityscape.ts 的坡岸 |
| tunnel 引擎盖 | 近端路面、洞口轮廓和出口弯向清楚，灯带连续，车身不穿入镜头 | src/World.tsx 的 look、坡度、隧道光照 |
| cab 驾驶舱雷雨 | 方向盘、挡风玻璃和 HUD 清楚，雨雾中仍能判断车道边界。检查动态天气进洞时雨雪消退 | src/Interior.tsx、src/effects.ts、src/climate.ts |
| finish 冲线前 | 终点门可辨，里程、路书和全程旗帜对应同一终点。冲线后环绕镜头有采样余量 | src/route.ts、src/StageMap.tsx、src/game.ts |

## 五城对照样张

以文件名中的机位在同城复拍，按道路边界、车辆与 HUD 的相对位置、城市识别特征对照。计时读数和雨滴位置会随渲染帧变化。

- [北京发车门与秋色街道](../../../docs/stages/beijing-grid.jpg)
- [上海斜拉桥与浦江天际线](../../../docs/stages/shanghai-bridge.jpg)
- [广州骑楼与行道树](../../../docs/stages/guangzhou-street.jpg)
- [重庆红色桁架桥与跨江视野](../../../docs/stages/chongqing-bridge.jpg)
- [深圳山口盲弯与海湾](../../../docs/stages/shenzhen-bend.jpg)

## 共用界面与赛道约束

- 使用 src/App.tsx 的 Driving 和 src/style.css 的统一布局。左上显示计时、区段与剩余里程，上中显示路书，右上工具区下方显示地图，右下显示速度和增压。触屏按键避开读数和弯心。用 G 和触屏交替切换附近与全程，确认当前位置、方向与已行驶轨迹。
- 用 C 检查追尾、引擎盖、驾驶舱，再跑一次高速坡顶、飞跃和出隧道。核对第三人称车身贴地、第一人称前方视野、翻滚恢复与重开。以同天气、车型和里程对比变更前后。
- 城市赛程按 15.00 km、四区段设计。手工安排长直道、反向弯、桥隧和坡顶，保留各城市的地貌差异。改长度后隔离旧成绩。地形、预览、地图、镜头和物理使用同一条 road。新增装饰复用材质和分段实例，检查分块边界、连续换图及内存释放。
- 跑 `npm test` 和 `node scripts/cities.mjs snap --compare` 对比五城与 SS 01 同一控制器的模拟用时。实际玩家用时取决于驾驶。网页跑 `node scripts/keyboard.mjs snap` 检查 320 × 568、375 × 812、568 × 320、812 × 375。执行 `npm run build:offline` 后用 `node scripts/cities.mjs offline` 验证离线选图和发车。
- 交付时记录实际检查的赛道、视角、天气、里程和例外。指出可复现的穿模或遮挡，修改后重拍同一处。
