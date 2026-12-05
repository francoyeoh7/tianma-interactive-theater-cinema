# 天马互动剧场 · 影游版

互动剧和互动影游的 Web Demo。两个频道各有五部作品。项目是纯静态 HTML、CSS、JavaScript 和媒体资源。

[公开 Demo](https://francoyeoh7.github.io/tianma-interactive-theater-cinema/) · [开发交接与验收](docs/HANDOFF.md) · [本次固定版 ZIP](https://github.com/francoyeoh7/tianma-interactive-theater-cinema/archive/refs/tags/handoff-2026-12-05.zip)

## 本地运行

在包含 `index.html` 的项目目录运行以下命令，打开终端显示的地址。播放器依赖 HTTP Range 请求来定位视频。

```sh
npx serve .
```

可从「互动剧」进入竖屏 Feed，从「互动影游」进入片库，或在「榜单」浏览示例排行。播放进度、存档、评论和演示钱包保存在当前浏览器。公开 Demo 在新设备上会建立独立的本地记录。

## 素材署名

《雪线寻踪》改编自 Blender Foundation 的开放电影《Sintel》。本 Demo 重新剪辑了画面和音频，并加入中文交互叙事。© copyright Blender Foundation | durian.blender.org。[原片与素材授权](https://durian.blender.org/sharing/) · [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)
