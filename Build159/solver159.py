from pathlib import Path
p=Path('build159/Tank_Engineer_App/js/assembly114.js')
s=p.read_text()
def edit(a,b):
 global s
 assert a in s,a
 s=s.replace(a,b,1)
edit('continueTangent=false){','continueTangent=false,guard159=false){')
edit('const obs=record(y,a);','''// Reject a branch jump before updating plastic history or output.
      const chord=y.map((z,i)=>(z-u[i])/ds),cl=(a-l)/ds;
      let bend=0;
      if(guard159){
       bend=Math.max(0,inner(chord,chord)+cl*cl-1);
       check(bend<=.04,'Excessive path curvature');
       for(let j=3;j<n;j+=6)check(ds*Math.hypot(chord[j],chord[j+1],chord[j+2])<=.015,'Rotation increment too large');
      }
      const obs=record(y,a);''')
edit('states.push(y);old=v;ol=dl;u=y;l=a;accepted=true;', '''states.push(y);old=guard159?chord:v;ol=guard159?cl:dl;u=y;l=a;accepted=true;
      if(guard159&&bend>.01)ds=Math.max(step/128,ds*.7);
      else''')
edit('const roofRows=x.arc153&&x.radial153===9?9:dr;\n if(closed)for(let i=1;i<=roofRows;i++)ring(R*(.5+.5*Math.cos(Math.PI*i/roofRows)),H+rise*(.5-.5*Math.cos(Math.PI*i/roofRows)));\n const snow155=', '''const bias159=x.bias159??0;
 check(non(bias159)&&bias159<=5&&(!bias159||(x.arc153&&x.director158&&p.roofType==='Cone roof')),'Use 0–5% roof weight bias in finite cone continuation.');
 const roofRows=x.arc153&&[5,7,9,11].includes(x.radial153)?x.radial153:dr;
 if(closed)for(let i=1;i<=roofRows;i++)ring(R*(.5+.5*Math.cos(Math.PI*i/roofRows)),H+rise*(.5-.5*Math.cos(Math.PI*i/roofRows)));
 const snow155=''')
edit('load[id*6+2]-=w*(t*p.density*9.80665+(!floor&&!wall?', '''// Small, optional, proportional vertical trigger on the roof. Its
    // first harmonic over a complete ring has exactly zero resultant.
    const perturb159=!floor&&!wall?bias159*.01*(r/R)*Math.cos(th-az):0;
    load[id*6+2]-=w*(t*p.density*9.80665*(1+perturb159)+(!floor&&!wall?''')
edit('},limit158,ds158,target158,plastic);','},limit158,ds158,target158,plastic,finite158&&x.guard159!==false);')
edit('return {rows:arc.rows,plastic157','return {roofRows,bias159,rows:arc.rows,plastic157')
p.write_text(s)
