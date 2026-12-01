"""Rebuild the vendored N2 study data. Network is needed only by this maintainer script.
Derived KanjiVG stroke paths/components: CC BY-SA 3.0, Ulrich Apel and contributors.
KANJIDIC readings/meanings: EDRDG. No WaniKani fields are used.
"""
import concurrent.futures,json,urllib.request,xml.etree.ElementTree as ET,pathlib,time
ROOT=pathlib.Path(__file__).resolve().parents[1]
CACHE=pathlib.Path('/tmp/kotoba-kanji-svg');CACHE.mkdir(exist_ok=True)
SOURCE='https://raw.githubusercontent.com/davidluzgouveia/kanji-data/master/kanji.json'
p=pathlib.Path('/tmp/kotoba-kanji-source.json')
if not p.exists():p.write_bytes(urllib.request.urlopen(SOURCE,timeout=60).read())
raw=json.loads(p.read_text());n2={k:v for k,v in raw.items() if v.get('jlpt_new')==2}
def attr(el,name):
 return next((v for k,v in el.attrib.items() if k.endswith('}'+name)),None)
def download(item):
 char,v=item;name=f'{ord(char):05x}';p=CACHE/(name+'.svg')
 for retry in range(3):
  try:
   if not p.exists():p.write_bytes(urllib.request.urlopen(f'https://raw.githubusercontent.com/KanjiVG/kanjivg/master/kanji/{name}.svg',timeout=40).read())
   svg=ET.fromstring(p.read_text());groups=list(svg);paths=next(g for g in groups if 'StrokePaths' in g.get('id',''));main=list(paths)[0]
   strokes=[s.get('d') for s in main.iter() if s.tag.endswith('}path')]
   partgroups=[g for g in list(main) if g.tag.endswith('}g')]
   parts=[]
   for g in partgroups:
    indices=[strokes.index(s.get('d')) for s in g.iter() if s.tag.endswith('}path')]
    label=attr(g,'element') or next((attr(s,'element') for s in g.iter() if attr(s,'element')),char)
    if indices:parts.append({'label':label,'strokes':indices})
   covered={i for c in parts for i in c['strokes']};left=[i for i in range(len(strokes)) if i not in covered]
   if left:parts.append({'label':char if not parts else 'other','strokes':left})
   return {'id':'kanji:'+name,'kanji':char,'on':v.get('readings_on') or [],'kun':v.get('readings_kun') or [],'english':v['meanings'][:4],'strokes':strokes,'parts':parts}
  except Exception as e:
   if retry==2:raise RuntimeError(char+': '+str(e))
   time.sleep(1)
with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
 cards=list(pool.map(download,n2.items()))
out=ROOT/'src/data/kanji-n2-base.json';out.write_text(json.dumps(cards,ensure_ascii=False,separators=(',',':')))
print(json.dumps({'cards':len(cards),'bytes':out.stat().st_size,'stroke_paths':sum(len(x['strokes']) for x in cards)}))
