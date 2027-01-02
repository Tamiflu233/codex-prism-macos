/* Studio 731 · 2027-01-02 · GPL-3.0-only */
// Codex Prism Mac Studio · GPL-3.0-only · 2026-12-21
#if MANAGER_TEST
import Foundation
@main struct CheckInstall {
    static func main() throws {
        let files = FileManager.default
        let tmp = files.temporaryDirectory.resolvingSymlinksInPath().appendingPathComponent(UUID().uuidString)
        try files.createDirectory(at: tmp,withIntermediateDirectories: true)
        defer { try? files.removeItem(at:tmp) }
        let app = URL(fileURLWithPath: CommandLine.arguments[1])
        let other = CommandLine.arguments.count>2 ? URL(fileURLWithPath:CommandLine.arguments[2]) : app
        let manager = PrismManager(home:tmp,payload:app)
        let target = tmp.appendingPathComponent("Applications/Codex Prism.app")
        let state = tmp.appendingPathComponent(".codex-prism/wallpapers")
        try files.createDirectory(at:state,withIntermediateDirectories:true)
        let marker=state.appendingPathComponent("test.txt")
        try Data("keep".utf8).write(to:marker)
        let otherManager = PrismManager(home:tmp,payload:other)
        let before = otherManager.inspect().bundled
        func check(_ ok:Bool,_ what:String) throws {
            if !ok {throw ManagerError("Failed "+what)}
            print("PASS "+what)
        }
        func blocked(_ action:ManagerAction,_ tool:PrismManager,_ what:String, expecting:ManagerState? = nil) throws {
            var refused=false
            do{_=try tool.perform(action, expecting: expecting)}catch{refused=true}
            try check(refused,what)
        }
        try check(manager.inspect().installed==nil && manager.inspect().issue==nil,"uninstalled")
        try blocked(.restore,manager,"missing backup")
        _ = try otherManager.perform(.install)
        try check(manager.inspect().installed==before,"clean install")
        let initial = manager.inspect()
        _ = try manager.perform(.install, expecting:initial)
        try blocked(.restore,manager,"stale restore refused",expecting:initial)
        if before != "731" { try blocked(.uninstall,manager,"stale removal refused",expecting:initial) }
        try check(manager.inspect().installed=="731" && manager.inspect().backup==before,"upgrade + backup")
        let support = tmp.appendingPathComponent("Library/Application Support/Codex Prism Studio")
        let fd = open(support.path,O_RDONLY | O_DIRECTORY)
        guard fd >= 0, flock(fd, LOCK_EX | LOCK_NB) == 0 else { throw ManagerError("lock fixture") }
        try blocked(.uninstall,manager,"concurrent operation refused")
        close(fd)
        _ = try manager.perform(.install)
        try check(manager.inspect().backup==before,"same-build reinstall preserves backup")
        _ = try manager.perform(.restore)
        try check(manager.inspect().installed==before && manager.inspect().backup=="731","rollback")
        _ = try manager.perform(.restore)
        try check(manager.inspect().installed=="731" && manager.inspect().backup==before,"swap back")
        let broken = tmp.appendingPathComponent("broken.build-copy")
        try files.copyItem(at:app,to:broken)
        try Data("corrupt".utf8).write(to:broken.appendingPathComponent("Contents/Resources/Prism/launch.mjs"))
        try blocked(.install,PrismManager(home:tmp,payload:broken),"corrupt payload rejected")
        try check(manager.inspect().installed=="731","no change after failure")
        try Data("bad".utf8).write(to:target.appendingPathComponent("Contents/Resources/Prism/launch.mjs"))
        let damagedApp = manager.inspect()
        try check(damagedApp.needsRepair,"detect damaged installation")
        _ = try manager.perform(.install, expecting:damagedApp)
        try check(manager.inspect().installed=="731" && manager.inspect().backup==before,"repair damaged copy")
        _ = try manager.perform(.uninstall)
        try check(manager.inspect().installed==nil && manager.inspect().backup==before,"remove app only")
        _ = try manager.perform(.restore)
        try check(manager.inspect().installed==before,"restore after uninstall")
        let bak = support.appendingPathComponent("Previous.build-copy/Contents/Resources/Prism/launch.mjs")
        try Data("invalid".utf8).write(to:bak)
        let damaged = manager.inspect()
        try check(damaged.backupIssue != nil && !damaged.allows(.install) && !damaged.allows(.restore) && damaged.allows(.uninstall),"backup warning does not block removal")
        try blocked(.install,manager,"do not overwrite invalid backup")
        try blocked(.restore,manager,"do not restore invalid backup")
        _ = try manager.perform(.uninstall, expecting:damaged)
        try check(try Data(contentsOf:bak)==Data("invalid".utf8),"invalid backup retained")
        try files.removeItem(at:support.appendingPathComponent("Previous.build-copy"))
        try files.createSymbolicLink(at:target,withDestinationURL:app)
        try blocked(.install,manager,"link rejected")
        try files.removeItem(at:target)
        try Data("unrelated".utf8).write(to:target)
        try blocked(.uninstall,manager,"unrelated app preserved")
        try check(try Data(contentsOf:marker)==Data("keep".utf8),"wallpaper intact")
    }
}
#endif
