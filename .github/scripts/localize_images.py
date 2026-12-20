"""Download every Framer-hosted image referenced in index.html into img/ and point the page at the local copy.
Runs in GitHub Actions, so the site keeps working after the Framer site is closed."""
import re, pathlib, urllib.request, time

page = pathlib.Path("index.html")
html = page.read_text(encoding="utf-8")
urls = sorted(set(re.findall(r"https://framerusercontent\.com/images/[A-Za-z0-9_-]+\.(?:png|jpe?g|gif|webp|mp4)", html)))
out = pathlib.Path("img"); out.mkdir(exist_ok=True)
done = 0
for url in urls:
    name = url.rsplit("/", 1)[1]
    dest = out / name
    if not dest.exists():
        for attempt in range(3):
            try:
                req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
                with urllib.request.urlopen(req, timeout=60) as r:
                    dest.write_bytes(r.read())
                break
            except Exception as e:
                print("retry", url, e); time.sleep(2)
    if dest.exists():
        html = html.replace(url, f"img/{name}")
        done += 1
page.write_text(html, encoding="utf-8")
print(f"{done}/{len(urls)} images saved locally")
