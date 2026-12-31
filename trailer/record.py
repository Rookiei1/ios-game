from pathlib import Path
import json
import os
import signal
import subprocess
import sys
import time

name = sys.argv[1]
out = Path("footage").absolute()
out.mkdir(exist_ok=True)
os.chdir("source")
root, bundle, scenes = {
    "Doctor": (".", "iosgame", {"create": 6, "town": 7, "shop": 5, "clinic": 5, "1": 5, "17": 5}),
    "Warrior": ("Warrior", "warrior", {"battle": 84}),
    "SuperMusic": ("SuperMusic", "supermusic", {"player": 30}),
    "Pomodoro": (".", "pomodoro", {"focus": 45}),
}[name]
os.chdir(root)
bundle = "com.rookiei1." + bundle

def run(*args):
    subprocess.run(args, check=True)

def insert(file, anchor, code):
    path = Path(file)
    text = path.read_text()
    assert text.count(anchor) == 1, anchor
    path.write_text(text.replace(anchor, anchor + "\n" + code))

# The camera cues are applied to this disposable simulator checkout only.
if name == "Doctor":
    insert("Game/World.swift", "                    .allowsHitTesting(false)", """                    .task {
                        for point in [petals[0], door(.shop), petals[1], door(.clinic), petals[2]] {
                            try? await Task.sleep(for: .milliseconds(900))
                            move(point)
                        }
                    }""")
    insert("Game/World.swift", "                Avatar(hero: progress.hero).frame(maxHeight: 210)", """                    .task {
                        for i in 1...4 {
                            try? await Task.sleep(for: .milliseconds(900))
                            progress.hero.hair = i
                            progress.hero.color = i
                            progress.hero.outfit = i
                        }
                    }""")
    insert("Game/Activities.swift", '        Text(tr("错单") + " \\(orders.mistakes)").foregroundStyle(gold)', """            .task {
                for _ in 0..<7 {
                    try? await Task.sleep(for: .milliseconds(500))
                    if let first = orders.queue.first, orders.selected.count < first.count {
                        orders.fill(first[orders.selected.count])
                    }
                }
            }""")
    insert("Game/Activities.swift", '        Text(tr("失误") + " \\(round.mistakes)").foregroundStyle(gold)', """            .task {
                for _ in 0..<5 {
                    try? await Task.sleep(for: .milliseconds(650))
                    if round.step < 6 { round.choose(round.waiting ? 3 : round.tools[round.step]) }
                }
            }""")
elif name == "Warrior":
    insert("game.js", "    while (remaining>0 && mode==='playing') {", """      if (game.power===powerNeeded) ascend()
      if (game.cooldown<=0 && game.enemies.some(e=>distance(e,game.player)<110)) pulse()
      if (game.wave===3 && game.enemies.some(e=>e.boss) && game.divine<=0) {
        const boss = game.enemies.find(e=>e.boss)
        keys.clear()
        if (boss.warning>0 || boss.dash>0) keys.add(game.player.y>220 ? 'KeyW' : 'KeyS')
      }""")
    insert("game.js", "  showTitle()\n  requestAnimationFrame(frame)", "  setTimeout(start, 2500)")
    insert("game.js", "function frame(now) {", "  fitCanvas()")
    insert("game.js", "    if (mode!=='won') draw()", "    if (game.hp<=0) start()")
elif name == "SuperMusic":
    run("python3", "-c", "import wave; w=wave.open('Drift.wav','wb');w.setparams((1,2,16000,0,'NONE',''));w.writeframes(bytes(16000*2*90));w.close()")
    insert("SuperMusicApp.swift", "        .sheet(isPresented: $playback.expanded) { NowPlaying() }", """        .task {
            guard let path = ProcessInfo.processInfo.environment["DEMO_AUDIO"] else { return }
            try? await Task.sleep(for: .seconds(2))
            query = "Drift"
            try? await Task.sleep(for: .seconds(3))
            query = ""
            showFiles = true
            try? await Task.sleep(for: .seconds(3))
            showFiles = false
            await library.importFiles([URL(fileURLWithPath: path)])
            try? await Task.sleep(for: .seconds(3))
            guard let track = library.collection.tracks.first else { return }
            playback.start(track, in: library.collection.tracks)
            try? await Task.sleep(for: .seconds(2))
            playback.expanded = true
            try? await Task.sleep(for: .seconds(3))
            library.toggleFavorite(track)
            try? await Task.sleep(for: .seconds(3))
            playback.setSleep(minutes: 15)
            try? await Task.sleep(for: .seconds(4))
            playback.toggle()
        }""")
    insert("SuperMusicApp.swift", "                            .accessibilityLabel(L(playback.mode == .shuffle ? \"随机播放\" : playback.mode == .repeatOne ? \"单曲循环\" : \"列表循环\"))", """                            .task {
                                try? await Task.sleep(for: .seconds(8))
                                showQueue = true
                                try? await Task.sleep(for: .seconds(2))
                                showQueue = false
                            }""")
