exec(open('path158.py').read().split("edit('check(max")[0])
edit('const first=rows.find(r=>r[5]>0),last=rows.at(-1),match=match153(rows);',"""const first=rows.find(r=>r[5]>0),last=rows.at(-1),match=match153(rows);
     const onset=first?(rows[first[0]-2]?.[1]||0).toFixed(5)+' → '+first[1].toFixed(5):'None sampled';""")
edit("first?first[1].toFixed(4):'None sampled',last?","onset,last?")
edit("'First indefinite λ','Last λ'","'First indefinite interval λ','Last λ'")
edit("const study=get('series').value;","""const study=get('series').value;
    const selection=[finite?1:0,Number(get('ds').value),get('extend156').checked?Number(get('target').value):1];
    labels.push('Finite mode 1=yes','Requested step','Target factor');""")
edit("...(x.mat150==='j2'?[100*data.plastic157[i]]:[])]","...(x.mat150==='j2'?[100*data.plastic157[i]]:[]),...selection]")
edit("b.at(-1).toFixed(5)+'%'","b.at(-4).toFixed(5)+'%'")
edit('The selected multiplier and station ceiling stop the study. Neither defines failure.', 'Target, iteration and station limits are numerical stops. An indefinite interval brackets the first sampled change in tangent sign count. It can be a bifurcation and is not a certified load limit.')
edit("get('arc').onclick=async()=>{","""for(const k of ['kin','series','ds','extend156','target'])get(k).addEventListener('change',()=>{
   if(area.querySelector('#station158')){area.replaceChildren();get('feedback').textContent='Study settings changed. Trace equilibrium to update the results.'}
  });
  get('arc').onclick=async()=>{""")
p.write_text(s)
