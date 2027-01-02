<p align="center"><a href="README.md">简体中文</a> · <strong>English</strong></p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/studio/cover-dark.webp">
    <img src="docs/studio/cover-light.webp" width="100%" alt="Codex Prism for macOS · Borealis interactive home">
  </picture>
</p>

<h3 align="center">A new home for ChatGPT and Codex on your Mac</h3>

<p align="center">
  Give a pixel pet a seat on your composer, drag a liquid orb across the screen, or look back on six months of coding.<br>
  Codex Prism is an unofficial launcher that keeps the native model picker, attachments and voice controls.
</p>

<p align="center">
  <a href="https://github.com/Tamiflu233/codex-prism-macos/releases/download/v0.7.26/Codex-Prism-Manager-726.zip"><img src="docs/studio/download-en.svg" width="224" alt="Download the macOS installer"></a><br>
  <strong>Studio 726</strong> · Apple Silicon · macOS 13+ · Node.js&nbsp;22+
</p>

<p align="center">
  <a href="#install-and-launch">Installation</a> ·
  <a href="STUDIO.md#功能位置">Guide (中文)</a> ·
  <a href="https://github.com/Tamiflu233/codex-prism-macos/releases">Releases</a> ·
  <a href="https://github.com/Tamiflu233/codex-prism-macos/issues">Report an issue</a>
</p>

## Two ways to start a chat

<p align="center">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/studio/prism-still.webp">
    <img width="49%" src="docs/studio/prism-home.webp" alt="Prism with rippling text and pixel pets moving along the composer">
  </picture>
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/studio/borealis-still.webp">
    <img width="49%" src="docs/studio/borealis-home.webp" alt="Borealis with a title flip, a draggable orb and a switch to Mint">
  </picture>
</p>

**Prism** · Move the pointer to send ripples through a field of characters. Pick one to four companions under **Pets → Custom team**. In Smooth or Ultra mode, drag a pet to move it or press and hold to give it a pat.

**Borealis** · Turn on **Borealis home** and **Live 3D** to watch the dots turn toward the pointer. Double-click the title to flip it, drag the ceramics around and pick a new skin for the orb in the bottom bar. Switch back to Prism to see your wallpaper and pets again.

Press <kbd>⌥</kbd> <kbd>⇧</kbd> <kbd>P</kbd> and switch between the two under **Look → Theme family**. Both work in ChatGPT and Codex modes in compatible versions of the desktop app.

*The home animations show Studio 726. Previews use offline test windows and sample data. Some close-ups come from earlier builds.*

## A palette that reaches all the way into your code

<p align="center">
  <img width="49%" src="docs/studio/fjord-dark.png" alt="Fjord in dark mode with blue links and a navy code block">
  <img width="49%" src="docs/studio/sakura-light.png" alt="The same snippet in Sakura light mode with pink highlights">
</p>

Start the day in Sakura and settle into Fjord after dark. Links, inline code and syntax colors follow along. Prism includes **six light and dark pairs** and **four classics**. Borealis has four palettes of its own, from Terracotta and Lilac to Mint and Deep Night.

Choose from **15 landscapes** rendered at up to **4K** in **Gallery**, or import your own photo or video. Layer an animated aurora over the image. To bring back just the glow, select Obsidian, Charcoal, Crystal or Alabaster. Your favorites stay in the gallery.

<details>
<summary><strong>Open the theme gallery</strong> · Six palettes alongside a conversation</summary>

![A Charcoal conversation and the Fjord, Grove, Sakura, Copper, Orbit and Tide palettes](docs/studio/gallery.webp)

[Grove on Retina](docs/studio/grove-726.png) · [Light home](docs/studio/home-light.png) · [Observatory wallpaper in Dot](docs/studio/dot-scene.png) · [Glyph ripple detail](docs/studio/retina.png)

</details>

## From six months of usage to the context left in this chat

<p align="center">
  <img width="43%" src="docs/studio/chatgpt-prism.png" alt="Codex activity heatmap above the ChatGPT composer">
  <img width="55%" src="docs/studio/context.webp" alt="Context vial with used and remaining capacity, cache hits and estimated output speed">
</p>

- **Look back** · On the Prism home screen, choose 7 days, 30 days or 26 weeks and hover over a date for the daily token count. The heatmap scrolls independently so the composer stays in place. It tracks **Codex usage** and excludes ChatGPT messages.
- **Check this chat** · Hover over the context percentage in the composer to see how much room remains. The panel also shows the cache hit rate and estimated output speed when available. The strip makes way for your text in single-line and narrow layouts.

