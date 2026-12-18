# Zhichen Lai — Personal Academic Homepage

Static website for https://www.zhichenlai.com/.

## Local preview

Run `python3 -m http.server 8765 --bind 127.0.0.1` in this folder, then open http://127.0.0.1:8765/.

## Files

- `index.html` is the only homepage. It contains the academic records and fallback content.
- `assets/css/` contains the base, editorial, guide and homepage styles in load order.
- `assets/js/main.js` handles navigation, search, publication filters, advisor labels and contact tools.
- `assets/js/guide.js` provides the bilingual Q&A, paper summaries and resources.
- `assets/js/research.js` runs six interactive concept demos with synthetic examples.
- `assets/js/funding.js` adds expandable Chinese titles to the honors and funding list.
- `assets/js/journey.js` turns the chronological records into the academic journey. Keep its city and school metadata in the same order as the HTML records.
- `assets/img/` contains the portrait, logos, favicon and social sharing card.
- `assets/vendor/bootstrap-icons/` contains the local icon font subset.
- `CNAME` sets the custom domain.

The checked-in site is ready to preview and deploy. After editing CSS or JavaScript,
run `python3 build_styles.py` with Node.js and npm installed. This rebuilds
`assets/css/bundle.min.css` from the icon stylesheet and four site stylesheets,
then refreshes the CSS and JS version hashes in `index.html`. Edit the source
stylesheets directly. The script overwrites the generated bundle.

Deploy the contents of this folder with `index.html` at the site root.

## Navigation

Use Command+K (Mac) or Ctrl+K to find sections, papers, grants, schools and advisors. Publications opens with
six selected works. Readers can filter by topic or first authorship, or choose
All for the full list. Records run from newest to oldest, with first-author
works first within each year.

The page is print-ready: header, workbench bar and controls are hidden, and records avoid
breaking across pages, so “Save as PDF” produces a clean CV.

## Attribution

`site.css` started from the iPortfolio template (BootstrapMade). The file has since been
substantially rewritten; confirm the template licence terms before publishing, especially if the
original footer credit is not retained.
