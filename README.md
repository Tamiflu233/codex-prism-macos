<p align="center"><strong>简体中文</strong> · <a href="README.en.md">English</a></p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/studio/cover-dark.webp">
    <img src="docs/studio/cover-light.webp" width="100%" alt="Codex Prism for macOS · Borealis 互动首页">
  </picture>
</p>

<h3 align="center">给 Mac 上的 ChatGPT 和 Codex 换一张会动的首页</h3>

<p align="center">
  让像素伙伴坐在输入框上，拖动一颗流体球，或用一张热力图回看半年的工作。<br>
  Codex Prism 是独立的非官方启动器，保留原生模型菜单、附件和语音操作。
</p>

<p align="center">
  <a href="https://github.com/Tamiflu233/codex-prism-macos/releases/download/v0.7.26/Codex-Prism-Manager-726.zip"><img src="docs/studio/download-zh.svg" width="224" alt="下载 macOS 安装管理器"></a><br>
  <strong>Studio 726</strong> · Apple Silicon · macOS 13+ · Node.js&nbsp;22+
</p>

<p align="center">
  <a href="#安装与启动">安装指南</a> ·
  <a href="STUDIO.md#功能位置">功能手册</a> ·
  <a href="https://github.com/Tamiflu233/codex-prism-macos/releases">版本与下载</a> ·
  <a href="https://github.com/Tamiflu233/codex-prism-macos/issues">反馈问题</a>
</p>

## 两种新聊天首页，你更喜欢哪一种？

<p align="center">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/studio/prism-still.webp">
    <img width="49%" src="docs/studio/prism-home.webp" alt="棱镜 · 鼠标划过字符水波，像素伙伴在输入框上活动">
  </picture>
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/studio/borealis-still.webp">
    <img width="49%" src="docs/studio/borealis-home.webp" alt="Borealis · 双击标题翻牌、拖动流体球、切换薄荷色">
  </picture>
</p>

**棱镜**　移动鼠标，背景里的字符会漾开一圈水波。在「伙伴 → 自由编队」挑选 1 到 4 只桌宠。开启顺滑或灵动模式后，拖动换位，长按摸摸。

**Borealis**　打开「Borealis 首页」和「实时 3D」，让点阵跟着指针转动。试试双击标题翻牌，把陶瓷摆件拖到角落，再从底栏给流体球换个颜色。切回棱镜，原来的壁纸和桌宠还在。

按 <kbd>⌥</kbd> <kbd>⇧</kbd> <kbd>P</kbd> 打开面板，在「外观 → 主题模式」随时切换。两套首页都支持兼容桌面客户端中的 ChatGPT 和 Codex 模式。

*首页动图来自 Studio 726。页面预览使用离线模拟窗口和示例数据，部分细节沿用早期版本的演示。*

## 从壁纸到一行代码

<p align="center">
  <img width="49%" src="docs/studio/fjord-dark.png" alt="冰川深色，蓝色链接与深蓝代码块">
  <img width="49%" src="docs/studio/sakura-light.png" alt="花信浅色，同一段代码换上樱粉色">
</p>

白天用浅色「花信」，晚上换成深色「冰川」。链接、行内代码和代码块会一起换色。棱镜有 **6 组深浅配色** 和 **4 套经典配色**，Borealis 则有暖陶、丁香、薄荷和深海夜。

在「壁纸」挑一张喜欢的风景，15 张内置壁纸最高支持 **4K**，也可以导入自己的照片或视频，再叠一层动态极光。想回到纯粹的光影，点选黑曜、暖炭、冷晶或暖白，壁纸会收起，收藏照常保留。

<details>
<summary><strong>展开主题画廊</strong> · 看看 6 组配色和会话预览</summary>

![暖炭会话与冰川、松烟、花信、日暮、星环、潮汐主题画廊](docs/studio/gallery.webp)

[松烟的 Retina 细节](docs/studio/grove-726.png) · [浅色首页](docs/studio/home-light.png) · [Dot 的观星台壁纸](docs/studio/dot-scene.png) · [字符水波近景](docs/studio/retina.png)

</details>

## 这半年用了多少 Token？这轮对话还剩多少上下文？

<p align="center">
  <img width="43%" src="docs/studio/chatgpt-prism.png" alt="ChatGPT 新聊天页上的 Codex 每日用量热力图">
  <img width="55%" src="docs/studio/context.webp" alt="上下文试管显示已用与剩余容量、缓存命中率及输出估速">
</p>

- **回看用量**　在棱镜新聊天页切换 7 天、30 天或 26 周，悬停看每天的 Token 数。热力图自己滚动，输入框留在原位。这里统计的是 **Codex 用量**，不含 ChatGPT 消息。
- **查看当前对话**　将鼠标停在输入框的上下文百分比上，试管会显示已用和剩余比例。有相应读数时，还能查看缓存命中率和估算输出速度。单行输入或空间不足时，统计条自动让位。

