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
- Keep timeline entries in date order. The text is the owner's: do not reword it unless asked.
