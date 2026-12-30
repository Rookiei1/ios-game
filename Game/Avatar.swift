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
        ZStack {
            Image("back\(hero.hair)_\(hero.color)").resizable()
            Image("skin\(hero.skin)").resizable()
            Image("dress\(hero.outfit)").resizable()
            Image("eyes\(hero.eyes)").resizable()
            Image("front\(hero.color)").resizable()
        }.aspectRatio(100 / 155, contentMode: .fit)
    }
}