[了解用量来源与关闭方式](#用量与隐私)

## 藏在交互里的小细节

<p align="center">
  <img width="48%" src="docs/studio/clock.gif" alt="Borealis 会话时钟在数字和指针间切换，双击散开星光">
  <img width="50%" src="docs/studio/effort.png" alt="星环配色的推理等级滑块">
</p>

单击 Borealis **会话标题旁的时钟**，在数字钟和指针钟之间切换。双击，指针旋转，星光散开。打开模型菜单，拖动原生**推理等级滑块**，轨道会掠过一道主题色的光。

想专心读完一段长对话？打开「工坊 → 深度阅读」，从对话目录搜索已加载的提问，跳回想找的那一轮。长行自动换行，已输出完毕的代码块达到 48 行就能手动折叠。

- **我的搭配**　在「工坊」保存 3 套常用配色、动效与阅读设置。壁纸和伙伴单独管理。
- **能效模式**　在「外观」或「动效」暂停实时 3D、视频壁纸、点阵和桌宠动画。关闭后恢复原来的动效设置。

## 安装与启动

需要 **Apple Silicon Mac、macOS 13 或更高版本、[Node.js 22+](https://nodejs.org/zh-cn/download)**，以及位于 `/Applications` 或 `~/Applications` 的兼容官方桌面客户端。安装管理器包含完整的 Prism 应用，Node.js 和官方客户端需另行安装。Intel Mac 暂无预编译版。

> [!IMPORTANT]
> 应用采用本地临时签名，**未经 Apple 公证**，macOS 可能拦截首次启动。可先在下载目录运行 `shasum -a 256 Codex-Prism-Manager-726.zip`，与 [SHA256SUMS.txt](https://github.com/Tamiflu233/codex-prism-macos/releases/download/v0.7.26/SHA256SUMS.txt) 的同名文件核对，或审阅源码后自行构建。

1. **下载**　解压 [Codex-Prism-Manager-726.zip](https://github.com/Tamiflu233/codex-prism-macos/releases/download/v0.7.26/Codex-Prism-Manager-726.zip)。保存工作，等当前任务完成后，按 **⌘Q** 完全退出 ChatGPT / Codex。
2. **安装**　打开 **Codex Prism Manager.app**，点「安装」。完成后从个人「应用程序」打开 `~/Applications/Codex Prism.app`。
3. **选主题**　按 **⌥⇧P**（Option + Shift + P）或点标题栏的棱镜，在「外观」选主题。在「系统」中可确认 **Studio 726**。

想用回原生界面，按 **⌘Q** 完全退出后，从官方图标重新启动即可。Prism 通过本机进程管道在运行时加载界面脚本，官方应用包保持原样。

## 用量与隐私

偏好设置保存在 `~/.codex-prism`。以下用量功能可使用客户端内置的 Codex CLI，无需另装。CLI 的登录账号可能与当前窗口不同。

- **棱镜**　热力图默认开启，通过内置 CLI 请求账号的每日汇总，不扫描本地会话文件。关闭「外观 → 新聊天 → 活动热力图」即可停用这张卡片及相关请求。[数据来源与刷新规则](STUDIO.md#数据来源)
- **Borealis**　优先显示客户端已有的额度读数。展开用量或刷新额度时，默认可按需调用内置 CLI。在「外观 → Borealis → 首页内置 CLI」选择「仅总览」或「关闭」可限制调用。

<details>
<summary><strong>客户端更新后怎么办？如何升级、回退或卸载？</strong></summary>

- 官方客户端改版可能影响部分功能。先完全退出，再从 Prism 启动。在「系统 → 界面兼容性 → 检查当前窗口」查看当前页面识别结果。
- 升级请使用[本仓库的安装管理器](https://github.com/Tamiflu233/codex-prism-macos/releases)。应用内的更新检查、赞助二维码和部分链接仍属于上游 Mac 项目。
- 管理器支持重装和恢复一份可用的旧版备份。卸载只将 Prism 应用移入废纸篓，保留设置、壁纸和已有备份。[管理器使用说明](STUDIO.md#安装重装恢复和卸载)
- 管理器版本为 0.7.26，启动器版本为 0.3.6，构建号均为 **726**。

</details>

<details>
<summary><strong>从源码构建与测试</strong></summary>

下载 [Studio 726 源码](https://github.com/Tamiflu233/codex-prism-macos/releases/download/v0.7.26/Codex-Prism-Mac-Studio-726-source.zip) 或检出 [v0.7.26](https://github.com/Tamiflu233/codex-prism-macos/tree/v0.7.26)。标签保留打包时的原始文件，内含的 README 仍指向上一公开版。安装 726 请使用本页下载链接。

准备好 Node.js 和 Xcode 命令行工具后，在源码根目录执行以下命令。

```sh
npm test
npm run build
bash installer/build.sh
bash installer/test.sh
```

应用和管理器分别输出到 `outputs/Codex-Prism-Mac.zip` 和 `outputs/Codex-Prism-Manager.zip`。可选的 `npm run test:renderer` 需要 Chrome 和可解析的 `playwright-core`。[构建和来源](STUDIO.md#构建和来源)

</details>

## 来源和许可

这是独立维护的非官方衍生版，基于 [YZLSHAKE 的 Mac 移植](https://github.com/YZLSHAKE/codex-prism-mac) 和 [XiGuaOhh 的 Codex Prism](https://github.com/XiGuaOhh/codex-prism)。原作 [Obsidian Prism](https://github.com/RMvdesi/obsidian-prism) © 2026 RMvdesi。统计条、滑块和试管交互参考 [YunMoQing 的 Codex Iris Prism](https://github.com/YunMoQing/Codex-Iris-Prism)。Borealis 移植自 [TsunamiFisher / Codex Borealis](https://github.com/TsunamiFisher/codex-borealis) 和 [RMvdesi / Prism Borealis Console](https://github.com/RMvdesi/prism-borealis-console)，详见[素材与引擎署名](assets/borealis-live/NOTICE)。本项目与 OpenAI 及上游作者没有官方隶属或背书关系。

[GPL-3.0-only](LICENSE) · [修改记录与署名](NOTICE) · [第三方声明](THIRD_PARTY_NOTICES.md) · [上游 Mac 历史说明](README.zh-CN.md)
