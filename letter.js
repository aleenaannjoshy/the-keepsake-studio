// ===================================
// THE KEEPSAKE STUDIO
// DISPLAY SHARED OR LOCAL CHRISTMAS LETTER
// ===================================

const siteNavbar = document.getElementById("siteNavbar");
if (siteNavbar) {
    const syncNavbar = () => siteNavbar.classList.toggle("is-scrolled", window.scrollY > 18);
    window.addEventListener("scroll", syncNavbar, { passive: true });
    syncNavbar();
}

const printLetterBtn = document.getElementById("printLetterBtn");
if (printLetterBtn) {
    printLetterBtn.addEventListener("click", () => window.print());
}

const letterEl = document.getElementById("savedLetter");
const loadingEl = document.getElementById("letterLoading");
const subtitleEl = document.getElementById("letterViewSubtitle");
const recipientEl = document.getElementById("savedRecipient");
const titleEl = document.getElementById("savedTitle");
const messageEl = document.getElementById("savedMessage");
const senderEl = document.getElementById("savedSender");
const photoFrame = document.getElementById("savedPhotoFrame");
const photoEl = document.getElementById("savedPhoto");
const decorationArea = document.getElementById("savedDecorations");
const postmarkEl = document.getElementById("savedPostmark");
const waxSealEl = document.getElementById("savedWaxSeal");
const emptyCta = document.getElementById("letterEmptyCta");
const letterActions = document.getElementById("letterActions");

const sharePanel = document.getElementById("sharePanel");
const sharePanelTitle = document.getElementById("sharePanelTitle");
const shareUrlInput = document.getElementById("shareUrlInput");
const copyShareLinkBtn = document.getElementById("copyShareLinkBtn");
const nativeShareBtn = document.getElementById("nativeShareBtn");
const shareLocalNote = document.getElementById("shareLocalNote");
const copyRecoveryLinkBtn = document.getElementById("copyRecoveryLinkBtn");
const revokeLetterBtn = document.getElementById("revokeLetterBtn");
const creatorActionStatus = document.getElementById("creatorActionStatus");

const toggleShareBtn = document.getElementById("toggleShareBtn");
const editLetterBtn = document.getElementById("editLetterBtn");
const createNewBtn = document.getElementById("createNewBtn");

const cloud = window.KeepsakeCloud;
const params = new URLSearchParams(window.location.search);
const shareId = params.get("id");
const justCreated = params.get("created") === "1";
const justUpdated = params.get("updated") === "1";


function renderLetter(data, photoUrl) {
    letterEl.style.display = "";
    loadingEl.classList.remove("is-visible");
    if (emptyCta) emptyCta.classList.remove("is-visible");
    if (postmarkEl) postmarkEl.style.display = "";
    if (waxSealEl) waxSealEl.style.display = "";
    if (letterActions) letterActions.style.display = "";

    recipientEl.textContent = data.recipient
        ? "Dear " + data.recipient + ","
        : "Dear someone,";

    titleEl.textContent = data.title || "A Christmas Letter";
    messageEl.textContent = data.message || "";
    messageEl.style.textAlign = "";

    senderEl.textContent = data.sender
        ? "With love, " + data.sender + " ♡"
        : "With love ♡";

    // Apply chosen letter font across all letter text
    if (data.font) {
        titleEl.style.fontFamily = data.font;
        recipientEl.style.fontFamily = data.font;
        messageEl.style.fontFamily = data.font;
        senderEl.style.fontFamily = data.font;
    }

    // Apply paper theme class + background fallback
    const theme = data.paperTheme || data.paper_theme;
    const allowedThemes = ["parchment", "rose", "green"];
    letterEl.classList.remove(...allowedThemes);
    if (allowedThemes.includes(theme)) {
        letterEl.classList.add(theme);
    } else if (data.background) {
        letterEl.style.backgroundColor = data.background;
    }

    // Display photo inside Polaroid frame only when present
    if (photoUrl) {
        photoEl.src = photoUrl;
        photoFrame.classList.add("has-photo");
    } else {
        photoEl.removeAttribute("src");
        photoFrame.classList.remove("has-photo");
    }

    // Render placed scrapbook stickers safely
    decorationArea.innerHTML = "";
    if (Array.isArray(data.decorations)) {
        data.decorations.forEach(item => {
            if (!item || !item.emoji) return;

            const sticker = document.createElement("span");
            sticker.textContent = item.emoji;
            sticker.style.position = "absolute";
            sticker.style.left = item.left || "50%";
            sticker.style.top = item.top || "50%";
            sticker.style.fontSize = "30px";
            sticker.style.lineHeight = "1";
            sticker.style.display = "inline-flex";
            sticker.style.alignItems = "center";
            sticker.style.justifyContent = "center";
            sticker.style.minWidth = "36px";
            sticker.style.minHeight = "36px";
            sticker.style.padding = "3px";
            sticker.style.transformOrigin = "center center";
            sticker.style.transform =
                `translate(-50%, -50%) rotate(${Number(item.rotation || 0)}deg) scale(${Number(item.scale || 1)})`;
            sticker.style.zIndex = String(item.zIndex || 10);

            decorationArea.appendChild(sticker);
        });
    }
}


