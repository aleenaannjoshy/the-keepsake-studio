/* =================================================
   THE KEEPSAKE STUDIO — CREATIVE ELEMENTS LIBRARY
   Self-contained catalog for Vision Board Studio
================================================= */

(function (global) {
    "use strict";

    const FONTS = {
        serif: "'Cormorant Garamond', Georgia, serif",
        display: "'Playfair Display', Georgia, serif",
        typewriter: "'Courier Prime', 'Courier New', monospace",
        hand: "'Caveat', cursive",
        script: "'Italianno', cursive",
        sans: "'DM Sans', sans-serif"
    };

    const AFFIRMATIONS = [
        // Self-love
        {
            id: "aff-self-1",
            collection: "affirmations",
            category: "Self-love",
            title: "Gentle with myself",
            tags: ["self-love", "kindness", "peace", "typewriter"],
            width: 220,
            height: 92,
            data: {
                text: "I speak to myself with patience, warmth and grace.",
                font: FONTS.typewriter,
                cardStyle: "typewriter",
                textColor: "#352723",
                bgColor: "#fffaf0",
                fontSize: 13
            }
        },
        {
            id: "aff-self-2",
            collection: "affirmations",
            category: "Self-love",
            title: "Worthy of good things",
            tags: ["self-love", "worthy", "editorial"],
            width: 220,
            height: 96,
            data: {
                text: "I am worthy of soft mornings, honest joy and deep rest.",
                font: FONTS.serif,
                cardStyle: "editorial",
                textColor: "#4e1a23",
                bgColor: "#fffbf4",
                fontSize: 16
            }
        },
        // Academics
        {
            id: "aff-acad-1",
            collection: "affirmations",
            category: "Academics",
            title: "Curious & focused",
            tags: ["academics", "study", "focus", "exams"],
            width: 220,
            height: 90,
            data: {
                text: "Every hour of quiet study brings clarity and mastery.",
                font: FONTS.typewriter,
                cardStyle: "typewriter",
                textColor: "#2f2d2a",
                bgColor: "#f7f3eb",
                fontSize: 13
            }
        },
        {
            id: "aff-acad-2",
            collection: "affirmations",
            category: "Academics",
            title: "Disciplined scholar",
            tags: ["academics", "learning", "cutout"],
            width: 210,
            height: 82,
            data: {
                text: "CURIOUS MIND · STEADY FOCUS",
                font: FONTS.display,
                cardStyle: "cutout",
                textColor: "#fffbf4",
                bgColor: "#384f3c",
                fontSize: 14
            }
        },
        // Career
        {
            id: "aff-career-1",
            collection: "affirmations",
            category: "Career",
            title: "Meaningful work",
            tags: ["career", "purpose", "growth", "work"],
            width: 230,
            height: 96,
            data: {
                text: "My work creates real value and opens aligned doors.",
                font: FONTS.serif,
                cardStyle: "editorial",
                textColor: "#352723",
                bgColor: "#fffdf9",
                fontSize: 16
            }
        },
        {
            id: "aff-career-2",
            collection: "affirmations",
            category: "Career",
            title: "Built for this",
            tags: ["career", "ambition", "cutout"],
            width: 205,
            height: 78,
            data: {
                text: "CREATE · LEAD · THRIVE",
                font: FONTS.sans,
                cardStyle: "cutout",
                textColor: "#fffbf4",
                bgColor: "#6d2632",
                fontSize: 13
            }
        },
        // Health
        {
            id: "aff-health-1",
            collection: "affirmations",
            category: "Health",
            title: "Nourished body",
            tags: ["health", "wellness", "body", "rest"],
            width: 220,
            height: 92,
            data: {
                text: "I nourish my body with movement, sunlight and rest.",
                font: FONTS.hand,
                cardStyle: "handwritten",
                textColor: "#384f3c",
                bgColor: "#f7faf6",
                fontSize: 19
            }
        },
        {
            id: "aff-health-2",
            collection: "affirmations",
            category: "Health",
            title: "Calm nervous system",
            tags: ["health", "calm", "breathe"],
            width: 215,
            height: 88,
            data: {
                text: "Breathe slow. Protect your peace.",
                font: FONTS.serif,
                cardStyle: "editorial",
                textColor: "#352723",
                bgColor: "#f5ebdd",
                fontSize: 17
            }
        },
        // Happiness
        {
            id: "aff-happy-1",
            collection: "affirmations",
            category: "Happiness",
            title: "Everyday magic",
            tags: ["happiness", "joy", "gratitude"],
            width: 220,
            height: 92,
            data: {
                text: "I notice the small, golden moments in every ordinary day.",
                font: FONTS.hand,
                cardStyle: "handwritten",
                textColor: "#6d2632",
                bgColor: "#fff9f4",
                fontSize: 19
            }
        },
        {
            id: "aff-happy-2",
            collection: "affirmations",
            category: "Happiness",
            title: "Joyful heart",
            tags: ["happiness", "script", "warmth"],
            width: 215,
            height: 86,
            data: {
                text: "More laughter, slow Sundays & sunlit afternoons.",
                font: FONTS.serif,
                cardStyle: "editorial",
                textColor: "#4e1a23",
                bgColor: "#f5e5e2",
                fontSize: 16
            }
        },
        // Confidence
        {
            id: "aff-conf-1",
            collection: "affirmations",
            category: "Confidence",
            title: "Quietly unstoppable",
            tags: ["confidence", "courage", "bold"],
            width: 210,
            height: 80,
            data: {
                text: "I TRUST MY VOICE & MY TIMING.",
                font: FONTS.display,
                cardStyle: "cutout",
                textColor: "#261e1a",
                bgColor: "#efe2c8",
                fontSize: 14
            }
        },
        {
            id: "aff-conf-2",
            collection: "affirmations",
            category: "Confidence",
            title: "Ready to be seen",
            tags: ["confidence", "self-belief"],
            width: 220,
            height: 90,
            data: {
                text: "I step into new rooms knowing I belong there.",
                font: FONTS.typewriter,
                cardStyle: "typewriter",
                textColor: "#352723",
                bgColor: "#fffbf4",
                fontSize: 13
            }
        },
        // Faith
        {
            id: "aff-faith-1",
            collection: "affirmations",
            category: "Faith",
            title: "Guided & held",
            tags: ["faith", "grace", "trust", "peace"],
            width: 225,
            height: 94,
            data: {
                text: "What is meant for me will unfold in its rightful season.",
                font: FONTS.serif,
                cardStyle: "editorial",
                textColor: "#4e1a23",
                bgColor: "#fffbf4",
                fontSize: 16
            }
        },
        {
            id: "aff-faith-2",
            collection: "affirmations",
            category: "Faith",
            title: "Anchored in hope",
            tags: ["faith", "hope", "gratitude"],
            width: 215,
            height: 88,
            data: {
                text: "Grateful for how far I've come, hopeful for what's ahead.",
                font: FONTS.hand,
                cardStyle: "handwritten",
                textColor: "#352723",
                bgColor: "#fbf5ec",
                fontSize: 18
            }
        },
        // Dreams
        {
            id: "aff-dream-1",
            collection: "affirmations",
            category: "Dreams",
            title: "Romanticise 2027",
            tags: ["dreams", "2027", "vision", "future"],
            width: 220,
            height: 92,
            data: {
                text: "I am building a life that feels like home to my soul.",
                font: FONTS.serif,
                cardStyle: "editorial",
                textColor: "#352723",
                bgColor: "#fffdf9",
                fontSize: 16
            }
        },
        {
            id: "aff-dream-2",
            collection: "affirmations",
            category: "Dreams",
            title: "Big dreams",
            tags: ["dreams", "magic", "cutout"],
            width: 205,
            height: 80,
            data: {
                text: "DREAM SOFTLY · WORK STEADILY",
                font: FONTS.sans,
                cardStyle: "cutout",
                textColor: "#fffbf4",
                bgColor: "#ae8347",
                fontSize: 12.5
            }
        }
    ];

    const STICKERS = [
        {
            id: "stk-bow-1",
            collection: "stickers",
            category: "Coquette",
            title: "Silk Bow",
            tags: ["bow", "coquette", "ribbon", "cute"],
            width: 96,
            height: 76,
            data: {
                accentColor: "#b85c6e",
                svg: `<svg viewBox="0 0 100 80" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M48 39C35 20 12 14 10 30C8 46 31 48 48 41Z" fill="{COLOR}" fill-opacity="0.85" stroke="#4e1a23" stroke-width="2"/><path d="M52 39C65 20 88 14 90 30C92 46 69 48 52 41Z" fill="{COLOR}" fill-opacity="0.85" stroke="#4e1a23" stroke-width="2"/><path d="M47 43C40 55 34 65 26 72" stroke="#4e1a23" stroke-width="3" stroke-linecap="round"/><path d="M53 43C60 55 66 65 74 72" stroke="#4e1a23" stroke-width="3" stroke-linecap="round"/><circle cx="50" cy="40" r="7" fill="{COLOR}" stroke="#4e1a23" stroke-width="2"/></svg>`
            }
        },
        {
            id: "stk-flower-1",
            collection: "stickers",
            category: "Botanicals",
            title: "Pressed Blossom",
            tags: ["flower", "floral", "botanical", "spring"],
            width: 88,
            height: 88,
            data: {
                accentColor: "#c97b84",
                svg: `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="50" cy="26" r="16" fill="{COLOR}" fill-opacity="0.82"/><circle cx="74" cy="46" r="16" fill="{COLOR}" fill-opacity="0.75"/><circle cx="64" cy="72" r="16" fill="{COLOR}" fill-opacity="0.85"/><circle cx="36" cy="72" r="16" fill="{COLOR}" fill-opacity="0.75"/><circle cx="26" cy="46" r="16" fill="{COLOR}" fill-opacity="0.82"/><circle cx="50" cy="51" r="12" fill="#e9c87b" stroke="#4e1a23" stroke-width="1.8"/></svg>`
            }
        },
        {
            id: "stk-butterfly-1",
            collection: "stickers",
            category: "Whimsy",
            title: "Monarch Butterfly",
            tags: ["butterfly", "wings", "growth", "dreams"],
            width: 92,
            height: 82,
            data: {
                accentColor: "#ae8347",
                svg: `<svg viewBox="0 0 100 90" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M48 45C36 16 10 14 14 38C16 50 32 52 48 47Z" fill="{COLOR}" fill-opacity="0.85" stroke="#352723" stroke-width="2"/><path d="M52 45C64 16 90 14 86 38C84 50 68 52 52 47Z" fill="{COLOR}" fill-opacity="0.85" stroke="#352723" stroke-width="2"/><path d="M48 49C34 52 20 66 28 76C36 84 46 68 49 52Z" fill="{COLOR}" fill-opacity="0.7" stroke="#352723" stroke-width="2"/><path d="M52 49C66 52 80 66 72 76C64 84 54 68 51 52Z" fill="{COLOR}" fill-opacity="0.7" stroke="#352723" stroke-width="2"/><line x1="50" y1="28" x2="50" y2="66" stroke="#352723" stroke-width="3" stroke-linecap="round"/></svg>`
            }
        },
        {
            id: "stk-heart-1",
            collection: "stickers",
            category: "Hearts & Stars",
            title: "Wax Heart",
            tags: ["heart", "love", "romance", "self-love"],
            width: 78,
            height: 76,
            data: {
                accentColor: "#6d2632",
                svg: `<svg viewBox="0 0 100 96" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M50 86C50 86 14 62 14 34C14 20 25 12 37 12C44 12 48 16 50 20C52 16 56 12 63 12C75 12 86 20 86 34C86 62 50 86 50 86Z" fill="{COLOR}" stroke="#4e1a23" stroke-width="2.5"/></svg>`
            }
        },
        {
            id: "stk-sparkles-1",
            collection: "stickers",
            category: "Hearts & Stars",
            title: "Golden Sparkles",
            tags: ["sparkles", "stars", "magic", "shine"],
            width: 84,
            height: 84,
            data: {
                accentColor: "#c89b4b",
                svg: `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M46 12L53 38L78 45L53 52L46 78L39 52L14 45L39 38L46 12Z" fill="{COLOR}" stroke="#6b4e1e" stroke-width="1.5"/><path d="M77 62L80 72L90 75L80 78L77 88L74 78L64 75L74 72L77 62Z" fill="{COLOR}"/><path d="M24 14L26 21L33 23L26 25L24 32L22 25L15 23L22 21L24 14Z" fill="{COLOR}"/></svg>`
            }
        },
        {
            id: "stk-moon-1",
            collection: "stickers",
            category: "Whimsy",
            title: "Crescent & Cloud",
            tags: ["moon", "cloud", "dream", "night"],
            width: 96,
            height: 80,
            data: {
                accentColor: "#ae8347",
                svg: `<svg viewBox="0 0 110 90" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M46 14C32 18 24 33 29 47C34 61 49 68 63 63C51 62 41 53 39 41C37 30 40 20 46 14Z" fill="{COLOR}" stroke="#5f441f" stroke-width="1.8"/><path d="M38 64C32 64 28 59 29 53C30 48 35 45 40 46C43 40 50 38 56 41C61 39 68 42 70 48C76 48 80 53 79 59C78 63 74 66 69 66H38Z" fill="#fffdf9" stroke="#8b7665" stroke-width="1.8"/></svg>`
            }
        },
        {
            id: "stk-study-1",
            collection: "stickers",
            category: "Study & Career",
            title: "Open Book",
            tags: ["study", "academics", "books", "reading"],
            width: 96,
            height: 76,
            data: {
                accentColor: "#384f3c",
                svg: `<svg viewBox="0 0 110 85" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M16 22C28 18 42 20 55 28C68 20 82 18 94 22V68C82 64 68 66 55 74C42 66 28 64 16 68V22Z" fill="#fffbf4" stroke="{COLOR}" stroke-width="2.5"/><line x1="55" y1="28" x2="55" y2="74" stroke="{COLOR}" stroke-width="2"/><line x1="25" y1="36" x2="46" y2="39" stroke="#ae8347" stroke-width="2" stroke-linecap="round"/><line x1="25" y1="47" x2="46" y2="50" stroke="#ae8347" stroke-width="2" stroke-linecap="round"/><line x1="64" y1="39" x2="85" y2="36" stroke="#ae8347" stroke-width="2" stroke-linecap="round"/><line x1="64" y1="50" x2="85" y2="47" stroke="#ae8347" stroke-width="2" stroke-linecap="round"/></svg>`
            }
        },
        {
            id: "stk-travel-1",
            collection: "stickers",
            category: "Travel & Lifestyle",
            title: "Boarding Compass",
            tags: ["travel", "adventure", "flight", "passport"],
            width: 88,
            height: 88,
            data: {
                accentColor: "#6d2632",
                svg: `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="50" cy="50" r="36" fill="#fffbf4" stroke="{COLOR}" stroke-width="2.5" stroke-dasharray="5 3"/><polygon points="50,20 58,48 50,44 42,48" fill="{COLOR}"/><polygon points="50,80 58,52 50,56 42,52" fill="#ae8347"/><circle cx="50" cy="50" r="4" fill="#352723"/></svg>`
            }
        },
        {
            id: "stk-wellness-1",
            collection: "stickers",
            category: "Wellness",
            title: "Matcha & Journal",
            tags: ["wellness", "tea", "coffee", "lifestyle", "slow"],
            width: 88,
            height: 88,
            data: {
                accentColor: "#4e6953",
                svg: `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="26" y="40" width="42" height="36" rx="8" fill="#fffbf4" stroke="#352723" stroke-width="2.2"/><path d="M68 47H75C79 47 82 50 82 54C82 58 79 61 75 61H68" stroke="#352723" stroke-width="2.2"/><rect x="30" y="44" width="34" height="10" rx="4" fill="{COLOR}" fill-opacity="0.75"/><path d="M38 28C36 23 40 20 39 16" stroke="#8b7665" stroke-width="2" stroke-linecap="round"/><path d="M52 28C50 23 54 20 53 16" stroke="#8b7665" stroke-width="2" stroke-linecap="round"/></svg>`
            }
        },
        {
            id: "stk-seasonal-1",
            collection: "stickers",
            category: "Seasonal",
            title: "Pine & Berries",
            tags: ["seasonal", "winter", "christmas", "pine"],
            width: 92,
            height: 92,
            data: {
                accentColor: "#384f3c",
                svg: `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M50 86C48 64 46 38 42 16" stroke="{COLOR}" stroke-width="3" stroke-linecap="round"/><path d="M47 68C32 60 22 58 14 58" stroke="{COLOR}" stroke-width="2.4" stroke-linecap="round"/><path d="M46 52C32 44 22 39 16 34" stroke="{COLOR}" stroke-width="2.4" stroke-linecap="round"/><path d="M48 66C62 58 74 56 84 56" stroke="{COLOR}" stroke-width="2.4" stroke-linecap="round"/><path d="M46 48C60 40 70 34 78 28" stroke="{COLOR}" stroke-width="2.4" stroke-linecap="round"/><circle cx="42" cy="64" r="5" fill="#8f2d3b"/><circle cx="54" cy="61" r="4.5" fill="#6d2632"/><circle cx="48" cy="72" r="4.2" fill="#a23b49"/></svg>`
            }
        }
    ];

    const SCRAPBOOK = [
        {
            id: "scr-washi-1",
            collection: "scrapbook",
            category: "Washi Tape",
            title: "Gingham Washi",
            tags: ["washi", "tape", "scrapbook", "pink"],
            width: 150,
            height: 36,
            data: {
                accentColor: "#c99997",
                opacity: 0.88,
                svg: `<svg viewBox="0 0 180 44" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6 4L174 2L170 40L2 42L6 4Z" fill="{COLOR}" fill-opacity="0.72"/><line x1="20" y1="3" x2="20" y2="41" stroke="#fffbf4" stroke-opacity="0.5" stroke-width="6"/><line x1="60" y1="3" x2="60" y2="41" stroke="#fffbf4" stroke-opacity="0.5" stroke-width="6"/><line x1="100" y1="3" x2="100" y2="41" stroke="#fffbf4" stroke-opacity="0.5" stroke-width="6"/><line x1="140" y1="3" x2="140" y2="41" stroke="#fffbf4" stroke-opacity="0.5" stroke-width="6"/></svg>`
            }
        },
        {
            id: "scr-washi-2",
            collection: "scrapbook",
            category: "Washi Tape",
            title: "Gold Foil Tape",
            tags: ["washi", "tape", "gold", "tape"],
            width: 150,
            height: 34,
            data: {
                accentColor: "#d7be8f",
                opacity: 0.9,
                svg: `<svg viewBox="0 0 180 40" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 5L176 3L172 36L8 38L4 5Z" fill="{COLOR}" fill-opacity="0.78"/><circle cx="34" cy="20" r="2.5" fill="#fffbf4"/><circle cx="72" cy="18" r="2.5" fill="#fffbf4"/><circle cx="110" cy="21" r="2.5" fill="#fffbf4"/><circle cx="148" cy="18" r="2.5" fill="#fffbf4"/></svg>`
            }
        },
        {
            id: "scr-torn-1",
            collection: "scrapbook",
            category: "Paper & Frames",
            title: "Torn Parchment",
            tags: ["torn", "paper", "scrapbook", "layer"],
            width: 210,
            height: 120,
            data: {
                accentColor: "#eadbc6",
                opacity: 0.95,
                svg: `<svg viewBox="0 0 220 130" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M8 10L44 6L78 12L118 5L162 11L212 7L208 42L214 78L209 122L166 118L122 124L72 119L32 124L6 118L11 76L5 40L8 10Z" fill="{COLOR}" stroke="#c9b498" stroke-width="1.5"/></svg>`
            }
        },
        {
            id: "scr-polaroid-1",
            collection: "scrapbook",
            category: "Paper & Frames",
            title: "Polaroid Frame",
            tags: ["polaroid", "frame", "photo", "memory"],
            width: 155,
            height: 185,
            data: {
                accentColor: "#fffdf9",
                opacity: 1,
                svg: `<svg viewBox="0 0 160 190" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="4" y="4" width="152" height="182" rx="2" fill="{COLOR}" stroke="#d8c6ac" stroke-width="2"/><rect x="16" y="16" width="128" height="122" fill="#efe4d4" stroke="#decbb0" stroke-width="1.2"/></svg>`
            }
        },
        {
            id: "scr-stamp-1",
            collection: "scrapbook",
            category: "Stamps & Clips",
            title: "2027 Postage Stamp",
            tags: ["stamp", "postage", "2027", "vintage"],
            width: 96,
            height: 112,
            data: {
                accentColor: "#6d2632",
                opacity: 1,
                svg: `<svg viewBox="0 0 100 118" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="8" y="8" width="84" height="102" fill="#fffbf4" stroke="{COLOR}" stroke-width="2" stroke-dasharray="4 3"/><rect x="16" y="16" width="68" height="86" fill="#f5e5e2" stroke="{COLOR}" stroke-width="1.2"/><text x="50" y="54" text-anchor="middle" font-family="Georgia, serif" font-size="18" font-weight="bold" fill="{COLOR}">2027</text><text x="50" y="75" text-anchor="middle" font-family="sans-serif" font-size="8" letter-spacing="2" fill="#78665b">KEEPSAKE</text></svg>`
            }
        },
        {
            id: "scr-clip-1",
            collection: "scrapbook",
            category: "Stamps & Clips",
            title: "Brass Paper Clip",
            tags: ["clip", "paperclip", "brass", "stationery"],
            width: 52,
            height: 92,
            data: {
                accentColor: "#ae8347",
                opacity: 1,
                svg: `<svg viewBox="0 0 56 100" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M18 28V74C18 82 24 88 30 88C36 88 42 82 42 74V22C42 13 35 7 27 7C19 7 12 13 12 22V68" stroke="{COLOR}" stroke-width="4" stroke-linecap="round"/></svg>`
            }
        },
        {
            id: "scr-label-1",
            collection: "scrapbook",
            category: "Stamps & Clips",
            title: "Archival Tag",
            tags: ["label", "tag", "archival", "border"],
            width: 165,
            height: 70,
            data: {
                accentColor: "#6d2632",
                opacity: 1,
                svg: `<svg viewBox="0 0 180 76" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="4" y="4" width="172" height="68" rx="4" fill="#fffbf4" stroke="{COLOR}" stroke-width="2"/><rect x="10" y="10" width="160" height="56" rx="2" stroke="#ae8347" stroke-width="1" stroke-dasharray="3 3"/></svg>`
            }
        }
    ];

    const TEXT_ELEMENTS = [
        {
            id: "txt-heading-1",
            collection: "text",
            category: "Headings",
            title: "Editorial Heading",
            tags: ["heading", "title", "serif", "text"],
            width: 240,
            height: 64,
            data: {
                text: "My Year of Becoming",
                font: FONTS.serif,
                cardStyle: "plain",
                textColor: "#4e1a23",
                bgColor: "#fffbf4",
                fontSize: 26
            }
        },
        {
            id: "txt-date-1",
            collection: "text",
            category: "Dates",
            title: "2027 Chapter Stamp",
            tags: ["date", "2027", "year", "label"],
            width: 170,
            height: 56,
            data: {
                text: "CHAPTER · 2027",
                font: FONTS.typewriter,
                cardStyle: "typewriter",
                textColor: "#352723",
                bgColor: "#efe2c8",
                fontSize: 13
            }
        },
        {
            id: "txt-caption-1",
            collection: "text",
            category: "Captions",
            title: "Polaroid Caption",
            tags: ["caption", "handwritten", "note"],
            width: 190,
            height: 58,
            data: {
                text: "favourite memories ♡",
                font: FONTS.hand,
                cardStyle: "plain",
                textColor: "#6d2632",
                bgColor: "#fffbf4",
                fontSize: 22
            }
        },
        {
            id: "txt-note-1",
            collection: "text",
            category: "Notes",
            title: "Short Note",
            tags: ["note", "custom", "reminder", "text"],
            width: 215,
            height: 98,
            data: {
                text: "Three quiet priorities for this season:\n1. Rest\n2. Focus\n3. Joy",
                font: FONTS.hand,
                cardStyle: "handwritten",
                textColor: "#352723",
                bgColor: "#fffdf6",
                fontSize: 18
            }
        },
        {
            id: "txt-mag-2027",
            collection: "text",
            category: "Magazine Cutouts",
            title: "2027 Bold Cutout",
            tags: ["2027", "magazine", "cutout", "year", "pink"],
            width: 150,
            height: 66,
            data: {
                text: "2027",
                font: FONTS.display,
                cardStyle: "cutout",
                textColor: "#fffbf4",
                bgColor: "#d94f70",
                fontSize: 34
            }
        },
        {
            id: "txt-mag-becoming",
            collection: "text",
            category: "Magazine Cutouts",
            title: "BECOMING Cutout",
            tags: ["becoming", "magazine", "cutout", "peach"],
            width: 196,
            height: 52,
            data: {
                text: "BECOMING",
                font: FONTS.display,
                cardStyle: "cutout",
                textColor: "#4e1a23",
                bgColor: "#f7c9b6",
                fontSize: 22
            }
        },
        {
            id: "txt-mag-romanticise",
            collection: "text",
            category: "Magazine Cutouts",
            title: "Romanticise Everything",
            tags: ["romanticise", "phrase", "script", "burgundy"],
            width: 230,
            height: 62,
            data: {
                text: "romanticise everything",
                font: FONTS.serif,
                cardStyle: "editorial",
                textColor: "#fffbf4",
                bgColor: "#6d2632",
                fontSize: 22
            }
        },
        {
            id: "txt-mag-glow",
            collection: "text",
            category: "Magazine Cutouts",
            title: "Glow & Grow",
            tags: ["glow", "grow", "orange", "peach", "cutout"],
            width: 185,
            height: 50,
            data: {
                text: "GLOW & GROW ✦",
                font: FONTS.sans,
                cardStyle: "cutout",
                textColor: "#fffbf4",
                bgColor: "#e07a47",
                fontSize: 16
            }
        }
    ];

    function makeSvgDataUrl(svg) {
        return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg.trim());
    }

    const AESTHETIC_PRINTS = {
        sunsetCoast: makeSvgDataUrl(`<svg viewBox="0 0 320 400" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f7b2a3"/><stop offset="45%" stop-color="#f68b71"/><stop offset="72%" stop-color="#d94f70"/><stop offset="100%" stop-color="#5c2739"/></linearGradient></defs><rect width="320" height="400" fill="url(#g1)"/><circle cx="160" cy="185" r="56" fill="#fff0c9" fill-opacity="0.9"/><circle cx="160" cy="185" r="82" fill="#ffd1a8" fill-opacity="0.28"/><path d="M0 245 Q80 232 160 244 T320 240 V400 H0 Z" fill="#4f2d42" fill-opacity="0.55"/><path d="M0 262 Q90 254 190 266 T320 260 V400 H0 Z" fill="#2c1724" fill-opacity="0.72"/><ellipse cx="160" cy="288" rx="44" ry="5" fill="#ffd5a8" fill-opacity="0.65"/><ellipse cx="160" cy="306" rx="28" ry="3.5" fill="#ffd5a8" fill-opacity="0.45"/><circle cx="62" cy="84" r="18" fill="#fff5e6" fill-opacity="0.16"/><circle cx="255" cy="112" r="26" fill="#fff5e6" fill-opacity="0.12"/></svg>`),

        parisArch: makeSvgDataUrl(`<svg viewBox="0 0 320 400" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g2" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fbe3d8"/><stop offset="55%" stop-color="#f0b6a8"/><stop offset="100%" stop-color="#c97d7e"/></linearGradient></defs><rect width="320" height="400" fill="url(#g2)"/><circle cx="220" cy="110" r="46" fill="#fff6eb" fill-opacity="0.68"/><path d="M148 310 L158 145 L162 145 L172 310 Z" fill="#6d2632" fill-opacity="0.45"/><path d="M142 250 H178 M146 210 H174" stroke="#6d2632" stroke-opacity="0.45" stroke-width="3"/><path d="M0 0 H320 V400 H0 Z M54 400 V190 A106 106 0 0 1 266 190 V400 Z" fill="#f7ebdd" fill-rule="evenodd"/><path d="M54 400 V190 A106 106 0 0 1 266 190 V400" fill="none" stroke="#d9c3aa" stroke-width="6"/><rect x="0" y="330" width="320" height="70" fill="#e6d1bc" fill-opacity="0.5"/></svg>`),

        coffeeFlatlay: makeSvgDataUrl(`<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g3" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f8ece0"/><stop offset="100%" stop-color="#e7cdb8"/></linearGradient></defs><rect width="400" height="300" fill="url(#g3)"/><rect x="36" y="44" width="185" height="218" rx="4" transform="rotate(-6 128 153)" fill="#fffdf9" stroke="#d8c4ae" stroke-width="2"/><line x1="60" y1="88" x2="188" y2="75" stroke="#c9b49f" stroke-width="3" stroke-linecap="round"/><line x1="64" y1="112" x2="178" y2="100" stroke="#c9b49f" stroke-width="3" stroke-linecap="round"/><line x1="68" y1="136" x2="184" y2="124" stroke="#c9b49f" stroke-width="3" stroke-linecap="round"/><circle cx="282" cy="158" r="68" fill="#fffbf4" stroke="#d9c6b0" stroke-width="3"/><circle cx="282" cy="158" r="52" fill="#8b5a3c"/><circle cx="282" cy="158" r="46" fill="#c68f63"/><path d="M266 154 C266 142 282 142 282 152 C282 142 298 142 298 154 C298 168 282 178 282 178 C282 178 266 168 266 154 Z" fill="#fff6eb" fill-opacity="0.88"/><circle cx="110" cy="230" r="24" fill="#d97a87" fill-opacity="0.72"/><circle cx="132" cy="242" r="18" fill="#f0a899" fill-opacity="0.8"/></svg>`),

        peonies: makeSvgDataUrl(`<svg viewBox="0 0 320 380" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g4" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fde8ea"/><stop offset="100%" stop-color="#f2c4cb"/></linearGradient></defs><rect width="320" height="380" fill="url(#g4)"/><path d="M160 360 C156 270 148 210 132 150 M160 360 C172 280 186 220 202 170" stroke="#4e6953" stroke-width="6" stroke-linecap="round"/><ellipse cx="118" cy="260" rx="38" ry="16" transform="rotate(-30 118 260)" fill="#5e7a62"/><ellipse cx="206" cy="248" rx="36" ry="15" transform="rotate(28 206 248)" fill="#4e6953"/><circle cx="132" cy="142" r="54" fill="#e88799"/><circle cx="114" cy="134" r="36" fill="#f5aab7"/><circle cx="144" cy="150" r="32" fill="#d94f70" fill-opacity="0.75"/><circle cx="132" cy="140" r="16" fill="#fff0c9"/><circle cx="205" cy="176" r="46" fill="#f2a2ae"/><circle cx="215" cy="166" r="28" fill="#fbd0d7"/><circle cx="196" cy="182" r="22" fill="#e06f85" fill-opacity="0.7"/><circle cx="206" cy="176" r="12" fill="#ffe7b3"/></svg>`),

        wellnessMorning: makeSvgDataUrl(`<svg viewBox="0 0 380 280" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g5" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fdf3e7"/><stop offset="100%" stop-color="#e5ebd9"/></linearGradient></defs><rect width="380" height="280" fill="url(#g5)"/><polygon points="0,0 160,0 280,280 60,280" fill="#fffbf0" fill-opacity="0.58"/><circle cx="290" cy="70" r="42" fill="#f6c28b" fill-opacity="0.45"/><rect x="52" y="196" width="276" height="32" rx="14" fill="#c99997" fill-opacity="0.75"/><rect x="52" y="196" width="276" height="10" rx="5" fill="#e2b7b5"/><circle cx="112" cy="122" r="28" fill="#5e7a62" fill-opacity="0.65"/><circle cx="146" cy="144" r="20" fill="#7c967e" fill-opacity="0.55"/></svg>`),

        creativeDesk: makeSvgDataUrl(`<svg viewBox="0 0 340 360" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g6" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f5e3d7"/><stop offset="100%" stop-color="#e6c4b2"/></linearGradient></defs><rect width="340" height="360" fill="url(#g6)"/><rect x="44" y="42" width="252" height="170" rx="10" fill="#fffbf4" stroke="#6d2632" stroke-width="4"/><rect x="60" y="58" width="220" height="138" rx="4" fill="#f8e7e2"/><circle cx="122" cy="120" r="32" fill="#e07a47" fill-opacity="0.68"/><circle cx="195" cy="134" r="40" fill="#d94f70" fill-opacity="0.55"/><rect x="84" y="244" width="172" height="86" rx="6" fill="#fffdf9" stroke="#ae8347" stroke-width="2"/><line x1="106" y1="274" x2="234" y2="274" stroke="#6d2632" stroke-width="3" stroke-linecap="round"/><line x1="106" y1="296" x2="196" y2="296" stroke="#ae8347" stroke-width="2.5" stroke-linecap="round"/></svg>`),

        champagneGlow: makeSvgDataUrl(`<svg viewBox="0 0 320 380" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g7" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#4e1a23"/><stop offset="55%" stop-color="#8b3446"/><stop offset="100%" stop-color="#d97268"/></linearGradient></defs><rect width="320" height="380" fill="url(#g7)"/><circle cx="72" cy="86" r="24" fill="#ffdca8" fill-opacity="0.25"/><circle cx="246" cy="118" r="34" fill="#ffbfa8" fill-opacity="0.22"/><circle cx="196" cy="70" r="14" fill="#fff3d6" fill-opacity="0.38"/><circle cx="104" cy="150" r="18" fill="#ffdca8" fill-opacity="0.2"/><path d="M108 150 L132 232 H102 L126 150 Z" fill="#fff6e0" fill-opacity="0.72"/><line x1="116" y1="232" x2="116" y2="306" stroke="#fff6e0" stroke-width="3.5"/><line x1="94" y1="306" x2="138" y2="306" stroke="#fff6e0" stroke-width="3.5"/><path d="M188 136 L212 222 H182 L206 136 Z" fill="#fff6e0" fill-opacity="0.82"/><line x1="196" y1="222" x2="196" y2="300" stroke="#fff6e0" stroke-width="3.5"/><line x1="174" y1="300" x2="218" y2="300" stroke="#fff6e0" stroke-width="3.5"/><circle cx="156" cy="108" r="4" fill="#fff6e0"/><circle cx="174" cy="90" r="3" fill="#fff6e0"/><circle cx="144" cy="82" r="2.5" fill="#fff6e0"/></svg>`),

        coastalDream: makeSvgDataUrl(`<svg viewBox="0 0 400 280" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g8" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fde2d2"/><stop offset="50%" stop-color="#f6b59c"/><stop offset="100%" stop-color="#87a6a2"/></linearGradient></defs><rect width="400" height="280" fill="url(#g8)"/><circle cx="305" cy="76" r="34" fill="#fff5df" fill-opacity="0.85"/><path d="M0 168 Q120 154 240 168 T400 162 V280 H0 Z" fill="#5e8784" fill-opacity="0.72"/><path d="M0 202 Q140 186 280 202 T400 196 V280 H0 Z" fill="#f3dcc7" fill-opacity="0.92"/><path d="M0 202 Q140 186 280 202 T400 196" fill="none" stroke="#fffbf4" stroke-width="4"/></svg>`)
    };

    global.VB_PRINTS = AESTHETIC_PRINTS;

    global.VB_LIBRARY = {
        affirmations: AFFIRMATIONS,
        stickers: STICKERS,
        scrapbook: SCRAPBOOK,
        text: TEXT_ELEMENTS,
        all: [...AFFIRMATIONS, ...STICKERS, ...SCRAPBOOK, ...TEXT_ELEMENTS]
    };
})(window);
