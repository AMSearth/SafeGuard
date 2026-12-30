# 🛡️ SafeGuard — Ad, Tracker & SafeSearch Shield

A lightweight, privacy-first **Manifest V3** browser extension that blocks ads and trackers, enforces SafeSearch across major search engines, upgrades insecure HTTP connections to HTTPS, blocks phishing/malware domains, and strips tracking parameters from URLs.

---

## ✨ Features

- **🚫 Ad Blocker**: Blocks major ad networks (`doubleclick.net`, `googlesyndication.com`, `adnxs.com`, `taboola.com`, `outbrain.com`, etc.) and collapses empty ad slots.
- **▶️ YouTube Ad Shield**: Blocks YouTube ad/telemetry endpoints, hides feed/banner/overlay ads, and automatically mutes & skips in-player video ads.
- **🕵️ Tracker Blocker**: Stops analytics scripts and tracking pixels (`google-analytics.com`, `googletagmanager.com`, `connect.facebook.net`, `hotjar.com`, `clarity.ms`, etc.).
- **🔍 SafeSearch & YouTube Restricted Mode**: Automatically enforces strict SafeSearch on **Google** (including regional domains), **Bing**, **DuckDuckGo**, **Yahoo**, and **Brave Search**, plus `YouTube-Restrict: Strict` on YouTube.
- **🔒 Automatic HTTPS Upgrade**: Upgrades `http://` requests to `https://` (excluding `localhost` and `127.0.0.1`) to protect against eavesdropping.
- **⚠️ Phishing & Malware Shield**: Intercepts known phishing, malware, and cryptojacking domains and displays a local safety warning page (`blocked/blocked.html`).
- **🧹 Clean URLs (Opt-In)**: Strips tracking parameters (`utm_*`, `fbclid`, `gclid`, `mc_cid`, `mc_eid`, `igshid`) from links before navigation.
- **⏸️ Per-Site Allowlist**: Pause or resume all shields on the current site with one click from the popup.

---

## 🚀 Installation Guide (Chrome & Chromium Browsers)

Because SafeGuard is a **Manifest V3** extension, it works on **Google Chrome** and all **Chromium-based browsers** (Microsoft Edge, Brave, Opera, Vivaldi, Arc).

### 1. Download the Extension
Clone the repository or download it as a ZIP and extract it:

```bash
git clone https://github.com/AMSearth/SafeGuard.git
```

---

### 2. Install on Google Chrome
1. Open Chrome and go to `chrome://extensions`
2. Enable **Developer mode** (toggle in the top-right corner).
3. Click **Load unpacked**.
4. Select the `SafeGuard` folder (containing `manifest.json`).
5. Click the **Extensions (puzzle)** icon in the toolbar and pin **SafeGuard** for quick access.

---

### 3. Install on Microsoft Edge
1. Open Edge and go to `edge://extensions`
2. Enable **Developer mode** (toggle in the left sidebar or bottom-left).
3. Click **Load unpacked**.
4. Select the `SafeGuard` folder.

---

### 4. Install on Brave
1. Open Brave and go to `brave://extensions`
2. Enable **Developer mode** (top-right corner).
3. Click **Load unpacked**.
4. Select the `SafeGuard` folder.

---

### 5. Install on Opera / Vivaldi / Other Chromium Browsers
- **Opera**: Go to `opera://extensions` → enable **Developer mode** → click **Load unpacked** → select the `SafeGuard` folder.
- **Vivaldi**: Go to `vivaldi://extensions` → enable **Developer mode** → click **Load unpacked** → select the `SafeGuard` folder.
- **Other Chromium browsers (Arc, Ungoogled Chromium, etc.)**: Open `chrome://extensions`, enable **Developer mode**, and click **Load unpacked**.

> [!NOTE]
> **Mozilla Firefox** uses a different extension runtime and is not currently targeted by this Manifest V3 build.

---

## 🧪 Using & Testing SafeGuard

1. **Click the SafeGuard icon** in your browser toolbar to toggle individual shields on or off, or click **Pause on site** to allowlist the current domain.
2. **Enable Clean URLs** in the popup to grant optional site access (`<all_urls>`) for stripping `utm_*`, `fbclid`, and `gclid` parameters across all websites.
3. **Verify SafeSearch**: Search on Google, Bing, or DuckDuckGo and confirm SafeSearch parameters (`safe=active`, `adlt=strict`, `kp=1`) are automatically applied.
4. **Verify Ad & Tracker Blocking**: Open DevTools (`F12`) → **Network** tab and look for blocked ad/tracker requests (`blocked:other`).

---

## 📁 Project Structure

```text
SafeGuard/
├── manifest.json                 # Manifest V3 configuration & ruleset registration
├── background/
│   └── service-worker.js         # Ruleset toggles, storage sync & per-site allowlist
├── blocked/
│   ├── blocked.html              # Safety warning page for intercepted threat domains
│   ├── blocked.css
│   └── blocked.js
├── content/
│   ├── cosmetic.css              # Global ad-slot hiding
│   ├── youtube-ads.css           # YouTube ad container hiding
│   └── youtube-ads.js            # YouTube in-player ad muter & auto-skipper
├── popup/
│   ├── popup.html                # Shield dashboard & per-site pause control
│   ├── popup.css
│   └── popup.js
└── rules/
    ├── ads.json                  # Ad network & YouTube ad endpoint block rules
    ├── trackers.json             # Analytics & tracking pixel block rules
    ├── safesearch.json           # SafeSearch & YouTube Restricted Mode rules
    ├── security.json             # HTTPS upgrade & threat domain redirect rules
    └── clean_urls.json           # Tracking query parameter removal rules
```
