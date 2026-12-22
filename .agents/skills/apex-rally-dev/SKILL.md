---
name: apex-rally-dev
description: 在 fc-game 仓库开发和调试巅峰飞驰（Apex Rally）。适用于本地启动、React Three Fiber 赛车与赛道、驾驶手感、键盘导航、音效、单文件离线版和 GitHub Pages 发布排查。
---

# 巅峰飞驰开发

在包含 package.json 的仓库根目录操作。首次开发用 Node.js 24 和 npm start，按终端输出打开 Vite 地址。已有依赖时用 npm run dev。运行网页测试前确认 http://127.0.0.1:5173 是当前工作区的实例，测试脚本固定连接这个端口。若已占用，先确认占用者，避免误测其他项目。

## 选取修改位置

- 新车或涂装先看 src/vehicles.ts 的车辆配置。车号是存档标识，kind 决定车体。src/car.ts 的 createFleet 分别为 src/Preview.tsx 与 src/World.tsx 按需创建模型。核对 src/Interior.tsx 的引擎盖与驾驶舱，保留车轮、刹车灯和增压尾焰的独立动画。用 node scripts/fleet.mjs 和 node scripts/fleet.mjs offline 逐车测试。
- 物理和充能在 src/handling.ts，比赛阶段、重开和计时在 src/game.ts。src/World.tsx 在 useFrame 中将时间拆成至多 0.01 秒的子步。修改驾驶手感时按时间步计算，检查重开和暂停是否残留按键或增压状态。
- 菜单与驾驶输入在 src/App.tsx 分流。src/navigation.ts 优先操作当前对话框，data-menu 标识菜单，data-row 组合同行按钮，data-default 指定初始焦点。验证空格确认不会触发比赛增压，Esc 返回后焦点可见。检查 src/style.css 的横屏、竖屏和触屏布局。
- 道路与路书在 src/road.ts，地形网格在 src/terrain.ts，天气在 src/climate.ts 与 src/effects.ts。修改里程时核对路书、终点和最佳成绩存储键。
- 曲目由 src/music.json 和 scripts/catalog.mjs 生成，音频调度在 src/sound.ts。新资源同时检查 Vite 相对路径与 scripts/portable.mjs 的内嵌逻辑。公开构建前确认 public 中没有仅供本地使用的录音。

## 按改动验证

执行 npm run build 做类型检查和网页构建。首次运行浏览器测试时执行 npx playwright install chromium。在另一个终端运行相关脚本。

| 变更 | 命令 |
| --- | --- |
| 选车、键盘、焦点恢复 | node scripts/keyboard.mjs |
| 漂移、增压、切歌、触屏 | node scripts/boost.mjs |
| 驾驶全程、成绩、重开 | node scripts/stage.mjs |
| 天气、翻滚、音效 | node scripts/effects.mjs |
| 单文件 | 构建后执行 node scripts/portable.mjs，再运行 node scripts/keyboard.mjs offline 和 node scripts/offline-music.mjs |

网页脚本会从 Vite 加载源码模块。离线测试直接打开 dist/Apex-Rally.html。执行 npm run build 会清空 dist，需重新生成离线版。

## 发布排查

源码在 main。查看 .github/workflows/pages.yml 区分 PR 检查、主分支构建、gh-pages 产物同步和 Pages 构建。发布时核对站点 version.txt 与 main 的源码提交哈希，gh-pages 有独立的提交历史。开发和测试不需要 GitHub 写权限。
