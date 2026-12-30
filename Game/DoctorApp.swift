import SwiftUI
import AVFoundation

@main
struct DoctorApp: App {
    var body: some Scene {
        WindowGroup { GameView() }
    }
}

let ivory = Color(red: 1, green: 0.96, blue: 0.86)
let gold = Color(red: 1, green: 0.83, blue: 0.52)
let ink = Color(red: 0.08, green: 0.16, blue: 0.18)

struct GameView: View {
    enum Screen { case title, create, town, wardrobe, location, activity, story, memories }

    @AppStorage("progress") private var save = Data()
    @AppStorage("unlocked") private var unlocked = ""
    @AppStorage("sound") private var sound = true
    @AppStorage("language") private var language = defaultLanguage
    @State private var progress = Progress()
    @State private var screen = Screen.title
    @State private var previous = Screen.title
    @State private var place = Place.shop
    @State private var confirm = false
    @State private var player: AVAudioPlayer?
    @State private var showingMemory = false
    @State private var loaded = false

    private var stored: Progress? { try? JSONDecoder().decode(Progress.self, from: save) }
    private var titles: [String] { unlocked.split(separator: "|").map(String.init) }
    private var picture: String {
        switch screen {
        case .title: return "cover"
        case .town: return "town"
        case .story: return progress.journey.page < 3 ? "cover" : progress.journey.page >= 15 ? "elder" : place.picture
        default: return place.picture
        }
    }

    var body: some View {
        GeometryReader { geo in
            ZStack {
                ink.ignoresSafeArea()
                Image(uiImage: artwork).resizable().scaledToFill()
                    .frame(width: geo.size.width + geo.safeAreaInsets.leading + geo.safeAreaInsets.trailing,
                           height: geo.size.height + geo.safeAreaInsets.top + geo.safeAreaInsets.bottom)
                    .clipped().ignoresSafeArea().allowsHitTesting(false)
                if screen == .title {
                    LinearGradient(colors: [ink.opacity(0.9), ink.opacity(0.33), .clear], startPoint: .leading, endPoint: .trailing)
                        .ignoresSafeArea()
                } else if screen != .town {
                    ink.opacity(screen == .story || screen == .location ? 0.16 : 0.76).ignoresSafeArea()
                }
                VStack(spacing: 8) {
                    toolbar
                    content(width: geo.size.width)
                }
                .padding(.horizontal, 18).padding(.vertical, 8)
                .frame(width: geo.size.width, height: geo.size.height)
            }
            .frame(width: geo.size.width, height: geo.size.height)
            .font(.system(size: min(19, max(15, geo.size.height / 23)), weight: .medium))
            .foregroundStyle(ivory)
        }
        .statusBarHidden()
        .confirmationDialog(tr("重新开始会覆盖当前进度，已解锁的结局会保留。"), isPresented: $confirm, titleVisibility: .visible) {
            Button(tr("重新开始"), role: .destructive) { start() }
            Button(tr("取消"), role: .cancel) {}
        }
        .onAppear {
            guard !loaded else { return }
            loaded = true
            if let stored { progress = stored }
            #if DEBUG
            if let arg = ProcessInfo.processInfo.arguments.first(where: { $0.hasPrefix("preview=") }) {
                let key = String(arg.dropFirst(8))
                switch key {
                case "town": screen = .town
                case "create": screen = .create
                case "school", "shop", "clinic", "river":
                    place = ["school": Place.school, "shop": .shop, "clinic": .clinic, "river": .river][key]!
                    screen = .activity
                case "en": language = "en"; screen = .town
                default:
                    if let page = Int(key), (0...17).contains(page) {
                        for _ in 0..<page { progress.journey.advance() }
                        place = progress.destination
                        screen = .story
                    }
                }
            }
            #endif
        }
    }

    private var artwork: UIImage {
        guard let path = Bundle.main.path(forResource: picture, ofType: "jpg") else { return UIImage() }
        return UIImage(contentsOfFile: path) ?? UIImage()
    }

