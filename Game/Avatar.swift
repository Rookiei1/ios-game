import SwiftUI

struct Avatar: View {
    let hero: Hero
    static let skins = [0xffe2c4, 0xf4bf98, 0xd99469, 0xac6645, 0x80442e, 0x522d25]
    static let hairColors = [0x28202b, 0x704133, 0xcb7537, 0xebbc76, 0x665388, 0x96a6bd]
    static let eyeColors = [0x392825, 0x356874, 0x3c7751, 0x72528e, 0x99492b]
    static let outfits = [0x477b83, 0xb35d55, 0x635986, 0x31598c, 0x7e5052, 0x356950]
    static let outfitsNames = ["学院", "暖阳", "丁香", "海风", "红茶", "竹林"]

    static func color(_ value: Int) -> Color {
        Color(red: Double(value >> 16) / 255, green: Double(value >> 8 & 255) / 255, blue: Double(value & 255) / 255)
    }

    var body: some View {
        Canvas { ctx, size in
            let scale = min(size.width / 100, size.height / 155)
            ctx.translateBy(x: (size.width - 100 * scale) / 2, y: (size.height - 155 * scale) / 2)
            ctx.scaleBy(x: scale, y: scale)
            let skin = Self.color(Self.skins[hero.skin])
            let hair = Self.color(Self.hairColors[hero.color])
            let eyes = Self.color(Self.eyeColors[hero.eyes])
            let dress = Self.color(Self.outfits[hero.outfit])
            func oval(_ x: CGFloat, _ y: CGFloat, _ w: CGFloat, _ h: CGFloat, _ color: Color) {
                ctx.fill(Path(ellipseIn: CGRect(x: x, y: y, width: w, height: h)), with: .color(color))
            }
            func draw(_ path: Path, _ color: Color) {
                ctx.fill(path, with: .color(color))
                ctx.stroke(path, with: .color(ink.opacity(0.6)), lineWidth: 1.2)
            }
            let length: CGFloat = [74, 94, 56, 83, 100][hero.hair]
            if hero.hair == 0 { oval(65, 12, 32, 74, hair) }
            if hero.hair == 3 { oval(30, 0, 40, 28, hair) }
            if hero.hair == 4 {
                for n in 0..<8 { oval(CGFloat(n) * 10 + 5, 29, 20, 62, hair) }
            }
            oval(13, 7, 74, length, hair)
            for x in [31, 54] {
                oval(CGFloat(x), 122, 14, 27, skin)
                oval(CGFloat(x - 2), 140, 19, 13, ink)
            }
            for x in [19, 68] {
                oval(CGFloat(x), 83, 13, 36, skin)
                oval(CGFloat(x - 1), 111, 15, 14, skin)
            }
            draw(Path { p in
                p.move(to: CGPoint(x: 34, y: 75))
                p.addQuadCurve(to: CGPoint(x: 66, y: 75), control: CGPoint(x: 50, y: 69))
                p.addLine(to: CGPoint(x: 82, y: 90))
                p.addLine(to: CGPoint(x: 68, y: 100))
                p.addLine(to: CGPoint(x: 80, y: 130))
                p.addQuadCurve(to: CGPoint(x: 20, y: 130), control: CGPoint(x: 50, y: 140))
                p.addLine(to: CGPoint(x: 32, y: 100))
                p.addLine(to: CGPoint(x: 18, y: 90))
                p.closeSubpath()
            }, dress)
            oval(33, 73, 34, 22, ivory)
            oval(42, 65, 16, 21, skin)
            oval(45, 90, 10, 10, gold)
            oval(29, 102, 42, 4, ivory.opacity(0.8))
            if hero.outfit >= 3 {
                oval(27, 117, 46, 4, gold)
                oval(25, 123, 50, 2, ivory)
            }
            oval(18, 20, 64, 57, skin)
            for x in [CGFloat(31), 57] {
                oval(x, 43, 12, 15, .white)
                oval(x + 1, 43, 10, 13, eyes)
                oval(x + 3, 44, 6, 8, ink)
                oval(x + 3, 45, 3, 3, .white)
                oval(x - 3, 59, 15, 6, .pink.opacity(0.36))
                oval(x, 39, 12, 2, hair)
            }
            ctx.stroke(Path { p in
                p.move(to: CGPoint(x: 45, y: 64))
                p.addQuadCurve(to: CGPoint(x: 55, y: 64), control: CGPoint(x: 50, y: 70))
            }, with: .color(.red.opacity(0.7)), lineWidth: 1.6)
            draw(Path { p in
                p.move(to: CGPoint(x: 16, y: 52))
                p.addCurve(to: CGPoint(x: 83, y: 53), control1: CGPoint(x: 2, y: -9), control2: CGPoint(x: 99, y: -9))
                p.addQuadCurve(to: CGPoint(x: 50, y: 23), control: CGPoint(x: 66, y: 32))
                p.addQuadCurve(to: CGPoint(x: 16, y: 52), control: CGPoint(x: 35, y: 36))
            }, hair)
            if hero.hair == 2 {
                for i in 0..<5 { oval(CGFloat(i * 12 + 14), 17, 23, 19, hair) }
            }
            if hero.hair == 4 {
                for i in 0..<6 { oval(CGFloat(i * 11 + 11), 14, 20, 21, hair) }
            }
            oval(65, 29, 14, 5, gold)
        }.aspectRatio(100 / 155, contentMode: .fit)
    }
}
