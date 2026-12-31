# 用你的 Agent 生成 2026→2027 跨年路线

把以下的内容发给你的 Agent（比如 GPT、AGY / Antigravity、Kimi、Claude、Codex 等），生成你的专属跨年路线：

````markdown
帮我在当前 `fc-game`（巅峰飞驰）仓库里，制作一条属于我的 **2026 → 2027 跨年概念路线**（约 15 km，四区段）。

1. **梳理我的 2026 年足迹**
   - 如果你能访问本机记录，请检索我 2026 年的 Agent 交互记录与项目足迹（例如 `~/.gemini/antigravity-cli/brain/`、`~/.claude/history.jsonl`、`~/.codex/session_index.jsonl` 或常用仓库的 `git log`），提炼春夏秋冬四个阶段的代表性项目、技术难题或里程碑。
   - 如果你在云端或无法读取本机文件，请先向我收集我 2026 年最难忘的 4 个关键词/项目，再开始设计。

2. **设计 15.00 km 概念路线**
   - 在 `src/` 下新增或更新路线文件（参考 `src/newYear.ts` 与 `src/road.ts`），在 `src/stages.ts` 中注册关卡（保留现有 `SS 01` 与五座 `cityStyle` 城市赛道，不破坏 `scripts/road.test.mjs` 中的城市列表断言）。
   - 全长 `length = 15000`（15.00 KM），划分 4 个主题区段（`sectors`），分别对应 2026 的四个阶段直到冲入 2027。
   - 合理安排 `turns`（≥ 35 处）、`bridges`（建议起止里程为 16 的倍数）、`tunnels`、`jumps` 与高程曲线 `grade`：
     - 保持 `notes` 时间/里程严格有序且互不重叠（`prev.end <= next.at`），终点 `冲线` 结束于 `15000`。
     - 保持 `next.z < prior.z`（每处航向绝对值控制在合理范围，避免回头路），高差 `max - min > 65`，最大坡度 `0.12 < maxGrade < 0.26`。
   - 在 `src/climate.ts` 中为这条赛道配置动态天气（例如雨季、雪线与冲线前的放晴）。

3. **补齐测试与浏览器验收**
   - 在 `scripts/road.test.mjs` 中为新路线补充几何连续性、坡度范围、区段边界与路书顺序测试。
   - 若新增了 `stages` 条目，同步检查 `scripts/cities.mjs` 的 `cityViews` 采样数组长度。
   - 依次执行并确认全部通过：
     - `npm test`
     - `npm run build`
     - 启动开发服后运行 `node scripts/stage-views.mjs snow-ridge <你的stage-id>` 检查发车/弯道/桥隧/驾驶舱/冲线截图
     - 运行 `node scripts/cities.mjs` 验证键盘选图、窄屏适配与 AI 完赛
````

---

## 参考实现与规范速查

仓库内已内置一条示例跨年路线 **`SS 08 · 跨年 · 2026→2027`**，可直接作为模板对照：

- 路线几何与四区段定义：[src/newYear.ts](../src/newYear.ts)
- 赛道注册与成绩隔离键：[src/stages.ts](../src/stages.ts)
- 动态天气分段：[src/climate.ts](../src/climate.ts)
- 几何与路书单元测试：[scripts/road.test.mjs](../scripts/road.test.mjs)
- 浏览器截图与全赛道跑测：[scripts/stage-views.mjs](../scripts/stage-views.mjs)、[scripts/cities.mjs](../scripts/cities.mjs)

## 本地试驾

```bash
npm start          # 首次启动安装锁定依赖并运行 Vite（127.0.0.1:5173）
# 之后可用 npm run dev
```

打开浏览器进入「选择地图」，选中你的跨年赛道即可用键盘（`WASD` / 方向键驾驶，`Shift` 手刹，`Space` 增压，`C` 切换视角，`G` 切换小地图）或触屏开始 2026→2027 跨年计时赛。
