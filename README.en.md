<p align="center"><a href="README.md">简体中文</a> · <strong>English</strong></p>

<h1 align="center">Codex Prism for macOS</h1>

<p align="center">
  <strong>One continuous wallpaper. Two interactive ways to start a chat.</strong><br>
  Interactive home screens, task progress and usage insights for ChatGPT and Codex on Mac.
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/studio/cover-dark.webp">
    <img src="docs/studio/cover-light.webp" width="100%" alt="Codex Prism featuring the Borealis home screen">
  </picture>
</p>

<p align="center">
  <a href="https://github.com/Tamiflu233/codex-prism-macos/releases/download/v0.7.31/Codex-Prism-Manager-731.zip"><img src="docs/studio/download-en.svg" width="224" alt="Download the macOS installer"></a><br>
  <a href="https://github.com/Tamiflu233/codex-prism-macos/releases/tag/v0.7.31"><strong>Studio 731</strong></a> · Apple Silicon · macOS 13+ · Node.js&nbsp;22+ · <a href="LICENSE">GPL-3.0-only</a>
</p>

<p align="center">
  <a href="#quick-start">Quick start</a> ·
  <a href="STUDIO.md#功能位置">Guide (中文)</a> ·
  <a href="#usage-and-privacy">Usage &amp; privacy</a> ·
  <a href="https://github.com/Tamiflu233/codex-prism-macos/releases">Releases</a> ·
  <a href="https://github.com/Tamiflu233/codex-prism-macos/issues">Issues</a>
</p>

## Studio 731 · A wallpaper that reaches the sidebar

<p align="center">
  <img src="docs/studio/sidebar.webp" width="46%" alt="Moonlit lake with the immersive sidebar off and on">
  <img src="docs/studio/task-feedback.webp" width="51%" alt="Task timer, test status and working pixel pets">
</p>

**Left · Immersive sidebar**　Turn on **Look → Immersive sidebar** to carry the moonlit lake behind your conversation list. Choose a separate style for the title bar. Raise **Gallery → Optics → Panels** if you want a stronger backdrop behind the text.

**Right · Task feedback**　The title bar shows elapsed time and the step reported by the client, from editing and running commands to testing and waiting for approval. A line of light traces the composer when work starts and finishes. Preview each stage under **Motion → Task feedback** without starting a task.

