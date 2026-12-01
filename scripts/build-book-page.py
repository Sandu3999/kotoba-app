import json,pathlib,runpy,concurrent.futures
ROOT=pathlib.Path(__file__).resolve().parents[1]
characters='今氏困左作三山子仕四市糸私使始姉思紙字寺次耳自事持時七室質社'
meanings=['දැන්','වාසගම / පුද්ගල නාමය','අපහසුතාවට පත් වීම','වම','සාදනවා / නිර්මාණය','තුන','කන්ද','දරුවා','වැඩ කිරීම / සේවය','හතර','නගරය / වෙළඳපොළ','නූල','මම / පෞද්ගලික','භාවිත කිරීම','ආරම්භ කිරීම','වැඩිමහල් සහෝදරිය','සිතීම','කඩදාසිය','අක්ෂරය','පන්සල','ඊළඟ','කණ','තමා / ස්වයං','දෙය / සිද්ධිය','අල්ලා ගැනීම / සතුව තිබීම','කාලය / වේලාව','හත','කාමරය','ගුණය / ප්‍රශ්න කිරීම','සමාජය / සමාගම']
assert len(characters)==len(meanings)==30
source=json.loads(pathlib.Path('/tmp/kotoba-kanji-source.json').read_text())
# Reuse the licensed extraction routine from the maintainer script without running its main block.
script=(ROOT/'scripts/fetch-kanji-data.py').read_text().split('with concurrent.futures.ThreadPoolExecutor')[0]
ns={'__file__':str(ROOT/'scripts/fetch-kanji-data.py')};exec(script,ns)
base=json.loads((ROOT/'src/data/kanji-n2-base.json').read_text());known={c['kanji'] for c in base}
missing=[(c,source[c]) for c in characters if c not in known]
with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:supplements=list(pool.map(ns['download'],missing))
for c in supplements:c['supplement']=True
(ROOT/'src/data/kanji-book-supplement.json').write_text(json.dumps(supplements,ensure_ascii=False,separators=(',',':')))
words={}
for line in (ROOT/'src/data/book-page-words.txt').read_text().splitlines():
 for term in line.split(';'):
  jp,r,m=term.split('~');words[(jp,r)]={'jp':jp,'reading':r,'meaning':m}
meta={'id':'uploaded-kanji-master-page','title':'Uploaded book page · pp. 14–15','scope':'Only the visible contents of the user-supplied photo; not the whole book. Some productive suffix patterns have additional app-authored examples.','kanji':list(characters),'meanings':dict(zip(characters,meanings)),'words':list(words.values()),'patterns':{'山':['〜山（さん）: කඳු නාමවල යෙදෙන කියවීම'],'紙':['〜紙（し）: කඩදාසි වර්ගයක නමක යෙදෙන කියවීම'],'始':['動詞ます形 + 始める（はじめる）: යමක් කරන්න පටන් ගන්නවා','始める（他動詞）: යමක් ආරම්භ කරනවා. 始まる（自動詞）: යමක් ආරම්භ වෙනවා.'],'持':['〜持ち（もち）: යමක් සතුව ඇති පුද්ගලයා'],'時':['〜時（じ）: ඔරලෝසු වේලාව','〜時間（じかん）: පැය ගණන','〜時間目（じかんめ）: පිළිවෙළේ පාඩම් පැය'],'室':['室〜 / 〜室（しつ）: කාමර ආශ්‍රිත වචන'],'質':['〜質（しつ）: ද්‍රව්‍යයේ ස්වභාවය හෝ ගුණය'],'社':['〜社（しゃ）: සමාගමක් හෝ ආයතනයක් සඳහා යෙදේ']}}
(ROOT/'src/data/book-page.json').write_text(json.dumps(meta,ensure_ascii=False,indent=2))
print(json.dumps({'pageKanji':len(characters),'newCards':len(supplements),'visibleAndExampleWords':len(words),'totalCards':len(base)+len(supplements)}))
