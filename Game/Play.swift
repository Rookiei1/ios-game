import Foundation

enum Place: Int, Codable, CaseIterable {
    case shop, school, clinic, river

    var name: String { ["早点铺", "医学院", "诊室", "河岸"][rawValue] }
    var activity: String { ["包子订单", "刻蜡牙", "接诊", "寻物"][rawValue] }
    var picture: String { ["home", "school", "clinic", "street"][rawValue] }
    var note: String {
        ["爸爸的食谱", "小满的字条", "圆圆的画", "陆川的车票"][rawValue]
    }
    var memory: String {
        ["爸把一张食谱塞给我。背面写着，知夏爱吃的，别放香菇。",
         "小满在台灯底下留了张纸条。今晚我替你守着，放心睡吧。",
         "圆圆画了两个人。一个举着手，一个把镜子放回托盘。",
         "车票背面有一行小字。下次坐过站，咱们就走回来。"][rawValue]
    }
}

struct Hero: Codable {
    var region = Locale.current.region?.identifier ?? "CN"
    var skin = 1
    var hair = 0
    var color = 0
    var eyes = 0
    var outfit = 0

    var country: String { Locale(identifier: gameLanguage).localizedString(forRegionCode: region) ?? region }
    var flag: String {
        region.unicodeScalars.compactMap { UnicodeScalar($0.value + 127397) }.map { String($0) }.joined()
    }
}

struct Progress: Codable {
    var hero = Hero()
    var journey = Journey()
    var coins = 0
    var scores = [0, 0, 0, 0]
    var notes: Set<Place> = []
    var owned: Set<Int> = [0, 1, 2]
    var experience = 0
    var petals = 0
    var collected: Set<Int> = []
    var quests: Set<Place> = []
    var ready: Set<Place> = []
    var completed: Set<Place> = []
    var level: Int { 1 + experience / 50 }

    mutating func pick(_ index: Int) {
        guard collected.insert(index).inserted else { return }
        petals += 1
        experience += 5
    }

    mutating func trade() {
        guard petals >= 3 else { return }
        petals -= 3
        coins += 5
        collected.removeAll()
    }

    mutating func turnIn(_ place: Place) {
        guard ready.remove(place) != nil else { return }
        completed.insert(place)
        coins += 5
        experience += 30
    }

    var destination: Place {
        switch journey.page {
        case 0...2, 9...10: return .shop
        case 3...4: return .school
        case 5...8, 15...17: return .clinic
        default: return .river
        }
    }

    mutating func reward(_ place: Place, score: Int) {
        let index = place.rawValue
        let old = scores[index]
        scores[index] = max(old, score)
        if score > old { coins += (score - old) / 10 }
        if score >= 60 { notes.insert(place) }
        if score >= 60 && quests.contains(place) && !completed.contains(place) { ready.insert(place) }
        experience += max(0, score - old) / 2
    }
}

struct OrderBook {
    private(set) var queue: [[Int]] = []
    private(set) var served = 0
    private(set) var mistakes = 0
    private(set) var selected: [Int] = []

    init() {
        for i in 0..<6 {
            queue.append((0..<(2 + i / 2)).map { _ in Int.random(in: 0...2) })
        }
    }

    mutating func fill(_ ingredient: Int) {
        guard let order = queue.first else { return }
        if order[selected.count] == ingredient {
            selected.append(ingredient)
            if selected == order {
                served += 1
                selected = []
                queue.removeFirst()
            }
        } else {
            mistakes += 1
            selected = []
        }
    }

    var score: Int { max(0, served * 100 / 6 - mistakes * 5) }
}

struct ClinicRound {
    private(set) var step = 0
    private(set) var mistakes = 0
    private(set) var comfort = 0
    let tools = (0..<6).map { _ in Int.random(in: 0...2) }
    let pauses = Set([Int.random(in: 1...2), Int.random(in: 3...5)])

    var waiting: Bool { pauses.contains(step) && comfort < pauses.filter { $0 <= step }.count }
    var score: Int { max(0, step * 100 / 6 - mistakes * 5) }

    mutating func choose(_ item: Int) {
        guard step < tools.count else { return }
        if waiting {
            if item == 3 { comfort += 1 } else { mistakes += 1 }
        } else if item == tools[step] {
            step += 1
        } else {
            mistakes += 1
        }
    }
}
