# How the pages are built

The pages of www.eglurtech.com are plain HTML. They are made from the design in `design/`, so change the words or the look there, not in the pages.

1. `pip install playwright` and `playwright install chromium` (once).
2. `python tools/site/design/build.py` builds the design.
3. `python tools/site/build_site.py .` writes the pages, `assets/site.css` and one script a page.
4. `python tools/site/serve.py . 8123`, then open http://127.0.0.1:8123.
5. `python tools/site/test_site.py` opens every page at six sizes and says what is wrong.

Where things are: `design/home.py`, `product.py` and `inner.py` hold the words. `design/answers.py` holds the nineteen answers on the Trust page. `design/engine.js` draws the building. `form.html` and `contact.js` are the contact form.
