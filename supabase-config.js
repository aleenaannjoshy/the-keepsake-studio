// =================================================
// THE KEEPSAKE STUDIO — SUPABASE CLOUD CLIENT
// Zero-dependency REST & Storage client (publishable key only)
// =================================================

(function () {
    const SUPABASE_URL = "https://mnelmuyvkiptryxfjyxy.supabase.co";
    const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_EmuK5x1A83vTyWNe0QxIPg_l-8y8cZe";
    const PHOTO_FUNCTION_URL = `${SUPABASE_URL}/functions/v1/keepsake-photos`;
    const TURNSTILE_SITE_KEY = ""; // Optional: set Cloudflare Turnstile site key when enabled
    const EDIT_TOKENS_KEY = "keepsakeEditTokens";

    function isConfigured() {
        return Boolean(
            SUPABASE_URL &&
            SUPABASE_PUBLISHABLE_KEY &&
            !SUPABASE_URL.includes("YOUR_PROJECT") &&
            !SUPABASE_PUBLISHABLE_KEY.includes("YOUR_KEY")
        );
    }

    function baseHeaders(extra) {
        return Object.assign(
            {
                apikey: SUPABASE_PUBLISHABLE_KEY,
                "Content-Type": "application/json"
            },
            extra || {}
        );
    }

    function generateSafeFilename(ext) {
        const bytes = new Uint8Array(12);
        crypto.getRandomValues(bytes);
        const token = Array.from(bytes, b => b.toString(16).padStart(2, "0")).join("");
        return `ks_${token}.${ext}`;
    }

    async function dataUrlToBlob(dataUrl) {
        const response = await fetch(dataUrl);
        return await response.blob();
    }

    function extensionFromMime(mime) {
        if (mime === "image/png") return "png";
        if (mime === "image/webp") return "webp";
        return "jpg";
    }

    async function callRpc(fnName, body) {
        const response = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${fnName}`, {
            method: "POST",
            headers: baseHeaders(),
            body: JSON.stringify(body)
        });

        if (!response.ok) {
            let detail = `Request failed (${response.status})`;
            try {
                const errJson = await response.json();
                detail = errJson.message || errJson.hint || detail;
            } catch {
                // Keep default message
            }
            throw new Error(detail);
        }

        const text = await response.text();
        return text ? JSON.parse(text) : null;
    }

    async function callPhotoFunction(body) {
        const response = await fetch(PHOTO_FUNCTION_URL, {
            method: "POST",
            headers: {
                apikey: SUPABASE_PUBLISHABLE_KEY,
                Authorization: `Bearer ${SUPABASE_PUBLISHABLE_KEY}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify(body)
        });

        const text = await response.text();
        let data = null;
        try {
            data = text ? JSON.parse(text) : null;
        } catch {
            data = null;
        }

        if (!response.ok) {
            const detail = (data && (data.error || data.message)) || `Request failed (${response.status})`;
            throw new Error(detail);
        }

        return data;
    }

    async function uploadPhoto(dataUrl, turnstileToken) {
        if (!dataUrl) return null;

        const blob = await dataUrlToBlob(dataUrl);
        const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
        const mime = allowedTypes.includes(blob.type) ? blob.type : "image/jpeg";

        if (blob.size > 3 * 1024 * 1024) {
            throw new Error("Photograph is larger than 3 MB after resizing. Please choose a smaller image.");
        }

        const filename = generateSafeFilename(extensionFromMime(mime));
        const formData = new FormData();
        formData.append("file", blob, filename);
        if (turnstileToken) {
            formData.append("turnstile_token", turnstileToken);
        }

        const response = await fetch(PHOTO_FUNCTION_URL, {
            method: "POST",
            headers: {
                apikey: SUPABASE_PUBLISHABLE_KEY,
                Authorization: `Bearer ${SUPABASE_PUBLISHABLE_KEY}`
            },
            body: formData
        });

        const text = await response.text();
        let data = null;
        try {
            data = text ? JSON.parse(text) : null;
        } catch {
            data = null;
        }

        if (!response.ok) {
            const detail = (data && (data.error || data.message)) || `Photo upload failed (${response.status})`;
            throw new Error(detail);
        }

        return {
            photoPath: data.photoPath,
            uploadToken: data.uploadToken || ""
        };
    }

    async function abandonUpload(photoPath, uploadToken) {
        if (!photoPath || !uploadToken) return;
        try {
            await callPhotoFunction({
                action: "abandon",
                photo_path: photoPath,
                upload_token: uploadToken
            });
        } catch {
            // Best-effort cleanup
        }
    }

    async function getSignedPhotoUrl(shareId) {
        if (!shareId || shareId.trim().length < 10) return "";
        try {
            const data = await callPhotoFunction({
                action: "sign",
                share_id: shareId.trim()
            });
            return data && data.signedUrl ? data.signedUrl : "";
        } catch {
            return "";
        }
    }

    function getPhotoUrl() {
        // Bucket is private; always use getSignedPhotoUrl(shareId)
        return "";
    }

    async function createLetter(letterPayload) {
        const result = await callRpc("create_letter", {
            p_recipient: letterPayload.recipient || "",
            p_title: letterPayload.title || "",
            p_message: letterPayload.message || "",
            p_sender: letterPayload.sender || "",
            p_font: letterPayload.font || "",
            p_paper_theme: letterPayload.paperTheme || "cream",
            p_background: letterPayload.background || "#fffbf2",
            p_decorations: Array.isArray(letterPayload.decorations) ? letterPayload.decorations : [],
            p_photo_path: letterPayload.photoPath || null
        });

        const row = Array.isArray(result) ? result[0] : result;
        if (!row || !row.share_id || !row.edit_token) {
            throw new Error("Could not create a shareable link. Please try again.");
        }

        return {
            shareId: row.share_id,
            editToken: row.edit_token,
            createdAt: row.created_at
        };
    }

    async function updateLetter(shareId, editToken, letterPayload) {
        const row = await callPhotoFunction({
            action: "update_letter",
            share_id: shareId,
            edit_token: editToken,
            recipient: letterPayload.recipient || "",
            title: letterPayload.title || "",
            message: letterPayload.message || "",
            sender: letterPayload.sender || "",
            font: letterPayload.font || "",
            paper_theme: letterPayload.paperTheme || "cream",
            background: letterPayload.background || "#fffbf2",
            decorations: Array.isArray(letterPayload.decorations) ? letterPayload.decorations : [],
            photo_path: letterPayload.photoPath || null
        });

        if (!row || !row.share_id) {
            throw new Error("Could not update your shared letter. Please try again.");
        }

        return {
            shareId: row.share_id,
            updatedAt: row.updated_at
        };
    }

    async function fetchLetter(shareId) {
        if (!shareId || shareId.trim().length < 10) return null;

        const result = await callRpc("get_letter_by_share_id", {
            p_share_id: shareId.trim()
        });

        const row = Array.isArray(result) ? result[0] : result;
        return row && row.share_id ? row : null;
    }

    async function verifyEditToken(shareId, editToken) {
        if (!shareId || !editToken || editToken.length < 20) return false;
        try {
            const result = await callRpc("verify_edit_token", {
                p_share_id: shareId.trim(),
                p_edit_token: editToken
            });
            return result === true;
        } catch {
            return false;
        }
    }

    async function revokeLetter(shareId, editToken) {
        if (!shareId || !editToken) {
            throw new Error("Missing share link or edit token.");
        }

        const result = await callPhotoFunction({
            action: "revoke_letter",
            share_id: shareId.trim(),
            edit_token: editToken
        });

        removeEditToken(shareId);
        try {
            const rawDraft = localStorage.getItem("keepsakeLetter");
            if (rawDraft) {
                const parsed = JSON.parse(rawDraft);
                if (parsed && parsed.shareId === shareId) {
                    localStorage.removeItem("keepsakeLetter");
                }
            }
        } catch {
            // Non-fatal
        }

        return Boolean(result && result.revoked);
    }

    // Creator edit-token vault (stored locally in the creator's browser only)
    function readTokenMap() {
        try {
            const raw = localStorage.getItem(EDIT_TOKENS_KEY);
            const parsed = raw ? JSON.parse(raw) : {};
            return parsed && typeof parsed === "object" ? parsed : {};
        } catch {
            return {};
        }
    }

    function saveEditToken(shareId, editToken) {
        if (!shareId || !editToken) return;
        const map = readTokenMap();
        map[shareId] = editToken;
        try {
            localStorage.setItem(EDIT_TOKENS_KEY, JSON.stringify(map));
        } catch {
            // Non-fatal; letter is still saved & shareable
        }
    }

    function getEditToken(shareId) {
        if (!shareId) return null;
        const map = readTokenMap();
        return typeof map[shareId] === "string" ? map[shareId] : null;
    }

    function removeEditToken(shareId) {
        if (!shareId) return;
        const map = readTokenMap();
        if (Object.prototype.hasOwnProperty.call(map, shareId)) {
            delete map[shareId];
            try {
                localStorage.setItem(EDIT_TOKENS_KEY, JSON.stringify(map));
            } catch {
                // Non-fatal
            }
        }
    }

    function hasEditAccess(shareId) {
        return Boolean(getEditToken(shareId));
    }

    function buildShareUrl(shareId) {
        const url = new URL("letter.html", window.location.href);
        url.search = "";
        url.hash = "";
        url.searchParams.set("id", shareId);
        return url.href;
    }

    function buildRecoveryUrl(shareId) {
        const token = getEditToken(shareId);
        if (!shareId || !token) return "";
        const url = new URL("letter.html", window.location.href);
        url.search = "";
        url.searchParams.set("id", shareId);
        url.hash = `edit_token=${encodeURIComponent(token)}`;
        return url.href;
    }

    async function consumeRecoveryHash(shareId) {
        const rawHash = window.location.hash ? window.location.hash.slice(1) : "";
        if (!rawHash) return { recovered: false, valid: false };

        const hashParams = new URLSearchParams(rawHash);
        const token = hashParams.get("edit_token");
        if (!token) return { recovered: false, valid: false };

        // Immediately strip the secret token from the browser URL bar/history
        hashParams.delete("edit_token");
        const remainingHash = hashParams.toString();
        const cleanUrl =
            window.location.pathname +
            window.location.search +
            (remainingHash ? `#${remainingHash}` : "");
        try {
            window.history.replaceState(null, "", cleanUrl);
        } catch {
            window.location.hash = "";
        }

        if (!shareId || !isConfigured()) {
            return { recovered: true, valid: false };
        }

        const isValid = await verifyEditToken(shareId, token);
        if (isValid) {
            saveEditToken(shareId, token);
            return { recovered: true, valid: true };
        }
        return { recovered: true, valid: false };
    }

    function isLocalPreviewHost() {
        const host = window.location.hostname;
        return (
            window.location.protocol === "file:" ||
            host === "localhost" ||
            host === "127.0.0.1" ||
            host === "::1"
        );
    }

    window.KeepsakeCloud = {
        isConfigured,
        turnstileSiteKey: TURNSTILE_SITE_KEY,
        uploadPhoto,
        abandonUpload,
        getSignedPhotoUrl,
        getPhotoUrl,
        createLetter,
        updateLetter,
        fetchLetter,
        verifyEditToken,
        revokeLetter,
        saveEditToken,
        getEditToken,
        removeEditToken,
        hasEditAccess,
        buildShareUrl,
        buildRecoveryUrl,
        consumeRecoveryHash,
        isLocalPreviewHost
    };
})();
