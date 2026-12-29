import Foundation

struct StoryScene {
    let chapter: String
    let speaker: String
    let text: String
    let choices: [String]
    let ending: String?

    init(_ chapter: String, _ speaker: String, _ text: String, _ choices: [String] = [], ending: String? = nil) {
        self.chapter = chapter
        self.speaker = speaker
        self.text = text
        self.choices = choices
        self.ending = ending
    }
}

struct Journey: Codable {
    private(set) var page = 0
    private(set) var answers: [Int] = []

    var current: StoryScene { timeline[page] }

    mutating func advance(_ choice: Int = 0) {
        let scene = current
        guard scene.ending == nil else { return }
        if !scene.choices.isEmpty {
            guard scene.choices.indices.contains(choice) else { return }
            answers.append(choice)
        }
        page += 1
    }

    mutating func back() {
        guard page > 0 else { return }
        page -= 1
        if !current.choices.isEmpty { answers.removeLast() }
    }

    var timeline: [StoryScene] {
        let opening = "18 岁 · 早点铺"
        let school = "19 岁 · 第一颗牙"
        let ward = "23 岁 · 第一次叫号"
        let home = "28 岁 · 回家"
        let future = "36 岁 · 一张车票"
        let life = "45 岁 · 一顿晚饭"
        let old = "67 岁 · 最后一位病人"
        var scenes = [
            StoryScene(opening, "林知夏", "那年夏天，我考上了口腔医学院。爸爸在早点铺摆了两桌，喝到第三杯，突然把我拉到身边。"),
            StoryScene(opening, "爸爸", "林医生，你给爸看看，这颗牙还能留几年？", ["拿手机照一照，逗他开心", "约爸爸明早去县医院"]),
        ]
        guard answers.count >= 1 else { return scenes }
        let went = answers[0] == 1
        scenes.append(StoryScene(opening, "林知夏", went
            ? "第二天，我陪爸坐了头班车。快到医院时，他突然问我，能不能陪他一起进去。"
            : "“这得等我先上几年学。”满桌人都笑了。爸夹了块排骨，熟练地送到左边。"))
        scenes.append(StoryScene(school, "周小满", "知夏，你都刻了四十七颗蜡牙了。上来睡觉吧，我明早替你交一颗。", ["请小满教我刻最后一道沟", "自己再试一次，给爸留个纪念"]))
        guard answers.count >= 2 else { return scenes }
        let shared = answers[1] == 0
        scenes.append(StoryScene(school, "林知夏", shared
            ? "小满从上铺探下头来，握住我的手。那道沟一刀就成了。她在牙底刻了两个小小的姓，周和林。"
            : "天快亮时，我终于刻出来了。我把第一颗合格的蜡牙寄回家，爸把它摆在收银台上。"))
        scenes.append(StoryScene(ward, "圆圆", "我上回喊停了，那个医生没停。你会停吗？", ["约好举左手就停", "把小镜子交给她，让她先看"]))
        guard answers.count >= 3 else { return scenes }
        let signal = answers[2] == 0
        scenes.append(StoryScene(ward, "林知夏", signal
            ? "圆圆试了三次，才张开嘴。那天下午我停了十一次。"
            : "圆圆用小镜子照了照自己，又照了照我。她把镜子还回来，问我能不能让她先看看妈妈的牙。"))
        scenes.append(StoryScene(ward, "陆川", "轮到我接班了。外头还有个老爷爷，怕赶不上末班车。你愿意跟我一起去送他吗？", ["陪陆川送老人回家", "留下来请老师教我安排预约"]))
        guard answers.count >= 4 else { return scenes }
        let ride = answers[3] == 0
        scenes.append(StoryScene(ward, "林知夏", ride
            ? "回来的公交车上，陆川靠着窗睡着了。车过了两站，我才发现他手里还捏着我的车票。"
            : "老师递给我一本记满了名字和时间的本子。我第一次知道，有的人为了看一颗牙，要倒三趟车。"))
        scenes.append(StoryScene(home, "爸爸", went
            ? "还记得你陪我去医院那回吗？我当时怕得腿都软了，幸好你在。"
            : "我怕拔牙。你小时候，我拔过一回，回来你妈笑了我半个月。"))
        scenes.append(StoryScene(home, "林知夏", "爸爸把店里的饺子馅绞了三遍，自己那碗还得煮得格外烂。我想把年假再延长几天。", ["陪爸爸看完牙再回去", "请小满帮忙，赶回省城值班"]))
        guard answers.count >= 5 else { return scenes }
        let stayed = answers[4] == 0
        scenes.append(StoryScene(home, "林知夏", stayed
            ? "爸在诊室门口问我，要是两只手都举起来怎么办。我说，那我就得抱着你了。"
            : "夜里，小满发来一张照片。爸在候诊区睡着了，手里捏着我小时候做的那颗蜡牙。"))
        scenes.append(StoryScene(future, "林知夏", "三十六岁生日，我收到四份邀请。桌上放着一张回乡的车票，明早就要开车。", Career.all.map { $0.name }))
        guard answers.count >= 6 else { return scenes }
        let career = Career.all[answers[5]]
        scenes.append(StoryScene(future, "林知夏", career.start))
        scenes.append(StoryScene(life, "林知夏", "九年过去，我终于能把每周三的傍晚空出来。第一个周三，谁会来赴约？", [
            ride ? "约陆川坐那班公交车" : "赴陆川迟了二十年的约",
            shared ? "找小满取回那颗蜡牙" : "陪小满去看新诊所",
            "回早点铺，跟爸学做饭",
            "一个人去河边画画"
        ]))
        guard answers.count >= 7 else { return scenes }
        let bond = answers[6]
        let memories = [
            ride ? "陆川从钱包里翻出那两张旧车票。“当年你要是叫醒我，我就能问你愿不愿意再见我一次。”" : "陆川把一张没寄出去的明信片推给我。背面只有一句话。“周三下班后，我能请你吃碗面吗？”",
            shared ? "小满摊开手，蜡牙底下的两个姓还在。“你看，咱俩的第一件作品。”" : "小满把诊所的钥匙分给我一把。“等我们都老了，再一起开间小店吧。”",
            stayed ? "爸指着锅里的蚕豆说，等哪天他做不动了，就轮到我给他炒一盘。" : "爸把围裙系在我腰上。“你还欠我半天假呢。今天可得把手艺学全了。”",
            "我买了一盒水彩。第一张画里，河对岸的早点铺门口，站着十八岁那年的我。"
        ]
        scenes.append(StoryScene(life, "林知夏", memories[bond]))
        scenes.append(StoryScene(old, "圆圆", signal
            ? "林医生，我儿子今天第一次看牙。我教他了，怕的时候就举左手。"
            : "林医生，我儿子今天第一次看牙。我还留着当年那面小镜子，能让他也试试吗？"))
        scenes.append(StoryScene(old, "林知夏", "我伸手去拿小镜子，忽然发现自己的手在轻轻发抖。隔壁诊室的年轻医生过来问我要不要帮忙。", ["把钥匙交给她，今天退休", "请她接诊，我留下来带学生"]))
        guard answers.count >= 8 else { return scenes }
        let ending = career.endings[bond][answers[7]]
        scenes.append(StoryScene("82 岁 · 轮到我了", "林知夏", ending.text, ending: ending.title))
        return scenes
    }
}
