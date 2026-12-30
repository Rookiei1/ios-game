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
        let view = WKWebView()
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
