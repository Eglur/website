# How the pages are built

The pages of www.eglurtech.com are plain HTML. They are made from the words in `words/` and the look in `look/`, so change them there, not in the pages.

1. `pip install playwright` and `playwright install chromium` (once, for the check).
2. `npm install esbuild` in a folder outside this one (once). It joins the drawing's files into one script.
3. `ESBUILD=<that folder>/node_modules/.bin/esbuild python tools/site/make.py .` writes the pages, `assets/site.css`, `assets/site.js`, `assets/building.js` and `assets/contact.js`.
4. `python tools/site/serve.py . 8123`, then open http://127.0.0.1:8123.
5. `python tools/site/test_site.py` opens every page at ten sizes and says what is wrong.

After a change to the look or a script, change `V` at the top of `make.py`, so that nobody is shown an old copy.

Where things are:

- `words/home.py`, `product.py`, `trust.py`, `company.py` and `legal.py` hold the words. `product.py` also sets out the example beside each level. `words/answers.py` holds the nineteen answers on the Trust page. `words/form.html` and `contact.js` are the contact form.
- `parts.py` has the top and foot of every page, a round stop, and the frame of a screen. `look/site.css` is the look. `look/site.js` is the menu, the round stops, and the row of forms.
- `building/` draws the building on the front page. On the Product page it has three rounds more: the first six layers are its rounds, from the outermost in, and the seventh is the dot; `rounds.py` holds their names.
- The pages give no count and no date of what Eglur holds: they say what the public record is.
- `og.html` is the picture that shows when somebody shares a link, `img/og-2027-2.png`: open it at 1200 by 630 and take a picture of it.
- `make.py --preview <folder>` makes a private copy as one page, to look at before anything is published.

## Rules for the words

Few of them, and plain, as somebody would say them aloud to a colleague: the thing itself, with its day, its place or its number. No slogans and no pairs of balanced phrases. If a sentence could be on any company's website, it is wrong. Never "you" about the reader. No real examples, and every example says that it is made up. One made-up matter, rural buses, runs through all of them: a fact, a date or a sentence that one screen gives, the others give too. Nothing that isn't true today, or isn't marked as planned. No company that makes a language model is named: say LLMs.

## Putting the last website back

The website before 26 December 2026 is kept on the branch `website-before-2026-12-26`. On GitHub, open the pull request that replaced it, press **Revert** at the bottom, then merge the new pull request it makes. The old pages are back within a few minutes.
