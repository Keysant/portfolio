# Portfolio v1: notes

Your portfolio is a fake computer desktop drawn to look like a **circuit board**:

- **Boot screen.** A short microcontroller-style start-up log that you can skip.
- **Wallpaper.** Copper traces are "routed" by code, and little signals travel along them.
- **The chip.** Your name is printed on an IC in the middle.
- **Folders.** Four copper folders open as windows. On phones each window fills the screen.

To see it, **double-click `index.html`**. No internet or server needed.
(Fonts load from Google when you're online. Offline it uses built-in fonts and still works.)

---

## What each file does

| File | In plain words |
|---|---|
| `index.html` | The **skeleton**. It lists the parts of the page: boot screen, menu bar, desktop, taskbar. Most of it is empty boxes that `script.js` fills in. At the bottom it loads `data.js` first, then `script.js`. That order matters. |
| `style.css` | The **looks**: colours, fonts, sizes, animations. The top block (`:root`) holds the colour and font *variables*. Change one and it changes everywhere. The `@media (max-width: 720px)` section near the bottom is the phone layout. |
| `data.js` | **All your words.** Name, projects, degree, about me, hobbies, links. You should be able to update the site by editing only this file. |
| `script.js` | The **behaviour**. It reads `data.js` and builds the page. It's split into 8 numbered sections (see the map at the top of the file): helpers, TODO counter, desktop, window content, window manager, wallpaper, boot screen, start. |
| `NOTES.md` | This file. |

### Placeholders
Anything in **[square brackets]** in `data.js` is a placeholder. On the page it gets a **yellow dashed outline**. The **"38 TODOs"** badge in the top bar counts how many are left, including links with an empty `url`. When you reach 0 the badge disappears by itself.

I only wrote things you told me (first year, Formula SAE since October, Altium, Python basics, ROS 2 concepts, Linux, Docker, one ESP32 project with AI-generated code). Everything else is a placeholder. **Please check two things:**
- I assumed you joined Formula SAE in **October 2026**. Fix the year in `data.js` if that's wrong.
- The ESP32 project says it was built with AI-generated code, because that's what you told me. Being upfront about it is a good look. The strongest version adds what *you* debugged or changed (there's a placeholder for that).

### Resume
1. Put your PDF in this folder, next to `index.html` (e.g. `resume.pdf`).
2. In `data.js`, set `url: "resume.pdf"` inside `resume`.

Until then, the button shows a polite "coming soon" message instead of a broken link.

### When something breaks
If the page goes blank or says **"data.js didn't load"**, there's a typo in `data.js`, usually a missing comma or quote. Press **F12**, open the **Console** tab, and the red error tells you the line number.

Tip: the boot screen plays only once per browser tab. Use the **⏻ reboot** button in the top bar to see it again.

---

## How to add a project

1. Open `data.js` and find `projects:` → `items: [`.
2. Copy one whole project block, from its `{` to its matching `},`, comma included.
3. Paste it **right after** `items: [` so the newest project is first.
4. Change the text:

```js
{
  title: "CAN bus logger",                 // name of the project
  date: "Jan 2027",
  status: "in progress",                   // "done", "in progress" or "planned"
  summary: "One sentence about what it does.",
  details: [                               // bullet points, add as many as you like
    "What I built.",
    "What went wrong and how I fixed it.",
  ],
  tags: ["ESP32", "C++"],
  links: [
    { label: "Code", url: "https://github.com/you/repo" },
  ],
  image: "images/can-logger.jpg",          // optional; "" for no picture
},
```

5. Save, then refresh the browser (F5).

To add a picture: make a folder called `images` next to `index.html`, put the photo in it, and write its path in `image`.

The same copy-and-paste trick works for courses, toolbox items, hobbies, experience and links.

---

## Three small changes to learn the code

### 1. Change the accent colour (CSS variables)
In `style.css`, near the top, find:
```css
--copper:     #e0955c;
```
Change it to `#5cc8e0` (cyan) and refresh. The folders, buttons, headings and traces all change. Then try `--led` to change the green "power LED".
**You learn:** how CSS variables let one value control the whole design.

### 2. Add your own line to the boot screen (arrays and strings in JS)
In `script.js`, find the function `bootLines()` (section 7). Just above `lines.push(\`starting desktop`, add:
```js
lines.push(`checking coffee level ... <span class="ok">[ ok ]</span>`);
```
Refresh, then press **reboot** in the top bar.
**You learn:** a list (array) is built up with `.push()`, and text with backticks can mix in HTML and `${variables}`.

### 3. Make the circuit board busier or calmer (constants)
In `script.js`, section 6 (`startWallpaper`):
- `const GRID = 26;` is the spacing between traces. Try `18` (dense) or `40` (sparse).
- In `frame()`, `pulses.length < 8` is the most signals on screen at once. Try `20`.
- `time - lastSpawn > 650` is how often a new signal starts, in milliseconds.

**You learn:** how named numbers ("constants") at the top of a piece of code control its behaviour, and how `requestAnimationFrame` draws an animation frame by frame.

### Bonus: add a fifth folder
In `data.js`, add `{ id: "fsae", label: "formula sae", glyph: "⚙" },` to `folders`. Then add a matching section next to `hobbies`:
```js
fsae: {
  intro: "What I do on the team.",
  items: [ { name: "Wiring harness", blurb: "..." } ],
},
```
Any folder without its own layout automatically uses the "tiles" layout (the one hobbies uses).

---

## Putting it on GitHub Pages (later, when you're ready)
Nothing has been published or pushed. When you want to:
1. Create a GitHub repo and upload these files, keeping `index.html` at the top level.
2. In the repo, go to **Settings → Pages**, choose your main branch and `/ (root)`, and save.
3. After a minute your site is live at `https://<your-username>.github.io/<repo-name>/`.
