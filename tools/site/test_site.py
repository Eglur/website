"""Open every built page as a visitor would, at several sizes, and say what is wrong."""
import json, sys
from playwright.sync_api import sync_playwright
BASE="http://127.0.0.1:8123"; PAGES=["/","/product","/trust","/about","/contact","/privacy","/accessibility","/not-a-page","/daily/"]
JS="""w=>{const all=[...document.querySelectorAll('.pg *')];const over=all.filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.right>w+1||r.left<-1)&&!e.closest('[aria-hidden]')&&!e.closest('svg')}).map(e=>e.tagName+' '+(e.textContent||'').trim().slice(0,30)).slice(0,5);
const small=all.filter(e=>(e.tagName==='BUTTON'||e.tagName==='A')&&!e.closest('p,li,td,dd')&&!e.classList.contains('fs')).map(e=>[e.getBoundingClientRect(),e]).filter(([r])=>r.width&&r.height<44).map(([r,e])=>Math.round(r.height)+'px '+(e.textContent||e.ariaLabel||'').trim().slice(0,24)).slice(0,5);
const shape=[...document.querySelectorAll('.pg img[width][height]')].map(i=>[i,i.getBoundingClientRect(),i.getAttribute('width')/i.getAttribute('height')]).filter(([i,r,n])=>r.width&&(r.width/r.height<n*.7||r.width/r.height>n*1.45)).map(([i,r])=>Math.round(r.width)+'x'+Math.round(r.height)+' '+i.getAttribute('src'));
return {shape,h:document.documentElement.scrollHeight,wide:document.documentElement.scrollWidth>w+1,over,small,fonts:[...document.fonts].filter(f=>f.status==='error').map(f=>f.family)}}"""
bad=0
with sync_playwright() as p:
    b=p.chromium.launch()
    for path in PAGES:
        for w,h in ((320,640),(390,844),(820,1100),(980,2100),(1100,640),(1440,900),(1920,1080)):
            pg=b.new_page(viewport={"width":w,"height":h}); errs=[]; pg.on("pageerror",lambda e: errs.append(str(e)[:200])); pg.on("console",lambda m: m.type in("error","warning") and "404 (Not Found)" not in m.text and errs.append(m.text[:240])); pg.on("requestfailed",lambda r: errs.append("failed "+r.url))
            pg.goto(BASE+path); pg.wait_for_timeout(350); r=pg.evaluate(JS,w)
            if errs or r["wide"] or r["over"] or r["small"] or r["shape"] or r["fonts"]: bad+=1; print(path,w,json.dumps(r),errs[:3])
            pg.close()
    print("pages checked:",len(PAGES)*7,"with something wrong:",bad); b.close()
