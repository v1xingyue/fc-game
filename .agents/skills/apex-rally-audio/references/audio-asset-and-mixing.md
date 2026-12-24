# 赛车音频资产与混音验收

## 资产登记字段

每个外部文件至少登记：

| 字段 | 内容 |
| --- | --- |
| 文件 | `public/sfx/...` 的实际路径 |
| 用途 | 引擎循环、掠过、漂移、撞击、UI 等 |
| 来源 | 官方页面或仓库 URL |
| 作者 | 页面声明的作者或库名 |
| 许可证 | CC0、MIT、项目许可等 |
| 使用边界 | 可嵌入游戏、是否禁止独立再分发 |
| 处理 | 裁剪、归一化、滤波、是否循环 |
| 验证日期 | 当前核验日期 |

## 建议状态表

| 状态 | 连续参数 | 主要声音 | 关键事件 |
| --- | --- | --- | --- |
| 发车 | `rpm`, `throttle` | 怠速/发动机负载 | 倒计时、GO、启动排气 |
| 加速 | `v`, `rpm`, `gear` | 发动机循环、风、路面 | 换挡、爆转 |
| 高速 | `v`, `throttle` | 引擎高频、风压、路噪 | 掠过、增压 |
| 漂移 | `slide`, `sliding`, `side` | 胎叫、砂石、路肩 | 起漂、回正、充能 |
| 飞跃 | `air` | 轮胎/路面淡出、风 | 起跳、落地 |
| 碰撞 | `hit`, `rolling` | 车身、悬挂、碎石 | 撞击、翻滚恢复 |
| 天气 | `weather` | 雨、雪、风、雷、混响 | 天气切换、雷击 |
| 结算 | `phase` | 音乐淡出/冲线主题 | 新纪录、冲线 |

## 代码约束

- 连续层集中在 `sound.update()`，使用 `setTargetAtTime` 或同等平滑控制。
- 事件层使用状态边沿，例如 `previousAir`、`previousShift`、`previousBrake`，不得由渲染帧直接重复触发。
- 外部采样通过 `decodeAudioData` 缓存，连到 `fx` 总线；失败时静默回退到合成层。
- `reset()` 必须清除事件边沿和音源状态；暂停只 suspend/resume，不重建循环。
- `scripts/portable.mjs` 必须把每个外部采样转换为 data URL，离线测试必须确认零网络请求。

## 最小回归

```sh
npm test
npm run build
node scripts/drift-audio.mjs
node scripts/effects.mjs
node scripts/keyboard.mjs
npm run build:offline
npm run test:offline
```

如果更改了事件映射，补一个可重复的浏览器断言；如果只是替换素材，至少用 `ffprobe` 检查文件可读、用浏览器测试确认解码和离线加载。
