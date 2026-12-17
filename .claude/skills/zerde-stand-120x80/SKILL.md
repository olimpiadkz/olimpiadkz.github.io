---
name: "zerde-stand-120x80"
description: "Build or edit a 120×80 cm three-panel Зерде science-project stand (стенд, Зерде стенді) from the user's docx/pdf/pptx: light colourful creative design, uniform Times New Roman side text, real photos, QR, curves PDF + 600 dpi TIFF + editable PDF."
---

# Зерде ғылыми стенді 120 × 80 см (Jarvis)

The user (a Kazakh stand designer) calls the assistant **Jarvis**. Reply in the user's language (usually Kazakh, sometimes Kyrgyz/Uzbek/Russian words). Stand text = language of the project material (Kazakh or Russian).

## 1. Read and analyse everything first
- docx → `pandoc X.docx -t plain --wrap=none`; images: `unzip -o X.docx 'word/media/*'`. pptx → python-pptx text + `unzip 'ppt/media/*'`. pdf → pdftotext + pdfimages + page renders.
- Make a montage of all images and look at them before designing.
- Use ONLY the given text, numbers, results, photos, sources and links. Copy texts and numbers exactly. Never invent results, experiments, sources or links. If a project has no real data, show the product/method instead and tell the user what is missing.
- NO student, supervisor or school names / school numbers on the stand (skip review letters, award photos with faces and names).
- Do not use watermarked images (Adobe Stock, «Сократик» etc.) or AI slide pictures; use the project's own photos.
- If the source contradicts itself, keep the source values and list the contradictions at the end.
- When asked for «сараптама/анализ», list honestly: contradictions, percentages that don't fit the sample size (e.g. 90% of 46 = 41,4), gender/person mismatches in the defence text, AI-disclosure paragraphs, weak methodology, low-resolution photos.

## 2. Fixed geometry and layout
- 1200 × 800 mm landscape; panels 300 / 600 / 300 mm with dashed fold lines at x = 300 and x = 900. Columns: left x 13–287, centre 314–886, right 913–1187; top 12 mm, bottom 11 mm. Nothing important crosses a fold.
- **Left:** Өзектілігі / Актуальность, Мақсаты, Болжам (if present), Міндеттері (numbered circles), Әдістері (chips), optional Жаңалығы, Объект/предмет, a small illustrated card (materials etc.).
- **Centre:** top block (~135–142 mm): **cipher box 14×7 cm at the top-left** labelled «Тіркеу коды (шифр)» / «Регистрационный код (шифр)»; title level with the cipher; subtitle bar; custom illustrations around the title. Then a dark «Зерттеу сұрағы» bar. Then a big «НЕГІЗГІ НӘТИЖЕ» block (real photos, charts of the real numbers, calculations). Then a lower row (experiment steps with photos / survey bars / authored product steps).
- **Right:** Қорытынды (bullets), Практикалық маңызы, Ұсыныстар / дальнейшая работа, Дереккөздер, **big QR (~80 mm) only if a link is given** or the user asks to QR a document (§6).
- Photos shown FULL (correct aspect or object-fit: contain), large, never cramped, never covered by decorations.

## 3. Style the user likes / dislikes
- Likes: light, bright, colourful backgrounds (gradients + subtle dots, bubbles, waves); a strong creative title area (gradient banner, custom duotone SVG illustrations of the topic objects, sparkles, hex grids); coloured pill headers with round white icon badges; cards in varied pastel tints (teal, warm, purple, green); big centre content and big numbers; icons in survey rows.
- Dislikes: plain/weak designs («әлсіз», «қарапайым»), too dark backgrounds (unless the client asks, e.g. galaxy colours for a space topic), orange cards with white text, cramped photos, too cartoonish OR too serious.
- Fonts: side panel body = **Times New Roman (Liberation Serif fallback), ONE uniform size, as large as fits** (typically 28–43 pt; sources may be 0.8×). Title ≥ 44 pt (usually 70–96 pt Montserrat 900), headers ≥ 26 pt, centre body ≥ 18 pt. Fonts in /home/claude/fonts (montserrat, caveat, nunito…).
- Print robustness: no rgba/opacity on print elements; solid colours and solid offset shadows. A raster background (e.g. galaxy) is one full-stand image placed under all three panels with background-position offsets so the panels join.

