// Codex Prism for macOS · new installation manager · modified 2026-12-21.
// GPL-3.0-only · Independent adaptation of work by YZLSHAKE and XiGuaOhh,
// based on Obsidian Prism © 2026 RMvdesi. See NOTICE for full credits.
import AppKit
import SwiftUI

#if !MANAGER_TEST
@main
struct PrismManagerApp: App {
    @NSApplicationDelegateAdaptor(PrismManagerDelegate.self) private var delegate

    var body: some Scene {
        Window("Codex Prism 安装管理器", id: "manager") {
            ManagerView()
        }
        .windowResizability(.contentSize)
        .commands { CommandGroup(replacing: .newItem) {} }
    }
}

@MainActor
private final class PrismManagerDelegate: NSObject, NSApplicationDelegate {
    static var writing = false
    static var waitingForQuit = false

    func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool { true }

    func applicationShouldTerminate(_ sender: NSApplication) -> NSApplication.TerminateReply {
        guard Self.writing else { return .terminateNow }
        Self.waitingForQuit = true
        return .terminateLater
    }
}
#endif

private struct PrismEmblem: View {
    var body: some View {
        Canvas { context, size in
            let s = min(size.width, size.height) / 64
            func point(_ x: CGFloat, _ y: CGFloat) -> CGPoint { CGPoint(x: x*s, y: y*s) }
            func facet(_ corners: [CGPoint], _ colors: [Color]) {
                var path = Path()
                path.addLines(corners)
                path.closeSubpath()
                context.fill(path, with: .linearGradient(Gradient(colors: colors),
                    startPoint: corners[0], endPoint: corners[2]))
            }
            let a = point(32, 9), b = point(56, 46), c = point(32, 55), d = point(8, 46)
            let e = point(32, 23), f = point(44, 43), g = point(20, 43), h = point(32, 37)
            let ice = Color(red: 0.43, green: 0.93, blue: 1)
            let coral = Color(red: 1, green: 0.44, blue: 0.58)
            facet([a,d,g,e],[.blue,ice,.white])
            facet([a,e,f,b],[coral,.orange,.yellow])
            facet([d,c,b,f,g],[.blue,.purple,coral,.orange])
            facet([e,g,h],[.blue,ice])
            facet([e,h,f],[.pink,.orange])
            facet([g,h,f],[.indigo,.purple])
        }
        .frame(width: 64, height: 64)
        .background(LinearGradient(colors: [Color(red: 0.09, green: 0.09, blue: 0.19),
            Color(red: 0.22, green: 0.20, blue: 0.44)], startPoint: .topLeading, endPoint: .bottomTrailing),
            in: RoundedRectangle(cornerRadius: 15, style: .continuous))
        .shadow(color: .indigo.opacity(0.16), radius: 5, y: 3)
        .accessibilityHidden(true)
    }
}

// Some standalone Command Line Tools include the SwiftUI.State type but
// not the newer State macro plug-in. Select the property wrapper explicitly.
private typealias ViewState<Value> = SwiftUI.State<Value>

@MainActor
struct ManagerView: View {
    private let demo: Bool
    @ViewState private var state: ManagerState?
    @ViewState private var busy = false
    @ViewState private var pending: ManagerAction = .install
    @ViewState private var confirming = false
    @ViewState private var message: String?
    @ViewState private var failed = false

    init(preview: ManagerState? = nil) {
        demo = preview != nil
        _state = ViewState(initialValue: preview)
    }

    private var primary: String {
        guard let current = state?.installed else { return "安装 Codex Prism" }
        if current == state?.bundled { return "重新安装" }
        return "安装 " + (state?.bundled ?? "") + " 版"
    }

    private var actionLabel: String {
        switch pending {
        case .install: return primary
        case .restore: return "恢复备份"
        case .uninstall: return "移到废纸篓"
        }
    }

    private var confirmation: String {
        let current = state?.installed ?? ""
        let previous = state?.backup ?? ""
        switch pending {
        case .install:
            if current == state?.bundled {
                return "重新安装 \(current) 版会替换当前应用，已有备份、设置和壁纸都会保留。"
            }
            let note = state?.backup == nil ? "" : "原有的 \(previous) 版备份将被替换。"
            return "安装包中的 \(state?.bundled ?? "") 版将替换当前应用。若通过校验，\(current) 版会成为新的备份。\(note)"
        case .restore:
            if state?.installed == nil { return "从备份重新安装 \(previous) 版。只恢复应用，不改写设置和壁纸。旧版保存设置时可能移除新版专属选项。" }
            return "恢复到 \(previous) 版。当前的 \(current) 版通过校验后会成为新的备份。只恢复应用，不改写设置和壁纸。旧版保存设置时可能移除新版专属选项。"
        case .uninstall:
            return "仅将个人“应用程序”里的 Codex Prism 移到废纸篓。ChatGPT、个人设置、壁纸和已有备份都会保留。"
        }
    }

    private func request(_ action: ManagerAction) {
        guard !demo, !busy, let state, state.allows(action) else { return }
        pending = action
        if case .install = action, state.installed == nil { run(action) }
        else { confirming = true }
    }

