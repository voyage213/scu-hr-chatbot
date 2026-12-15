"""Build data/articles.json: Soochow personnel regulations split into articles,
plus FAQ / procedure pages split into entries. Run: python3 tools/build_kb.py"""
import json, re, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, 'data', 'raw')
rows = json.load(open(os.path.join(RAW, 'sec_rows.json'), encoding='utf-8'))[1:]

CN = '零一二三四五六七八九十百'

def clean(t):
    t = re.sub(r'^\s*[-–]?\s*\d+\s*[-–]?\s*$', '', t, flags=re.M)      # page numbers
    t = re.sub(r'^\s*第\s*\d+\s*頁.*$', '', t, flags=re.M)
    t = t.replace('　', ' ')
    t = re.sub(r'[ \t]+', ' ', t)
    # join CJK lines broken by PDF layout
    t = re.sub(r'(?<=[^\n。：；！？」）\)])\n(?=[^\n第一二三四五六七八九十（\(０-９0-9])', '', t)
    t = re.sub(r'\n{2,}', '\n', t)
    return t.strip()

art_re = re.compile(r'(?m)^\s*(第\s*[一二三四五六七八九十百零〇0-9]+\s*條(?:之[一二三四五六七八九十]+)?)')

articles = []
laws = []
for r in rows:
    txt, links = r
    num, name = txt[0], txt[1]
    unit, date = txt[-2], txt[-1]
    url = links[0] if links else ''
    raw = open(os.path.join(RAW, 'regs', f'{num}.txt'), encoding='utf-8').read()
    body = clean(raw)
    laws.append({'id': f'L{num}', 'name': name, 'unit': unit, 'updated': date, 'url': url})
    parts = art_re.split(body)
    head = parts[0].strip()
    if len(parts) > 1:
        if head:
            articles.append({'law': f'L{num}', 'art': '沿革', 'text': head[:1200]})
        for i in range(1, len(parts), 2):
            label = re.sub(r'\s+', '', parts[i])
            text = parts[i + 1].strip()
            if text:
                articles.append({'law': f'L{num}', 'art': label, 'text': text})
    else:
        # no 條 structure (要點 with 一、二、 or tables): split on 一、 style points
        pts = re.split(r'(?m)^\s*([一二三四五六七八九十]+、)', body)
        if len(pts) > 3:
            articles.append({'law': f'L{num}', 'art': '前言', 'text': pts[0].strip()[:1200]})
            for i in range(1, len(pts), 2):
                articles.append({'law': f'L{num}', 'art': '第' + pts[i].rstrip('、') + '點', 'text': pts[i + 1].strip()})
        else:
            articles.append({'law': f'L{num}', 'art': '全文', 'text': body})

# Teacher handbook as a pseudo-law, split by 一、二、 headings within 壹/貳
hb = clean(open(os.path.join(RAW, 'regs', 'handbook.txt'), encoding='utf-8').read())
hb = hb[hb.find('壹、人事規章', hb.find('壹、人事規章') + 5):] if hb.count('壹、人事規章') > 1 else hb
laws.append({'id': 'HB', 'name': '東吳大學115學年教師手冊', 'unit': '人事室', 'updated': '2026-09-11',
             'url': 'https://web-ch.scu.edu.tw/personnel/law/1304/2448'})
for i, seg in enumerate(re.split(r'(?m)^(?=[一二三四五六七八九十]+、)', hb)):
    seg = seg.strip()
    if len(seg) < 20:
        continue
    title = seg.split('\n', 1)[0][:30]
    articles.append({'law': 'HB', 'art': title, 'text': seg[:2500]})

