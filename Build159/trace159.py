from pathlib import Path
p=Path('build159/Tank_Engineer_App/js/assembly114.js')
s=p.read_text()
def edit(a,b):
 global s
 assert a in s,a
 s=s.replace(a,b,1)
edit('function match153(rows){',Path('compare159.js').read_text()+'\nfunction match153(rows){')
edit('return {roofRows,bias159,rows:arc.rows', '''const roofRings=rings.slice(-(roofRows+1));
   const probes159=arc.states.map(u=>sample159(roofRings,R,n,u));
   return {probes159,roofRows,bias159,rows:arc.rows''')
edit('root.Assembly114={','root.Assembly114={path159,sample159,')
edit('function plot153(c,rows){','function plot153(c,rows,names=null){')
edit("g.fillText(n+' sectors',160+110*i,24)","g.fillText(names?names[i]:n+' sectors',153+122*i,24)")
edit('<select id="series114">','<label>Roof weight bias (%) <input type="number" style="width:6em" id="bias114" min="0" max="5" value="0" step="any"></label><p>Optional sensitivity load along the wind azimuth. From −b% to +b% across the diameter with unchanged total weight. Zero preserves the original loads. This does not represent a measured dent.</p><select id="series114">')
edit('value="fixed">Three meshes · nine roof divisions</option>','''value="fixed">Three meshes · nine roof divisions</option><option value="angular">20 / 28 / 36 sectors · 7 roof rows · split walls</option><option value="radial">Selected sectors · 5 / 7 / 9 roof rows · split walls</option><option value="step">Selected mesh · compare 0.1 / 0.05 / 0.025</option>''')
edit("'target','ds','series']","'target','ds','series','bias']")
edit("['kin','series','ds','extend156','target'])get(k).addEventListener('change'","['kin','series','ds','extend156','target','bias'])get(k).addEventListener(k==='bias'?'input':'change'")
edit("const study=get('series').value;", """const study=get('series').value,bias159=Number(get('bias').value);
    check(get('bias').value!==''&&Number.isFinite(bias159)&&bias159>=0&&bias159<=5&&(!bias159||finite),'Enter a roof bias from 0 to 5%. Nonzero bias requires finite rotation.');
    const repeated=['step','radial'].includes(study),axisMesh159=['angular','radial'].includes(study);
    check(!axisMesh159||finite,'Use finite rotation for split walls.');""")
edit("labels.push('Finite mode 1=yes','Requested step','Target factor');","labels.push('Finite mode 1=yes','Requested step','Target factor','Roof divisions','Bias percent','Wind azimuth deg','Split walls','Run');")
edit("const levels=study==='one'?", "const levels=repeated?Array(3).fill(x.assemblyMesh):study==='one'?")
edit('const summary=[],values=[],folds=[];', 'const summary=[],values=[],folds=[],compared=[],legend=[];')
edit('const {data}=await runWorker({...x,assemblyMesh:key,director158:finite,','''const ds=study==='step'?[.1,.05,.025][i]:Number(get('ds').value);
     const radial=study==='angular'?7:study==='radial'?[5,7,9][i]:study==='fixed'?9:null;
     const {data}=await runWorker({...x,assemblyMesh:key,bias159,axisMesh159,director158:finite,''')
edit("radial153:study==='fixed'?9:null,buck150:'',ds153:Number(get('ds').value)","radial153:radial,buck150:'',ds153:ds")
edit('const {rows,sectors,reason}=data;', '''const {rows,sectors,reason}=data;
     compared.push(data);selection[1]=ds;
     legend.push(study==='step'?'ds '+ds:study==='radial'?radial+' rows':sectors+' sectors');''')
edit("...selection]));folds.push(...folds156(rows).map(r=>[sectors,...r]));","...selection,data.roofRows,bias159,x.azimuth,Number(axisMesh159),compared.length]));folds.push(...folds156(rows).map(r=>[legend.at(-1),...r]));")
edit('summary.push([sectors,rows.length','summary.push([sectors,data.roofRows,ds,rows.length')
edit("table(['Sectors','Stations','First indefinite", "table(['Sectors','Rows','Step','Stations','First indefinite")
edit("plot153(area.querySelector('canvas'),batch);","""const drawn=batch.map(b=>[b.at(-1),...b.slice(1)]);
      plot153(area.querySelector('canvas'),drawn,[...new Set(drawn.map(b=>b[0]))].map(id=>legend[id-1]));""")
edit("display.textContent=b[0]+' sectors", "display.textContent='Run '+b.at(-1)+' · '+b[0]+' sectors")
edit("b.at(-4).toFixed(5)","b.at(-9).toFixed(5)")
edit("table(['Sectors','Extremum'", "table(['Run','Extremum'")
i=s.index('    const spread=spread153(values);')
j=s.index('   }catch(e){status.textContent=e.message',i)
s=s[:i]+"""    const audit=path159(compared);
    const msg=audit.issues.join(' · ')||'No sampled discrepancy above 5%. Independent validation required.';
    status.textContent='Experimental · '+msg+' · Capacity undetermined.';
    area.insertAdjacentHTML('afterbegin','<p role="status" id="audit159"><b>Path review</b> · '+msg+'</p>');
    if(audit.points.length){
     const header=['λ',...legend.map(v=>v+' min Z (mm)'),'Min Z spread %','Field gap %','Peak gap mm'];
     area.insertAdjacentHTML('beforeend','<details><summary>Compare first crossings · '+audit.points.length+' load levels</summary><p>Linear interpolation every 0.125 λ. Field gap is the largest pairwise norm of differences divided by the larger norm at 49 common vertical displacement probes. Probe locations are the apex and 12 azimuths at 25%, 50%, 75% and 100% radius. The 5% flag is a study screen only. Split walls use two elements per course or liquid interval. Floor divisions can also change with sector count. Reversals need a separate branch review.</p>'+table(header,audit.points.map(r=>r.map(v=>Number(v.toPrecision(5)))))+'<button id="download159">Export comparison CSV</button></details>');
     area.querySelector('#download159').onclick=()=>download(new Blob([[header,...audit.points].map(a=>a.join(',')).join('\\r\\n')],{type:'text/csv'}),row.jobCode+'-path-review.csv')
    }
"""+s[j:]
p.write_text(s)
