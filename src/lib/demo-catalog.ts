import type {
  AssetCategory,
  PreviewBlendMode,
  StashAsset,
  StashCollection,
  StashDatabase,
} from "@/types/asset";

export const CURRENT_DB_VERSION = 5;

export function createSeedCatalog(): StashDatabase {
  const now = new Date().toISOString();

  const collections: StashCollection[] = [
    {
      id: "col-youtube-kit",
      name: "YouTube Creator Kit",
      description: "Core transitions, CTAs, lower thirds, and impact hits",
      color: "#E11D48",
      createdAt: now,
    },
    {
      id: "col-sfx-foley",
      name: "SFX & Transitions",
      description: "Whooshes, risers, booms, clicks, glitches, and foley beds",
      color: "#10B981",
      createdAt: now,
    },
    {
      id: "col-cinema-grade",
      name: "Cinema Look & Color",
      description: "3D .cube LUTs, 35mm/16mm grain, and anamorphic optics",
      color: "#F59E0B",
      createdAt: now,
    },
    {
      id: "col-meme-vault",
      name: "Viral Shorts & Memes",
      description: "Reaction sounds, comic stickers, arrows, and parody graphics",
      color: "#A855F7",
      createdAt: now,
    },
    {
      id: "col-vfx-hud",
      name: "VFX, HUD & Motion",
      description: "Camera HUDs, VHS dates, glitch bars, flares, and light leaks",
      color: "#06B6D4",
      createdAt: now,
    },
    {
      id: "col-type-pack",
      name: "Thumbnail & Title Fonts",
      description: "Curated display, captions, serif cinema, and HUD mono fonts",
      color: "#38BDF8",
      createdAt: now,
    },
    {
      id: "col-intro-templates",
      name: "Intros, Spectrum & Transitions",
      description: "Audio visualizers, paper rips, countdowns, and stream facecams",
      color: "#EC4899",
      createdAt: now,
    },
    {
      id: "col-urban-street",
      name: "Urban & Graffiti Pack",
      description: "Street, spray paint, poster, and hip-hop title typography",
      color: "#F97316",
      createdAt: now,
    },
  ];

  const assets: StashAsset[] = [];

  const addSfx = (
    id: string,
    title: string,
    file: string,
    duration: number,
    bytes: number,
    tags: string[],
    collectionId: string,
    description: string,
    notes: string,
    favorite = false,
    rating = 4
  ) => {
    assets.push({
      id,
      title,
      description,
      category: "sfx",
      source: "demo",
      fileName: file,
      mimeType: "audio/wav",
      fileSize: bytes,
      mediaUrl: `/demo-assets/${file}`,
      tags,
      collectionId,
      favorite,
      rating,
      notes,
      meta: {
        duration,
        sampleRate: 24000,
        channels: 1,
        codec: "PCM 16-bit WAV",
      },
      createdAt: now,
      updatedAt: now,
    });
  };

  const addFont = (
    id: string,
    family: string,
    title: string,
    weights: string,
    tags: string[],
    collectionId: string,
    description: string,
    notes: string,
    favorite = false,
    rating = 4
  ) => {
    const encoded = encodeURIComponent(family).replace(/%20/g, "+");
    const cssUrl = weights
      ? `https://fonts.googleapis.com/css2?family=${encoded}:wght@${weights}&display=swap`
      : `https://fonts.googleapis.com/css2?family=${encoded}&display=swap`;
    assets.push({
      id,
      title,
      description,
      category: "font",
      source: "url",
      fileName: `${family} (Google Fonts)`,
      mimeType: "font/woff2",
      mediaUrl: cssUrl,
      externalUrl: `https://fonts.google.com/specimen/${encoded}`,
      tags,
      collectionId,
      favorite,
      rating,
      notes,
      meta: {
        fontFamily: family,
        googleFontUrl: cssUrl,
      },
      createdAt: now,
      updatedAt: now,
    });
  };

  const addLut = (
    id: string,
    title: string,
    file: string,
    tags: string[],
    colors: string[],
    description: string,
    notes: string,
    favorite = false,
    rating = 4
  ) => {
    assets.push({
      id,
      title,
      description,
      category: "lut",
      source: "demo",
      fileName: file,
      mimeType: "text/plain",
      fileSize: 19810,
      mediaUrl: `/demo-assets/${file}`,
      tags,
      collectionId: "col-cinema-grade",
      favorite,
      rating,
      notes,
      meta: {
        lutSize: 9,
        lutTitle: title,
        dominantColors: colors,
      },
      createdAt: now,
      updatedAt: now,
    });
  };

  const addVisual = (
    id: string,
    category: AssetCategory,
    title: string,
    file: string,
    width: number,
    height: number,
    blendMode: PreviewBlendMode,
    tags: string[],
    collectionId: string,
    description: string,
    notes: string,
    favorite = false,
    rating = 4
  ) => {
    assets.push({
      id,
      title,
      description,
      category,
      source: "demo",
      fileName: file,
      mimeType: "image/svg+xml",
      fileSize: 1200,
      mediaUrl: `/demo-assets/${file}`,
      tags,
      collectionId,
      favorite,
      rating,
      notes,
      meta: {
        width,
        height,
        blendMode,
        aspectRatio: width === height ? "1:1" : width > height ? "16:9" : "4:5",
      },
      createdAt: now,
      updatedAt: now,
    });
  };

  const addBroll = (
    id: string,
    title: string,
    url: string,
    fileName: string,
    duration: number,
    tags: string[],
    collectionId: string,
    description: string,
    notes: string,
    favorite = false,
    rating = 4
  ) => {
    assets.push({
      id,
      title,
      description,
      category: "broll",
      source: "url",
      fileName,
      mimeType: "video/mp4",
      mediaUrl: url,
      externalUrl: url,
      tags,
      collectionId,
      favorite,
      rating,
      notes,
      meta: {
        width: 1280,
        height: 720,
        duration,
        fps: 24,
        aspectRatio: "16:9",
        embedProvider: "direct",
      },
      createdAt: now,
      updatedAt: now,
    });
  };

  // ================= 24 SFX & AUDIO =================
  addSfx("demo-sfx-sub-boom", "Cinematic Sub Boom", "cinematic-sub-boom.wav", 2.0, 96044, ["impact", "boom", "trailer", "bass"], "col-sfx-foley", "Deep trailer-style pitch-drop sub impact with dark tail.", "Layer -6dB under title card reveal.", true, 5);
  addSfx("demo-sfx-whoosh", "Air Whoosh Transition", "whoosh-transition.wav", 0.85, 40844, ["whoosh", "transition", "motion", "speed-ramp"], "col-sfx-foley", "Clean swept air whoosh ideal for whip pans & slide-ins.", "Align peak transient exactly on cut frame.", true, 5);
  addSfx("demo-sfx-vine-boom", "Punchy Meme Bass Boom", "meme-vine-boom.wav", 1.25, 60044, ["meme", "boom", "comedy", "shorts"], "col-meme-vault", "Overdriven meme impact hit for deadpan zooms.", "Pair with 120% punch-in zoom.", true, 5);
  addSfx("demo-sfx-riser", "Cinematic Tension Riser", "cinematic-riser-tension.wav", 2.6, 124844, ["riser", "tension", "buildup", "cinema"], "col-sfx-foley", "Escalating synth + filtered air tension swell.", "Cut sharply right before a Sub Boom drop.", true, 5);
  addSfx("demo-sfx-braam", "Epic Cinema Braam Horn", "cinematic-braam-horn.wav", 2.2, 105644, ["braam", "trailer", "epic", "horn"], "col-cinema-grade", "Brassy Inception-style deep trailer chord.", "Use on dramatic establishing drone shots.", false, 5);
  addSfx("demo-sfx-whip", "Fast Whip Pan Swoosh", "fast-whip-swoosh.wav", 0.42, 20204, ["whoosh", "whip", "fast", "reels"], "col-sfx-foley", "Snappy short air swoosh for fast Reels/TikTok cuts.", "Great for quick 6-frame zoom transitions.", false, 5);
  addSfx("demo-sfx-glitch", "Digital Cyber Glitch Burst", "glitch-digital-burst.wav", 0.55, 26444, ["glitch", "cyber", "vfx", "tech"], "col-vfx-hud", "Bit-crushed stuttering digital interference burst.", "Pair with RGB Glitch Bars overlay.", false, 4);
  addSfx("demo-sfx-tape-stop", "Analog Vinyl Tape Stop", "tape-stop-vinyl.wav", 1.1, 52844, ["tape-stop", "vinyl", "comedy", "cut"], "col-meme-vault", "Classic pitch-slowdown record/cassette stop effect.", "Drop right when music cuts to awkward silence.", true, 5);
  addSfx("demo-sfx-click", "UI Crisp Shutter Click", "ui-crisp-click.wav", 0.16, 7724, ["ui", "click", "pop", "micro-sfx"], "col-youtube-kit", "Short tactile mechanical click for UI pop-ups & text.", "Pitch shift +2/-2st for bullet sequences.", false, 4);
  addSfx("demo-sfx-dslr", "DSLR Camera Shutter Snap", "camera-dslr-shutter.wav", 0.28, 13484, ["camera", "shutter", "photo", "freeze-frame"], "col-youtube-kit", "Two-stage realistic mirror shutter click.", "Sync with white 2-frame flash on freeze frame.", false, 5);
  addSfx("demo-sfx-pop", "YouTube Bubble Pop", "pop-bubble-notification.wav", 0.22, 10604, ["pop", "bubble", "caption", "shorts"], "col-youtube-kit", "Clean upward pop bloop for stickers & captions.", "Perfect for popping emojis and callouts on screen.", true, 5);
  addSfx("demo-sfx-bell", "Subscribe Bell Ding", "bell-subscribe-ding.wav", 1.15, 55244, ["bell", "ding", "subscribe", "cta"], "col-youtube-kit", "Bright metallic bell chime for Subscribe CTA animation.", "Pair with Subscribe Bell CTA lower third.", false, 4);
  addSfx("demo-sfx-censor", "Broadcast Censor Bleep 1kHz", "censor-tv-beep.wav", 0.65, 31244, ["beep", "censor", "meme", "tv"], "col-meme-vault", "Classic 1000Hz television bleep tone.", "Pair with Censored Black Bar graphic.", false, 4);
  addSfx("demo-sfx-anime", "Anime Katana Flash Slice", "anime-flash-slice.wav", 0.6, 28844, ["anime", "slice", "metal", "action"], "col-vfx-hud", "High-speed metallic blade flash whoosh.", "Sync with Anime Speed Lines overlay.", false, 5);
  addSfx("demo-sfx-boing", "Cartoon Spring Boing", "cartoon-boing-spring.wav", 0.75, 36044, ["boing", "cartoon", "funny", "meme"], "col-meme-vault", "Playful wobbling spring bounce sound.", "Great for bouncy scale-in meme text.", false, 4);
  addSfx("demo-sfx-scratch", "DJ Record Scratch Rewind", "record-scratch-rewind.wav", 0.5, 24044, ["scratch", "rewind", "meme", "freeze"], "col-meme-vault", "Classic DJ scratch for 'yep, that's me' freeze cuts.", "Pair with VHS Rewind graphic.", false, 5);
  addSfx("demo-sfx-keyboard", "Mechanical Keyboard Burst", "keyboard-mech-type.wav", 0.9, 43244, ["keyboard", "typing", "tech", "hud"], "col-vfx-hud", "Rapid tactile typing clicks for typewriter text reveals.", "Trim in Inspector to match exact word length.", false, 4);
  addSfx("demo-sfx-heartbeat", "Suspense Heartbeat Pulse", "heartbeat-suspense-double.wav", 1.5, 72044, ["heartbeat", "suspense", "horror", "drama"], "col-sfx-foley", "Deep low-end lub-dub heartbeat loop.", "Enable Loop & speed up to 1.3x for rising panic.", false, 4);
  addSfx("demo-sfx-clock", "Countdown Clock Ticks", "clock-tick-countdown.wav", 1.6, 76844, ["clock", "tick", "countdown", "tension"], "col-sfx-foley", "Sharp studio timer tick-tock sequence.", "Works well under challenge timers & intros.", false, 4);
  addSfx("demo-sfx-vinyl", "Lo-Fi Vinyl Crackle Bed", "vinyl-crackle-lofi.wav", 2.4, 115244, ["vinyl", "lofi", "crackle", "ambient"], "col-cinema-grade", "Warm analog record surface dust & crackle loop.", "Mix quietly at -18dB under vlog storytelling.", false, 4);
  addSfx("demo-sfx-rain", "Soft Rain Ambient Texture", "rain-ambient-soft.wav", 2.4, 115244, ["rain", "ambient", "atmosphere", "calm"], "col-sfx-foley", "Smooth calming rain ambience bed for moody B-roll.", "Loop underneath melancholic or night footage.", false, 4);
  addSfx("demo-sfx-dundun", "Dramatic Plot Twist Chord", "dramatic-dun-dun.wav", 1.45, 69644, ["dramatic", "plot-twist", "meme", "chord"], "col-meme-vault", "Classic two-hit suspenseful plot twist sting.", "Pair with Plot Twist Stamp sticker.", false, 5);
  addSfx("demo-sfx-error", "Comedic Error Buzzer", "error-windows-buzz.wav", 0.5, 24044, ["error", "buzz", "fail", "meme"], "col-meme-vault", "Blunt wrong-answer fail buzzer for comedy edits.", "Great for fail compilations and red-X callouts.", false, 4);
  addSfx("demo-sfx-levelup", "Achievement Sparkle Chime", "level-up-sparkle.wav", 0.85, 40844, ["chime", "level-up", "gaming", "success"], "col-youtube-kit", "Bright uplifting arpeggio reward chime.", "Use on Mission Passed or milestone counters.", false, 4);
  addSfx("demo-sfx-metalpipe", "Metal Pipe Falling Clang", "metal-pipe-clang.wav", 1.85, 88844, ["metal-pipe", "meme", "viral", "comedy"], "col-meme-vault", "Iconic viral hollow metallic pipe clang for chaotic meme cuts.", "Drop unexpectedly on sudden clumsy moments.", true, 5);
  addSfx("demo-sfx-bonk", "Cartoon Bonk Head Hit", "bonk-cartoon-hit.wav", 0.48, 23084, ["bonk", "cartoon", "meme", "hit"], "col-meme-vault", "Hollow wooden cartoon bonk hit for comedy reactions.", "Pair with slight camera shake keyframes.", true, 5);
  addSfx("demo-sfx-drumroll", "Suspense Drum Roll + Crash", "drum-roll-snare.wav", 1.9, 91244, ["drum-roll", "snare", "reveal", "comedy"], "col-youtube-kit", "Escalating snare drum roll building into a sharp reveal crash.", "Cut reveal graphic right at 1.55s crash transient.", false, 5);
  addSfx("demo-sfx-airhorn", "MLG Hype Airhorn Blast", "airhorn-mlg-blast.wav", 1.15, 55244, ["airhorn", "hype", "meme", "gaming"], "col-meme-vault", "Classic energetic multi-tone hype airhorn blast.", "Trim quick 0.25s bursts in SFX Inspector for rapid-fire triple hits.", false, 4);
  addSfx("demo-sfx-bruh", "Deep Bruh Bass Drop", "bruh-deep-drop.wav", 0.75, 36044, ["bruh", "meme", "deadpan", "shorts"], "col-meme-vault", "Low-end comedic downward formant drop for deadpan stares.", "Pair with monochrome Noir flash cut.", false, 4);
  addSfx("demo-sfx-oof", "Retro Oof Impact Hit", "oof-retro-hit.wav", 0.38, 18284, ["oof", "retro", "gaming", "fail"], "col-meme-vault", "Snappy retro game fail impact hit for funny mistakes.", "Works great on fails and awkward moments.", false, 4);
  addSfx("demo-sfx-explosion", "Explosion At Camera Blast", "explosion-at-camera.wav", 2.3, 110444, ["explosion", "vfx", "impact", "action"], "col-sfx-foley", "Massive fiery close-camera explosion boom with debris crackle.", "Sync with Explosion Flash Burst overlay.", true, 5);
  addSfx("demo-sfx-thunder", "Lightning Crack & Rolling Thunder", "thunder-crack-storm.wav", 2.5, 120044, ["thunder", "storm", "lightning", "bbc-style"], "col-sfx-foley", "Sharp close lightning snap decaying into deep rolling thunder.", "Pair with Electric Lightning Bolt VFX.", false, 5);
  addSfx("demo-sfx-glass", "Glass Shatter Break Cascade", "glass-shatter-break.wav", 1.1, 52844, ["glass", "shatter", "break", "foley"], "col-sfx-foley", "Crisp high-frequency breaking glass cascade for dramatic cuts.", "Drop right on sudden awkward silence or plot break.", false, 5);
  addSfx("demo-sfx-doorslam", "Heavy Wooden Door Slam", "door-slam-heavy.wav", 0.55, 26444, ["door", "slam", "foley", "soundjay"], "col-sfx-foley", "Punchy realistic wooden door slam with metal latch click.", "Great punctuation for hard black-screen cuts.", false, 4);
  addSfx("demo-sfx-laser", "Sci-Fi Laser Zap Pulse", "laser-scifi-zap.wav", 0.45, 21644, ["laser", "scifi", "zap", "gaming"], "col-vfx-hud", "Retro-modern sci-fi energy blaster zap sweep.", "Pitch shift +5st for quick rapid-fire bursts.", false, 4);
  addSfx("demo-sfx-siren", "Emergency Police Alert Siren", "siren-police-alert.wav", 1.8, 86444, ["siren", "alert", "emergency", "meme"], "col-meme-vault", "Classic rising & falling red-alert emergency siren.", "Pair with red screen flash & Breaking News lower third.", false, 4);
  addSfx("demo-sfx-applause", "Warm Crowd Applause Cheer", "applause-crowd-cheer.wav", 2.2, 105644, ["applause", "crowd", "clap", "comedy"], "col-youtube-kit", "Layered studio audience applause for wins & sarcastic jokes.", "Trim to 0.8s in SFX Inspector for sarcastic slow-clap.", false, 4);
  addSfx("demo-sfx-kaching", "Cash Register Ka-Ching Bell", "cash-register-kaching.wav", 1.05, 50444, ["cash", "money", "kaching", "youtube"], "col-youtube-kit", "Metallic cash drawer slide + bright money bell ring.", "Essential for finance, pricing, and revenue pop-ups.", true, 5);
  addSfx("demo-sfx-vibrate", "Smartphone Double Vibrate Buzz", "phone-vibrate-buzz.wav", 1.15, 55244, ["phone", "vibrate", "notification", "foley"], "col-youtube-kit", "Realistic double smartphone vibration buzz on desk.", "Pair with text message pop-up overlay.", false, 4);
  addSfx("demo-sfx-paperrip", "Tactile Paper Rip Transition", "paper-rip-tear.wav", 0.62, 29804, ["paper-rip", "transition", "collage", "foley"], "col-intro-templates", "Organic tearing paper foley synced for collage transitions.", "Pair with Torn Paper Rip Transition Edge overlay.", true, 5);
  addSfx("demo-sfx-revcymbal", "Reverse Cymbal Transition Swell", "reverse-cymbal-swell.wav", 1.85, 88844, ["reverse", "cymbal", "riser", "transition"], "col-intro-templates", "Classic shimmering reverse cymbal build leading cleanly into cuts.", "Align final cutoff exactly on beat 1 of next scene.", true, 5);
  addSfx("demo-sfx-ncsbass", "NCS EDM Club Sub Bass Drop", "bass-drop-ncs-sub.wav", 1.75, 84044, ["ncs", "edm", "bass-drop", "music"], "col-intro-templates", "Punchy EDM kick into sustained club sub bass drop.", "Pair with Circular Audio Spectrum Visualizer.", false, 5);
  addSfx("demo-sfx-sword", "Steel Sword Unsheathe Ring", "sword-unsheathe-ring.wav", 0.95, 45644, ["sword", "metal", "anime", "ring"], "col-vfx-hud", "Sharp ringing steel blade draw for anime & action reveals.", "Great for metallic logo reveals.", false, 5);
  addSfx("demo-sfx-magic", "Magic Wand Sparkle Chime", "magic-sparkle-wand.wav", 1.15, 55244, ["magic", "sparkle", "chime", "transition"], "col-youtube-kit", "Shimmering upward glockenspiel sparkle cascade.", "Use for before/after glow-up reveals.", false, 4);
  addSfx("demo-sfx-footsteps", "Concrete Walking Footsteps", "footsteps-concrete-walk.wav", 1.55, 74444, ["footsteps", "foley", "walk", "story"], "col-sfx-foley", "Four rhythmic footsteps on concrete for foley layering.", "Adjust speed slider to match actor walking cadence.", false, 4);
  addSfx("demo-sfx-radio", "Analog Radio Static Tuning", "radio-static-tuning.wav", 0.85, 40844, ["radio", "static", "tv", "glitch"], "col-vfx-hud", "AM/FM radio frequency sweep & static burst for channel-flip cuts.", "Pair with CRT Scanlines & RGB Glitch Bars.", false, 4);

  // ================= 22 CURATED GOOGLE FONTS =================
  addFont("demo-font-syne", "Syne", "Syne ExtraBold Display", "600;700;800", ["display", "headline", "thumbnail", "modern"], "col-type-pack", "Wide avant-garde geometric display font for bold intros.", "Tight tracking (-0.03em) looks killer on full-bleed titles.", true, 5);
  addFont("demo-font-bebas", "Bebas Neue", "Bebas Neue Condensed", "", ["condensed", "shorts", "captions", "poster"], "col-type-pack", "Tall all-caps impact font for Reels, TikTok & posters.", "Pair with 4px black stroke + shadow for mobile readability.", true, 5);
  addFont("demo-font-anton", "Anton", "Anton Heavy Thumbnail", "", ["thumbnail", "youtube", "impact", "bold"], "col-type-pack", "Ultra-dense viral YouTube thumbnail headline typeface.", "High contrast yellow/white fill pops immediately on dark B-roll.", true, 5);
  addFont("demo-font-bangers", "Bangers", "Bangers Comic Meme", "", ["comic", "meme", "funny", "gaming"], "col-meme-vault", "Energetic comic-book shout font for memes & gaming edits.", "Tilt -4° with thick black outline for comedic callouts.", false, 5);
  addFont("demo-font-montserrat", "Montserrat", "Montserrat Black Captions", "600;700;800;900", ["captions", "shorts", "hormozi", "clean"], "col-type-pack", "Industry-standard bold geometric sans for viral Shorts captions.", "Use 900 Black uppercase with green/yellow active word highlight.", true, 5);
  addFont("demo-font-oswald", "Oswald", "Oswald Editorial Title", "500;600;700", ["editorial", "documentary", "condensed", "youtube"], "col-type-pack", "Crisp tall neo-grotesque for documentaries & video essays.", "Add +0.06em tracking for clean chapter dividers.", false, 4);
  addFont("demo-font-archivo", "Archivo Black", "Archivo Black Punch", "", ["heavy", "sports", "thumbnail", "headline"], "col-type-pack", "Chunky ultra-heavy display face for sports & hype edits.", "Works great with kinetic scale-in bounce keyframes.", false, 5);
  addFont("demo-font-poppins", "Poppins", "Poppins Clean UI & Subtitles", "500;600;700;800", ["subtitles", "modern", "ui", "vlog"], "col-type-pack", "Friendly rounded geometric sans for explainer & SaaS videos.", "Clean legibility at small subtitle sizes.", false, 4);
  addFont("demo-font-orbitron", "Orbitron", "Orbitron Sci-Fi HUD", "600;700;800;900", ["scifi", "hud", "cyberpunk", "tech"], "col-vfx-hud", "Futuristic geometric tech font for cyberpunk & HUD graphics.", "Pair with Cyan Anamorphic Flare and Tactical HUD.", false, 5);
  addFont("demo-font-jetbrains", "JetBrains Mono", "JetBrains Mono Timecode", "500;600;700", ["mono", "code", "hud", "timecode"], "col-vfx-hud", "Razor-sharp monospace font for terminal overlays & specs.", "Ideal for camera metadata & coding tutorial callouts.", false, 5);
  addFont("demo-font-spacemono", "Space Mono", "Space Mono Retro Tech", "400;700", ["mono", "retro", "editorial", "vhs"], "col-vfx-hud", "Quirky retro-futuristic monospace for indie documentaries.", "Great for date stamps and location lower thirds.", false, 4);
  addFont("demo-font-playfair", "Playfair Display", "Playfair Display Cinema Serif", "600;700;800", ["serif", "cinema", "luxury", "vlog"], "col-cinema-grade", "High-contrast editorial serif for aesthetic travel & fashion films.", "Use italic weight over 35mm film grain.", true, 5);
  addFont("demo-font-cinzel", "Cinzel", "Cinzel Epic Trailer Serif", "600;700;800", ["trailer", "epic", "movie", "serif"], "col-cinema-grade", "Roman-inspired cinematic title font for movie trailers.", "Wide letter-spacing (+12px) with slow opacity fade-in.", false, 5);
  addFont("demo-font-dmserif", "DM Serif Display", "DM Serif Editorial", "", ["serif", "essay", "magazine", "aesthetic"], "col-cinema-grade", "Bold modern serif for Vox-style video essays and quotes.", "High impact on paper grunge texture backgrounds.", false, 4);
  addFont("demo-font-russo", "Russo One", "Russo One Gaming & Sports", "", ["gaming", "esports", "bold", "stream"], "col-type-pack", "Aggressive wide blocky display font for gaming montages.", "Works great with gradient metallic fill.", false, 4);
  addFont("demo-font-bungee", "Bungee", "Bungee Urban Street", "", ["street", "poster", "urban", "shorts"], "col-type-pack", "Bold urban signage font that demands instant attention.", "Awesome for high-energy music video lyrics.", false, 4);
  addFont("demo-font-rubikmono", "Rubik Mono One", "Rubik Mono One Block", "", ["block", "meme", "kinetic", "bold"], "col-meme-vault", "Ultra-wide chunky monospaced display letters.", "Fill entire frame width for kinetic beat-sync cuts.", false, 4);
  addFont("demo-font-pressstart", "Press Start 2P", "Press Start 2P 8-Bit Pixel", "", ["pixel", "retro", "8bit", "gaming"], "col-meme-vault", "Authentic arcade 8-bit bitmap style font for gaming memes.", "Pair with Level Up Sparkle SFX and CRT Scanlines.", false, 5);
  addFont("demo-font-marker", "Permanent Marker", "Permanent Marker Vlog", "", ["handwritten", "vlog", "brush", "thumbnail"], "col-youtube-kit", "Expressive felt-tip marker handwriting for vlogs & annotations.", "Great for pointing arrows and casual notes.", false, 4);
  addFont("demo-font-caveat", "Caveat", "Caveat Aesthetic Script", "600;700", ["handwritten", "aesthetic", "polaroid", "vlog"], "col-cinema-grade", "Natural brush handwriting for Polaroid captions & journals.", "Pair with Polaroid Frame Matte overlay.", false, 4);
  addFont("demo-font-righteous", "Righteous", "Righteous Retro Pop", "", ["retro", "70s", "music", "podcast"], "col-type-pack", "Smooth retro-modern display face for podcasts & music edits.", "Pairs well with Warm Amber Light Leak.", false, 4);
  addFont("demo-font-unbounded", "Unbounded", "Unbounded Next-Gen Wide", "600;700;800", ["wide", "modern", "tech", "motion"], "col-type-pack", "Ultra-modern wide variable display font for motion design.", "Killer for title cards over Motion Blueprint Grid.", false, 5);
  addFont("demo-font-luckiest", "Luckiest Guy", "Luckiest Guy Cartoon Meme", "", ["cartoon", "meme", "thumbnail", "fun"], "col-meme-vault", "Chunky playful cartoon display font for viral comedy thumbnails.", "Pair with bright yellow fill & thick black drop shadow.", true, 5);
  addFont("demo-font-titan", "Titan One", "Titan One Bubble Pop", "", ["cartoon", "bubble", "shorts", "bold"], "col-type-pack", "Rounded ultra-bold fun font for Reels/TikTok captions & gaming.", "Looks super friendly with bouncy pop-in animation.", false, 5);
  addFont("demo-font-creepster", "Creepster", "Creepster Horror Thriller", "", ["horror", "spooky", "halloween", "meme"], "col-meme-vault", "Dripping retro horror movie title font for creepy stories & parodies.", "Tint crimson red with slight vignette glow.", false, 4);
  addFont("demo-font-blackops", "Black Ops One", "Black Ops One Tactical Stencil", "", ["military", "stencil", "gaming", "action"], "col-vfx-hud", "Heavy military stencil display typeface for action & FPS montages.", "Pair with Tactical Target HUD overlay.", false, 5);
  addFont("demo-font-rubikglitch", "Rubik Glitch", "Rubik Glitch Cyber Distortion", "", ["glitch", "cyber", "horror", "vfx"], "col-vfx-hud", "Pre-glitched distorted display font for sudden plot twists.", "Flash over RGB Glitch Bars & Digital Glitch Burst SFX.", false, 5);
  addFont("demo-font-silkscreen", "Silkscreen", "Silkscreen Crisp Pixel UI", "400;700", ["pixel", "retro", "8bit", "ui"], "col-meme-vault", "Ultra-legible retro pixel font for tiny HUD subtitles & game edits.", "Sharp even at small 14–18px caption sizes.", false, 4);

  // Top 10 Commercial-Free Fontshare Pro Fonts directly in Vault
  const addFontshareVault = (
    slug: string,
    family: string,
    weights: string,
    tags: string[],
    desc: string,
    notes: string,
    fav = false
  ) => {
    const cssUrl = `https://api.fontshare.com/v2/css?f[]=${slug}@${weights}&display=swap`;
    assets.push({
      id: `demo-fontshare-${slug}`,
      title: `${family} (Fontshare Free)`,
      description: desc,
      category: "font",
      source: "url",
      fileName: `${family} (Fontshare)`,
      mimeType: "font/woff2",
      mediaUrl: cssUrl,
      externalUrl: `https://www.fontshare.com/fonts/${slug}`,
      tags: [...tags, "fontshare", "commercial-free"],
      collectionId: "col-type-pack",
      favorite: fav,
      rating: 5,
      notes,
      meta: {
        fontFamily: family,
        googleFontUrl: cssUrl,
      },
      createdAt: now,
      updatedAt: now,
    });
  };

  addFontshareVault("clash-display", "Clash Display", "500,600,700", ["display", "tech", "thumbnail"], "Modern neo-grotesque display favorite for tech thumbnails & kinetic intros.", "100% free for commercial use via Fontshare.", true);
  addFontshareVault("satoshi", "Satoshi", "500,700,900", ["sans", "clean", "subtitle"], "Ultra-sharp geometric sans for crisp captions, UI overlays & explainers.", "100% commercial-free via Fontshare.", true);
  addFontshareVault("cabinet-grotesk", "Cabinet Grotesk", "500,700,800", ["editorial", "headline", "bold"], "Bold editorial display face for video essays & poster titles.", "100% commercial-free via Fontshare.", false);
  addFontshareVault("general-sans", "General Sans", "500,600,700", ["clean", "lower-third", "sans"], "Rational clean sans-serif ideal for lower thirds & broadcast text.", "100% commercial-free via Fontshare.", false);
  addFontshareVault("switzer", "Switzer", "500,700,800", ["swiss", "minimal", "essay"], "Swiss neo-grotesque for minimalist documentary & branding edits.", "100% commercial-free via Fontshare.", false);
  addFontshareVault("chillax", "Chillax", "500,600,700", ["vlog", "rounded", "aesthetic"], "Relaxed rounded geometric display for lifestyle & travel vlogs.", "100% commercial-free via Fontshare.", false);
  addFontshareVault("boska", "Boska", "500,700,900", ["serif", "cinema", "luxury"], "High-contrast cinematic serif for fashion & luxury travel reels.", "100% commercial-free via Fontshare.", false);
  addFontshareVault("array", "Array", "600,700", ["pixel", "led", "cyber", "hud"], "Dot-matrix LED retro display font for cyber HUDs & scoreboards.", "100% commercial-free via Fontshare.", false);
  addFontshareVault("pally", "Pally", "500,700", ["cartoon", "comic", "meme"], "Chunky playful rounded display for comedy memes & Shorts captions.", "100% commercial-free via Fontshare.", false);
  addFontshareVault("technor", "Technor", "600,700,900", ["scifi", "gaming", "wide"], "Wide electronic sci-fi display for esports & futuristic intros.", "100% commercial-free via Fontshare.", false);
  // Remaining 14 Fontshare Pro Commercial-Free Fonts (All 24 Fontshare Pro built-in!)
  addFontshareVault("zodiak", "Zodiak", "500,700,800", ["serif", "editorial", "documentary"], "Classic magazine display serif for storytelling & video essays.", "100% commercial-free via Fontshare.", false);
  addFontshareVault("melodrama", "Melodrama", "500,600,700", ["dramatic", "cinema", "title"], "Expressive dramatic display serif for film intros & aesthetic reels.", "100% commercial-free via Fontshare.", false);
  addFontshareVault("telma", "Telma", "500,700,900", ["retro", "script", "vlog"], "Groovy retro brush script for energetic vlog titles & stickers.", "100% commercial-free via Fontshare.", false);
  addFontshareVault("khand", "Khand", "600,700", ["condensed", "shorts", "captions"], "Industrial tight condensed display ideal for Shorts captions.", "100% commercial-free via Fontshare.", false);
  addFontshareVault("teko", "Teko", "500,600,700", ["condensed", "sports", "thumbnail"], "Tall condensed headline display for sports & YouTube thumbnails.", "100% commercial-free via Fontshare.", false);
  addFontshareVault("excon", "Excon", "500,700,900", ["tech", "futuristic", "motion"], "Geometric futuristic sans for tech reviews & motion UI.", "100% commercial-free via Fontshare.", false);
  addFontshareVault("supreme", "Supreme", "500,700,800", ["geometric", "kinetic", "bold"], "Futura-inspired strong geometric sans for kinetic text edits.", "100% commercial-free via Fontshare.", false);
  addFontshareVault("ranade", "Ranade", "500,700", ["humanist", "subtitle", "clean"], "Warm humanist sans-serif super legible for long subtitles.", "100% commercial-free via Fontshare.", false);
  addFontshareVault("gambetta", "Gambetta", "500,700", ["indie", "storytelling", "serif"], "Bookish indie film serif for documentary quotes & essays.", "100% commercial-free via Fontshare.", false);
  addFontshareVault("bespoke-slab", "Bespoke Slab", "500,700,800", ["slab", "retro", "news"], "Sturdy slab serif for retro news graphics & title cards.", "100% commercial-free via Fontshare.", false);
  addFontshareVault("pilcrow-rounded", "Pilcrow Rounded", "600,700,900", ["rounded", "chunky", "meme"], "Chunky rounded display font for playful meme & Shorts text.", "100% commercial-free via Fontshare.", false);
  addFontshareVault("stardom", "Stardom", "400", ["fashion", "music-video", "luxury"], "High-fashion high-contrast display for music videos & reels.", "100% commercial-free via Fontshare.", false);
  addFontshareVault("bonny", "Bonny", "500,700", ["vintage", "condensed", "credits"], "Condensed vintage serif ideal for movie credit rolls.", "100% commercial-free via Fontshare.", false);
  addFontshareVault("plus-jakarta-sans", "Plus Jakarta Sans", "500,700,800", ["ui", "modern", "youtube"], "All-rounder modern creator sans for UI overlays & captions.", "100% commercial-free via Fontshare.", false);

  // 8 Urban, Graffiti, Street & Poster Display Fonts (Fontesk / Befonts Urban vibe)
  addFont("demo-font-spray", "Rubik Spray Paint", "Rubik Spray Paint Graffiti", "", ["urban", "graffiti", "street", "thumbnail"], "col-urban-street", "Authentic aerosol spray-paint graffiti display font for street & hip-hop edits.", "Pop bright neon yellow/cyan over dark concrete footage.", true, 5);
  addFont("demo-font-sedgwick", "Sedgwick Ave Display", "Sedgwick Ave Street Tag", "", ["urban", "graffiti", "brush", "hiphop"], "col-urban-street", "Hand-tagged street marker graffiti display for music videos & skate reels.", "Tilt -5° with heavy black drop shadow.", true, 5);
  addFont("demo-font-rocksalt", "Rock Salt", "Rock Salt Raw Brush", "", ["urban", "handwritten", "grunge", "vlog"], "col-urban-street", "Gritty felt-marker hand lettering for raw documentary & skate edits.", "Great over vintage paper grunge texture.", false, 4);
  addFont("demo-font-bungeeshade", "Bungee Shade", "Bungee Shade 3D Extrude", "", ["urban", "3d", "poster", "retro"], "col-urban-street", "Built-in 3D extruded poster font for instant pop-out thumbnails.", "No extra 3D shadow needed — reads sharply at giant sizes.", false, 5);
  addFont("demo-font-chakrapetch", "Chakra Petch", "Chakra Petch Cyber Street", "600;700", ["urban", "cyber", "esports", "hud"], "col-urban-street", "Angular mecha-street display font for gaming, drift cars & cyberpunk.", "Pair with Tokyo Night Drift LUT.", false, 5);
  addFont("demo-font-staatliches", "Staatliches", "Staatliches Bold Poster", "", ["poster", "condensed", "urban", "headline"], "col-urban-street", "Clean geometric all-caps poster typeface for punchy chapter titles.", "Works amazingly inside 2.35:1 cinema frames.", false, 5);
  addFont("demo-font-changaone", "Changa One", "Changa One Heavy Comic", "", ["cartoon", "comic", "thumbnail", "heavy"], "col-type-pack", "Thick expressive cartoon headline font for comedy YouTube thumbnails.", "Pair with bright gradient fill & thick black outline.", false, 4);
  addFont("demo-font-nosifer", "Nosifer", "Nosifer Dripping Horror", "", ["horror", "creepy", "meme", "title"], "col-meme-vault", "Extreme dripping slime/horror display font for scary stories & prank edits.", "Use crimson red + heavy vignette.", false, 4);

  // ================= 12 3D LUTs (.cube) =================
  addLut("demo-lut-teal-orange", "Teal & Orange Cinema", "teal-orange-cinema.cube", ["cinema", "blockbuster", "teal-orange", "rec709"], ["#0D9488", "#F59E0B", "#0F172A"], "Classic blockbuster grade pushing shadows teal & skin warm amber.", "Best at 65-80% intensity on Rec.709 footage.", true, 5);
  addLut("demo-lut-fuji", "Fuji Nostalgia 35mm", "fuji-nostalgia-35mm.cube", ["film", "fuji", "vintage", "35mm"], ["#15803D", "#D97706", "#1E293B"], "Soft lifted shadows, lush emerald greens, warm vintage skin.", "Great for travel vlogs and daylight portraits.", true, 5);
  addLut("demo-lut-kodak", "Kodak Portra 400 Warm", "kodak-portra-warm.cube", ["kodak", "portra", "portrait", "warm"], ["#D97706", "#FDE68A", "#78350F"], "Creamy warm analog skin tones with soft rolled highlights.", "Ideal for talking-head YouTube & lifestyle shoots.", true, 5);
  addLut("demo-lut-cyberpunk", "Cyberpunk Neon Night", "cyberpunk-neon-night.cube", ["cyberpunk", "neon", "night", "scifi"], ["#06B6D4", "#D946EF", "#0F172A"], "Electric cyan shadows with punchy magenta/violet highlights.", "Use on night city B-roll & tech desk setups.", false, 5);
  addLut("demo-lut-emerald", "Moody Emerald Forest", "moody-emerald-forest.cube", ["moody", "forest", "dark", "nature"], ["#065F46", "#334155", "#92400E"], "Deep desaturated pine greens with cinematic dark contrast.", "Awesome for outdoor B-roll & documentary storytelling.", false, 4);
  addLut("demo-lut-golden", "Golden Hour Sunset", "golden-hour-sunset.cube", ["sunset", "golden", "warm", "travel"], ["#F59E0B", "#EA580C", "#FEF08A"], "Rich golden-hour warmth & glowing sunlit midtones.", "Adds instant magic-hour feel to flat afternoon clips.", false, 5);
  addLut("demo-lut-arctic", "Arctic Cold Thriller", "arctic-cold-thriller.cube", ["cold", "blue", "thriller", "suspense"], ["#0284C7", "#38BDF8", "#0F172A"], "Crisp steel-blue shadows for crime, tech & mystery edits.", "Pair with Suspense Heartbeat SFX.", false, 4);
  addLut("demo-lut-vhs", "VHS Retro 1995 Fade", "vhs-retro-1995.cube", ["vhs", "retro", "90s", "faded"], ["#C084FC", "#FDBA74", "#3F3F46"], "Lifted analog matte blacks with nostalgic 90s color cast.", "Stack with VHS 1998 Date Stamp & CRT Scanlines.", false, 4);
  addLut("demo-lut-noir", "Noir High Contrast B&W", "noir-high-contrast.cube", ["bw", "noir", "monochrome", "documentary"], ["#E2E8F0", "#64748B", "#0F172A"], "Dramatic monochrome silver-gelatin contrast with cool depth.", "Strong contrast for dramatic flashback cuts.", false, 4);
  addLut("demo-lut-matrix", "Matrix Phosphor Green", "matrix-green-noir.cube", ["matrix", "green", "hacker", "scifi"], ["#10B981", "#064E3B", "#020617"], "Iconic sci-fi phosphor green tint with crushed shadows.", "Great for coding/hacking parody scenes.", false, 4);
  addLut("demo-lut-pastel", "Pastel Dream Vlog", "pastel-dream-vlog.cube", ["pastel", "airy", "soft", "aesthetic"], ["#F9A8D4", "#BAE6FD", "#FEF3C7"], "Soft airy lifted exposure for aesthetic cafe & lifestyle vlogs.", "Keep intensity around 50-75%.", false, 4);
  addLut("demo-lut-bleach", "Bleach Bypass Action", "bleach-bypass-action.cube", ["bleach-bypass", "action", "gritty", "cinema"], ["#94A3B8", "#475569", "#09090B"], "Gritty silver-retained desaturated high-contrast action look.", "Use on sports, cars, and intense action montages.", false, 5);
  addLut("demo-lut-ncs", "NCS Neon EDM Festival", "ncs-neon-edm.cube", ["ncs", "edm", "neon", "music"], ["#06B6D4", "#A855F7", "#F43F5E"], "Punchy festival cyan & magenta neon contrast for music & gaming edits.", "Pairs with Circular Audio Spectrum & NCS Bass Drop.", false, 5);
  addLut("demo-lut-tokyo", "Tokyo Night Drift", "tokyo-night-drift.cube", ["tokyo", "night", "drift", "cyberpunk"], ["#1E1B4B", "#06B6D4", "#E11D48"], "Deep indigo night shadows with vivid crimson & cyan city lights.", "Ideal for night automotive & street B-roll.", true, 5);
  addLut("demo-lut-doc", "Warm Documentary Rec709", "warm-documentary-doc.cube", ["documentary", "natural", "warm", "youtube"], ["#D97706", "#475569", "#0F172A"], "Clean subtle warm journalistic grade that keeps natural skin tones.", "Safe daily driver at 80-100% for talking-head videos.", false, 5);
  addLut("demo-lut-dune", "Desert Dune Blockbuster", "desert-dune-cinema.cube", ["desert", "amber", "cinema", "epic"], ["#EA580C", "#F59E0B", "#451A03"], "Warm amber sand & burnt ochre epic blockbuster atmosphere.", "Stunning on outdoor landscapes & sunset travel footage.", false, 5);
  addLut("demo-lut-autumn", "Autumn Copper Foliage", "autumn-orange-foliage.cube", ["autumn", "orange", "nature", "travel"], ["#C2410C", "#B45309", "#1C1917"], "Turns greens warm copper & enhances rich golden fall foliage.", "Great for cozy travel vlogs & outdoor lifestyle.", false, 4);
  addLut("demo-lut-ytmatte", "YouTube Studio Teal Matte", "teal-shadows-matte.cube", ["youtube", "studio", "matte", "teal"], ["#0F766E", "#334155", "#09090B"], "Modern lifted matte blacks with subtle studio teal shadow tone.", "Instant polished desk-setup YouTube look.", false, 5);
  addLut("demo-lut-sepia", "Sepia Flashback 1920", "sepia-flashback-1920.cube", ["sepia", "flashback", "vintage", "meme"], ["#92400E", "#D97706", "#292524"], "Warm antique sepia look for 'To Be Continued' & flashback cuts.", "Pair with To Be Continued Arrow sticker!", false, 4);
  addLut("demo-lut-infrared", "Infrared Surreal Music Video", "infrared-surreal-pop.cube", ["infrared", "surreal", "music-video", "trippy"], ["#EC4899", "#7C3AED", "#1E1B4B"], "Bold surreal magenta/crimson shift for hyperpop & music video cuts.", "Use for brief trippy beat-drop moments.", false, 4);

  // ================= 12 ALPHA OVERLAYS & VFX =================
  addVisual("demo-overlay-rec-hud", "overlay", "Cinema 4K REC Viewfinder HUD", "rec-viewfinder-hud.svg", 1920, 1080, "normal", ["hud", "camera", "rec", "alpha"], "col-vfx-hud", "Transparent camera viewfinder overlay with 24fps & timecode.", "Drop directly above B-roll track, alpha ready.", true, 5);
  addVisual("demo-overlay-flare", "overlay", "Anamorphic Cyan Lens Flare", "anamorphic-flare-cyan.svg", 1600, 900, "screen", ["flare", "anamorphic", "vfx", "cyan"], "col-vfx-hud", "Horizontal sci-fi optical streak flare for Screen compositing.", "Set blend mode to Screen or Add.", true, 5);
  addVisual("demo-overlay-flare-amber", "overlay", "Anamorphic Amber Cinema Flare", "anamorphic-flare-amber.svg", 1600, 900, "screen", ["flare", "amber", "cinema", "warm"], "col-cinema-grade", "Warm golden cinema anamorphic lens flare streak.", "Animate horizontal slide during camera transitions.", false, 5);
  addVisual("demo-overlay-letterbox", "overlay", "2.35:1 Cinema Matte & Guides", "letterbox-235-guides.svg", 1920, 1080, "normal", ["letterbox", "2.35", "cinema", "guides"], "col-cinema-grade", "Widescreen anamorphic bars paired with rule-of-thirds lines.", "Reference framing guide or final cinema crop.", false, 4);
  addVisual("demo-overlay-vhs", "overlay", "VHS 1998 Camcorder Date Stamp", "vhs-timestamp-1998.svg", 1600, 900, "screen", ["vhs", "90s", "retro", "camcorder"], "col-vfx-hud", "Nostalgic PLAY ▶ SP DEC 1998 camcorder HUD overlay.", "Combine with VHS Retro LUT + CRT Scanlines.", true, 5);
  addVisual("demo-overlay-glitch", "overlay", "RGB Chromatic Glitch Bars", "glitch-rgb-bars.svg", 1600, 900, "screen", ["glitch", "rgb", "transition", "cyber"], "col-vfx-hud", "Horizontal cyan/magenta glitch distortion slices.", "Flash for 3-5 frames synced with Digital Glitch Burst SFX.", false, 5);
  addVisual("demo-overlay-sprockets", "overlay", "Kodak 35mm Film Sprocket Frame", "film-35mm-sprockets.svg", 1600, 900, "normal", ["35mm", "kodak", "film", "frame"], "col-cinema-grade", "Authentic 35mm film strip border with frame numbers.", "Pair with 35mm Film Grain texture.", false, 5);
  addVisual("demo-overlay-subscribe", "overlay", "YouTube Subscribe & Bell CTA", "subscribe-bell-cta.svg", 1100, 260, "normal", ["youtube", "subscribe", "lower-third", "cta"], "col-youtube-kit", "Clean dark-mode Subscribe + notification bell lower third.", "Slide in from bottom + Subscribe Bell Ding SFX.", false, 5);
  addVisual("demo-overlay-speedlines", "overlay", "Anime Radial Action Speed Lines", "anime-speed-lines.svg", 1600, 900, "screen", ["anime", "speed-lines", "action", "meme"], "col-meme-vault", "High-energy radial manga action lines with transparent center.", "Keyframes: alternate scale 100% / 108% every 2 frames.", true, 5);
  addVisual("demo-overlay-target", "overlay", "Tactical Sci-Fi Target HUD", "tactical-target-hud.svg", 1600, 900, "screen", ["hud", "target", "scifi", "tracking"], "col-vfx-hud", "Futuristic lock-on targeting reticle with telemetry text.", "Motion-track onto moving subject in After Effects/Resolve.", false, 4);
  addVisual("demo-overlay-vignette", "overlay", "Cinema Soft Optical Vignette", "cinema-soft-vignette.svg", 1600, 900, "multiply", ["vignette", "cinema", "dark", "lens"], "col-cinema-grade", "Smooth edge darkening to draw viewer focus to center.", "Adjust opacity 40-75% on top track.", false, 4);
  addVisual("demo-overlay-polaroid", "overlay", "Instant Polaroid Photo Frame", "polaroid-frame-matte.svg", 900, 1080, "normal", ["polaroid", "frame", "vlog", "photo"], "col-youtube-kit", "Classic instant photo cutout frame with transparent window.", "Add slight -3° rotation + drop shadow over blurred B-roll.", false, 4);
  addVisual("demo-overlay-spectrum-bars", "overlay", "Neon Audio Spectrum Equalizer Bars", "audio-spectrum-neon-bars.svg", 1600, 420, "screen", ["audio-spectrum", "equalizer", "music", "neon"], "col-intro-templates", "Vibrant cyan-purple-rose equalizer bars for music & podcast edits.", "Place along bottom third with Screen blend mode.", true, 5);
  addVisual("demo-overlay-spectrum-ring", "overlay", "NCS Circular Audio Visualizer Ring", "audio-spectrum-circular.svg", 900, 900, "screen", ["ncs", "visualizer", "circle", "music"], "col-intro-templates", "Glowing circular music visualizer ring inspired by NCS & EDM edits.", "Keyframe subtle 100% -> 108% beat-synced scale pump.", true, 5);
  addVisual("demo-overlay-explosion", "overlay", "Explosion At Camera Flash Burst", "explosion-flash-burst.svg", 1200, 900, "screen", ["explosion", "vfx", "burst", "punchline"], "col-vfx-hud", "Pre-keyed fiery explosion impact flash for meme punchlines & transitions.", "Flash 4-6 frames synced with Explosion At Camera SFX.", true, 5);
  addVisual("demo-overlay-paperrip", "overlay", "Torn Paper Rip Transition Edge", "paper-rip-transition-edge.svg", 1600, 900, "normal", ["paper-rip", "transition", "collage", "motion"], "col-intro-templates", "Clean torn paper edge mask for Motion Array-style wipe transitions.", "Slide across screen synced with Paper Rip Transition SFX.", true, 5);
  addVisual("demo-overlay-countdown", "overlay", "Cinema 3-2-1 Intro Countdown Frame", "countdown-321-intro.svg", 1600, 900, "screen", ["countdown", "intro", "capcut", "film"], "col-intro-templates", "Classic film leader countdown reticle for CapCut & YouTube intros.", "Pair with Countdown Clock Ticks SFX.", false, 4);
  addVisual("demo-overlay-facecam", "overlay", "Streamer Neon 16:9 Facecam Frame", "facecam-neon-frame.svg", 1600, 900, "normal", ["facecam", "streamer", "frame", "neon"], "col-intro-templates", "Glowing cyan-purple-crimson streamer webcam overlay border.", "Drop over webcam layer in OBS, CapCut, or Premiere.", true, 5);
  addVisual("demo-overlay-lightning", "overlay", "Electric Cyan Lightning Bolt VFX", "lightning-bolt-vfx.svg", 900, 1200, "screen", ["lightning", "vfx", "electric", "anime"], "col-vfx-hud", "Pre-keyed glowing cyan lightning strike for anime & gaming impacts.", "Flash 2 frames on Screen blend + Thunder Crack SFX.", false, 5);
  addVisual("demo-overlay-embers", "overlay", "Glowing Fire Sparks & Embers", "fire-sparks-embers.svg", 1600, 900, "screen", ["fire", "embers", "sparks", "vfx"], "col-vfx-hud", "Floating glowing orange fire embers for epic trailers & action scenes.", "Animate upward drift on Screen or Add blend.", false, 5);
  addVisual("demo-overlay-lowerthird", "overlay", "Minimal Studio Pro Lower Third", "lower-third-minimal-pro.svg", 1200, 260, "normal", ["lower-third", "minimal", "editorial", "youtube"], "col-youtube-kit", "Clean dark slate editorial name & role lower third with crimson bar.", "Slide in left-to-right with ease-out.", false, 5);
  addVisual("demo-overlay-tiktok", "overlay", "Reels / TikTok 9:16 UI Mockup Frame", "tiktok-ui-mockup-frame.svg", 720, 1280, "normal", ["tiktok", "reels", "shorts", "mockup"], "col-intro-templates", "Translucent vertical social UI mockup overlay for client previews.", "Drop on 9:16 timeline to preview final mobile framing.", false, 4);

  // ================= 10 TEXTURES & GRAIN =================
  addVisual("demo-texture-grain", "texture", "35mm Fine Film Grain", "35mm-film-grain.svg", 600, 600, "overlay", ["grain", "film", "35mm", "analog"], "col-cinema-grade", "Neutral gray 35mm organic noise texture for Overlay blending.", "Use Overlay blend at 18-30% opacity.", true, 5);
  addVisual("demo-texture-grit16", "texture", "16mm Heavy Vintage Grit", "16mm-heavy-grit.svg", 600, 600, "overlay", ["16mm", "grit", "vintage", "grain"], "col-cinema-grade", "Coarse textured 16mm grain for raw music videos & intros.", "Soft Light or Overlay at 25-40% opacity.", false, 4);
  addVisual("demo-texture-halftone", "texture", "Comic Halftone Dots", "halftone-comic-dots.svg", 600, 600, "screen", ["halftone", "comic", "dots", "thumbnail"], "col-meme-vault", "High-contrast neon-accent comic halftone pattern.", "Mask behind subject cutouts in thumbnails.", false, 4);
  addVisual("demo-texture-grid", "texture", "Motion Blueprint Tech Grid", "motion-blueprint-grid.svg", 800, 600, "normal", ["grid", "blueprint", "motion", "explainer"], "col-vfx-hud", "Technical cyan-on-dark blueprint grid for explainer graphics.", "Great backdrop for animated charts & UI mockups.", false, 5);
  addVisual("demo-texture-crt", "texture", "Retro CRT Monitor Scanlines", "crt-scanlines-overlay.svg", 600, 600, "multiply", ["crt", "scanlines", "retro", "vhs"], "col-vfx-hud", "Authentic horizontal CRT television scanline pattern.", "Tile 2×2 at 35% opacity over retro footage.", false, 5);
  addVisual("demo-texture-leak-amber", "texture", "Warm Amber Film Light Leak", "light-leak-warm-amber.svg", 1200, 675, "screen", ["light-leak", "amber", "transition", "film"], "col-cinema-grade", "Organic red-orange cinema film burn light leak.", "Set blend mode to Screen over cuts for seamless transitions.", true, 5);
  addVisual("demo-texture-leak-prism", "texture", "Prism Violet & Cyan Light Leak", "light-leak-prism-violet.svg", 1200, 675, "screen", ["light-leak", "prism", "neon", "music"], "col-vfx-hud", "Dreamy magenta-cyan optical prism glow.", "Screen blend mode at 60% for music video bridges.", false, 5);
  addVisual("demo-texture-paper", "texture", "Vintage Kraft Paper Grunge", "paper-kraft-grunge.svg", 600, 600, "multiply", ["paper", "collage", "grunge", "documentary"], "col-youtube-kit", "Tactile craft paper surface for Vox/match-cut paper animations.", "Multiply blend over text or cutout photo collages.", false, 5);
  addVisual("demo-texture-carbon", "texture", "Dark Carbon Fiber Weave", "carbon-tech-weave.svg", 600, 600, "normal", ["carbon", "tech", "dark", "review"], "col-vfx-hud", "Sleek dark woven surface for hardware & car reviews.", "Tile 2×2 as subtle animated background.", false, 4);
  addVisual("demo-texture-stars", "texture", "Deep Space Starfield Nebula", "starfield-nebula-bg.svg", 1200, 675, "screen", ["space", "stars", "nebula", "background"], "col-vfx-hud", "Dark cosmic starfield with soft blue-pink nebula glow.", "Add slow 100% -> 112% Ken Burns zoom.", false, 4);

  // ================= 10 MEMES & GRAPHIC STICKERS =================
  addVisual("demo-meme-tbc", "meme", "To Be Continued Arrow", "to-be-continued-arrow.svg", 920, 260, "normal", ["meme", "cliffhanger", "sticker", "freeze-frame"], "col-meme-vault", "Classic transparent editing graphic for cliffhanger freeze cuts.", "Pair with sepia tint + guitar bass drop.", true, 5);
  addVisual("demo-meme-breaking", "meme", "Breaking News Lower Third", "breaking-news-lower-third.svg", 1280, 280, "normal", ["lower-third", "news", "parody", "meme"], "col-meme-vault", "Broadcast-style parody Breaking News graphic.", "Slide up from bottom with 12-frame ease-out.", true, 5);
  addVisual("demo-meme-censored", "meme", "CENSORED Red-Border Bar", "censored-black-bar.svg", 900, 260, "normal", ["censored", "bar", "meme", "comedy"], "col-meme-vault", "Bold black censor tape bar with red outline.", "Pair with Broadcast Censor Bleep 1kHz SFX.", false, 5);
  addVisual("demo-meme-redarrow", "meme", "Thumbnail Red Circle & Arrow", "thumbnail-red-arrow-circle.svg", 1000, 560, "normal", ["thumbnail", "arrow", "youtube", "clickbait"], "col-youtube-kit", "Iconic YouTube red highlight circle & bold pointer arrow.", "Drop straight onto thumbnails or callout zooms.", true, 5);
  addVisual("demo-meme-mission", "meme", "Mission Passed Respect+ Banner", "mission-passed-banner.svg", 1000, 320, "normal", ["gaming", "mission-passed", "meme", "gta"], "col-meme-vault", "Classic golden gaming victory banner sticker.", "Pair with Achievement Sparkle Chime SFX.", false, 5);
  addVisual("demo-meme-plottwist", "meme", "PLOT TWIST Grunge Stamp", "plot-twist-stamp.svg", 900, 340, "normal", ["plot-twist", "stamp", "meme", "drama"], "col-meme-vault", "Tilted distressed red rubber stamp for sudden reveals.", "Slam scale 180% -> 100% synced with Dramatic Dun-Dun SFX.", false, 5);
  addVisual("demo-meme-comic", "meme", "Comic Starburst 'WAIT WHAT?!'", "comic-speech-boom.svg", 900, 500, "normal", ["comic", "reaction", "meme", "shorts"], "col-meme-vault", "Dynamic yellow comic explosion callout sticker.", "Pair with Cartoon Boing or Vine Boom SFX.", false, 4);
  addVisual("demo-meme-hazard", "meme", "Caution Hazard Tape Strip", "warning-hazard-tape.svg", 1200, 220, "normal", ["warning", "tape", "caution", "banner"], "col-youtube-kit", "Bold yellow-black caution strip for disclaimers & intros.", "Animate horizontal slide across frame.", false, 4);
  addVisual("demo-meme-rewind", "meme", "VHS Neon << REWIND Graphic", "rewind-vhs-icon.svg", 900, 280, "normal", ["rewind", "vhs", "meme", "cut"], "col-meme-vault", "Retro neon blue rewind badge for flashback cuts.", "Pair with DJ Record Scratch Rewind SFX.", false, 5);
  addVisual("demo-meme-alert", "meme", "Streamer Clip Alert Pop-Up", "live-chat-alert-box.svg", 960, 280, "normal", ["stream", "alert", "gaming", "popup"], "col-youtube-kit", "Neon purple highlight alert card for gaming & stream edits.", "Pop in with YouTube Bubble Pop SFX.", false, 4);

  // User-curated YouTube 100 Green Screen Memes Compilation (Directly playable inside Edit Stash!)
  assets.push({
    id: "curated-yt-100-greenscreen-memes",
    title: "Kompilasi 100 Green Screen Memes (No Watermark)",
    description: "Video kompilasi 100 green screen meme populer tanpa watermark siap potong & chroma key untuk editing.",
    category: "meme",
    source: "url",
    fileName: "YouTube — 100 Green Screen Memes",
    mimeType: "video/youtube",
    mediaUrl: "https://www.youtube.com/watch?v=2G--pt5aZ5M",
    externalUrl: "https://www.youtube.com/watch?v=2G--pt5aZ5M",
    thumbnailUrl: "https://i.ytimg.com/vi/2G--pt5aZ5M/hqdefault.jpg",
    tags: ["green-screen", "meme", "youtube", "no-watermark", "compilation", "chroma-key"],
    collectionId: "col-meme-vault",
    favorite: true,
    rating: 5,
    notes: "Buka di Inspector untuk tonton langsung & cek Safe-Zone 9:16 Reels/TikTok.",
    meta: {
      aspectRatio: "16:9",
      embedProvider: "youtube",
      embedId: "2G--pt5aZ5M",
    },
    createdAt: now,
    updatedAt: now,
  });

  // 16 Classic Viral HD Meme Templates pre-imported directly into Vault
  const addViralMeme = (
    id: string,
    title: string,
    url: string,
    w: number,
    h: number,
    tags: string[],
    desc: string
  ) => {
    assets.push({
      id,
      title,
      description: desc,
      category: "meme",
      source: "url",
      fileName: `${id}.jpg`,
      mimeType: "image/jpeg",
      mediaUrl: url,
      externalUrl: url,
      tags: [...tags, "meme", "viral", "template"],
      collectionId: "col-meme-vault",
      favorite: false,
      rating: 5,
      notes: "Siap pakai langsung di Meme & Thumbnail Maker atau download untuk timeline.",
      meta: { width: w, height: h, aspectRatio: w === h ? "1:1" : "16:9" },
      createdAt: now,
      updatedAt: now,
    });
  };

  addViralMeme("meme-tpl-drake", "Drake Hotline Bling", "https://i.imgflip.com/30b1gx.jpg", 1200, 1200, ["drake", "comparison", "choice"], "Classic 2-panel yes/no comparison meme template.");
  addViralMeme("meme-tpl-buttons", "Two Buttons Sweating", "https://i.imgflip.com/1g8my4.jpg", 600, 908, ["choice", "dilemma", "sweating"], "Hard decision red buttons meme template.");
  addViralMeme("meme-tpl-distracted", "Distracted Boyfriend", "https://i.imgflip.com/1ur9b0.jpg", 1200, 800, ["reaction", "jealous", "classic"], "Iconic 3-label comparison reaction photo.");
  addViralMeme("meme-tpl-changemind", "Change My Mind", "https://i.imgflip.com/24y43o.jpg", 482, 361, ["opinion", "hot-take", "table"], "Debate table sign meme for bold takes.");
  addViralMeme("meme-tpl-brain", "Expanding Brain 4-Tier", "https://i.imgflip.com/1jwhww.jpg", 857, 1202, ["smart", "tiers", "glow"], "Escalating galaxy brain tier-list meme.");
  addViralMeme("meme-tpl-cat", "Woman Yelling at Cat", "https://i.imgflip.com/345v97.jpg", 680, 438, ["cat", "argument", "reaction"], "Legendary dinner table cat argument meme.");
  addViralMeme("meme-tpl-disaster", "Disaster Girl Smirk", "https://i.imgflip.com/23ls.jpg", 500, 375, ["chaos", "fire", "smirk"], "Classic chaotic smirk in front of burning house.");
  addViralMeme("meme-tpl-uno", "UNO Draw 25 Cards", "https://i.imgflip.com/3lmzyx.jpg", 500, 494, ["uno", "cards", "refuse"], "Refusing simple advice UNO card meme.");
  addViralMeme("meme-tpl-exit", "Left Exit 12 Off Ramp", "https://i.imgflip.com/22bdq6.jpg", 804, 767, ["car", "swerve", "choice"], "Highway hard swerve impulse decision meme.");
  addViralMeme("meme-tpl-astronaut", "Always Has Been Astronaut", "https://i.imgflip.com/46e43q.png", 960, 540, ["space", "plot-twist", "astronaut"], "Space reveal plot-twist meme template.");
  addViralMeme("meme-tpl-trade", "I Receive / You Receive Trade Offer", "https://i.imgflip.com/54hjww.jpg", 607, 794, ["trade", "deal", "tiktok"], "Viral TikTok Trade Offer meme frame.");
  addViralMeme("meme-tpl-bernie", "Once Again Asking", "https://i.imgflip.com/3oevdk.jpg", 750, 750, ["asking", "begging", "youtube"], "Classic 'I am once again asking' reaction.");
  addViralMeme("meme-tpl-doge", "Buff Doge vs Cheems", "https://i.imgflip.com/43a45p.png", 937, 720, ["doge", "cheems", "then-vs-now"], "Strong vs weak comparison meme template.");
  addViralMeme("meme-tpl-anakin", "For the Better, Right? (Anakin Padme)", "https://i.imgflip.com/5c7lwq.png", 763, 763, ["starwars", "plot-twist", "4-panel"], "4-panel realization silence meme.");
  addViralMeme("meme-tpl-fine", "This Is Fine Dog", "https://i.imgflip.com/wxica.jpg", 580, 282, ["fire", "calm", "chaos"], "Sitting calmly in a burning room meme.");
  addViralMeme("meme-tpl-pablo", "Sad Pablo Escobar Waiting", "https://i.imgflip.com/1c1uej.jpg", 720, 709, ["waiting", "sad", "alone"], "Waiting for render/upload sad collage meme.");

  // ================= 8 HD SAMPLE B-ROLL CLIPS =================
  addBroll("demo-broll-sample-url", "Cinema Action — For Bigger Blazes", "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4", "ForBiggerBlazes.mp4", 15, ["b-roll", "hd", "action", "cinema"], "col-youtube-kit", "Fast-paced HD cinema B-roll sample for testing hover scrub & LUT pacing.", "Hover card to scrub silently, or open Inspector for Safe-Zone checks.", true, 5);
  addBroll("demo-broll-escapes", "Scenic Roadtrip — For Bigger Escapes", "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4", "ForBiggerEscapes.mp4", 15, ["b-roll", "travel", "outdoor", "hd"], "col-cinema-grade", "Bright outdoor lifestyle footage ideal for testing 9:16 Reels Safe-Zone.", "Try 9:16 Safe-Zone overlay in Inspector.", false, 4);
  addBroll("demo-broll-fun", "Vibrant Energy — For Bigger Fun", "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4", "ForBiggerFun.mp4", 60, ["b-roll", "vibrant", "commercial", "hd"], "col-youtube-kit", "High-energy colorful commercial clip for cut-pacing practice.", "Great for testing 1.5x / 2x speed playback.", false, 4);
  addBroll("demo-broll-joyrides", "Automotive Motion — Bigger Joyrides", "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4", "ForBiggerJoyrides.mp4", 15, ["car", "motion", "speed-ramp", "b-roll"], "col-cinema-grade", "Dynamic car tracking shot for speed-ramp and whoosh sync tests.", "Pair with Fast Whip Pan Swoosh SFX.", true, 5);
  addBroll("demo-broll-meltdowns", "Dramatic Mood — Bigger Meltdowns", "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4", "ForBiggerMeltdowns.mp4", 15, ["dramatic", "interior", "moody", "b-roll"], "col-cinema-grade", "Moody indoor scene great for dark cinema framing checks.", "Check 2.35:1 framing & contrast.", false, 4);
  addBroll("demo-broll-volkswagen", "Automotive Highway — GTI Review", "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/VolkswagenGTIReview.mp4", "VolkswagenGTIReview.mp4", 593, ["automotive", "review", "highway", "b-roll"], "col-youtube-kit", "Long-form automotive review footage with talking-head & rolling shots.", "Ideal for practicing B-roll cutaways & lower thirds.", false, 4);
  addBroll("demo-broll-rally", "Motorsports Action — Subaru Outback", "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4", "SubaruOutbackOnStreetAndDirt.mp4", 594, ["dirt", "rally", "action", "outdoor"], "col-cinema-grade", "Street and dirt driving B-roll with dust and dynamic motion.", "Pair with Bleach Bypass LUT & Cinema Sub Boom.", false, 4);
  addBroll("demo-broll-bullrun", "Night & City Cars — Bullrun Rally", "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4", "WeAreGoingOnBullrun.mp4", 47, ["cars", "montage", "travel", "b-roll"], "col-youtube-kit", "Energetic road rally montage clip with quick camera pans.", "Great test clip for whip-pan transitions.", false, 4);

  return {
    version: CURRENT_DB_VERSION,
    collections,
    assets,
  };
}
