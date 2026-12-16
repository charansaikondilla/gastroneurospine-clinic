# GastroNeuroSpine Clinic website

A static clinic website for gastroenterology, neurology and spine care. The entry point is `index.html`; doctor portraits are in `assets/` and other visuals, scripts and fonts are embedded.

To publish changes, update the files, commit them and push to `main`. GitHub Pages publishes the root of that branch.

The current pages contain edits newer than the single-page source. Running `../seo/build.py` can overwrite them; reconcile the sources before rebuilding. Run `py -3 ../seo/audit.py` from the repository root to check search metadata before publishing.
