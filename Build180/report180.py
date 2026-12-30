"""Recreate the private offline numerical review from the published test drivers."""
from pathlib import Path
import csv,json,html,math
def save(file,head,rows):
 with open(file,'w',newline='') as dst:
  w=csv.writer(dst);w.writerow(head);w.writerows(rows)
def show(a):return '—' if a==None else f'{a:.4f}' if isinstance(a,float) else html.escape(str(a))
def render(rows):return ''.join('<tr>'+''.join('<td>'+show(a)+'</td>' for a in r)+'</tr>' for r in rows)
elastic=[];runs=[];stations=[];charts=[];eview=[]
for mode in ['projected','full']:
 m=list(map(json.loads,Path(mode+'180.jsonl').read_text().splitlines()))
 assert [x['sectors'] for x in m]==[12,20,28,36]
 group=[]
 for x in m:
  pts=x['crossings'];assert len(pts)==8 and pts[-1][0]==1
  name='Area average' if mode=='projected' else 'Full shear'
  for row in pts:elastic.append([name,x['sectors'],*row,x['onset'],x['stations'],x['last'],x['maxResidual'],x['stop']])
  eview.append([name,x['sectors'],*pts[-1][1:],x['onset']])
  group.append([str(x['sectors'])+' sectors',[[round(a,6),round(-b,6)] for a,b,_ in pts]])
 charts.append(group)
for bias in [0,1]:
 group=[]
 for step in ['.1','.05','.025']:
  j=json.loads(Path(f'final160_a_3_{step}_4_{bias}_orig_new.json').read_text())
  r=j['rows'];assert r and j['sectors']==12 and j['roofRows']==3 and j['bias159']==bias and j['target158']==4
  for y in r:
   assert len(y)==9 and all(math.isfinite(v) for v in y)
   stations.append([bias,float(step),*y])
  first=next((a[1] for a in r if a[5]),None)
  runs.append([bias,float(step),len(r),first,r[-1][1],r[-1][2],j['reason']])
  group.append(['Step 0'+step,[[round(y[1],7),round(-y[2],6)] for y in r]])
 charts.append(group)
