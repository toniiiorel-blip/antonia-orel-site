#!/usr/bin/env python3
"""Build crawlable project pages, a work index, sitemap.xml and robots.txt from the PROJECTS array in index.html.
Run from the repo root:  python3 .github/scripts/build_seo.py
The GitHub workflow .github/workflows/seo.yml runs it whenever index.html changes."""
import re, json, os, html, shutil, datetime

SITE = 'https://antonia-orel.com'
NAME = 'Antonia Orel'
ROLE = 'Senior brand & marketing designer'
TODAY = datetime.date.today().isoformat()
CAT = {'brand': 'Brand identity', 'web': 'Web design', 'lab': '3D design', 'art': 'Illustration', 'event': 'Event branding'}
CATSHORT = {'web': 'Web', 'brand': 'Brand', 'lab': '3D lab', 'art': 'Illustration', 'event': 'Event'}

src = open('index.html', encoding='utf-8').read()
P = json.loads(re.search(r'const PROJECTS\s*=\s*(\[.*?\n\])', src, re.S).group(1))
P = [p for p in P if not p.get('hidden')]

def slug(t):
    t = t.lower().replace('&', ' and ')
    t = re.sub(r'[^a-z0-9]+', '-', t).strip('-')
    return t or 'project'

seen = {}
for p in P:
    s = slug(p['title']); n = seen.get(s, 0); seen[s] = n + 1
    p['slug'] = s if not n else f'{s}-{n + 1}'

def size(path):
    try:
        from PIL import Image
        with Image.open(path) as im: return im.size
    except Exception:
        return None

e = lambda s: html.escape(str(s or ''), quote=True)

def clip(s, n=158):
    s = re.sub(r'\s+', ' ', s).strip()
    return s if len(s) <= n else s[:n - 1].rsplit(' ', 1)[0].rstrip(',.;:') + '…'

def page_title(p):
    t = f"{p['title']}: {CAT.get(p['cat'], 'Design')} | {NAME}"
    return t if len(t) <= 66 else f"{p['title']} | {NAME}, brand designer"

PERSON = {
    '@type': 'Person', '@id': SITE + '/#toni', 'name': NAME, 'alternateName': 'Toni Orel',
    'jobTitle': ROLE, 'url': SITE + '/', 'image': SITE + '/img/toni.jpg',
    'address': {'@type': 'PostalAddress', 'addressLocality': 'Tel Aviv', 'addressCountry': 'IL'},
    'sameAs': ['https://www.linkedin.com/in/tony-orel/', 'https://www.instagram.com/theonlyantonia/']
}

