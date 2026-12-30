from pathlib import Path
p=Path('build160/Tank_Engineer_App/js/assembly114.js')
s=p.read_text()
def e(a,b):
 global s
 assert s.count(a)==1,a
 s=s.replace(a,b)
e('continueTangent=false,guard159=false){','continueTangent=false,guard159=false,sphere160=false){')
e('  while(ds>=step/128){','''  const minDs=step/(sphere160?4096:128);
  while(ds>=minDs){''')
e('const q=evalAt(y,a),gap=ds-dl*(a-l)-inner(v,y.map((z,i)=>z-u[i]));','''const q=evalAt(y,a),chord=y.map((z,i)=>(z-u[i])/ds),cl=(a-l)/ds;
     // Spherical constraint on load factor and RMS translations. Its
     // linearisation changes with each correction, including at a fold.
     const align=dl*cl+inner(v,chord);
     const gap=sphere160?.5*ds*(1-cl*cl-inner(chord,chord)):ds*(1-align);''')
e('const chord=y.map((z,i)=>(z-u[i])/ds),cl=(a-l)/ds;', 'if(sphere160)check(align>0,"Reversed corrector direction");')
e('bend=Math.max(0,inner(chord,chord)+cl*cl-1);','bend=Math.max(0,sphere160?1/(align*align)-1:inner(chord,chord)+cl*cl-1);')
e("check(bend<=.04,'Excessive path curvature');", """// Allow a yield corner only within a micrometre-equivalent
       // correction and require agreement with the old direction.
       const corner=sphere160&&continueTangent&&bend<=.25&&ds*Math.sqrt(bend)<=1e-4;
       check(bend<=.04||corner,'Excessive path curvature');""")
e('ds=Math.max(step/128,ds*.7);','ds=Math.max(minDs,ds*.7);')
e('const b=q.solve(q.r),c=q.solve(q.p),da=(gap-inner(v,b))/(dl+inner(v,c));','''const b=q.solve(q.r),c=q.solve(q.p),normal=sphere160?chord:v;
     const da=(gap-inner(normal,b))/((sphere160?cl:dl)+inner(normal,c));''')
e('plastic,finite158&&x.guard159!==false);','plastic,finite158&&x.guard159!==false,finite158&&x.sphere160!==false);')
p.write_text(s)
