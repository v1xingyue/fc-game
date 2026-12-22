---
name: threejs-game-dev
description: 在 fc-game 中用 Three.js、React Three Fiber 和 TypeScript 开发 3D 游戏。用于赛车建模、场景相机、材质光照、粒子、模拟、Web Audio、HUD 和渲染性能。
---

# Three.js 游戏开发

先读仓库根目录 AGENTS.md，沿输入、模拟、渲染定位变化。已有明确需求时直接进入相关模块。设计新玩法且缺少关键信息时再用玩法设计向导。以下路径相对本技能目录，按任务选读。

- [玩法设计与可玩原型](references/00-wizard.md)
- [项目结构与资源加载](references/01-scaffold.md)
- [场景坐标、相机与车库](references/02-scene-camera.md)
- [光照、阴影与天气](references/03-lighting.md)
- [车模、材质与着色器](references/04-materials-shaders.md)
- [砂尘、雨雪和速度特效](references/05-particles-vfx.md)
- [后处理与画面反馈](references/06-post-processing.md)
- [驾驶物理、漂移和碰撞](references/07-physics.md)
- [游戏循环与状态边界](references/08-game-loop.md)
- [Web Audio、配乐与离线播放](references/09-audio.md)
- [HUD、焦点与键盘手柄式导航](references/10-ui-hud.md)
- [帧时间与资源回收](references/11-performance.md)
- [扩展方向：回放与多人模式](references/12-multiplayer.md)

实现时复用当前场景生命周期与严格类型。每帧的对象变换放在 useFrame 中，驾驶时间只由 step 推进。不要直接编辑 dist。运行 npm run build，并根据 AGENTS.md 选择可复现的浏览器用例。新增资源同时验证网页和离线版。
