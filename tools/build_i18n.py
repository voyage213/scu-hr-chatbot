"""組合多語覆蓋檔 data/i18n/kb_<lang>.json（en/ja/ko）。
在 build_kb.py 與 merge_qa.py 之後執行。來源譯文：data/i18n/<lang>/{A..F,meta}.json。
中文問答若改了內容，譯文會被標為過期並列出 id，需重新翻譯該題。
"""
import hashlib, json, os, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
I18N = os.path.join(ROOT, 'data', 'i18n')
kb = json.load(open(os.path.join(ROOT, 'data', 'kb.json')))
src_hash = {x['id']: hashlib.md5((x['q'] + x['a']).encode()).hexdigest()[:10] for x in kb['qa']}

# 首頁快速主題：用中文主題找到的問答，改顯示該語言的題目
CHIPS = ['專任教師請假規定', '職員年度休假天數', '教師休假（學術休假）資格', '升等送件時間', '教師評鑑免評條件',
         '鐘點費怎麼計算', '主管職務加給', '團體保險自費加保', '眷屬健保加保', '退休何時申請', '留職停薪條件', '計畫人員約用', '工讀生勞健保', '職員考核等第']
js = ("const {Engine}=require(process.argv[1]+'/js/engine.js');const kb=require(process.argv[1]+'/data/kb.json');"
      "const E=new Engine(kb);console.log(JSON.stringify(JSON.parse(process.argv[2]).map(q=>{const r=E.ask(q);"
      "return r.type==='qa'?r.item.id:(r.related[0]||{}).id||null})))")
chip_ids = json.loads(subprocess.check_output(['node', '-e', js, ROOT, json.dumps(CHIPS, ensure_ascii=False)]))

# 上次組合時記錄的原文雜湊，用來偵測中文改版後未更新的譯文
stamp_path = os.path.join(I18N, 'src_hash.json')
old = json.load(open(stamp_path)) if os.path.exists(stamp_path) else src_hash

bad = False
for lang in ('en', 'ja', 'ko', 'fr'):
    d = os.path.join(I18N, lang)
    qa = {}
    for c in 'ABCDEF':
        f = os.path.join(d, c + '.json')
        if os.path.exists(f):
            qa.update(json.load(open(f)))
    missing = [x['id'] for x in kb['qa'] if x['id'] not in qa]
    stale = [i for i in qa if i in src_hash and old.get(i) != src_hash[i]]
    meta = json.load(open(os.path.join(d, 'meta.json')))
    out = {'qa': {}, 'laws': meta['laws'], 'staff': meta['staff'],
           'chips': [qa[i]['q'] for i in chip_ids if i and i in qa]}
    for x in kb['qa']:
        tr = qa.get(x['id'])
        if not tr:
            continue
        it = {k: tr[k] for k in ('q', 'alts', 'keywords', 'a', 'contact') if k in tr}
        it['a'] = re.sub(r'\s*«\s*1\s*2\s*»\s*', '\n', it.get('a', '')).strip()  # 網頁分頁殘字
        out['qa'][x['id']] = it
    json.dump(out, open(os.path.join(I18N, 'kb_%s.json' % lang), 'w'), ensure_ascii=False, separators=(',', ':'))
    print(lang, 'qa', len(out['qa']), 'missing', len(missing), missing[:8], 'stale', stale[:8], 'chips', len(out['chips']))
    bad = bad or bool(missing) or bool(stale)

if not bad:
    json.dump(src_hash, open(stamp_path, 'w'), indent=0)
else:
    print('有缺漏或過期的譯文：請補譯後再執行（src_hash.json 未更新）', file=sys.stderr)