This release also fixes the flash on send, keeps the glow aligned when pasting long text and removes the line below the new chat title bar. [Read the release notes](https://github.com/Tamiflu233/codex-prism-macos/releases/tag/v0.7.31)

<details>
<summary><strong>Try typing snow</strong> · Works with or without pets</summary>

<p align="center">
  <img src="docs/studio/typing-snow.webp" width="85%" alt="Snowflakes rising from the caret as text is committed">
</p>

Choose **Smooth** or **Ultra** under **Motion**, then turn on **Typing snow**. For input methods such as Chinese, snow appears when you commit the text. Snow is off by default and pauses with Energy saver or reduced motion.

</details>

## Two ways to start a chat

<p align="center">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/studio/prism-still.webp">
    <img src="docs/studio/prism-home.webp" width="49%" alt="Prism with rippling text and a row of pixel companions">
  </picture>
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/studio/borealis-still.webp">
    <img src="docs/studio/borealis-home.webp" width="49%" alt="Borealis with a flipping headline, a draggable orb and ceramic objects">
  </picture>
</p>

**Prism**　Move the pointer through rippling text. Pick up to four pixel companions to sit on your composer, drag to rearrange them or hold to pet them. Enable **Pet workbench** under Task feedback to see their tools change as a task progresses.

**Borealis**　Enable **Borealis home** and **Live 3D**. Double-click the headline, drag the fluid orb and watch the dots turn toward your pointer. Borealis has its own palettes and ceramic objects. Switch back to Prism to bring back your wallpaper and pets.

Press <kbd>⌥</kbd> <kbd>⇧</kbd> <kbd>P</kbd> and open **Look → Theme family**. Both home screens work in ChatGPT and Codex modes on compatible desktop clients.

## From wallpaper to code

<p align="center">
  <img src="docs/studio/fjord-dark.png" width="49%" alt="Links and code in dark Fjord">
  <img src="docs/studio/sakura-light.png" width="49%" alt="The same conversation in light Sakura">
</p>

Choose one of **six landscape themes** in **Look → Theme gallery** to apply its matching wallpaper. Each has light and dark variants, with coordinated links, inline code, code blocks and reasoning controls. Picking one of the four classic palettes hides the wallpaper and keeps your favorites.

<details>
<summary><strong>Browse the gallery</strong> · 15 built-in landscapes up to 4K, plus your own photos and videos</summary>

![Theme gallery beside a warm charcoal conversation](docs/studio/gallery.webp)

[Grove in detail](docs/studio/grove-726.png) · [Light home screen](docs/studio/home-light.png) · [Dot at the observatory](docs/studio/dot-scene.png) · [Text ripples](docs/studio/retina.png)

</details>

## Track usage and navigate long conversations

<p align="center">
  <img src="docs/studio/chatgpt-prism.png" width="43%" alt="Daily Codex usage shown on the ChatGPT home screen">
  <img src="docs/studio/context.webp" width="55%" alt="Context gauge, cache hit rate and estimated throughput">
</p>

- **Recent activity**　Switch between 7 days, 30 days and 26 weeks. Hover over a day for a token count. The calendar scrolls independently so the composer stays in place. It shows **Codex usage**, even on the ChatGPT home screen.
- **This conversation**　Hover over the context percentage to see available capacity, cache hit rate and estimated output speed when reported. The strip hides in single-line composers and when space is tight.
- **Long threads**　Use **Studio → Reading** to search loaded prompts and jump back to a turn. Fold completed code blocks of 48 lines or more.

<details>
<summary><strong>More controls</strong> · Conversation clock, reasoning slider and Energy saver</summary>

<p align="center">
  <img src="docs/studio/clock.gif" width="48%" alt="Click to switch the clock, double-click for a burst of stars">
  <img src="docs/studio/effort.png" width="50%" alt="Reasoning effort slider with matching theme colors">
</p>

Click the clock next to a Borealis conversation title to switch between digital and analog. Double-click to spin the hands and scatter stars. Drag the native reasoning effort slider to send light along the track.

Save up to three combinations of theme, motion and reading settings in **Studio**. When running on battery, try **Energy saver** under **Look** or **Motion**. It pauses live 3D, video wallpapers, moving dots and pet animations. Turn it off to restore your preferences.

</details>

*These demos use offline mock windows and sample data from several Studio builds. Available controls and status signals depend on client version and window layout.*

## Quick start

Codex Prism is an unofficial macOS launcher. It loads UI scripts at runtime through a local process pipe, leaving the official app bundle intact. You need an **Apple Silicon Mac, macOS 13+, [Node.js 22+](https://nodejs.org/en/download)** and a compatible official ChatGPT or Codex desktop client in `/Applications` or `~/Applications`.

1. **Download and verify** the [Studio 731 manager](https://github.com/Tamiflu233/codex-prism-macos/releases/download/v0.7.31/Codex-Prism-Manager-731.zip). It includes the complete Prism app. Check its SHA-256 as described below.
2. **Install or upgrade.** Wait for active tasks to finish, save your work and quit the desktop client with <kbd>⌘</kbd> <kbd>Q</kbd>. Extract the ZIP, open **Codex Prism Manager.app** and click the 安装 (install) button to install or upgrade. Launch `~/Applications/Codex Prism.app`.
3. **Pick a theme.** Press **⌥⇧P** (Option + Shift + P) or click the prism in the title bar. Check for **Studio 731** under **System** and choose a theme in **Look**. To return to the native UI, quit and open the official app directly.

> [!IMPORTANT]
> These apps are ad hoc signed and **have no Apple notarization**. macOS may block the first launch. Before opening the manager, run `shasum -a 256 Codex-Prism-Manager-731.zip` in the download directory and compare the result with the matching entry in [SHA256SUMS.txt](https://github.com/Tamiflu233/codex-prism-macos/releases/download/v0.7.31/SHA256SUMS.txt). You can also review and build the source yourself.

[Standalone launcher](https://github.com/Tamiflu233/codex-prism-macos/releases/download/v0.7.31/Codex-Prism-Mac-Studio-731.zip) · [Complete source](https://github.com/Tamiflu233/codex-prism-macos/releases/download/v0.7.31/Codex-Prism-Mac-Studio-731-source.zip) · [Reinstall, restore and remove (中文)](STUDIO.md#安装重装恢复和卸载)

## Usage and privacy

Preferences live in `~/.codex-prism`. Usage features can call the Codex CLI bundled with the official app on demand. No separate CLI installation is required. The CLI may be signed into a different account from the current window.

| Feature | Data and controls |
| --- | --- |
| Prism heatmap | Enabled by default. Requests daily account totals as needed on opening a new chat or refreshing. No local conversation file scans or background polling. Turn off **Look → New chat → Activity heatmap** to stop these requests. [Cache and refresh rules (中文)](STUDIO.md#数据来源) |
| Borealis quota and usage | Uses recent client readings first. Opening usage or refreshing quota can invoke the bundled CLI. Choose **Overview** or **Off** under **Look → Borealis → Built-in CLI** to limit these calls. |
| Conversation stats and progress | Uses signals from the current window. Missing values appear as dashes or stay hidden. A running task without a known stage is labeled “Working”. |

## FAQ

<details>
<summary><strong>The theme disappeared after a client update. What should I check?</strong></summary>

Quit the desktop client completely and relaunch through Prism. Open **System → Interface compatibility → Check this window**. Changes to the official client layout can affect individual features. [Troubleshooting (中文)](STUDIO.md#官方客户端更新后)

When [reporting a problem](https://github.com/Tamiflu233/codex-prism-macos/issues), include your macOS, client and Studio versions and steps to reproduce. Remove account details, project paths and conversation text from screenshots.

</details>

<details>
<summary><strong>How do I upgrade, roll back or uninstall?</strong></summary>

Use the manager from [this repository’s releases](https://github.com/Tamiflu233/codex-prism-macos/releases). The in-app update checker, sponsorship QR code and some links still refer to the upstream Mac project. The manager can restore one verified previous build. Uninstall moves the Prism app to Trash and keeps your settings, wallpapers and existing backup.

The manager version is 0.7.31 and the base launcher version is 0.3.6. Both use build number **731**.

</details>

<details>
<summary><strong>How do I build and test from source?</strong></summary>

Check out [v0.7.31](https://github.com/Tamiflu233/codex-prism-macos/tree/v0.7.31), install Xcode Command Line Tools and Node.js 22+, then run these commands from the source root.

```sh
npm test
npm run build
bash installer/build.sh
bash installer/test.sh
```

The app and manager are written to `outputs/Codex-Prism-Mac.zip` and `outputs/Codex-Prism-Manager.zip`. The optional `npm run test:renderer` requires Chrome and a resolvable `playwright-core`. [Build guide (中文)](STUDIO.md#构建和来源)

The tag and source archive preserve the files used for packaging, including the earlier README with 726 downloads. Use [the 731 release assets](https://github.com/Tamiflu233/codex-prism-macos/releases/tag/v0.7.31) to install this version.

</details>

## Credits

Based on [YZLSHAKE’s Mac port](https://github.com/YZLSHAKE/codex-prism-mac), [Codex Prism by XiGuaOhh](https://github.com/XiGuaOhh/codex-prism) and [Obsidian Prism](https://github.com/RMvdesi/obsidian-prism) © 2026 RMvdesi. Usage controls also draw on [Codex Iris Prism by YunMoQing](https://github.com/YunMoQing/Codex-Iris-Prism). Borealis adapts [TsunamiFisher’s Codex Borealis](https://github.com/TsunamiFisher/codex-borealis) and [RMvdesi’s Prism Borealis Console](https://github.com/RMvdesi/prism-borealis-console). See [asset and engine credits](assets/borealis-live/NOTICE). This independent derivative has no official affiliation with or endorsement from OpenAI or the upstream authors.

[GPL-3.0-only](LICENSE) · [Modification notices](NOTICE) · [Third-party notices](THIRD_PARTY_NOTICES.md) · [Historical Mac documentation](README.upstream.md)