function renderMissingState(heading, bodyText) {
    letterEl.style.display = "";
    loadingEl.classList.remove("is-visible");

    titleEl.textContent = heading;
    recipientEl.textContent = "";
    messageEl.textContent = bodyText;
    messageEl.style.textAlign = "center";
    senderEl.textContent = "";
    photoFrame.classList.remove("has-photo");
    decorationArea.innerHTML = "";

    if (postmarkEl) postmarkEl.style.display = "none";
    if (waxSealEl) waxSealEl.style.display = "none";
    if (emptyCta) emptyCta.classList.add("is-visible");
    if (letterActions) letterActions.style.display = "none";
}


function setupSharePanel(currentShareId, titleText, options = {}) {
    if (!cloud || !sharePanel || !shareUrlInput) return;

    const shareUrl = cloud.buildShareUrl(currentShareId);
    shareUrlInput.value = shareUrl;

    if (cloud.isLocalPreviewHost() && shareLocalNote) {
        shareLocalNote.classList.add("is-visible");
    }

    if (copyShareLinkBtn) {
        copyShareLinkBtn.addEventListener("click", async () => {
            try {
                await navigator.clipboard.writeText(shareUrl);
            } catch {
                shareUrlInput.select();
                document.execCommand("copy");
            }
            copyShareLinkBtn.textContent = "Copied! ♡";
            copyShareLinkBtn.classList.add("is-copied");
            setTimeout(() => {
                copyShareLinkBtn.textContent = "Copy link";
                copyShareLinkBtn.classList.remove("is-copied");
            }, 2200);
        });
    }

    if (typeof navigator.share === "function" && nativeShareBtn) {
        nativeShareBtn.classList.add("is-visible");
        nativeShareBtn.addEventListener("click", async () => {
            try {
                await navigator.share({
                    title: titleText || "A Christmas Letter for You",
                    text: "I made a little keepsake letter for you at The Keepsake Studio ♡",
                    url: shareUrl
                });
            } catch {
                // User cancelled share sheet
            }
        });
    }

    if (copyRecoveryLinkBtn) {
        copyRecoveryLinkBtn.addEventListener("click", async () => {
            const recoveryUrl = cloud.buildRecoveryUrl(currentShareId);
            if (!recoveryUrl) return;
            try {
                await navigator.clipboard.writeText(recoveryUrl);
            } catch {
                // Fallback if clipboard API is unavailable
                window.prompt("Copy your private creator recovery link:", recoveryUrl);
            }
            copyRecoveryLinkBtn.textContent = "Recovery link copied! 🔑";
            if (creatorActionStatus) {
                creatorActionStatus.textContent = "Keep this link private — anyone with it can edit or revoke your letter.";
                creatorActionStatus.classList.remove("is-error");
            }
            setTimeout(() => {
                copyRecoveryLinkBtn.textContent = "🔑 Copy private recovery link";
            }, 2600);
        });
    }

    if (revokeLetterBtn) {
        revokeLetterBtn.addEventListener("click", async () => {
            const token = cloud.getEditToken(currentShareId);
            if (!token) return;

            const confirmed = window.confirm(
                "Permanently revoke this share link? Recipients will no longer be able to view this letter, and your edit access will be removed."
            );
            if (!confirmed) return;

            revokeLetterBtn.disabled = true;
            revokeLetterBtn.textContent = "Revoking...";
            if (creatorActionStatus) {
                creatorActionStatus.textContent = "";
                creatorActionStatus.classList.remove("is-error");
            }

            try {
                await cloud.revokeLetter(currentShareId, token);
                sharePanel.classList.remove("is-visible");
                if (toggleShareBtn) toggleShareBtn.hidden = true;
                if (editLetterBtn) editLetterBtn.hidden = true;
                if (subtitleEl) subtitleEl.textContent = "Keepsake link revoked";
                renderMissingState(
                    "This keepsake link has been revoked ♡",
                    "The creator has permanently removed this shared letter. You can create a new Christmas letter anytime."
                );
            } catch (error) {
                revokeLetterBtn.disabled = false;
                revokeLetterBtn.textContent = "✕ Revoke share link";
                if (creatorActionStatus) {
                    creatorActionStatus.textContent = error.message || "Could not revoke this link. Please try again.";
                    creatorActionStatus.classList.add("is-error");
                }
            }
        });
    }

    if (justCreated || justUpdated || options.justRecovered) {
        if (sharePanelTitle) {
            if (options.justRecovered) {
                sharePanelTitle.textContent = "Creator access restored on this browser ♡";
            } else {
                sharePanelTitle.textContent = justUpdated
                    ? "Your shared letter has been updated ♡"
                    : "Your keepsake is sealed & ready to share ♡";
            }
        }
        sharePanel.classList.add("is-visible");
    }

    if (toggleShareBtn) {
        toggleShareBtn.hidden = false;
        toggleShareBtn.addEventListener("click", () => {
            sharePanel.classList.add("is-visible");
            sharePanel.scrollIntoView({ behavior: "smooth", block: "center" });
        });
    }
}


