# molochian.agency
https://maxramsahoye.github.io/molochian.agency

The (inhuman) history of a memetic entity. A static site with no build step.

- `index.html`: all the content. Each timeline entry is an `<article class="entry">`; add one and it appears in both views.
- `style.css`: the Codex view (default, labelled "Main view" on the site) and the Labyrinth view ("Alt view"), each with a light and a dark theme. All colours are at the top.
- `app.js`: the view switch, the theme button, the spiral and the reading progress bar.
- `images/`: artwork.

Link straight to a view or an entry with `?view=labyrinth` and `#howl`, for example `?view=labyrinth#howl`.

After editing `style.css` or `app.js`, also change the `?v=` value on both links in `index.html` (any new value works), so browsers load the new versions straight away.

Keyboard shortcuts: `T` changes the theme, `V` changes the view. The view switch in the header is hidden for now, so `V` or a link ending in `?view=labyrinth` opens the alt view.

To preview locally, open `index.html` in a browser.
