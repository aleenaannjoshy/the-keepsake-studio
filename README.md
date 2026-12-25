# The Keepsake Studio ♡

A vintage-inspired digital letter and keepsake studio where people can create, personalise, and share meaningful memories with the people who matter.

🔗 **[Live Demo](https://aleenaannjoshy.github.io/the-keepsake-studio/)**

## ✨ Features

### Vintage Christmas 2026 Homepage
- Warm parchment and burgundy stationery aesthetic.
- Illustrated envelope, Polaroid collage, and keepsake experience gallery.

### Christmas Letter Editor (`editor.html`)
- Live letter preview with recipient, title, message, and sender fields.
- Six curated vintage and handwritten fonts.
- Four archival paper themes: Warm Cream, Aged Parchment, Dusty Rose, and Pine Forest.
- Polaroid photo uploads with automatic image resizing.
- 24 scrapbook stickers organised into categories.
- Interactive sticker controls: drag, resize, rotate, duplicate, delete, and layer ordering.
- Keyboard shortcuts (`Delete` / `Backspace`, `Escape`).
- Resizable split-panel workspace on desktop.
- Local draft saving with `localStorage`.

### Save & Share with Unique Links
- Stores letters in Supabase PostgreSQL and photos in Supabase Storage.
- Generates unique, unguessable share links that recipients can open without logging in.
- Uses Row Level Security (RLS), validated RPC functions, and creator-only edit tokens.
- Allows creators to update saved letters through their existing share links.
- Supports downloading and printing letters as PDFs.

### Saved Letter Viewer (`letter.html`)
- Retrieves shared letters using unique URLs.
- Provides share, copy link, and native sharing options for creators.
- Offers a clean reading experience for recipients.

## 🛠️ Tech Stack

- **Frontend:** HTML5, CSS3, Vanilla JavaScript
- **Backend & Database:** Supabase, PostgreSQL
- **Storage:** Supabase Storage
- **Security:** Row Level Security (RLS), RPC functions, SHA-256 token hashing
- **Deployment:** GitHub Pages

## 📁 Project Structure

| File | Description |
|---|---|
| `index.html` | Homepage |
| `style.css` | Shared styles and responsive design |
| `script.js` | Homepage interactions |
| `editor.html` | Christmas letter editor |
| `editor.css` | Editor, sticker, viewer, and print styles |
| `editor.js` | Editor functionality and Supabase integration |
| `letter.html` | Shared letter viewer |
| `letter.js` | Fetches and renders shared letters |
| `supabase-config.js` | Supabase REST and Storage client |
| `supabase/schema.sql` | Database schema, RLS policies, RPC functions, and storage setup |

## 🚀 Running Locally

1. Clone this repository:
   ```bash
   git clone https://github.com/aleenaannjoshy/the-keepsake-studio.git
   ```
2. Open the project folder.
3. Open `index.html` using a local development server.
4. Configure your own Supabase project and update the frontend configuration before using database-dependent features.

No frontend framework or build step is required.

## 👩‍💻 Developer

**Aleena Ann Joshy**

- [GitHub](https://github.com/aleenaannjoshy)
- [LinkedIn](https://www.linkedin.com/in/aleena-ann-joshy-766628330/)