    // Never use preview state to inspect or modify the user's installation.
    // Check again after confirmation in case the installed build changed.
    private func run(_ action: ManagerAction?) {
        guard !busy, !demo else { return }
        let expected = state
        busy = true
        message = nil
        #if !MANAGER_TEST
        PrismManagerDelegate.writing = action != nil
        #endif
        Task {
            let result = await Task.detached(priority: .userInitiated) { () -> (ManagerState, String?, Bool) in
                let manager = PrismManager()
                let actual = manager.inspect()
                guard let action else { return (actual, nil, false) }
                guard actual.allows(action) else { return (actual, nil, true) }
                guard actual.installed == expected?.installed, actual.backup == expected?.backup,
                      actual.bundled == expected?.bundled else {
                    return (actual, "安装状态已变更，请核对版本后再试。", true)
                }
                do {
                    let note = try manager.perform(action, expecting: expected)
                    return (manager.inspect(), note, false)
                } catch {
                    return (manager.inspect(), error.localizedDescription, true)
                }
            }.value
            (state, message, failed) = result
            busy = false
            #if !MANAGER_TEST
            PrismManagerDelegate.writing = false
            if PrismManagerDelegate.waitingForQuit {
                PrismManagerDelegate.waitingForQuit = false
                NSApp.reply(toApplicationShouldTerminate: true)
            }
            #endif
        }
    }

    private func row(_ symbol: String, _ title: String, _ detail: String, _ color: Color) -> some View {
        HStack(spacing: 11) {
            Image(systemName: symbol).foregroundStyle(color).frame(width: 20).accessibilityHidden(true)
            Text(title).frame(width: 86, alignment: .leading)
            Text(detail).foregroundStyle(.secondary).monospacedDigit()
            Spacer(minLength: 0)
        }.frame(minHeight: 40)
    }

    private func feedback(_ symbol: String, _ note: String, _ color: Color) -> some View {
        HStack(alignment: .firstTextBaseline, spacing: 10) {
            Image(systemName: symbol).foregroundStyle(color).frame(width: 18).accessibilityHidden(true)
            Text(note).textSelection(.enabled).fixedSize(horizontal: false, vertical: true)
                .frame(maxWidth: .infinity, alignment: .leading)
        }
        .font(.callout)
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 19) {
            HStack(spacing: 16) {
                PrismEmblem()
                VStack(alignment: .leading, spacing: 5) {
                    Text("Codex Prism").font(.system(size: 25, weight: .semibold, design: .rounded))
                    Text(state.map { "macOS 安装包  ·  \($0.bundled) 版" } ?? "正在检查安装状态…")
                        .foregroundStyle(.secondary)
                }
                Spacer()
                if busy {
                    ProgressView().controlSize(.small)
                } else {
                    Button { run(nil) } label: {
                        Label("刷新安装状态", systemImage: "arrow.clockwise").labelStyle(.iconOnly)
                    }.help("重新检查安装状态").keyboardShortcut("r", modifiers: .command)
                }
            }
            if let state {
                VStack(alignment: .leading, spacing: 0) {
                    row(state.installed == nil ? "app.dashed" : state.needsRepair ? "exclamationmark.triangle.fill" : "checkmark.circle.fill", "当前版本",
                        state.installed.map { "\($0) 版" + (state.needsRepair ? " · 校验失败，建议重装" : "") } ?? (state.issue == nil ? "尚未安装" : "无法确认"),
                        state.installed == nil ? .secondary : state.needsRepair ? .orange : .green)
                    Divider()
                    row("folder", "安装位置", "~/Applications/Codex Prism.app", .accentColor)
                    Divider()
                    HStack {
                        row("clock.arrow.circlepath", "上次备份", state.backupIssue == nil ? state.backup.map { "\($0) 版" } ?? "暂无备份" : "校验失败", .secondary)
                        if state.backup != nil {
                            Button("恢复备份…") { request(.restore) }
                                .disabled(busy || !state.allows(.restore))
                        }
                    }
                    Divider()
                    row(state.nodeReady ? "terminal" : "exclamationmark.triangle.fill",
                        "Node.js", state.nodeReady ? "已找到，启动时需 22 或更高版本" : "启动前请安装 Node.js 22 或更高版本",
                        state.nodeReady ? .secondary : .orange)
                }
                .padding(.horizontal, 14).padding(.vertical, 4)
                .background(.background, in: RoundedRectangle(cornerRadius: 12))
                .overlay(RoundedRectangle(cornerRadius: 12).stroke(.quaternary))
                VStack(alignment: .leading, spacing: 8) {
                    if let issue = state.issue {
                        feedback("exclamationmark.triangle.fill", issue, .orange)
                    } else if let message {
                        feedback(failed ? "exclamationmark.triangle.fill" : "checkmark.circle.fill",
                                 message, failed ? .orange : .green)
                    }
                    if let issue = state.backupIssue { feedback("exclamationmark.triangle.fill", issue, .orange) }
                    feedback("info.circle", "不会中断当前会话。请在方便时按 ⌘Q 退出 ChatGPT，再打开 Codex Prism 使用新版本。卸载后可直接打开 ChatGPT。", .secondary)
                        .foregroundStyle(.secondary)
                }
                Divider()
                HStack(spacing: 12) {
                    if state.installed != nil {
                        Button("卸载…", role: .destructive) { request(.uninstall) }
                    }
                    Spacer()
                    Button(primary) { request(.install) }.buttonStyle(.borderedProminent)
                        .disabled(!state.allows(.install))
                }
                .controlSize(.large).disabled(busy || state.issue != nil)
            }
        }
        .padding(26)
        .frame(width: 580)
        .frame(minHeight: 450, alignment: .topLeading)
        .background(Color(nsColor: .windowBackgroundColor))
        .onAppear { if state == nil { run(nil) } }
        .alert(isPresented: $confirming) {
            let proceed: Alert.Button
            if case .uninstall = pending { proceed = .destructive(Text(actionLabel)) { run(pending) } }
            else { proceed = .default(Text(actionLabel)) { run(pending) } }
            return Alert(title: Text(actionLabel + "？"), message: Text(confirmation),
                         primaryButton: proceed, secondaryButton: .cancel(Text("取消")))
        }
    }
}
