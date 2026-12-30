exec(open('path158.py').read().split("edit('check(max")[0])
edit("x.kCol150==null&&!x.supportMode,'Finite rotation requires an unframed shell, no centre column and rigid floor.'","x.kCol150==null&&(!x.supportMode||x.supportMode==='soil'),'Finite rotation requires an unframed shell without a centre column.'")
edit("check(green&&!contact&&!buckle&&p.roofType==='Cone roof'&&n<=36,'Use a rigid base and Green cone panels for continuation.');","check(green&&(!contact||finite158)&&!buckle&&p.roofType==='Cone roof'&&n<=36,'Use Green cone panels. Soil contact requires finite rotation.');")
edit("const plastic157=[],angles158=[];","const plastic157=[],angles158=[],soil158=[];")
edit("    const r=rhs.map((v,i)=>fixed.has(i)?0:v-ku[i]-forces[i]);","""    if(contact)for(const i of supports){
     const j=6*i+2,k=u[j]<=0?bed[i]:ties.has(i)?x.tieK*1e6:0;
     ku[j]+=k*u[j];m.add(j,j,k)
    }
    const r=rhs.map((v,i)=>fixed.has(i)?0:v-ku[i]-forces[i]);""")
edit('const obs=record(y);','const obs=record(y,a);')
edit('const arc=arc153(nd,evaluate,u=>{','const arc=arc153(nd,evaluate,(u,mult)=>{')
edit('    angles158.push([rot.angle*180/Math.PI,rot.node+1,nodes[rot.node][2]]);',"""    if(contact){
     let open=0,lift=0,soil=0,tie=0,peak=0;
     for(const i of supports){
      const z=u[6*i+2];if(z>1e-9)open++;
      lift=Math.max(lift,1000*z);soil+=Math.max(0,-bed[i]*z);
      if(ties.has(i)){const pull=Math.max(0,x.tieK*1e6*z);tie+=pull;peak=Math.max(peak,pull)}
     }
     const external=load.reduce((s,v,i)=>i%6===2?s+mult*v:s,0);
     const balance=Math.abs(soil-tie+external)/Math.max(1,soil,tie,Math.abs(external));
     check(balance<1e-5,'Foundation reaction imbalance');
     soil158.push([open,lift,soil/1000,tie/1000,peak/1000,balance])
    }
    angles158.push([rot.angle*180/Math.PI,rot.node+1,nodes[rot.node][2]]);""")
edit('angles158,target158,limit158','angles158,soil158,target158,limit158')
p.write_text(s)
