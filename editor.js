// ===================================
// THE KEEPSAKE STUDIO
// CHRISTMAS LETTER EDITOR
// ===================================


// 1. GET HTML ELEMENTS

const siteNavbar = document.getElementById("siteNavbar");

const recipientInput = document.getElementById("recipient");
const titleInput = document.getElementById("letterTitle");
const messageInput = document.getElementById("letterMessage");
const senderInput = document.getElementById("sender");

const previewTitle = document.getElementById("previewTitle");
const previewRecipient = document.getElementById("previewRecipient");
const previewMessage = document.getElementById("previewMessage");
const previewSender = document.getElementById("previewSender");

const letterPaper = document.getElementById("letterPaper");
const previewDecorations = document.getElementById("previewDecorations");
const decorationTray = document.getElementById("decorationTray");
const clearBrushButton = document.getElementById("clearDecorationBrush");
const stickerToolbar = document.getElementById("stickerToolbar");
const saveStatus = document.getElementById("saveStatus");

const letterFont = document.getElementById("letterFont");
const paperButtons = document.querySelectorAll(".paper-choice");

const photoUpload = document.getElementById("photoUpload");
const previewPhoto = document.getElementById("previewPhoto");
const removePhotoButton = document.getElementById("removePhoto");

const decorationButtons = document.querySelectorAll(".decoration-button");
const backButton = document.getElementById("stickerBack");
const forwardButton = document.getElementById("stickerForward");
const duplicateButton = document.getElementById("stickerDuplicate");
const deleteButton = document.getElementById("stickerDelete");

const editorLayout = document.querySelector(".editor-layout");
const panelResizer = document.getElementById("panelResizer");


// Subtle sticky header shadow on scroll
if (siteNavbar) {
    const syncNavbar = () => siteNavbar.classList.toggle("is-scrolled", window.scrollY > 18);
    window.addEventListener("scroll", syncNavbar, { passive: true });
    syncNavbar();
}


// ===================================
// 2. FONT SELECTION & LIVE TEXT PREVIEW
// ===================================

function applyLetterFont(fontValue) {
    previewMessage.style.fontFamily = fontValue;
    previewRecipient.style.fontFamily = fontValue;
    previewSender.style.fontFamily = fontValue;
    previewTitle.style.fontFamily = fontValue;
}

letterFont.addEventListener("change", () => {
    applyLetterFont(letterFont.value);
});

function updateRecipientPreview() {
    previewRecipient.textContent = recipientInput.value.trim()
        ? "To " + recipientInput.value.trim() + " ♡"
        : "To someone special ♡";
}

function updateTitlePreview() {
    previewTitle.textContent =
        titleInput.value.trim() || "A Christmas letter for you";
}

function updateMessagePreview() {
    previewMessage.textContent =
        messageInput.value || "Your beautiful Christmas message will appear here...";
}

function updateSenderPreview() {
    previewSender.textContent = senderInput.value.trim()
        ? "With love, " + senderInput.value.trim() + " ♡"
        : "With love, ♡";
}

recipientInput.addEventListener("input", updateRecipientPreview);
titleInput.addEventListener("input", updateTitlePreview);
messageInput.addEventListener("input", updateMessagePreview);
senderInput.addEventListener("input", updateSenderPreview);

// Apply initial font on load
applyLetterFont(letterFont.value);


// ===================================
// 3. PAPER THEMES
// ===================================

const PAPER_THEMES = ["parchment", "rose", "green"];

function applyPaperTheme(themeName) {
    const validTheme = ["cream", ...PAPER_THEMES].includes(themeName)
        ? themeName
        : "cream";

    paperButtons.forEach(item => {
        item.classList.toggle("active", item.dataset.paper === validTheme);
    });

    letterPaper.classList.remove(...PAPER_THEMES);

    if (validTheme !== "cream") {
        letterPaper.classList.add(validTheme);
    }
}

