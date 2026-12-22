---
name: apex-rally-test
description: 运行或扩展 fc-game 的 Playwright 回归测试，定位浏览器、WebGL、键盘、音频、成绩和离线打包问题。
---

# 赛车浏览器测试

## 建立可重复的环境

从仓库根目录执行 npm start，已有依赖时可用 npm run dev -- --host 127.0.0.1 --port 5173 --strictPort。确认端口 5173 的服务属于当前工作区。Vite 自动切到其他端口时，现有网页测试仍访问 5173。不要停止未确认归属的进程。

首次测试执行 npx playwright install chromium。Linux CI 使用 Ubuntu 24.04 与锁定的 Playwright，参见 .github/workflows/pages.yml。先让浏览器启动并确认 WebGL 2 可用，再判断场景加载或逻辑超时。

## 选择最小复现

- 菜单用 node scripts/keyboard.mjs snap，检查焦点、取消、保存和刷新。成绩菜单由脚本切换状态，完整冲线另跑 node scripts/stage.mjs。
- 车辆动力学用 node scripts/boost.mjs 和 node scripts/effects.mjs。固定里程、速度、天气和输入顺序。通过 step 推进可复现的时间片，模拟结束后清空 keys。不要把直接写入内部状态的测试当成真实键位覆盖。
- 视觉用 node scripts/look.mjs race 或 node scripts/look.mjs touch。截图保存在 /tmp 下。对比同一视角并区分软件渲染掉帧与逻辑错误。
- 离线用 npm run build 和 node scripts/portable.mjs，再执行 node scripts/keyboard.mjs offline、node scripts/offline-music.mjs 和 node scripts/look.mjs touch offline。检查 file 地址、断网、音频恢复和外部请求。

## 修复与报告

保留失败时的首个异常和最小按键序列。网页测试通过 Vite 加载源码，线上验证使用用户可见的按钮、焦点和 HUD。等待可观测状态，避免靠延长固定等待掩盖竞态。先跑失败用例，再跑相邻流程。报告所用提交、视口、是否断网、通过的断言及仍未覆盖的行为。
