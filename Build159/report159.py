from pathlib import Path
import csv,json,html
data=[];summary=[];samples=[]
for f in sorted(Path('.').glob('case159_*.json')):
 x=json.loads(f.read_text());r=x['rows'];mode='pair' in f.stem
 n,radial,step,target,amp=f.stem.split('_')[-5:]
 label=f"{x['sectors']} sectors / {radial} rows / {step} / target {target} / {amp}%"+(' / split' if mode else '')
 def z(l):
  for a,b in zip([[0]*9]+r,r):
   if a[1]<l<=b[1]:return a[2]+(b[2]-a[2])*(l-a[1])/(b[1]-a[1])
  return None
 turns=sum((b[1]-a[1])*(c[1]-b[1])<0 for a,b,c in zip(r,r[1:],r[2:]))
 first=next((y[1] for y in r if y[5]),None)
 for i,row in enumerate(r):samples.append([label,*row,x['angles158'][i][0],x['plastic157'][i]*100])
 summary.append([label,len(r),r[-1][1],first,z(1),z(2),z(3),turns,x['reason']])
 data.append(dict(label=label,step=step,amp=amp,radial=radial,split=mode,target=target,n=x['sectors'],points=[[round(a[2],5),round(a[1],6),a[5]] for a in r]))
headers=['Sectors / rows / step / target / bias','Stations','Last λ','First indefinite λ','Z at 1 (mm)','Z at 2 (mm)','Z at 3 (mm)','Turns','Stop']
for f,rows in [('Runs159.csv',[headers,*summary]),('Stations159.csv',[['Case','Station','Load multiplier','Min Z mm','Max Z mm','Apex Z mm','Negative pivots','Relative residual','Corrections','Arc step','Peak rotation deg','Membrane equivalent plastic strain %'],*samples])]:
 with open(f,'w') as out:csv.writer(out).writerows(rows)
