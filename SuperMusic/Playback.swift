import AVFoundation
import MediaPlayer
import MusicKit
import SwiftUI

enum PlaybackError: Error {
    case message(String)
}

@MainActor
final class Playback: ObservableObject {
    enum Mode: CaseIterable {
        case sequence, repeatOne, shuffle

        var symbol: String {
            switch self {
            case .sequence: return "repeat"
            case .repeatOne: return "repeat.1"
            case .shuffle: return "shuffle"
            }
        }
    }

    @Published private(set) var current: Track?
    @Published private(set) var queue: [Track] = []
    @Published private(set) var playing = false
    @Published private(set) var loading = false
    @Published private(set) var elapsed: Double = 0
    @Published private(set) var duration: Double = 0
    @Published private(set) var mode: Mode = .sequence
    @Published private(set) var sleepAt: Date?
    @Published var expanded = false
    private let player = AVPlayer()
    private let music = ApplicationMusicPlayer.shared
    private let library: Library
    private var task: Task<Void, Never>?
    private var endObserver: NSObjectProtocol?
    private var failureObserver: NSObjectProtocol?
    private var statusObserver: NSKeyValueObservation?
    private var clock: Timer?
    private var remoteTargets: [(MPRemoteCommand, Any)] = []
    private var sleepTask: Task<Void, Never>?

    init(library: Library) {
        self.library = library
        clock = Timer.scheduledTimer(withTimeInterval: 0.5, repeats: true) { [weak self] _ in
            Task { @MainActor in self?.refresh() }
        }
    }

    func start(_ track: Track, in tracks: [Track]) {
        stop()
        current = track
        duration = track.duration ?? 0
        queue = tracks.filter { ($0.source == .catalog) == (track.source == .catalog) }
        if !queue.contains(where: { $0.id == track.id }) { queue.insert(track, at: 0) }
        loading = true
        if track.source == .catalog {
            task = Task {
                do {
                    let songs = try await library.catalogSongs(for: queue)
                    guard !Task.isCancelled else { return }
                    guard let selected = songs.first(where: { $0.id.rawValue == track.id }) else {
                        throw PlaybackError.message("这首歌暂时无法播放。")
                    }
                    queue = songs.map(Track.init(song:))
                    music.queue = ApplicationMusicPlayer.Queue(for: songs, startingAt: selected)
                    applyMode()
                    try await music.play()
                    guard !Task.isCancelled else { return }
                    loading = false
                    playing = true
                    library.remember(track)
                } catch {
                    guard !Task.isCancelled else { return }
                    fail(error)
                }
            }
        } else {
            playAudio(track)
        }
    }

    private func playAudio(_ track: Track) {
        guard let url = track.url else { return fail(nil) }
        do {
            let session = AVAudioSession.sharedInstance()
            try session.setCategory(.playback)
            try session.setActive(true)
        } catch {
            return fail(error)
        }
        let item = AVPlayerItem(url: url)
        player.replaceCurrentItem(with: item)
        installRemoteControls()
        statusObserver = item.observe(\.status, options: [.new, .initial]) { [weak self] item, _ in
            Task { @MainActor in
                guard let self, self.player.currentItem === item else { return }
                if item.status == .failed { self.fail(item.error) }
                if item.status == .readyToPlay {
                    self.loading = false
                    self.library.remember(track)
                    self.updateNowPlaying()
                }
            }
        }
        endObserver = NotificationCenter.default.addObserver(
            forName: .AVPlayerItemDidPlayToEndTime, object: item, queue: .main
        ) { [weak self] _ in
            Task { @MainActor in
                guard let self, self.player.currentItem === item else { return }
                if self.mode == .repeatOne {
                    self.seek(0)
                    self.player.play()
                } else {
                    self.skip(1)
                }
            }
        }
        failureObserver = NotificationCenter.default.addObserver(
            forName: .AVPlayerItemFailedToPlayToEndTime, object: item, queue: .main
        ) { [weak self] _ in
            Task { @MainActor in
                guard let self, self.player.currentItem === item else { return }
                self.fail(item.error)
            }
        }
        player.play()
        updateNowPlaying()
    }

    private func fail(_ error: Error?) {
        stop()
        if case let .message(message)? = error as? PlaybackError {
            library.error = message
        } else {
            library.error = "播放失败，请检查文件、网络或歌曲是否可用。"
        }
    }

    func stop() {
        task?.cancel()
        task = nil
        if current?.source == .catalog { music.stop() }
        if player.currentItem != nil {
            player.pause()
            player.replaceCurrentItem(with: nil)
            statusObserver = nil
            if let endObserver { NotificationCenter.default.removeObserver(endObserver) }
            if let failureObserver { NotificationCenter.default.removeObserver(failureObserver) }
            endObserver = nil
            failureObserver = nil
            for (command, target) in remoteTargets { command.removeTarget(target) }
            remoteTargets.removeAll()
            MPNowPlayingInfoCenter.default().nowPlayingInfo = nil
            try? AVAudioSession.sharedInstance().setActive(false, options: .notifyOthersOnDeactivation)
        }
        current = nil
        queue = []
        elapsed = 0
        duration = 0
        playing = false
        loading = false
    }