CSS = """@font-face{font-family:"Mabry";src:url("/fonts/mabry-light-pro.woff") format("woff");font-weight:100 900;font-display:swap}
:root{--bg:#fff;--ink:#141414;--mute:#77777a;--line:rgba(0,0,0,.1);--soft:#f3f3f1;--pink:#ff4fa8;--pad:clamp(20px,6.67vw,96px);--gap:20px}
@media (prefers-color-scheme:dark){:root{--bg:#121214;--ink:#f3f3f1;--mute:#9a9aa0;--line:rgba(255,255,255,.12);--soft:#1d1d21}}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--ink);font:400 16px/1.55 'Mabry',system-ui,sans-serif;letter-spacing:-.01em;-webkit-font-smoothing:antialiased}
a{color:inherit}img,video{display:block;max-width:100%;height:auto}
.nav{position:sticky;top:0;z-index:50;display:flex;justify-content:space-between;align-items:center;gap:24px;padding:18px var(--pad);background:color-mix(in srgb,var(--bg) 86%,transparent);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px)}
.nav a{text-decoration:none}.nav .me{font-weight:500}.nav ul{display:flex;gap:24px;margin:0;padding:0;list-style:none}
.nav ul a{color:var(--mute);transition:color .15s ease}.nav ul a:hover{color:var(--ink)}
main{padding:56px var(--pad) 0}
.crumbs{display:flex;gap:8px;color:var(--mute);margin:0 0 24px;padding:0;list-style:none;font-size:16px}
.crumbs a{text-decoration:none}.crumbs a:hover{color:var(--ink)}.crumbs li+li:before{content:"/";margin-right:8px}
h1{font-size:clamp(40px,6vw,64px);line-height:1.02;font-weight:500;letter-spacing:-.03em;margin:0;max-width:16ch}
.lead{font-size:clamp(20px,2.2vw,24px);line-height:1.35;max-width:36ch;margin:24px 0 0}
.meta{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:var(--gap);margin:56px 0 40px;padding-top:20px;border-top:1px solid var(--line)}
.meta dt{color:var(--mute);margin-bottom:4px}.meta dd{margin:0}.meta a{text-decoration:underline;text-decoration-color:var(--pink);text-underline-offset:4px}
.media{display:grid;gap:var(--gap)}.media img,.media video{width:100%;border-radius:16px;background:var(--soft)}
.body{max-width:720px;margin:56px 0;font-size:18px;line-height:1.6}.body p{margin:0 0 20px}
.next{display:block;margin:96px 0 0;padding:32px 0;border-top:1px solid var(--line);text-decoration:none}
.next span{color:var(--mute)}.next b{display:block;font-weight:500;font-size:clamp(32px,4.4vw,40px);letter-spacing:-.02em;line-height:1.1;margin-top:8px;transition:color .2s ease}
.next:hover b{color:var(--pink)}
.cta{margin:0 0 96px;padding:56px var(--pad);margin-inline:calc(var(--pad) * -1);background:var(--soft)}
.cta h2{font-size:clamp(32px,4.4vw,40px);font-weight:500;letter-spacing:-.02em;line-height:1.1;margin:0 0 24px;max-width:20ch}
.btns{display:flex;flex-wrap:wrap;gap:12px}
.btn{display:inline-flex;align-items:center;gap:10px;padding:14px 22px;border-radius:20px;background:var(--ink);color:var(--bg);text-decoration:none;transition:transform .16s cubic-bezier(.23,1,.32,1),background-color .2s ease}
.btn:after{content:"";width:8px;height:8px;border-radius:2px;background:var(--pink)}
.btn.light{background:var(--bg);color:var(--ink)}.btn:active{transform:scale(.97)}
.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:40px var(--gap);margin:56px 0 96px}
.grid a{text-decoration:none}.grid img{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:16px;background:var(--soft)}
.grid span{display:block;color:var(--mute);margin-top:14px}.grid b{display:block;font-weight:500;font-size:24px;letter-spacing:-.02em;line-height:1.15;margin-top:2px}
footer{display:flex;flex-wrap:wrap;justify-content:space-between;gap:16px;padding:32px var(--pad) 120px;border-top:1px solid var(--line);color:var(--mute)}
footer nav{display:flex;gap:20px}footer a{text-decoration:none}footer a:hover{color:var(--ink)}
:focus-visible{outline:2px solid var(--pink);outline-offset:3px;border-radius:4px}
@view-transition{navigation:auto}
.back{display:inline-flex;align-items:center;gap:8px;height:44px;padding:0 18px 0 14px;margin:0 0 28px;border-radius:20px;border:1px solid var(--line);text-decoration:none;color:var(--ink);transition:border-color .2s ease,background-color .2s ease}
.back svg{width:18px;height:18px;transition:transform .3s cubic-bezier(.23,1,.32,1)}
.back:active{scale:.96}
@media (hover:hover) and (pointer:fine){.back:hover{border-color:color-mix(in srgb,var(--pink) 60%,transparent)}.back:hover svg{transform:translateX(-3px)}}
main.out{animation:pg-out .26s cubic-bezier(.77,0,.175,1) forwards}
@keyframes pg-out{to{opacity:0;transform:translateX(24px)}}
@media (prefers-reduced-motion:reduce){main.out{animation:pg-fade .2s ease-out forwards}@keyframes pg-fade{to{opacity:0}}}
@media (max-width:800px){.meta{grid-template-columns:repeat(2,minmax(0,1fr))}.grid{grid-template-columns:1fr 1fr}.nav ul{gap:16px}}
@media (max-width:520px){.grid{grid-template-columns:1fr}.nav ul li:nth-child(3){display:none}}"""

