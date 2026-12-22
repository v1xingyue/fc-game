---
name: ui-ux-pro-max
description: 为巅峰飞驰的 React 菜单、HUD、触屏、动效和可访问性提供 UI/UX Pro Max 本地检索与改进流程。
---

# 游戏界面与交互

先定位 src/App.tsx、src/navigation.ts、src/style.css 中的交互范围。选择一条完整操作路径并记录问题，例如焦点被裁切、提示与路书重叠、车辆预览与保存状态混淆。比较修改前后的桌面、手机竖屏及横屏截图。

## 查询本地资料

以下命令从仓库根目录执行，使用 Python 3 标准库。数据以英文关键词检索。无需安装第三方 Python 包。没有 Python 时可直接查看 data 下的 CSV。

```sh
python3 -B .agents/skills/ui-ux-pro-max/scripts/search.py "keyboard focus" --domain ux
python3 -B .agents/skills/ui-ux-pro-max/scripts/search.py "gaming" --domain color
python3 -B .agents/skills/ui-ux-pro-max/scripts/search.py "state hooks" --stack react
```

其他检索域有 style、prompt、chart、landing、product、typography。按需选择参考，保留游戏的橙色强调、速度感和本地字体。避免把外部字体链接或网站模板直接放进离线游戏。

## 验收

- 键盘从默认焦点开始，覆盖方向键、Tab、确认、返回、长按、弹窗关闭和焦点恢复。检查斜切按钮内部是否能看到焦点标记。
- 在 375×812、812×375 和桌面检查焦点可达、文本不截断、HUD 不遮挡赛道。用触屏同时按方向和油门，验证松手或失去捕获后不会卡键。
- 动效表达选中、充能或切换等状态，允许中断，检查 prefers-reduced-motion。操作正确性不依赖动画结束。
- 运行 node scripts/keyboard.mjs snap 与 node scripts/look.mjs touch，核对截图及浏览器报错。

脚本和数据来自 [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill)，随附 [MIT 许可](LICENSE)。
