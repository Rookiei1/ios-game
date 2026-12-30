# 超级听歌 1.0

iPhone，iOS 17 起。打开 `SuperMusic.xcodeproj`，使用 SuperMusic scheme。Apple Music 搜索使用 MusicKit，播放全曲需要订阅。文件导入支持离线播放，HTTPS 音频直链和直播流通过 AVPlayer 播放。

- [源码分支](https://github.com/Rookiei1/ios-game/tree/supermusic/SuperMusic) · [iPhone 构建](https://github.com/Rookiei1/ios-game/actions/runs/52718963820) · [私有发布预检](https://github.com/Rookiei1/RebootWatch/actions/runs/52719594055)
- Team `NGV55K28X8`，Bundle ID `com.rookiei1.supermusic`，App Services 启用 MusicKit，后台音频使用 UIBackgroundModes。App Store Connect 记录为「超级听歌」，iOS，简体中文，SKU `supermusic-ios-001`。
- 私有仓库 `Rookiei1/RebootWatch` 的 `release-supermusic` 分支通过 `.github/workflows/supermusic.yml` 固定检出源码提交 `6e8f26726d318534d189b293f855ee11f24f6632`。发布代码在 `SuperMusic/fastlane/Fastfile`。源码更新时需核对并更新固定提交。
- 复用该仓库的 Actions Secrets `ASC_KEY_ID`、`ASC_ISSUER_ID`、`ASC_PRIVATE_KEY` 和 `MATCH_PASSWORD_NEXT`。只读预检从 `signing-assets-v2` 核对分发证书 `WUS3HDT696`，首次描述文件准备需要独立的 `signing-supermusic` 分支及经授权的写入权限。
- GitHub 预算恢复后，在发布分支新增或更新 `SuperMusic/operation`，内容为 `diagnose`，核对 Apple 记录及证书。首次签名准备使用 `bootstrap`，现有工作流只有读取权限，需先获授权。确认描述文件可用后改为 `release`，检查 Archive 和 IPA，上传并等待 Apple 处理。单独核对 TestFlight 的测试组及可安装状态。

当前私有 Actions 预检受预算限制。真机需验证 Apple Music 授权、文件导入、锁屏切歌和定时停止。

