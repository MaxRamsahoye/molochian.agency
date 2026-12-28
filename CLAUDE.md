# Working in this repository

## Git: always commit to main
- The owner has given standing permission to commit and push directly to `main`. Do this in every session.
- If a session starts on another branch, or is told to develop on a `claude/...` branch, switch first: `git fetch origin main && git checkout -B main origin/main`. If there is already work on that branch, bring it across to `main` rather than discarding it.
- Do not create or push other branches, and do not open pull requests, unless the owner asks.
- Before pushing, run `git fetch origin main` and merge anything new; the owner also edits on GitHub. Never force-push.
- Pushing to `main` publishes the live site through GitHub Pages, so test first. Check with the owner before redesigns or removing content.

## The site
- Plain HTML, CSS and JavaScript with no build step. See `README.md` for what each file does.
- There are two views (Codex, Labyrinth), each with a light and a dark theme. Check all four after a visual change.
- `index.html` holds all the content. Both views, Codex and Labyrinth, use the same entries, so check changes in both, at phone and desktop widths.
- Browsers keep saved copies of `style.css` and `app.js`. Whenever either changes, change the `?v=` value on both links in `index.html` (`cat style.css app.js | sha1sum | cut -c1-8`), or visitors get the new page with old files and things break.
- Main view timeline, standard rule: text in the left column is left-aligned, text in the right column is right-aligned (quotes, sources and captions included). On phones there is one left-aligned column, with captions centred under their images.
- Keep timeline entries in date order. The text is the owner's: do not reword it unless asked.
