from pathlib import Path
p=Path('build160/Tank_Engineer_App/js/assembly114.js')
s=p.read_text()
def e(a,b):
 global s
 assert s.count(a)==1,a
 s=s.replace(a,b)
e('function path159(data){',Path('compare160.js').read_text()+'\nfunction path159(data){')
e('root.Assembly114={','root.Assembly114={path160,')
e('const probes159=arc.states.map(u=>sample159(roofRings,R,n,u));','''const probes159=arc.states.map(u=>sample159(roofRings,R,n,u));
   const projected160=finite158&&x.project160!==false;''')
e('return {probes159,roofRows','return {projected160,probes159,roofRows')
e('<select id="series114">','''<label>Finite membrane shear <select id="shear114"><option value="projected">Area average</option><option value="full">Full integration</option></select></label> <select id="series114">''')
e('<option value="angular">','<option value="pair160">Selected mesh · compare both shear methods</option><option value="angular">')
e("'target','ds','series','bias']","'target','ds','series','bias','shear']")
e("'extend156','target','bias'])get(k)","'extend156','target','bias','shear'])get(k)")
e("check(!axisMesh159||finite,'Use finite rotation for split walls.');","check(!(axisMesh159||study==='pair160')||finite,'Use finite rotation for split walls or shear comparison.');")
e("const levels=repeated?","const levels=study==='pair160'?[x.assemblyMesh,x.assemblyMesh]:repeated?")
e("const {data}=await runWorker({...x,assemblyMesh:key,bias159","""const project160=finite&&(study==='pair160'?i===1:get('shear').value==='projected');
     const {data}=await runWorker({...x,assemblyMesh:key,project160,bias159""")
e("legend.push(study==='step'?", "legend.push(study==='pair160'?(project160?'Area average':'Full shear'):study==='step'?")
e("'Split walls','Run'","'Split walls','Projected shear 1=yes','Run'")
e("Number(axisMesh159),compared.length","Number(axisMesh159),Number(project160),compared.length")
e('b.at(-9).toFixed(5)','b.at(-10).toFixed(5)')
e("summary.push([sectors,data.roofRows,ds,rows.length,","summary.push([sectors,data.roofRows,ds,project160?'Average':'Full',rows.length,")
e("['Sectors','Rows','Step','Stations'","['Sectors','Rows','Step','Shear','Stations'")
e('<p>* First crossing, linearly interpolated.', '<p>* First crossing, linearly interpolated. Finite runs use spherical arc length. Area averaging acts only on in-plane shear to reduce artificial stiffness from flat facets. Full integration is available for comparison. Normal strains retain four material points.')
e('const audit=path159(compared);','''const audit=path159(compared),trace=path160(compared);
    if(study==='pair160')audit.issues.push('Formulation comparison only');
    audit.issues.push(...trace.issues);
    if(trace.rows.length){
     const header=['Travel',...legend.map(z=>z+' λ'),'Δλ','RMS gap mm','Gap %'];
     const peak=trace.rows.reduce((a,b)=>a.at(-1)>=b.at(-1)?a:b);
     area.insertAdjacentHTML('beforeend','<details><summary>Follow paths through reversals · peak gap '+peak.at(-1).toFixed(2)+'%</summary><p>The comparison follows accepted stations in order. Travel adds distances in load factor and RMS roof movement divided by 10 mm, using all 49 vertical probes. At each breakpoint on the common interval, the gap is the largest pairwise distance as a percentage of the larger current response norm. It is a sensitivity indicator. Paths can have different endpoints and physical modes.</p>'+table(header,[peak.map(v=>Number(v.toPrecision(5)))])+'<p>Travel at last station in run order · '+trace.end.map(v=>v.toFixed(5)).join(' / ')+'</p><button id="trace160">Export path history CSV</button></details>');
     area.querySelector('#trace160').onclick=()=>download(new Blob([[header,...trace.rows].map(r=>r.join(',')).join('\\r\\n')],{type:'text/csv'}),row.jobCode+'-ordered-paths.csv')
    }''')
e('Floor divisions can also change with sector count.','Split studies hold the floor at three radial divisions inside any annulus. Other studies may vary floor resolution.')
p.write_text(s)
