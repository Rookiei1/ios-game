import SwiftUI
import AVFoundation

@main
struct DoctorApp: App {
    var body: some Scene {
        WindowGroup { GameView() }
    }
}

private let ivory = Color(red: 1, green: 0.96, blue: 0.86)
private let gold = Color(red: 1, green: 0.83, blue: 0.52)
private let ink = Color(red: 0.08, green: 0.16, blue: 0.18)

struct GameView: View {
    @AppStorage("save") private var save = Data()
    @AppStorage("unlocked") private var unlocked = ""
    @AppStorage("sound") private var sound = true
    @State private var game: Journey?
    @State private var book = false
    @State private var confirm = false
    @State private var player: AVAudioPlayer?

    private var stored: Journey? { try? JSONDecoder().decode(Journey.self, from: save) }
    private var titles: [String] { unlocked.components(separatedBy: "|").filter { !$0.isEmpty } }
    private var picture: String {
        guard let game else { return "cover" }
        switch game.page {
        case 0...2: return "cover"
        case 3...4: return "school"
        case 5...8: return "clinic"
        case 9...10: return "home"
        case 11...14: return "street"
        default: return "elder"
        }
    }

    var body: some View {
        GeometryReader { geo in
            ZStack {
                ink.ignoresSafeArea()
                Image(picture, bundle: .main)
                    .resizable().scaledToFill()
                    .frame(width: geo.size.width + geo.safeAreaInsets.leading + geo.safeAreaInsets.trailing,
                           height: geo.size.height + geo.safeAreaInsets.top + geo.safeAreaInsets.bottom)
                    .clipped().ignoresSafeArea()
                    .allowsHitTesting(false)
                LinearGradient(colors: game == nil ? [ink.opacity(0.85), ink.opacity(0.34), .clear] :
                                [ink.opacity(0.32), .clear, ink.opacity(0.40)],
                               startPoint: game == nil ? .leading : .top,
                               endPoint: game == nil ? .trailing : .bottom)
                    .ignoresSafeArea()
                VStack(spacing: 8) {
                    toolbar
                    if let game {
                        Spacer(minLength: 0)
                        story(game.current, width: geo.size.width)
                    } else {
                        menu(width: geo.size.width)
                    }
                }
                .padding(.horizontal, 22)
                .padding(.vertical, 10)
                .frame(width: geo.size.width, height: geo.size.height)
                if book { collection }
            }
            .frame(width: geo.size.width, height: geo.size.height)
            .font(.system(size: min(21, max(15, geo.size.height / 23)), weight: .medium))
            .foregroundStyle(ivory)
        }
        .statusBarHidden()
        .confirmationDialog("重新开始会覆盖当前进度，已解锁的结局会保留。", isPresented: $confirm, titleVisibility: .visible) {
            Button("重新开始", role: .destructive) { update(Journey()) }
            Button("取消", role: .cancel) {}
        }
        .onAppear {
            #if DEBUG
            if let arg = ProcessInfo.processInfo.arguments.first(where: { $0.hasPrefix("preview=") }),
               let page = Int(arg.dropFirst(8)), (0...17).contains(page) {
                var preview = Journey()
                for _ in 0..<page { preview.advance() }
                game = preview
            }
            #endif
        }
    }

    private var toolbar: some View {
        HStack(spacing: 10) {
            if let game {
                Text(game.current.chapter).fontWeight(.semibold)
                    .padding(.horizontal, 14).frame(height: 38)
                    .background(ink.opacity(0.85), in: Capsule())
            }
            Spacer()
            control(sound ? "音效开" : "音效关") {
                sound.toggle()
                if sound { play("page") } else { player?.stop() }
            }
            if let game {
                if game.page > 0 {
                    control("回退") {
                        var previous = game
                        previous.back()
                        update(previous)
                    }
                }
                control("标题") { self.game = nil }
            }
        }
    }