def shell(title, desc, canon, body, ld, og_img, depth):
    up = '../' * depth
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}" />
<link rel="canonical" href="{canon}" />
<meta name="robots" content="index, follow, max-image-preview:large" />
<meta name="author" content="{NAME}" />
<meta property="og:type" content="article" />
<meta property="og:site_name" content="{NAME}" />
<meta property="og:title" content="{e(title)}" />
<meta property="og:description" content="{e(desc)}" />
<meta property="og:url" content="{canon}" />
<meta property="og:image" content="{og_img}" />
<meta name="twitter:card" content="summary_large_image" />
<link rel="icon" href="/favicon.ico" sizes="any" />
<link rel="icon" href="/favicon-32.png" sizes="32x32" type="image/png" />
<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
<meta name="theme-color" content="#ffffff" />
<meta name="web3forms-key" content="77450d42-f1ee-4c5b-be44-4be1497c2e48" />
<link rel="preload" href="/fonts/mabry-light-pro.woff" as="font" type="font/woff" crossorigin />
<style>{CSS}</style>
<script>(()=>{{const n=performance.getEntriesByType('navigation')[0];if(n&&n.type==='reload'){{history.scrollRestoration='manual';scrollTo(0,0);addEventListener('load',()=>{{scrollTo(0,0);history.scrollRestoration='auto';}});}}}})();</script>
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
</head>
<body>
<header class="nav"><a class="me" href="/">{NAME}</a>
<nav aria-label="Main"><ul><li><a href="/work/">Work</a></li><li><a href="/#about">About</a></li><li><a href="/tonijam.html">ToniJam</a></li><li><a href="/#hello">Contact</a></li></ul></nav></header>
{body}
<footer><span>© {datetime.date.today().year} {NAME}. {ROLE}, Tel Aviv.</span>
<nav aria-label="Social"><a href="https://www.linkedin.com/in/tony-orel/" rel="me">LinkedIn</a><a href="https://www.instagram.com/theonlyantonia/" rel="me">Instagram</a><a href="/cv/Antonia-Orel-CV-2026.pdf">CV</a></nav></footer>
<link rel="stylesheet" href="/chat/chat.css" />
<script src="/chat/chat.js" defer></script>
<script>
/* Back returns to the exact page and scroll position the visitor came from; falls back to the work index */
document.querySelector('[data-back]')?.addEventListener('click',e=>{{
  let same=false;try{{same=!!document.referrer&&new URL(document.referrer).origin===location.origin;}}catch(_){{}}
  if(!same||history.length<2||e.metaKey||e.ctrlKey||e.shiftKey)return;
  e.preventDefault();const m=document.querySelector('main');m.classList.add('out');
  setTimeout(()=>history.back(),matchMedia('(prefers-reduced-motion: reduce)').matches?120:240);
}});
addEventListener('pageshow',e=>{{if(e.persisted)document.querySelector('main')?.classList.remove('out');}});
</script>

</body>
</html>
"""

def media(src, alt, eager=False):
    if src.endswith('.mp4'):
        return f'<video src="/{e(src)}" muted autoplay loop playsinline preload="metadata" aria-label="{e(alt)}"></video>'
    wh = size(src); dims = f' width="{wh[0]}" height="{wh[1]}"' if wh else ''
    load = ' fetchpriority="high"' if eager else ' loading="lazy" decoding="async"'
    return f'<img src="/{e(src)}" alt="{e(alt)}"{dims}{load} />'

if os.path.isdir('work'): shutil.rmtree('work')
os.makedirs('work')

for i, p in enumerate(P):
    nx = P[(i + 1) % len(P)]
    canon = f"{SITE}/work/{p['slug']}/"
    kind = CAT.get(p['cat'], 'Design')
    desc = clip((p['desc'][0] if p['desc'] else p['title']) + f' {kind} by {NAME}, senior brand designer.')
    alts = [f"{p['title']}, {kind.lower()} by {NAME}" + (f", image {n + 1}" if n else '') for n in range(len(p['imgs']))]
    parts = [media(s, a, n == 0) for n, (s, a) in enumerate(zip(p['imgs'], alts))]
    first, others = (parts[0] if parts else ''), ''.join(parts[1:])
    meta = [('Client', e(p['client'])), ('Services', e(p['services'])), ('Year', e(p['year']))]
    if p.get('link'):
        host = re.sub(r'^https?://(www\.)?', '', p['link']).split('/')[0]
        meta.append(('Live', f'<a href="{e(p["link"])}" rel="noopener" target="_blank">{e(host)}</a>'))
    meta = ''.join(f'<div><dt>{k}</dt><dd>{v}</dd></div>' for k, v in meta if v)
    rest = ''.join(f'<p>{e(t)}</p>' for t in p['desc'][1:])
    body = f"""<main>