    @ViewBuilder private func content(width: CGFloat) -> some View {
        switch screen {
        case .title: menu(width: width)
        case .create, .wardrobe:
            Wardrobe(progress: $progress, opening: screen == .create) {
                commit()
                screen = .town
            }
        case .town:
            Town(progress: $progress, enter: { target in
                place = target
                showingMemory = false
                screen = .location
                play("page")
            }, pickup: { index in
                progress.pick(index)
                commit()
                play("choice")
            })
        case .location: location(width)
        case .activity:
            Activity(place: place, reward: { points in
                progress.reward(place, score: points)
                commit()
            }, finish: { screen = .town }, sound: play)
        case .story: story(progress.journey.current, width: width)
        case .memories: Memories(progress: progress, unlocked: titles)
        }
    }

    private var toolbar: some View {
        HStack(spacing: 8) {
            if screen == .town {
                control(progress.hero.flag + "  Lv.\(progress.level)") { screen = .wardrobe }
                control("✦ \(progress.coins)   " + tr("换装")) { screen = .wardrobe }
            } else if screen == .story {
                Text(tr(progress.journey.current.chapter)).padding(10).background(ink.opacity(0.85), in: Capsule())
            } else if screen != .title {
                Text(tr(screen == .activity ? place.activity : screen == .location ? place.name : "林知夏"))
                    .padding(10).background(ink.opacity(0.85), in: Capsule())
            }
            Spacer()
            if screen == .title || screen == .town {
                Menu {
                    ForEach(languages, id: \.0) { code, name in
                        Button(name) { language = code }
                    }
                } label: {
                    Label(language.uppercased(), systemImage: "globe").padding(10).background(ink.opacity(0.85), in: Capsule())
                }
            }
            control(sound ? "♪" : "×") {
                sound.toggle()
                if sound { play("page") } else { player?.stop() }
            }.accessibilityLabel(tr("音效"))
            if screen == .story && progress.journey.page > 0 {
                control(tr("回退")) {
                    progress.journey.back()
                    place = progress.destination
                    commit()
                }
            }
            if screen == .town {
                control(tr("图鉴")) { previous = .town; screen = .memories }
                control(tr("标题")) { screen = .title }
            } else if screen != .title {
                control(tr("返回")) {
                    if screen == .memories { screen = previous }
                    else if screen == .create { screen = .title; progress = stored ?? Progress() }
                    else { commit(); screen = .town }
                }
            }
        }
    }

