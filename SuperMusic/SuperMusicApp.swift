import SwiftUI
import UniformTypeIdentifiers

enum Language {
    static let names = [
        "zh-Hans": "简体中文", "zh-Hant": "繁體中文", "en": "English", "ja": "日本語",
        "ko": "한국어", "es": "Español", "fr": "Français", "de": "Deutsch",
        "pt-BR": "Português", "it": "Italiano", "ru": "Русский", "ar": "العربية"
    ]

    static var code: String {
        let choice = UserDefaults.standard.string(forKey: "language") ?? ""
        if names[choice] != nil { return choice }
        return Bundle.preferredLocalizations(from: Array(names.keys), forPreferences: Locale.preferredLanguages).first ?? "en"
    }
}

func L(_ key: String) -> String {
    let code = Language.code
    guard let path = Bundle.main.path(forResource: code, ofType: "lproj"),
          let bundle = Bundle(path: path) else { return key }
    return bundle.localizedString(forKey: key, value: key, table: nil)
}

extension Color {
    static let neon = Color(red: 0.63, green: 1, blue: 0.81)
    static let night = Color(red: 0.055, green: 0.05, blue: 0.1)
}

@main
@MainActor
struct SuperMusicApp: App {
    @StateObject private var library: Library
    @StateObject private var playback: Playback
    @AppStorage("language") private var language = ""

    init() {
        let library = Library()
        _library = StateObject(wrappedValue: library)
        _playback = StateObject(wrappedValue: Playback(library: library))
    }

    var body: some Scene {
        WindowGroup {
            Home()
                .environmentObject(library)
                .environmentObject(playback)
                .environment(\.locale, Locale(identifier: Language.code))
                .environment(\.layoutDirection, Language.code == "ar" ? .rightToLeft : .leftToRight)
                .preferredColorScheme(.dark)
                .tint(.neon)
                .id(language)
        }
    }
}

struct Home: View {
    enum Section: String, CaseIterable {
        case collection = "曲库", favorites = "收藏", recent = "最近播放"
    }

    @EnvironmentObject private var library: Library
    @EnvironmentObject private var playback: Playback
    @AppStorage("language") private var language = ""
    @State private var section = Section.collection
    @State private var query = ""
    @State private var link = ""
    @State private var showLink = false
    @State private var showFiles = false
    @State private var showLanguage = false
    @State private var pendingRemoval: Track?
    @FocusState private var focused: Bool

    private var term: String { query.trimmingCharacters(in: .whitespacesAndNewlines) }

    private var tracks: [Track] {
        if !term.isEmpty {
            return library.collection.tracks.filter {
                $0.title.localizedStandardContains(term) || $0.artist.localizedStandardContains(term)
            }
        }
        switch section {
        case .collection: return library.collection.tracks
        case .favorites: return library.collection.favorites
        case .recent: return library.collection.recent
        }
    }

