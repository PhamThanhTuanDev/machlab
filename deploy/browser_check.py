"""Optional end-to-end smoke tests. Run with python deploy/browser_check.py 360."""
from playwright.sync_api import sync_playwright
import json,sys,http.server,threading,functools
from pathlib import Path
root=Path(__file__).resolve().parents[1]/'public'
class H(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
http.server.ThreadingHTTPServer.request_queue_size=128
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
url='http://127.0.0.1:%d/'%server.server_port
book=json.loads((root/'site/book.js').read_text('utf-8-sig').split('=',1)[1].strip(';\n '))
films=json.loads((root/'site/videos.js').read_text('utf-8').split('=',1)[1].strip(';\n '))
# Số mạch có trang nối dây trên kit 3D ở mỗi bài, theo kit/circuits.js.
kits={k:[str(i) for i in range(n)] for k,n in {'1':9,'2':3,'3':12,'11':12,'12':14,'13':4,'IC':7,'thi':10}.items()}
def routes():
 yield 'index.html',['bai-hoc','video','on-thi','bao-cao','tai-lieu','tai-lieu/19','da-luu']+['video/'+str(v['n']) for v in films]+['video/bai-'+k for k in dict.fromkeys(v['k'] for v in films)]
 for k,data in book.items():
  if k=='1': links=['hoc/'+str(i+1) for i in range(4)]+['lab/'+r[0] for r in data['m']]+['baocao/'+r[0] for r in data['r']]
  else:links=[t+'/'+str(r[0]) for t in ['lap','do','so','tk' if k=='3' else 'lt'] if k!='2' or t!='lt' for r in data['m'] if t!='tk' or r[0]==0]
  if k=='1':links+=['lt/'+r[0] for r in data['m']]
  if k in ['2','3']:links+=['lt/'+str(r[0]) for r in data['m']]
  if k in kits:links+=[('lab/bo/' if k=='1' else 'kit/')+i for i in kits[k]]
  yield 'ON-THI.html' if k=='thi' else 'BAI-'+k+'.html',links
def start(pw,width):
 b=pw.chromium.launch(headless=True,args=['--enable-unsafe-swiftshader']);p=b.new_page(viewport={'width':width,'height':800},is_mobile=width<768,has_touch=width<768)
 p.route('**/*.mp4',lambda r:r.abort())  # Test lesson controls without streaming large videos.
 return b,p

def verify(p):
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('requestfailed',lambda r:errors.append(r.url+' '+str(r.failure)) if r.resource_type in ['document','script','stylesheet','font'] else None)
 p.on('response',lambda r:errors.append(str(r.status)+' '+r.url) if r.status>=400 else None)
 total=0
 for name,links in routes():
  for link in links:
   total+=1
   p.goto(url+name+'#'+link,wait_until='domcontentloaded')
   p.wait_for_selector('main h1')
   p.evaluate("document.querySelectorAll('main details:has(.ml-expr)').forEach(el=>el.open=true)")
   p.evaluate('document.fonts.ready.then(()=>true)')
   p.wait_for_timeout(60)
   issues=p.evaluate("""()=>{
     const doc=document.documentElement, text=document.body.innerText
     const malformed=[...doc.querySelectorAll('main math :is(mfrac,msup,msub,msubsup,mover)')]
       .find(el=>el.children.length!==(el.localName==='msubsup'?3:2))
     const wide=[...doc.querySelectorAll('main :is(.eq,.equ,.ml-math)>div')]
       .find(el=>el.clientWidth && el.scrollWidth>el.clientWidth+2)
     return [malformed && 'MathML: '+malformed.outerHTML,
       wide && 'wide equation: '+wide.textContent,
       doc.scrollWidth>doc.clientWidth+1 && 'page overflow',
       /NaN|undefined|Infinity/.test(text) && 'invalid result',
       document.querySelector('img[src]:not([loading=lazy])')&&
       [...document.images].some(img=>img.loading!=='lazy'&&img.complete&&!img.naturalWidth)&&'broken image'
     ].filter(Boolean)
   }""")
   if errors or issues:
    raise AssertionError((name,link,errors,issues))
 print(f'{total} routes OK')
 p.goto(url+'BAI-1.html#lt/kit')
 assert p.evaluate('''() => {
  const div=document.createElement('div')
  div.innerHTML=mlMathSymbols(frac('V<sub>L</sub>²','2√3'))
  return asPlain(div)
 }''')=='(V_L^2) / (2√(3))'
 p.locator('[data-try=m]').fill('975,5')
 assert '2,45%' in p.text_content('.ml-result')
 p.select_option('#ml-basic-topic','tu')
 p.wait_for_selector('[data-try=c]')
 assert '100nF' in p.text_content('.ml-result')
 if p.viewport_size['width']<=760:
  p.goto(url+'BAI-2.html#lap/0')
  p.locator('.ml-pins summary').tap()
  p.locator('.ml-pins .suggested').first.tap()
  p.locator('.ml-pins .suggested').last.tap()
  assert '2 / 7' in p.inner_text('#liveGuide')
 p.goto(url+'BAI-3.html#lt/1')
 assert '7,078' in p.text_content('.ml-result')
 # Keep coefficients and variables outside each root, including after live updates.
 assert p.locator('.ml-result msqrt > mn').all_text_contents()==['2','2','2','3','3']
 assert p.evaluate('''() => {
  const sample=document.createElement('div')
  sample.innerHTML=mlMathSymbols('4√345 fRC + √0,25')
  return sample.querySelector('msqrt').namespaceURI==='http://www.w3.org/1998/Math/MathML' &&
    [...sample.querySelectorAll('msqrt')].map(el=>el.textContent).join('|')==='345|0,25' &&
    [...sample.querySelectorAll('mi')].map(x=>x.textContent).join('')==='fRC' &&
    sample.querySelector('mn').textContent==='4'
 }''')
 assert p.evaluate('''() => {
  const sample=document.createElement('div')
  sample.innerHTML=mlMathSymbols(frac('V<sub>o(DC)</sub>²', '1 + '+frac('R₁','R₂'))+' = 3,14 mW')
  return sample.querySelector('mfrac mfrac') && sample.querySelector('msubsup').textContent==='Vo(DC)2'
   && sample.querySelectorAll('msub').length===2
   && sample.querySelector('math:last-child mtext').textContent==='mW'
 }''')
 p.locator('[data-try=c]').fill('0')
 assert '121%' in p.text_content('.ml-result')
 assert p.locator('.ml-result msqrt > mn').all_text_contents()==['2','2','2']
 p.goto(url+'ON-THI.html#so/0')
 p.wait_for_selector('main .eq mfrac', state='attached')
 assert 'i(rms)' in p.locator('main .eq msub mtext').all_text_contents()
 p.evaluate("window.dispatchEvent(new Event('beforeprint'))")
 assert p.locator('#paper mfrac msqrt').count()>0
 p.goto(url+'BAI-3.html#so/9')
 p.locator('input[data-real=viM]').fill('6,25')
 p.locator('input[data-real=viM]').blur()
 p.reload()
 assert p.locator('input[data-real=viM]').input_value()=='6,25'
 assert not errors, errors
 print('Interaction checks OK')

if __name__=='__main__':
 with sync_playwright() as pw:
  b,p=start(pw,int(sys.argv[1]) if len(sys.argv)>1 else 360)
  try:
   verify(p)
  finally:
   b.close()
   server.shutdown()
