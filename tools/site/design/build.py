import sys, importlib
from base import *
H = json.load(open(SRC + "/heights.json")) if os.path.exists(SRC + "/heights.json") else {}
import home
PAGES = {"Main": ("Eglur: clarity for public servants", "Home", home.HOME, dict(logic=home.HOME_LOGIC, ask=False, over="end"), "Home")}
import os
if not os.environ.get("HOME_ONLY"):
    import inner; PAGES.update(inner.PAGES)
PHONES = {"PhoneHome": "Main", "PhoneProduct": "Product", "PhoneTrust": "Trust"}
def check(k, s):
    plain = re.sub(r"(?s)<style>.*?</style>|^\s*//.*?$", "", s, flags=re.M); bad = [c for c in "—–·→" if c in plain]
    assert not bad, (k, bad); assert "ramework" not in plain, k
for k, (title, here, main, kw, label) in PAGES.items():
    s = page(title, here, main, H.get(k, 6000), **kw); check(k, s); open(f"{ROOT}/project/{k}.dc.html", "w", encoding="utf-8").write(s)
for k, src in PHONES.items():
    if src in PAGES:
        title, here, main, kw, label = PAGES[src]; open(f"{ROOT}/project/{k}.dc.html", "w", encoding="utf-8").write(page(title + ", on a phone", here, main, H.get(k, 6000), w=390, **kw))
print("built", ", ".join(PAGES))
