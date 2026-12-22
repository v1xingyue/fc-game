# 参与巅峰飞驰

欢迎玩家提交复现记录，欢迎美术、音乐和程序贡献。无需使用 Codex。讨论和提交可以使用中文或英文。

## 先选一件事

- **玩家**。从[问题列表](https://github.com/v1xingyue/fc-game/issues)查找相似报告。新问题请写明车型、天气、里程、视角和操作顺序。比如「极光，夕阳，4.26 km，追尾视角，满格按空格后踩刹车」比「加速有问题」更容易复现。
- **第一次改代码**。从[路线图](ROADMAP.md)选择一个可单独验收的小任务。修错字或补复现用例可直接提 PR。大改操控、赛道或存档前，建议先发玩法建议，说明如何比较旧版和新版。
- **美术和音乐**。优先提供可编辑源文件或生成脚本。附上预览、作者、来源、授权依据、修改记录和游戏中的使用位置，更新 [CREDITS.md](CREDITS.md)。请勿提交未获分发授权的录音、车标、游戏模型、个人存档或凭据。

## 跑起来

在 GitHub 上 Fork 仓库，将下面命令中的 YOUR_ACCOUNT 换成自己的账号。使用 Node.js 24 和 npm。

```sh
git clone https://github.com/YOUR_ACCOUNT/fc-game.git
cd fc-game
git switch -c fix/garage-focus
npm start
```

首次安装依赖后可用 `npm run dev`。游戏需要 WebGL 2。源码入口是 src/App.tsx，驾驶逻辑见 src/handling.ts，车型与赛道分别见 src/car.ts 和 src/road.ts。更详细的流程和里程对照见 [AGENTS.md](AGENTS.md)。

## 验证改动

用 Node.js 24 执行 `npm test` 即可检查分段、路书和道路连续性，无需安装依赖或浏览器。文档更新检查链接和命令。游戏改动先执行 `npm run build`，再按改动范围运行下表中的用例。在另一个终端执行 `npx playwright install chromium` 安装测试浏览器。网页脚本固定访问 127.0.0.1:5173，请核对 Vite 端口。

| 改动 | 建议验证 |
| --- | --- |
| 键盘、焦点、选车 | `node scripts/keyboard.mjs`，再用触屏检查横屏与竖屏 |
| 漂移、动力和增压 | `node scripts/boost.mjs`，记录同一里程和天气下的变化 |
| 赛道、天气和结算 | `node scripts/stage.mjs` 与 `node scripts/effects.mjs` |
| 素材、音频、离线 | `npm run build:offline` 后执行 `node scripts/keyboard.mjs offline` 和 `node scripts/offline-music.mjs` |
| Codex 技能 | 安装 Python 3 后执行 `node scripts/check-skills.mjs` |

## 提交 PR

1. 查看 `git status --short` 和 `git diff --check`，只暂存本次变更。使用自己的 Git 身份，保持 pnpm 锁文件一致。不要提交 dist、node_modules 或本机录音。
2. 提交到自己的分支并推送到 Fork，在 GitHub 发起目标为上游 main 的 PR。说明解决的问题、复现方法、验证结果及仍未覆盖的场景。界面改动附截图，手感调整给出比较条件。
3. PR 只运行检查。通过检查不代表已合并或发布。评审可直接在 PR 里讨论。讨论聚焦于具体行为和证据，尊重不同设备条件和操作习惯，不公开他人隐私。

## 在自己的 Fork 上发布

Fork 默认只执行检查，开发无需配置 Pages。要独立发布，请先启用 Actions，创建专用 gh-pages 分支并在 Settings → Pages 选择该分支的根目录。在 Settings → Secrets and variables → Actions → Variables 添加仓库变量 DEPLOY_PAGES，值为 true，然后手动运行 main 的 CI and GitHub Pages。工作流会清理发布分支里的旧文件，勿把源码或其他网站放在该分支。

工作流从 GitHub API 取得本站网址，并用 version.txt 核对触发发布的源码提交。公开产物请使用干净克隆构建，保留 NOTICES.txt 与字体授权文件。
