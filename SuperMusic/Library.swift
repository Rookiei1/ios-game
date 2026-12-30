import AVFoundation
import Foundation
import MusicKit

struct Track: Codable, Identifiable, Equatable {
    enum Source: String, Codable {
        case file, stream, catalog
    }

    let id: String
    let source: Source
    let title: String
    let artist: String
    var cover: URL?
    var duration: Double?

    init(song: Song) {
        id = song.id.rawValue
        source = .catalog
        title = song.title
        artist = song.artistName
        cover = song.artwork?.url(width: 800, height: 800)
        duration = song.duration
    }

    init(id: String, source: Source, title: String, artist: String) {
        self.id = id
        self.source = source
        self.title = title
        self.artist = artist
    }

    var url: URL? {
        switch source {
        case .file: return Library.directory.appendingPathComponent(id)
        case .stream: return URL(string: id)
        case .catalog: return nil
        }
    }
}

struct CollectionStore: Codable {
    var tracks: [Track] = []
    var favorites: [Track] = []
    var recent: [Track] = []
}

@MainActor
final class Library: ObservableObject {
    nonisolated static let directory = URL.applicationSupportDirectory.appendingPathComponent("Music")
    private let database = URL.applicationSupportDirectory.appendingPathComponent("library.json")
    @Published private(set) var collection = CollectionStore()
    @Published var error: String?
    @Published var results: [Track] = []
    @Published var searching = false
    @Published var searched = false
    @Published var importing = false
    private var songs: [String: Song] = [:]
    private var searchTask: Task<Void, Never>?

    init() {
        do {
            try FileManager.default.createDirectory(at: Self.directory, withIntermediateDirectories: true)
            if FileManager.default.fileExists(atPath: database.path) {
                collection = try JSONDecoder().decode(CollectionStore.self, from: Data(contentsOf: database))
            }
        } catch {
            self.error = "无法读取曲库，请检查设备存储空间。"
        }
    }

    @discardableResult
    private func save(_ updated: CollectionStore) -> Bool {
        do {
            try JSONEncoder().encode(updated).write(to: database, options: .atomic)
            collection = updated
            return true
        } catch {
            self.error = "保存失败，请检查设备存储空间。"
            return false
        }
    }

    func liked(_ track: Track) -> Bool {
        collection.favorites.contains { $0.id == track.id }
    }

    func toggleFavorite(_ track: Track) {
        var updated = collection
        if liked(track) {
            updated.favorites.removeAll { $0.id == track.id }
        } else {
            updated.favorites.insert(track, at: 0)
        }
        save(updated)
    }

    func remember(_ track: Track) {
        var updated = collection
        updated.recent.removeAll { $0.id == track.id }
        updated.recent.insert(track, at: 0)
        updated.recent = Array(updated.recent.prefix(60))
        save(updated)
    }

    func addLink(_ text: String) -> Track? {
        let input = text.trimmingCharacters(in: .whitespacesAndNewlines)
        guard let url = URL(string: input), url.scheme?.lowercased() == "https",
              let host = url.host, url.user == nil, url.password == nil else {
            error = "请粘贴可直接播放的 HTTPS 音频地址。"
            return nil
        }
        if let existing = collection.tracks.first(where: { $0.id == url.absoluteString }) {
            return existing
        }
        let name = url.deletingPathExtension().lastPathComponent
        let track = Track(id: url.absoluteString, source: .stream,
                          title: name.isEmpty ? host : name, artist: host)
        var updated = collection
        updated.tracks.insert(track, at: 0)
        return save(updated) ? track : nil
    }

    func importFiles(_ urls: [URL]) async {
        guard !importing else { return }
        importing = true
        defer { importing = false }
        var failed = 0
        for url in urls {
            let access = url.startAccessingSecurityScopedResource()
            defer { if access { url.stopAccessingSecurityScopedResource() } }
            let filename = UUID().uuidString + "." + url.pathExtension
            let dest = Self.directory.appendingPathComponent(filename)
            do {
                try await Task.detached(priority: .userInitiated) {
                    try FileManager.default.copyItem(at: url, to: dest)
                }.value
                let asset = AVURLAsset(url: dest)
                guard try await asset.load(.isPlayable), !(try await asset.loadTracks(withMediaType: .audio)).isEmpty else {
                    throw CocoaError(.fileReadCorruptFile)
                }
                let metadata = (try? await asset.load(.commonMetadata)) ?? []
                let title = await Self.value(.commonIdentifierTitle, in: metadata)
                let artist = await Self.value(.commonIdentifierArtist, in: metadata)
                var track = Track(id: filename, source: .file,
                                  title: title ?? url.deletingPathExtension().lastPathComponent,
                                  artist: artist ?? "本地音乐")
                if let duration = try? await asset.load(.duration).seconds, duration.isFinite {
                    track.duration = duration
                }
                var updated = collection
                updated.tracks.insert(track, at: 0)
                if !save(updated) { try? FileManager.default.removeItem(at: dest) }
            } catch {
                try? FileManager.default.removeItem(at: dest)
                failed += 1
            }
        }
        if failed > 0 { error = "部分文件导入失败，请检查音频格式或存储空间。" }
    }

    private static func value(_ id: AVMetadataIdentifier, in metadata: [AVMetadataItem]) async -> String? {
        guard let item = AVMetadataItem.metadataItems(from: metadata, filteredByIdentifier: id).first,
              let text = try? await item.load(.stringValue), !text.isEmpty else { return nil }
        return text
    }

    func remove(_ track: Track) {
        var updated = collection
        updated.tracks.removeAll { $0.id == track.id }
        updated.recent.removeAll { $0.id == track.id }
        updated.favorites.removeAll { $0.id == track.id }
        if save(updated), track.source == .file, let url = track.url {
            try? FileManager.default.removeItem(at: url)
        }
    }

    func clearSearch() {
        searchTask?.cancel()
        results = []
        searched = false
        searching = false
    }

    func search(_ query: String) {
        clearSearch()
        searching = true
        searchTask = Task {
            let status = await MusicAuthorization.request()
            guard !Task.isCancelled else { return }
            guard status == .authorized else {
                searching = false
                error = "请在系统设置中允许访问媒体与 Apple Music。"
                return
            }
            do {
                var request = MusicCatalogSearchRequest(term: query, types: [Song.self])
                request.limit = 50
                let response = try await request.response()
                guard !Task.isCancelled else { return }
                for song in response.songs { songs[song.id.rawValue] = song }
                results = response.songs.map(Track.init(song:))
                searched = true
            } catch {
                guard !Task.isCancelled else { return }
                self.error = "搜索失败，请检查网络和 Apple Music 服务。"
            }
            searching = false
        }
    }

    func catalogSongs(for tracks: [Track]) async throws -> [Song] {
        guard await MusicAuthorization.request() == .authorized else {
            throw PlaybackError.message("请允许访问 Apple Music。")
        }
        guard try await MusicSubscription.current.canPlayCatalogContent else {
            throw PlaybackError.message("播放 Apple Music 全曲需要有效订阅。")
        }
        let missing = tracks.filter { songs[$0.id] == nil }.map { MusicItemID($0.id) }
        if !missing.isEmpty {
            let request = MusicCatalogResourceRequest<Song>(matching: \.id, memberOf: missing)
            let response = try await request.response()
            for song in response.items { songs[song.id.rawValue] = song }
        }
        return tracks.compactMap { songs[$0.id] }
    }
}

