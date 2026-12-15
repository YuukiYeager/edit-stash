export interface FontshareItem {
  slug: string;
  family: string;
  style: "Display" | "Sans" | "Serif" | "Slab" | "Script";
  weights: string;
  description: string;
  tags: string[];
  cssUrl: string;
  pageUrl: string;
}

export interface KevinMacleodTrack {
  id: string;
  title: string;
  mood: "Comedy" | "Sneaky" | "Elevator" | "8-Bit" | "Suspense" | "Vlog";
  bpm: number;
  duration: string;
  description: string;
  creditText: string;
  incompetechUrl: string;
  uppbeatUrl: string;
  tags: string[];
}

function makeFontshare(
  slug: string,
  family: string,
  style: FontshareItem["style"],
  weights: string,
  description: string,
  tags: string[]
): FontshareItem {
  return {
    slug,
    family,
    style,
    weights,
    description,
    tags,
    cssUrl: `https://api.fontshare.com/v2/css?f[]=${slug}@${weights}&display=swap`,
    pageUrl: `https://www.fontshare.com/fonts/${slug}`,
  };
}

export const FONTSHARE_CATALOG: FontshareItem[] = [
  makeFontshare("clash-display", "Clash Display", "Display", "500,600,700", "Neo-grotesque display favorit YouTuber tech, motion designer, & thumbnail modern.", ["display", "tech", "thumbnail", "fontshare"]),
  makeFontshare("satoshi", "Satoshi", "Sans", "500,700,900", "Modernist geometric sans super tajam untuk subtitle, UI mockup, & video explainer.", ["sans", "clean", "ui", "subtitle"]),
  makeFontshare("cabinet-grotesk", "Cabinet Grotesk", "Display", "500,700,800", "Display tegas berkarakter editorial untuk judul YouTube & poster dokumenter.", ["editorial", "bold", "headline", "modern"]),
  makeFontshare("general-sans", "General Sans", "Sans", "500,600,700", "Sans-serif rasional super bersih untuk lower-third & teks informasi.", ["clean", "lower-third", "sans", "corporate"]),
  makeFontshare("switzer", "Switzer", "Sans", "500,700,800", "Neo-grotesque ala Swiss typography untuk video essay & branding.", ["swiss", "essay", "minimal", "subtitle"]),
  makeFontshare("chillax", "Chillax", "Display", "500,600,700", "Geometric sans membulat yang santai dan kekinian untuk vlog & lifestyle.", ["vlog", "rounded", "aesthetic", "modern"]),
  makeFontshare("boska", "Boska", "Serif", "500,700,900", "High-contrast serif sinematik mewah untuk film travel & fashion reel.", ["serif", "cinema", "luxury", "film"]),
  makeFontshare("zodiak", "Zodiak", "Serif", "500,700,800", "Editorial display serif klasik bergaya majalah & dokumenter.", ["serif", "documentary", "editorial", "classic"]),
  makeFontshare("array", "Array", "Display", "600,700", "Dot-matrix retro tech font buat efek LED, skor game, & transisi cyber.", ["pixel", "led", "cyber", "hud"]),
  makeFontshare("melodrama", "Melodrama", "Serif", "500,600,700", "Expressive dramatic display serif untuk intro film & title card estetik.", ["dramatic", "cinema", "title", "serif"]),
  makeFontshare("telma", "Telma", "Script", "500,700,900", "Retro groovy brush script untuk judul vlog fun & stiker thumbnail.", ["retro", "script", "fun", "vlog"]),
  makeFontshare("pally", "Pally", "Display", "500,700", "Rounded playful comic display cocok buat meme, shorts, & konten gaming.", ["cartoon", "comic", "meme", "playful"]),
  makeFontshare("khand", "Khand", "Display", "600,700", "Condensed industrial display super rapat buat caption Shorts & poster.", ["condensed", "shorts", "captions", "bold"]),
  makeFontshare("teko", "Teko", "Display", "500,600,700", "Tall condensed display tegas untuk headline thumbnail & sports edit.", ["condensed", "sports", "thumbnail", "tall"]),
  makeFontshare("excon", "Excon", "Display", "500,700,900", "Geometric futuristic sans buat tech review & motion graphics.", ["tech", "futuristic", "geometric", "motion"]),
  makeFontshare("supreme", "Supreme", "Sans", "500,700,800", "Futura-inspired geometric sans yang kuat untuk judul & kinetic text.", ["geometric", "kinetic", "bold", "modern"]),
  makeFontshare("ranade", "Ranade", "Sans", "500,700", "Humanist sans yang hangat dan sangat enak dibaca untuk narasi panjang.", ["humanist", "subtitle", "warm", "clean"]),
  makeFontshare("gambetta", "Gambetta", "Serif", "500,700", "Bookish cinema serif bergaya film indie & storytelling YouTube.", ["indie", "storytelling", "serif", "film"]),
  makeFontshare("bespoke-slab", "Bespoke Slab", "Slab", "500,700,800", "Slab serif kokoh untuk judul western, retro news, & dokumenter.", ["slab", "retro", "news", "bold"]),
  makeFontshare("pilcrow-rounded", "Pilcrow Rounded", "Display", "600,700,900", "Super chunky rounded font untuk pop-up caption & meme reaction.", ["rounded", "chunky", "meme", "shorts"]),
  makeFontshare("technor", "Technor", "Display", "600,700,900", "Wide sci-fi electronic display untuk gaming montage & cyberpunk HUD.", ["scifi", "gaming", "wide", "cyberpunk"]),
  makeFontshare("stardom", "Stardom", "Display", "400", "High-fashion high-contrast display untuk beauty, luxury, & music video.", ["fashion", "music-video", "luxury", "display"]),
  makeFontshare("bonny", "Bonny", "Serif", "500,700", "Condensed vintage serif yang elegan untuk credit roll & intro.", ["vintage", "condensed", "credits", "serif"]),
  makeFontshare("plus-jakarta-sans", "Plus Jakarta Sans", "Sans", "500,700,800", "Modern UI & creator sans-serif super serbaguna untuk segala konten.", ["ui", "modern", "youtube", "clean"]),
];

