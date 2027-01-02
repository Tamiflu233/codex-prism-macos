# Codex Prism for macOS

**Studio 726** 为 Apple Silicon Mac 上的 ChatGPT / Codex 桌面客户端提供主题、动态壁纸、像素伙伴和用量视图。通过独立启动器加载，保留官方应用包和原生模型菜单。

[**下载 macOS 安装管理器**](https://github.com/Tamiflu233/codex-prism-macos/releases/download/v0.7.26/Codex-Prism-Manager-726.zip) · [全部版本](https://github.com/Tamiflu233/codex-prism-macos/releases) · [使用手册](STUDIO.md) · [反馈问题](https://github.com/Tamiflu233/codex-prism-macos/issues) · [English](README.en.md)

| Borealis · 互动首页 | 棱镜 · 热力图与像素伙伴 |
| --- | --- |
| ![Borealis 的时钟、流体球和陶瓷摆件](docs/studio/chatgpt-borealis.png) | ![棱镜的活动热力图、桌宠和单行输入框](docs/studio/chatgpt-prism.png) |

*两张预览均来自离线模拟的 ChatGPT 新聊天页，使用示例数据。用量卡片展示 Codex 用量，不统计 ChatGPT 消息。*

## Studio 726 更新

- 点选黑曜、暖炭、冷晶或暖白时，棱镜会收起旧壁纸，保留光影偏好、图库和收藏。升级后如需恢复经典背景，点一次当前配色即可。
- 15 张内置风景默认关闭景深模糊，按屏幕尺寸和倍率生成最高 3840 × 2160 的画面。本地图片和视频沿用原来的模糊设置。
- 发送消息时，即使输入框短暂隐藏或重建，壁纸也会留在会话区域。

| 松烟 · 725 | 松烟 · 726 |
| --- | --- |
| ![725 默认景深下的松林](docs/studio/grove-725.png) | ![726 两倍屏上清晰的树枝](docs/studio/grove-726.png) |

*在相同的两倍屏模拟窗口截取同一区域。点击图片可查看原尺寸。*

## 两套主题与常用功能

- **两套首页**。按 **⌥⇧P**，在「外观 → 主题模式」选择棱镜或 Borealis。棱镜保留动态壁纸、字符水波和桌宠。Borealis 有独立配色、可拖动的陶瓷摆件、跟随指针的点阵和流体球。打开「Borealis 首页」和「实时 3D」即可互动。
- **ChatGPT 新聊天**。修复启动时替换输入框后首页美化消失的问题。保留原生附件、语音、模型菜单和单行输入框。Dot 和已有会话不会显示首页热力图。
- **会话**。Borealis 的会话时钟单击可切换数字和指针，双击可触发星光动画。链接与代码配色跟随主题，修复波浪下方露出正文的问题。
- **能效模式**。在「外观」或「动效」顶部开启，暂停实时 3D、视频壁纸、点阵和桌宠动画。关闭后恢复原来的动效偏好。

[浅色主题](docs/studio/home-light.png) · [Dot 观星台壁纸](docs/studio/dot-scene.png) · [Retina 字符水波](docs/studio/retina.png)

## 棱镜热力图与窗口表现

新聊天页优先给输入框、项目选择器和发送按钮留出空间。用量卡片和日期格在热力图内部滚动，滚到底后页面保持原位。切换 7 天、30 天或 26 周时，输入框和桌宠的位置保持不变。窗口较矮时，日期筛选也可以在面板内滚动。

新聊天热力图提供「总览」「每日明细」「账户」三个视图。总览展示六项指标，每日明细可翻页。切换视图保留日期格，不重复请求用量。在支持的新聊天布局中，左上方两枚胶囊分别选择设备和项目，桌宠在输入框右上沿活动。

暖炭、黑曜、冷晶和暖白的点阵与底光现在各自流动。输入、滚动或切到后台时暂停。按 **⌥⇧P**，在「外观 → 主题画廊」可关闭「背景光影」。已打开的会话之间切换时复用桌宠和背景画布，避免重复读取未改动的代码块。重新打开新聊天时，热力图可以先显示近期快照，刷新时只更新变化的格子。[查看适用条件和测试方法](STUDIO.md)

## 第一次使用

需要 **Apple Silicon、macOS 13 或更高版本、[Node.js 22+](https://nodejs.org/)**，以及安装在系统或个人「应用程序」目录的兼容官方客户端。安装包不含 Node.js 或官方客户端。Intel Mac 暂无预编译版本。

1. 保存工作，等任务结束后按 **⌘Q** 完全退出 ChatGPT / Codex。下载并解压 [Codex-Prism-Manager-726.zip](https://github.com/Tamiflu233/codex-prism-macos/releases/download/v0.7.26/Codex-Prism-Manager-726.zip)。打开 **Codex Prism Manager.app**，点「安装」。管理器已包含完整应用。
2. 打开个人应用程序目录中的 `~/Applications/Codex Prism.app`。
3. 按 **⌥⇧P**（Option + Shift + P）或点标题栏的棱镜，在「系统」中确认 **Studio 726**。进入「外观 → 主题画廊」选配色，在「工坊 → 我的搭配」保存常用组合。

管理器版本为 0.7.26，启动器版本为 0.3.6，两者的构建号均为 **726**。

本版采用本地临时签名，**未经 Apple 公证**，macOS 可能拦截首次打开。可先核对 [SHA256SUMS.txt](https://github.com/Tamiflu233/codex-prism-macos/releases/download/v0.7.26/SHA256SUMS.txt) 或审阅源码后自行构建。在下载目录运行 `shasum -a 256 Codex-Prism-Manager-726.zip`，对照同名文件一行。

## 可以试试

- **换个主题**。六组深浅配色和四套经典主题，支持本地图片、视频壁纸及像素伙伴。滑块星光、上下文试管和输入框光效跟随主题色。
- **查看用量**。主窗口点「新聊天」查看 26 周、30 天或 7 天的活动热力图。在会话中悬停上下文百分比查看试管。工具栏空间不足时统计条自动精简或隐藏。
- **阅读代码**。在「工坊」设置对话目录、长代码折叠、换行、字号和行距。可按需开启低电量模式下的动效精简。

<details>
<summary>Studio 705 修复了 Dot 中的热力图和桌宠位置，点此预览</summary>

热力图只在明确识别的主窗口新聊天页出现。进入 Dot 后不再请求热力图数据。调整窗口大小或展开附件时，桌宠会跟随输入框。无需关闭主窗口的热力图。

![Dot 模拟窗口，桌宠停在单行输入框上沿](docs/studio/dot.png)

</details>

## 数据与兼容性

Prism 通过本机进程管道连接它启动的客户端，在运行时加载界面脚本。主题与个人设置保存在 `~/.codex-prism`。棱镜默认开启的热力图使用客户端随附的 Codex CLI，以其登录账号请求每日汇总，不扫描本地会话文件。可在「外观 → 新聊天 → 活动热力图」关闭卡片及相关请求。[数据来源与限制](STUDIO.md#数据来源)

Borealis 默认优先显示客户端已有的额度读数。展开用量或刷新额度时可按需使用客户端内置的 CLI，无需另装。CLI 的登录账号可能与当前窗口不同。可在「外观 → Borealis → 首页内置 CLI」选择「仅总览」或「关闭」。

- **官方客户端更新后**，完全退出再从 Prism 启动。如果界面异常，在「系统 → 界面兼容性」检查当前窗口。客户端改版可能导致部分功能失效。
- **升级或恢复**，请用[本仓库 Releases](https://github.com/Tamiflu233/codex-prism-macos/releases) 中的管理器。支持重装及恢复一份可用的旧版备份。应用内的更新检查、赞助二维码和部分链接仍属于上游 Mac 项目。
- **回到原生界面**，完全退出后从官方图标启动。管理器卸载只将 Prism 应用移入废纸篓，保留个人设置、壁纸和已有备份。

## 从源码构建

[Studio 726 对应源码](https://github.com/Tamiflu233/codex-prism-macos/releases/download/v0.7.26/Codex-Prism-Mac-Studio-726-source.zip) 与 [v0.7.26 标签](https://github.com/Tamiflu233/codex-prism-macos/tree/v0.7.26) 一致。标签保留了打包时的原始文件。安装请使用本页顶部的 726 下载链接，源码快照内的 README 仍指向上一公开版本。解压后在源码根目录运行以下命令。构建还需要 Xcode 命令行工具。

```sh
npm test
npm run build
bash installer/build.sh
bash installer/test.sh
```

应用和管理器分别输出到 `outputs/Codex-Prism-Mac.zip` 和 `outputs/Codex-Prism-Manager.zip`。可选的 `npm run test:renderer` 需要 Chrome 和可解析的 `playwright-core`。详见[构建和来源](STUDIO.md#构建和来源)。

## 来源和许可

这是独立维护的非官方衍生版，基于 [YZLSHAKE 的 Mac 移植](https://github.com/YZLSHAKE/codex-prism-mac) 和 [XiGuaOhh 的 Codex Prism](https://github.com/XiGuaOhh/codex-prism)。原作 [Obsidian Prism](https://github.com/RMvdesi/obsidian-prism) © 2026 RMvdesi。统计条、滑块和试管交互参考 [YunMoQing 的 Codex Iris Prism](https://github.com/YunMoQing/Codex-Iris-Prism)。Borealis 移植自 [TsunamiFisher / Codex Borealis](https://github.com/TsunamiFisher/codex-borealis) 和 [RMvdesi / Prism Borealis Console](https://github.com/RMvdesi/prism-borealis-console)，详见[素材与引擎署名](assets/borealis-live/NOTICE)。本项目与 OpenAI 及上游作者没有官方隶属或背书关系。

[GPL-3.0-only](LICENSE) · [修改记录与署名](NOTICE) · [第三方声明](THIRD_PARTY_NOTICES.md) · [上游 Mac 历史说明](README.zh-CN.md)