paperButtons.forEach(button => {
    button.addEventListener("click", () => {
        applyPaperTheme(button.dataset.paper);
    });
});


// ===================================
// 4. PHOTO UPLOAD (WITH SAFE RESIZING)
// ===================================

const PHOTO_UPLOADS_ENABLED = true;
let currentPhotoData = "";
let currentPhotoPath = null;
let photoNeedsUpload = false;
let editingShareId = null;
let turnstileToken = null;

(function initOptionalTurnstile() {
    const cloud = window.KeepsakeCloud;
    const container = document.getElementById("turnstileContainer");
    if (!cloud || !cloud.turnstileSiteKey || !container) return;

    container.hidden = false;
    window.onKeepsakeTurnstileSuccess = (token) => {
        turnstileToken = token;
    };
    window.onKeepsakeTurnstileExpired = () => {
        turnstileToken = null;
    };

    const widget = document.createElement("div");
    widget.className = "cf-turnstile";
    widget.dataset.sitekey = cloud.turnstileSiteKey;
    widget.dataset.callback = "onKeepsakeTurnstileSuccess";
    widget.dataset.expiredCallback = "onKeepsakeTurnstileExpired";
    container.appendChild(widget);

    const script = document.createElement("script");
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js";
    script.async = true;
    script.defer = true;
    document.head.appendChild(script);
})();

function renderPhotoPreview(dataUrl, options = {}) {
    currentPhotoData = PHOTO_UPLOADS_ENABLED ? (dataUrl || "") : "";
    if (options.keepPath !== true) {
        currentPhotoPath = PHOTO_UPLOADS_ENABLED ? (options.photoPath || null) : null;
        photoNeedsUpload = Boolean(PHOTO_UPLOADS_ENABLED && currentPhotoData && !currentPhotoPath);
    }
    previewPhoto.innerHTML = "";

    if (PHOTO_UPLOADS_ENABLED && currentPhotoData) {
        const image = document.createElement("img");
        image.src = currentPhotoData;
        image.alt = "Your Christmas memory";
        previewPhoto.appendChild(image);
        if (removePhotoButton) removePhotoButton.classList.add("is-visible");
    } else {
        const placeholder = document.createElement("span");
        placeholder.textContent = PHOTO_UPLOADS_ENABLED
            ? "Your photograph will appear here"
            : "Photo memories coming soon ♡";
        previewPhoto.appendChild(placeholder);
        if (removePhotoButton) removePhotoButton.classList.remove("is-visible");
    }
}

function showSaveError(message) {
    if (!saveStatus) {
        alert(message);
        return;
    }
    saveStatus.textContent = message;
    saveStatus.classList.remove("is-info");
    saveStatus.classList.add("is-error");
}

function showSaveInfo(message) {
    if (!saveStatus) return;
    saveStatus.textContent = message;
    saveStatus.classList.remove("is-error");
    saveStatus.classList.add("is-info");
}

function clearSaveError() {
    if (!saveStatus) return;
    saveStatus.textContent = "";
    saveStatus.classList.remove("is-error", "is-info");
}

function compressImageIfNeeded(dataUrl, callback) {
    const maxDimension = 1280;
    const maxRawLength = 900 * 1024;

    if (dataUrl.length <= maxRawLength) {
        callback(dataUrl);
        return;
    }

    const img = new Image();
    img.onload = () => {
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
            if (width >= height) {
                height = Math.round((height * maxDimension) / width);
                width = maxDimension;
            } else {
                width = Math.round((width * maxDimension) / height);
                height = maxDimension;
            }
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        const compressed = canvas.toDataURL("image/jpeg", 0.84);
        callback(compressed);
    };
    img.onerror = () => callback(dataUrl);
    img.src = dataUrl;
}

