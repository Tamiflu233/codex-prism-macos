/* Studio 710 · 2027-01-01 · GPL-3.0-only */
// Codex Prism Mac Studio · local installer · GPL-3.0-only · 2026-12-21
import Foundation
import Darwin

enum ManagerAction: Sendable { case install, restore, uninstall }
struct ManagerState: Sendable {
    let installed: String?
    let backup: String?
    let bundled: String
    let issue: String?
    let nodeReady: Bool
    var needsRepair = false
    var backupIssue: String?
    func allows(_ action: ManagerAction) -> Bool {
        guard issue == nil else { return false }
        switch action {
        case .install: return backupIssue == nil
        case .restore: return backupIssue == nil && backup != nil
        case .uninstall: return installed != nil
        }
    }
}
struct ManagerError: LocalizedError {
    var errorDescription: String?
    init(_ text: String) { errorDescription = text }
}

// User scope only. Neither the OpenAI client nor .codex-prism is a target.
// A same-volume exchange keeps a working launcher at the destination.
struct PrismManager: Sendable {
    private let home: URL
    private let payload: URL
    private var fm: FileManager { .default }
    private var apps: URL { home.appendingPathComponent("Applications") }
    private var support: URL { home.appendingPathComponent("Library/Application Support/Codex Prism Studio") }
    private var target: URL { apps.appendingPathComponent("Codex Prism.app") }
    private var previous: URL { support.appendingPathComponent("Previous.build-copy") }
    init() {
        home = FileManager.default.homeDirectoryForCurrentUser
        payload = Bundle.main.bundleURL.appendingPathComponent("Contents/Resources/Studio.payload")
    }
    #if MANAGER_TEST
    init(home: URL, payload: URL) { self.home = home; self.payload = payload }
    #endif