# FAQ & procedure pages
PAGE_NAMES = {
    'faq_1322': '常見問題：教師留職、休假及評鑑', 'faq_1323': '常見問題：教職員聘任及人事相關資料',
    'faq_1324': '常見問題：職員出勤', 'faq_1325': '常見問題：委員推舉、會議出席及決議',
    'faq_1328': '常見問題：教師請假、退休、團保、薪資鐘點費', 'faq_1329': '常見問題：公保、勞保、健保',
    'faq_1330': '常見問題：計畫人員', 'web_page_1355': '教師聘任相關說明', 'web_page_1356': '緊急聘任兼任教師相關說明',
    'web_page_1343': '新聘專任教師人事須知', 'web_page_1344': '新聘兼任教師人事須知',
    'web_page_11127': '新聘專任助教人事須知', 'web_page_11132': '新聘計畫人員人事須知',
    'web_page_1360': '申請聘僱許可相關說明', 'web_page_1361': '申請教師休假相關說明',
    'web_page_1362': '申請教師升等相關說明', 'web_page_1363': '學系申請教授延長服務',
    'web_page_10955': '體格檢查項目與說明', 'web_page_1310': '福利項目', 'web_page_1313': '團體保險事宜',
    'web_page_7471': '退撫儲金專區', 'web_page_13391': '勞工退休金專區', 'web_page_1359': '申請教師證書相關說明',
}
PAGE_URL = {k: 'https://web-ch.scu.edu.tw/personnel/' + k.replace('web_page_', 'web_page/').replace('faq_', 'faq/') for k in PAGE_NAMES}
CORR = json.load(open(os.path.join(ROOT, 'data', 'corrections.json'), encoding='utf-8'))
NAV = re.compile(r'\|回到頁首.*', re.S)
for fn in sorted(os.listdir(os.path.join(RAW, 'pages'))):
    key = re.sub(r'(_p\d+)?\.txt$', '', fn)
    if key not in PAGE_NAMES:
        continue
    t = open(os.path.join(RAW, 'pages', fn), encoding='utf-8').read()
    for c in CORR:
        if c['file'] == fn:
            assert c['old'] in t, ('correction not found', fn, c['old'])
            t = t.replace(c['old'], c['new'])
    t = NAV.sub('', t).strip()
    lid = 'P_' + key
    if not any(l['id'] == lid for l in laws):
        laws.append({'id': lid, 'name': PAGE_NAMES[key], 'unit': '人事室', 'updated': '', 'url': PAGE_URL[key]})
    if key.startswith('faq'):
        # entries start with a question line followed by 刊登日期
        ents = re.split(r'\n(?=[^\n]+\n\s*刊登日期)', '\n' + t)
        for e in ents:
            e = e.strip()
            if not e or '刊登日期' not in e:
                continue
            q = e.split('\n', 1)[0].strip()
            dm = re.search(r'刊登日期：\s*([0-9-]+)', e)
            body = re.sub(r'^.*?相關附件：\s*', '', e, flags=re.S).strip()
            articles.append({'law': lid, 'art': q[:60], 'text': body[:2500], 'q': q, 'date': dm.group(1) if dm else ''})
    else:
        articles.append({'law': lid, 'art': '全文', 'text': t[:4000]})

# national laws (data/raw/national, collected from 全國法規資料庫)
NAT = os.path.join(RAW, 'national', 'manifest.json')
if os.path.exists(NAT):
    for m in json.load(open(NAT, encoding='utf-8')):
        fp = os.path.join(RAW, 'national', m['id'] + '.txt')
        if not os.path.exists(fp):
            continue
        laws.append({'id': m['id'], 'name': m['name'], 'unit': '全國法規' + ('（節錄）' if m.get('partial') else ''),
                     'updated': m.get('updated', ''), 'url': m.get('url', '')})
        body = open(fp, encoding='utf-8').read()
        parts = re.split(r'(?m)^\s*(第\s*[0-9一二三四五六七八九十百]+\s*條(?:之\s*[0-9一二三四五六七八九十]+)?)', body)
        if len(parts) < 3:  # 以「一、二、」分點的計畫或要點
            parts = re.split(r'(?m)^\s*([一二三四五六七八九十]+、[^\n]{0,20})', body)
        for i in range(1, len(parts), 2):
            t = parts[i + 1].strip()
            if t:
                articles.append({'law': m['id'], 'art': re.sub(r'\s+', '', parts[i]), 'text': t[:2500]})

# staff directory (public on personnel website)
staff = []
for fn in ['dept_member_1286.txt', 'dept_member_1286_p2.txt']:
    t = open(os.path.join(RAW, 'pages', fn), encoding='utf-8').read()
    for m in re.finditer(r'\n\s*(第一組組長|第二組組長|專員|組員)\n\s*(\S+)\n\s*尚無資料\n(.*?)\n\s*雙溪\n\s*(\d{4})', t, re.S):
        duties = re.sub(r'職務代理人.*', '', m.group(3), flags=re.S).strip()
        staff.append({'title': m.group(1), 'name': m.group(2), 'ext': m.group(4),
                      'duties': [d.strip() for d in re.split(r'\n', duties) if d.strip()]})

out = {'laws': laws, 'articles': articles, 'staff': staff}
json.dump(out, open(os.path.join(ROOT, 'data', 'articles.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print(len(laws), 'sources;', len(articles), 'chunks;', len(staff), 'staff')
from collections import Counter
c = Counter(a['law'] for a in articles)
print([ (l['id'], c[l['id']]) for l in laws if c[l['id']] <= 1])
