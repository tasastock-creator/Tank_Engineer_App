exec(open('path158.py').read().split("edit('check(max")[0])
edit('<label><input type="checkbox" id="extend156"> Continue to λ = 2 or stop limit</label>',"""<label>Rotations <select id="kin114"><option value="finite">Finite · unframed</option><option value="small">Small · legacy</option></select></label> <label><input type="checkbox" id="extend156"> Extend past λ = 1</label> <label>Extended target <select id="target114"><option>2</option><option>3</option><option>4</option></select></label>""")
edit("'div','extend156','ds'","'div','extend156','kin','target','ds'")
edit("check(x.geom121==='green'&&!x.supportMode&&p.roofType==='Cone roof','Choose a cone roof, shell panels, nonlinear Green strain and rigid floor.');","""const finite=get('kin').value==='finite';
    check(x.geom121==='green'&&(!x.supportMode||finite)&&p.roofType==='Cone roof','Choose Green cone panels. Soil contact requires finite rotation.');
    labels.push('Max rotation deg','Node (1-based)','Elevation m');
    if(x.supportMode==='soil')labels.push('Open nodes','Lift mm','Soil kN','Tie total kN','Peak tie kN','Relative reaction error');""")
edit('assemblyMesh:key,extend156:','assemblyMesh:key,director158:finite,target158:Number(get("target").value),extend156:')
edit("batch.push(...rows.map((r,i)=>x.mat150==='j2'?[sectors,...r,100*data.plastic157[i]]:[sectors,...r]));","""batch.push(...rows.map((r,i)=>[sectors,...r,...data.angles158[i],...(data.soil158[i]||[]),...(x.mat150==='j2'?[100*data.plastic157[i]]:[])]));""")
edit("match.toFixed(3),reason]);","""match.toFixed(3),data.angles158.length?Math.max(...data.angles158.map(v=>v[0])).toFixed(3):'—',data.target158,reason]);""")
edit("area.innerHTML='<h4>'+(x.mat150==='j2'","area.innerHTML='<h4>'+(finite?'Finite rotation · ':'Small rotation · ')+(x.mat150==='j2'")
edit("'Min Z at λ = 1, mm*','Stop'","'Min Z at λ = 1, mm*','Max °','Target λ','Stop'")
edit("This small-rotation model can miss other branches and excludes contact and measured imperfections.","Finite rotation uses rotating shell directors and optional compression-only bedding with tension-only ties. Small rotation retains the 0.15 radian model boundary. Neither mode verifies real imperfections, yielding through the thickness or failure of connections.")
edit("      plot153(area.querySelector('canvas'),batch);","""      plot153(area.querySelector('canvas'),batch);
      area.insertAdjacentHTML('beforeend','<h4>Inspect accepted stations</h4><input id="station158" aria-label="Accepted station" style="width:100%" type="range" min="0" max="'+(batch.length-1)+'" value="'+(batch.length-1)+'"><output style="display:block" id="reading158"></output><p>Capacity undetermined. The selected multiplier and station ceiling stop the study. Neither defines failure.</p>');
      const bar=area.querySelector('#station158'),display=area.querySelector('#reading158');
      bar.oninput=()=>{
       const b=batch[+bar.value];
       display.textContent=b[0]+' sectors · station '+b[1]+' · λ '+b[2].toFixed(5)+' · min roof Z '+b[3].toFixed(3)+' mm · max rotation '+b[10].toFixed(3)+'° at node '+b[11]+' (height '+b[12].toFixed(2)+' m) · residual '+b[7].toExponential(2)+(x.supportMode==='soil'?' · lift '+b[14].toFixed(4)+' mm · reaction error '+b[18].toExponential(2):'')+(x.mat150==='j2'?' · plastic strain '+b.at(-1).toFixed(5)+'%':'')
      };bar.oninput();""")
edit("row.jobCode+'-arc.csv'","row.jobCode+(finite?'-finite':'-small')+'-arc.csv'")
edit("get('arc').onclick=async()=>{","""if(x.frameType||x.areaCol150!=null)get('kin').value='small';
  get('arc').onclick=async()=>{""")
p.write_text(s)