    private func checkPath(_ url: URL) throws {
        var path = url.standardizedFileURL
        while path.path != home.standardizedFileURL.path {
            guard path.path != "/" && !path.path.isEmpty else { throw ManagerError("安装路径超出了个人目录。") }
            if (try? fm.destinationOfSymbolicLink(atPath: path.path)) != nil {
                throw ManagerError("路径包含符号链接，已停止操作。\n" + path.path)
            }
            path.deleteLastPathComponent()
        }
    }
    private func identify(_ app: URL) throws -> String {
        let info = app.appendingPathComponent("Contents/Info.plist")
        guard let data = try? Data(contentsOf: info),
              let p = try? PropertyListSerialization.propertyList(from: data, options: [], format: nil) as? [String:Any],
              p["CFBundleIdentifier"] as? String == "local.codexprism.mac.launcher",
              p["CFBundleExecutable"] as? String == "PrismLauncher",
              let value = p["CFBundleVersion"] as? String, !value.isEmpty,
              value.range(of: "^[0-9.]{1,24}$", options: .regularExpression) != nil else {
            throw ManagerError("无法确认这是 Codex Prism，已保留原文件。\n" + app.path)
        }
        return value
    }
    private func verify(_ app: URL) throws {
        let process = Process()
        process.executableURL = URL(fileURLWithPath: "/usr/bin/codesign")
        process.arguments = ["--verify", "--strict", app.path]
        process.standardError = FileHandle.nullDevice
        try process.run()
        process.waitUntilExit()
        guard process.terminationStatus == 0,
              fm.isExecutableFile(atPath: app.appendingPathComponent("Contents/MacOS/PrismLauncher").path),
              fm.fileExists(atPath: app.appendingPathComponent("Contents/Resources/Prism/launch.mjs").path)
        else { throw ManagerError("应用校验未通过。请使用完整的安装包。\n" + app.path) }
    }
    private func version(_ app: URL) throws -> String? {
        try checkPath(app)
        guard fm.fileExists(atPath: app.path) else { return nil }
        try checkPath(app.appendingPathComponent("Contents/Info.plist"))
        return try identify(app)
    }
    // Report a best-effort path hint only. Never execute a Node binary here.
    private var nodeAvailable: Bool {
        var paths=["/opt/homebrew/bin/node","/usr/local/bin/node","/usr/local/opt/node@22/bin/node",
                   "/opt/homebrew/opt/node@22/bin/node","/usr/local/opt/node@24/bin/node","/opt/homebrew/opt/node@24/bin/node",
                   home.appendingPathComponent(".volta/bin/node").path]
        let nvm = home.appendingPathComponent(".nvm/versions/node")
        for item in (try? fm.contentsOfDirectory(atPath:nvm.path)) ?? [] {
            paths.append(nvm.appendingPathComponent(item + "/bin/node").path)
        }
        return paths.contains { fm.isExecutableFile(atPath:$0) }
    }
    func inspect() -> ManagerState {
        var installed: String?, backup: String?, problem: String?, backupIssue: String?
        var bundled = "710"
        do {
            installed = try version(target)
            bundled = try identify(payload)
            try verify(payload)
        } catch { problem = error.localizedDescription }
        do {
            backup = try version(previous)
            if backup != nil { try verify(previous) }
        } catch { backupIssue = "备份异常。为保留原件，已暂停安装和恢复。\n" + error.localizedDescription }
        let damaged = installed != nil && (try? verify(target)) == nil
        return ManagerState(installed: installed, backup: backup, bundled: bundled, issue: problem, nodeReady: nodeAvailable,
                            needsRepair: damaged, backupIssue: backupIssue)
    }
    private func recycle(_ app: URL) throws {
        #if MANAGER_TEST
        try fm.moveItem(at: app, to: home.appendingPathComponent("Trash-" + UUID().uuidString))
        #else
        try fm.trashItem(at: app, resultingItemURL: nil)
        #endif
    }
    private func exchange(_ first: URL, _ second: URL) throws {
        if renamex_np(first.path, second.path, UInt32(RENAME_SWAP)) != 0 {
            throw NSError(domain: NSPOSIXErrorDomain, code: Int(errno))
        }
    }
    func perform(_ action: ManagerAction, expecting expected: ManagerState? = nil) throws -> String {
        try checkPath(support)
        try checkPath(apps)
        try fm.createDirectory(at: support, withIntermediateDirectories:true, attributes:[.posixPermissions:0o700])
        let fd = open(support.path, O_RDONLY | O_DIRECTORY | O_NOFOLLOW)
        guard fd >= 0 else { throw ManagerError("无法打开备份目录。") }
        defer { Darwin.close(fd) }
        guard flock(fd, LOCK_EX | LOCK_NB) == 0 else { throw ManagerError("另一个安装操作尚未完成。") }
        let current = try version(target)
        let changed = ManagerError("安装状态已变更，请核对版本后再试。")
        if let expected {
            guard expected.allows(action), current == expected.installed else { throw changed }
        }
        if action == .uninstall {
            guard current != nil else { throw ManagerError("当前没有安装 Codex Prism。") }
            try recycle(target)
            return "已移到废纸篓。设置、壁纸和已有备份均已保留。"
        }
        let oldBackup = try version(previous)
        if let expected, oldBackup != expected.backup { throw changed }
        if oldBackup != nil { try verify(previous) }
        let restoring = action == .restore
        if restoring && oldBackup == nil { throw ManagerError("没有可恢复的备份。") }
        let source = restoring ? previous : payload
        let build = try identify(source)
        if let expected, build != (restoring ? expected.backup : expected.bundled) { throw changed }
        try verify(source)
        try fm.createDirectory(at:apps, withIntermediateDirectories:true)
        let stage = support.appendingPathComponent("Stage-" + UUID().uuidString + ".build-copy")
        do {
            try fm.copyItem(at:source,to:stage)
            try verify(stage)
            guard try identify(stage) == build, try version(target) == current, try version(previous) == oldBackup else {
                throw ManagerError("安装期间文件发生变化，请重新检查。")
            }
        } catch {
            try? fm.removeItem(at:stage) // only our unpublished temporary copy
            throw error
        }
        if let current {
            let valid = (try? verify(target)) != nil
            let save = valid && (restoring || current != build || oldBackup == nil)
            do { try exchange(stage,target) } catch {
                try? fm.removeItem(at:stage)
                throw error
            }
            do {
                try verify(target)
                if save {
                    if oldBackup != nil { try exchange(stage,previous) }
                    else { try fm.moveItem(at:stage,to:previous) }
                }
            } catch {
                // stage still contains the old installation until the backup commits.
                try exchange(stage,target)
                throw error
            }
            if fm.fileExists(atPath:stage.path) {
                // Keep distinct or damaged copies recoverable. Drop only an
                // exact duplicate of the signed app already installed.
                do {
                    if fm.contentsEqual(atPath: stage.path, andPath:target.path) {
                        try fm.removeItem(at:stage)
                    } else { try recycle(stage) }
                } catch {
                    return "已完成，额外副本保留在\n" + stage.path
                }
            }
        } else {
            try fm.moveItem(at:stage,to:target)
            do { try verify(target) } catch {
                try fm.moveItem(at:target,to:stage)
                throw error
            }
        }
        return (restoring ? "已恢复 " : current == build ? "已重新安装 " : "已安装 ") + build + " 版。下次从 Codex Prism 启动时生效。"
    }
}
