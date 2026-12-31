/* =================================================
   THE KEEPSAKE STUDIO — VISION BOARD STUDIO ENGINE
   Independent client-side state, canvas & export
================================================= */

(function () {
    "use strict";

    const STORAGE_KEY = "keepsakeVisionBoard";
    const FAVORITES_KEY = "keepsakeVisionBoardFavorites";
    const BOARD_W = 1040;
    const BOARD_H = 740;

    const THEME_COLORS = {
        vintage:    { bg: "#f6ecdc", surface: "#fffbf4", ink: "#352723", accent: "#6d2632", border: "#dccab0" },
        dreamy:     { bg: "#f9eff0", surface: "#fffafb", ink: "#473238", accent: "#b86f7c", border: "#ebd5d8" },
        minimalist: { bg: "#f7f5f2", surface: "#ffffff", ink: "#22201e", accent: "#2f2d2a", border: "#e2ded8" },
        academia:   { bg: "#261e1a", surface: "#332823", ink: "#f2e8d9", accent: "#c99e5b", border: "#4d3d35" },
        pinterest:  { bg: "#f3ece4", surface: "#fdfaf6", ink: "#382b24", accent: "#a65744", border: "#e3d5c5" }
    };

    const GUIDED_CATEGORIES = [
        { label: "Academics",       prompt: "Focus, curiosity & milestones...",   tilt: -1.6, accent: "#4e6953", motif: "book" },
        { label: "Career",          prompt: "Meaningful work & growth...",       tilt: 1.2,  accent: "#6d2632", motif: "spark" },
        { label: "Health",          prompt: "Movement, rest & nourishment...",   tilt: -1.1, accent: "#4e6953", motif: "leaf" },
        { label: "Relationships",   prompt: "Warmth, presence & love...",        tilt: 1.8,  accent: "#b85c6e", motif: "heart" },
        { label: "Travel",          prompt: "Places to see & wonder...",         tilt: 1.4,  accent: "#ae8347", motif: "sun" },
        { label: "Lifestyle",       prompt: "Slow mornings & home...",           tilt: -1.5, accent: "#a65744", motif: "cup" },
        { label: "Personal Growth", prompt: "Habits & quiet confidence...",      tilt: 1.1,  accent: "#6d2632", motif: "moon" },
        { label: "Finances",        prompt: "Stewardship & abundance...",        tilt: -1.3, accent: "#ae8347", motif: "gem" }
    ];

    function getZoneMotifSvg(motif, accent) {
        const c = accent || "#6d2632";
        const motifs = {
            book:  `<svg viewBox="0 0 180 100" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="180" height="100" fill="#f6e7de"/><circle cx="140" cy="26" r="16" fill="#e9c87b" fill-opacity="0.55"/><path d="M40 32C58 26 74 28 90 38C106 28 122 26 140 32V78C122 72 106 74 90 84C74 74 58 72 40 78V32Z" fill="#fffbf4" stroke="${c}" stroke-width="2.2"/><line x1="90" y1="38" x2="90" y2="84" stroke="${c}" stroke-width="1.8"/></svg>`,
            spark: `<svg viewBox="0 0 180 100" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="180" height="100" fill="#f7e3e0"/><path d="M90 16L98 42L124 50L98 58L90 84L82 58L56 50L82 42L90 16Z" fill="${c}" fill-opacity="0.82"/><circle cx="42" cy="30" r="5" fill="#ae8347"/><circle cx="138" cy="70" r="6" fill="#ae8347" fill-opacity="0.7"/></svg>`,
            leaf:  `<svg viewBox="0 0 180 100" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="180" height="100" fill="#edf2eb"/><path d="M46 82C62 46 96 22 136 22C132 58 106 82 46 82Z" fill="${c}" fill-opacity="0.68"/><path d="M46 82C74 62 102 44 136 22" stroke="#352723" stroke-width="1.8" stroke-linecap="round"/></svg>`,
            heart: `<svg viewBox="0 0 180 100" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="180" height="100" fill="#f9e6e8"/><path d="M90 78C90 78 56 56 56 36C56 25 65 18 75 18C82 18 87 22 90 27C93 22 98 18 105 18C115 18 124 25 124 36C124 56 90 78 90 78Z" fill="${c}" fill-opacity="0.8"/></svg>`,
            sun:   `<svg viewBox="0 0 180 100" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="180" height="100" fill="#faebdc"/><circle cx="90" cy="46" r="20" fill="${c}" fill-opacity="0.78"/><path d="M0 78Q45 64 90 76T180 72V100H0Z" fill="#c99997" fill-opacity="0.45"/></svg>`,
            cup:   `<svg viewBox="0 0 180 100" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="180" height="100" fill="#f6e9e1"/><rect x="64" y="42" width="44" height="36" rx="7" fill="#fffbf4" stroke="${c}" stroke-width="2.2"/><path d="M108 49H114C118 49 121 52 121 56C121 60 118 63 114 63H108" stroke="${c}" stroke-width="2.2"/><path d="M78 30C76 25 81 22 79 18 M92 30C90 25 95 22 93 18" stroke="#ae8347" stroke-width="1.8" stroke-linecap="round"/></svg>`,
            moon:  `<svg viewBox="0 0 180 100" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="180" height="100" fill="#f3e6e4"/><path d="M96 22C78 24 66 40 70 57C74 74 91 84 108 79C94 76 84 65 83 51C82 38 87 28 96 22Z" fill="${c}" fill-opacity="0.82"/><circle cx="122" cy="36" r="3" fill="#ae8347"/></svg>`,
            gem:   `<svg viewBox="0 0 180 100" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="180" height="100" fill="#f7eedc"/><polygon points="90,18 124,42 90,82 56,42" fill="${c}" fill-opacity="0.72" stroke="#6b4e1e" stroke-width="1.8"/><line x1="56" y1="42" x2="124" y2="42" stroke="#fffbf4" stroke-width="1.5"/></svg>`
        };
        return motifs[motif] || motifs.spark;
    }

    // DOM refs
    const landingEl = document.getElementById("vbLanding");
    const studioEl = document.getElementById("vbStudio");
    const resumeBanner = document.getElementById("vbResumeBanner");
    const resumeBtn = document.getElementById("vbResumeBtn");
    const setupTitleInput = document.getElementById("vbSetupTitle");
    const startBtn = document.getElementById("vbStartBtn");
    const backToSetupBtn = document.getElementById("vbBackToSetupBtn");

    const boardTitleInput = document.getElementById("vbBoardTitleInput");
    const themeSelect = document.getElementById("vbThemeSelect");
    const undoBtn = document.getElementById("vbUndoBtn");
    const redoBtn = document.getElementById("vbRedoBtn");
    const photoUploadInput = document.getElementById("vbPhotoUpload");
    const surpriseBtn = document.getElementById("vbSurpriseBtn");
    const exportPngBtn = document.getElementById("vbExportPngBtn");
    const exportPdfBtn = document.getElementById("vbExportPdfBtn");
    const autosaveStatus = document.getElementById("vbAutosaveStatus");

    const searchInput = document.getElementById("vbSearchInput");
    const tabBtns = document.querySelectorAll(".vb-tab");
    const categoryPillsEl = document.getElementById("vbCategoryPills");
    const libraryGridEl = document.getElementById("vbLibraryGrid");

    const inspectorEl = document.getElementById("vbInspector");
    const inspectorTitleEl = document.getElementById("vbInspectorTitle");
    const textControlsEl = document.getElementById("vbTextControls");
    const tintControlsEl = document.getElementById("vbTintControls");
    const photoControlsEl = document.getElementById("vbPhotoControls");
    const replacePhotoInput = document.getElementById("vbReplacePhotoInput");
    const photoFrameSelect = document.getElementById("vbPhotoFrameSelect");
    const editLabelInput = document.getElementById("vbEditLabelInput");
    const editTextInput = document.getElementById("vbEditTextInput");
    const fontSelect = document.getElementById("vbFontSelect");
    const cardStyleSelect = document.getElementById("vbCardStyleSelect");
    const textColorInput = document.getElementById("vbTextColorInput");
    const bgColorInput = document.getElementById("vbBgColorInput");
    const accentColorInput = document.getElementById("vbAccentColorInput");
    const opacityInput = document.getElementById("vbOpacityInput");
    const layerBackBtn = document.getElementById("vbLayerBackBtn");
    const layerFwdBtn = document.getElementById("vbLayerFwdBtn");
    const duplicateBtn = document.getElementById("vbDuplicateBtn");
    const deleteBtn = document.getElementById("vbDeleteBtn");

    const viewportEl = document.getElementById("vbCanvasViewport");
    const stageEl = document.getElementById("vbCanvasStage");
    const boardEl = document.getElementById("vbBoard");
    const boardBadgeEl = document.getElementById("vbBoardBadge");
    const boardHeadingEl = document.getElementById("vbBoardHeading");
    const boardItemsEl = document.getElementById("vbBoardItems");

    // App State
    let setupConfig = {
        mode: "2027",
        theme: "vintage",
        template: "guided"
    };

    let boardState = {
        mode: "2027",
        title: "My 2027 Vision Board",
        theme: "vintage",
        items: []
    };

    let selectedId = null;
    let activeCollection = "affirmations";
    let activeCategory = "All";
    let searchQuery = "";
    let favorites = loadFavorites();
    let undoStack = [];
    let redoStack = [];
    let canvasScale = 1;
    let interaction = null;

    // =================================================
    // INITIALIZATION & SETUP FLOW
    // =================================================

    function init() {
        checkSavedBoard();
        bindSetupEvents();
        bindToolbarEvents();
        bindLibraryEvents();
        bindInspectorEvents();
        bindCanvasEvents();
        updateCanvasScale();
        window.addEventListener("resize", updateCanvasScale);
        renderLibrary();
    }

    function checkSavedBoard() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (parsed && Array.isArray(parsed.items)) {
                    resumeBanner.hidden = false;
                }
            }
        } catch (err) {
            // Ignore malformed storage
        }
    }

    function bindSetupEvents() {
        document.querySelectorAll("[data-vb-mode]").forEach(btn => {
            btn.addEventListener("click", () => {
                document.querySelectorAll("[data-vb-mode]").forEach(b => b.classList.remove("is-selected"));
                btn.classList.add("is-selected");
                setupConfig.mode = btn.dataset.vbMode;
                if (setupTitleInput.value === "My 2027 Vision Board" || setupTitleInput.value === "My Anytime Vision Board") {
                    setupTitleInput.value = setupConfig.mode === "2027" ? "My 2027 Vision Board" : "My Anytime Vision Board";
                }
            });
        });

        document.querySelectorAll("[data-vb-theme-choice]").forEach(btn => {
            btn.addEventListener("click", () => {
                document.querySelectorAll("[data-vb-theme-choice]").forEach(b => b.classList.remove("is-selected"));
                btn.classList.add("is-selected");
                setupConfig.theme = btn.dataset.vbThemeChoice;
                document.body.setAttribute("data-vb-theme", setupConfig.theme);
            });
        });

        document.querySelectorAll("[data-vb-template]").forEach(btn => {
            btn.addEventListener("click", () => {
                document.querySelectorAll("[data-vb-template]").forEach(b => b.classList.remove("is-selected"));
                btn.classList.add("is-selected");
                setupConfig.template = btn.dataset.vbTemplate;
            });
        });

        startBtn.addEventListener("click", () => {
            const title = setupTitleInput.value.trim() || (setupConfig.mode === "2027" ? "My 2027 Vision Board" : "My Anytime Vision Board");
            boardState = {
                mode: setupConfig.mode,
                title,
                theme: setupConfig.theme,
                items: buildTemplateItems(setupConfig.template)
            };
            undoStack = [];
            redoStack = [];
            selectedId = null;
            saveBoard();
            openStudio();
        });

        resumeBtn.addEventListener("click", () => {
            try {
                const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
                if (saved && Array.isArray(saved.items)) {
                    boardState = saved;
                    undoStack = [];
                    redoStack = [];
                    selectedId = null;
                    openStudio();
                }
            } catch (err) {
                // Fallback to fresh
            }
        });

        backToSetupBtn.addEventListener("click", () => {
            studioEl.hidden = true;
            landingEl.hidden = false;
            checkSavedBoard();
        });
    }

    function buildTemplateItems(templateName) {
        const P = window.VB_PRINTS || {};
        const libAll = window.VB_LIBRARY?.all || [];
        const findLib = id => libAll.find(i => i.id === id);

        let z = 1;
        const makePhoto = (title, src, x, y, w, h, rot, frameStyle) => ({
            id: createId("photo"),
            type: "photo",
            title,
            x,
            y,
            width: w,
            height: h,
            rotation: rot,
            zIndex: z++,
            opacity: 1,
            data: { src, frameStyle: frameStyle || "clean" }
        });

        const makeText = (title, text, x, y, w, h, rot, opts) => ({
            id: createId("text"),
            type: "text",
            title,
            x,
            y,
            width: w,
            height: h,
            rotation: rot,
            zIndex: z++,
            opacity: 1,
            data: {
                text,
                font: opts.font || "'Cormorant Garamond', Georgia, serif",
                cardStyle: opts.cardStyle || "cutout",
                textColor: opts.textColor || "#fffbf4",
                bgColor: opts.bgColor || "#6d2632",
                fontSize: opts.fontSize || 16
            }
        });

        const makeSticker = (libId, x, y, rot, wOverride, hOverride) => {
            const src = findLib(libId);
            if (!src) return null;
            return {
                id: createId("svg"),
                type: "svg",
                title: src.title,
                x,
                y,
                width: wOverride || src.width,
                height: hOverride || src.height,
                rotation: rot,
                zIndex: z++,
                opacity: src.data.opacity ?? 1,
                data: JSON.parse(JSON.stringify(src.data))
            };
        };

        if (templateName !== "guided") {
            // Freeform starter mini-collage so canvas feels inspiring immediately
            return [
                makePhoto("Sunset Coast", P.sunsetCoast, 85, 115, 250, 310, -4, "polaroid"),
                makePhoto("Morning Ritual", P.coffeeFlatlay, 300, 185, 290, 220, 3, "clean"),
                makePhoto("Peonies", P.peonies, 620, 110, 235, 285, -2.5, "rounded"),
                makeText("Year Cutout", setupConfig.mode === "2027" ? "2027" : "DREAM LIFE", 455, 105, 165, 68, -3, {
                    font: "'Playfair Display', Georgia, serif",
                    cardStyle: "cutout",
                    textColor: "#fffbf4",
                    bgColor: "#d94f70",
                    fontSize: 32
                }),
                makeText("Headline", "romanticise everything", 360, 445, 260, 62, 1.5, {
                    font: "'Cormorant Garamond', Georgia, serif",
                    cardStyle: "editorial",
                    textColor: "#4e1a23",
                    bgColor: "#fffbf4",
                    fontSize: 23
                }),
                makeSticker("scr-washi-1", 145, 102, -12, 130, 32),
                makeSticker("stk-sparkles-1", 790, 92, 8, 72, 72)
            ].filter(Boolean);
        }

        // GUIDED COLLAGE: Dense, overlapping Pinterest-inspired composition (75-85% photos)
        const items = [
            // Layer 1: Large overlapping editorial & Polaroid photographs
            makePhoto("Parisian Morning", P.parisArch, 28, 66, 235, 295, -3.5, "clean"),
            makePhoto("Coffee & Journal", P.coffeeFlatlay, 240, 72, 285, 215, 2, "clean"),
            makePhoto("Blooming Peonies", P.peonies, 505, 58, 225, 275, -2, "polaroid"),
            makePhoto("Coastal Sunset", P.sunsetCoast, 715, 74, 295, 340, 3, "clean"),

            makePhoto("Creative Studio", P.creativeDesk, 42, 345, 265, 285, 2.5, "polaroid"),
            makePhoto("Wellness Morning", P.wellnessMorning, 282, 275, 295, 220, -1.5, "rounded"),
            makePhoto("Celebration Glow", P.champagneGlow, 558, 325, 225, 275, 3.5, "clean"),
            makePhoto("Coastal Dream", P.coastalDream, 748, 395, 268, 215, -2.5, "polaroid"),
            makePhoto("Golden Horizon", P.sunsetCoast, 295, 485, 270, 225, 1.5, "clean"),

            // Layer 2: Magazine typography & bold collage cutouts
            makeText("2027 Cutout", setupConfig.mode === "2027" ? "2027" : "2027+", 432, 178, 156, 68, -4, {
                font: "'Playfair Display', Georgia, serif",
                cardStyle: "cutout",
                textColor: "#fffbf4",
                bgColor: "#d94f70",
                fontSize: 34
            }),
            makeText("Romanticise", "romanticise everything", 332, 382, 248, 56, 1.2, {
                font: "'Cormorant Garamond', Georgia, serif",
                cardStyle: "editorial",
                textColor: "#fffbf4",
                bgColor: "#6d2632",
                fontSize: 21
            }),
            makeText("Becoming", "BECOMING", 615, 258, 175, 48, -2, {
                font: "'Playfair Display', Georgia, serif",
                cardStyle: "cutout",
                textColor: "#4e1a23",
                bgColor: "#f7c9b6",
                fontSize: 20
            }),
            makeText("Glow & Grow", "GLOW & GROW ✦", 62, 622, 190, 48, -1.5, {
                font: "'DM Sans', sans-serif",
                cardStyle: "cutout",
                textColor: "#fffbf4",
                bgColor: "#e07a47",
                fontSize: 15
            }),
            makeText("Handwritten Note", "soft mornings, bold dreams & peaceful days ♡", 575, 608, 255, 76, 1.8, {
                font: "'Caveat', cursive",
                cardStyle: "handwritten",
                textColor: "#4e1a23",
                bgColor: "#fffaf0",
                fontSize: 20
            }),

            // Layer 3: Editable Category Labels incorporated organically into the collage
            makeText("Label: Travel", "✦ TRAVEL", 172, 298, 108, 34, -3, {
                font: "'DM Sans', sans-serif",
                cardStyle: "cutout",
                textColor: "#fffbf4",
                bgColor: "#4e6953",
                fontSize: 11.5
            }),
            makeText("Label: Academics", "ACADEMICS", 392, 92, 115, 32, 2.5, {
                font: "'Courier Prime', monospace",
                cardStyle: "typewriter",
                textColor: "#352723",
                bgColor: "#efe2c8",
                fontSize: 11.5
            }),
            makeText("Label: Love", "LOVE & JOY ♡", 522, 64, 124, 32, -2, {
                font: "'DM Sans', sans-serif",
                cardStyle: "cutout",
                textColor: "#fffbf4",
                bgColor: "#b85c6e",
                fontSize: 11.5
            }),
            makeText("Label: Career", "CAREER", 54, 355, 102, 32, -4, {
                font: "'DM Sans', sans-serif",
                cardStyle: "cutout",
                textColor: "#fffbf4",
                bgColor: "#6d2632",
                fontSize: 11.5
            }),
            makeText("Label: Health", "HEALTH", 302, 280, 98, 32, 2, {
                font: "'DM Sans', sans-serif",
                cardStyle: "cutout",
                textColor: "#352723",
                bgColor: "#d9e6d5",
                fontSize: 11.5
            }),
            makeText("Label: Finances", "ABUNDANCE", 772, 360, 118, 32, 3, {
                font: "'Courier Prime', monospace",
                cardStyle: "typewriter",
                textColor: "#352723",
                bgColor: "#fffbf4",
                fontSize: 11.5
            }),
            makeText("Label: Lifestyle", "LIFESTYLE", 796, 595, 114, 32, -2, {
                font: "'DM Sans', sans-serif",
                cardStyle: "cutout",
                textColor: "#fffbf4",
                bgColor: "#ae8347",
                fontSize: 11.5
            }),
            makeText("Label: Growth", "GROWTH", 435, 650, 104, 32, 1.5, {
                font: "'DM Sans', sans-serif",
                cardStyle: "cutout",
                textColor: "#fffbf4",
                bgColor: "#d94f70",
                fontSize: 11.5
            }),

            // Layer 4: Decorative Washi Tape, Stickers, Flowers, Bows, Stars & Stamp
            makeSticker("scr-washi-1", 102, 54, -14, 130, 32),
            makeSticker("scr-washi-2", 795, 64, 18, 130, 30),
            makeSticker("stk-bow-1", 672, 46, 10, 76, 60),
            makeSticker("stk-flower-1", 218, 560, -8, 72, 72),
            makeSticker("stk-butterfly-1", 495, 298, 12, 74, 66),
            makeSticker("stk-sparkles-1", 936, 330, 0, 68, 68),
            makeSticker("scr-stamp-1", 914, 596, 7, 82, 96)
        ];

        return items.filter(Boolean);
    }

    function openStudio() {
        landingEl.hidden = true;
        studioEl.hidden = false;
        syncBoardMetaUI();
        renderBoard();
        renderLibrary();
        updateCanvasScale();
        updateHistoryButtons();
    }

    function syncBoardMetaUI() {
        boardTitleInput.value = boardState.title;
        themeSelect.value = boardState.theme;
        boardHeadingEl.textContent = boardState.title;
        boardBadgeEl.textContent = boardState.mode === "2027" ? "2027 VISION BOARD" : "ANYTIME VISION BOARD";
        boardEl.setAttribute("data-vb-theme", boardState.theme);
        document.body.setAttribute("data-vb-theme", boardState.theme);
    }

    // =================================================
    // TOOLBAR & HISTORY
    // =================================================

    function bindToolbarEvents() {
        boardTitleInput.addEventListener("input", () => {
            boardState.title = boardTitleInput.value.trim() || "Untitled Vision Board";
            boardHeadingEl.textContent = boardState.title;
            saveBoard();
        });

        themeSelect.addEventListener("change", () => {
            pushUndo();
            boardState.theme = themeSelect.value;
            syncBoardMetaUI();
            renderLibrary();
            saveBoard();
        });

        undoBtn.addEventListener("click", undo);
        redoBtn.addEventListener("click", redo);

        photoUploadInput.addEventListener("change", handlePhotoUpload);

        surpriseBtn.addEventListener("click", () => {
            const pool = [...window.VB_LIBRARY.affirmations, ...window.VB_LIBRARY.stickers];
            const pick = pool[Math.floor(Math.random() * pool.length)];
            addLibraryElement(pick);
        });

        exportPngBtn.addEventListener("click", exportAsPng);
        exportPdfBtn.addEventListener("click", () => {
            selectItem(null);
            window.print();
        });
    }

    function pushUndo() {
        undoStack.push(JSON.stringify(boardState));
        if (undoStack.length > 40) undoStack.shift();
        redoStack = [];
        updateHistoryButtons();
    }

    function undo() {
        if (!undoStack.length) return;
        redoStack.push(JSON.stringify(boardState));
        boardState = JSON.parse(undoStack.pop());
        selectedId = null;
        syncBoardMetaUI();
        renderBoard();
        saveBoard();
        updateHistoryButtons();
    }

    function redo() {
        if (!redoStack.length) return;
        undoStack.push(JSON.stringify(boardState));
        boardState = JSON.parse(redoStack.pop());
        selectedId = null;
        syncBoardMetaUI();
        renderBoard();
        saveBoard();
        updateHistoryButtons();
    }

    function updateHistoryButtons() {
        undoBtn.disabled = undoStack.length === 0;
        redoBtn.disabled = redoStack.length === 0;
    }

    // =================================================
    // PHOTO UPLOAD (CLIENT-SIDE RESIZING)
    // =================================================

    function handlePhotoUpload(e) {
        const files = Array.from(e.target.files || []);
        if (!files.length) return;

        files.forEach(file => {
            if (!file.type.startsWith("image/")) return;
            const reader = new FileReader();
            reader.onload = () => {
                resizeImage(reader.result, 900, 0.84, dataUrl => {
                    pushUndo();
                    const item = {
                        id: createId("photo"),
                        type: "photo",
                        title: "Uploaded Photo",
                        x: 180 + Math.round(Math.random() * 120),
                        y: 140 + Math.round(Math.random() * 100),
                        width: 210,
                        height: 240,
                        rotation: Math.round((Math.random() - 0.5) * 8),
                        zIndex: getNextZIndex(),
                        opacity: 1,
                        data: { src: dataUrl }
                    };
                    boardState.items.push(item);
                    selectedId = item.id;
                    renderBoard();
                    saveBoard();
                });
            };
            reader.readAsDataURL(file);
        });

        e.target.value = "";
    }

    function resizeImage(dataUrl, maxDim, quality, cb) {
        const img = new Image();
        img.onload = () => {
            let { width, height } = img;
            if (width > maxDim || height > maxDim) {
                const ratio = Math.min(maxDim / width, maxDim / height);
                width = Math.round(width * ratio);
                height = Math.round(height * ratio);
            }
            const canvas = document.createElement("canvas");
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext("2d");
            ctx.drawImage(img, 0, 0, width, height);
            cb(canvas.toDataURL("image/jpeg", quality));
        };
        img.src = dataUrl;
    }

    // =================================================
    // CREATIVE ELEMENTS LIBRARY UI
    // =================================================

    function bindLibraryEvents() {
        searchInput.addEventListener("input", () => {
            searchQuery = searchInput.value.trim().toLowerCase();
            renderLibrary();
        });

        tabBtns.forEach(btn => {
            btn.addEventListener("click", () => {
                tabBtns.forEach(t => {
                    t.classList.remove("is-active");
                    t.setAttribute("aria-selected", "false");
                });
                btn.classList.add("is-active");
                btn.setAttribute("aria-selected", "true");
                activeCollection = btn.dataset.collection;
                activeCategory = "All";
                renderLibrary();
            });
        });
    }

    function getLibraryItemsForCollection() {
        const lib = window.VB_LIBRARY;
        if (activeCollection === "favorites") {
            return lib.all.filter(item => favorites.includes(item.id));
        }
        return lib[activeCollection] || [];
    }

    function renderLibrary() {
        const baseItems = getLibraryItemsForCollection();

        // Render category pills
        const categories = ["All", ...new Set(baseItems.map(i => i.category))];
        if (!categories.includes(activeCategory)) activeCategory = "All";

        categoryPillsEl.innerHTML = "";
        categories.forEach(cat => {
            const pill = document.createElement("button");
            pill.type = "button";
            pill.className = "vb-pill" + (cat === activeCategory ? " is-active" : "");
            pill.textContent = cat;
            pill.addEventListener("click", () => {
                activeCategory = cat;
                renderLibrary();
            });
            categoryPillsEl.appendChild(pill);
        });

        // Filter items
        const filtered = baseItems.filter(item => {
            const catMatch = activeCategory === "All" || item.category === activeCategory;
            if (!catMatch) return false;
            if (!searchQuery) return true;
            const hay = `${item.title} ${item.category} ${(item.tags || []).join(" ")} ${item.data?.text || ""}`.toLowerCase();
            return hay.includes(searchQuery);
        });

        libraryGridEl.innerHTML = "";
        if (!filtered.length) {
            const empty = document.createElement("p");
            empty.className = "vb-empty-state";
            empty.textContent = activeCollection === "favorites"
                ? "Star ☆ any element to save it to your favourites."
                : "No matching elements found.";
            libraryGridEl.appendChild(empty);
            return;
        }

        filtered.forEach(item => {
            const card = document.createElement("div");
            card.className = "vb-lib-card";
            card.setAttribute("role", "button");
            card.setAttribute("tabindex", "0");
            card.setAttribute("draggable", "true");
            card.title = `Click or drag "${item.title}" onto board`;

            const preview = document.createElement("div");
            preview.className = "vb-lib-preview";

            if (item.data.svg) {
                preview.innerHTML = item.data.svg.replaceAll("{COLOR}", item.data.accentColor || "#6d2632");
            } else {
                const aff = document.createElement("div");
                const styleClass = item.data.cardStyle ? `is-${item.data.cardStyle}` : "";
                aff.className = `vb-lib-aff-preview ${styleClass}`.trim();
                aff.style.fontFamily = item.data.font;
                if (item.data.bgColor && item.data.cardStyle !== "plain") {
                    aff.style.backgroundColor = item.data.bgColor;
                }
                if (item.data.textColor) {
                    aff.style.color = item.data.textColor;
                }
                aff.textContent = item.data.text;
                preview.appendChild(aff);
            }

            const meta = document.createElement("div");
            meta.className = "vb-lib-meta";

            const titleSpan = document.createElement("span");
            titleSpan.textContent = item.title;

            const favBtn = document.createElement("button");
            favBtn.type = "button";
            const isFav = favorites.includes(item.id);
            favBtn.className = "vb-fav-btn" + (isFav ? " is-fav" : "");
            favBtn.textContent = isFav ? "★" : "☆";
            favBtn.title = isFav ? "Remove from favourites" : "Add to favourites";
            favBtn.addEventListener("click", e => {
                e.stopPropagation();
                toggleFavorite(item.id);
            });

            meta.appendChild(titleSpan);
            card.appendChild(favBtn);
            card.appendChild(preview);
            card.appendChild(meta);

            card.addEventListener("dragstart", e => {
                if (e.dataTransfer) {
                    e.dataTransfer.setData("text/plain", item.id);
                    e.dataTransfer.effectAllowed = "copy";
                }
            });

            card.addEventListener("click", () => addLibraryElement(item));
            card.addEventListener("keydown", e => {
                if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    addLibraryElement(item);
                }
            });

            libraryGridEl.appendChild(card);
        });
    }

    function addLibraryElement(libItem, dropPos) {
        pushUndo();
        const step = boardState.items.length % 5;
        const offsetX = (step - 2) * 34;
        const offsetY = ((boardState.items.length % 4) - 1.5) * 28;
        const type = libItem.data.svg ? "svg" : "text";
        const x = dropPos
            ? Math.max(12, Math.min(BOARD_W - libItem.width - 12, Math.round(dropPos.x - libItem.width / 2)))
            : Math.round((BOARD_W - libItem.width) / 2 + offsetX);
        const y = dropPos
            ? Math.max(70, Math.min(BOARD_H - libItem.height - 12, Math.round(dropPos.y - libItem.height / 2)))
            : Math.round((BOARD_H - libItem.height) / 2 + offsetY);

        const newItem = {
            id: createId(type),
            type,
            title: libItem.title,
            x,
            y,
            width: libItem.width,
            height: libItem.height,
            rotation: 0,
            zIndex: getNextZIndex(),
            opacity: libItem.data.opacity ?? 1,
            data: JSON.parse(JSON.stringify(libItem.data))
        };
        boardState.items.push(newItem);
        selectedId = newItem.id;
        renderBoard();
        saveBoard();
    }

    function toggleFavorite(id) {
        if (favorites.includes(id)) {
            favorites = favorites.filter(f => f !== id);
        } else {
            favorites.push(id);
        }
        localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
        renderLibrary();
    }

    function loadFavorites() {
        try {
            return JSON.parse(localStorage.getItem(FAVORITES_KEY) || "[]");
        } catch {
            return [];
        }
    }

    // =================================================
    // CANVAS RENDERING & DIRECT MANIPULATION
    // =================================================

    function renderBoard() {
        boardItemsEl.innerHTML = "";
        const sorted = [...boardState.items].sort((a, b) => a.zIndex - b.zIndex);

        sorted.forEach(item => {
            const el = document.createElement("div");
            el.className = "vb-item" + (item.id === selectedId ? " is-selected" : "");
            el.dataset.id = item.id;
            el.style.left = `${item.x}px`;
            el.style.top = `${item.y}px`;
            el.style.width = `${item.width}px`;
            el.style.height = `${item.height}px`;
            el.style.zIndex = String(item.zIndex);
            el.style.opacity = String(item.opacity ?? 1);
            el.style.transform = `rotate(${item.rotation || 0}deg)`;

            const inner = document.createElement("div");
            inner.className = "vb-item-inner";

            if (item.type === "photo") {
                const frame = item.data.frameStyle || "polaroid";
                inner.classList.add("vb-item-photo", `vb-frame-${frame}`);
                const img = document.createElement("img");
                img.src = item.data.src;
                img.alt = item.title || "Vision board photo";
                img.draggable = false;
                inner.appendChild(img);
            } else if (item.type === "svg") {
                inner.classList.add("vb-item-svg");
                inner.innerHTML = item.data.svg.replaceAll("{COLOR}", item.data.accentColor || "#6d2632");
            } else if (item.type === "zone") {
                const zone = document.createElement("div");
                zone.className = "vb-template-zone";
                if (item.data.bgColor) zone.style.backgroundColor = item.data.bgColor;

                const tape = document.createElement("span");
                tape.className = "vb-zone-tape";

                const lbl = document.createElement("span");
                lbl.className = "vb-template-zone-label";
                lbl.textContent = item.data.label || item.title;

                const slot = document.createElement("div");
                slot.className = "vb-zone-photo-slot";
                slot.innerHTML = getZoneMotifSvg(item.data.motif, item.data.accentColor);

                const txt = document.createElement("p");
                txt.className = "vb-template-zone-text";
                txt.style.fontFamily = item.data.font;
                txt.style.color = item.data.textColor;
                txt.style.fontSize = `${item.data.fontSize || 16}px`;
                txt.textContent = item.data.text;

                zone.appendChild(tape);
                zone.appendChild(lbl);
                zone.appendChild(slot);
                zone.appendChild(txt);
                inner.appendChild(zone);
            } else {
                const card = document.createElement("div");
                card.className = `vb-item-card vb-style-${item.data.cardStyle || "editorial"}`;
                card.style.fontFamily = item.data.font;
                card.style.color = item.data.textColor;
                card.style.backgroundColor = item.data.bgColor;
                card.style.fontSize = `${item.data.fontSize || 16}px`;
                card.textContent = item.data.text;
                inner.appendChild(card);
            }

            el.appendChild(inner);

            if (item.id === selectedId) {
                ["nw", "ne", "sw", "se", "rotate"].forEach(handleType => {
                    const h = document.createElement("span");
                    h.className = `vb-handle vb-handle-${handleType}`;
                    h.dataset.handle = handleType;
                    el.appendChild(h);
                });
            }

            el.addEventListener("pointerdown", e => onItemPointerDown(e, item.id));
            el.addEventListener("dblclick", e => {
                e.stopPropagation();
                if (item.type === "text" || item.type === "zone") {
                    editTextInput.focus();
                    editTextInput.select();
                }
            });

            boardItemsEl.appendChild(el);
        });

        updateInspector();
    }

    function bindCanvasEvents() {
        boardEl.addEventListener("pointerdown", e => {
            if (e.target === boardEl || e.target === boardItemsEl) {
                selectItem(null);
            }
        });

        viewportEl.addEventListener("dragover", e => {
            e.preventDefault();
            if (e.dataTransfer) e.dataTransfer.dropEffect = "copy";
            viewportEl.classList.add("is-drag-over");
        });

        viewportEl.addEventListener("dragleave", e => {
            if (!viewportEl.contains(e.relatedTarget)) {
                viewportEl.classList.remove("is-drag-over");
            }
        });

        viewportEl.addEventListener("drop", e => {
            e.preventDefault();
            viewportEl.classList.remove("is-drag-over");
            const itemId = e.dataTransfer?.getData("text/plain");
            if (!itemId) return;
            const libItem = window.VB_LIBRARY.all.find(i => i.id === itemId);
            if (!libItem) return;
            const rect = boardEl.getBoundingClientRect();
            const dropX = (e.clientX - rect.left) / canvasScale;
            const dropY = (e.clientY - rect.top) / canvasScale;
            addLibraryElement(libItem, { x: dropX, y: dropY });
        });

        window.addEventListener("pointermove", onPointerMove);
        window.addEventListener("pointerup", onPointerUp);

        document.addEventListener("keydown", e => {
            const tag = document.activeElement?.tagName;
            if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
                e.preventDefault();
                if (e.shiftKey) redo();
                else undo();
                return;
            }
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "y") {
                e.preventDefault();
                redo();
                return;
            }
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "d" && selectedId) {
                e.preventDefault();
                duplicateSelected();
                return;
            }
            if ((e.key === "Delete" || e.key === "Backspace") && selectedId) {
                e.preventDefault();
                deleteSelected();
            } else if (e.key === "Escape" && selectedId) {
                selectItem(null);
            }
        });
    }

    function onItemPointerDown(e, id) {
        e.stopPropagation();
        if (selectedId !== id) {
            selectItem(id);
        }
        const item = getSelectedItem();
        if (!item) return;

        const handle = e.target.dataset?.handle;
        pushUndo();

        const rect = boardEl.getBoundingClientRect();
        const centerX = rect.left + (item.x + item.width / 2) * canvasScale;
        const centerY = rect.top + (item.y + item.height / 2) * canvasScale;

        interaction = {
            mode: handle ? (handle === "rotate" ? "rotate" : "resize") : "drag",
            handle,
            startX: e.clientX,
            startY: e.clientY,
            origX: item.x,
            origY: item.y,
            origW: item.width,
            origH: item.height,
            centerX,
            centerY,
            moved: false
        };
    }

    function onPointerMove(e) {
        if (!interaction) return;
        const item = getSelectedItem();
        if (!item) return;

        const dx = (e.clientX - interaction.startX) / canvasScale;
        const dy = (e.clientY - interaction.startY) / canvasScale;
        if (Math.abs(dx) > 1 || Math.abs(dy) > 1) interaction.moved = true;

        if (interaction.mode === "drag") {
            item.x = Math.round(interaction.origX + dx);
            item.y = Math.round(interaction.origY + dy);
        } else if (interaction.mode === "resize") {
            const minSize = 40;
            const h = interaction.handle;
            if (h.includes("e")) item.width = Math.max(minSize, Math.round(interaction.origW + dx));
            if (h.includes("s")) item.height = Math.max(minSize, Math.round(interaction.origH + dy));
            if (h.includes("w")) {
                const newW = Math.max(minSize, Math.round(interaction.origW - dx));
                item.x = Math.round(interaction.origX + (interaction.origW - newW));
                item.width = newW;
            }
            if (h.includes("n")) {
                const newH = Math.max(minSize, Math.round(interaction.origH - dy));
                item.y = Math.round(interaction.origY + (interaction.origH - newH));
                item.height = newH;
            }
        } else if (interaction.mode === "rotate") {
            const angle = Math.atan2(e.clientY - interaction.centerY, e.clientX - interaction.centerX);
            item.rotation = Math.round((angle * 180) / Math.PI + 90);
        }

        const domEl = boardItemsEl.querySelector(`[data-id="${item.id}"]`);
        if (domEl) {
            domEl.style.left = `${item.x}px`;
            domEl.style.top = `${item.y}px`;
            domEl.style.width = `${item.width}px`;
            domEl.style.height = `${item.height}px`;
            domEl.style.transform = `rotate(${item.rotation || 0}deg)`;
        }
    }

    function onPointerUp() {
        if (!interaction) return;
        if (!interaction.moved) {
            undoStack.pop();
            updateHistoryButtons();
        } else {
            saveBoard();
        }
        interaction = null;
    }

    function selectItem(id) {
        selectedId = id;
        renderBoard();
    }

    function getSelectedItem() {
        return boardState.items.find(i => i.id === selectedId) || null;
    }

    // =================================================
    // CONTEXTUAL INSPECTOR
    // =================================================

    function bindInspectorEvents() {
        layerBackBtn.addEventListener("click", () => shiftLayer(-1));
        layerFwdBtn.addEventListener("click", () => shiftLayer(1));
        duplicateBtn.addEventListener("click", duplicateSelected);
        deleteBtn.addEventListener("click", deleteSelected);

        editLabelInput.addEventListener("input", () => {
            const item = getSelectedItem();
            if (!item || item.type !== "zone") return;
            item.data.label = editLabelInput.value;
            item.title = editLabelInput.value || "Category";
            renderBoard();
            saveBoard();
        });

        editTextInput.addEventListener("input", () => {
            const item = getSelectedItem();
            if (!item || (item.type !== "text" && item.type !== "zone")) return;
            item.data.text = editTextInput.value;
            renderBoard();
            saveBoard();
        });

        fontSelect.addEventListener("change", () => {
            const item = getSelectedItem();
            if (!item) return;
            pushUndo();
            item.data.font = fontSelect.value;
            renderBoard();
            saveBoard();
        });

        cardStyleSelect.addEventListener("change", () => {
            const item = getSelectedItem();
            if (!item) return;
            pushUndo();
            item.data.cardStyle = cardStyleSelect.value;
            renderBoard();
            saveBoard();
        });

        textColorInput.addEventListener("input", () => {
            const item = getSelectedItem();
            if (!item) return;
            item.data.textColor = textColorInput.value;
            renderBoard();
            saveBoard();
        });

        bgColorInput.addEventListener("input", () => {
            const item = getSelectedItem();
            if (!item) return;
            item.data.bgColor = bgColorInput.value;
            renderBoard();
            saveBoard();
        });

        accentColorInput.addEventListener("input", () => {
            const item = getSelectedItem();
            if (!item || item.type !== "svg") return;
            item.data.accentColor = accentColorInput.value;
            renderBoard();
            saveBoard();
        });

        opacityInput.addEventListener("input", () => {
            const item = getSelectedItem();
            if (!item) return;
            item.opacity = parseFloat(opacityInput.value);
            renderBoard();
            saveBoard();
        });

        replacePhotoInput.addEventListener("change", e => {
            const file = e.target.files?.[0];
            const item = getSelectedItem();
            if (!file || !file.type.startsWith("image/") || !item || item.type !== "photo") return;
            const reader = new FileReader();
            reader.onload = () => {
                resizeImage(reader.result, 900, 0.86, dataUrl => {
                    pushUndo();
                    item.data.src = dataUrl;
                    item.title = file.name.replace(/\.[^.]+$/, "") || "Uploaded Photo";
                    renderBoard();
                    saveBoard();
                });
            };
            reader.readAsDataURL(file);
            e.target.value = "";
        });

        photoFrameSelect.addEventListener("change", () => {
            const item = getSelectedItem();
            if (!item || item.type !== "photo") return;
            pushUndo();
            item.data.frameStyle = photoFrameSelect.value;
            renderBoard();
            saveBoard();
        });
    }

    function updateInspector() {
        const item = getSelectedItem();
        if (!item) {
            inspectorEl.hidden = true;
            return;
        }
        inspectorEl.hidden = false;
        inspectorTitleEl.textContent = item.title || "Selected Element";

        const isText = item.type === "text" || item.type === "zone";
        const isSvg = item.type === "svg";
        const isPhoto = item.type === "photo";

        textControlsEl.hidden = !isText;
        tintControlsEl.hidden = !isSvg;
        photoControlsEl.hidden = !isPhoto;

        if (isPhoto) {
            photoFrameSelect.value = item.data.frameStyle || "polaroid";
        }

        if (isText) {
            editLabelInput.hidden = item.type !== "zone";
            if (item.type === "zone") {
                editLabelInput.value = item.data.label || item.title || "";
            }
            editTextInput.value = item.data.text || "";
            fontSelect.value = item.data.font || "'Cormorant Garamond', Georgia, serif";
            cardStyleSelect.value = item.data.cardStyle || "editorial";
            if (isHexColor(item.data.textColor)) textColorInput.value = item.data.textColor;
            if (isHexColor(item.data.bgColor)) bgColorInput.value = item.data.bgColor;
        }

        if (isSvg) {
            if (isHexColor(item.data.accentColor)) accentColorInput.value = item.data.accentColor;
            opacityInput.value = String(item.opacity ?? 1);
        }
    }

    function shiftLayer(dir) {
        const item = getSelectedItem();
        if (!item) return;
        pushUndo();
        const sorted = [...boardState.items].sort((a, b) => a.zIndex - b.zIndex);
        const idx = sorted.findIndex(i => i.id === item.id);
        const targetIdx = idx + dir;
        if (targetIdx >= 0 && targetIdx < sorted.length) {
            const swap = sorted[targetIdx];
            const tmp = item.zIndex;
            item.zIndex = swap.zIndex;
            swap.zIndex = tmp;
        }
        renderBoard();
        saveBoard();
    }

    function duplicateSelected() {
        const item = getSelectedItem();
        if (!item) return;
        pushUndo();
        const copy = JSON.parse(JSON.stringify(item));
        copy.id = createId(item.type);
        copy.x += 22;
        copy.y += 22;
        copy.zIndex = getNextZIndex();
        boardState.items.push(copy);
        selectedId = copy.id;
        renderBoard();
        saveBoard();
    }

    function deleteSelected() {
        if (!selectedId) return;
        pushUndo();
        boardState.items = boardState.items.filter(i => i.id !== selectedId);
        selectedId = null;
        renderBoard();
        saveBoard();
    }

    // =================================================
    // RESPONSIVE CANVAS SCALING & AUTOSAVE
    // =================================================

    function updateCanvasScale() {
        if (!viewportEl || studioEl.hidden) return;
        const availW = Math.max(240, viewportEl.clientWidth - 28);
        canvasScale = Math.min(1, availW / BOARD_W);
        const scaledW = Math.round(BOARD_W * canvasScale);
        const leftPad = Math.max(0, Math.round((availW - scaledW) / 2));
        stageEl.style.transform = `translateX(${leftPad}px) scale(${canvasScale})`;
        viewportEl.style.height = `${Math.round(BOARD_H * canvasScale + 28)}px`;
    }

    function saveBoard() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(boardState));
            autosaveStatus.textContent = "Saved";
        } catch (err) {
            autosaveStatus.textContent = "Storage full";
        }
    }

    // =================================================
    // HIGH-FIDELITY PNG EXPORT
    // =================================================

    async function exportAsPng() {
        const scale = 2;
        const canvas = document.createElement("canvas");
        canvas.width = BOARD_W * scale;
        canvas.height = BOARD_H * scale;
        const ctx = canvas.getContext("2d");
        ctx.scale(scale, scale);

        const theme = THEME_COLORS[boardState.theme] || THEME_COLORS.vintage;

        // Background
        ctx.fillStyle = theme.bg;
        ctx.fillRect(0, 0, BOARD_W, BOARD_H);

        const sorted = [...boardState.items].sort((a, b) => a.zIndex - b.zIndex);

        for (const item of sorted) {
            ctx.save();
            ctx.globalAlpha = item.opacity ?? 1;
            const cx = item.x + item.width / 2;
            const cy = item.y + item.height / 2;
            ctx.translate(cx, cy);
            ctx.rotate(((item.rotation || 0) * Math.PI) / 180);
            ctx.translate(-item.width / 2, -item.height / 2);

            if (item.type === "photo") {
                const img = await loadImage(item.data.src);
                const frame = item.data.frameStyle || "polaroid";
                ctx.shadowColor = "rgba(35, 24, 18, 0.22)";
                ctx.shadowBlur = 18;
                ctx.shadowOffsetY = 8;

                if (frame === "polaroid") {
                    ctx.fillStyle = "#fffdf9";
                    ctx.fillRect(0, 0, item.width, item.height);
                    ctx.shadowColor = "transparent";
                    drawImageCover(ctx, img, 8, 8, item.width - 16, item.height - 32);
                } else if (frame === "rounded") {
                    ctx.fillStyle = "#fffdf9";
                    roundRectPath(ctx, 0, 0, item.width, item.height, 12);
                    ctx.fill();
                    ctx.shadowColor = "transparent";
                    ctx.save();
                    roundRectPath(ctx, 4, 4, item.width - 8, item.height - 8, 9);
                    ctx.clip();
                    drawImageCover(ctx, img, 4, 4, item.width - 8, item.height - 8);
                    ctx.restore();
                } else {
                    ctx.fillStyle = "#ffffff";
                    ctx.fillRect(0, 0, item.width, item.height);
                    ctx.shadowColor = "transparent";
                    drawImageCover(ctx, img, 0, 0, item.width, item.height);
                }
            } else if (item.type === "svg") {
                const svgStr = item.data.svg.replaceAll("{COLOR}", item.data.accentColor || "#6d2632");
                const svgUrl = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svgStr);
                const img = await loadImage(svgUrl);
                ctx.drawImage(img, 0, 0, item.width, item.height);
            } else if (item.type === "zone") {
                ctx.fillStyle = item.data.bgColor || theme.surface;
                ctx.fillRect(0, 0, item.width, item.height);
                ctx.strokeStyle = theme.border;
                ctx.lineWidth = 1;
                ctx.strokeRect(0, 0, item.width, item.height);

                // Washi tape strip at top
                ctx.fillStyle = "rgba(201, 153, 151, 0.68)";
                ctx.fillRect(item.width / 2 - 34, -8, 68, 16);

                ctx.fillStyle = theme.accent;
                ctx.font = "700 10px 'DM Sans', sans-serif";
                ctx.fillText((item.data.label || "").toUpperCase(), 12, 24);

                // Motif vignette
                const motifSvg = getZoneMotifSvg(item.data.motif, item.data.accentColor);
                const motifUrl = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(motifSvg);
                const motifImg = await loadImage(motifUrl);
                ctx.drawImage(motifImg, 12, 34, item.width - 24, Math.max(80, item.height - 126));

                ctx.fillStyle = item.data.textColor || theme.ink;
                ctx.font = `${item.data.fontSize || 16}px ${item.data.font}`;
                drawWrappedText(ctx, item.data.text || "", 12, item.height - 54, item.width - 24, 21);
            } else {
                const style = item.data.cardStyle || "editorial";
                if (style !== "plain") {
                    ctx.fillStyle = item.data.bgColor || "#fffbf4";
                    ctx.fillRect(0, 0, item.width, item.height);
                    ctx.strokeStyle = style === "cutout" ? "#2c221e" : theme.border;
                    ctx.lineWidth = style === "cutout" ? 2 : 1;
                    ctx.strokeRect(0, 0, item.width, item.height);
                }
                ctx.fillStyle = item.data.textColor || theme.ink;
                const size = item.data.fontSize || 16;
                ctx.font = `${size}px ${item.data.font}`;
                ctx.textAlign = "center";
                drawWrappedText(ctx, item.data.text || "", item.width / 2, item.height / 2 - 6, item.width - 26, size * 1.3);
                ctx.textAlign = "left";
            }

            ctx.restore();
        }

        const link = document.createElement("a");
        link.download = `${(boardState.title || "vision-board").toLowerCase().replace(/[^a-z0-9]+/g, "-")}.png`;
        link.href = canvas.toDataURL("image/png");
        link.click();
    }

    function drawImageCover(ctx, img, x, y, w, h) {
        const iw = img.naturalWidth || img.width || w;
        const ih = img.naturalHeight || img.height || h;
        const scale = Math.max(w / iw, h / ih);
        const sw = w / scale;
        const sh = h / scale;
        const sx = (iw - sw) / 2;
        const sy = (ih - sh) / 2;
        ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
    }

    function roundRectPath(ctx, x, y, w, h, r) {
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.lineTo(x + w - r, y);
        ctx.quadraticCurveTo(x + w, y, x + w, y + r);
        ctx.lineTo(x + w, y + h - r);
        ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        ctx.lineTo(x + r, y + h);
        ctx.quadraticCurveTo(x, y + h, x, y + h - r);
        ctx.lineTo(x, y + r);
        ctx.quadraticCurveTo(x, y, x + r, y);
        ctx.closePath();
    }

    function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight) {
        const paragraphs = String(text).split("\n");
        let curY = y;
        paragraphs.forEach(para => {
            const words = para.split(" ");
            let line = "";
            for (let i = 0; i < words.length; i++) {
                const test = line ? `${line} ${words[i]}` : words[i];
                if (ctx.measureText(test).width > maxWidth && line) {
                    ctx.fillText(line, x, curY);
                    line = words[i];
                    curY += lineHeight;
                } else {
                    line = test;
                }
            }
            if (line) {
                ctx.fillText(line, x, curY);
                curY += lineHeight;
            }
        });
    }

    function loadImage(src) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = reject;
            img.src = src;
        });
    }

    // =================================================
    // UTILITIES
    // =================================================

    function createId(prefix) {
        return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    }

    function getNextZIndex() {
        return boardState.items.reduce((max, i) => Math.max(max, i.zIndex || 0), 0) + 1;
    }

    function isHexColor(val) {
        return typeof val === "string" && /^#[0-9a-f]{6}$/i.test(val);
    }

    init();
})();
