# Lettering

Text is set in Funnel Sans and buttons, facts and small headings in Funnel Display. Each section or project title has a
face of its own. Those files hold only the letters their titles use, so a changed title needs a new subset:

    python3 -m fontTools.subset font.woff2 --text="New title" --flavor=woff2 --layout-features='*' --output-file=assets/fonts/name.woff2

| Face | Used for |
|---|---|
| Molle | The painted name (`js/stage/signature.js`, traced from it), "Looking for an intern?", the letter, Wellbeing Companion |
| Young Serif | About and its numbers, Semester Console |
| Righteous | Jarvis, AURA |
| Special Elite | AI Career Copilot, Vision Ballot |
| Doto | CWT X Sentiment Agent, and the tool names on the skills screen (all letters and digits) |
| Saira Stencil One | Harbor Downloads, Rent Tracker |
| Bodoni Moda | STILL Photo Archive |
| Chivo Mono | SPRINIX, LeetCode Practice, "What I work with" |
| Permanent Marker | Smaller builds |
| Pirata One | Internships and certificates |

Special Elite and Permanent Marker are under the Apache License 2.0, the others under the SIL Open Font License. The licence of
each one is next to its file in `assets/fonts/`.
