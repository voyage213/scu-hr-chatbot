"""Merge data/articles.json + data/qa/*.json into data/kb.json (what the site loads).
Validates refs and forbidden characters. Run: python3 tools/merge_qa.py"""
import json, os, glob, re, datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
base = json.load(open(os.path.join(ROOT, 'data', 'articles.json'), encoding='utf-8'))
law_ids = {l['id'] for l in base['laws']}
arts = {(a['law'], a['art']) for a in base['articles']}

qa = []
bad_ref = 0
FORBID = re.compile('[—–－→⇒]|---')
for f in sorted(glob.glob(os.path.join(ROOT, 'data', 'qa', 'qa_*.json'))):
    for x in json.load(open(f, encoding='utf-8')):
        for k in ('q', 'a', 'contact'):
            x[k] = FORBID.sub('，', x.get(k, '') or '').replace('，，', '，')
        refs = []
        for r in x.get('refs', []):
            law = r.get('law', '')
            if law.startswith('P_') and law not in law_ids:
                law = re.sub(r'_p\d+$', '', law)
            if law not in law_ids:
                bad_ref += 1
                continue
            refs.append({'law': law, 'art': r.get('art', '')})
        x['refs'] = refs
        qa.append(x)

# 人事室網站既有常見問答（官方原文）納入 F 類
n = 0
for a in base['articles']:
    if a.get('q') and a['law'].startswith('P_faq'):
        if '團體保險如何加保' in a['q'] or '團保理賠' in a['q']:
            continue  # 2016 新光保險資訊已過時，改用 C 類（114.8.1 起國泰人壽）
        n += 1
        q = re.sub(r'^\[?\d+[.、]\s*', '', a['q']).replace(']-', '] ').strip()
        body = re.sub(r'\n\s+', '\n', a['text']).strip()
        body = FORBID.sub('，', body)
        qa.append({'id': f'F{n:02d}', 'q': q, 'alts': [], 'keywords': [], 'a': body,
                   'refs': [{'law': a['law'], 'art': a['art']}], 'contact': '', 'official': True, 'date': a.get('date', '')})

EX = os.path.join(ROOT, 'data', 'qa', 'extra_alts.json')
if os.path.exists(EX):
    ex = json.load(open(EX, encoding='utf-8'))
    for x in qa:
        x['alts'] = x.get('alts', []) + ex.get(x['id'], [])

OV = os.path.join(ROOT, 'data', 'qa', 'overrides.json')
if os.path.exists(OV):
    ov = json.load(open(OV, encoding='utf-8'))
    for x in qa:
        for k, v in ov.get(x['id'], {}).items():
            if k != 'note':
                x[k] = v

ids = [x['id'] for x in qa]
assert len(ids) == len(set(ids)), 'duplicate ids'
kb = dict(base)
kb['qa'] = qa

# 機關與法規更名（人事室主任 2026-12-15 指示）：全站一律用新名稱
RENAME = [
    (re.compile(r'；?本辦法部分文字仍稱科技部（現為?國科會）。?'), '。'),
    (re.compile(r'科技部（現為?國科會）'), '國科會'),
    (re.compile(r'科技部'), '國科會'),
    (re.compile(r'性別工作平等法'), '性別平等工作法'),
]
def rename(v):
    if isinstance(v, str):
        for pat, rep in RENAME:
            v = pat.sub(rep, v)
        return v
    if isinstance(v, list):
        return [rename(i) for i in v]
    if isinstance(v, dict):
        return {k: rename(i) for k, i in v.items()}
    return v
kb = rename(kb)
kb['built'] = datetime.date.today().isoformat()
json.dump(kb, open(os.path.join(ROOT, 'data', 'kb.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
unmatched = sum(1 for x in qa for r in x['refs'] if (r['law'], r['art']) not in arts)
print(f"{len(qa)} QA, {len(base['articles'])} chunks, {bad_ref} bad refs dropped, {unmatched} refs w/o exact article match")
