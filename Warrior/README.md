# We Are Warrior

Explore an endless world with your squad. The camera follows you in all directions. Each horde brings 100 enemies from the currently unlocked roster. Enemies unlock as survival time and kills increase. A separate Rift Demon arrives through a gate after 35 seconds and 30 kills. The radar marks enemies in red and treasure in gold.

## Play

- Open `index.html` in a browser to play offline. For iPhone, open `Warrior.xcodeproj` and run the Warrior scheme on iOS 17 or later.
- Drag to move or use WASD or the arrow keys. Space triggers Pulse, E activates the equipped power, B opens the shop and Esc pauses or resumes.
- Avoid blue lightning, orange ground cracks and green acid. The liquid lands in a damaging pool. Pulse clears nearby shots and pools.
- Earn six kills to activate a power. Keep a combo alive with kills within 2.4 seconds. Eight kills accelerate squad fire, sixteen add piercing and every ten refresh Pulse.
- Clear a horde to recover 20 HP and collect 1,500 coins. Chests contain coins, healing or an instant power charge. A chest opens once per run.

## Shop

Tap the gold counter while fighting. The shop stays live, and the balance reflects rewards and purchases immediately. Recruit two extra teammates or select a power. Buy a weapon once and use any of its ten firing patterns. Coins, purchases and the equipped loadout are saved locally.

The 12 weapons combine with ten firing patterns for 120 skills. In order, the patterns are direct, paired, triple, piercing, radial, homing, returning, curved, explosive and fan fire.

## Creature animation

The bestiary includes 100 creatures plus the Rift Demon, with 41 attack definitions and different pursuit patterns. The robot has twelve poses. Walkers, crawlers, spitters, Fenrir, the Azure Dragon and the Rift Demon have their own twelve-frame sequences. Other creatures use a deformable segmented 2D surface for locomotion, attack, recoil and collapse. Materials determine how a creature falls, fragments and fades. See [art notes](Bestiary/ART.md) for references and prompts.

## Music

The private release workflow adds `Soundtrack/Warrior.mp3` for the title and results screens and `Soundtrack/CyberBreach.mp3` for gameplay. The first and second hordes cue the stronger sections at 63.5 and 127.5 seconds. Clearing a horde cues a quieter segment. Low HP reduces the music level so hazards are audible.

## Internal TestFlight

Version 1.0 (5) was accepted by Apple and added to the Internal group.
[Source revision](https://github.com/Rookiei1/ios-game/commit/7596c731e35b790c0c965e31b5c71fabcd0f7b5e) · [Simulator build](https://github.com/Rookiei1/ios-game/actions/runs/53229798886) · [Signed release](https://github.com/Rookiei1/RebootWatch/actions/runs/53230030241)

Version 1.0 (4) was accepted by Apple and added to the Internal group.
[Source revision](https://github.com/Rookiei1/ios-game/commit/61b1976f0324f2fcf85dc76e3d1fe99a31f79ac7) · [Simulator build](https://github.com/Rookiei1/ios-game/actions/runs/53199040702) · [Signed release](https://github.com/Rookiei1/RebootWatch/actions/runs/53199315060)

Version 1.0 (3) was accepted by Apple and added to the Internal group.
[Source revision](https://github.com/Rookiei1/ios-game/commit/7f49bf2f4819d3dea98d42065f5a0e713bdb7b38) · [Simulator build](https://github.com/Rookiei1/ios-game/actions/runs/53191974911) · [Signed release](https://github.com/Rookiei1/RebootWatch/actions/runs/53192299228)

Version 1.0 (2) was accepted by Apple and added to the Internal group.
[Source revision](https://github.com/Rookiei1/ios-game/commit/965c2bd7f499000e3b329efef239ae3ce33bb7c5) · [Simulator build](https://github.com/Rookiei1/ios-game/actions/runs/53181948911) · [Signed release](https://github.com/Rookiei1/RebootWatch/actions/runs/53182195616)

For a new build, first verify the simulator run on the `warrior` branch. In the private `RebootWatch` repository on `release-games`, pin that revision and the next build number in `.github/workflows/games.yml`. Update `Games/operation` with the release command to trigger the job. The workflow verifies the bundled soundtrack and localizations before uploading and checks the Apple internal testing state.

Signing uses `signing-assets-v2` and the private repository's Actions secrets `ASC_KEY_ID`, `ASC_ISSUER_ID`, `ASC_PRIVATE_KEY` and `MATCH_PASSWORD_NEXT`.