    private func control(_ title: String, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            Text(title).font(.system(size: 15, weight: .medium)).lineLimit(1).minimumScaleFactor(0.65)
                .frame(height: 42).padding(.horizontal, 12).background(ink.opacity(0.87), in: Capsule())
        }.buttonStyle(.plain)
    }

    private func menu(width: CGFloat) -> some View {
        VStack(alignment: .leading, spacing: 8) {
            Spacer(minLength: 0)
            Text(tr("林知夏的口腔医学生涯")).foregroundStyle(gold)
            Text(tr("等一下，医生")).font(.system(size: min(64, width * 0.076), weight: .bold, design: .serif))
                .lineLimit(1).minimumScaleFactor(0.55).frame(maxWidth: width * 0.59, alignment: .leading)
                .shadow(color: ink, radius: 5, y: 2)
            VStack(spacing: 8) {
                if let stored {
                    actionButton(tr("继续故事"), selected: true) { progress = stored; screen = .town }
                }
                actionButton(tr(stored == nil ? "开始故事" : "重新开始"), selected: stored == nil) {
                    if stored == nil { start() } else { confirm = true }
                }
                actionButton(tr("结局图鉴") + "  \(titles.count) / 32") {
                    previous = .title
                    screen = .memories
                }
            }.frame(width: min(250, width * 0.38))
            Spacer(minLength: 0)
        }.frame(maxWidth: .infinity, alignment: .leading)
    }

    private func location(_ width: CGFloat) -> some View {
        VStack {
            Spacer()
            HStack(alignment: .bottom) {
                Avatar(hero: progress.hero).frame(height: 104)
                panel(tr(place.note), showingMemory ? tr(place.memory) :
                      tr("最高分") + "  \(progress.scores[place.rawValue]) / 100\n" + tr(progress.quests.contains(place) ? "得分达到 60 分，回来找我吧。" : "接任务后完成挑战，再回来交付。"))
                VStack(spacing: 8) {
                    if place == progress.destination {
                        actionButton(tr("主线") + " · " + tr(progress.journey.current.chapter), selected: true) { screen = .story }
                    }
                    actionButton(tr(place.activity)) { screen = .activity }
                    if place == .shop && progress.petals >= 3 {
                        actionButton(tr("用三片花瓣兑换 5 枚金币")) { progress.trade(); commit(); play("choice") }
                    } else if progress.ready.contains(place) {
                        actionButton(tr("交付委托") + "  +5 ✦") { progress.turnIn(place); commit(); play("choice") }
                    } else if !progress.quests.contains(place) {
                        actionButton(tr("接取委托")) { progress.quests.insert(place); commit(); play("choice") }
                    } else if progress.completed.contains(place) {
                        Text(tr("委托完成")).padding(6).background(ink, in: Capsule())
                    }
                    if progress.notes.contains(place) {
                        actionButton(tr("查看回忆")) { showingMemory.toggle() }
                    }
                }.frame(width: width * 0.35)
            }
        }
    }

    private func panel(_ title: String, _ text: String) -> some View {
        VStack(alignment: .leading, spacing: 6) {
            Text(title).foregroundStyle(gold).fontWeight(.bold)
            Text(text).lineSpacing(3).fixedSize(horizontal: false, vertical: true)
        }.padding(14).frame(maxWidth: .infinity, alignment: .leading)
            .background(ink.opacity(0.93), in: RoundedRectangle(cornerRadius: 14))
    }

    private func story(_ scene: StoryScene, width: CGFloat) -> some View {
        VStack {
            Spacer(minLength: 0)
            HStack(alignment: .bottom, spacing: 12) {
                panel(scene.ending.map { tr("结局") + " · " + tr($0) } ?? tr(scene.speaker), storyText(scene))
                VStack(spacing: 7) {
                    if scene.ending != nil {
                        actionButton(tr("结局图鉴")) { previous = .story; screen = .memories }
                        actionButton(tr("回到标题"), selected: true) { screen = .title }
                    } else if scene.choices.isEmpty {
                        actionButton(tr("继续") + "  ›", selected: true) { advance(0) }
                    } else {
                        ForEach(scene.choices.indices, id: \.self) { index in
                            actionButton(tr(scene.choices[index])) { advance(index) }
                        }
                    }
                }.frame(width: scene.choices.isEmpty ? min(160, width * 0.25) : width * 0.42)
            }
        }
    }

    private func storyText(_ scene: StoryScene) -> String {
        let base = tr(scene.text)
        switch progress.journey.page {
        case 0: return progress.hero.flag + " " + progress.hero.country + " · " + base
        case 4 where progress.notes.contains(.school): return base + "\n" + tr("小满把我刻好的蜡牙放进了她的木盒。")
        case 6 where progress.notes.contains(.clinic): return base + "\n" + tr("圆圆把她画的画送给了我。")
        case 10 where progress.notes.contains(.shop): return base + "\n" + tr("我照着爸的食谱，给他蒸了一笼包子。")
        case 14 where progress.notes.contains(.river): return base + "\n" + tr("我在桥边捡到了那张旧车票。")
        default: return base
        }
    }

    private func start() {
        progress = Progress()
        place = .shop
        screen = .create
    }

    private func advance(_ choice: Int) {
        let selected = !progress.journey.current.choices.isEmpty
        progress.journey.advance(choice)
        if let ending = progress.journey.current.ending, !titles.contains(ending) {
            unlocked = (titles + [ending]).joined(separator: "|")
        }
        if progress.destination != place { screen = .town }
        commit()
        play(selected ? "choice" : "page")
    }

    private func commit() {
        if let data = try? JSONEncoder().encode(progress) { save = data }
    }

    private func play(_ name: String) {
        guard sound, let url = Bundle.main.url(forResource: name, withExtension: "wav") else { return }
        player = try? AVAudioPlayer(contentsOf: url)
        player?.play()
    }
}

#Preview { GameView() }
