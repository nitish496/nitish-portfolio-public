<a href="https://nitish-vc.vercel.app"><img src="social-card.jpg" alt="An orange robot arm holds a letter above Nitish Chowdary's portfolio title" width="100%"></a>

# Nitish Chowdary · Portfolio

**A 3D portfolio about building tools that ask before they act.**

[Explore the live site](https://nitish-vc.vercel.app) · [Open the printable résumé](https://nitish-vc.vercel.app/resume.html) · [MIT license](LICENSE)

A robot arm follows the page as you scroll. You decide when it moves a container, presses a shutter, or demonstrates a build. The case studies, search, and résumé are also available with WebGL disabled.

`HTML` · `CSS` · `JavaScript ES modules` · `Three.js`

| Find | Public source |
| --- | --- |
| Reviewable CSV workflows | [SPRINIX](https://github.com/nitish496/SPRINIX-public) |
| Election coursework demo | [Vision Ballot](https://github.com/nitish496/vision-ballot-public) |

## How the 3D works

- **The page is the world.** One 3D unit is a fixed number of pixels and the camera follows the scroll. Any element with `data-spot` is also a place in 3D, so moving it in CSS moves its object. Scrolling is native; nothing is hijacked.
- **The arm is solved, not animated.** `js/stage/arm.js` finds every joint angle from where the fingertips should be (closed-form inverse kinematics).
- **Everything is modelled in code**, from what each project does: the blocks on the CWT shelf are its walk-forward folds with the five-day purge gap, and the SPRINIX console has six keys because it allows six actions.
- **No answer means no.** Scroll away without answering and the arm leans the H on the shelf.
- **The smaller builds** have an object each (`MINIS` in `models.js`). They move when you point at them.
- **Every section hands over in its own way** (`js/passes.js`): waves of paint, rings, marker strokes, pixels, a strip of cloth and an envelope flap, all tied to the scroll. A menu jump is swept over by the five paints.
- **Skills are a keyboard.** Every key is a normal filter button with a 3D cap behind it.
- **Credential cards** list the issuer and title. Original documents are stored privately.
- **It stays light.** Frames are drawn only when something changes, and resolution steps down on slow graphics chips. Without WebGL or JavaScript the page is plain and complete. With reduced motion the arm goes straight to the result.

<a id="files"></a>

## Where things live

| Path | What |
|---|---|
| `js/data.js` | **All content**: profile, projects and case studies, the top six (`topBuilds`) and their short card text (`cards`), skills with proof, certificates, timeline. Edit this to update the site and the résumé. |
| `index.html` | Page structure, the opening, About and Contact |
| `js/sections.js` | Builds the six builds, smaller builds, skills and filter, experience. The arm's question for each build is in `ASKS`. |
| `js/ask.js` | The permission rule: questions and answers (kept in memory only) |
| `js/stage.js` | Maps the page to 3D, decides where the arm waits and what each yes does, draws the frames |
| `js/stage/` | `arm.js` (arm and kinematics), `signature.js` and `paint.js` (the painted name and the stripe), `models.js` and `sets.js` (the six builds), `minis.js` (the smaller builds), `scenery.js` (the scene behind each object), `rope.js` (wires, pegs and swinging cards), `kit.js` (paint, metal, parts), `glyphs.js` (letter outlines) |
| `js/passes.js` | The ground of each section and how one changes to the next |
| `js/player.js` | The demo video's own controls |
| `js/nav.js`, `js/water.js` | The menu on small screens and links within the page; the water behind the closing words |
| `js/drawer.js`, `js/palette.js` | Case studies (`#/project/<id>` deep links) and search (Ctrl/⌘ K or `/`) |
| `css/tokens.css`, `css/site.css` | Colours and type; all page styles in page order |
| `resume.html`, `js/resume.js`, `css/resume.css` | One-page résumé, built from `data.js` |
| `vendor/three.custom.min.js` | The parts of three.js r188 (MIT) the site uses; how to rebuild it is in `tools/three-entry.js` |
| `assets/fonts/` | Funnel Display and Funnel Sans, and one lettering face per section or project, cut down to the letters used. Rebuild and licences: `docs/fonts.md` |
| `tools/check.js` | Tests every feature in a real browser with the real security headers |

## Checks

`node tools/check.js` (needs Playwright with Chromium) covers search, case studies, deep links, filters, every question the arm asks, no-WebGL, no-JavaScript, reduced motion, nine screen sizes and the résumé fitting on one page.

<a id="preview"></a>

## Local preview

Run `python3 -m http.server 8000` in this folder and open `http://localhost:8000`. (ES modules need a server; opening the file directly will not work.)

<a id="resume"></a>

## Updating the résumé

Edit the site data used by `resume.html`. Visitors can print the page or save it as a PDF through the browser.

<a id="deploy"></a>

## Deploy

Vercel serves the repository root as static files (framework: Other, no build command). `.vercelignore` keeps the README, `docs/` and `tools/` out of the deployment. Pushing to `main` deploys production; any other branch gets a preview URL.

To undo an update, revert its Git commit and push the revert.

Original site code is covered by [MIT](LICENSE). See the [license scope](LICENSE-SCOPE.md) for artwork, media, and third-party files.