if (photoUpload) {
    photoUpload.addEventListener("change", () => {
        if (!PHOTO_UPLOADS_ENABLED) {
            photoUpload.value = "";
            showSaveInfo("Photo memories are coming soon! For now, your letter saves with your words, paper theme, and stickers.");
            return;
        }

        const file = photoUpload.files[0];
        if (!file) return;

        clearSaveError();

        if (!file.type.startsWith("image/")) {
            showSaveError("Please choose a valid image file.");
            photoUpload.value = "";
            return;
        }

        if (file.size > 10 * 1024 * 1024) {
            showSaveError("Please choose an image smaller than 10 MB.");
            photoUpload.value = "";
            return;
        }

        const reader = new FileReader();
        reader.onload = () => {
            compressImageIfNeeded(reader.result, finalDataUrl => {
                renderPhotoPreview(finalDataUrl, { photoPath: null });
            });
        };
        reader.onerror = () => {
            showSaveError("Could not read that image. Please try another photograph.");
        };
        reader.readAsDataURL(file);
    });
}

if (removePhotoButton) {
    removePhotoButton.addEventListener("click", () => {
        photoUpload.value = "";
        currentPhotoPath = null;
        photoNeedsUpload = false;
        renderPhotoPreview("");
        clearSaveError();
    });
}


// ===================================
// 5. STICKER PLACEMENT AND EDITING
// ===================================

let selectedDecoration = null;
let selectedSticker = null;
let decorations = [];
let highestLayer = 10;

let suppressNextPlacementClick = false;
let suppressResetTimer = null;

function setActiveDecoration(emoji) {
    selectedDecoration = emoji || null;

    decorationButtons.forEach(item => {
        item.classList.toggle("active", item.dataset.decoration === selectedDecoration);
    });

    letterPaper.classList.toggle("placing-mode", Boolean(selectedDecoration));

    if (clearBrushButton) {
        clearBrushButton.classList.toggle("is-visible", Boolean(selectedDecoration));
    }

    if (selectedDecoration) {
        decorationTray.textContent =
            `Selected ${selectedDecoration} — click anywhere on your letter to place it ♡`;
    } else if (decorations.length > 0) {
        decorationTray.textContent =
            `${decorations.length} decoration(s) added ♡`;
    } else {
        decorationTray.textContent =
            "Choose a little decoration to begin decorating your letter.";
    }
}

decorationButtons.forEach(button => {
    button.addEventListener("click", () => {
        const chosen = button.dataset.decoration;
        // Clicking the active sticker toggles it off cleanly
        if (selectedDecoration === chosen) {
            setActiveDecoration(null);
        } else {
            setActiveDecoration(chosen);
        }
    });
});

if (clearBrushButton) {
    clearBrushButton.addEventListener("click", () => {
        setActiveDecoration(null);
    });
}


function selectSticker(sticker) {
    if (selectedSticker) {
        selectedSticker.classList.remove("selected-sticker");
    }

    selectedSticker = sticker;

    if (selectedSticker) {
        selectedSticker.classList.add("selected-sticker");
        stickerToolbar.classList.add("toolbar-visible");
    } else {
        stickerToolbar.classList.remove("toolbar-visible");
    }
}


function updateStickerTransform(sticker) {
    const scale = Number(sticker.dataset.scale || 1);
    const rotation = Number(sticker.dataset.rotation || 0);

    sticker.style.transform =
        `translate(-50%, -50%) rotate(${rotation}deg) scale(${scale})`;
}


function addStickerHandles(sticker) {
    const positions = [
        "resize-nw",
        "resize-ne",
        "resize-sw",
        "resize-se",
        "rotation-handle"
    ];

    positions.forEach(position => {
        const handle = document.createElement("span");
        handle.className = "sticker-handle " + position;
        handle.setAttribute(
            "aria-label",
            position === "rotation-handle" ? "Rotate sticker" : "Resize sticker"
        );
        sticker.appendChild(handle);
    });
}