    private func control(_ label: String, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            Text(label).font(.system(size: 15, weight: .medium))
                .frame(height: 44).padding(.horizontal, 14)
                .background(ink.opacity(0.84), in: Capsule())
        }.buttonStyle(.plain)
    }

    private func menu(width: CGFloat) -> some View {
        VStack(alignment: .leading, spacing: 8) {
            Spacer(minLength: 0)
            Text("林知夏的口腔医学生涯").tracking(3).foregroundStyle(gold)
            Text("等一下，医生")
                .font(.system(size: min(74, width * 0.081), weight: .bold, design: .serif))
                .shadow(color: ink, radius: 5, y: 2)
                .padding(.bottom, 8)
            VStack(spacing: 9) {
                if let stored {
                    option("继续故事", primary: true) { update(stored) }
                }
                option(stored == nil ? "开始故事" : "重新开始", primary: stored == nil) {
                    if stored == nil { update(Journey()) } else { confirm = true }
                }
                option("结局图鉴   \(titles.count) / 32") { book = true }
            }.frame(width: min(250, width * 0.37))
            Spacer(minLength: 0)
        }.frame(maxWidth: .infinity, alignment: .leading)
    }

    private func option(_ label: String, primary: Bool = false, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            Text(label).fontWeight(.semibold).foregroundStyle(ink)
                .lineLimit(1).minimumScaleFactor(0.78)
                .padding(.horizontal, 10).frame(maxWidth: .infinity, minHeight: 44)
                .background(primary ? gold : ivory.opacity(0.96), in: RoundedRectangle(cornerRadius: 10))
                .overlay(RoundedRectangle(cornerRadius: 10).stroke(gold.opacity(0.8)))
        }.buttonStyle(.plain)
    }

    private func story(_ scene: StoryScene, width: CGFloat) -> some View {
        HStack(alignment: .bottom, spacing: 16) {
            VStack(alignment: .leading, spacing: 6) {
                Text(scene.ending.map { "结局  ·  " + $0 } ?? scene.speaker)
                    .foregroundStyle(gold).fontWeight(.bold)
                Text(scene.text).lineSpacing(4).fixedSize(horizontal: false, vertical: true)
            }
            .padding(16).frame(maxWidth: .infinity, alignment: .leading)
            .background(ink.opacity(0.94), in: RoundedRectangle(cornerRadius: 14))
            .overlay(RoundedRectangle(cornerRadius: 14).stroke(gold.opacity(0.55)))
            VStack(spacing: 8) {
                if scene.ending != nil {
                    option("结局图鉴") { book = true }
                    option("回到标题", primary: true) { game = nil }
                } else if scene.choices.isEmpty {
                    option("继续  ›", primary: true) { advance(0) }
                } else {
                    ForEach(scene.choices.indices, id: \.self) { index in
                        option(scene.choices[index]) { advance(index) }
                    }
                }
            }.frame(width: scene.choices.isEmpty ? min(160, width * 0.23) : width * 0.43)
        }
    }

    private var collection: some View {
        VStack(spacing: 12) {
            HStack {
                Text("结局图鉴   \(titles.count) / 32").foregroundStyle(gold)
                Spacer()
                control("关闭") { book = false }
            }
            ScrollView {
                LazyVGrid(columns: [GridItem(.adaptive(minimum: 165))], spacing: 10) {
                    ForEach(Career.all.flatMap { $0.endings.flatMap { $0 } }, id: \.title) { ending in
                        let found = titles.contains(ending.title)
                        Text(found ? ending.title : "未解锁")
                            .foregroundStyle(found ? gold : ivory.opacity(0.55))
                            .frame(maxWidth: .infinity, minHeight: 44)
                            .background(.white.opacity(0.08), in: RoundedRectangle(cornerRadius: 8))
                    }
                }
            }
        }.padding(20).background(ink.ignoresSafeArea())
    }

    private func advance(_ choice: Int) {
        guard var next = game else { return }
        let selected = !next.current.choices.isEmpty
        next.advance(choice)
        update(next, effect: selected ? "choice" : "page")
    }

    private func update(_ next: Journey, effect: String = "page") {
        game = next
        if let data = try? JSONEncoder().encode(next) { save = data }
        if let ending = next.current.ending, !titles.contains(ending) {
            unlocked = (titles + [ending]).joined(separator: "|")
        }
        play(effect)
    }

    private func play(_ name: String) {
        guard sound, let url = Bundle.main.url(forResource: name, withExtension: "wav") else { return }
        player = try? AVAudioPlayer(contentsOf: url)
        player?.play()
    }
}

#Preview { GameView() }
