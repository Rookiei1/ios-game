import SwiftUI

func actionButton(_ title: String, selected: Bool = false, action: @escaping () -> Void) -> some View {
    Button(action: action) {
        Text(title).fontWeight(.semibold).foregroundStyle(ink)
            .lineLimit(1).minimumScaleFactor(0.7)
            .padding(.horizontal, 10).frame(maxWidth: .infinity, minHeight: 44)
            .background(selected ? gold : ivory.opacity(0.96), in: RoundedRectangle(cornerRadius: 10))
    }.buttonStyle(.plain)
}

struct Wardrobe: View {
    @Binding var progress: Progress
    let opening: Bool
    let done: () -> Void
    @State private var showRegions = false
    @State private var search = ""
    @State private var selected = 0
    private let labels = ["肤色", "发型", "发色", "眼睛", "服装"]
    private let hair = ["马尾", "长发", "短发", "丸子头", "卷发"]
    private var countries: [String] {
        Locale.Region.isoRegions.map(\.identifier).filter { $0.count == 2 }.sorted {
            name($0).localizedStandardCompare(name($1)) == .orderedAscending
        }
    }
    private func name(_ code: String) -> String {
        Locale(identifier: gameLanguage).localizedString(forRegionCode: code) ?? code
    }

    var body: some View {
        HStack(spacing: 24) {
            VStack(spacing: 6) {
                Avatar(hero: progress.hero).frame(maxHeight: 210)
                Text(progress.hero.flag + "  " + progress.hero.country).lineLimit(1).minimumScaleFactor(0.6)
                Text("Lv.\(progress.level)  ·  \(progress.experience) XP  ·  ✦ \(progress.coins)").foregroundStyle(gold)
            }.frame(maxWidth: 220)
            VStack(spacing: 8) {
                if showRegions {
                    TextField(tr("搜索国家或地区"), text: $search)
                        .textFieldStyle(.roundedBorder).foregroundStyle(ink)
                    ScrollView {
                        LazyVStack {
                            ForEach(countries.filter { search.isEmpty || name($0).localizedCaseInsensitiveContains(search) || $0.localizedCaseInsensitiveContains(search) }, id: \.self) { code in
                                actionButton(name(code), selected: progress.hero.region == code) {
                                    progress.hero.region = code
                                    showRegions = false
                                }
                            }
                        }
                    }
                    actionButton(tr("返回")) { showRegions = false }
                } else {
                    actionButton(tr("国家或地区") + "  ·  " + progress.hero.country) { showRegions = true }
                    HStack(spacing: 5) {
                        ForEach(labels.indices, id: \.self) { index in
                            actionButton(tr(labels[index]), selected: selected == index) { selected = index }
                        }
                    }
                    options
                    Spacer(minLength: 0)
                    actionButton(tr(opening ? "进入小镇" : "保存造型"), selected: true, action: done)
                }
            }.frame(maxWidth: 530)
        }.padding(12)
    }

    @ViewBuilder private var options: some View {
        switch selected {
        case 0: swatches(Avatar.skins, value: $progress.hero.skin)
        case 1:
            HStack {
                ForEach(hair.indices, id: \.self) { i in
                    actionButton(tr(hair[i]), selected: progress.hero.hair == i) { progress.hero.hair = i }
                }
            }
        case 2: swatches(Avatar.hairColors, value: $progress.hero.color)
        case 3: swatches(Avatar.eyeColors, value: $progress.hero.eyes)
        default:
            HStack {
                ForEach(Avatar.outfitsNames.indices, id: \.self) { i in
                    let owned = progress.owned.contains(i)
                    actionButton(tr(Avatar.outfitsNames[i]) + (owned ? "" : " ✦5"), selected: progress.hero.outfit == i) {
                        if !owned {
                            guard progress.coins >= 5 else { return }
                            progress.coins -= 5
                            progress.owned.insert(i)
                        }
                        progress.hero.outfit = i
                    }.opacity(owned || progress.coins >= 5 ? 1 : 0.5)
                }
            }
        }
    }

    private func swatches(_ colors: [Int], value: Binding<Int>) -> some View {
        HStack {
            ForEach(colors.indices, id: \.self) { i in
                Button { value.wrappedValue = i } label: {
                    Circle().fill(Avatar.color(colors[i])).frame(width: 34, height: 34)
                        .overlay(Circle().stroke(value.wrappedValue == i ? gold : ivory.opacity(0.5), lineWidth: 3))
                        .frame(width: 44, height: 44)
                }.accessibilityLabel("\(i + 1)")
            }
        }
    }
}

struct Town: View {
    @Binding var progress: Progress
    let enter: (Place) -> Void
    let pickup: (Int) -> Void
    @State private var position = CGPoint(x: 0.5, y: 0.70)
    @State private var facing = false
    @State private var walking = false
    private let doors = [0.18, 0.40, 0.62, 0.81]
    private let petals = [CGPoint(x: 0.27, y: 0.78), CGPoint(x: 0.52, y: 0.55), CGPoint(x: 0.73, y: 0.8)]

    private func distance(_ point: CGPoint) -> CGFloat {
        hypot(point.x - position.x, (point.y - position.y) * 0.4)
    }