function createStickerElement({ emoji, leftPercent, topPercent, scale = 1, rotation = 0, zIndex }) {
    const sticker = document.createElement("span");
    sticker.className = "placed-decoration";

    // Keep emoji as a text node for clean saving
    sticker.appendChild(document.createTextNode(emoji));

    sticker.style.left = `${leftPercent}%`;
    sticker.style.top = `${topPercent}%`;

    sticker.dataset.scale = String(scale);
    sticker.dataset.rotation = String(rotation);

    if (typeof zIndex === "number" && !Number.isNaN(zIndex)) {
        highestLayer = Math.max(highestLayer, zIndex);
        sticker.style.zIndex = String(zIndex);
    } else {
        highestLayer++;
        sticker.style.zIndex = String(highestLayer);
    }

    updateStickerTransform(sticker);
    addStickerHandles(sticker);

    previewDecorations.appendChild(sticker);
    decorations.push(sticker);

    return sticker;
}


function getStickerEmoji(sticker) {
    return Array.from(sticker.childNodes)
        .filter(node => node.nodeType === Node.TEXT_NODE)
        .map(node => node.textContent)
        .join("")
        .trim();
}


function normalizeStickerLayers() {
    decorations.sort((a, b) => Number(a.style.zIndex || 10) - Number(b.style.zIndex || 10));
    decorations.forEach((sticker, index) => {
        sticker.style.zIndex = String(10 + index);
    });
    highestLayer = 10 + Math.max(0, decorations.length - 1);
}


// Place a new sticker (stored as % so resizing keeps exact positions!)
letterPaper.addEventListener("click", event => {
    if (suppressNextPlacementClick) {
        suppressNextPlacementClick = false;
        clearTimeout(suppressResetTimer);
        return;
    }

    if (event.target.closest(".placed-decoration")) return;

    if (!selectedDecoration) {
        selectSticker(null);
        return;
    }

    const rect = letterPaper.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const leftPercent = Math.max(2, Math.min(98, ((event.clientX - rect.left) / rect.width) * 100));
    const topPercent = Math.max(2, Math.min(98, ((event.clientY - rect.top) / rect.height) * 100));

    const sticker = createStickerElement({
        emoji: selectedDecoration,
        leftPercent,
        topPercent
    });

    selectSticker(sticker);

    decorationTray.textContent =
        `${decorations.length} decoration(s) added ♡ (click ${selectedDecoration} again to stop placing)`;
});


