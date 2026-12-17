---
name: "rgzhk-stand-120x143"
description: "Build or edit print-ready 9–11 grade Republican science-project competition stands (120×120 stand + 100×23 title panel = 120×143 PDF), creative premium design, curves export."
---

# РҒЖК 9–11 стенді (120×120 + тақырып 100×23) — бекітілген әдіс

Use for any request about a science-project stand (стенд, тақырыптық панель, кривой, клиент тапсырмасы) for the 9–11 grade Republican Science Projects Competition. Reply in the user's language (usually Kazakh; sometimes Russian/Uzbek). Client messages forwarded from WhatsApp are the task itself — just do it.

## 1. Competition rules (always check)
- Stand 1200 × 1200 mm, three panels: left 300, centre 600, right 300 mm.
- Title panel 1000 × 230 mm, placed above the stand, centred (x 100–1100 mm). Only if the user says so for one specific project, use another size (e.g. 900 × 200) — for that project only.
- FORBIDDEN on stand/title: participant or supervisor names, school number/name, city/village/region names that identify the school, logos, brands, trademarks. Blur (PIL GaussianBlur box) brand logos on equipment, car plates, personal names, API keys/bot tokens, secrets in screenshots. Verify the blur visually.
- Figures and tables numbered consecutively (1-сурет, 1-кесте) with a short caption.
- Text language = source language. Keep source wording and numbers exact; never invent results, data, sources or links. QR only from a real link the user gave; check it decodes (pyzbar/cv2) and opens.

## 2. Deliverables (default set)
1. `Стенд_және_тақырып_бір_бетте.pdf` — one page 1200 × 1430 mm (title on top centred, stand below).
2. `Стенд_120x120см.pdf` and `Тақырыптық_панель_100x23см.pdf`.
3. When asked for «кривой» (typography wants it): curves versions — all text converted to outlines:
   `gs -q -dNOPAUSE -dBATCH -sDEVICE=pdfwrite -dNoOutputFonts -dCompatibilityLevel=1.6 -dPDFSETTINGS=/prepress -dDownsampleColorImages=false -dDownsampleGrayImages=false -dAutoRotatePages=/None -sOutputFile=X_кривые.pdf X.pdf`
   Then check `pdffonts` lists 0 fonts, page size unchanged, and a low-res render matches the original. Name files `..._кривые.pdf`. Explain «кривой» = text turned into vector shapes, no fonts needed at print shop, text no longer editable.
- Several stands «бір PDF»: merge on one tall page (or one page each if asked) with a small gap, using pymupdf `show_pdf_page` (vector, no quality loss), then curves.
- Send files with SendUserFile. Raster > 8000 px fails → zip it.

## 3. Workflow
1. Read everything: docx (pandoc), pdf (pdftotext + render pages + pdfimages), pptx, txt, photos, links (Genially etc.). List sections, numbers, figures.
2. Note contradictions in the source (wrong arithmetic, duplicated sections, a part about a different topic, inconsistent %, duplicated figure numbers, names visible in screenshots). Keep source values; report them at the end.
3. Plan panels: LEFT = scientific basis (Өзектілігі, Мақсаты, Міндеттері, Нысаны/Пәні, Гипотеза, theory). CENTRE = methods, experiment, photos, results (charts/tables), main findings. RIGHT = results discussion, product/practical value, Қорытынды, ұсыныстар, QR. If the user asks for a specific order (e.g. experiment results first), follow it.
4. Shorten long text a bit when the user asks, but don't change meaning; remove words the user bans.
5. Build HTML → PDF, check, export, send, short report.

