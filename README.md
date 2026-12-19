# POS Tracker Kuwait — All-Platform GitHub Repository

Unified **Shop Staff + Super Admin** POS suite pre-configured with your fixed Railway Cloud Server:

**Server URL:** `https://pos-software-production-2ea4918b.up.railway.app`

## Included Platforms
- `web/index.html` — Standalone single-file HTML Web App (Shop Staff Login + Super Admin Portal)
- `android/` — Native Android WebView Kotlin project (builds `.apk` on GitHub Actions)
- `ios/` — Native iOS Swift + WKWebView + XcodeGen project (builds `.ipa` on GitHub Actions)
- `desktop-electron/` — Windows / macOS / Linux Electron Desktop App
- `server/` — Express + PostgreSQL Railway Cloud Server (`/` serves the web app, `/admin` serves Super Admin)
- `.github/workflows/` — Ready-to-run GitHub Actions workflows

## How to Build Android APK & iOS IPA on GitHub (Step-by-Step)
1. Create a new repository on GitHub (public or private).
2. Extract `POSTracker-GitHub-Build-All.zip` and push all files to your `main` branch:
   ```bash
   git init
   git add .
   git commit -m "Initial POS Tracker all-platform setup"
   git branch -M main
   git remote add origin https://github.com/<YOUR_USER>/<YOUR_REPO>.git
   git push -u origin main
   ```
3. Open your repository on GitHub -> click the **Actions** tab.
4. Select **Build All Platforms (Android APK + iOS IPA + Windows EXE)** (or run **Build Android APK** / **Build iOS IPA** individually) and click **Run workflow**.
5. Download the finished files from the **Artifacts** section at the bottom of the workflow run:
   - `POS-Tracker-Android-APK` -> `POS-Tracker-Android-Debug.apk` & `POS-Tracker-Android-Release.apk`
   - `POS-Tracker-iOS-IPA` -> `POS-Tracker-iOS-Unsigned.ipa` (install via AltStore, Sideloadly, or TrollStore)
   - `POS-Tracker-Windows-EXE` -> Windows `.exe` installer

## Updating the App Later
Edit `web/index.html`, then run:
```bash
node scripts/sync-web.js
node scripts/test-all.js
```
Push to GitHub and Actions will automatically rebuild all platforms.
