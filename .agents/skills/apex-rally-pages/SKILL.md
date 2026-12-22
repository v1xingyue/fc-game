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
