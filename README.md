# Lakshi's Birthday

A responsive, single-page birthday gift built with HTML, CSS, vanilla JavaScript and the Canvas API. It works directly from a static host such as GitHub Pages.

## Add the personal media

1. Put four permitted personal photographs in `assets/photos/` named exactly:
   - `photo1.jpg`
   - `photo2.jpg`
   - `photo3.jpg`
   - `photo4.jpg`
2. Put your permitted birthday audio file in `assets/music/happy-birthday.mp3`.
3. Put your permitted memory video in `assets/videos/our-memory.mp4`.

The site shows tasteful placeholders if photographs or the video are missing. Missing audio does not prevent the gift, letter or animations from working.

## Edit the letter

Open `index.html` and find the comment beginning `EDIT YOUR LETTER HERE`. Replace the placeholder paragraphs inside `<p class="letter-paragraph">...</p>` blocks. To add more paragraphs, copy an existing paragraph block and place it beside the other paragraph blocks. The letter naturally scrolls and supports a long message.

The photo blocks can remain between paragraphs; captions can be edited in the corresponding `<figcaption>`.

The video scrapbook block is also inside `index.html`. Move the entire `<figure class="memory-video">...</figure>` block to place the video anywhere in the letter. Edit the `<figcaption>` inside that block to change its caption.

Change the handwritten signature in:

```html
<p class="signature">With lots of love,<br><span>[MY NAME]</span></p>
```

Replace `[MY NAME]` with your name.

## Run locally

Because this is a static website, any simple local server works. From the project folder:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000/lakshi-birthday/` from the parent folder, or open `http://localhost:8000/` while the server is run from inside `lakshi-birthday`.

You can also open `index.html` directly, though a local server is recommended for reliable media loading.

## Deploy with GitHub Pages

1. Put the `lakshi-birthday` folder at the repository root, or copy its contents to the repository root.
2. Commit and push all files.
3. In GitHub, open **Settings → Pages**.
4. Select the repository's main branch and the `/ (root)` folder.
5. Save and wait for GitHub Pages to publish it.

All media paths are relative, so the site is compatible with GitHub Pages. Google Fonts are optional and have local fallbacks.