## 4. Build technique (HTML in mm → Chrome PDF)
- Project folder per stand: `build.py` (writes stand.html + header.html), `render.py`, `export.py`, `img/`, `package/` (Noto Sans fontsource 400/600/700/800 css+files), `out/`, `curves/`.
- Fonts: Noto Sans (body), Lora variable (/usr/share/fonts/truetype/google-fonts/Lora-Variable.ttf + Italic) for elegant headings, Inter (/usr/share/fonts/opentype/inter/) for modern look. Embed via @font-face file:// URLs.
- Per-panel font scale env vars FL/FC/FR and title HT: build CSS in pt, then scale with a regex per panel (selectors prefixed .L/.C/.R) so each panel fills its height exactly.
- render.py: Playwright with /usr/bin/google-chrome, viewport in mm (96/25.4 px per mm), emulate print, measure free mm per panel and horizontal overflow of cards, then `page.pdf(width='1200mm', height='1200mm', print_background=True)`. Tune FL/FC/FR until free space ≈ 0–5 mm and overflow = 0. Always re-run render before export (stale PDFs otherwise).
- export.py: pymupdf — exact-size pages; combined page 1200×1430 with `show_pdf_page(Rect(100,0,1100,230)mm, header)` and stand at y 230.
- Avoid CSS class collisions; use `min-width:0` in grids, em units; no rgba/opacity/blur filters in print; solid colours and solid offset shadows.
- Photos: equal frames in a row (same size), `object-fit:cover` with chosen object-position, unless the user says «шетін қима» → `object-fit:contain`, equal heights, widths by aspect ratio (no crop, no letterbox where possible).
- Charts/diagrams: draw as inline SVG from the real data (bars, donuts, flow chains, formula cards with explanation of each symbol next to the formula).
- Long titles: split into balanced lines, never leave one word alone on the last line.

## 5. Design the user liked (aim for this)
The user rejects «қарапайым» designs. Title panel and section cards must be creative, premium, thematic:
- Title panel: rich themed background (gradient + ornament/pattern + thematic SVG motifs), big bold balanced title, decorative frame. Example that was approved: Таңбалы тас — dark stone/ochre palette, petroglyph motifs, Kazakh ornament borders; Түйе сүті — warm brown/sand/cream palette, dunes, Kazakh ornament (қошқар мүйіз) pattern; Нейросеть — vivid modern gradients and colour accents.
- Background: one consistent pattern across all three panels (dots/ornaments), double thin frame (solid + dashed gold).
- Section cards: numbered badges (01, 02…), coloured header bar + icon, soft tinted backgrounds alternating by section, accent colour per card; key numbers in big bold «stat» tiles; findings in a highlighted conclusion card.
- Jury must grasp the project in seconds: hero visual or photo row + key results chart near the top of the centre panel.
- Readable at 1–1.5 m: body ≥ ~14–16 pt real size, headings much larger; no tiny text, no empty holes.
- National ornaments when the topic is Kazakh-themed; colour palette tied to the topic.

## 6. Editing a client's existing PDF (not my design)
- «Ештеңе өзгертпе» → work directly on their PDF with pymupdf: overlay, redraw, `replace_image`, cover areas with the exact background colour and redraw the background pattern only there.
- Inserting a new section (e.g. KazPhytoAI): cut the column into segments with `show_pdf_page(..., clip=)`, scale them uniformly (keep side margins small — if scaling leaves big side gaps, ask/offer to remove some less important pictures instead), render the new card in HTML matching their fonts/colours/border/radius/badge style, place it between segments, renumber badges by overlaying same-colour rounded rects with white text in the same font.
- New figures: continue numbering after the existing last number to avoid renumbering the whole stand; mention gaps/duplicates in numbering to the user.
- Resize-only jobs (e.g. Etnomarshrut): check page size in mm, image resolution at print size, fix to the exact size.

## 7. Final check and report
- Sizes in mm verified; all source sections present; numbers exact; no names/school/brands; figures numbered; nothing overflows or crosses panel borders; QR decodes; curves have 0 fonts.
- Look at renders (whole stand + zoomed crops) before sending.
- Final message (short, user's language): files sent, what changed, what was blurred, honest limitations, contradictions found in the source.