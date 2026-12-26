# How the pages are built

The pages of www.eglurtech.com are plain HTML. They are made from the words in `words/` and the look in `look/`, so change them there, not in the pages.

1. `pip install playwright` and `playwright install chromium` (once, for the check).
2. `npm install esbuild` in a folder outside this one (once). It joins the drawing's files into one script.
3. `ESBUILD=<that folder>/node_modules/.bin/esbuild python tools/site/make.py .` writes the pages, `assets/site.css`, `assets/site.js`, `assets/building.js` and `assets/contact.js`.
4. `python tools/site/serve.py . 8123`, then open http://127.0.0.1:8123.
5. `python tools/site/test_site.py` opens every page at ten sizes and says what is wrong.

After a change to the look or a script, change `V` at the top of `make.py`, so that nobody is shown an old copy.

Where things are:

- `words/home.py`, `product.py`, `trust.py`, `company.py` and `legal.py` hold the words. `words/answers.py` holds the nineteen answers on the Trust page. `words/form.html` and `contact.js` are the contact form.
- `parts.py` has the top and foot of every page. `look/site.css` is the look, and `look/site.js` is the menu and the round stops.
- `building/` draws the building.
- `og.html` is the picture that shows when somebody shares a link, `img/og-2027.png`.
- `make.py --preview <folder>` makes a private copy as one page, to look at before anything is published.

## Rules for the words

Few of them, and plain. No slogans. Never "you" about the reader. No real examples, and every example says that it is made up. Nothing that isn't true today.

## Putting the last website back

The website before 26 December 2026 is kept on the branch `website-before-2026-12-26`. On GitHub, open the pull request that replaced it, press **Revert** at the bottom, then merge the new pull request it makes. The old pages are back within a few minutes.
