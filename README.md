# Edit Stash

Centralized Pro Studio web hub for video & photo editors to collect, preview, grade, audition, and organize creative assets in one place.

## Features

- **Hybrid Local & Cloud-Ready Storage:** Drag & drop files anywhere on screen, press `Ctrl+V` to Paste-to-Stash (clipboard images/files or URLs), or bookmark external links (YouTube, Google Fonts, direct media). Includes **SHA-256 Duplicate Detection**.
- **Raycast-Style Command Palette (`Ctrl+K`):** Instant search across all assets, arrow navigation, `Space` to audition SFX right from the palette, and 1-click Copy/Download.
- **Batch Select & Project Pack Export (`.zip`):** Multi-select assets (`Shift+Click` or Select mode) and export a clean category-organized `.zip` pack with manifest & external links.
- **Pro Live Previews & Inspector Tools:**
  - **B-Roll & Video:** Hover-to-play & scrub, YouTube embed, **Live Chroma Key (Green/Blue Screen)**, and **Safe-Zone Overlays** (TikTok/Reels 9:16, YouTube 16:9, Rule of Thirds).
  - **SFX & Audio:** Web Audio waveform, **In/Out Quick Trim**, **Pitch/Speed Audition (`-12` to `+12` st)**, and browser **Export Cut (`.wav`)**.
  - **3D LUT (`.cube`):** Real-time 3D LUT trilinear interpolation, hover Before/After split wipe, intensity slider, custom photo tester, and **Live Graded Color Palette Extractor**.
  - **Fonts & Type:** Dynamic `FontFace` / Google Fonts loader, global **Live Font Tester Bar**, size, tracking, and outline stroke preview.
  - **Overlays, Textures & Memes:** Checkerboard / Black / Chroma Green / Over-Footage backdrops, live blend modes, **Chroma Key Tester**, **2×2 Tile mode**, **Safe-Zone Guides**, and **Auto Color Palette Extractor (click-to-copy HEX)**.
- **Smart Auto-Tagging & Vault Backup:** 1-click Auto-Tag (supports Gemini API when `GEMINI_API_KEY` is configured + built-in Studio Smart fallback) and JSON Vault Export/Import.

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).
