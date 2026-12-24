# The Keepsake Studio

A vintage digital letter & keepsake studio built with pure HTML, CSS, and Vanilla JavaScript.

## Features

- **Vintage Christmas 2026 Homepage** — Warm parchment & burgundy stationery aesthetic, illustrated envelope & Polaroid collage, and keepsake experience gallery.
- **Christmas Letter Editor (`editor.html`)**
  - Live letter preview with recipient, title, message, and sender fields
  - 6 curated vintage & handwritten fonts
  - 4 archival paper themes (*Warm Cream*, *Aged Parchment*, *Dusty Rose*, *Pine Forest*)
  - Polaroid photo upload with translucent washi tape & remove button (auto-resizes large phone photos for reliable saving)
  - 24 scrapbook stickers grouped by category (Love & Ribbons, Botanical & Vintage, Sparkles, Christmas)
  - Percentage-based placement so stickers stay aligned across desktop & mobile
  - Interactive drag, 4-corner resize, top rotation pin, layer ordering (back/front), duplicate, delete, and keyboard shortcuts (`Delete`/`Backspace`, `Escape`)
  - Resizable split-panel workspace on desktop
  - Saves locally with `localStorage`
- **Save & Share with Unique URLs (Supabase)**
  - Stores letters in Postgres (`public.letters`) and Polaroid photos in Supabase Storage (`letter-photos`)
  - Each saved letter gets a unique unguessable link (`letter.html?id=<share_id>`) anyone can open with **no login**
  - Protected with Row Level Security (RLS), validated RPC functions (`create_letter`, `get_letter_by_share_id`, `update_letter`), and a creator-only SHA-256 hashed `edit_token` so only the creator's browser can update an existing link
  - Preserves **Download / Print PDF** on every letter
- **Saved Letter Viewer (`letter.html`)**
  - Fetches shared letters by `?id=<share_id>` (with local draft fallback when no `?id=` is provided)
  - Displays a **Share link / Copy link / Native Share** panel for creators and keeps a clean reading view for recipients

## Project Files

- `index.html` — Homepage
- `style.css` — Shared design tokens, navigation, homepage styles, and responsive rules
- `script.js` — Homepage scroll & reveal interactions
- `editor.html` — Christmas Letter Creator page
- `editor.css` — Consolidated editor, sticker handles, Share panel, letter viewer, and print styles
- `editor.js` — Live preview, themes, photo upload, sticker controls, panel resizing, and Supabase Save & Share
- `letter.html` — Shared letter viewing & Share panel page
- `letter.js` — Fetches and renders shared letters from Supabase (or local draft fallback)
- `supabase-config.js` — Zero-dependency Supabase REST & Storage client (uses publishable key only)
- `supabase/schema.sql` — Database table, RLS, RPC functions, and Storage bucket setup SQL

## Running Locally

Open `index.html` directly in any modern browser — no build step, backend, or framework required.
