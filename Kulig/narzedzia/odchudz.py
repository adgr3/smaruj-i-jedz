# python3 narzedzia/odchudz.py : z modeli gry głównej robi lekkie kopie (tylko kolor, mniejszy obraz) do ../dane
import json, struct, io, base64, pathlib
from PIL import Image
D = pathlib.Path(__file__).resolve().parent.parent; Z = D.parent / 'Gra' / 'dane'
for n, bok in (('resorak', 1024), ('pies', 512)):
    d = (Z / f'{n}.glb').read_bytes(); k = struct.unpack('<I', d[12:16])[0]; j = json.loads(d[20:20 + k]); b = d[28 + k:]; wid = lambda i: b[j['bufferViews'][i].get('byteOffset', 0):][:j['bufferViews'][i]['byteLength']]
    obr = []; nt = {}
    for m in j['materials']:
        m.pop('normalTexture', None); m.pop('occlusionTexture', None); p = m['pbrMetallicRoughness']; p.pop('metallicRoughnessTexture', None); t = p.get('baseColorTexture')
        if t:
            s = j['textures'][t['index']]['source']
            if s not in nt:
                im = Image.open(io.BytesIO(wid(j['images'][s]['bufferView']))).convert('RGB'); im.thumbnail((bok, bok)); o = io.BytesIO(); im.save(o, 'WEBP', quality=82); nt[s] = len(obr); obr.append({'uri': 'data:image/webp;base64,' + base64.b64encode(o.getvalue()).decode()})
            p['baseColorTexture'] = {'index': nt[s]}
    j['images'] = obr; j['textures'] = [{'source': i} for i in range(len(obr))]; j.pop('samplers', None)
    for me in j['meshes']:
        for pr in me['primitives']: pr['attributes'].pop('TANGENT', None)
    uz = {a for me in j['meshes'] for pr in me['primitives'] for a in [*pr['attributes'].values(), pr.get('indices')] if a is not None} | {s['inverseBindMatrices'] for s in j.get('skins', [])}; j.pop('animations', None)
    akc = sorted(uz); ma = {a: i for i, a in enumerate(akc)}; vw = sorted({j['accessors'][a]['bufferView'] for a in akc}); mv = {v: i for i, v in enumerate(vw)}; nb = b''; nv = []
    for v in vw: q = dict(j['bufferViews'][v]); q['byteOffset'] = len(nb); w = wid(v); nb += w + b'\0' * (-len(w) % 4); nv.append(q)
    j['accessors'] = [{**j['accessors'][a], 'bufferView': mv[j['accessors'][a]['bufferView']]} for a in akc]; j['bufferViews'] = nv; j['buffers'] = [{'byteLength': len(nb)}]
    for me in j['meshes']:
        for pr in me['primitives']:
            pr['attributes'] = {q: ma[a] for q, a in pr['attributes'].items()}
            if 'indices' in pr: pr['indices'] = ma[pr['indices']]
    for s in j.get('skins', []): s['inverseBindMatrices'] = ma[s['inverseBindMatrices']]
    t = json.dumps(j, separators=(',', ':')).encode(); t += b' ' * (-len(t) % 4); o = struct.pack('<III', 0x46546C67, 2, 28 + len(t) + len(nb)) + struct.pack('<II', len(t), 0x4E4F534A) + t + struct.pack('<II', len(nb), 0x004E4942) + nb
    (D / 'dane' / f'{n}.glb').write_bytes(o); print(n, len(o))
