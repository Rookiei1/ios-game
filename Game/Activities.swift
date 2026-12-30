import SwiftUI

struct Activity: View {
    let place: Place
    let reward: (Int) -> Void
    let finish: () -> Void
    let sound: (String) -> Void
    @State private var score: Int?
    @State private var attempt = 0

    var body: some View {
        VStack(spacing: 12) {
            if let score {
                Text(tr("本局得分") + "  \(score) / 100").font(.title.bold()).foregroundStyle(gold)
                Text(score >= 60 ? tr("获得回忆") + " · " + tr(place.note) : tr("达到 60 分可收集回忆"))
                HStack {
                    actionButton(tr("再来一次")) {
                        attempt += 1
                        self.score = nil
                    }
                    actionButton(tr("返回地图"), action: finish)
                }.frame(maxWidth: 360)
            } else {
                Group {
                    switch place {
                    case .shop: Orders(end: end, sound: sound)
                    case .school: Carving(end: end)
                    case .clinic: Reception(end: end, sound: sound)
                    case .river: SearchGame(end: end, sound: sound)
                    }
                }.id(attempt)
            }
        }.frame(maxWidth: .infinity, maxHeight: .infinity)
    }

    func end(_ points: Int) {
        reward(points)
        score = points
        sound("choice")
    }
}

struct ClockLabel: View {
    let duration: Int
    let expired: () -> Void
    @State private var remaining = 0

    var body: some View {
        Label("\(remaining) s", systemImage: "timer")
            .foregroundStyle(remaining <= 5 ? Color.orange : gold)
            .task {
                remaining = duration
                while remaining > 0 {
                    do { try await Task.sleep(for: .seconds(1)) } catch { return }
                    remaining -= 1
                }
                expired()
            }
    }
}

struct Orders: View {
    let end: (Int) -> Void
    let sound: (String) -> Void
    @State private var orders = OrderBook()
    let fillings = ["鲜肉", "香菇", "豆沙"]
    let icons = ["bun", "mushroom", "bean"]

    var body: some View {
        HStack {
            ClockLabel(duration: 25) { end(orders.score) }
            Spacer()
            Text(tr("完成") + " \(orders.served) / 6")
        }
        Text(tr("按订单顺序装包子，放错会重装")).fontWeight(.semibold)
        HStack {
            ForEach(Array((orders.queue.first ?? []).enumerated()), id: \.offset) { i, item in
                HStack {
                    Image(icons[item]).resizable().frame(width: 24, height: 24)
                    Text(tr(fillings[item]))
                }
                    .padding(10).foregroundStyle(i < orders.selected.count ? ink : ivory)
                    .background(i < orders.selected.count ? gold : ink.opacity(0.8), in: Capsule())
            }
        }
        HStack {
            ForEach(0..<3, id: \.self) { item in
                actionButton(tr(fillings[item])) {
                    orders.fill(item)
                    sound(orders.selected.isEmpty ? "choice" : "page")
                    if orders.queue.isEmpty { end(orders.score) }
                }
            }
        }.frame(maxWidth: 500)
        Text(tr("错单") + " \(orders.mistakes)").foregroundStyle(gold)
    }
}

struct Reception: View {
    let end: (Int) -> Void
    let sound: (String) -> Void
    @State private var round = ClinicRound()
    let instruments = ["口镜", "棉球", "吸唾管", "暂停"]

    var body: some View {
        HStack {
            ClockLabel(duration: 30) { end(round.score) }
            Spacer()
            Text(tr("完成") + " \(round.step) / 6")
        }
        Text(round.waiting ? tr("圆圆举手了！先暂停") :
                tr("老师需要") + " · " + tr(instruments[round.tools[min(5, round.step)]]))
            .font(.title2.bold()).foregroundStyle(gold)
        Text(tr("把正确的工具递给老师，错一次扣 5 分"))
        HStack {
            ForEach(0..<4, id: \.self) { item in
                actionButton(tr(instruments[item])) {
                    round.choose(item)
                    sound("choice")
                    if round.step == 6 { end(round.score) }
                }
            }
        }.frame(maxWidth: 540)
        Text(tr("失误") + " \(round.mistakes)").foregroundStyle(gold)
    }
}

