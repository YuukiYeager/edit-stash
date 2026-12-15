export type ResourceGroupId =
  | "fonts"
  | "sfx"
  | "meme-audio"
  | "meme-png"
  | "green-screen"
  | "banners-overlays";

export interface ResourceSource {
  id: string;
  name: string;
  group: ResourceGroupId;
  url: string;
  searchUrlTemplate?: string; // uses {q} placeholder for live cross-site hunting
  description: string;
  licenseBadge: string;
  formatBadge: string;
  tags: string[];
  linkedAssetId?: string; // optional direct vault preview link (e.g. YouTube compilation)
}

export interface ResourceGroupConfig {
  id: ResourceGroupId;
  label: string;
  shortLabel: string;
  subtitle: string;
  accentHex: string;
  badgeClass: string;
  dotClass: string;
}

export const RESOURCE_GROUPS: ResourceGroupConfig[] = [
  {
    id: "fonts",
    label: "1. Font (Subtitle, Thumbnail & Meme)",
    shortLabel: "Fonts",
    subtitle: "Font komik, retro, modern komersial, & preview teks langsung",
    accentHex: "#38BDF8",
    badgeClass: "bg-sky-500/15 text-sky-300 border-sky-500/30",
    dotClass: "bg-sky-400",
  },
  {
    id: "sfx",
    label: "2. Sound Efek (SFX) Editing",
    shortLabel: "SFX Editing",
    subtitle: "Whoosh, cinematic impact, kartun, klik UI, hingga paket foley MP3/WAV",
    accentHex: "#10B981",
    badgeClass: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    dotClass: "bg-emerald-400",
  },
  {
    id: "meme-audio",
    label: "3. Sound & Musik Meme",
    shortLabel: "Meme Audio",
    subtitle: "Soundboard meme viral harian & BGM klasik Kevin MacLeod",
    accentHex: "#F59E0B",
    badgeClass: "bg-amber-500/15 text-amber-300 border-amber-500/30",
    dotClass: "bg-amber-400",
  },
  {
    id: "meme-png",
    label: "4. Stiker Meme & PNG Transparan",
    shortLabel: "PNG & GIF",
    subtitle: "PNG transparan siap tempel, GIF stiker bergerak, & meme generator",
    accentHex: "#F43F5E",
    badgeClass: "bg-rose-500/15 text-rose-300 border-rose-500/30",
    dotClass: "bg-rose-400",
  },
  {
    id: "green-screen",
    label: "5. Video Green Screen Meme & Template",
    shortLabel: "Green Screen",
    subtitle: "Template meme viral, stok 4K/9:16 tanpa watermark, & kompilasi YouTube",
    accentHex: "#22C55E",
    badgeClass: "bg-green-500/15 text-green-300 border-green-500/30",
    dotClass: "bg-green-400",
  },
  {
    id: "banners-overlays",
    label: "6. Banner, Frame & Overlay Siap Edit",
    shortLabel: "Banners & VFX",
    subtitle: "Banner YouTube, lower thirds, frame facecam, & paket streamer",
    accentHex: "#A855F7",
    badgeClass: "bg-purple-500/15 text-purple-300 border-purple-500/30",
    dotClass: "bg-purple-400",
  },
];

