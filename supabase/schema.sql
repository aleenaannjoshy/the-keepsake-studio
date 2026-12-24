-- The Keepsake Studio — Supabase Schema & Private Storage Setup
-- Applied to project: keepsake-studio (mnelmuyvkiptryxfjyxy)

CREATE TABLE IF NOT EXISTS public.letters (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    share_id text NOT NULL UNIQUE CHECK (char_length(share_id) BETWEEN 10 AND 32),
    edit_token_hash text NOT NULL,
    recipient text NOT NULL DEFAULT '' CHECK (char_length(recipient) <= 100),
    title text NOT NULL DEFAULT '' CHECK (char_length(title) <= 120),
    message text NOT NULL DEFAULT '' CHECK (char_length(message) <= 10000),
    sender text NOT NULL DEFAULT '' CHECK (char_length(sender) <= 100),
    font text NOT NULL DEFAULT '''Cormorant Garamond'', Georgia, serif' CHECK (char_length(font) <= 120),
    paper_theme text NOT NULL DEFAULT 'cream' CHECK (paper_theme IN ('cream', 'parchment', 'rose', 'green')),
    background text NOT NULL DEFAULT '#fffbf2' CHECK (char_length(background) <= 64),
    decorations jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (
        jsonb_typeof(decorations) = 'array'
        AND jsonb_array_length(decorations) <= 100
        AND octet_length(decorations::text) <= 16384
    ),
    photo_path text CHECK (
        photo_path IS NULL OR (
            char_length(photo_path) <= 180
            AND photo_path ~ '^[A-Za-z0-9_-]+\.(jpg|jpeg|png|webp)$'
        )
    ),
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

-- Enable RLS and block all direct anon/authenticated table access.
ALTER TABLE public.letters ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.letters FROM PUBLIC, anon, authenticated;

-- Rate-limit tracking table for anonymous photo uploads (service_role only)
CREATE TABLE IF NOT EXISTS public.upload_rate_limits (
    ip_hash text PRIMARY KEY,
    window_start timestamptz NOT NULL DEFAULT now(),
    request_count integer NOT NULL DEFAULT 1
);

ALTER TABLE public.upload_rate_limits ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.upload_rate_limits FROM PUBLIC, anon, authenticated;

-- Helper: generate URL-safe random token
CREATE OR REPLACE FUNCTION public.generate_url_token(p_bytes integer)
RETURNS text
LANGUAGE sql
VOLATILE
SET search_path = ''
AS $$
    SELECT replace(
        replace(
            translate(encode(extensions.gen_random_bytes(p_bytes), 'base64'), '+/', '-_'),
            '=',
            ''
        ),
        E'\n',
        ''
    );
$$;

REVOKE ALL ON FUNCTION public.generate_url_token(integer) FROM PUBLIC, anon, authenticated;

-- Helper: validate decorations payload size and structure
CREATE OR REPLACE FUNCTION public.validate_decorations(p_decorations jsonb)
RETURNS jsonb
LANGUAGE plpgsql
IMMUTABLE
SET search_path = ''
AS $$
BEGIN
    IF p_decorations IS NULL THEN
        RETURN '[]'::jsonb;
    END IF;

    IF jsonb_typeof(p_decorations) <> 'array' THEN
        RAISE EXCEPTION 'Invalid decorations format' USING ERRCODE = '22023';
    END IF;

    IF jsonb_array_length(p_decorations) > 100 THEN
        RAISE EXCEPTION 'Too many decorations (maximum 100)' USING ERRCODE = '22023';
    END IF;

    IF octet_length(p_decorations::text) > 16384 THEN
        RAISE EXCEPTION 'Decorations payload is too large' USING ERRCODE = '22023';
    END IF;

    RETURN p_decorations;
END;
$$;

REVOKE ALL ON FUNCTION public.validate_decorations(jsonb) FROM PUBLIC, anon, authenticated;

-- Helper: sliding-window rate limit check (called by Edge Function with service_role)
CREATE OR REPLACE FUNCTION public.check_upload_rate_limit(
    p_ip_hash text,
    p_max_requests integer DEFAULT 10,
    p_window_seconds integer DEFAULT 900
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_now timestamptz := now();
    v_count integer;
BEGIN
    IF p_ip_hash IS NULL OR char_length(p_ip_hash) < 16 THEN
        RETURN false;
    END IF;

    INSERT INTO public.upload_rate_limits (ip_hash, window_start, request_count)
    VALUES (p_ip_hash, v_now, 1)
    ON CONFLICT (ip_hash) DO UPDATE SET
        request_count = CASE
            WHEN public.upload_rate_limits.window_start + make_interval(secs => p_window_seconds) <= v_now
                THEN 1
            ELSE public.upload_rate_limits.request_count + 1
        END,
        window_start = CASE
            WHEN public.upload_rate_limits.window_start + make_interval(secs => p_window_seconds) <= v_now
                THEN v_now
            ELSE public.upload_rate_limits.window_start
        END
    RETURNING request_count INTO v_count;

    RETURN v_count <= p_max_requests;
END;
$$;

REVOKE ALL ON FUNCTION public.check_upload_rate_limit(text, integer, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.check_upload_rate_limit(text, integer, integer) TO service_role;

-- 1. Create a new shareable letter (returns share_id + creator's secret edit_token)
CREATE OR REPLACE FUNCTION public.create_letter(
    p_recipient text,
    p_title text,
    p_message text,
    p_sender text,
    p_font text,
    p_paper_theme text,
    p_background text,
    p_decorations jsonb,
    p_photo_path text DEFAULT NULL
)
RETURNS TABLE (share_id text, edit_token text, created_at timestamptz)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_share_id text;
    v_edit_token text;
    v_edit_token_hash text;
    v_created_at timestamptz;
    v_clean_photo text := NULLIF(btrim(COALESCE(p_photo_path, '')), '');
    v_clean_decorations jsonb;
BEGIN
    IF v_clean_photo IS NOT NULL AND (
        char_length(v_clean_photo) > 180
        OR v_clean_photo !~ '^[A-Za-z0-9_-]+\.(jpg|jpeg|png|webp)$'
    ) THEN
        RAISE EXCEPTION 'Invalid photo reference' USING ERRCODE = '22023';
    END IF;

    IF char_length(COALESCE(p_message, '')) > 10000 THEN
        RAISE EXCEPTION 'Message exceeds the 10,000 character limit' USING ERRCODE = '22023';
    END IF;

    v_clean_decorations := public.validate_decorations(p_decorations);
    v_share_id := public.generate_url_token(9);
    v_edit_token := public.generate_url_token(24);
    v_edit_token_hash := encode(extensions.digest(v_edit_token, 'sha256'), 'hex');

    INSERT INTO public.letters (
        share_id, edit_token_hash, recipient, title, message, sender,
        font, paper_theme, background, decorations, photo_path
    ) VALUES (
        v_share_id,
        v_edit_token_hash,
        left(COALESCE(p_recipient, ''), 100),
        left(COALESCE(p_title, ''), 120),
        COALESCE(p_message, ''),
        left(COALESCE(p_sender, ''), 100),
        left(COALESCE(p_font, '''Cormorant Garamond'', Georgia, serif'), 120),
        CASE WHEN p_paper_theme IN ('cream', 'parchment', 'rose', 'green') THEN p_paper_theme ELSE 'cream' END,
        left(COALESCE(p_background, '#fffbf2'), 64),
        v_clean_decorations,
        v_clean_photo
    )
    RETURNING public.letters.created_at INTO v_created_at;

    RETURN QUERY SELECT v_share_id, v_edit_token, v_created_at;
