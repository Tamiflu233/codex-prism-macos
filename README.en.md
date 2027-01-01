# Codex Prism for macOS · Studio 711

An unofficial launcher for the ChatGPT / Codex desktop client on Apple Silicon. Customize themes, wallpapers, pixel companions, code reading and usage indicators without changing the installed client bundle.

[**Download the installer**](https://github.com/Tamiflu233/codex-prism-macos/releases/download/v0.7.11/Codex-Prism-Manager-711.zip) · [Releases](https://github.com/Tamiflu233/codex-prism-macos/releases) · [Checksums](https://github.com/Tamiflu233/codex-prism-macos/releases/download/v0.7.11/SHA256SUMS.txt) · [Report a problem](https://github.com/Tamiflu233/codex-prism-macos/issues) · [中文](README.md)

![Light theme and activity calendar with simulated data](docs/studio/home-light.png)

Studio 711 renders the Obsidian Prism glyph field at up to 2× density. All six paired themes support moving dots and light. Cloudfall, Lantern Lake and Observatory bring the gallery to 15 illustrated scenes plus one video. Turn off blur in **Wallpaper → Optics** for a sharper image. Embedded Dot panes follow the theme and wallpaper and stay free of the activity panel.

[Dot preview](docs/studio/dot-scene.png) · [Retina glyph detail](docs/studio/retina.png) · Offline mock windows

Studio 710 keeps the New Chat composer and send button visible. Scroll the metrics and calendar inside the activity panel. Changing the time range leaves the editor, project selector and pixel companions in place. In short windows the date controls scroll with the metrics.

The activity dashboard comes with Overview, Daily and Account views. Switching views reuses the current calendar and makes no additional requests. On supported New Chat layouts, device and project controls now sit above the editor with room for pets.

The four classic palettes now animate dots independently of the glow. Motion pauses during typing and scrolling and when the window loses focus. Toggle **Background motion** under **Appearance → Theme gallery**. Switching between mounted conversations can reuse the horizon and pixel companions without rereading unchanged code blocks. Returning to New Chat can show the last same-day activity grid while it refreshes, with a 15-minute limit.

## Install

You need an Apple Silicon Mac running macOS 13 or later, [Node.js 22+](https://nodejs.org/) and a compatible official client in `/Applications` or `~/Applications`. The installer and many controls use Chinese. The apps are ad hoc signed and have no Apple notarization. macOS may block them on first launch. Check the download against the release checksums or review and build the source yourself.

1. Extract **Codex-Prism-Manager-711.zip**, open **Codex Prism Manager.app** and choose **安装**. The manager includes the full app.
2. Save your work, wait for active tasks to finish, quit the official client with **⌘Q** and open `~/Applications/Codex Prism.app`.
3. Press **⌥⇧P** to open the panel. Look for **Studio 711** under **系统**. To return to the native interface, quit and launch the official client directly.

The manager supports reinstallation, restoring one previous valid build and uninstalling. Uninstalling leaves preferences, wallpapers and backups intact. Use this repository’s releases for Studio upgrades. The in-app update check and sponsorship links still refer to the upstream Mac project.

## What runs locally

The launcher loads interface scripts through a local process pipe. Client updates can change the layout and break features. Settings live in `~/.codex-prism`. The new-chat heatmap requests daily totals via the bundled Codex CLI using its signed-in account. It does not scan local conversation files. Turn off **外观 → 新聊天 → 活动热力图** to disable these requests. Studio 711 keeps the heatmap out of Dot and anchors companions to the composer.

## Build

Download the [matching source](https://github.com/Tamiflu233/codex-prism-macos/releases/download/v0.7.11/Codex-Prism-Mac-Studio-711-source.zip) or check out `v0.7.11`. With Node.js and the Xcode Command Line Tools installed, run these commands in the project root.

```sh
npm test
npm run build
bash installer/build.sh
bash installer/test.sh
```

Both ZIP files are written to `outputs/`. The optional renderer tests require Chrome and `playwright-core`.

## Credits

Based on [YZLSHAKE’s Mac port](https://github.com/YZLSHAKE/codex-prism-mac), [Codex Prism by XiGuaOhh](https://github.com/XiGuaOhh/codex-prism) and [Obsidian Prism](https://github.com/RMvdesi/obsidian-prism) © 2026 RMvdesi. Usage controls also draw on [Codex Iris Prism by YunMoQing](https://github.com/YunMoQing/Codex-Iris-Prism). This independent derivative has no official affiliation with or endorsement from OpenAI or the upstream authors.

[GPL-3.0-only](LICENSE) · [Modification notices](NOTICE) · [Third-party notices](THIRD_PARTY_NOTICES.md) · [Historical Mac documentation](README.upstream.md)