[Where the numbers come from and how to turn them off](#usage-and-privacy)

## Small interactions worth discovering

<p align="center">
  <img width="48%" src="docs/studio/clock.gif" alt="Borealis conversation clock switching between digital and analog, with a burst of stars">
  <img width="50%" src="docs/studio/effort.png" alt="The reasoning effort slider in Orbit colors">
</p>

Click the **clock next to a Borealis conversation title** to switch between digital and analog. Double-click to spin the hands and scatter stars. Drag the native **reasoning effort slider** in the model picker and a streak of light travels across the track.

For longer chats, try **Studio → Reading**. Search the outline for a question already loaded in the window and jump back to that turn. Long lines wrap, and you can fold completed code blocks with 48 or more lines.

- **Saved looks** · Keep up to three combinations of theme, motion and reading settings under **Studio**. Wallpapers and pets are managed separately.
- **Energy saver** · Pause live 3D, video wallpapers, moving dots and pet animations under **Look** or **Motion**. Turn it off to restore your motion preferences.

## Install and launch

You need an **Apple Silicon Mac, macOS 13 or later, [Node.js 22+](https://nodejs.org/en/download)** and a compatible official desktop client in `/Applications` or `~/Applications`. The manager includes the complete Prism app. Install Node.js and the official client separately. Prebuilt packages are available for Apple Silicon only.

> [!IMPORTANT]
> The apps are ad hoc signed and **have no Apple notarization**. macOS may block the first launch. Run `shasum -a 256 Codex-Prism-Manager-726.zip` in the download directory and compare it with the matching entry in [SHA256SUMS.txt](https://github.com/Tamiflu233/codex-prism-macos/releases/download/v0.7.26/SHA256SUMS.txt), or review and build the source yourself.

1. **Download** and extract [Codex-Prism-Manager-726.zip](https://github.com/Tamiflu233/codex-prism-macos/releases/download/v0.7.26/Codex-Prism-Manager-726.zip). Save your work, wait for active tasks to finish and quit ChatGPT / Codex with **⌘Q**.
2. **Install** by opening **Codex Prism Manager.app** and clicking **安装** in the Chinese installer. Launch `~/Applications/Codex Prism.app` from your personal Applications folder.
3. **Choose a theme** under **Look (外观)**. Open the panel with **⌥⇧P** (Option + Shift + P) or the prism in the title bar. Check for **Studio 726** under **System (系统)**.

To return to the native interface, quit with **⌘Q** and open the official app directly. Prism loads interface scripts at runtime through a local process pipe, leaving the official app bundle intact.

## Usage and privacy

Preferences live in `~/.codex-prism`. The following features can use the Codex CLI bundled with the client. A separate CLI installation is unnecessary. The CLI may be signed in to a different account from the current window.

- **Prism** · The heatmap is on by default. It requests daily account totals through the bundled CLI without scanning local conversation files. Turn off **Look → New chat → Activity heatmap** to disable the card and its requests. [Data sources and refresh rules (中文)](STUDIO.md#数据来源)
- **Borealis** · The quota panel prefers recent readings from the client. Opening usage or refreshing quota can use the bundled CLI on demand. To limit these requests, select **Overview** or **Off** under **Look → Borealis → Built-in CLI**.

<details>
<summary><strong>Client updates, upgrades, rollback and removal</strong></summary>

- Changes to the official client may break individual features. Quit and relaunch through Prism, then check **System → Interface compatibility → Check this window**.
- Use the manager from [this repository’s releases](https://github.com/Tamiflu233/codex-prism-macos/releases) for upgrades. The in-app update check, sponsorship QR code and some links still refer to the upstream Mac project.
- The manager can reinstall Prism or restore one previous valid backup. Uninstalling moves the Prism app to the Trash and keeps settings, wallpapers and existing backups. [Manager guide (中文)](STUDIO.md#安装重装恢复和卸载)
- The manager reports version 0.7.26 and the launcher reports 0.3.6. Both use build **726**.

</details>

<details>
<summary><strong>Build and test from source</strong></summary>

Download the [Studio 726 source](https://github.com/Tamiflu233/codex-prism-macos/releases/download/v0.7.26/Codex-Prism-Mac-Studio-726-source.zip) or check out [v0.7.26](https://github.com/Tamiflu233/codex-prism-macos/tree/v0.7.26). The tag preserves the original build inputs, including an older README. Use the installer link on this page for Studio 726.

With Node.js and the Xcode Command Line Tools installed, run these commands from the project root.

```sh
npm test
npm run build
bash installer/build.sh
bash installer/test.sh
```

The app and manager are written to `outputs/Codex-Prism-Mac.zip` and `outputs/Codex-Prism-Manager.zip`. The optional `npm run test:renderer` requires Chrome and a resolvable `playwright-core`. [Build notes (中文)](STUDIO.md#构建和来源)

</details>

## Credits

Based on [YZLSHAKE’s Mac port](https://github.com/YZLSHAKE/codex-prism-mac), [Codex Prism by XiGuaOhh](https://github.com/XiGuaOhh/codex-prism) and [Obsidian Prism](https://github.com/RMvdesi/obsidian-prism) © 2026 RMvdesi. Usage controls also draw on [Codex Iris Prism by YunMoQing](https://github.com/YunMoQing/Codex-Iris-Prism). Borealis adapts [TsunamiFisher’s Codex Borealis](https://github.com/TsunamiFisher/codex-borealis) and [RMvdesi’s Prism Borealis Console](https://github.com/RMvdesi/prism-borealis-console). See [asset and engine credits](assets/borealis-live/NOTICE). This independent derivative has no official affiliation with or endorsement from OpenAI or the upstream authors.

[GPL-3.0-only](LICENSE) · [Modification notices](NOTICE) · [Third-party notices](THIRD_PARTY_NOTICES.md) · [Historical Mac documentation](README.upstream.md)