async function initLetterPage() {
    // 1. Shared cloud URL: letter.html?id=<share_id>
    if (shareId) {
        letterEl.style.display = "none";
        loadingEl.classList.add("is-visible");

        if (!cloud || !cloud.isConfigured()) {
            renderMissingState(
                "Sharing is not configured yet",
                "Connect your Supabase project to view shared keepsake letters."
            );
            return;
        }

        try {
            const recovery = await cloud.consumeRecoveryHash(shareId);
            const remote = await cloud.fetchLetter(shareId);
            if (!remote) {
                renderMissingState(
                    "Letter not found ♡",
                    "This keepsake link may have been revoked or is no longer available. You can create a new Christmas letter anytime."
                );
                return;
            }

            const photoUrl = remote.photo_path ? await cloud.getSignedPhotoUrl(remote.share_id) : "";
            renderLetter(remote, photoUrl);

            const isCreator = cloud.hasEditAccess(remote.share_id);
            if (isCreator) {
                if (subtitleEl) subtitleEl.textContent = "Your saved & shareable keepsake";
                setupSharePanel(remote.share_id, remote.title, {
                    justRecovered: Boolean(recovery.recovered && recovery.valid)
                });
                if (editLetterBtn) {
                    editLetterBtn.hidden = false;
                    editLetterBtn.href = `editor.html?id=${encodeURIComponent(remote.share_id)}&edit=1`;
                }
                if (createNewBtn) {
                    createNewBtn.textContent = "＋ Create a new letter";
                }
            } else {
                if (subtitleEl) {
                    subtitleEl.textContent = recovery.recovered && !recovery.valid
                        ? "Recovery link was invalid or expired · Viewing letter"
                        : "A vintage keepsake letter for you";
                }
                if (printLetterBtn) printLetterBtn.classList.add("primary");
            }
        } catch (error) {
            console.error("Error loading shared letter:", error);
            renderMissingState(
                "Could not open this letter",
                "Please check your internet connection and refresh the page to try again."
            );
        }
        return;
    }

    // 2. Fallback: local draft preview without ?id= (same browser only)
    let savedLetter = null;
    try {
        savedLetter = JSON.parse(localStorage.getItem("keepsakeLetter") || "null");
    } catch (error) {
        console.error("Could not parse saved letter:", error);
        savedLetter = null;
    }

    if (savedLetter && typeof savedLetter === "object") {
        renderLetter(savedLetter, savedLetter.photo || "");
        if (subtitleEl) {
            subtitleEl.textContent = "Local draft preview (not shared yet)";
        }
        if (editLetterBtn) {
            editLetterBtn.hidden = false;
            editLetterBtn.href = "editor.html?edit=1";
            editLetterBtn.textContent = "✎ Open in editor to Save & Share";
        }
    } else {
        renderMissingState(
            "No letter found yet ♡",
            "Go to the editor to write, decorate, and create a shareable vintage Christmas letter."
        );
    }
}

initLetterPage();

window.addEventListener("hashchange", () => {
    if (window.location.hash && window.location.hash.includes("edit_token=")) {
        initLetterPage();
    }
});
