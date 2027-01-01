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
    private var music: AVAudioPlayer?
    private let impact = UIImpactFeedbackGenerator(style: .heavy)
    private var playing = false

    override init() {
        super.init()
        if let url = Bundle.main.url(forResource: "Warrior", withExtension: "mp3", subdirectory: "Soundtrack") {
            music = try? AVAudioPlayer(contentsOf: url)
            music?.numberOfLoops = -1
            music?.volume = 0.58
        }
        NotificationCenter.default.addObserver(self, selector: #selector(inactive(_:)),
            name: UIApplication.willResignActiveNotification, object: nil)
        NotificationCenter.default.addObserver(self, selector: #selector(active(_:)),
            name: UIApplication.didBecomeActiveNotification, object: nil)
        NotificationCenter.default.addObserver(self, selector: #selector(interrupted(_:)),
            name: AVAudioSession.interruptionNotification, object: nil)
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
        case "play":
            playing = true
            try? AVAudioSession.sharedInstance().setCategory(.ambient)
            guard UIApplication.shared.applicationState == .active else { return }
            music?.play()
            impact.prepare()
        case "pause": pause()
        case "reset":
            pause()
            music?.currentTime = 0
        case "impact":
            impact.impactOccurred()
            impact.prepare()
        default: break
        }
    }
}
