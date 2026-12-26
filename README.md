# Eglur Technologies website

The source of [www.eglurtech.com](https://www.eglurtech.com).

Eglur is software for the offices of elected representatives. Clarity for public servants.

- A static site, served by GitHub Pages. No cookies, no analytics and no trackers. Fonts are served from this site (licences in `fonts/OFL-*.txt`).
- Every page shares one stylesheet, `assets/site.css`, and carries a Content-Security-Policy that allows nothing from other sites and no inline code. Two exceptions: the contact page may also send to the Supabase database that stores messages, and the Trust page may show the Cyber Essentials badge from BlockMark.
- Every page reads in full without JavaScript. The scripts add the menu on a phone, the drawing of the building and the contact form. The form needs JavaScript, and says so when it's turned off.
- The pages are built from `tools/site`. Change the words there, not in the HTML: [tools/site/README.md](tools/site/README.md)
- How Eglur handles information: [www.eglurtech.com/trust](https://www.eglurtech.com/trust)
- Security: see [SECURITY.md](SECURITY.md)
- Contact: [www.eglurtech.com/contact](https://www.eglurtech.com/contact). How the form is set up: [tools/contact/SETUP.md](tools/contact/SETUP.md)
- The website as it was before 26 December 2026 is kept on the branch `website-before-2026-12-26`. How to put it back is in [tools/site/README.md](tools/site/README.md).
- Eglur Daily and the morning briefing closed on 22 December 2026. Their code is still in `tools/monitor` and `tools/waitlist`, but nothing runs it.
