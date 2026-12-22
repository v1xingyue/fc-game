# 项目结构与资源加载

在根目录用 npm start 启动，入口为 index.html → src/App.tsx。菜单先加载，车库与比赛各自懒加载 Preview 和 World。把依赖 WebGL 的代码留在渲染模块，避免仅打开主菜单就构建整条赛道。

沿用 TypeScript 严格模式和现有 pnpm 锁文件。添加资源先确认是否供离线版使用。网页使用相对路径，单文件用 scripts/portable.mjs 嵌入。修改资源或拆分模块后，检查根路径以外的 Pages 子目录、首次加载和断网打开，避免外链字体或隐式 CDN。