END;
$$;

REVOKE ALL ON FUNCTION public.create_letter(text, text, text, text, text, text, text, jsonb, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.create_letter(text, text, text, text, text, text, text, jsonb, text) TO anon, authenticated;

-- 2. Fetch a single letter by exact unguessable share_id (never exposes edit_token_hash)
CREATE OR REPLACE FUNCTION public.get_letter_by_share_id(p_share_id text)
RETURNS TABLE (
    share_id text, recipient text, title text, message text, sender text,
    font text, paper_theme text, background text, decorations jsonb,
    photo_path text, created_at timestamptz, updated_at timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    IF p_share_id IS NULL OR char_length(btrim(p_share_id)) < 10 THEN
        RETURN;
    END IF;

    RETURN QUERY
    SELECT
        l.share_id, l.recipient, l.title, l.message, l.sender,
        l.font, l.paper_theme, l.background, l.decorations,
        l.photo_path, l.created_at, l.updated_at
    FROM public.letters AS l
    WHERE l.share_id = btrim(p_share_id)
    LIMIT 1;
END;
$$;

REVOKE ALL ON FUNCTION public.get_letter_by_share_id(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_letter_by_share_id(text) TO anon, authenticated;

-- 3. Update an existing shared letter ONLY when the creator's secret edit_token matches
CREATE OR REPLACE FUNCTION public.update_letter(
    p_share_id text,
    p_edit_token text,
    p_recipient text,
    p_title text,
    p_message text,
    p_sender text,
    p_font text,
    p_paper_theme text,
    p_background text,
    p_decorations jsonb,
    p_photo_path text DEFAULT NULL
)
RETURNS TABLE (share_id text, updated_at timestamptz)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_token_hash text;
    v_updated_at timestamptz;
    v_clean_photo text := NULLIF(btrim(COALESCE(p_photo_path, '')), '');
    v_clean_decorations jsonb;
BEGIN
    IF p_share_id IS NULL OR p_edit_token IS NULL OR char_length(p_edit_token) < 20 THEN
        RAISE EXCEPTION 'Invalid share link or edit token' USING ERRCODE = '42501';
    END IF;

    IF v_clean_photo IS NOT NULL AND (
        char_length(v_clean_photo) > 180
        OR v_clean_photo !~ '^[A-Za-z0-9_-]+\.(jpg|jpeg|png|webp)$'
    ) THEN
        RAISE EXCEPTION 'Invalid photo reference' USING ERRCODE = '22023';
    END IF;

    IF char_length(COALESCE(p_message, '')) > 10000 THEN
        RAISE EXCEPTION 'Message exceeds the 10,000 character limit' USING ERRCODE = '22023';
    END IF;

    v_clean_decorations := public.validate_decorations(p_decorations);
    v_token_hash := encode(extensions.digest(p_edit_token, 'sha256'), 'hex');

    UPDATE public.letters AS l
    SET
        recipient = left(COALESCE(p_recipient, ''), 100),
        title = left(COALESCE(p_title, ''), 120),
        message = COALESCE(p_message, ''),
        sender = left(COALESCE(p_sender, ''), 100),
        font = left(COALESCE(p_font, '''Cormorant Garamond'', Georgia, serif'), 120),
        paper_theme = CASE WHEN p_paper_theme IN ('cream', 'parchment', 'rose', 'green') THEN p_paper_theme ELSE 'cream' END,
        background = left(COALESCE(p_background, '#fffbf2'), 64),
        decorations = v_clean_decorations,
        photo_path = v_clean_photo,
        updated_at = now()
    WHERE l.share_id = btrim(p_share_id)
      AND l.edit_token_hash = v_token_hash
    RETURNING l.updated_at INTO v_updated_at;

    IF v_updated_at IS NULL THEN
        RAISE EXCEPTION 'Not authorized to update this letter' USING ERRCODE = '42501';
    END IF;

    RETURN QUERY SELECT btrim(p_share_id), v_updated_at;
END;
$$;

REVOKE ALL ON FUNCTION public.update_letter(text, text, text, text, text, text, text, text, text, jsonb, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.update_letter(text, text, text, text, text, text, text, text, text, jsonb, text) TO anon, authenticated;

-- 4. Verify a creator's edit_token (used for hash-based creator recovery)
CREATE OR REPLACE FUNCTION public.verify_edit_token(
    p_share_id text,
    p_edit_token text
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_token_hash text;
BEGIN
    IF p_share_id IS NULL OR char_length(btrim(p_share_id)) < 10
       OR p_edit_token IS NULL OR char_length(p_edit_token) < 20 THEN
        RETURN false;
    END IF;

    v_token_hash := encode(extensions.digest(p_edit_token, 'sha256'), 'hex');

    RETURN EXISTS (
        SELECT 1
        FROM public.letters AS l
        WHERE l.share_id = btrim(p_share_id)
          AND l.edit_token_hash = v_token_hash
    );
END;
$$;

REVOKE ALL ON FUNCTION public.verify_edit_token(text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.verify_edit_token(text, text) TO anon, authenticated;

-- 5. Revoke (permanently delete) a shared letter when the creator's edit_token matches
CREATE OR REPLACE FUNCTION public.revoke_letter(
    p_share_id text,
    p_edit_token text
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_token_hash text;
    v_deleted_id uuid;
BEGIN
    IF p_share_id IS NULL OR p_edit_token IS NULL OR char_length(p_edit_token) < 20 THEN
        RAISE EXCEPTION 'Invalid share link or edit token' USING ERRCODE = '42501';
    END IF;

    v_token_hash := encode(extensions.digest(p_edit_token, 'sha256'), 'hex');

    DELETE FROM public.letters AS l
    WHERE l.share_id = btrim(p_share_id)
      AND l.edit_token_hash = v_token_hash
    RETURNING l.id INTO v_deleted_id;

    IF v_deleted_id IS NULL THEN
        RAISE EXCEPTION 'Not authorized to revoke this letter' USING ERRCODE = '42501';
    END IF;

    RETURN true;
END;
$$;

REVOKE ALL ON FUNCTION public.revoke_letter(text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.revoke_letter(text, text) TO anon, authenticated;

-- 6. Storage bucket for Polaroid photos (PRIVATE — all access via keepsake-photos Edge Function)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'letter-photos',
    'letter-photos',
    false,
    3145728,
    ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
    public = EXCLUDED.public,
    file_size_limit = EXCLUDED.file_size_limit,
    allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "Allow keepsake photo uploads" ON storage.objects;
