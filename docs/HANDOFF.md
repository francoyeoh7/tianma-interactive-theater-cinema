# 天马互动剧场 · 开发交接

**交接快照** `handoff-2026-12-05`。以这次发布的影游版为继续开发的起点。需要对照剧情轴或设置面板时，使用原版 Demo 和固定提交。原版保留作备份，后续开发使用独立分支或副本。

- [当前公开 Demo](https://francoyeoh7.github.io/tianma-interactive-theater-cinema/)
- [源码仓库](https://github.com/francoyeoh7/tianma-interactive-theater-cinema) · [固定版 ZIP](https://github.com/francoyeoh7/tianma-interactive-theater-cinema/archive/refs/tags/handoff-2026-12-05.zip)
- [原版公开 Demo](https://francoyeoh7.github.io/tianma-interactive-theater/) · [原版固定提交 9db16c4](https://github.com/francoyeoh7/tianma-interactive-theater/tree/9db16c465642a11480a14129c65e474b73eb595b)

## 从哪里开始

1. 打开当前 Demo，用手机预览从互动剧大厅上滑换作品，进播放器并打开轴和设置，再切到互动影游，从《回声矿井》进入开场与第一段可播放镜头。
2. 打开原版，亲自走一遍进播放器、拖轴预览、展开剧情树、触发分支选择。需要原 Figma、POPO 需求文档或参考视频时，请项目发起人私下转发。以实际能打开和观看的内容为准。
3. 下载固定 ZIP 或克隆源码，在含 `index.html` 的目录用 `npx serve .` 本地启动。检查视频服务器支持 HTTP Range。新设备和新域名的进度独立存于浏览器 `localStorage`。

## 产品规则

- 顶部始终按「互动剧 / 互动影游 / 榜单」排列，切换时只改选中态。互动剧大厅是竖屏全屏 Feed，手势跟手滚动并吸附。纵滑换作品，选集换同一部作品的集数，从大厅进入时续接当前进度。
- 互动影游从作品预览进入加载、独立开场和玩法。动作应改变游戏状态或结果。五部影游为《雪线寻踪》《雾港来电》《回声矿井》《远星校时》《潮汐标本》。其中《雾港来电》是场景交互，倍速作用于发信计时。其他四部有影片片段。
- 剧情轴接到当前作品的播放与已探索进度。首次向前播时播放头在已播范围右端，后方的轨道随播放更新。回退后，已走过的部分仍可往前拉。长剧用底轴精确定位、章节目录跨章、剧情树看分支。
- 原版剧情树是贴底横轨，图像节点卡沿红线排布。当前节点有白色竖播放头，红色进度块右缘紧贴播放头左侧。分支是轴上的圆形节点，下面展开带缩略图的竖向托盘。点画面或向下滑轨道可收起。保持画面优先，保留原版互动剧右上角的存档与播放设置面板。
- 横拖只预览，经过节点可磁吸，在节点松手或直接点节点才展开托盘。自然播放到强制抉择时暂停并锁轴，完成操作后续播。已探索回看、返回当前进度和确认重开各有独立入口。
- 两类播放器都用轻点暂停或继续、长按快进、松手恢复原速、长按时下滑锁倍速，轻点解锁。真实解谜和时机判定保持各自的交互规则。
- 购买和评论是本机模拟。榜单用示例数据。后续验收覆盖选集、片尾推荐、模拟购买与充值续接、评论、榜单和两频道切换。

## 代码入口

| 模块 | 文件 |
|---|---|
| 页面入口、脚本及样式的加载顺序 | `index.html` |
| 频道、片库、选集、详情、播放入口和退出返回 | `shell.js` |
| 互动剧原生纵向 Feed | `native-feed.js`、`native-feed.css`、`five-feed.css` |
| 互动剧播放器、原版剧情轴和手势 | `app.js`、`style.css`、`drama.css` |
| 互动剧原版设置面板 | `classic-menu.js`、`classic-menu.css` |
| 影游剧情轴、预览及分支托盘 | `cine-rail.js`、`cine-rail.css` |
| 影游暂停、快进、锁速 | `game-transport.js`、`game-transport.css` |
| 各影游运行状态和玩法 | `cine-game.js`（雪线）、`game.js`（雾港）、`anthology-games.js`（矿井、远星、潮汐） |
| 互动剧的剧情、作品数据和画面 | `story.js`、`drama-data.js`、`more-dramas.js`、`scenes.js` |
| 本机模拟购买、评论与榜单 | `community.js` |
| 浏览器直接加载的资源 | `media/`、`generated/figma-editable/assets/` |

## 已测与待测

- Edge 的移动触控模拟在 **320×568** 和 **390×844** 跑通《回声矿井》的大厅入口、开场、点击暂停和继续、长按 2×、松手恢复、下滑锁速、强制节点锁轴、拖过时预览、松手开托盘、回放和返回。字幕与托盘未重叠。[320 截图](screenshots/echo-branch-320.png) · [390 截图](screenshots/echo-branch-390.png)
- 《雪线寻踪》在 390×844 验证暂停、播放和倍速手势。《雾港来电》在 320×568 验证发信计时暂停与锁速。另检查了《远星校时》《潮汐标本》的开场、剧情树开合和暂停。[雪线暂停截图](screenshots/snow-pause-390.png)
- 互动剧检查了大厅真实纵滑、进播放器、原轴展开与原设置面板。真机 iOS 和 Android、所有作品的所有结局、几十分钟素材的跨章压力以及横竖屏反复切换仍待补测。继续改动前先记录复现路径和操作尺寸。
