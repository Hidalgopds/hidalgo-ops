# hidalgoops.com

Static site, served by GitHub Pages from `main`. English at `/`, Spanish at `/es/`.

- Edit text in `src/page.html`, written as `[[English||Spanish]]`, then run `python3 src/build.py`. Do not edit `index.html` or `es/index.html` by hand.
- Styles: `assets/site.css`. Behavior: `assets/site.js`.
- Contact form: set `LEAD_ENDPOINT` in `assets/site.js` to a URL that accepts JSON and answers `{"ok": true}`. While it is empty the form opens the visitor's email app.
