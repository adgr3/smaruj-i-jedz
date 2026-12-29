"""Dzieli smaruj_i_jedz.html na małą stronę i pliki z danymi (część serwerów nie przyjmuje jednego pliku 36 MB). Użycie: python narzedzia/podziel.py PLIK FOLDER"""
import json, re, sys, pathlib
we, cel = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]); s = we.read_text(encoding='utf-8'); MAKS = 9_000_000
wz = re.compile(r'<script type="(text/plain|application/json)" id="([^"]+)"( data-z)?>(.*?)</script>\n', re.S); D = [m.groups() for m in wz.finditer(s)]; s = wz.sub('', s)
i = s.rindex('<script>', 0, s.index('</body>')); j = s.index('</script>', i); (cel / 'gra.js').write_text(s[i + 8:j], encoding='utf-8')
cz, ile = [[]], 0
for t, n, z, d in D:
    if ile + len(d) > MAKS and cz[-1]: cz.append([]); ile = 0
    cz[-1].append({'t': t, 'id': n, 'z': bool(z), 'd': d}); ile += len(d)
for k, c in enumerate(cz): (cel / f'dane{k + 1}.json').write_text(json.dumps(c, separators=(',', ':')), encoding='utf-8')
ladowarka = """<script>{
const stan = document.querySelector('#stan'), N = %d, bajty = %d; let mam = 0;
const wez = async (n) => { const r = await fetch('dane' + n + '.json'); if (!r.ok) throw new Error('dane' + n + ': ' + r.status); const c = [], R = r.body.getReader(); for (;;) { const { done, value } = await R.read(); if (done) break; c.push(value); mam += value.length; stan.textContent = 'Pobieram grę: ' + Math.min(99, Math.round(mam / bajty * 100)) + '%%'; } return JSON.parse(await new Blob(c).text()); };
Promise.all(Array.from({ length: N }, (_, i) => wez(i + 1))).then((w) => { for (const e of w.flat()) { const s = document.createElement('script'); s.type = e.t; s.id = e.id; if (e.z) s.setAttribute('data-z', ''); s.textContent = e.d; document.body.append(s); } const g = document.createElement('script'); g.src = 'gra.js'; document.body.append(g); }).catch((e) => { stan.textContent = 'Nie udało się pobrać gry. Odśwież stronę. (' + e.message + ')'; });
}</script>""" % (len(cz), sum((cel / f'dane{k + 1}.json').stat().st_size for k in range(len(cz))))
s = s[:i] + ladowarka + s[j + 9:]
s = s.replace('</title>', '</title>\n<meta name="claude:search" content="Gra przeglądarkowa 3D o zjeżdżaniu na drewnianych sankach na zimowym osiedlu z lat 90. Gracz sprawdza rodzaj śniegu, wybiera smar, wciera go w płozy i wybiera miejsce na sankach, a potem jedzie jak najdalej. Przeróbka gry Sanki 90 autorstwa wyzga.">', 1)
(cel / 'index.html').write_text(s, encoding='utf-8')