    private func door(_ place: Place) -> CGPoint {
        CGPoint(x: doors[place.rawValue], y: 0.44)
    }

    private var nearby: Place? {
        Place.allCases.first { distance(door($0)) < 0.1 }
    }

    private var flower: Int? {
        petals.indices.first { !progress.collected.contains($0) && distance(petals[$0]) < 0.075 }
    }

    private func move(_ point: CGPoint) {
        facing = point.x < position.x
        withAnimation(.easeInOut(duration: 0.36)) { position = point }
    }

    var body: some View {
        GeometryReader { geo in
            let w = geo.size.width
            let h = geo.size.height
            ZStack {
                Color.clear.contentShape(Rectangle())
                    .gesture(DragGesture(minimumDistance: 0).onChanged { value in
                        let x = min(0.94, max(0.06, value.location.x / w))
                        let y = min(0.85, max(0.42, value.location.y / h))
                        facing = x < position.x
                        withAnimation(.linear(duration: 0.12)) { position = CGPoint(x: x, y: y) }
                        walking = true
                    }.onEnded { _ in walking = false })
                ForEach(Place.allCases, id: \.self) { place in
                    Button { move(door(place)) } label: {
                        VStack(spacing: 3) {
                            Text(tr(place.name) + (progress.ready.contains(place) ? " ✓" : ""))
                                .font(.system(size: 14, weight: .bold)).padding(.horizontal, 10).padding(.vertical, 6)
                                .background(place == progress.destination ? gold : ink.opacity(0.86), in: Capsule())
                                .foregroundStyle(place == progress.destination ? ink : ivory)
                            Avatar(hero: npc(place)).frame(height: min(56, h * 0.22))
                        }
                    }.buttonStyle(.plain)
                        .position(x: door(place).x * w, y: 0.30 * h)
                }
                ForEach(petals.indices, id: \.self) { i in
                    if !progress.collected.contains(i) {
                        Button { move(petals[i]) } label: {
                            Image("flower").resizable().frame(width: 31, height: 31).frame(width: 44, height: 44)
                                .shadow(color: .white, radius: 4)
                        }.buttonStyle(.plain).position(x: petals[i].x * w, y: petals[i].y * h)
                    }
                }
                Avatar(hero: progress.hero)
                    .frame(height: min(84, h * 0.32))
                    .scaleEffect(x: facing ? -1 : 1, y: 1)
                    .rotationEffect(.degrees(walking ? 5 : 0))
                    .shadow(radius: 2, y: 3)
                    .position(x: position.x * w, y: position.y * h)
                    .allowsHitTesting(false)
                Group {
                    if let flower {
                        actionButton(tr("拾取") + " · " + tr("花瓣"), selected: true) { pickup(flower) }
                            .frame(maxWidth: 170)
                    } else if let nearby {
                        actionButton(tr("进入") + " · " + tr(nearby.name), selected: true) { enter(nearby) }
                            .frame(maxWidth: 200)
                    } else {
                        Text(tr("走近建筑或物品，点击互动")).font(.caption.bold())
                            .padding(10).background(ink.opacity(0.82), in: Capsule())
                    }
                }.position(x: w / 2, y: h - 24)
            }
        }
    }

    func npc(_ place: Place) -> Hero {
        var hero = Hero()
        hero.outfit = place.rawValue + 1
        hero.hair = [2, 4, 3, 1][place.rawValue]
        hero.color = [1, 2, 0, 3][place.rawValue]
        return hero
    }
}

struct Memories: View {
    let progress: Progress
    let unlocked: [String]
    @State private var detail: String?

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 12) {
                Text(tr("背包") + "  ·  " + tr("花瓣") + " \(progress.petals)   ✦ \(progress.coins)").foregroundStyle(gold)
                Text(tr("回忆") + "  \(progress.notes.count) / 4").foregroundStyle(gold)
                ForEach(Place.allCases, id: \.self) { place in
                    let found = progress.notes.contains(place)
                    actionButton(tr(found ? place.note : place.activity) + "  ·  \(progress.scores[place.rawValue]) / 100") {
                        if found { detail = tr(place.note) + "\n" + tr(place.memory) }
                    }.opacity(found ? 1 : 0.56)
                }
                Text(tr("结局图鉴") + "  \(unlocked.count) / 32").foregroundStyle(gold)
                LazyVGrid(columns: [GridItem(.adaptive(minimum: 145))]) {
                    ForEach(Career.all.flatMap { $0.endings.flatMap { $0 } }, id: \.title) { ending in
                        let found = unlocked.contains(ending.title)
                        actionButton(tr(found ? ending.title : "未解锁")) {
                            if found { detail = tr(ending.title) + "\n" + tr(ending.text) }
                        }.opacity(found ? 1 : 0.56)
                    }
                }
            }
        }.overlay {
            if let detail {
                VStack(spacing: 20) {
                    Text(detail).lineSpacing(4)
                    actionButton(tr("关闭")) { self.detail = nil }.frame(maxWidth: 200)
                }.padding(24).background(ink, in: RoundedRectangle(cornerRadius: 20))
            }
        }
    }
}