// Move, resize and rotate stickers
previewDecorations.addEventListener("pointerdown", event => {
    const sticker = event.target.closest(".placed-decoration");
    if (!sticker) return;

    event.preventDefault();
    event.stopPropagation();

    suppressNextPlacementClick = true;
    clearTimeout(suppressResetTimer);

    selectSticker(sticker);

    const handle = event.target.closest(".sticker-handle");

    const startX = event.clientX;
    const startY = event.clientY;

    const paperRect = letterPaper.getBoundingClientRect();
    const originalLeftPercent = parseFloat(sticker.style.left) || 50;
    const originalTopPercent = parseFloat(sticker.style.top) || 50;

    const originalScale = Number(sticker.dataset.scale || 1);
    const originalRotation = Number(sticker.dataset.rotation || 0);

    const stickerRect = sticker.getBoundingClientRect();
    const centerX = stickerRect.left + stickerRect.width / 2;
    const centerY = stickerRect.top + stickerRect.height / 2;

    const startDistance = Math.hypot(startX - centerX, startY - centerY);
    const startAngle = Math.atan2(startY - centerY, startX - centerX);

    let mode = "move";
    if (handle) {
        mode = handle.classList.contains("rotation-handle") ? "rotate" : "resize";
    }

    function moveSticker(moveEvent) {
        if (mode === "move") {
            const deltaXPercent = ((moveEvent.clientX - startX) / Math.max(paperRect.width, 1)) * 100;
            const deltaYPercent = ((moveEvent.clientY - startY) / Math.max(paperRect.height, 1)) * 100;

            const nextLeft = Math.max(0, Math.min(100, originalLeftPercent + deltaXPercent));
            const nextTop = Math.max(0, Math.min(100, originalTopPercent + deltaYPercent));

            sticker.style.left = `${nextLeft}%`;
            sticker.style.top = `${nextTop}%`;
        }

        if (mode === "resize") {
            const distance = Math.hypot(moveEvent.clientX - centerX, moveEvent.clientY - centerY);
            const newScale = Math.max(
                0.5,
                Math.min(3.2, (originalScale * distance) / Math.max(startDistance, 1))
            );
            sticker.dataset.scale = String(newScale);
            updateStickerTransform(sticker);
        }

        if (mode === "rotate") {
            const currentAngle = Math.atan2(moveEvent.clientY - centerY, moveEvent.clientX - centerX);
            const difference = ((currentAngle - startAngle) * 180) / Math.PI;
            sticker.dataset.rotation = String(originalRotation + difference);
            updateStickerTransform(sticker);
        }
    }

    function stopMoving() {
        window.removeEventListener("pointermove", moveSticker);
        window.removeEventListener("pointerup", stopMoving);
        window.removeEventListener("pointercancel", stopMoving);

        // Always reset flag shortly after pointer release so a drag released
        // outside the paper never eats the next intentional placement click.
        suppressResetTimer = setTimeout(() => {
            suppressNextPlacementClick = false;
        }, 60);
    }

    window.addEventListener("pointermove", moveSticker);
    window.addEventListener("pointerup", stopMoving);
    window.addEventListener("pointercancel", stopMoving);
});


// Prevent toolbar clicks from placing stickers
stickerToolbar.addEventListener("click", event => {
    event.stopPropagation();
});


// Bring sticker forward (true layer swap)
forwardButton.addEventListener("click", () => {
    if (!selectedSticker) return;
    normalizeStickerLayers();
    const idx = decorations.indexOf(selectedSticker);
    if (idx >= 0 && idx < decorations.length - 1) {
        decorations.splice(idx, 1);
        decorations.splice(idx + 1, 0, selectedSticker);
        normalizeStickerLayers();
    }
});


// Send sticker backward (true layer swap)
backButton.addEventListener("click", () => {
    if (!selectedSticker) return;
    normalizeStickerLayers();
    const idx = decorations.indexOf(selectedSticker);
    if (idx > 0) {
        decorations.splice(idx, 1);
        decorations.splice(idx - 1, 0, selectedSticker);
        normalizeStickerLayers();
    }
});


// Duplicate sticker
duplicateButton.addEventListener("click", () => {
    if (!selectedSticker) return;

    const emoji = getStickerEmoji(selectedSticker);
    const leftPercent = Math.min(96, (parseFloat(selectedSticker.style.left) || 50) + 4);
    const topPercent = Math.min(96, (parseFloat(selectedSticker.style.top) || 50) + 4);
    const scale = Number(selectedSticker.dataset.scale || 1);
    const rotation = Number(selectedSticker.dataset.rotation || 0);

    const copy = createStickerElement({
        emoji,
        leftPercent,
        topPercent,
        scale,
        rotation
    });

    selectSticker(copy);

    decorationTray.textContent = `${decorations.length} decoration(s) added ♡`;
});


// Delete selected sticker helper
function deleteSelectedSticker() {
    if (!selectedSticker) return;

    decorations = decorations.filter(item => item !== selectedSticker);
    selectedSticker.remove();
    selectSticker(null);

    decorationTray.textContent = decorations.length > 0
        ? `${decorations.length} decoration(s) remaining ♡`
        : "Choose a little decoration to begin decorating your letter.";
}

deleteButton.addEventListener("click", deleteSelectedSticker);