elif name == "Pomodoro":
    insert("Pomodoro/RootView.swift", "        FocusTimerView(store: store, page: $page)", """            .task {
                try? await Task.sleep(for: .seconds(2))
                var settings = store.settings
                settings.notificationsEnabled = false
                store.updateSettings(settings)
                store.start()
                try? await Task.sleep(for: .seconds(4))
                store.pause()
                try? await Task.sleep(for: .seconds(2))
                store.selectSkin("bunny")
                store.start()
                try? await Task.sleep(for: .seconds(3))
                page = .stats
                try? await Task.sleep(for: .seconds(4))
                page = nil
                try? await Task.sleep(for: .seconds(2))
                page = .skins
                try? await Task.sleep(for: .seconds(3))
                page = nil
            }""")
    widgets = Path("Widgets/PomodoroWidgets.swift").read_text()
    face = widgets[widgets.index("struct Countdown:"):widgets.index("@available(iOS 18.0, *)\nstruct TimerControl")]
    face = face[:face.index("private struct TimerWidget:")] + face[face.index("private struct WidgetFace:"):]
    face = face.replace("private struct WidgetFace:", "struct WidgetFace:").replace(".containerBackground(for: .widget) { skin.background }", ".padding().background(skin.background)")
    face = face.replace("@Environment(\\.widgetFamily) private var family", "private let family: WidgetFamily = .systemMedium")
    Path("Pomodoro/WidgetPreview.swift").write_text("import SwiftUI\nimport WidgetKit\nimport AppIntents\n" + face)
    insert("Pomodoro/RootView.swift", "        FocusTimerView(store: store, page: $page)", """            .overlay {
                if showWidgets {
                    VStack(spacing: 24) {
                        ForEach([false, true], id: \\.self) { stats in
                            WidgetFace(state: store.widgetSnapshot(), stats: stats)
                                .frame(width: 320, height: 160)
                                .clipShape(RoundedRectangle(cornerRadius: 22))
                        }
                    }.frame(maxWidth: .infinity, maxHeight: .infinity).background(.gray.opacity(0.3))
                }
            }""")
    insert("Pomodoro/RootView.swift", "    @State private var page: AppTab?", "    @State private var showWidgets = false")
    path = Path("Pomodoro/RootView.swift")
    path.write_text(path.read_text().replace("                page = nil\n            }", "                page = nil\n                try? await Task.sleep(for: .seconds(1))\n                showWidgets = true\n            }", 1))
    run("xcodegen", "generate")

devices = json.loads(subprocess.check_output(["xcrun", "simctl", "list", "devices", "available", "-j"]))["devices"]
phone = next(d for group in devices.values() for d in group if d["name"].startswith("iPhone") and "Pro" in d["name"])
device = phone["udid"]
build = Path(os.environ["RUNNER_TEMP"]) / "build"
run("xcodebuild", "-project", name + ".xcodeproj", "-scheme", name, "-configuration", "Debug",
    "-destination", "generic/platform=iOS Simulator", "-derivedDataPath", str(build),
    "CODE_SIGNING_ALLOWED=NO", "-quiet", "build")
if phone["state"] != "Booted":
    run("xcrun", "simctl", "boot", device)
run("xcrun", "simctl", "bootstatus", device, "-b")
app = build / "Build/Products/Debug-iphonesimulator" / (name + ".app")
run("xcrun", "simctl", "install", device, str(app))
if name == "SuperMusic":
    container = subprocess.check_output(["xcrun", "simctl", "get_app_container", device, bundle, "data"], text=True).strip()
    sound = Path(container) / "Documents" / "Drift.wav"
    sound.parent.mkdir(exist_ok=True)
    sound.write_bytes(Path("Drift.wav").read_bytes())
    os.environ["SIMCTL_CHILD_DEMO_AUDIO"] = str(sound)
for scene, duration in scenes.items():
    args = ["-AppleLanguages", "(en)" if name == "Warrior" else "(zh-Hans)", "-AppleLocale", "en_US" if name == "Warrior" else "zh_CN"]
    if name == "Doctor":
        args += ["preview=" + scene]
    if name == "Pomodoro":
        args += ["-PomodoroSeedSample"]
    video = out / (scene + ".mov")
    recording = subprocess.Popen(["xcrun", "simctl", "io", device, "recordVideo", "--codec=h264", str(video)])
    try:
        time.sleep(24)
        run("xcrun", "simctl", "launch", "--terminate-running-process", device, bundle, *args)
        time.sleep(duration + 7)
    finally:
        recording.send_signal(signal.SIGINT)
        recording.wait(timeout=25)
    assert video.stat().st_size > 10000
    print(scene, video.stat().st_size)