def td(z):return '—' if z==None else f'{z:.4f}' if type(z)==float else html.escape(str(z))
body=''.join('<tr>'+''.join('<td>'+td(z)+'</td>' for z in row)+'</tr>' for row in summary)
doc="""<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Tank Engineer Pro · 159 | Path review</title>
<style>
*{box-sizing:border-box}body{margin:0;color:#152f39;background:#f1f7f6;font:16px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}main{max-width:1120px;margin:auto;padding:4vw 3vw}article{background:white;padding:1.25rem;border-radius:16px;margin:18px auto;border:1px solid #d7e3e1}h1{font-size:clamp(29px,4vw,45px);letter-spacing:-.04em;margin:8px 0}h2{letter-spacing:-.02em;font-size:1.35em;margin:4px 0}header{display:flex;justify-content:space-between;flex-wrap:wrap;color:#116954;font-weight:bold}b{color:#962f27}p{max-width:82ch}button{border:1px solid #bacfcc;background:#fff;color:inherit;border-radius:8px;padding:11px;margin:3px;font-weight:600;cursor:pointer}button[aria-pressed=true]{background:#146c5c;color:white}table{min-width:950px;width:100%;border-collapse:collapse;font:13px/1.5 system-ui;font-variant-numeric:tabular-nums}td,th{border-bottom:1px solid #def0ec;padding:.6em;text-align:right}td:first-child,th:first-child,td:last-child{text-align:left}a{color:#006858}#plot{width:100%;display:block;min-width:620px}#key{font-size:13px;display:flex;gap:12px;flex-wrap:wrap}span{border-left:6px solid;padding-left:8px}summary{cursor:pointer;font-weight:600}
</style><main>
<header>TANK ENGINEER PRO <small>BUILD 159 &nbsp; / &nbsp; REVISION 072</small></header>
<h1>Where the roof paths separate</h1>
<p><b>Capacity undetermined.</b> Three step sizes now follow the same nominal 12-sector response almost to the same numerical stop. Changing the load pattern or the mesh still changes the response. These are synthetic examples.</p>
<article><h2>Load versus lowest roof displacement</h2>
<button onclick="draw(0)">Step size</button><button onclick="draw(1)">1% asymmetric load</button><button onclick="draw(2)">Sector count</button><button onclick="draw(3)">Split wall intervals</button>
<div style="overflow-x:auto"><svg id="plot" viewBox="0 0 920 355" role="img" aria-label="Equilibrium path, downwards movement to the right"></svg></div><div id="key"></div><p id="caption"></p>
</article>
<article><h2>All runs, including stopped studies</h2><p>λ scales the specified loads and first thermal increment. Z is the lowest vertical displacement at the first crossing, linearly interpolated. A dash means no crossing or no sampled negative pivot. Turns count changes of sign in the load increment.</p><div style="overflow-x:auto"><table><thead><tr>__HEAD__</tr></thead><tbody>__BODY__</tbody></table></div>
<p><a href="Runs159.csv">Summary CSV</a> &nbsp; <a href="Stations159.csv">Accepted stations CSV</a></p></article>
<article><h2>What changed</h2><p>Finite rotation now uses the last accepted increment to choose direction. It cuts back sharply turning trials and excessive local rotation increments before committing plastic history. With step 0.05, Build 158 stopped at 3.122 after three reversals. This version stops near 3.806 on the nominal path. A stopped calculation does not establish a physical limit.</p>
<p>The 1% test redistributes vertical loading along the 20° axis. It preserves the total roof weight and deliberately breaks symmetry. It is a separate load case. Use measured imperfections and an independently verified model for engineering decisions.</p>
<details><summary>Inputs and interpretation</summary><p>20 m diameter, 12 m shell, six 10 mm courses, 8 mm bottom, 6 mm cone with 1 m rise, fixed vertical floor support, 8 m liquid at 840 kg/m³, no wind or temperature change. J2 membrane with deliberately low synthetic yield stress of 45 MPa and hardening modulus of 1,500 MPa. The elastic modulus is 200 GPa. No framing, through-thickness yielding, local nozzles or failure model.</p><p>Split runs use two axial elements per interval bounded by courses and liquid level. Standard meshes can also vary wall and floor resolution. Compare only like cases. Indefiniteness, divergence and missing targets need further study. Displacement agreement alone is insufficient.</p></details>
</article></main>
<script>const data=__DATA__;function draw(k){
const runs=data.filter(x=>[x.target==='4'&&x.amp==='0',x.target==='4'&&(x.amp==='1'||x.step==='.05'),x.amp==='1'&&x.radial==='7'&&!x.split,x.split&&x.radial==='7'][k]);
const p=document.querySelector('#plot'),key=document.querySelector('#key');key.replaceChildren();
const pts=runs.flatMap(x=>x.points),lim=10*Math.ceil(Math.max(...pts.map(x=>-x[0]))/10),top=k>1?2.1:4;
let s='<text x="12" y="20">Load factor λ</text><text x="385" y="348">Minimum roof Z (mm)</text>';
for(let j=0;j<=5;j++){
const x=60+165*j,y=294-51*j;s+='<path stroke="#d3e2df" d="M60 '+y+'H885 M'+x+' 39V294"/><text x="8" y="'+(y+5)+'">'+(top*j/5).toFixed(2)+'</text><text x="'+x+'" y="318" text-anchor="middle">'+(-lim*j/5).toFixed(1)+'</text>'}
runs.forEach((r,i)=>{const col=['#127769','#d77921','#4853b7','#a03563'][i],t=document.createElement('span');t.textContent=r.label;t.style.borderColor=col;key.append(t);
const coords=r.points.map(v=>(60-825*v[0]/lim).toFixed(2)+','+(294-255*v[1]/top).toFixed(2));
s+='<polyline stroke="'+col+'" fill="none" stroke-width="'+(4-i*.8)+'" points="60,294 '+coords.join(' ')+'"/>';
const a=coords.at(-1).split(',');s+='<circle r="4" fill="'+col+'" cx="'+a[0]+'" cy="'+a[1]+'"/>'});
p.innerHTML=s;document.querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',j===k));
document.getElementById('caption').textContent=['The three traces overlap at this scale. All stop before the target of 4.','A small bias gives a markedly different path with reversals. Each endpoint is the last accepted station.','Seven roof rows are held constant. Changing the number of sectors still changes the response.','Two wall elements per interval and seven roof rows. Floor refinement can also vary.'][k]}draw(0)</script></html>"""
Path('Study159.html').write_text(doc.replace('__HEAD__',''.join('<th>'+v+'</th>' for v in headers)).replace('__BODY__',body).replace('__DATA__',json.dumps(data,separators=(',',':'))))