// Keyboard shortcuts (Escape deselects; Delete/Backspace deletes sticker when not typing)
window.addEventListener("keydown", event => {
    const tag = document.activeElement?.tagName;
    const isTyping = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";

    if (event.key === "Escape") {
        selectSticker(null);
        setActiveDecoration(null);
        return;
    }

    if ((event.key === "Delete" || event.key === "Backspace") && !isTyping && selectedSticker) {
        event.preventDefault();
        deleteSelectedSticker();
    }
});


// ===================================
// 6. RESIZABLE EDITOR PANELS
// ===================================

let isResizing = false;
let currentLeftWidth = null;

function setPanelSplit(leftWidth) {
    const layoutRect = editorLayout.getBoundingClientRect();
    const dividerWidth = 14;
    const gap = 14;
    const minimumLeft = 300;
    const minimumRight = 360;
    const availableWidth = layoutRect.width - dividerWidth - gap * 2;

    if (availableWidth < minimumLeft + minimumRight) return;

    const clamped = Math.max(minimumLeft, Math.min(leftWidth, availableWidth - minimumRight));
    const rightWidth = availableWidth - clamped;

    currentLeftWidth = clamped;
    editorLayout.style.gridTemplateColumns =
        `${clamped}px ${dividerWidth}px ${rightWidth}px`;
}

panelResizer.addEventListener("pointerdown", event => {
    isResizing = true;
    panelResizer.setPointerCapture(event.pointerId);
    editorLayout.classList.add("resizing");
});

panelResizer.addEventListener("pointermove", event => {
    if (!isResizing) return;
    const layoutRect = editorLayout.getBoundingClientRect();
    setPanelSplit(event.clientX - layoutRect.left);
});

function stopPanelResize() {
    isResizing = false;
    editorLayout.classList.remove("resizing");
}

panelResizer.addEventListener("pointerup", stopPanelResize);
panelResizer.addEventListener("pointercancel", stopPanelResize);

panelResizer.addEventListener("dblclick", () => {
    currentLeftWidth = null;
    editorLayout.style.gridTemplateColumns = "";
});

// Keyboard accessibility for panel resizer
panelResizer.addEventListener("keydown", event => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const layoutRect = editorLayout.getBoundingClientRect();
    const base = currentLeftWidth ?? layoutRect.width * 0.46;
    const delta = event.key === "ArrowRight" ? 28 : -28;
    setPanelSplit(base + delta);
});


// ===================================
// 7. RESTORE SAVED LETTER WHEN EDITING (?edit=1 or ?id=<shareId>&edit=1)
// ===================================

const editingBanner = document.getElementById("editingBanner");

function clearPlacedDecorations() {
    decorations.forEach(item => item.remove());
    decorations = [];
    selectSticker(null);
    highestLayer = 10;
}

function populateEditorFromData(data) {
    if (!data || typeof data !== "object") return;

    recipientInput.value = data.recipient || "";
    titleInput.value = data.title || "";
    messageInput.value = data.message || "";
    senderInput.value = data.sender || "";

    updateRecipientPreview();
    updateTitlePreview();
    updateMessagePreview();
    updateSenderPreview();

    if (data.font) {
        const hasOption = Array.from(letterFont.options).some(opt => opt.value === data.font);
        if (hasOption) {
            letterFont.value = data.font;
        }
        applyLetterFont(data.font);
    }

    const theme = data.paperTheme || data.paper_theme;
    if (theme) {
        applyPaperTheme(theme);
    }

    const cloud = window.KeepsakeCloud;
    const remotePhotoPath = data.photoPath || data.photo_path || null;
    if (remotePhotoPath && cloud) {
        currentPhotoPath = remotePhotoPath;
        photoNeedsUpload = false;
        if (data.signedPhotoUrl) {
            renderPhotoPreview(data.signedPhotoUrl, { keepPath: true });
        } else {
            renderPhotoPreview("");
        }
    } else if (data.photo) {
        renderPhotoPreview(data.photo, { photoPath: null });
    } else {
        currentPhotoPath = null;
        photoNeedsUpload = false;
        renderPhotoPreview("");
    }

    clearPlacedDecorations();
    if (Array.isArray(data.decorations) && data.decorations.length > 0) {
        data.decorations.forEach(item => {
            if (!item || !item.emoji) return;
            const leftPercent = parseFloat(item.left);
            const topPercent = parseFloat(item.top);
            createStickerElement({
                emoji: item.emoji,
                leftPercent: Number.isNaN(leftPercent) ? 50 : leftPercent,
                topPercent: Number.isNaN(topPercent) ? 50 : topPercent,
                scale: Number(item.scale || 1),
                rotation: Number(item.rotation || 0),
                zIndex: Number(item.zIndex || 10)
            });
        });
        normalizeStickerLayers();
        decorationTray.textContent = `${decorations.length} decoration(s) restored ♡`;
    }
}

