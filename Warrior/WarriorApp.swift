import SwiftUI
import WebKit
import AVFoundation

@main
struct WarriorApp: App {
    var body: some Scene {
        WindowGroup {
            Battlefield()
                .ignoresSafeArea()
                .statusBarHidden()
        }
    }
}

private struct Battlefield: UIViewRepresentable {
    func makeCoordinator() -> BattleAudio { BattleAudio() }

    func makeUIView(context: Context) -> WKWebView {
        let configuration = WKWebViewConfiguration()
        configuration.userContentController.add(context.coordinator, name: "battle")
        if let language = Locale.preferredLanguages.first,
           let encoded = try? JSONEncoder().encode(language) {
            let script = WKUserScript(
                source: "window.deviceLanguage = " + String(decoding: encoded, as: UTF8.self),
                injectionTime: .atDocumentStart,
                forMainFrameOnly: true
            )
            configuration.userContentController.addUserScript(script)
        }
        let view = WKWebView(frame: .zero, configuration: configuration)
        view.isOpaque = false
        view.backgroundColor = .black
        view.scrollView.isScrollEnabled = false
        view.scrollView.contentInsetAdjustmentBehavior = .never
        if let page = Bundle.main.url(forResource: "index", withExtension: "html") {
            view.loadFileURL(page, allowingReadAccessTo: page.deletingLastPathComponent())
        }
        return view
    }

    func updateUIView(_ view: WKWebView, context: Context) {}

    static func dismantleUIView(_ view: WKWebView, coordinator: BattleAudio) {
        view.configuration.userContentController.removeScriptMessageHandler(forName: "battle")
        coordinator.pause()
    }
}

private final class BattleAudio: NSObject, WKScriptMessageHandler {
    private var theme: AVAudioPlayer?
    private var battle: AVAudioPlayer?
    private var music: AVAudioPlayer?
    private let impact = UIImpactFeedbackGenerator(style: .heavy)
    private var playing = false

    override init() {
        super.init()
        theme = loadTrack("Warrior")
        battle = loadTrack("CyberBreach")
        NotificationCenter.default.addObserver(self, selector: #selector(inactive(_:)),
            name: UIApplication.willResignActiveNotification, object: nil)
        NotificationCenter.default.addObserver(self, selector: #selector(active(_:)),
            name: UIApplication.didBecomeActiveNotification, object: nil)
        NotificationCenter.default.addObserver(self, selector: #selector(interrupted(_:)),
            name: AVAudioSession.interruptionNotification, object: nil)
    }

    private func loadTrack(_ name: String) -> AVAudioPlayer? {
        guard let url = Bundle.main.url(forResource: name, withExtension: "mp3", subdirectory: "Soundtrack"),
              let player = try? AVAudioPlayer(contentsOf: url) else { return nil }
        player.numberOfLoops = -1
        player.prepareToPlay()
        return player
    }

    private func play(_ track: AVAudioPlayer?, volume: Float) {
        if music !== track { music?.pause() }
        music = track
        playing = true
        try? AVAudioSession.sharedInstance().setCategory(.ambient)
        guard UIApplication.shared.applicationState == .active else { return }
        if music?.isPlaying != true {
            music?.volume = 0
            music?.play()
        }
        music?.setVolume(volume, fadeDuration: 0.45)
        impact.prepare()
    }

    private func cue(_ position: TimeInterval) {
        guard playing, music === battle, let player = battle, player.duration > position else { return }
        player.volume = 0
        player.currentTime = position
        player.setVolume(0.48, fadeDuration: 0.35)
    }

    @objc private func inactive(_ note: Notification) {
        music?.pause()
    }

    @objc private func active(_ note: Notification) {
        if playing { music?.play() }
    }

    func pause() {
        playing = false
        music?.pause()
    }

    @objc private func interrupted(_ note: Notification) {
        guard let raw = note.userInfo?[AVAudioSessionInterruptionTypeKey] as? UInt else { return }
        if raw == AVAudioSession.InterruptionType.began.rawValue {
            music?.pause()
        } else if playing && UIApplication.shared.applicationState == .active {
            music?.play()
        }
    }

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.frameInfo.isMainFrame, let command = message.body as? String else { return }
        switch command {
        case "theme": play(theme, volume: 0.58)
        case "battle": play(battle, volume: 0.38)
        case "horde": cue(63.5)
        case "finale": cue(127.5)
        case "rest": cue(43)
        case "breather": cue(107)
        case "low": music?.setVolume(0.16, fadeDuration: 0.3)
        case "surge": music?.setVolume(0.52, fadeDuration: 0.35)
        case "normal": music?.setVolume(0.38, fadeDuration: 0.65)
        case "pause": pause()
        case "reset":
            pause()
            theme?.currentTime = 0
            battle?.currentTime = 0
        case "impact":
            impact.impactOccurred()
            impact.prepare()
        default: break
        }
    }
}