struct Carving: View {
    let end: (Int) -> Void
    @State private var trace: [CGPoint] = []
    @State private var next = 0
    @State private var slips = 0
    @State private var outside = false
    let points = [CGPoint(x: 0.15, y: 0.50), CGPoint(x: 0.30, y: 0.28),
                  CGPoint(x: 0.50, y: 0.48), CGPoint(x: 0.70, y: 0.28),
                  CGPoint(x: 0.85, y: 0.50), CGPoint(x: 0.67, y: 0.72),
                  CGPoint(x: 0.50, y: 0.48), CGPoint(x: 0.33, y: 0.72)]

    var body: some View {
        Text(tr("从金色圆点开始，沿虚线刻出牙沟"))
        GeometryReader { geo in
            let width = min(geo.size.width, geo.size.height * 1.75)
            let scaled = points.map { CGPoint(x: $0.x * width, y: $0.y * geo.size.height) }
            ZStack {
                RoundedRectangle(cornerRadius: 65).fill(ivory)
                Path { $0.addLines(scaled) }.stroke(ink.opacity(0.5), style: StrokeStyle(lineWidth: 3, dash: [5, 6]))
                Path { $0.addLines(trace) }.stroke(Color.brown, style: StrokeStyle(lineWidth: 6, lineCap: .round))
                ForEach(scaled.indices, id: \.self) { i in
                    Circle().fill(i == next ? gold : ink.opacity(0.2)).frame(width: 20, height: 20).position(scaled[i])
                }
            }
            .frame(width: width, height: geo.size.height)
            .gesture(DragGesture(minimumDistance: 0).onChanged { value in
                guard next < scaled.count else { return }
                let point = value.location
                let target = scaled[next]
                if next == 0 && distance(point, target) > 24 { return }
                if next > 0 {
                    let a = scaled[next - 1]
                    let dx = target.x - a.x
                    let dy = target.y - a.y
                    let fraction = max(0, min(1, ((point.x - a.x) * dx + (point.y - a.y) * dy) / (dx * dx + dy * dy)))
                    let nearest = CGPoint(x: a.x + dx * fraction, y: a.y + dy * fraction)
                    let missed = distance(point, nearest) > 20
                    if missed && !outside { slips += 1 }
                    outside = missed
                    if missed { return }
                }
                trace.append(point)
                if distance(point, target) <= 18 { next += 1 }
                if next == scaled.count { end(max(0, 100 - 10 * slips)) }
            }.onEnded { _ in
                if next < scaled.count { next = 0; trace.removeAll(); outside = false }
            })
            .frame(maxWidth: .infinity)
        }
        Text(tr("偏离") + " \(slips)   ·   " + tr("松手重描")).foregroundStyle(gold)
    }

    private func distance(_ a: CGPoint, _ b: CGPoint) -> CGFloat {
        hypot(a.x - b.x, a.y - b.y)
    }
}

struct SearchGame: View {
    let end: (Int) -> Void
    let sound: (String) -> Void
    @State private var targets = (0..<12).shuffled().prefix(5).map { $0 }
    @State private var found: Set<Int> = []
    let items = ["ticket", "leaf", "key", "feather", "letter"]

    var body: some View {
        HStack {
            ClockLabel(duration: 20) { end(found.count * 20) }
            Spacer()
            Text(tr("找齐河岸的五件旧物") + "  \(found.count) / 5")
        }
        GeometryReader { geo in
            ForEach(targets.indices, id: \.self) { i in
                let cell = targets[i]
                if !found.contains(i) {
                    Button {
                        found.insert(i)
                        sound("choice")
                        if found.count == 5 { end(100) }
                    } label: {
                        Image(items[i]).resizable().frame(width: 32, height: 32).frame(width: 48, height: 48)
                            .background(ink.opacity(0.42), in: Circle())
                    }.buttonStyle(.plain)
                        .position(x: geo.size.width * (CGFloat(cell % 4) + 0.5) / 4,
                                  y: geo.size.height * (CGFloat(cell / 4) + 0.5) / 3)
                }
            }
        }
    }
}