    var body: some View {
        VStack(spacing: 16) {
            HStack {
                Text(L("超级听歌")).font(.system(size: 31, weight: .heavy, design: .rounded))
                    .minimumScaleFactor(0.65).lineLimit(1)
                Spacer()
                Button { showLanguage = true } label: {
                    Image(systemName: "globe").font(.title2).frame(width: 44, height: 44)
                }.accessibilityLabel(L("语言"))
            }
            HStack {
                Image(systemName: "magnifyingglass").foregroundStyle(.secondary)
                TextField(L("搜索歌曲或歌手"), text: $query)
                    .focused($focused).submitLabel(.search).autocorrectionDisabled()
                    .onSubmit { if !term.isEmpty { library.search(term) } }
                if !query.isEmpty {
                    Button { query = "" } label: { Image(systemName: "xmark.circle.fill") }
                        .accessibilityLabel(L("清空"))
                }
            }
            .padding(.horizontal, 16).frame(height: 52)
            .background(.white.opacity(0.09), in: Capsule())
            .onChange(of: query) { _, _ in library.clearSearch() }

            if term.isEmpty {
                HStack(spacing: 12) {
                    Button { showFiles = true } label: {
                        Label(L("导入音乐"), systemImage: "folder.badge.plus")
                    }.disabled(library.importing)
                    Button { showLink = true } label: {
                        Label(L("音频链接"), systemImage: "link")
                    }
                }
                .buttonStyle(SourceButton())
                Picker(L("曲库"), selection: $section) {
                    ForEach(Section.allCases, id: \.self) { item in
                        Text(L(item.rawValue)).tag(item)
                    }
                }.pickerStyle(.segmented)
            }
            ScrollView {
                LazyVStack(alignment: .leading, spacing: 4) {
                    if library.importing { ProgressView(L("正在导入")) }
                    if !term.isEmpty {
                        Button { focused = false; library.search(term) } label: {
                            Label(L("搜索 Apple Music"), systemImage: "music.note.list")
                                .font(.headline).padding(.vertical, 10)
                        }
                    }
                    if !tracks.isEmpty {
                        if !term.isEmpty { Text(L("曲库")).font(.headline).padding(.top) }
                        rows(tracks)
                    } else if term.isEmpty && !library.importing {
                        emptyView
                    }
                    if !term.isEmpty {
                        if library.searching { ProgressView().padding() }
                        if library.searched && library.results.isEmpty { Text(L("没有找到歌曲")) }
                        rows(library.results)
                    }
                }
            }.scrollDismissesKeyboard(.interactively)
            if let track = playback.current {
                HStack(spacing: 10) {
                    Button { playback.expanded = true } label: {
                        TrackLabel(track: track)
                    }.buttonStyle(.plain)
                    PlayToggle()
                    Button { playback.skip(1) } label: {
                        Image(systemName: "forward.fill").frame(width: 40, height: 44)
                    }.accessibilityLabel(L("下一首"))
                }
                .padding(10).background(.white.opacity(0.1), in: RoundedRectangle(cornerRadius: 22))
            }
        }
        .padding(.horizontal, 20).padding(.top, 10).padding(.bottom, 6)
        .background(Color.night.ignoresSafeArea())
        .fileImporter(isPresented: $showFiles, allowedContentTypes: [.audio], allowsMultipleSelection: true) { result in
            switch result {
            case .success(let urls): Task { await library.importFiles(urls) }
            case .failure: library.error = "无法打开文件。"
            }
        }
        .alert(L("音频链接"), isPresented: $showLink) {
            TextField("https://", text: $link).keyboardType(.URL).textInputAutocapitalization(.never)
            Button(L("取消"), role: .cancel) { link = "" }
            Button(L("播放")) {
                if let track = library.addLink(link) {
                    playback.start(track, in: library.collection.tracks)
                    link = ""
                }
            }
        } message: { Text(L("粘贴音频直链或直播流地址。")) }
        .alert(L("超级听歌"), isPresented: Binding(get: { library.error != nil }, set: { if !$0 { library.error = nil } })) {
            Button(L("确定")) { library.error = nil }
        } message: { Text(L(library.error ?? "")) }
        .confirmationDialog(L("从曲库移除"), isPresented: Binding(get: { pendingRemoval != nil }, set: { if !$0 { pendingRemoval = nil } })) {
            Button(L("从曲库移除"), role: .destructive) {
                if let track = pendingRemoval { playback.remove(track) }
            }
        } message: { Text(L("会删除应用内的副本和相关收藏。")) }
        .sheet(isPresented: $showLanguage) {
            NavigationStack {
                List {
                    Button(L("跟随系统")) { showLanguage = false; language = "" }
                    ForEach(Language.names.keys.sorted(), id: \.self) { code in
                        Button {
                            showLanguage = false
                            language = code
                        } label: {
                            HStack {
                                Text(Language.names[code] ?? code)
                                Spacer()
                                if code == language { Image(systemName: "checkmark") }
                            }
                        }
                    }
                }.navigationTitle(L("语言"))
            }
        }
        .sheet(isPresented: $playback.expanded) { NowPlaying() }
    }

    private var emptyView: some View {
        VStack(spacing: 18) {
            Image(systemName: section == .collection ? "waveform" : section == .favorites ? "heart" : "clock")
                .font(.system(size: 70, weight: .light))
                .foregroundStyle(LinearGradient(colors: [.neon, .purple], startPoint: .leading, endPoint: .trailing))
            Text(L(section == .collection ? "搜索歌曲，或导入你的音乐" : section == .favorites ? "点爱心收藏歌曲" : "播放过的歌曲会出现在这里"))
                .font(.headline).multilineTextAlignment(.center)
            if section == .collection {
                Text(L("Apple Music 全曲播放需要订阅")).font(.footnote).foregroundStyle(.secondary)
            }
        }.frame(maxWidth: .infinity).padding(.top, 64)
    }

    @ViewBuilder private func rows(_ items: [Track]) -> some View {
        ForEach(items) { track in
            HStack {
                Button {
                    focused = false
                    playback.start(track, in: items)
                } label: {
                    TrackLabel(track: track).foregroundStyle(playback.current?.id == track.id ? Color.neon : .white)
                }.buttonStyle(.plain)
                LikeButton(track: track)
                if track.source != .catalog {
                    Menu {
                        Button(L("从曲库移除"), role: .destructive) { pendingRemoval = track }
                    } label: {
                        Image(systemName: "ellipsis").frame(width: 30, height: 44)
                    }.accessibilityLabel(L("更多"))
                }
            }.padding(.vertical, 4)
        }
    }
}

struct SourceButton: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label.font(.subheadline.bold()).lineLimit(1).minimumScaleFactor(0.65)
            .frame(maxWidth: .infinity, minHeight: 50)
            .background(Color.neon.opacity(configuration.isPressed ? 0.22 : 0.1), in: RoundedRectangle(cornerRadius: 16))
    }
}

struct ArtworkView: View {
    let track: Track

    var body: some View {
        AsyncImage(url: track.cover) { phase in
            if let image = phase.image {
                image.resizable().scaledToFill()
            } else {
                LinearGradient(colors: [.purple, .indigo, .mint], startPoint: .topLeading, endPoint: .bottomTrailing)
                    .overlay { Image(systemName: track.source == .stream ? "dot.radiowaves.left.and.right" : "waveform") }
            }
        }.aspectRatio(1, contentMode: .fit).clipShape(RoundedRectangle(cornerRadius: 12))
    }
}