function enableEditingSharedMode(shareId) {
    editingShareId = shareId;
    if (editingBanner) editingBanner.classList.add("is-visible");
    if (saveLetterButton) {
        saveLetterButton.textContent = "♡ Update Shared Letter ♡";
    }
}

async function restoreSavedLetterIfEditing() {
    const params = new URLSearchParams(window.location.search);
    const requestedShareId = params.get("id");
    const cloud = window.KeepsakeCloud;

    if (requestedShareId && cloud && typeof cloud.consumeRecoveryHash === "function") {
        await cloud.consumeRecoveryHash(requestedShareId);
    }

    if (params.get("edit") !== "1") return;

    // When ?id=<shareId> is specified, NEVER fall back to another local draft
    if (requestedShareId) {
        if (!cloud || !cloud.hasEditAccess(requestedShareId)) {
            showSaveError(
                "Edit access for this shared letter was not found on this browser. Open your private Creator Recovery Link to restore editing, or start a fresh letter."
            );
            return;
        }

        try {
            showSaveInfo("Loading your shared letter...");
            const remote = await cloud.fetchLetter(requestedShareId);
            clearSaveError();
            if (!remote) {
                showSaveError("This shared letter could not be found or may have been revoked.");
                return;
            }
            if (remote.photo_path) {
                remote.signedPhotoUrl = await cloud.getSignedPhotoUrl(requestedShareId);
            }
            populateEditorFromData(remote);
            enableEditingSharedMode(requestedShareId);
        } catch (error) {
            console.warn("Could not load shared letter from cloud:", error);
            showSaveError("Could not load your shared letter right now. Please refresh and try again.");
        }
        return;
    }

    // Fallback: restore local editable draft from localStorage when no ?id= is given
    let saved = null;
    try {
        saved = JSON.parse(localStorage.getItem("keepsakeLetter") || "null");
    } catch {
        saved = null;
    }
    if (!saved) return;

    populateEditorFromData(saved);
    if (saved.shareId && cloud && cloud.hasEditAccess(saved.shareId)) {
        enableEditingSharedMode(saved.shareId);
    }
}


// ===================================
// 8. SAVE & SHARE CHRISTMAS LETTER (SUPABASE + LOCAL DRAFT)
// ===================================

const saveLetterButton = document.createElement("button");
saveLetterButton.type = "button";
saveLetterButton.textContent = "♡ Save & Share ♡";
saveLetterButton.id = "saveLetterButton";
saveLetterButton.className = "save-letter-button";

const previewNoteEl = document.querySelector(".preview-panel .preview-note");
if (previewNoteEl) {
    previewNoteEl.before(saveLetterButton);
} else {
    document.querySelector(".preview-panel").appendChild(saveLetterButton);
}

restoreSavedLetterIfEditing();