<a class="back" href="/work/" data-back><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M19 12H5m0 0 6-6m-6 6 6 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>Back</a>
<ol class="crumbs"><li><a href="/">Home</a></li><li><a href="/work/">Work</a></li><li>{e(CATSHORT.get(p['cat'], 'Work'))}</li></ol>
<article>
<h1>{e(p['title'])}</h1>
<p class="lead">{e(p['desc'][0] if p['desc'] else '')}</p>
<dl class="meta">{meta}</dl>
<div class="media">{first}</div>
{f'<div class="body">{rest}</div>' if rest else ''}
{f'<div class="media">{others}</div>' if others else ''}
</article>
<a class="next" href="/work/{nx['slug']}/"><span>Next project</span><b>{e(nx['title'])}</b></a>
<section class="cta"><h2>Want a world like this for your brand?</h2>
<div class="btns"><a class="btn" href="/#hello">Start a project</a><a class="btn light" href="/work/">See all work</a></div></section>
</main>"""
    og = SITE + '/' + p['imgs'][0] if p['imgs'] and not p['imgs'][0].endswith('.mp4') else SITE + '/og.jpg'
    ld = {'@context': 'https://schema.org', '@graph': [
        {'@type': 'CreativeWork', '@id': canon + '#work', 'name': p['title'], 'headline': p['title'], 'url': canon,
         'description': ' '.join(p['desc']), 'genre': kind, 'keywords': p['services'],
         'image': [SITE + '/' + s for s in p['imgs'] if not s.endswith('.mp4')][:6],
         **({'dateCreated': p['year']} if p['year'] else {}),
         'creator': {'@id': SITE + '/#toni'}, 'author': {'@id': SITE + '/#toni'},
         **({'sourceOrganization': {'@type': 'Organization', 'name': p['client']}} if p['client'] not in ('Lab', 'Personal', '') else {})},
        {'@type': 'BreadcrumbList', 'itemListElement': [
            {'@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': SITE + '/'},
            {'@type': 'ListItem', 'position': 2, 'name': 'Work', 'item': SITE + '/work/'},
            {'@type': 'ListItem', 'position': 3, 'name': p['title'], 'item': canon}]},
        PERSON]}
    os.makedirs(f"work/{p['slug']}")
    open(f"work/{p['slug']}/index.html", 'w', encoding='utf-8').write(shell(page_title(p), desc, canon, body, ld, og, 2))

# Work index
cards = ''.join(f"""<a href="/work/{p['slug']}/">{media(p['imgs'][0], f"{p['title']}, {CAT.get(p['cat'], 'design').lower()} by {NAME}") if p['imgs'] else ''}<span>{e(CATSHORT.get(p['cat'], 'Work'))}{(' ' + e(p['year'])) if p['year'] else ''}</span><b>{e(p['title'])}</b></a>""" for p in P)
body = f"""<main>
<ol class="crumbs"><li><a href="/">Home</a></li><li>Work</li></ol>
<h1>Work</h1>
<p class="lead">Brand identities, campaigns, websites, 3D and illustration by {NAME}, a senior brand and marketing designer in Tel Aviv.</p>
<div class="grid">{cards}</div>
</main>"""
ld = {'@context': 'https://schema.org', '@graph': [
    {'@type': 'CollectionPage', '@id': SITE + '/work/', 'url': SITE + '/work/', 'name': f'Work by {NAME}', 'about': {'@id': SITE + '/#toni'},
     'mainEntity': {'@type': 'ItemList', 'itemListElement': [{'@type': 'ListItem', 'position': n + 1, 'url': f"{SITE}/work/{p['slug']}/", 'name': p['title']} for n, p in enumerate(P)]}},
    PERSON]}
open('work/index.html', 'w', encoding='utf-8').write(shell(f'Work: brand identity, web and 3D design | {NAME}',
    clip(f'Selected work by {NAME}: brand identities, marketing campaigns, websites, 3D and illustration for Wix, Fiverr, Port, Arato AI and more.'),
    SITE + '/work/', body, ld, SITE + '/og.jpg', 1))

# Sitemap and robots
urls = [(SITE + '/', '1.0'), (SITE + '/work/', '0.9')] + [(f"{SITE}/work/{p['slug']}/", '0.8') for p in P] + [(SITE + '/tonijam.html', '0.5')]
open('sitemap.xml', 'w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    ''.join(f'  <url><loc>{u}</loc><lastmod>{TODAY}</lastmod><priority>{pr}</priority></url>\n' for u, pr in urls) + '</urlset>\n')
open('robots.txt', 'w').write(f'User-agent: *\nAllow: /\n\nSitemap: {SITE}/sitemap.xml\n')
print(f'{len(P)} project pages, work index, sitemap ({len(urls)} urls), robots.txt')