struct TrackLabel: View {
    let track: Track
    var body: some View {
        HStack(spacing: 12) {
            ArtworkView(track: track).frame(width: 52, height: 52)
            VStack(alignment: .leading, spacing: 4) {
                Text(track.title).font(.headline)
                Text(track.artist == "本地音乐" ? L(track.artist) : track.artist)
                    .font(.subheadline).foregroundStyle(.secondary)
            }.lineLimit(1)
            Spacer(minLength: 0)
        }.contentShape(Rectangle())
    }
}

struct LikeButton: View {
    @EnvironmentObject private var library: Library
    let track: Track
    var body: some View {
        Button { library.toggleFavorite(track) } label: {
            Image(systemName: library.liked(track) ? "heart.fill" : "heart")
                .foregroundStyle(library.liked(track) ? Color.pink : Color.gray)
                .frame(width: 40, height: 44)
        }.accessibilityLabel(L(library.liked(track) ? "取消收藏" : "收藏"))
    }
}

struct PlayToggle: View {
    @EnvironmentObject private var playback: Playback
    var body: some View {
        Button { playback.toggle() } label: {
            if playback.loading { ProgressView().frame(width: 44, height: 44) }
            else { Image(systemName: playback.playing ? "pause.fill" : "play.fill").frame(width: 44, height: 44) }
        }.disabled(playback.loading).accessibilityLabel(L(playback.playing ? "暂停" : "播放"))
    }
}

struct NowPlaying: View {
    @EnvironmentObject private var playback: Playback
    @EnvironmentObject private var library: Library
    @State private var dragging: Double?
    @State private var showQueue = false

    var body: some View {
        ScrollView {
            if let track = playback.current {
                VStack(spacing: 22) {
                    ArtworkView(track: track).frame(maxWidth: 310).font(.system(size: 80))
                    HStack {
                        VStack(alignment: .leading) {
                            Text(track.title).font(.title2.bold())
                            Text(track.artist == "本地音乐" ? L(track.artist) : track.artist)
                                .foregroundStyle(.secondary)
                        }.lineLimit(2)
                        Spacer()
                        LikeButton(track: track)
                    }
                    VStack {
                        Slider(value: Binding(get: { min(dragging ?? playback.elapsed, max(1, playback.duration)) },
                                              set: { dragging = $0 }),
                               in: 0...max(1, playback.duration), onEditingChanged: { editing in
                            if !editing, let time = dragging {
                                playback.seek(time)
                                dragging = nil
                            }
                        }).disabled(playback.duration <= 0)
                        HStack {
                            Text(format(dragging ?? playback.elapsed))
                            Spacer()
                            Text(playback.duration > 0 ? format(playback.duration) : "–:––")
                        }.font(.caption.monospacedDigit()).foregroundStyle(.secondary)
                    }
                    HStack {
                        Button { playback.changeMode() } label: { Image(systemName: playback.mode.symbol) }
                            .accessibilityLabel(L(playback.mode == .shuffle ? "随机播放" : playback.mode == .repeatOne ? "单曲循环" : "列表循环"))
                        Spacer()
                        Button { playback.skip(-1) } label: { Image(systemName: "backward.fill") }.accessibilityLabel(L("上一首"))
                        Spacer()
                        PlayToggle().font(.title).foregroundStyle(Color.night)
                            .frame(width: 70, height: 70).background(Color.neon, in: Circle())
                        Spacer()
                        Button { playback.skip(1) } label: { Image(systemName: "forward.fill") }.accessibilityLabel(L("下一首"))
                        Spacer()
                        Button { showQueue = true } label: { Image(systemName: "list.bullet") }.accessibilityLabel(L("播放队列"))
                    }.font(.title2)
                    Menu {
                        ForEach([15, 30, 45, 60], id: \.self) { value in
                            Button(Duration.seconds(value * 60).formatted(.units(allowed: [.minutes], width: .wide))) {
                                playback.setSleep(minutes: value)
                            }
                        }
                        Button(L("关闭定时")) { playback.setSleep(minutes: 0) }
                    } label: {
                        Label(L("定时停止"), systemImage: "moon.fill")
                        if let time = playback.sleepAt { Text(time, style: .timer).monospacedDigit() }
                    }
                }.padding(.horizontal, 26).padding(.vertical, 36)
            }
        }
        .background(Color.night.ignoresSafeArea())
        .presentationDragIndicator(.visible)
        .sheet(isPresented: $showQueue) {
            NavigationStack {
                List(playback.queue) { track in
                    Button {
                        playback.start(track, in: playback.queue)
                        showQueue = false
                    } label: { TrackLabel(track: track) }
                }.navigationTitle(L("播放队列"))
            }
        }
        .onChange(of: playback.current) { _, track in
            dragging = nil
            if track == nil { playback.expanded = false }
        }
    }

    private func format(_ seconds: Double) -> String {
        let time = Int(max(0, seconds))
        return String(format: "%d:%02d", time / 60, time % 60)
    }
}