function collectLetterData() {
    const paperTheme = PAPER_THEMES.find(theme => letterPaper.classList.contains(theme)) || "cream";

    return {
        recipient: recipientInput.value.trim(),
        title: titleInput.value.trim(),
        message: messageInput.value,
        sender: senderInput.value.trim(),
        background: getComputedStyle(letterPaper).backgroundColor,
        paperTheme,
        font: letterFont.value,
        decorations: Array.from(
            document.querySelectorAll("#previewDecorations .placed-decoration")
        ).map(sticker => ({
            emoji: getStickerEmoji(sticker),
            left: sticker.style.left || "50%",
            top: sticker.style.top || "50%",
            scale: sticker.dataset.scale || "1",
            rotation: sticker.dataset.rotation || "0",
            zIndex: sticker.style.zIndex || "10"
        }))
    };
}

saveLetterButton.addEventListener("click", async () => {
    clearSaveError();

    const cloud = window.KeepsakeCloud;
    const defaultLabel = editingShareId ? "♡ Update Shared Letter ♡" : "♡ Save & Share ♡";
    const letterData = collectLetterData();

    // Always keep a local editable draft copy safely inside localStorage
    const saveLocalDraft = (shareId, photoPath) => {
        try {
            const draft = Object.assign({}, letterData, {
                shareId: shareId || null,
                photoPath: photoPath || null,
                photo: photoPath ? "" : currentPhotoData
            });
            localStorage.setItem("keepsakeLetter", JSON.stringify(draft));
        } catch (err) {
            // Non-fatal if photo exceeds localStorage quota; cloud save still succeeds
            console.warn("Could not update local draft:", err);
        }
    };

    if (!cloud || !cloud.isConfigured()) {
        showSaveError(
            "Online sharing is not configured yet. Please connect your Supabase project before creating a share link."
        );
        return;
    }

    saveLetterButton.disabled = true;
    saveLetterButton.textContent = "Sealing your letter...";

    let uploadedPhotoPath = null;
    let uploadedToken = null;

    try {
        let finalPhotoPath = PHOTO_UPLOADS_ENABLED ? currentPhotoPath : null;

        if (PHOTO_UPLOADS_ENABLED && photoNeedsUpload && currentPhotoData) {
            showSaveInfo("Uploading your photograph...");
            const uploadResult = await cloud.uploadPhoto(currentPhotoData, turnstileToken);
            finalPhotoPath = uploadResult.photoPath;
            uploadedPhotoPath = uploadResult.photoPath;
            uploadedToken = uploadResult.uploadToken;
            currentPhotoPath = finalPhotoPath;
            photoNeedsUpload = false;
        }

        const cloudPayload = Object.assign({}, letterData, {
            photoPath: finalPhotoPath
        });

        const existingToken = editingShareId ? cloud.getEditToken(editingShareId) : null;

        if (editingShareId && existingToken) {
            showSaveInfo("Updating your shared letter...");
            await cloud.updateLetter(editingShareId, existingToken, cloudPayload);
            saveLocalDraft(editingShareId, finalPhotoPath);
            window.location.href = `letter.html?id=${encodeURIComponent(editingShareId)}&updated=1`;
            return;
        }

        showSaveInfo("Creating your unique share link...");
        const created = await cloud.createLetter(cloudPayload);
        cloud.saveEditToken(created.shareId, created.editToken);
        saveLocalDraft(created.shareId, finalPhotoPath);
        window.location.href = `letter.html?id=${encodeURIComponent(created.shareId)}&created=1`;

    } catch (error) {
        if (uploadedPhotoPath && uploadedToken && typeof cloud.abandonUpload === "function") {
            await cloud.abandonUpload(uploadedPhotoPath, uploadedToken);
            currentPhotoPath = null;
            photoNeedsUpload = Boolean(currentPhotoData);
        }
        console.error("Save & Share error:", error);
        showSaveError(
            `Could not save your shareable letter: ${error.message || "Please check your connection and try again."}`
        );
        saveLetterButton.disabled = false;
        saveLetterButton.textContent = defaultLabel;
    }
});
