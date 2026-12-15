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
  {
    id: "src-fontesk",
    name: "Fontesk",
    group: "fonts",
    url: "https://fontesk.com/",
    searchUrlTemplate: "https://fontesk.com/?s={q}",
    description:
      "Perpustakaan font kurasi yang rapi (handwritten, komik, kartun, sampai display), lengkap dengan label pribadi/komersial.",
    licenseBadge: "Curated Free",
    formatBadge: "Personal & Comm.",
    tags: ["font", "handwritten", "komik", "kartun", "display"],
  },
  {
    id: "src-fontesk-urban",
    name: "Fontesk – Urban & Graffiti",
    group: "fonts",
    url: "https://fontesk.com/tag/urban/",
    searchUrlTemplate: "https://fontesk.com/?s={q}+urban",
    description:
      "Koleksi khusus font bergaya street, urban, dan graffiti untuk judul thumbnail, poster, & editan hip-hop.",
    licenseBadge: "Urban Curated",
    formatBadge: "Street / Graffiti",
    tags: ["font", "urban", "graffiti", "street", "thumbnail"],
  },
  {
    id: "src-befonts-urban",
    name: "Befonts – Urban Fonts",
    group: "fonts",
    url: "https://befonts.com/tag/urban-fonts",
    searchUrlTemplate: "https://befonts.com/?s={q}",
    description:
      "Gudang font street/urban display unik yang tegas untuk poster, sampul musik, dan thumbnail YouTube.",
    licenseBadge: "Free Display",
    formatBadge: "Urban / Poster",
    tags: ["font", "urban", "poster", "street", "bold"],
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
  {
    id: "src-freesound",
    name: "Freesound",
    group: "sfx",
    url: "https://freesound.org/",
    searchUrlTemplate: "https://freesound.org/search/?q={q}",
    description:
      "Database kolaboratif sound efek berlisensi Creative Commons yang super lengkap untuk hampir semua jenis bunyi.",
    licenseBadge: "CC0 / CC BY",
    formatBadge: "WAV / FLAC / MP3",
    tags: ["sfx", "freesound", "cc0", "foley", "community"],
  },
  {
    id: "src-bbc-sfx",
    name: "BBC Sound Effects Archive",
    group: "sfx",
    url: "https://sound-effects.bbcrewind.co.uk/",
    searchUrlTemplate: "https://sound-effects.bbcrewind.co.uk/search?q={q}",
    description:
      "Lebih dari 30.000 arsip SFX asli BBC (alam, keseharian, mesin, jam, hewan) lengkap dengan Sound Mixer di browser.",
    licenseBadge: "33K+ BBC Archive",
    formatBadge: "WAV + Web Mixer",
    tags: ["sfx", "bbc", "nature", "foley", "mixer", "archive"],
  },
  {
    id: "src-soundjay",
    name: "SoundJay",
    group: "sfx",
    url: "https://www.soundjay.com/",
    searchUrlTemplate: "https://www.google.com/search?q=site:soundjay.com+{q}",
    description:
      "Koleksi SFX berkualitas tinggi (16-bit stereo): klik tombol, ketikan, pintu, hujan, alat rumah tangga, hingga suara manusia.",
    licenseBadge: "Free 16-Bit Stereo",
    formatBadge: "WAV / MP3",
    tags: ["sfx", "click", "door", "rain", "typing", "foley"],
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
  {
    id: "src-ncs",
    name: "NCS (NoCopyrightSounds)",
    group: "meme-audio",
    url: "https://ncs.io/",
    searchUrlTemplate: "https://ncs.io/music-search?q={q}",
    description:
      "Ribuan musik bebas copyright (EDM, gaming, chill, viral hits) untuk YouTube, TikTok, dan streaming—cukup cantumkan kredit.",
    licenseBadge: "Free w/ Credit",
    formatBadge: "EDM / Gaming BGM",
    tags: ["bgm", "ncs", "edm", "gaming", "chill", "youtube"],
  },
  {
    id: "src-bensound",
    name: "Bensound – Free Music for Videos",
    group: "meme-audio",
    url: "https://www.bensound.com/free-music-for-videos",
    searchUrlTemplate: "https://www.bensound.com/royalty-free-music?search={q}",
    description:
      "Musik latar berbagai genre (lofi, akustik, hip-hop, ceria, sinematik) gratis buat YouTube, TikTok, Instagram, & Twitch.",
    licenseBadge: "Free w/ Attribution",
    formatBadge: "Lofi / Cinema BGM",
    tags: ["bgm", "bensound", "lofi", "hiphop", "cinematic", "vlog"],
  },
  {
    id: "src-chosic",
    name: "Chosic – Free Music",
    group: "meme-audio",
    url: "https://www.chosic.com/free-music/all/",
    searchUrlTemplate: "https://www.chosic.com/free-music/all/?keyword={q}",
    description:
      "Katalog BGM MP3 bebas copyright yang gampang dicari berdasarkan mood, tema, dan genre untuk konten kreator.",
    licenseBadge: "Royalty-Free MP3",
    formatBadge: "Mood & Genre",
    tags: ["bgm", "chosic", "mp3", "mood", "youtube", "podcast"],
  },
  {
    id: "src-toolfolio-soundboards",
    name: "Toolfolio – Daftar Soundboard Meme",
    group: "meme-audio",
    url: "https://toolfolio.com/articles/best-myinstants-alternatives-meme-soundboards-movie-quote-clip-search-and-ai-sound-effect-generators",
    description:
      "Panduan menuju situs soundboard raksasa selain Myinstants: Voicy (500K+ meme), 101soundboards (79M+ klip), & Blerp.",
    licenseBadge: "Directory Guide",
    formatBadge: "Soundboards + AI",
    tags: ["soundboard", "voicy", "101soundboards", "blerp", "meme"],
  },
  {
    id: "src-voicy",
    name: "Voicy – 500K+ Meme Soundboard",
    group: "meme-audio",
    url: "https://www.voicy.network/",
    searchUrlTemplate: "https://www.voicy.network/search/{q}-sound-effects",
    description:
      "Lebih dari 500.000 klip suara meme, reaksi, dan kutipan viral yang siap putar & unduh cepat.",
    licenseBadge: "500K+ Clips",
    formatBadge: "Meme Soundboard",
    tags: ["meme", "voicy", "soundboard", "viral", "reaction"],
  },
  {
    id: "src-101soundboards",
    name: "101soundboards (79M+ Clips & TTS)",
    group: "meme-audio",
    url: "https://www.101soundboards.com/",
    searchUrlTemplate: "https://www.101soundboards.com/search/{q}",
    description:
      "79+ juta klip suara film, game, meme, dan TTS karakter legendaris untuk punchline editing.",
    licenseBadge: "79M+ Clips",
    formatBadge: "Quotes & TTS",
    tags: ["soundboard", "movie-quotes", "game-sfx", "tts", "meme"],
  },
  {
    id: "src-blerp",
    name: "Blerp – Streamer Sound Alerts",
    group: "meme-audio",
    url: "https://blerp.com/",
    searchUrlTemplate: "https://blerp.com/sound-discovery?search={q}",
    description:
      "Koleksi sound alert & meme bites khusus streamer Twitch, YouTube Live, dan gaming highlights.",
    licenseBadge: "Streamer Ready",
    formatBadge: "Alerts & Bites",
    tags: ["blerp", "stream", "twitch", "meme", "alerts"],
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
  {
    id: "src-pngegg",
    name: "PNGEgg",
    group: "meme-png",
    url: "https://www.pngegg.com/",
    searchUrlTemplate: "https://www.pngegg.com/en/search?q={q}",
    description:
      "Gudang gambar & stiker PNG berlatar transparan yang tinggal langsung tempel di timeline tanpa masking.",
    licenseBadge: "Free Alpha PNG",
    formatBadge: "High-Res Cutouts",
    tags: ["png", "pngegg", "cutout", "transparent", "thumbnail"],
  },
  {
    id: "src-flaticon-stickers",
    name: "Flaticon – Top Stickers",
    group: "meme-png",
    url: "https://www.flaticon.com/stickers-most-downloaded",
    searchUrlTemplate: "https://www.flaticon.com/search?word={q}&type=sticker",
    description:
      "Ribuan stiker grafis (PNG & SVG) bersih buat pemanis video explainer, vlog, Shorts, atau thumbnail.",
    licenseBadge: "PNG & SVG",
    formatBadge: "Vector Stickers",
    tags: ["stickers", "flaticon", "svg", "explainer", "vlog"],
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
  {
    id: "src-productioncrate-vfx",
    name: "ProductionCrate / FootageCrate VFX",
    group: "green-screen",
    url: "https://www.productioncrate.com/vfx",
    searchUrlTemplate: "https://footagecrate.com/search/#!/{q}",
    description:
      "Lebih dari 10.000 aset VFX pre-keyed alpha hingga 4K: ledakan, api, asap, petir, anime, glitch, & lens flare untuk semua NLE.",
    licenseBadge: "10K+ Pre-Keyed VFX",
    formatBadge: "4K Alpha MOV/PNG",
    tags: ["vfx", "explosion", "fire", "lightning", "anime", "alpha"],
  },
  {
    id: "src-footagecrate-explosions",
    name: "FootageCrate – Explosions at Camera",
    group: "green-screen",
    url: "https://www.productioncrate.com/vfx/visual-graphics/explosions/explosions-at-cam",
    searchUrlTemplate: "https://footagecrate.com/search/#!/explosion+{q}",
    description:
      "Koleksi khusus efek ledakan ke arah kamera yang sering dipakai buat transisi ekstrem atau punchline meme.",
    licenseBadge: "Pre-Keyed Alpha",
    formatBadge: "Camera Explosion",
    tags: ["explosion", "vfx", "transition", "meme", "punchline"],
  },
  {
    id: "src-motionarray-mogrt",
    name: "Motion Array – Motion Graphics",
    group: "green-screen",
    url: "https://motionarray.com/motion-graphics-templates/",
    searchUrlTemplate: "https://motionarray.com/browse/motion-graphics-templates/?q={q}&free=true",
    description:
      "Ribuan template lower thirds, title pack, & elemen green screen — gunakan filter Free Templates untuk unduh gratis.",
    licenseBadge: "Filter Free",
    formatBadge: "MOGRT / PR / AE",
    tags: ["motion-graphics", "lower-third", "titles", "free-templates"],
  },
  {
    id: "src-motionarray-transitions",
    name: "Motion Array – Transitions",
    group: "green-screen",
    url: "https://motionarray.com/motion-graphics-templates/transitions/",
    searchUrlTemplate: "https://motionarray.com/browse/motion-graphics-templates/transitions/?q={q}&free=true",
    description:
      "Template transisi siap pakai: VHS, sobekan kertas (paper rip), glitch, whip pan, & light leaks untuk video modern.",
    licenseBadge: "Filter Free",
    formatBadge: "VHS / Paper / Glitch",
    tags: ["transitions", "vhs", "paper-rip", "glitch", "light-leaks"],
  },
  {
    id: "src-coverr-transitions",
    name: "Coverr – Free Transition Footage",
    group: "green-screen",
    url: "https://coverr.co/stock-video-footage/transition",
    searchUrlTemplate: "https://coverr.co/s?q={q}",
    description:
      "Footage transisi 4K/HD bebas royalti tanpa watermark untuk konten media sosial maupun proyek komersial.",
    licenseBadge: "Free 4K Commercial",
    formatBadge: "4K / HD MP4",
    tags: ["transition", "coverr", "4k", "b-roll", "royalty-free"],
  },
  {
    id: "src-pexels-music-gs",
    name: "Pexels – Green Screen Music Effect",
    group: "green-screen",
    url: "https://www.pexels.com/search/videos/green%20screen%20music%20effect/",
    searchUrlTemplate: "https://www.pexels.com/search/videos/{q}%20music%20green%20screen/",
    description:
      "Stok video green screen bertema efek musik, notasi, & visual beat gratis tanpa watermark.",
    licenseBadge: "No Watermark",
    formatBadge: "Music Green Screen",
    tags: ["green-screen", "music", "visualizer", "pexels", "free"],
  },
  {
    id: "src-videezy-spectrum",
    name: "Videezy – Green Screen Audio Spectrum",
    group: "green-screen",
    url: "https://www.videezy.com/free-video/green-screen-audio-spectrum",
    searchUrlTemplate: "https://www.videezy.com/free-video/{q}-audio-spectrum",
    description:
      "Kumpulan animasi audio visualizer dan equalizer neon berlatar hijau buat video musik, NCS edit, atau podcast.",
    licenseBadge: "Free Equalizer",
    formatBadge: "Audio Spectrum",
    tags: ["audio-spectrum", "equalizer", "visualizer", "neon", "podcast"],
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
  {
    id: "src-velosofy-capcut",
    name: "Velosofy – Free CapCut Intro Templates",
    group: "banners-overlays",
    url: "https://www.velosofy.com/templates/capcut/intro",
    searchUrlTemplate: "https://www.velosofy.com/search?q={q}",
    description:
      "Template intro gratis khusus CapCut (Breaking News Alert, Countdown, Gaming Logo Reveal, dll.) siap pakai.",
    licenseBadge: "Free CapCut",
    formatBadge: "Intro Templates",
    tags: ["capcut", "intro", "velosofy", "countdown", "gaming"],
  },
  {
    id: "src-panzoid",
    name: "Panzoid – 2D/3D Intro & Banner Editor",
    group: "banners-overlays",
    url: "https://panzoid.com/creations/51442",
    searchUrlTemplate: "https://panzoid.com/creations?q={q}",
    description:
      "Tempat cari dan edit langsung template intro 2D/3D serta banner YouTube buatan komunitas langsung di browser.",
    licenseBadge: "Free Browser 3D",
    formatBadge: "2D/3D Intros",
    tags: ["panzoid", "3d-intro", "youtube-banner", "clipmaker", "gaming"],
  },
];

export function buildSourceSearchUrl(source: ResourceSource, query: string): string {
  const clean = query.trim();
  if (!clean || !source.searchUrlTemplate) return source.url;
  return source.searchUrlTemplate.replace("{q}", encodeURIComponent(clean));
}
