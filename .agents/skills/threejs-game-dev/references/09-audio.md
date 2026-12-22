# Web Audio、配乐与离线播放

首次确认比赛时解锁 AudioContext。区分暂停恢复、关闭配乐、全局静音和销毁音源。快速切歌可能让旧的异步解码晚于新请求完成，保留 src/sound.ts 里的 generation 检查。已停止的 AudioBufferSourceNode 不能二次启动。

曲目顺序从 src/music.json 经 scripts/catalog.mjs 注入网页。单文件从 window.rallyScore 读取内嵌音频，末项为冲线音乐。改曲目时核对循环起止秒数、交叉淡化、缺少可选曲目的情况和 scripts/offline-music.mjs 中的测试数据。运行断网测试并检查暂停恢复后只有一首配乐。