    func remove(_ track: Track) {
        if current?.id == track.id {
            stop()
            expanded = false
        } else {
            queue.removeAll { $0.id == track.id }
        }
        library.remove(track)
    }

    func toggle() {
        guard let current, !loading else { return }
        if playing {
            pause()
        } else if current.source == .catalog {
            task = Task {
                do { try await music.play() }
                catch { if !Task.isCancelled { fail(error) } }
            }
        } else {
            if duration > 0 && elapsed >= duration - 0.2 { seek(0) }
            player.play()
            updateNowPlaying()
        }
    }

    private func pause() {
        if current?.source == .catalog {
            music.pause()
        } else {
            player.pause()
            updateNowPlaying()
        }
        playing = false
    }

    func skip(_ direction: Int) {
        guard let current, !loading else { return }
        if current.source == .catalog {
            task = Task {
                do {
                    if direction > 0 { try await music.skipToNextEntry() }
                    else { try await music.skipToPreviousEntry() }
                    try await music.play()
                } catch {
                    if !Task.isCancelled { library.error = "无法切换歌曲。" }
                }
            }
        } else if let index = queue.firstIndex(where: { $0.id == current.id }) {
            let next = (index + direction + queue.count) % queue.count
            let track = mode == .shuffle && queue.count > 1
                ? queue.filter { $0.id != current.id }.randomElement() ?? queue[next]
                : queue[next]
            start(track, in: queue)
        }
    }

    func seek(_ time: Double) {
        guard current != nil, duration > 0, time.isFinite else { return }
        elapsed = min(max(0, time), duration)
        if current?.source == .catalog {
            music.playbackTime = elapsed
        } else {
            player.seek(to: CMTime(seconds: elapsed, preferredTimescale: 600))
            updateNowPlaying()
        }
    }

    func changeMode() {
        let modes = Mode.allCases
        let index = modes.firstIndex(of: mode) ?? 0
        mode = modes[(index + 1) % modes.count]
        applyMode()
    }

    private func applyMode() {
        guard current?.source == .catalog else { return }
        music.state.repeatMode = mode == .repeatOne ? .one : .all
        music.state.shuffleMode = mode == .shuffle ? .songs : .off
    }

    func setSleep(minutes: Int) {
        sleepTask?.cancel()
        sleepAt = nil
        guard minutes > 0 else { return }
        sleepAt = Date().addingTimeInterval(Double(minutes * 60))
        sleepTask = Task {
            do { try await Task.sleep(for: .seconds(minutes * 60)) }
            catch { return }
            sleepAt = nil
            pause()
        }
    }

    private func refresh() {
        guard let current, !loading else { return }
        if current.source == .catalog {
            playing = music.state.playbackStatus == .playing
            if case let .song(song)? = music.queue.currentEntry?.item, song.id.rawValue != current.id {
                let next = Track(song: song)
                self.current = next
                duration = next.duration ?? 0
                library.remember(next)
            }
            elapsed = max(0, music.playbackTime)
        } else {
            playing = player.timeControlStatus == .playing
            let seconds = player.currentTime().seconds
            if seconds.isFinite { elapsed = max(0, seconds) }
            let length = player.currentItem?.duration.seconds ?? 0
            if length.isFinite && length > 0 && duration != length {
                duration = length
                updateNowPlaying()
            }
        }
    }

    private func updateNowPlaying() {
        guard let current, current.source != .catalog else { return }
        var info: [String: Any] = [
            MPMediaItemPropertyTitle: current.title,
            MPMediaItemPropertyArtist: current.artist,
            MPNowPlayingInfoPropertyElapsedPlaybackTime: elapsed,
            MPNowPlayingInfoPropertyPlaybackRate: player.rate
        ]
        if duration > 0 { info[MPMediaItemPropertyPlaybackDuration] = duration }
        MPNowPlayingInfoCenter.default().nowPlayingInfo = info
    }

    private func installRemoteControls() {
        let center = MPRemoteCommandCenter.shared()
        func register(_ command: MPRemoteCommand, action: @escaping @MainActor (Playback, MPRemoteCommandEvent) -> Void) {
            let target = command.addTarget { [weak self] event in
                Task { @MainActor in
                    guard let self, self.player.currentItem != nil else { return }
                    action(self, event)
                }
                return .success
            }
            remoteTargets.append((command, target))
        }
        register(center.playCommand) { player, _ in if !player.playing { player.toggle() } }
        register(center.pauseCommand) { player, _ in player.pause() }
        register(center.togglePlayPauseCommand) { player, _ in player.toggle() }
        register(center.nextTrackCommand) { player, _ in player.skip(1) }
        register(center.previousTrackCommand) { player, _ in player.skip(-1) }
        register(center.changePlaybackPositionCommand) { player, event in
            if let position = event as? MPChangePlaybackPositionCommandEvent {
                player.seek(position.positionTime)
            }
        }
    }
}

