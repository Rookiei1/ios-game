import SwiftUI
import WebKit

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
    func makeUIView(context: Context) -> WKWebView {
        let configuration = WKWebViewConfiguration()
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
}
