# Codex Prism for macOS · Studio 726

An unofficial launcher for the ChatGPT / Codex desktop client on Apple Silicon. Customize themes, wallpapers, pixel companions, code reading and usage indicators without changing the installed client bundle.

[**Download the installer**](https://github.com/Tamiflu233/codex-prism-macos/releases/download/v0.7.26/Codex-Prism-Manager-726.zip) · [Releases](https://github.com/Tamiflu233/codex-prism-macos/releases) · [Checksums](https://github.com/Tamiflu233/codex-prism-macos/releases/download/v0.7.26/SHA256SUMS.txt) · [Report a problem](https://github.com/Tamiflu233/codex-prism-macos/issues) · [中文](README.md)

| Borealis | Prism |
| --- | --- |
| ![Interactive Borealis home](docs/studio/chatgpt-borealis.png) | ![Prism calendar and companions](docs/studio/chatgpt-prism.png) |

*Offline ChatGPT New Chat previews with sample data. The calendar shows Codex usage only.*

## New in Studio 726

- Selecting a classic palette hides the previous wallpaper and keeps your gallery, favorites and lighting preferences. After upgrading, select your current palette again to restore its classic background.
- All 15 built-in landscapes now default to zero blur and scale with display density up to 3840 × 2160. Imported images and videos keep their own blur setting.
- The wallpaper stays in the conversation when sending a message briefly hides or replaces the editor.

| Grove · 725 | Grove · 726 |
| --- | --- |
| ![Grove with the previous default blur](docs/studio/grove-725.png) | ![Grove with sharper branches](docs/studio/grove-726.png) |

*Matching crops from the same simulated 2× display. Open either image at full resolution to compare.*

## Themes and controls

- Press **⌥⇧P** and choose **Appearance → Theme family**. Prism includes animated wallpapers, a calendar and pixel companions. Borealis has its own palettes, a pointer-sensitive dot field and draggable ceramics. Enable **Borealis home** and **Live 3D** to interact with the scene.
- Both themes support ChatGPT New Chat. Prism keeps the scene visible when the desktop app replaces its startup editor. It preserves the native model menu, attachments and voice controls.
- Click the Borealis conversation clock to switch between analog and digital time. Double-click for a burst of stars. Links and code follow the theme, and messages stay behind the bottom wave.
- **Energy saver** under Appearance or Motion pauses 3D, video wallpapers, moving dots and companions while keeping your settings.

[Light theme](docs/studio/home-light.png) · [Dot preview](docs/studio/dot-scene.png) · [Retina glyph detail](docs/studio/retina.png)

## Prism activity dashboard

The activity dashboard comes with Overview, Daily and Account views. Switching views reuses the current calendar and makes no additional requests. On supported New Chat layouts, device and project controls now sit above the editor with room for pets.

The four classic palettes now animate dots independently of the glow. Motion pauses during typing and scrolling and when the window loses focus. Toggle **Background motion** under **Appearance → Theme gallery**. Switching between mounted conversations can reuse the horizon and pixel companions without rereading unchanged code blocks. Returning to New Chat can show the last same-day activity grid while it refreshes, with a 15-minute limit.

## Install

You need an Apple Silicon Mac running macOS 13 or later, [Node.js 22+](https://nodejs.org/) and a compatible official client in `/Applications` or `~/Applications`. The installer and many controls use Chinese. The apps are ad hoc signed and have no Apple notarization. macOS may block them on first launch. Check the download against the release checksums or review and build the source yourself.

1. Save your work, wait for active tasks to finish and quit the official client with **⌘Q**. Extract **Codex-Prism-Manager-726.zip**, open **Codex Prism Manager.app** and choose **安装**. The manager includes the full app.
2. Open `~/Applications/Codex Prism.app`.
3. Press **⌥⇧P** to open the panel. Look for **Studio 726** under **系统**. To return to the native interface, quit and launch the official client directly.

The manager reports version 0.7.26 and the launcher reports 0.3.6. Both use build **726**.

The manager supports reinstallation, restoring one previous valid build and uninstalling. Uninstalling leaves preferences, wallpapers and backups intact. Use this repository’s releases for Studio upgrades. The in-app update check and sponsorship links still refer to the upstream Mac project.

## What runs locally

The launcher loads interface scripts through a local process pipe. Client updates can change the layout and break features. Settings live in `~/.codex-prism`. The Prism heatmap requests daily totals via the bundled Codex CLI using its signed-in account. It does not scan local conversation files. Turn off **外观 → 新聊天 → 活动热力图** to disable these requests. Studio 726 keeps the heatmap out of Dot and anchors companions to the composer.

Borealis prefers recent quota updates from the app. By default it can use the bundled CLI when you open usage or refresh quota. The CLI may be signed in to a different account. Select **Appearance → Borealis → Built-in CLI → Off** to disable this on the Borealis home screen.

## Build

Download the [matching source](https://github.com/Tamiflu233/codex-prism-macos/releases/download/v0.7.26/Codex-Prism-Mac-Studio-726-source.zip) or check out `v0.7.26`. The tag preserves the original build inputs, including an older README. Use the installer link at the top of this page for Studio 726. With Node.js and the Xcode Command Line Tools installed, run these commands in the project root.

```sh
npm test
npm run build
bash installer/build.sh
bash installer/test.sh
```

Both ZIP files are written to `outputs/`. The optional renderer tests require Chrome and `playwright-core`.

## Credits

Based on [YZLSHAKE’s Mac port](https://github.com/YZLSHAKE/codex-prism-mac), [Codex Prism by XiGuaOhh](https://github.com/XiGuaOhh/codex-prism) and [Obsidian Prism](https://github.com/RMvdesi/obsidian-prism) © 2026 RMvdesi. Usage controls also draw on [Codex Iris Prism by YunMoQing](https://github.com/YunMoQing/Codex-Iris-Prism). Borealis adapts [TsunamiFisher’s Codex Borealis](https://github.com/TsunamiFisher/codex-borealis) and [RMvdesi’s Prism Borealis Console](https://github.com/RMvdesi/prism-borealis-console). See [asset and engine credits](assets/borealis-live/NOTICE). This independent derivative has no official affiliation with or endorsement from OpenAI or the upstream authors.

[GPL-3.0-only](LICENSE) · [Modification notices](NOTICE) · [Third-party notices](THIRD_PARTY_NOTICES.md) · [Historical Mac documentation](README.upstream.md)