function makeMacleod(
  id: string,
  title: string,
  mood: KevinMacleodTrack["mood"],
  bpm: number,
  duration: string,
  description: string,
  tags: string[]
): KevinMacleodTrack {
  const encoded = encodeURIComponent(title);
  return {
    id,
    title,
    mood,
    bpm,
    duration,
    description,
    creditText: `"${title}" Kevin MacLeod (incompetech.com)\nLicensed under Creative Commons: By Attribution 4.0 License\nhttp://creativecommons.org/licenses/by/4.0/`,
    incompetechUrl: `https://incompetech.com/music/royalty-free/index.html?isrc=&Search=${encoded}`,
    uppbeatUrl: `https://uppbeat.io/contributors/kevin-macleod`,
    tags,
  };
}

export const KEVIN_MACLEOD_CATALOG: KevinMacleodTrack[] = [
  makeMacleod("km-monkeys", "Monkeys Spinning Monkeys", "Comedy", 132, "2:05", "BGM meme komedi YouTube #1 paling ikonik untuk momen konyol & fail.", ["comedy", "meme", "viral", "funny"]),
  makeMacleod("km-sneaky-snitch", "Sneaky Snitch", "Sneaky", 116, "2:16", "Pizzicato klasik untuk adegan mengendap-endap, prank, & plot lucu.", ["sneaky", "prank", "pizzicato", "meme"]),
  makeMacleod("km-scheming-weasel", "Scheming Weasel (faster version)", "Comedy", 148, "1:29", "Tempo cepat penuh energi untuk montage kekacauan & tutorial kocak.", ["fast", "chaos", "comedy", "montage"]),
  makeMacleod("km-fluffing-duck", "Fluffing a Duck", "Comedy", 124, "1:07", "Musik pendek ceria & konyol yang cocok banget buat transisi Shorts/Reels.", ["short", "comedy", "duck", "reels"]),
  makeMacleod("km-investigations", "Investigations", "Sneaky", 104, "1:36", "Nuansa detektif misterius tapi santai untuk segmen bongkar fakta/teori.", ["detective", "mystery", "theory", "youtube"]),
  makeMacleod("km-local-forecast", "Local Forecast - Elevator", "Elevator", 112, "3:09", "Musik lift (elevator music) klasik untuk jeda awkward silence & loading meme.", ["elevator", "awkward", "waiting", "meme"]),
  makeMacleod("km-carefree", "Carefree", "Vlog", 120, "3:25", "Ukulele & akustik ceria untuk vlog santai, intro unboxing, & DIY.", ["vlog", "ukulele", "happy", "diy"]),
  makeMacleod("km-pixel-peeker", "Pixel Peeker Polka - faster", "8-Bit", 154, "3:22", "Chiptune retro 8-bit super cepat untuk kompilasi gaming & speedrun.", ["8-bit", "gaming", "retro", "speedrun"]),
  makeMacleod("km-run-amok", "Run Amok", "Comedy", 160, "1:47", "Musik kejar-kejaran panik penuh energi untuk momen clutch & fail.", ["chase", "panic", "gaming", "fast"]),
  makeMacleod("km-who-likes", "Who Likes to Party", "Comedy", 128, "4:18", "Beat pesta ceria retro yang sering dipakai buat outro & meme joget.", ["party", "dance", "meme", "outro"]),
  makeMacleod("km-cipher", "Cipher", "Vlog", 120, "3:51", "Electronic tech groove legendaris untuk tutorial software & coding.", ["tech", "tutorial", "electronic", "classic"]),
  makeMacleod("km-volatile", "Volatile Reaction", "Suspense", 136, "2:46", "Orkestra aksi & ketegangan tinggi untuk boss fight atau drama reveal.", ["action", "boss", "suspense", "epic"]),
  makeMacleod("km-hidden-agenda", "Hidden Agenda", "Sneaky", 110, "2:15", "Swing jazz licik buat momen plot twist atau rencana rahasia.", ["jazz", "plot-twist", "sneaky", "drama"]),
  makeMacleod("km-wallpaper", "Wallpaper", "Vlog", 122, "3:39", "Background pop instrumental ringan & bersih untuk voiceover penjelasan.", ["voiceover", "explainer", "clean", "vlog"]),
  makeMacleod("km-meatball", "Meatball Parade", "Comedy", 138, "3:20", "Marching comedy groove lucu untuk kompilasi momen random.", ["comedy", "march", "random", "shorts"]),
  makeMacleod("km-ghost", "Ghost Processional", "Suspense", 84, "3:18", "Atmosfer seram & gelap untuk segmen cerita horor atau teori konspirasi.", ["horror", "creepy", "story", "dark"]),
];
