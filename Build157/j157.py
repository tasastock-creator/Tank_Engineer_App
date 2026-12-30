exec(open('guard157.py').read().split("edit('let events")[0])
edit("if(path152)check(green", "if(path152&&!x.arc153)check(green")
edit("green&&!contact&&!plastic&&!buckle&&p.roofType==='Cone roof'&&n<=36,'Use a rigid base and elastic Green cone panels for continuation.'","green&&!contact&&!buckle&&p.roofType==='Cone roof'&&n<=36,'Use a rigid base and Green cone panels for continuation.'")
edit('   function evaluate(u,l){','''   const plastic157=[];
   function evaluate(u,l){''')
edit('const next=increment(l+1,true),delta=zeros(nd);','''const h157=plastic?1e-6:1;
    const next=increment(l+h157,true),delta=zeros(nd);''')
edit('0:v-rhs[i]-delta[i]+forces[i]);','''0:(v-rhs[i]-delta[i]+forces[i])/h157);
    // Restore the unperturbed trial before committing a converged station.
    if(plastic){
     increment(l,true);const reset=zeros(nd);
     for(const face of faces)face.correct(u,reset)
    }''')
edit('const dz=roof.map(i=>1000*u[i]);return','''if(plastic){
     for(const face of faces)face.commit();
     plastic157.push(Math.max(...faces.map(face=>face.plastic())))
    }
    const dz=roof.map(i=>1000*u[i]);return''')
edit('return {rows:arc.rows,reason:arc.reason,sectors:n}', 'return {rows:arc.rows,plastic157,reason:arc.reason,sectors:n}')
edit("check(x.geom121==='green'&&!x.mat150&&!x.supportMode&&p.roofType==='Cone roof','Choose a cone roof, shell panels, nonlinear Green strain, elastic material and rigid floor.');","check(x.geom121==='green'&&!x.supportMode&&p.roofType==='Cone roof','Choose a cone roof, shell panels, nonlinear Green strain and rigid floor.');")
edit("const study=get('series').value;","""if(x.mat150==='j2')labels.push('Max equivalent plastic strain %');
    const study=get('series').value;""")
edit("batch.push(...rows.map(r=>[sectors,...r]));","batch.push(...rows.map((r,i)=>x.mat150==='j2'?[sectors,...r,100*data.plastic157[i]]:[sectors,...r]));")
edit("'<h4>Elastic continuation · first thermal increment</h4>'","'<h4>'+(x.mat150==='j2'?'J2 membrane continuation · experimental':'Elastic continuation')+' · first thermal increment</h4>'")
edit("excludes plasticity, contact and measured imperfections.","excludes contact and measured imperfections. Optional J2 updates membrane plastic strain at accepted stations only. No through-thickness plastic hinge or failure criterion. Check the CSV and refine increments before interpretation.")
