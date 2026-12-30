/* Independent, SI-unit geometry and screening functions. No code compliance determination. */
(function(root){
'use strict';
const numeric=v=>v!==null&&v!==undefined&&String(v).trim()!==''&&Number.isFinite(Number(v))?Number(v):null;
const positive=v=>numeric(v)>0?Number(v):null;
const area=d=>Math.PI*d*d/4;
function model(t,records=[],layout={}){
 const D=positive(t?.diameterM), H=positive(t?.shellHeightM);
 if(!D||!H||D>1000||H>1000)throw Error('Enter positive tank diameter and shell height (maximum 1,000 m).');
 let z=0, warnings=[], courses=[], valid=records.slice().sort((a,b)=>Number(a.course)-Number(b.course));
 if(valid.some((c,i)=>!positive(c.heightM)||Number(c.course)!==i+1))throw Error('Shell courses must be sequential from 1, with positive heights. Correct Tank Data.');
 if(valid.length>100)throw Error('Maximum 100 recorded shell courses.');
 const pc=Math.min(100,Math.max(1,Math.round(positive(layout.defaultPlateCount)||12)));
 valid.forEach(c=>{let h=Number(c.heightM);courses.push({...c,course:Number(c.course),z0:z,z1:z+h,plates:pc,assumed:false});z+=h});
 if(z>H+0.001)throw Error('Recorded course heights exceed stated shell height. Correct Tank Data.');
 while(H-z>0.00001){if(courses.length>=500)throw Error('Too many assumed courses.');let h=Math.min(2.4,H-z);courses.push({course:courses.length+1,z0:z,z1:z+h,heightM:h,plates:pc,assumed:true,nominalMm:null});z+=h}
 if(courses.some(c=>c.assumed))warnings.push('Unrecorded upper courses shown at up to 2.4 m; thickness and material are unknown.');
 let L=numeric(t.maxLiquidLevelM);if(L===null){warnings.push('Liquid level is not recorded; operating volume and liquid load are unavailable.');}
 else if(L<0||L>H)throw Error('Liquid level must be between 0 and shell height.');
 let rt=String(t.roofType||'').toLowerCase(), type=rt.includes('cone')?'cone':rt.includes('dome')?'dome':rt.includes('floating')?'floating':rt.includes('open')?'open':rt.includes('flat')?'flat':'unknown';
 let rise=numeric(t.roofRiseM);
 if(['cone','dome'].includes(type)&&!(rise>0)){warnings.push('Roof rise not recorded: roof silhouette only, rise estimated at 0.1 × diameter.');rise=D*.1;}
 if(rise>H*3)throw Error('Roof rise is outside visualization range.');
 if(type==='unknown')warnings.push('Unrecognized roof type; roof omitted.');
 if(type==='floating'&&L===null)warnings.push('Floating roof elevation unknown; omitted.');
 return {D,H,R:D/2,L,type,rise:['cone','dome'].includes(type)?rise:0,courses,pc,area:area(D),circ:Math.PI*D,warnings,t,layout};
}
function capacity(m,level){let l=numeric(level);if(l===null||l<0||l>m.H)throw Error('Level outside shell range.');return m.area*l;}
function dip(m,step){step=positive(step);if(!step||m.H/step>10000)throw Error('Enter a positive step producing no more than 10,000 intervals.');let rows=[];for(let i=0;i*step<m.H-1e-8;i++){const h=i*step;rows.push([h,capacity(m,h)])}rows.push([m.H,capacity(m,m.H)]);return rows;}
function screen(m,sg,stress,eff,ca,level){sg=positive(sg);stress=positive(stress);eff=positive(eff);ca=numeric(ca);level=numeric(level);if(!sg||!stress||!eff||eff>1||ca===null||ca<0||level===null||level<0||level>m.H)throw Error('Enter a positive SG, allowable membrane stress, joint factor (0–1], nonnegative allowance and valid liquid level.');return m.courses.map(c=>{let head=Math.max(0,level-c.z0),p=9.80665*sg*head;return {course:c.course,assumed:c.assumed,head,p,estimate:p*m.D/(2*stress*eff)+ca,nominal:positive(c.nominalMm)}});}
function materials(m,roofMm,bottomMm,density=7850){density=positive(density);if(!density)throw Error('Enter positive material density.');const rows=m.courses.map(c=>{let surface=m.circ*(c.z1-c.z0),thick=positive(c.nominalMm);return {part:'Shell C'+c.course+(c.assumed?' (assumed)':''),surface,thick,mass:thick?surface*thick/1000*density:null,qty:c.plates}});
 const roofArea=m.type==='cone'?Math.PI*m.R*Math.hypot(m.R,m.rise):m.type==='flat'||m.type==='floating'?m.area:null;
 if(roofArea!==null)rows.push({part:'Roof envelope',surface:roofArea,thick:positive(roofMm),mass:positive(roofMm)?roofArea*roofMm/1000*density:null,qty:null});
 rows.push({part:'Bottom envelope',surface:m.area,thick:positive(bottomMm),mass:positive(bottomMm)?m.area*bottomMm/1000*density:null,qty:null});return rows;
}
function settlement(points){let p=points.map(numeric);if(p.length<3||p.some(v=>v===null))throw Error('At least three numeric readings required.');let avg=p.reduce((a,b)=>a+b,0)/p.length;return {min:Math.min(...p),max:Math.max(...p),range:Math.max(...p)-Math.min(...p),mean:avg,residual:p.map(v=>v-avg),adjacent:p.map((v,i)=>p[(i+1)%p.length]-v)};}
const radial=(r,a,z)=>[r*Math.sin(a),r*Math.cos(a),z];
function faces(m,options={}){let f=[],N=72;const ring=(r,z)=>Array.from({length:N},(_,i)=>radial(r,i*2*Math.PI/N,z));
 function band(a,b,part,color){for(let i=0;i<N;i++)f.push({v:[a[i],a[(i+1)%N],b[(i+1)%N],b[i]],part,color});}
 function disk(r,z,part,color){let a=ring(r,z);for(let i=0;i<N;i++)f.push({v:[[0,0,z],a[(i+1)%N],a[i]],part,color});}
 disk(m.R,0,'Bottom','#79949b');
 if(options.shell!==false)m.courses.forEach((c,i)=>band(ring(m.R,c.z0),ring(m.R,c.z1),'Course '+c.course+(c.assumed?' (assumed)':''),c.assumed?'#a8b4b9':i%2?'#4c8e9b':'#6ba9ad'));
 if(options.roof!==false){if(m.type==='cone'){let a=ring(m.R,m.H);for(let i=0;i<N;i++)f.push({v:[a[i],a[(i+1)%N],[0,0,m.H+m.rise]],part:'Cone roof',color:'#a0b8bf'});}
 if(m.type==='dome'){let prev=ring(m.R,m.H);for(let k=1;k<=12;k++){let a=k*Math.PI/24, next=ring(m.R*Math.cos(a),m.H+m.rise*Math.sin(a));band(prev,next,'Dome roof','#a0b8bf');prev=next;}}
 if(m.type==='flat')disk(m.R,m.H,'Flat roof','#a0b8bf');if(m.type==='floating'&&m.L!==null)disk(m.R,m.L,'Floating roof','#a0b8bf');}
 if(options.liquid&&m.L!==null)disk(m.R*.995,m.L,'Liquid level','#34a5dd');
 return f;}
function obj(m){let s='# Tank envelope only; metres; no structural details\n',n=1;for(const f of faces(m)){s+='g '+f.part.replace(/\W+/g,'_')+'\n';f.v.forEach(v=>s+='v '+v.join(' ')+'\n');s+='f '+f.v.map((_,i)=>n+i).join(' ')+'\n';n+=f.v.length;}return s;}
function drawing(m,kind,nozzles=[],floor={}){
 let e=[],line=(x1,y1,x2,y2,layer='OUTLINE')=>e.push({type:'line',x1,y1,x2,y2,layer}),circle=(x,y,r,layer='OUTLINE')=>e.push({type:'circle',x,y,r,layer}),txt=(x,y,text,h=m.D/55,layer='TEXT')=>e.push({type:'text',x,y,text:String(text),h,layer});
 const R=m.R,D=m.D,H=m.H,C=m.circ;
 const rect=(x,y,w,h,layer='OUTLINE')=>{line(x,y,x+w,y,layer);line(x+w,y,x+w,y+h,layer);line(x+w,y+h,x,y+h,layer);line(x,y+h,x,y,layer)};
 const dimension=(x1,y1,x2,y2,label)=>{line(x1,y1,x2,y2,'DIM');let d=D/100;line(x1-d,y1-d,x1+d,y1+d,'DIM');line(x2-d,y2-d,x2+d,y2+d,'DIM');txt((x1+x2)/2,(y1+y2)/2+d,label,D/65,'DIM')};
 if(kind==='ga'){rect(-R,0,D,H);m.courses.slice(0,-1).forEach(c=>line(-R,c.z1,R,c.z1,'SEAMS'));if(m.type==='cone'){line(-R,H,0,H+m.rise);line(0,H+m.rise,R,H)}if(m.type==='dome'){for(let i=0;i<40;i++){let a=Math.PI*i/40,b=Math.PI*(i+1)/40;line(R*Math.cos(a),H+m.rise*Math.sin(a),R*Math.cos(b),H+m.rise*Math.sin(b))}}
 if(m.L!==null)line(-R,m.L,R,m.L,'LIQUID');dimension(-R,-D*.08,R,-D*.08,'D '+D+' m');dimension(R+D*.06,0,R+D*.06,H,'H '+H+' m');
 let py=-R-D*.28;circle(0,py,R);txt(-R,py-R-D*.035,'PLAN · 0° north');line(0,py,0,py+R,'DIM');
 for(const n of nozzles){let a=numeric(n.angleDeg),z=numeric(n.elevationM);if(a===null||z===null||z<0||z>H||n.type==='Roof nozzle')continue;let p=a*Math.PI/180;circle(R*Math.sin(p),py+R*Math.cos(p),D/95,'NOZZLE');txt(R*Math.sin(p),py+R*Math.cos(p)+D/50,n.tag,D/85,'NOZZLE');}
 }else if(kind==='shell'){rect(0,0,C,H);m.courses.forEach(c=>{line(0,c.z1,C,c.z1,'SEAMS');let w=C/c.plates;for(let i=1;i<c.plates;i++)line(i*w,c.z0,i*w,c.z1,'SEAMS');txt(w*.05,c.z0+(c.z1-c.z0)*.45,'C'+c.course+(c.assumed?' ?':'')+' · '+(positive(c.nominalMm)||'?')+' mm',Math.min(D/60,(c.z1-c.z0)/3));});
 for(const n of nozzles){let a=numeric(n.angleDeg),z=numeric(n.elevationM);if(a===null||z===null||z<0||z>H||n.type==='Roof nozzle')continue;let x=((a%360+360)%360)/360*C;circle(x,z,D/95,'NOZZLE');txt(x,z+D/55,n.tag,D/85,'NOZZLE');}dimension(0,-D*.06,C,-D*.06,'Circumference '+C.toFixed(3)+' m');
 }else{circle(0,0,R);if(kind==='bottom'){let w=positive(floor.plateWidthM)||2,l=positive(floor.plateLengthM)||6,ann=positive(floor.annularWidthM);if(floor.annular==='Yes'&&ann&&ann<R)circle(0,0,R-ann,'SEAMS');for(let x=-R+w;x<R&&R/w<250;x+=w){let y=Math.sqrt(Math.max(0,R*R-x*x));line(x,-y,x,y,'SEAMS')}for(let y=-R+l;y<R&&R/l<250;y+=l){let x=Math.sqrt(Math.max(0,R*R-y*y));line(-x,y,x,y,'SEAMS')}}else if(m.type!=='open'&&m.type!=='unknown'){for(let i=0;i<Math.min(m.pc,48);i++){let a=i*2*Math.PI/Math.min(m.pc,48);line(0,0,R*Math.sin(a),R*Math.cos(a),'SEAMS')}}if(kind==='roof'&&['open','unknown'].includes(m.type))txt(-R*.55,0,'NO KNOWN ROOF GEOMETRY',D/45);dimension(-R,-R-D*.08,R,-R-D*.08,'D '+D+' m');}
 const tx=kind==='shell'?0:-R,ty=kind==='ga'?H+m.rise+D*.065:kind==='shell'?H+D*.065:R+D*.065;txt(tx,ty,'PRELIMINARY - NOT FOR CONSTRUCTION',D/45);txt(tx,ty+D*.04,String(m.t.tankNumber||'Tank')+' - '+kind.toUpperCase()+' - DXF mm',D/55);return e;
}
function dxf(entities){let s='0\nSECTION\n2\nHEADER\n9\n$ACADVER\n1\nAC1015\n9\n$INSUNITS\n70\n4\n0\nENDSEC\n0\nSECTION\n2\nENTITIES\n';const v=n=>{if(!Number.isFinite(n))throw Error('Drawing contains non-finite coordinates');return (n*1000).toFixed(4)},clean=s=>String(s).replace(/[\r\n]/g,' ').replace(/[^\x20-\x7e]/g,'?');for(const e of entities){s+='0\n'+e.type.toUpperCase()+'\n8\n'+e.layer+'\n';if(e.type==='line')s+='10\n'+v(e.x1)+'\n20\n'+v(e.y1)+'\n30\n0\n11\n'+v(e.x2)+'\n21\n'+v(e.y2)+'\n31\n0\n';else{s+='10\n'+v(e.x)+'\n20\n'+v(e.y)+'\n30\n0\n40\n'+v(e.type==='circle'?e.r:e.h)+'\n';if(e.type==='text')s+='1\n'+clean(e.text)+'\n';}}return s+'0\nENDSEC\n0\nEOF\n';}
const api={numeric,positive,model,capacity,dip,screen,materials,settlement,faces,obj,drawing,dxf};if(typeof module!=='undefined')module.exports=api;else root.TankMath=api;
})(globalThis);