save('Elastic180.csv',['Shear','Sectors','Factor','Min Z mm','Apex Z mm','First negative pivot factor','Stations','Last factor','Max residual','Stop'],elastic)
save('Stations180.csv',['Bias percent','Requested step','Station','Load factor','Min roof Z mm','Max roof Z mm','Apex Z mm','Negative pivots','Relative residual','Corrections','Arc step'],stations)
save('Runs180.csv',['Bias percent','Requested step','Stations','First negative pivot factor','Last factor','Last min Z mm','Stop'],runs)
Path('Study180.html').write_text("""<!doctype html><html lang=en><meta charset=utf-8><meta name=viewport content="width=device-width, initial-scale=1"><title>Roof studies · Tank Engineer Pro 180</title>
<style>
*{box-sizing:border-box}body{font:16px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif;margin:0;background:#f2f6f5;color:#152d36}main{max-width:1040px;margin:36px auto;padding:0 22px 40px}
section{background:white;border:1px solid #d3dfdd;border-radius:16px;margin:20px 0;padding:clamp(14px,3vw,28px)}h1{font-size:clamp(30px,4vw,46px);line-height:1.11;letter-spacing:-.035em;margin:12px 0}h2{font-size:22px;margin:0 0 10px}small,header{font-size:12px;color:#176857;letter-spacing:.08em;font-weight:bold}p{max-width:86ch}aside{background:#fff2da;border-left:4px solid #d28513;padding:12px 18px;margin:15px 0;color:#784512}
.wrap{overflow:auto}table{font-size:14px;font-variant-numeric:tabular-nums;width:100%;border-collapse:collapse}th,td{white-space:nowrap;text-align:right;padding:9px;border-bottom:1px solid #e0e9e7}th{background:#eff5f4}th:first-child,td:first-child{text-align:left}nav,#keys{display:flex;gap:8px;flex-wrap:wrap}button{border:1px solid #baccc9;border-radius:8px;background:white;color:#19393f;font:inherit;font-size:14px;font-weight:600;padding:10px 13px;cursor:pointer}button[aria-pressed=true]{color:white;background:#126951}#keys{justify-content:center;gap:20px;font-size:14px;font-weight:bold}svg{display:block;width:100%;min-width:530px;margin:10px 0}a{color:#106452}footer{color:#436268;font-size:14px}svg text{font-size:14px;fill:#425963}
</style>
<main><header>TANK ENGINEER PRO &nbsp; / &nbsp; 180 &nbsp; · &nbsp; 074 &nbsp; / &nbsp; NUMERICAL REVIEW</header>
<h1>How much does the roof response change?</h1>
<p>At the reference load, the 28 to 36 sector change in minimum roof displacement fell from <b>9.85% to 0.70%</b> with area-averaged membrane shear. The first negative pivot moved from 0.4712 to 0.3937 between those two refined meshes.</p>
<aside><b>Review required.</b> The onset of instability still depends on the mesh. The plastic studies stopped before the target factor of 4. No safe load or collapse capacity follows from these runs.</aside>
<section><h2>Compare roof movement</h2>
<nav><button>Elastic · area average</button><button>Elastic · full shear</button><button>Plastic · symmetric</button><button>Plastic · 1% bias</button></nav>
<div class=wrap><svg viewBox="0 0 880 338" role="img" aria-label="Maximum downward roof travel against load factor"></svg></div>
<div id=keys></div><p id=desc aria-live=polite></p></section>
<section><h2>01 &nbsp; Elastic mesh comparison</h2>
<p>Minimum vertical displacement and apex movement are in mm at load factor 1. Negative values indicate downward movement. The first negative pivot is a sampled sign change in the tangent factorisation. A dash means no negative pivot was recorded.</p>
<div class=wrap><table><thead><tr><th>Membrane shear</th><th>Sectors</th><th>Min Z</th><th>Apex Z</th><th>First negative pivot</th></tr></thead><tbody>"""+render(eview)+"""</tbody></table></div>
<p>All eight runs use seven radial roof divisions, split wall intervals and a requested step of 0.1. The percentage change uses the magnitude on the 36-sector mesh as denominator. Both formulations include consistent hydrostatic force distribution. The displacement comparison alone cannot establish convergence.</p><a href="Elastic180.csv">Elastic crossings · CSV</a></section>
<section><h2>02 &nbsp; Plastic step comparison</h2>
<p>These are 12-sector runs with three radial roof divisions, unsplit wall intervals and area-averaged shear. The J2 membrane material uses a synthetic 45 MPa yield stress and a 1,500 MPa hardening modulus. Bending remains elastic. The 1% perturbation acts on roof weight. It does not model measured geometric imperfections.</p>
<div class=wrap><table><thead><tr><th>Bias %</th><th>Step</th><th>Stations</th><th>First negative pivot</th><th>Last factor</th><th>Last min Z, mm</th><th>Stop reason</th></tr></thead><tbody>"""+render(runs)+"""</tbody></table></div>
<p>Each endpoint is the last accepted station. Corrector failure means equilibrium could not be continued under the step and direction controls. The archived Build 160 histories were reproduced in Build 180. The finest biased run reached a maximum sampled factor of """+f'{max(a[0] for a in charts[3][2][1]):.4f}'+""" and then finished at """+f'{runs[-1][4]:.4f}'+""". Check the station history for reversals. Close agreement for symmetric loading does not establish a unique post-buckling branch under asymmetric loading.</p>
<a href="Runs180.csv">Run summary · CSV</a> &nbsp; <a href="Stations180.csv">All accepted stations · CSV</a></section>
<footer><b>Common test geometry</b> &nbsp; 20 m diameter × 12 m high, 1 m cone rise, six 10 mm shell courses, 6 mm roof and 8 mm floor. Liquid depth 8 m at 840 kg/m³. Steel density 7,850 kg/m³, E = 200 GPa and ν = 0.3. Uniform 20 °C, no wind or gas pressure. Finite rotation with spherical arc length. The elastic and plastic groups use different discretisations. Review actual geometry, connections, imperfections, material data and loading independently before any engineering use.</footer></main>
<script>
const series="""+json.dumps(charts,separators=(',',':'))+""";
const svg=document.querySelector('svg'),btns=[...document.querySelectorAll('button')],col=['#116957','#d15422','#2954b3','#923997'];
function plot(i){
btns.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));const xmax=i<2?1:4,ymax=i<2?25:Math.max(100,100*Math.ceil(Math.max(...series[i].flatMap(([,s])=>s.map(q=>q[1])))/100));
const X=a=>72+772*a/xmax,Y=b=>278-239*b/ymax;
let g='<text x="72" y="20">Downward movement (mm)</text><text x="458" y="328" text-anchor="middle">Load factor</text>';
for(let j=0;j<=5;j++){let y=Y(ymax*j/5);g+='<path stroke="#d4e1df" d="M72 '+y+'h772"/><text x="59" y="'+(y+5)+'" text-anchor="end">'+(ymax*j/5)+'</text>'}
for(let j=0;j<=8;j++){let x=X(xmax*j/8);g+='<text x="'+x+'" y="301" text-anchor="middle">'+(xmax*j/8)+'</text>'}
let k='';series[i].forEach(([label,s],j)=>{const [f,z]=s.at(-1);
g+='<polyline stroke="'+col[j]+'" stroke-width="'+(4-j*.65)+'" fill="none" stroke-dasharray="'+['none','11 4','4 4','2 3'][j]+'" points="72,278 '+s.map(([a,b])=>X(a)+','+Y(b)).join(' ')+'"/><circle fill="'+col[j]+'" cx="'+X(f)+'" cy="'+Y(z)+'" r="4"><title>'+label+' · '+f+'</title></circle>';
k+='<span style="color:'+col[j]+'">'+label+'</span>'});
svg.innerHTML=g;document.querySelector('#keys').innerHTML=k;
document.querySelector('#desc').textContent=i<2?'Each curve connects eight first crossings interpolated from accepted stations. Select the other elastic method to compare the same meshes.':'Each line follows accepted stations in order. Overlapping curves can end at different loads. The solid dots mark the last accepted points.'}
btns.forEach((b,i)=>b.onclick=()=>plot(i));plot(0)
</script></html>""")
