---
name: apex-rally-pages
description: 排查 fc-game 的 GitHub Actions CI/CD、gh-pages 分支、单文件构建和线上版本，或在用户要求发布时验证发布结果。
---

# GitHub Pages 发布

## 先核对环境

从根目录检查 git status -sb、git remote -v、git var GIT_AUTHOR_IDENT、git var GIT_COMMITTER_IDENT 和 gh api user --jq .login。不要将示例账号写入贡献者的 Git 配置。排查阶段使用只读查询，无需推送。

```sh
gh run list --limit 5
gh api 'repos/{owner}/{repo}/pages' --jq '{html_url,build_type,source,status}'
gh api 'repos/{owner}/{repo}/pages/builds/latest' --jq '{status,commit,error}'
```

## 区分两个提交

main 的源码触发 .github/workflows/pages.yml。PR 执行检查，主分支通过测试后将构建输出同步到 gh-pages 根目录，保留 .git 并生成 .nojekyll 与 version.txt。工作流检查 GitHub 是否已开始构建，必要时才补发请求。不要把源代码、个人配置或本地可选录音复制到发布分支。

Pages API 的构建 commit 应对应 gh-pages 的发布提交。站点 version.txt 应匹配本次触发的源码提交。并发更新时用工作流的 headSha 核对。分叉仓库需先准备 gh-pages 分支、启用分支根目录发布，并设置仓库变量 DEPLOY_PAGES=true。工作流自动读取本站地址。

## 验证与排障

用户要求发布时，仅提交相关文件。跟踪 gh run watch RUN_ID --exit-status，检查独立的 Pages 构建任务。验证站点首页、相对资源和 Apex-Rally.html。区分测试失败、分支写权限、Pages 来源错误和缓存延迟。先查 gh run view RUN_ID --log-failed 与 Pages 状态，避免重复触发构建。回滚优先通过已确认的源码修复恢复，避免强推覆盖历史。

## Android APK 与应用内更新

修改 Android 外壳或发布工作流时，检查 android/app/build.gradle、AppUpdater.java、UpdatePolicy.java 和 scripts/android-release.mjs。正式更新频道是 Pages 网址下的 downloads/android-update.json，网页与 APK 使用同一份测试后的资源；APK 必须排除单文件 Apex-Rally.html，避免重复打包。

- 出现 Actions Node 运行时弃用告警时，检查具体 Action 版本的 action.yml 中 runs.using；actions/setup-node 的 node-version 只控制项目构建，不能升级其他 Action 自身的运行时。当前各 JavaScript Action 均声明 node24，Gradle setup 使用 v6.5.0；不要启用 ACTIONS_ALLOW_USE_UNSECURE_NODE_VERSION 回退。浏览器与 Android job 保持 Ubuntu 24.04，满足锁定 Playwright 的 Chromium 支持范围。
- CI 出现 sdkmanager: command not found 时，先检查 SDK 初始化与 PATH；使用 android-actions/setup-android 显式初始化，再安装 Platform 36 和 Build Tools 36.0.0，不依赖托管运行器的预装路径。本机 SDK 可用不能证明 CI 环境已就绪，修正后需重跑 Android job 验证。
- main 发布需四个签名 Secrets：ANDROID_KEYSTORE_BASE64、ANDROID_KEYSTORE_PASSWORD、ANDROID_KEY_ALIAS、ANDROID_KEY_PASSWORD。复用原密钥，不能每次生成新密钥；.android-signing/ 是忽略提交的本地备份，禁止暂存或上传到公开 artifact。PR 和未发布的 Fork 只构建禁用更新频道的 debug 包。
- 发布清单绑定 APK 的 SHA-256、大小、版本号、包名和证书摘要。生成前检查线上清单的签名连续性及递增版本；同一源码重跑同一版本可通过，不同源码不能复用版本。部署完成后同时核对 version.txt 与清单 commit，勿把 gh-pages 自己的哈希当源码版本。
- 用实际 JDK 21 运行 ./gradlew assembleRelease testReleaseUnitTest lintRelease（在 android/，签名和频道环境变量见 README）。npm test 覆盖清单生成和签名/版本连续性；原生单元测试覆盖更新策略。用 SDK apksigner verify 验证产物，再检查 APK 的 assets/public/ 资源及 NOTICES.txt。Android job 限时 30 分钟，下载超时先查失败依赖，不要直接更换签名或跳过校验。
- 应用只接受同一 HTTPS 来源、相同包名和签名、更高版本的 APK，校验后由系统确认安装。未知来源授权、取消下载/安装、后台恢复与覆盖安装后存档保留仍需真机验收；JVM 测试和 Lint 不能代替这些检查。首次由旧 debug 包切换到正式签名通常需卸载，需告知存档会清除。
