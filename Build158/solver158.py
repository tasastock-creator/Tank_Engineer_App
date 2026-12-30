from pathlib import Path
p=Path('build158/Tank_Engineer_App/js/assembly114.js')
s=p.read_text()
def edit(a,b):
 global s
 assert a in s,a
 s=s.replace(a,b,1)
edit('function panel(face,nodes,t,E,nu,part,K,fixed,law=null){',Path('director158.js').read_text()+'\nfunction panel(face,nodes,t,E,nu,part,K,fixed,law=null,finite158=false){')
edit('  term(sr.map','  if(!finite158){\n  term(sr.map')
edit('  const sums=[];','  }\n  const sums=[];')
edit('   const weight=J*(k?t**3/12:t)','   const weight=J*(k?(finite158?0:t**3/12):t)')
edit('points.push({B,N,sums,W:J*t','points.push({geo158:{r,s,J,xr,xs,yr,ys},B,N,sums,W:J*t')
edit(' const f=zeros(24);',' const rotate158=finite158?directorPanel158(ex,ey,ez,ids,fixed,points,at,t,D,G,nu):null;\n const f=zeros(24);')
edit('correct(u,F,T){for(const q of points)membrane(q,u,F,T)}','correct(u,F,T){for(const q of points)membrane(q,u,F,T);if(rotate158)rotate158(u,F,T)}')
edit(' const law=plastic?',""" const finite158=!!(x.arc153&&x.director158);
 if(finite158)check(!x.frameType&&x.areaCol150==null&&x.inertiaCol150==null&&x.tempCol150==null&&x.kCol150==null&&!x.supportMode,'Finite rotation requires an unframed shell, no centre column and rigid floor.');
 const law=plastic?""")
edit('faces.push(panel(face,nodes,t,E,x.nu,part,K,fixed,law))','faces.push(panel(face,nodes,t,E,x.nu,part,K,fixed,law,finite158))')
edit('const plastic157=[];','const plastic157=[],angles158=[];')
edit("check(u.every((z,i)=>Number.isFinite(z)&&(i%6<3||Math.abs(z)<.15)),'Rotation limit');","""check(u.every(Number.isFinite),'Nonfinite station');
    const rot=rotation158(u,finite158);
    check(rot.angle<(finite158?Math.PI*.9:.15),finite158?'Director parametrisation boundary':'Rotation limit');
    angles158.push([rot.angle*180/Math.PI,rot.node+1,nodes[rot.node][2]]);""")
edit('return {rows:arc.rows,plastic157,reason','return {rows:arc.rows,plastic157,angles158,reason')
edit('root.Assembly114={','root.Assembly114={director158,rotation158,')
p.write_text(s)