## 4. Build pipeline (HTML → headless Chrome)
- Project folder `/home/claude/pNN/` with `img/`, `gen.py` (writes stand.html; arg1 = side font size in pt) and an art module (`svg(body,w,vb)`, `ICONS` dict, `ic(name,w)`, topic illustration functions).
- Side columns `.col.S` get `--sz:{SZ}pt`; side cards `flex:1 1 auto`; body text `font-family:TNR; font-size:var(--sz)`. CSS needs `@page { size:1200mm 800mm; margin:0 }`.
- Overflow self-check at the end of the page:
```js
document.fonts.ready.then(()=>{const bad=[];document.querySelectorAll('.cd, .box, .res, .rq').forEach(e=>{if(e.scrollHeight>e.clientHeight+2)bad.push(e.className+' '+e.scrollHeight+'/'+e.clientHeight)});document.querySelectorAll('.col').forEach(e=>{if(e.scrollHeight>e.clientHeight+2)bad.push('col '+e.scrollHeight+'/'+e.clientHeight)});document.body.setAttribute('data-report',bad.join(' | '))})
```
- chk.sh (empty report = fits):
```bash
python3 gen.py $1 $2 && google-chrome --headless=new --no-sandbox --disable-gpu --allow-file-access-from-files --virtual-time-budget=30000 --window-size=4536,3024 --dump-dom file://$PWD/stand.html | grep -o 'data-report="[^"]*"'
```
- rend.sh (must pass `$1 $2` to gen.py):
```bash
python3 gen.py $1 $2 && google-chrome --headless=new --no-sandbox --disable-gpu --allow-file-access-from-files --virtual-time-budget=30000 --no-pdf-header-footer --print-to-pdf=stand.pdf file://$PWD/stand.html; pdftoppm -r 36 -png -singlefile stand.pdf prev
```
- Check the PDF is 3402 × 2268 pt. Bisect the largest side size that fits; report the real size used.
- Always look at prev.png and zoomed crops before sending; fix overlaps, empty areas, tiny text.
- Low-res photos: upscale ×4 with spandrel Real-ESRGAN (`/tmp/x4.pth`) and ask the user for originals.

## 5. Deliverables (always)
```bash
N=out/Name; cp stand.pdf ${N}_120x80.pdf   # editable PDF
gs -q -o ${N}_120x80_krivoy.pdf -sDEVICE=pdfwrite -dNoOutputFonts -dPDFSETTINGS=/prepress -dDownsampleColorImages=false -dPassThroughJPEGImages=true -dAutoRotatePages=/None stand.pdf   # кривой
pdftoppm -r 600 -tiff -singlefile stand.pdf /tmp/t   # then PIL: Image.MAX_IMAGE_PIXELS=None; save compression='tiff_adobe_deflate', dpi=(600,600)
```
- `pdffonts` on the кривой PDF must list no fonts. Send preview PNG + кривой PDF + 600 dpi TIFF + editable PDF with SendUserFile.
- If the user asks for split panels: three pages 300×800 / 600×800 / 300×800 mm from the same artwork (pymupdf show_pdf_page with clip).

## 6. QR
- `qrcode.QRCode(border=2, error_correction=ERROR_CORRECT_M, box_size=20)`, dark navy on white, ~80 mm, in a dark card with «толық мәтін / полный текст» label. Verify by decoding the final rendered PDF with cv2.QRCodeDetector.
- To QR a Word document: pandoc → standalone HTML with embedded images, remove names/school lines, replace `<title>` (pandoc may mangle it → U+FFFD publish error), publish as an artifact, QR its URL, and tell the user to set **Share → Public** themselves.

## 7. Edits and client changes
- Keep each version (gen_v1.py …) and export new files with _v2/_v3 suffixes.
- Client text changes: replace exactly what they ask; if they don't give the new text, write one from the material and say so.
- Editable PowerPoint for clients: background screenshot with text hidden (`color:transparent; -webkit-text-fill-color:transparent`) + text boxes and images positioned from the DOM.
- Editing an existing stand PDF when the user says "change nothing else": pymupdf `page.replace_image(xref, filename=...)` for photo swaps, redaction with `images=PDF_REDACT_IMAGE_NONE, graphics=PDF_REDACT_LINE_ART_NONE` to remove a label, `insert_text` with the same font/size/colour/baseline.

## 8. Final check and message
- All source sections covered; numbers unchanged; no names; spelling correct; nothing overflows; photos full and sharp; QR decodes to the exact URL.
- Short summary in the user's language: what is where, the side font size, honest limitations (missing photos, no QR link, private artifact), contradictions found. No long recap.