export const CURATED_RESOURCE_SOURCES: ResourceSource[] = [
  // 1. Font (Subtitle, Thumbnail & Meme)
  {
    id: "src-dafont",
    name: "DaFont",
    group: "fonts",
    url: "https://www.dafont.com/",
    searchUrlTemplate: "https://www.dafont.com/search.php?q={q}",
    description:
      "Gudangnya font unik dari gaya kartun, komik, retro, graffiti, sampai horor; pakai filter 100% Free untuk proyek komersial.",
    licenseBadge: "Filter 100% Free",
    formatBadge: "TTF / OTF",
    tags: ["font", "kartun", "komik", "retro", "graffiti", "horor"],
  },
  {
    id: "src-fontshare",
    name: "Fontshare",
    group: "fonts",
    url: "https://www.fontshare.com/",
    searchUrlTemplate: "https://www.fontshare.com/?q={q}",
    description:
      "Koleksi font modern berkualitas tinggi yang gratis untuk keperluan pribadi maupun komersial.",
    licenseBadge: "100% Commercial Free",
    formatBadge: "OTF / WOFF2",
    tags: ["font", "modern", "clean", "thumbnail", "branding"],
  },
  {
    id: "src-fontsquirrel",
    name: "Font Squirrel",
    group: "fonts",
    url: "https://www.fontsquirrel.com/",
    searchUrlTemplate: "https://www.fontsquirrel.com/fonts/list/find_fonts?q%5Bterm%5D={q}",
    description:
      "Semua font diseleksi agar 100% aman buat komersial, plus fitur Font Identifier buat cari nama font dari gambar.",
    licenseBadge: "Commercial Safe",
    formatBadge: "Font Identifier",
    tags: ["font", "commercial", "identifier", "subtitle"],
  },
  {
    id: "src-1001fonts",
    name: "1001 Fonts",
    group: "fonts",
    url: "https://www.1001fonts.com/",
    searchUrlTemplate: "https://www.1001fonts.com/search.html?search={q}",
    description:
      "Lebih dari 60.000 font dengan fitur preview teks langsung supaya kamu bisa tes tampilannya sebelum download.",
    licenseBadge: "60.000+ Fonts",
    formatBadge: "Live Preview",
    tags: ["font", "preview", "display", "meme", "headline"],
  },

  // 2. Sound Efek (SFX) Editing
  {
    id: "src-mixkit-sfx",
    name: "Mixkit Free Sound Effects",
    group: "sfx",
    url: "https://mixkit.co/free-sound-effects/",
    searchUrlTemplate: "https://mixkit.co/free-sound-effects/{q}/",
    description:
      "Gratis tanpa ribet buat cari efek transisi (whoosh, swoosh), cinematic impact, bunyi kartun, sampai efek game retro.",
    licenseBadge: "Free No-Login",
    formatBadge: "WAV / MP3",
    tags: ["sfx", "whoosh", "swoosh", "impact", "kartun", "retro"],
  },
  {
    id: "src-zapsplat",
    name: "Zapsplat",
    group: "sfx",
    url: "https://www.zapsplat.com/",
    searchUrlTemplate: "https://www.zapsplat.com/?s={q}&post_type=music&sound-effect-category-id=",
    description:
      "Lebih dari 160.000 sound efek dan 750+ paket SFX (komedi, kartun, whoosh, klik mouse, hingga efek senjata).",
    licenseBadge: "160K+ SFX",
    formatBadge: "MP3 & WAV",
    tags: ["sfx", "foley", "komedi", "whoosh", "click", "packs"],
  },
  {
    id: "src-freesoundslibrary",
    name: "Free Sounds Library",
    group: "sfx",
    url: "https://www.freesoundslibrary.com/",
    searchUrlTemplate: "https://www.freesoundslibrary.com/?s={q}",
    description:
      "Koleksi SFX MP3 & WAV gratis seperti bonk, drum roll, efek kartun, sampai suara meme (Ultra Instinct, dll.).",
    licenseBadge: "Free MP3/WAV",
    formatBadge: "Meme & Cartoon",
    tags: ["sfx", "bonk", "drum-roll", "ultra-instinct", "meme"],
  },
  {
    id: "src-productioncrate",
    name: "ProductionCrate (SoundsCrate)",
    group: "sfx",
    url: "https://www.productioncrate.com/sfx/sound-effects",
    searchUrlTemplate: "https://sfx.productioncrate.com/search/#!/{q}",
    description:
      "Ribuan SFX dan musik bebas royalti yang kompatibel dengan Premiere Pro, DaVinci Resolve, After Effects, hingga CapCut.",
    licenseBadge: "Royalty-Free",
    formatBadge: "Pro NLE Ready",
    tags: ["sfx", "premiere", "resolve", "capcut", "vfx", "music"],
  },
  {
    id: "src-epidemicsound",
    name: "Epidemic Sound",
    group: "sfx",
    url: "https://www.epidemicsound.com/sound-effects/",
    searchUrlTemplate: "https://www.epidemicsound.com/sound-effects/search/?term={q}",
    description:
      "Opsi berbayar (tersedia free trial) kalau butuh katalog studio super lengkap lebih dari 250.000 SFX & stems.",
    licenseBadge: "Pro / Free Trial",
    formatBadge: "250K+ Studio SFX",
    tags: ["sfx", "studio", "premium", "cinematic", "youtube"],
  },

  // 3. Sound & Musik Meme
  {
    id: "src-voicemod-tuna",
    name: "Voicemod Tuna",
    group: "meme-audio",
    url: "https://tuna.voicemod.net/sounds/",
    searchUrlTemplate: "https://tuna.voicemod.net/search/sounds?search={q}",
    description:
      "Pusat sound meme viral terlengkap (vine boom, metal pipe, bruh, ledakan Roblox, dll.) yang update tiap hari dari komunitas.",
    licenseBadge: "Daily Viral",
    formatBadge: "MP3 Soundboard",
    tags: ["meme", "vine-boom", "metal-pipe", "bruh", "roblox", "viral"],
  },
  {
    id: "src-myinstants",
    name: "Myinstants",
    group: "meme-audio",
    url: "https://www.myinstants.com/en/search/?name=tuna",
    searchUrlTemplate: "https://www.myinstants.com/en/search/?name={q}",
    description:
      "Soundboard meme legendaris dengan tombol instant play dan opsi Download MP3 langsung per suara.",
    licenseBadge: "Instant MP3",
    formatBadge: "Soundboard",
    tags: ["meme", "soundboard", "instant-play", "mp3", "funny"],
  },
  {
    id: "src-incompetech",
    name: "Incompetech (Kevin MacLeod)",
    group: "meme-audio",
    url: "https://incompetech.com/music/royalty-free/music.html",
    searchUrlTemplate: "https://incompetech.com/music/royalty-free/music.html",
    description:
      "Gudang BGM meme dan YouTube klasik (filter berdasarkan genre atau feel), gratis dengan kredit CC Attribution 4.0.",
    licenseBadge: "CC BY 4.0",
    formatBadge: "Classic BGM",
    tags: ["bgm", "kevin-macleod", "youtube", "meme", "comedy"],
  },
  {
    id: "src-uppbeat-macleod",
    name: "Uppbeat – Koleksi Kevin MacLeod",
    group: "meme-audio",
    url: "https://uppbeat.io/contributors/kevin-macleod",
    searchUrlTemplate: "https://uppbeat.io/browse/music?q={q}",
    description:
      "Versi kurasi playlist BGM Kevin MacLeod yang sudah dikelompokkan berdasarkan suasana (komedi, retro 8-bit, misteri, vlog).",
    licenseBadge: "Curated Playlists",
    formatBadge: "Vlog & Comedy",
    tags: ["bgm", "kevin-macleod", "playlist", "8-bit", "vlog", "mystery"],
  },

  // 4. Stiker Meme & PNG Transparan
  {
    id: "src-stickpng",
    name: "StickPNG – Kategori Meme",
    group: "meme-png",
    url: "https://www.stickpng.com/cat/memes?page=1",
    searchUrlTemplate: "https://www.stickpng.com/search?q={q}",
    description:
      "Kumpulan gambar meme PNG transparan siap tempel (Doge, Derp Faces, dll.) dengan kualitas minimal 400×400 px.",
    licenseBadge: "Free PNG",
    formatBadge: "Alpha ≥400px",
    tags: ["png", "meme", "doge", "cutout", "transparent", "sticker"],
  },
  {
    id: "src-cleanpng-sticker",
    name: "CleanPNG – Meme Sticker",
    group: "meme-png",
    url: "https://www.cleanpng.com/free/meme-sticker.html",
    searchUrlTemplate: "https://www.cleanpng.com/free/{q}.html",
    description:
      "Stok ilustrasi stiker meme berlatar belakang transparan yang gratis diunduh tanpa perlu hapus background.",
    licenseBadge: "Free Download",
    formatBadge: "PNG Alpha",
    tags: ["png", "sticker", "meme", "transparent", "thumbnail"],
  },
  {
    id: "src-cleanpng-template",
    name: "CleanPNG – Meme Template",
    group: "meme-png",
    url: "https://www.cleanpng.com/free/meme-template.html",
    searchUrlTemplate: "https://www.cleanpng.com/free/{q}.html",
    description:
      "Koleksi template meme berlatar transparan siap tempel untuk thumbnail, reaction, dan overlay video.",
    licenseBadge: "Free Download",
    formatBadge: "Template PNG",
    tags: ["png", "template", "meme", "cutout", "reaction"],
  },
  {
    id: "src-giphy-stickers",
    name: "GIPHY – Meme PNG Stickers",
    group: "meme-png",
    url: "https://giphy.com/explore/meme-png-stickers",
    searchUrlTemplate: "https://giphy.com/search/{q}-stickers",
    description:
      "Cocok kalau kamu cari stiker meme bergerak (GIF transparan) buat overlay video Reels, TikTok, dan YouTube.",
    licenseBadge: "Animated Alpha",
    formatBadge: "Transparent GIF",
    tags: ["gif", "animated", "sticker", "meme", "overlay", "shorts"],
  },
  {
    id: "src-imgflip",
    name: "Imgflip – Transparent Meme Templates",
    group: "meme-png",
    url: "https://imgflip.com/memesearch?q=transparent",
    searchUrlTemplate: "https://imgflip.com/memesearch?q={q}",
    description:
      "Lebih dari 1 juta template meme unggahan komunitas yang bisa langsung ditambah teks, stiker, atau diedit di browser.",
    licenseBadge: "1M+ Templates",
    formatBadge: "Browser Editor",
    tags: ["meme", "template", "generator", "transparent", "viral"],
  },

  // 5. Video Green Screen Meme & Template Siap Edit
  {
    id: "src-kapwing",
    name: "Kapwing Video Meme Templates",
    group: "green-screen",
    url: "https://www.kapwing.com/templates/memes/video",
    searchUrlTemplate: "https://www.kapwing.com/templates/search?q={q}",
    description:
      "Ribuan template video meme & green screen viral (Happy Cat, GTA Mission Passed, Pedro Pascal, John Cena, dll.).",
    licenseBadge: "Ready Templates",
    formatBadge: "MP4 / Online Edit",
    tags: ["green-screen", "meme", "happy-cat", "gta", "pedro-pascal", "template"],
  },
  {
    id: "src-pexels-greenscreen",
    name: "Pexels – Funny Memes Green Screen",
    group: "green-screen",
    url: "https://www.pexels.com/search/videos/funny%20memes%20green%20screen/",
    searchUrlTemplate: "https://www.pexels.com/search/videos/{q}%20green%20screen/",
    description:
      "Stok video green screen HD/4K gratis tanpa watermark, aman untuk konten YouTube & komersial.",
    licenseBadge: "No Watermark",
    formatBadge: "HD / 4K MP4",
    tags: ["green-screen", "4k", "b-roll", "free", "chroma-key"],
  },
  {
    id: "src-videezy-gs",
    name: "Videezy – Green Screen Footage",
    group: "green-screen",
    url: "https://www.videezy.com/free-video/green-screen",
    searchUrlTemplate: "https://www.videezy.com/free-video/{q}",
    description:
      "Footage green screen gratis seperti tombol Subscribe, panah animasi, hingga breaking news berlatar hijau.",
    licenseBadge: "Free Footage",
    formatBadge: "MOV / MP4",
    tags: ["green-screen", "subscribe", "arrows", "breaking-news"],
  },
  {
    id: "src-videezy-gs-fx",
    name: "Videezy – Green Screen FX",
    group: "green-screen",
    url: "https://www.videezy.com/free-video/green-screen-fx",
    searchUrlTemplate: "https://www.videezy.com/free-video/{q}-green-screen",
    description:
      "Elemen VFX green screen seperti efek VHS, glitch, ledakan, partikel, dan transisi siap chroma key.",
    licenseBadge: "Free VFX",
    formatBadge: "Green Screen FX",
    tags: ["green-screen", "vfx", "vhs", "glitch", "explosion"],
  },
  {
    id: "src-mixkit-vertical",
    name: "Mixkit Free Vertical Videos",
    group: "green-screen",
    url: "https://mixkit.co/free-vertical-videos/",
    searchUrlTemplate: "https://mixkit.co/free-stock-video/{q}/",
    description:
      "Stok video vertikal (9:16) gratis termasuk footage green screen khusus untuk TikTok, Reels, dan YouTube Shorts.",
    licenseBadge: "Free 9:16",
    formatBadge: "Reels & Shorts",
    tags: ["vertical", "9:16", "reels", "tiktok", "shorts", "green-screen"],
  },
  {
    id: "src-yt-100-gs",
    name: "Kompilasi 100 Green Screen Memes (YouTube)",
    group: "green-screen",
    url: "https://www.youtube.com/watch?v=2G--pt5aZ5M",
    description:
      "Video kompilasi 100 green screen meme populer tanpa watermark yang sering dipakai editor — bisa langsung ditonton di Inspector!",
    licenseBadge: "No Watermark",
    formatBadge: "Playable Embed",
    tags: ["youtube", "green-screen", "100-memes", "compilation", "viral"],
    linkedAssetId: "curated-yt-100-greenscreen-memes",
  },

  // 6. Banner, Frame & Overlay Siap Edit
  {
    id: "src-canva-banners",
    name: "Canva Web Banner Templates",
    group: "banners-overlays",
    url: "https://www.canva.com/web-banners/templates/",
    searchUrlTemplate: "https://www.canva.com/templates/?query={q}",
    description:
      "Ribuan template banner (YouTube, sosial media, promo) yang tinggal ganti teks dan gambar langsung di browser.",
    licenseBadge: "Browser Design",
    formatBadge: "Templates",
    tags: ["banner", "youtube", "promo", "canva", "thumbnail"],
  },
  {
    id: "src-pngtree-overlays",
    name: "Pngtree – Banner & Overlay Vector",
    group: "banners-overlays",
    url: "https://pngtree.com/free-png-vectors/banner-overlay-vector",
    searchUrlTemplate: "https://pngtree.com/so/{q}",
    description:
      "Menyediakan lower thirds (pita nama/judul), frame facecam, tekstur grunge, hingga paket overlay streamer.",
    licenseBadge: "PNG / PSD / Vector",
    formatBadge: "Streamer Overlays",
    tags: ["lower-third", "facecam", "grunge", "streamer", "overlay", "psd"],
  },
];

export function buildSourceSearchUrl(source: ResourceSource, query: string): string {
  const clean = query.trim();
  if (!clean || !source.searchUrlTemplate) return source.url;
  return source.searchUrlTemplate.replace("{q}", encodeURIComponent(clean));
}
