# hidalgoops.com

Static site, served by GitHub Pages from `main`. English at `/`, Spanish at `/es/`.

- Edit text in `src/page.html`, written as `[[English||Spanish]]`, then run `python3 src/build.py`. Do not edit `index.html` or `es/index.html` by hand.
- Styles: `assets/site.css`. Behavior: `assets/site.js`.
- Contact form: posts to BSynch (`LEAD_ENDPOINT` in `assets/site.js`), which only accepts it from this domain (`_mkt_site_cors` in the BSynch `app.py`). If BSynch does not answer, the form offers the visitor an email instead.
