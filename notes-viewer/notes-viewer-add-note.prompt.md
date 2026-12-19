# Prompt: Add a lecture note to notes-viewer

The user wants you to read all the filed in this workspace. They are all either pdf or markdown files, coming from university lectures' slides and/or the user's notes on them. They don't want to lose any information, and they don't want to gain any extra information. They need a clean merge; you are allowed to move sections around to make it easier to understand if needed.

Do not add anything extra yourself.

You are helping add a university lecture note to the `notes-viewer` module. The viewer is a static site: a Markdown file supplies the note body, local image files supply any pictures, and an entry in `notes-viewer/notes/manifest.json` makes the note appear in the sidebar. No build step is required.

Use the lecture material, course, title, date, and images supplied by the user. If a detail is missing, derive it from the source when that is safe; do not invent a date or a source fact. Ask only when a missing detail blocks the task.

You should also include images from the PDFs in the final markdown.

## Files to create and update

Use a unique, lowercase, kebab-case id for the note. If the user does not provide one, make one from the title, for example:

`lecture-07-linear-regression`

Create:

- `notes-viewer/notes/<id>.md` — the note body.
- `notes-viewer/notes/assets/<id>/` — a folder for every image used by this note.

Update:

- `notes-viewer/notes/manifest.json` — append one entry to the existing `notes` array. Preserve the rest of the file, including the order of existing notes. Keep the JSON valid.

Never change the viewer code for a new note unless the user explicitly asks.

## Markdown file

- Write the note in GitHub-flavored Markdown.
- Do not add front matter or an H1 title. The viewer displays `title` from the manifest above the note. Start the body with `##`.
- Use `##` for the main sections and `###` for subsections. The viewer builds its table of contents from those levels.
- Write a study-ready explanation rather than a transcript. Use short paragraphs, definitions, examples, and summaries.
- Use `**bold**` for key terms, bullet or numbered lists for steps, tables for comparisons, and task lists (`- [ ]` / `- [x]`) for self-checks when useful.
- Use blockquotes for definitions, warnings, or exam tips.
- Put code in fenced blocks and add a language label after the opening fence (for example, `python` after three backticks).
- Write inline mathematics as `$...$` and display mathematics as `$$...$$`. For display math, put the opening and closing `$$` on their own lines. Use valid KaTeX syntax. TeX escapes such as `\{` and `\}` are supported.
- Use links sparingly and keep them accurate.
- Do not add `<script>`, `<iframe>`, forms, inline styles, or other unnecessary raw HTML.

Example:

```md
## Least-squares regression

Given observations $(x_i, y_i)$, the least-squares line minimizes

$$
\sum_{i=1}^{n}\left(y_i-\beta_0-\beta_1 x_i\right)^2.
$$

> **Key idea:** the residuals are the vertical gaps between the observations and the fitted line.

### Normal equations

The minimizer satisfies

$$
X^\top X\hat{\beta}=X^\top y.
$$

- [ ] State the least-squares objective from memory.
- [ ] Re-derive the normal equations.
```

## Images

Put every image this note needs in:

`notes-viewer/notes/assets/<id>/`

Use a web-friendly, descriptive filename such as `residual-plot.png` or `bfs-levels.png`. PNG, JPEG, WebP, GIF, and SVG work. Use lowercase names without spaces where possible. If images were extracted with Poppler, for example `pdfimages -png lecture.pdf extracted/image`, copy the relevant outputs into the note's asset folder and give them meaningful names. Do not keep unused extracted images.

Reference each image from the Markdown using ordinary image syntax:

```md
![Residuals plotted against fitted values](notes/assets/lecture-07-linear-regression/residual-plot.png)

*Figure 1 — Residuals against fitted values.*
```

Important: image URLs resolve from the **viewer root** (`notes-viewer/`), not from the Markdown file's folder. Therefore use `notes/assets/<id>/<file>`, not `assets/<id>/<file>`. Use exact case-sensitive filenames and no leading slash. Write meaningful alt text describing what the image shows; add an italic caption on the following line when it helps.

Create or copy the actual image files as part of the task. Never leave an image reference pointing to a file that does not exist. If you cannot create an image in your environment, insert an HTML comment instead of a broken image link and tell the user exactly which file still needs to be added.

## Manifest entry

Add an object with this shape:

```json
{
  "id": "lecture-07-linear-regression",
  "title": "Lecture 07 — Linear regression",
  "course": "Statistics",
  "date": "2026-12-19",
  "summary": "Least squares, the normal equations, and how to read residuals.",
  "tags": ["regression", "least-squares"],
  "file": "notes/lecture-07-linear-regression.md"
}
```

- `id`: unique; only letters, digits, `_`, and `-`; must start with a letter or digit. The same id is used for the asset folder.
- `title`: the title shown at the top of the note.
- `course`: the sidebar group name. Notes are grouped by course in the order courses first appear.
- `date`: the lecture date as `YYYY-MM-DD`, or omit it if unknown.
- `summary`: one short sentence for the sidebar/search index.
- `tags`: a short array of lowercase search terms.
- `file`: path to the Markdown file relative to `notes-viewer/`, for example `notes/<id>.md`.

The manifest order controls the order of notes within each course. Do not create a second manifest. Do not rename the existing file.

## Checklist before finishing

1. The Markdown file exists and starts with `##`, not an H1 or front matter.
2. Every referenced image exists under `notes-viewer/notes/assets/<id>/`, and its Markdown path starts with `notes/assets/<id>/`.
3. The manifest still parses as JSON and the new `id` is unique.
4. The manifest `file` and the actual Markdown path match.
5. Equations, code fences, tables, and lists are closed correctly.
6. No unrelated notes, entries, or viewer code were changed.

If you have repository access, make the file edits directly. Otherwise, output the complete Markdown file, the manifest object to append, the list of image files needed, and the exact target paths. Finish by stating what was added and whether any images remain to be supplied.
