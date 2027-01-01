# We Are Warrior

The zombies have breached Sector 7. Fight alongside two squadmates through six stages of three waves each. Clear a stage to unlock it on the title screen. Retry from the start of the current stage.

## Play

- Open `index.html` in a browser to play offline. Use the language picker on the title screen. The music button on the title and pause screens controls the soundtrack independently of combat effects.
- The authorized soundtrack is supplied privately at `Soundtrack/Warrior.mp3` for release builds.
- For iPhone, open `Warrior.xcodeproj` in Xcode 15 or later. Select the Warrior scheme and an iPhone simulator running iOS 17 or later. For a physical device, select your team under Signing & Capabilities.

## Controls

- Drag anywhere on the battlefield to move. Tap Pulse to unleash a shockwave.
- On a keyboard, use WASD or the arrow keys to move. Press Space for Pulse and Esc to pause or resume.
- Earn six kills to charge Ascend. Tap ASCEND or press E to clear the battlefield, restore full HP and unleash five seconds of invincible squad fire.
- Chain kills within 2.4 seconds to keep your combo going. Taking damage breaks the chain.
- Eight consecutive kills speed up squad fire. At sixteen, bullets pierce one extra enemy. Every ten kills in a chain refresh Pulse.
- Shoot orange-marked enemies to start chain explosions. Pulse can destroy purple projectiles. The last two stages have two beasts each, and the final pair can fire in eight directions.
- Your squad fires automatically at nearby enemies. Pulse clears nearby zombies and interrupts the beast's charge. It recharges in 7 seconds.
- Collect a green cross to restore 20 HP. Each new wave restores 15 HP.
- Red arrows mark the beast's charge path. Dodge sideways or use Pulse at close range.

## Internal TestFlight

Version 1.0 (2) was accepted by Apple and added to the Internal group.
[Source revision](https://github.com/Rookiei1/ios-game/commit/965c2bd7f499000e3b329efef239ae3ce33bb7c5) · [Simulator build](https://github.com/Rookiei1/ios-game/actions/runs/53181948911) · [Signed release](https://github.com/Rookiei1/RebootWatch/actions/runs/53182195616)

For a new build, first verify the simulator run on the `warrior` branch. In the private `RebootWatch` repository on `release-games`, pin that revision and the next build number in `.github/workflows/games.yml`. Update `Games/operation` with the release command to trigger the job. The workflow verifies the bundled soundtrack and localizations before uploading and checks the Apple internal testing state.

Signing uses `signing-assets-v2` and the private repository's Actions secrets `ASC_KEY_ID`, `ASC_ISSUER_ID`, `ASC_PRIVATE_KEY` and `MATCH_PASSWORD_NEXT`.
