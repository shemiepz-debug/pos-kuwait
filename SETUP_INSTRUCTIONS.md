# Flutter Android APK & iOS IPA Build Pack

## Included Files
- `.github/workflows/build-apk.yml` — Builds Release Android APK on GitHub Actions
- `.github/workflows/build-ios.yml` — Builds Unsigned iOS IPA on GitHub Actions
- `flutter_launcher_icons.yaml` — Auto-applies your custom app icon to Android & iOS
- `assets/icon/app_icon.png` — Custom 1024x1024 POS icon (replace with your own logo PNG anytime)
- `lib/services/sync_service.dart` — Hidden built-in Railway sync service (near real-time 5s polling)
- `lib/widgets/sync_status_dot.dart` — Minimal green/orange/grey status dot (no server URL shown)

## How to Use
1. Extract this ZIP directly into the **root folder** of your Flutter project (where `pubspec.yaml` is).
   - On Windows, turn on **View -> Show -> Hidden items** in File Explorer to see the `.github` folder.
2. *(Optional)* Replace `assets/icon/app_icon.png` with your own 1024x1024 PNG logo (keep the same filename).
3. Make sure `http` is listed under `dependencies:` in `pubspec.yaml` if you use `sync_service.dart`:
   ```yaml
   dependencies:
     http: ^1.2.2
   ```
4. Call `SyncService.instance.startAutoSync();` in `main()` and place `const SyncStatusDot()` in your AppBar `actions`.
5. Commit and push to GitHub (`main` or `master`).
6. Open the **Actions** tab on GitHub:
   - Download **app-release-apk** from **Build Flutter Android APK**
   - Download **app-unsigned-ipa** from **Build Flutter iOS IPA**
