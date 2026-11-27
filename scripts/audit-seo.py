import urllib.request
import re

BASE = 'https://stepcraft-ai.hanzhe0228.workers.dev'

def fetch(p):
    return urllib.request.urlopen(
        urllib.request.Request(BASE + p, headers={'User-Agent': 'Mozilla/5.0'}),
        timeout=15,
    ).read().decode('utf-8', 'ignore')

for p in ['/', '/step-viewer', '/step-to-stl', '/de/step-viewer', '/ja/step-viewer', '/ai/cad-ai']:
    html = fetch(p)
    t = re.findall(r'<title>(.*?)</title>', html, re.S)
    d = re.findall(r'<meta name="description" content="(.*?)"', html, re.S)
    c = re.findall(r'<link rel="canonical" href="(.*?)"', html, re.S)
    hl = len(re.findall(r'hrefLang=|hreflang=', html))
    h1 = [re.sub(r'<[^>]+>', '', x).strip() for x in re.findall(r'<h1[^>]*>(.*?)</h1>', html, re.S)]
    h2 = [re.sub(r'<[^>]+>', '', x).strip() for x in re.findall(r'<h2[^>]*>(.*?)</h2>', html, re.S)]
    ld = re.findall(r'"@type":"([^"]+)"', html)
    words = len(re.sub(r'<script.*?</script>|<style.*?</style>|<[^>]+>', ' ', html, flags=re.S).split())
    print('===', p, '===')
    print('  Title:', t)
    print('  DescLen:', len(d[0]) if d else 0, '| Canonical:', c, '| Hreflang:', hl)
    print('  H1:', h1, '| H2_count:', len(h2), '| Words:', words, '| Schemas:', ld)

sm = fetch('/sitemap.xml')
locs = re.findall(r'<loc>(.*?)</loc>', sm)
print('=== SITEMAP === Total URLs:', len(locs))
print('Robots len:', len(fetch('/robots.txt')), '| llms.txt len:', len(fetch('/llms.txt')), '| llms-full.txt len:', len(fetch('/llms-full.txt')))
