/*
 * Tank Engineer • R051 drawing generator. No external libraries.
 * SVG is an A3 paper view (4 units/mm). DXF is a drawing in model space,
 * including annotations, with the main projection in millimetres at 1:1.
 * Typical sections have no design scale and are for discussion only.
 */
(function (host) {
  'use strict';
  const TAU = Math.PI * 2;
  const xml = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&apos;'}[c])).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'');
  const clean = (s,n=36) => String(s ?? '').trim().replace(/\s+/g,' ').slice(0,n);
  const ascii = s => String(s).replace(/[\r\n]+/g,' ').replace(/[Ø⌀]/g,'D').replace(/°/g,' deg').replace(/²/g,'^2').replace(/[–—−]/g,'-').replace(/[×·]/g,'x').replace(/[^ -~]/g,'?');
  const num = (v,alt=0) => Number.isFinite(+v) ? +v : alt;
  const fmt = (v,p=1) => String(+v.toFixed(p));
  const pad = n=>String(n).padStart(2,'0');
  const fit = (s,n) => String(s).length>n ? String(s).slice(0,n-2)+'..' : String(s);
  const mid = (x,y,r,a) => [x+r*Math.sin(a), y-r*Math.cos(a)];
  const layers = {
    OUTLINE:['#172937',2.1,7], PART:['#263946',1.4,7], FINE:['#334958',.94,7],
    AXIS:['#548298',1,4,'18 4 3 4'], HIDDEN:['#607787',1.1,8,'6 4'],
    DIM:['#145d82',1.12,5], GUIDE:['#58849b',.8,4], TEXT:['#142f41',1,7],
    WELD:['#a94c20',1.65,1], LIC:['#86441d',1,1], SHADE:['#738b9a',.74,8],
    BORDER:['#1b3548',1.4,7], SEAM:['#116059',1.2,3], LIQUID:['#087197',1.6,5,'12 5'],
    SITE:['#41734f',1.1,3], PAVING:['#7e9097',.75,8], RAIL:['#976010',1.3,2],
    ACCESS:['#0f6255',1.6,3], PIPE:['#126093',1.6,5], RING:['#c24538',1.35,1]
  };
  function page(spec,id,title,scale,ox,oy,main) {
    let svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1680 1188" width="1680" height="1188" role="img" aria-label="'+xml(title)+'"><rect width="1680" height="1188" fill="#fff"/><g font-family="Arial,Helvetica,sans-serif" stroke-linejoin="round" stroke-linecap="round">';
    const dx = [], code = (...pairs)=>dx.push(...pairs);
    const x = i=>fmt((i-ox)/scale,5), y = i=>fmt((oy-i)/scale,5);
    const layersDXF = ['0', ...Object.keys(layers)];
    code(0,'SECTION',2,'HEADER',9,'$ACADVER',1,'AC1009',9,'$INSUNITS',70,4,9,'$MEASUREMENT',70,1,9,'$EXTMIN',10,x(0),20,y(1188),30,0,9,'$EXTMAX',10,x(1680),20,y(0),30,0,0,'ENDSEC',0,'SECTION',2,'TABLES',0,'TABLE',2,'LTYPE',70,3);
    for (const [name,pattern] of [['CONTINUOUS',[]],['DASHED',[6,-4]],['CENTER',[18,-4,3,-4]]]) {
      code(0,'LTYPE',2,name,70,0,3,name,72,65,73,pattern.length,40,fmt(pattern.reduce((a,b)=>a+Math.abs(b),0)/scale,5));
      for (const p of pattern) code(49,fmt(p/scale,5));
    }
    code(0,'ENDTAB',0,'TABLE',2,'LAYER',70,layersDXF.length);
    for (const [i,l] of layersDXF.entries()) code(0,'LAYER',2,l,70,0,62,i?layers[l][2]:7,6,l==='AXIS'?'CENTER':i&&layers[l][3]?'DASHED':'CONTINUOUS');
    code(0,'ENDTAB',0,'ENDSEC',0,'SECTION',2,'ENTITIES');
    function attr(layer) {
      const [c,w,,dash] = layers[layer];
      return ' stroke="'+c+'" stroke-width="'+w+'"'+(dash?' stroke-dasharray="'+dash+'"':'');
    }
    function line(a,b,c,d,l='PART') {
      if(Math.hypot(a-c,b-d)<.00001) return;
      svg+='<line x1="'+a+'" y1="'+b+'" x2="'+c+'" y2="'+d+'"'+attr(l)+'/>';
      code(0,'LINE',8,l,10,x(a),20,y(b),30,0,11,x(c),21,y(d),31,0);
    }
    function poly(pts,l='PART',closed=false,fill='none') {
      if(fill!=='none') svg+='<polygon points="'+pts.map(p=>p.join(',')).join(' ')+'" fill="'+fill+'"/>';
      if(l) for(let i=1;i<pts.length+(closed?1:0);i++) line(...pts[i-1],...pts[i%pts.length],l);
    }
    function rect(a,b,w,h,l='PART',fill='none') {
      poly([[a,b],[a+w,b],[a+w,b+h],[a,b+h]],l,true,fill);
    }
    function circle(a,b,r,l='PART',fill='none') {
      if(r<=0) return;
      svg+='<circle cx="'+a+'" cy="'+b+'" r="'+r+'" fill="'+fill+'"'+(l?attr(l):'')+'/>';
      if(l) code(0,'CIRCLE',8,l,10,x(a),20,y(b),30,0,40,fmt(r/scale,5));
    }
    function text(a,b,s,size=14,align='start',l='TEXT',weight=400,angle=0) {
      if(!String(s).trim()) return;
      svg+='<text x="'+a+'" y="'+b+'" font-size="'+size+'" text-anchor="'+align+'" fill="'+layers[l][0]+'" font-weight="'+weight+'"'+(angle?' transform="rotate('+angle+' '+a+' '+b+')"':'')+'>'+xml(s)+'</text>';
      code(0,'TEXT',8,l,10,x(a),20,y(b),30,0,40,fmt(size*.716/scale,5),1,ascii(s),50,-angle,41,.86);
      if(align!=='start') code(72,align==='middle'?1:2,11,x(a),21,y(b),31,0);
    }
    const center=(a,b,s,z=14,l='TEXT',w=400)=>text(a,b,s,z,'middle',l,w);
    const right=(a,b,s,z=14,l='TEXT',w=400)=>text(a,b,s,z,'end',l,w);
    function cross(a,b,r) {line(a-r,b,a+r,b,'AXIS');line(a,b-r,a,b+r,'AXIS');}
    function arrow(a,b,ang,len=9,l='DIM') {
      const u=Math.cos(ang),v=Math.sin(ang);
      poly([[a,b],[a+len*(u-.16*v),b+len*(v+.16*u)],[a+len*(u+.16*v),b+len*(v-.16*u)]],l,true,layers[l][0]);
    }
    function dim(a,b,c,d,s,vertical=false) {
      // Coordinates along measurement axis, object ordinate, dimension ordinate.
      const side=Math.sign(d-c)||1;
      const run=(u,v,m,n,l)=>vertical?line(v,u,n,m,l):line(u,v,m,n,l);
      run(a,c+2*side,a,d+6*side,'GUIDE');run(b,c+2*side,b,d+6*side,'GUIDE');
      run(a,d,b,d,'DIM');
      if(b-a>18){
        arrow(vertical?d:a,vertical?a:d,vertical?Math.PI/2:0);
        arrow(vertical?d:b,vertical?b:d,vertical?-Math.PI/2:Math.PI);
      }
      if(vertical)text(d-5,(a+b)/2,s,13,'middle','DIM',600,-90);
      else center((a+b)/2,d-5,s,13,'DIM',600);
    }
    function call(a,b,u,v,w,s,l='DIM') {
      line(a,b,u,v,l);line(u,v,w,v,l);arrow(a,b,Math.atan2(v-b,u-a),7,l);
      text(w,v-5,s,13,w>u?'end':'start',l,600);
    }
    function header(a,b,w,label) {
      rect(a,b,w,29,'BORDER','#e8eff3');text(a+10,b+20,label,14,'start','TEXT',700);
    }
    function table(a,b,widths,rows,h=25,sz=13) {
      const w=widths.reduce((p,q)=>p+q,0);
      rows.forEach((vals,i)=>{
        if(i%2===0) rect(a,b+i*h,w,h,null,i?'#f4f7f8':'#edf2f5');
        let X=a;
        vals.forEach((v,j)=>{text(X+7,b+(i+.5)*h+sz*.34,v,sz,'start',i?'TEXT':'DIM',i?400:700);X+=widths[j];});
        line(a,b+i*h,a+w,b+i*h,'SHADE');
      });
      for(let X=a,i=0;i<widths.length;i++){line(X,b,X,b+h*rows.length,'SHADE');X+=widths[i];}
      rect(a,b,w,h*rows.length,'FINE');
      return b+h*rows.length;
    }
    function notes(a,b,lines,sz=14,h=21) {
      for(const s of lines){text(a,b,s,sz);b+=h;}
    }
    function side(b,label){header(1260,b,365,label);}
    const sideTable=(b,widths,rows,h,z)=>table(1260,b,widths,rows,h,z);
    function caption(a,b,s,sub) {
      text(a,b,s,16,'start','TEXT',700);
      if(sub)text(a,b+20,sub,13,'start','DIM');
    }
    function north(a,b){
      line(a,b,a,b-42,'DIM');arrow(a,b-42,-Math.PI*1.5,19);center(a,b-50,'N',17,'DIM',700);
    }
    // Full paper frame with zone grid and revision title block.
    rect(32,28,1616,1132,'OUTLINE');rect(24,20,1632,1148,'FINE');
    for(let i=0;i<8;i++){
      const u=32+202*i;
      for(const v of [28,1160]){if(i)line(u,v,u,v===28?20:1168,'FINE');center(u+101,v===28?16:1182,i+1,12,'DIM',600);}
    }
    for(let i=0;i<6;i++){
      const v=28+1132*i/6;
      for(const u of [32,1648]){if(i)line(u,v,u===32?24:1656,v,'FINE');center(u===32?14:1666,v+99,'ABCDEF'[i],12,'DIM',600);}
    }
    rect(32,28,1616,62,'BORDER','#f2f6f8');
    text(54,67,id,24,'start','DIM',700);line(174,41,174,77,'GUIDE');
    text(195,67,title.toUpperCase(),23,'start','TEXT',700);
    right(1625,55,'CONCEPT ONLY   /   NOT FOR CONSTRUCTION',17,'LIC',700);
    right(1625,76,spec.illustrative?'Illustrative inputs   •   No design approval':'Unverified project inputs   •   No design approval',13,'LIC');
    line(1238,90,1238,1032,'BORDER');line(32,1032,1648,1032,'OUTLINE');
    for(const u of [453,1000,1300,1514])line(u,1032,u,1160,'BORDER');
    for(const v of [1096])line(453,v,1514,v,'BORDER');
    text(55,1076,'TANK ENGINEER',28,'start','TEXT',700);
    text(295,1076,'PRO',28,'start','DIM',700);
    text(55,1106,'MECHANICAL   /   STORAGE TANKS',15,'start','DIM',700);
    text(55,1139,'Engineering review required before use',15,'start','LIC');
    const field=(a,b,label,v,sz=17)=>{text(a+14,b+20,label,12,'start','DIM',700);text(a+14,b+45,v,sz,'start','TEXT',600);};
    field(453,1032,'EQUIPMENT  /  NOMINAL ENVELOPE',fit(spec.tag||'Concept tank',22)+'   •   Ø '+fmt(spec.D)+' × '+fmt(spec.H)+' mm');
    field(453,1096,'SHEET TITLE',title);
    field(1000,1032,'DRAWING NO.',id);field(1000,1096,'UNITS  /  A3 PRIMARY VIEW',main?'mm   •   1 : '+fmt(4/scale,2):'mm   •   SCHEMATIC / NTS',15);
    field(1300,1032,'CHECKED BY','Pending');field(1300,1096,'ISSUE','For review');
    center(1581,1064,'APP REVISION',13,'DIM',700);center(1581,1116,'051',35,'TEXT',700);
    const finish=()=>{
      code(0,'ENDSEC',0,'EOF');
      return {id,title,svg:svg+'</g></svg>',dxf:dx.join('\r\n')+'\r\n'};
    };
    return {line,poly,rect,circle,text,center,right,cross,arrow,dim,call,header,table,notes,side,sideTable,caption,north,finish};
  }
  const factor=(w,h,D,H)=>{
    const min=4*Math.max(D/w,H/h);
    const ratio=[1,1.5,2,2.5,3,4,5,10,15,20,25,30,40,50,60,75,80,100,120,125,150,175,200,225,250,300,350,400,450,500,600,750,800,900,1000,1250,1500,1750,2000,2500,3000].find(v=>v>=min);
    return 4/(ratio||Math.ceil(min/100)*100);
  };
  function arrangement(t) {
    const {D,H,Z,n,p,items,closed}=t;
    // Large nozzle symbols must also fit inside the paper view.
    const reserve=Math.max(0,...items.map(item=>item.od-D*.07));
    // Allow for the outboard stair in plan, including the outer posts.
    const reach=(D/2+1000*t.g.towerOffset)*Math.cos(rad(t.g.A))+1370*t.g.k;
    const s=Math.min(factor(450,262,D+2*reserve,H+Z),
      t.stair==='tower'?factor(224,224,reach,reach):Infinity);
    const x=340, y=t.stair==='tower'?747:721, r=s*D/2,h=s*H,rise=s*Z, B=438, Y=B-h;
    // Access, vent and projecting connection symbols are diagrammatic.
    // Keep nominal offsets on large shells and bound them on small envelopes.
    const projection=Math.min(450*s,r*.08,16), accessWidth=Math.min(1000*s,r*.14,25);
    const a=page(t,'GA-101','General arrangement and section',s,x,y,true);
    const {line,poly,circle,rect,center,text,right,dim,call,cross,caption,north,table,side,sideTable,notes}=a;
    // Elevation and section at the same scale as the horizontal plan.
    caption(58,124,'01   SOUTH ELEVATION','Looking north   /   vertical seams shown on near side');
    caption(667,124,'02   SECTION  A–A','Centre plane   /   openings omitted from cut');
    for(const [cx,section] of [[x,false],[930,true]]){
      const L=cx-r,R=cx+r,K=Y-rise;
      if(section&&t.level!=null&&t.level>=0){
        const V=t.level*1000*s;
        rect(L,B-V,2*r,V,null,'#f0f8fa');line(L,B-V,R,B-V,'LIQUID');
        if(V>20&&r>60)center(cx,B-V+15,'LEVEL  '+fmt(V/s),12,'DIM',700);
      }
      if(section){
        if(closed&&t.illustrative&&r>40){
          for(const v of [-1,1]){line(cx,K+7,cx+v*r,Y+7,'FINE');line(cx+v*r*.7,K+rise*.7+7,cx+v*r,Y+Math.min(35,h/4),'FINE');}
        }
        line(L+3,Y,L+3,B,'FINE');line(R-3,Y,R-3,B,'FINE');line(L,B-3,R,B-3,'FINE');
        for(let i=1;i<n;i++){const yy=B-i*h/n;for(const xx of [L,R])line(xx-4,yy,xx+4,yy,'WELD');}
        if(h>125&&r>115){call(L+2,Y+h*.33,L+45,Y+h*.20,L+110,'SHELL');call(cx+18,B-2,cx+45,B-36,cx+110,'FLOOR');}
      }else{
        for(let i=0;i<n;i++){
          const b=B-i*h/n;
          if(i)line(L,b,R,b,'SEAM');
          for(let j=0;j<p;j++){
            const phi=(j+.5*(i%2))*TAU/p;
            if(Math.cos(phi)<0){
              const u=cx+r*Math.sin(phi);
              line(u,b,u,b-h/n,'FINE');
            }
          }
          if(t.div&&h/n>=16) text(L-36,b-.5*h/n+4,'C'+pad(i+1),12,'start','DIM',600);
        }
        for(const item of items){
          if(Math.cos(item.rad)>0) continue;
          const u=cx+Math.sin(item.rad)*(r+projection),v=B-item.z*1000*s,q=item.od*s/2;
          if(t.illustrative){circle(u,v,q+Math.min(160*s,5),'FINE','#fff');circle(u,v,q+Math.min(100*s,3),'PART');}circle(u,v,q,'FINE','#fff');cross(u,v,q+8);
        }
      }
      line(L,Y,L,B,'OUTLINE');line(R,Y,R,B,'OUTLINE');line(L-6,B,R+6,B,'OUTLINE');line(L,Y,R,Y,'PART');
      if(closed){
        if(Z>0)poly([[L,Y],[cx,K],[R,Y]],'OUTLINE');
        if(t.illustrative&&r>35){
          if(!section&&r>44) for(let j=5;j<=11;j++)line(cx,K,cx+r*Math.sin(j*TAU/16),Y,'FINE');
          const vent=Math.min(s*325,r*.09);
          rect(cx-vent,K-7,vent*2,7,'PART','#fff');line(cx-vent*1.4,K-7,cx+vent*1.4,K-7,'PART');
        }
      }
      line(cx,K-15,cx,B+15,'AXIS');
      if(!section&&h>=34)dim(Y,B,L-36,L-53,fmt(H),true);
      else{
        if(r>36)dim(L,R,B,B+32,'Ø '+fmt(D));
        if(rise>25)dim(K,Y,R,R+28,fmt(Z),true);
        if(t.div&&h/n>29)dim(B-h/n,B,L,L-25,fmt(H/n),true);
      }
      if(!section&&t.access&&t.illustrative&&r>40){
        const rail=Math.min(h*.18,20);
        if(closed){
          for(let j=0;j<=14;j++)line(L+j*r/7,Y,L+j*r/7,Y-rail,'FINE');
          line(L,Y-rail,R,Y-rail,'FINE');line(L,Y-rail/2,R,Y-rail/2,'FINE');
        }
        if(t.stair==='tower'&&closed){
          const X=x+(D/2+t.g.towerOffset*1000)*Math.sin(t.g.A*TAU/360)*s,W=t.g.outerR*1000*s;
          // The tower is behind the shell in this projection.
          if(X+W>=R){
            const left=Math.max(R,X-W),right=X+W;
            line(left,B,left,Y,'ACCESS');line(right,B,right,Y,'ACCESS');
            for(let k=0;k<t.g.F;k++)line(left,B-h*k/t.g.F,right,B-h*(k+1)/t.g.F,'RAIL');
          }
          line(X-W,Y-rail,X+W,Y-rail,'ACCESS');
        }else if(t.stair==='wrap')for(let j=0;j<=20;j++){
          const theta=(130-100*j/20)*Math.PI/180;
          const u=cx+r*Math.sin(theta),v=B-h*j/20;
          if(Math.cos(theta)>0&&u+accessWidth<R) continue;
          const at=Math.max(u,Math.cos(theta)>0?R:u),edge=u+accessWidth*Math.sin(theta);
          line(at,v,edge,v,'PART');
          if(j>0)line(edge,v,cx+(r+accessWidth)*Math.sin(theta+Math.PI/36),v+h/20,'PART');
          if(j%2===0) line(edge,v,edge,v-15,'FINE');
          if(j>0)line(edge,v-15,cx+(r+accessWidth)*Math.sin(theta+Math.PI/36),v+h/20-15,'FINE');
        }
      }
    }
    line(50,480,1215,480,'GUIDE');line(633,105,633,1015,'GUIDE');
    caption(58,507,'03   ORIENTATION PLAN');north(563,592);
    circle(x,y,r,'OUTLINE');
    if(t.annular>0)circle(x,y,r-t.annular*1000*s,'HIDDEN');
    if(closed&&t.illustrative){
      for(let j=0;j<16;j++)line(x,y,...mid(x,y,r,j*TAU/16),'FINE');
      circle(x,y,Math.min(325*s,r*.09),'PART','#fff');circle(x,y,r-4,'FINE');
    }
    if(t.stair==='tower'){
      const [u,v]=at(x,y,r+1000*s*t.g.towerOffset,t.g.A);
      const q=1000*s*t.g.outerR;
      radialBox(a,x,y,t.g.A,r,r+t.g.bridgeRun*1000*s,t.g.bridgeWidth*1000*s,'ACCESS','#f5f8ef');
      towerPlan(a,t,u,v,s*1000);
      cross(u,v,q+3);
    }else if(t.stair==='wrap'){
      const edge=r+accessWidth;
      for(let j=0;j<=22;j++){
        const theta=(20+j*5)*Math.PI/180;
        line(...mid(x,y,r,theta),...mid(x,y,edge,theta),'FINE');
        if(j)line(...mid(x,y,edge,theta),...mid(x,y,edge,theta-TAU/72),'PART');
      }
    }
    cross(x,y,r+31);
    for(let j=0;j<4;j++){
      let [u,v]=mid(x,y,r+17,j*TAU/4);
      if(items.some(v=>Math.cos(v.rad-j*TAU/4)>.99))continue;
      if(j%2===0)u+=j===2?-30:22;else v-=12;
      center(u,v+4,(j*90)+'°',12,'DIM');
    }
    for(const sign of [-1,1]){const u=x+sign*(r+44);circle(u,y,12,'DIM','#fff');center(u,y+4,'A',13,'DIM',700);}
    const placed=[];
    for(const item of items){
      const P=mid(x,y,r,item.rad),Q=mid(x,y,r+projection,item.rad);
      line(...P,...Q,'OUTLINE');circle(...Q,Math.max(2.2,item.od*s/2),'PART','#fff');
      let [U,V]=mid(x,y,r+36,item.rad);
      if(Math.abs(y-V)<21)V+=28;
      if(V<522)V=Math.max(V,523);
      if(placed.some(([i,j])=>Math.abs(i-U)<38&&Math.abs(j-V)<21))continue;
      if(U<95||U>590||V<522||V>963||(V<538&&U<287))continue;
      line(...Q,U,V,'DIM');rect(U-21,V-9,42,18,'DIM','#fff');center(U,V+4,fit(item.tag,5),12,'DIM',700);placed.push([U,V]);
    }
    dim(x-r,x+r,y,990,'Ø '+fmt(D));center(x,1014,'Azimuth measured clockwise from project north',13,'DIM');
    caption(662,517,'04   SHELL OPENINGS  /  SETTING OUT','Centre elevations from tank bottom   •   positions shown in plan');
    const rows=items.slice(0,10).map(m=>[fit(m.tag,11),fmt(m.angle,2)+'°',fmt(m.z*1000),fmt(m.od),fmt(Math.PI*D*m.angle/360)]);
    const b=table(662,557,[97,91,100,90,166],[['Tag','Azimuth','CL elev.','OD','Arc from north'],...rows],25);
    if(!items.length)text(662,b+30,'No connection data supplied. Openings withheld.',14,'start','LIC',600);
    else if(items.length>10)text(662,b+20,'First 10 shown. Refer to full nozzle register.',13,'start','LIC');
    const cc=Math.max(775,b+53);
    caption(662,cc,'05   VIEW CONVENTIONS');
    for(const [i,l,s1] of [[0,'OUTLINE','Visible edge'],[1,'AXIS','Centre / axis'],[2,'HIDDEN','Hidden extent'],[3,'SEAM','Course seam']]){
      const v=cc+25+Math.floor(i/2)*27,u=665+265*(i%2);line(u,v,u+57,v,l);text(u+70,v+5,s1);
    }
    notes(663,cc+88,['Neck symbols in elevation are diagrammatic.','Nozzle clash, support and reinforcement checks are pending.'],13,19);
    side(108,'01   DESIGN INPUTS');
    sideTable(137,[188,177],[['Parameter','Nominal value'],['Shell diameter',fmt(D)],['Shell height',fmt(H)],['Roof type',t.roof==='unknown'?'Unconfirmed':t.roof],['Rise',closed?fmt(Z):'—'],['Courses',t.div?n+' × '+fmt(H/n):'Pending'],['Plates / course',t.div?p:'Pending'],['Liquid level',t.level==null?'Not supplied':fmt(t.level*1000)],['Material',fit(t.material||'Not supplied',21)]],27);
    side(408,'02   DRAWING INDEX');
    sideTable(437,[100,265],[['Sheet','Content'],['GA-101','Arrangement and section'],['SH-201','Shell development'],['BT-301','Bottom and annulus'],['RF-401','Roof and framing study'],['NZ-501','Nozzle and pipe neck'],['WD-601','Weld map and joint sections'],['SP-701','Site and external works'],['SC-801','Section and interfaces'],['AC-901','Stair access and landings']],24);
    side(699,'03   BASIS AND LIMITATIONS');
    notes(1270,755,['01   Use written dimensions in mm.','       Forming and weld allowances excluded.','','02   Equal course heights are a layout','       assumption. Confirm each course.','','03   Check loads, vents, materials, welds,','       foundation and all appurtenances.','','04   Confirm governing edition and site','       requirements before design review.','','05   '+(t.illustrative?'Reference details are illustrative.':'Only supplied features are shown.'),'       '+(t.stair==='tower'?'Tower and bridge on AC-901.':t.stair==='wrap'?'Wrap stair on AC-901.':'Verify access separately.')],14,19);
    return a.finish();
  }
  function shell(t) {
    const {n,p,D,H,C,items,div}=t;
    const s=factor(1020,365,C,H), W=s*C,h=s*H, B=Math.min(615,460+h*.45), T=B-h, X=636-W/2, w=W/p, dh=h/n;
    const a=page(t,'SH-201','Shell plate development',s,X,B,true);
    const {line,poly,circle,rect,center,text,right,dim,cross,caption,table,side,sideTable,notes}=a;
    caption(59,128,'01   UNROLLED SHELL  /  OUTSIDE FACE','Clockwise from north   •   single diameter datum   •   course 01 at base');
    if(div&&w>53&&T>216)dim(X,X+w,T,T-58,fmt(C/p));
    rect(X,T,W,h,'OUTLINE');
    for(let i=0;i<n&&div;i++){
      const b=B-i*dh, sh=.5*(i%2);
      if(i>0)line(X,b,X+W,b,'SEAM');
      if(dh>14)text(X-38,b-.5*dh+4,'C'+pad(i+1),12,'start','DIM',700);
      for(let j=0;j<p;j++){
        const u=X+(j+sh)*w;
        if(u>X)line(u,b,u,b-dh,'PART');
        const end=Math.min(X+W,u+w), label=(w>55?'C'+pad(i+1)+'-':'')+'P'+pad(j+1);
        if(dh>13&&end-u>24){
          const overlaps=items.some(v=>Math.abs(X+W*v.angle/360-(u+end)/2)<.52*(end-u)+v.od*s/2&&Math.abs(B-s*1000*v.z-(b-.5*dh))<v.od*s/2+9);
          const tag=overlaps&&dh>25?'P'+pad(j+1):label;
          const pos=overlaps?b-6:b-.5*dh+4;
          if(!overlaps||dh>25)center((u+end)/2-(overlaps?10:0),pos,tag,end-u>55?12:10,'TEXT');
        }
      }
      if(sh&&w>48&&dh>14)center(X+w/4,b-dh*.5+4,'P'+pad(p),11);
      if(i===0&&dh>35)dim(b-dh,b,X+W,X+W+25,fmt(H/n),true);
    }
    if(!div)center(636,T+h*.5,'COURSE AND PLATE SCHEDULE PENDING',14,'LIC',700);
    for(let i=0;i<=4;i++){
      const u=X+W*i/4;
      line(u,T-19,u,B+15,'AXIS');center(u,T-24,i*90+'°',12,'DIM',600);
    }
    for(const item of items){
      const u=X+W*item.angle/360,v=B-s*1000*item.z,q=item.od*s/2;
      circle(u,v,q,'PART','#fff');cross(u,v,q+5);
      if(items.length<=4&&q>=2&&v-q-5>T&&h>100&&dh>28){
        const dx=item.angle<180?-23:23;
        line(u,v,u+dx,B+24,'DIM');center(u+dx,B+39,fit(item.tag,5),11,'DIM',700);
      }
    }
    if(h>35)dim(T,B,X-33,X-50,fmt(H),true);
    dim(X,X+W,B,665,'π × Ø '+fmt(D)+' = '+fmt(C)+'  DEVELOPED LENGTH');
    line(52,696,1215,696,'GUIDE');
    caption(60,731,'02   TYPICAL PLATE  /  NTS','Nominal net dimensions on the shell datum');
    const L=139,V=817;
    rect(L,V,325,135,'PART','#f6f9fa');cross(L+162.5,V+67.5,0);
    line(L-15,V+67.5,L+340,V+67.5,'AXIS');line(L+162.5,V-10,L+162.5,V+145,'AXIS');
    dim(L,L+325,V,793,div?fmt(C/p)+' NOM.':'PENDING');
    dim(V,V+135,L,L-31,div?fmt(H/n):'PENDING',true);
    center(L+162.5,V+47,'PLATE   Cxx-Pyy',15,'TEXT',700);
    center(L+162.5,V+98,'Outside face',13,'DIM');
    center(L+162.5,989,'Trim, roll, edge preparation and tolerance excluded',13,'LIC');
    line(552,716,552,1012,'GUIDE');
    caption(579,731,'03   SEAM STAGGER  /  NTS','Offset on alternate courses. Wrap at north shown twice.');
    rect(614,809,558,155,'OUTLINE');
    line(614,886.5,1172,886.5,'SEAM');
    for(let j=1;j<4;j++)line(614+j*139.5,886.5,614+j*139.5,964,'PART');
    for(let j=0;j<4;j++)line(614+(j+.5)*139.5,809,614+(j+.5)*139.5,886.5,'PART');
    dim(753.5,823.25,809,787,div?fmt(C/p/2):'½ pitch');
    center(648,852,'WRAP',12,'DIM',700);center(1137,852,'WRAP',12,'DIM',700);
    center(824,928,'ODD',12,'DIM',700);
    center(894,993,'Split outlines at 0° and 360° represent one continuous plate.',13,'DIM');
    side(108,'01   SHELL SCHEDULE');
    let y;
    if(div&&n>16){
      // Retain all courses up to the project's 60-course limit inside the A3 frame.
      text(1268,159,n+' courses × '+fmt(H/n)+' mm   /   '+p+' plates each',13,'start','TEXT',600);
      const cols=n>40?3:2, rows=Math.ceil(n/cols);
      const data=Array.from({length:rows+1},(_,row)=>{
        const values=[];
        for(let col=0;col<cols;col++){
          const i=row-1+col*rows;
          if(!row)values.push('ID','Wall mm');
          else if(i>=n)values.push('','');
          else values.push('C'+pad(i+1),t.walls[i]?fmt(t.walls[i],3):'Pending');
        }
        return values;
      });
      y=sideTable(170,cols===3?[47,75,47,75,47,74]:[75,107,75,108],data,18,12);
    }else{
      y=sideTable(137,[76,92,86,111],[['Course','Height','Qty','Wall (mm)'],...Array.from({length:div?n:0},(_,i)=>['C'+pad(i+1),fmt(H/n),p,t.walls[i]?fmt(t.walls[i],3):'Pending'])],23);
    }
    if(!div)text(1269,y+=30,'No plate divisions supplied.',14,'start','LIC');
    y=Math.max(377,y+22);side(y,'02   NET GEOMETRY');
    y=sideTable(y+29,[203,162],[['Item','Nominal value'],['Plate count',div?n*p:'Pending'],['Plate length',div?fmt(C/p):'Pending'],['Surface area',fmt(C*H/1e6,3)+' m²'],['Vertical seams',div?fmt(p*H/1000)+' m':'Pending'],['Girth seams',div?fmt((n-1)*C/1000)+' m':'Pending']],25);
    side(y+=23,'03   FABRICATION REVIEW');
    notes(1270,y+54,['01   Nominal arc length uses πD.','       Confirm rolling and weld shrinkage.','02   Opening circles mark neck OD only.','       Verify seam and repad clearances.','03   Check joint preparation, NDE and','       acceptance basis against the WPS','       and applicable code edition.','04   Stagger is a layout option only.'],14,21);
    return a.finish();
  }
  // Analytic integral of the intersections of plate rectangles with the disc.
  function floor(input) {
    const r=num(input.D)/2-num(input.annular),w=num(input.floorWidth),l=num(input.floorLength), parts=[];
    if(!(r>0&&w>0&&l>0)||r/w>150||r/l>150||r*r/(w*l)>2200)return parts;
    const edge=v=>Math.sqrt(Math.max(0,r*r-v*v));
    const primitive=x=>.5*(x*edge(x)+r*r*Math.asin(Math.min(1,Math.max(-1,x/r))));
    const under=(x,Y)=>{
      const a=edge(Y),u=Math.min(x,a);
      if(Y>=0)return u*Y+primitive(x)-primitive(u);
      return u*Y-primitive(x)+primitive(u);
    };
    const span=(x,y1,y2)=>Math.sign(x)*(under(Math.abs(x),y2)-under(Math.abs(x),y1));
    const maxI=Math.ceil(r/w+.5);
    for(let i=maxI;i>=-maxI;i--){
      const y1=Math.max(-r,(i-.5)*w),y2=Math.min(r,(i+.5)*w);
      if(y2<=y1+1e-9)continue;
      const limit=edge(Math.max(0,y1,-y2)),shift=(Math.abs(i)%2)*.5;
      for(let j=Math.floor(-limit/l-shift);(j+shift)*l<limit-1e-9;j++){
        const x1=Math.max(-limit,(j+shift)*l),x2=Math.min(limit,(j+1+shift)*l);
        const area=span(x2,y1,y2)-span(x1,y1,y2);
        if(area<1e-10)continue;
        const ymax=edge(Math.max(0,x1,-x2));
        parts.push({tag:'B'+String(parts.length+1).padStart(3,'0'),band:i,x1,x2,y1:Math.max(y1,-ymax),y2:Math.min(y2,ymax),area});
      }
    }
    return parts;
  }
  function bottom(t) {
    const {D,annular}=t;
    const s=factor(790,790,D,D),W=t.floorWidth*1000,L=t.floorLength*1000, x=587,y=555,R=D*s/2,r=R-annular*1000*s;
    const a=page(t,'BT-301','Bottom and annular plate plan',s,x,y,true);
    const {line,rect,circle,center,text,right,dim,call,cross,caption,north,side,sideTable,notes}=a;
    caption(59,124,'01   FLOOR PLATE MARKING PLAN','Viewed from above   /   net outline at shell datum');
    north(1135,209);
    const parts=floor({...t,D:D/1000});
    circle(x,y,R,'OUTLINE',annular?'#eef4f7':'#fff');
    if(annular>0) {
      circle(x,y,r,'PART','#fff');
      for(let j=0;j<16;j++){
        const ang=j*TAU/16;
        line(...mid(x,y,r,ang),...mid(x,y,R,ang),'SEAM');
        const [u,v]=mid(x,y,(r+R)/2,ang+TAU/32);
        if(R-r>=14)text(u,v+4,'A'+pad(j+1),12,'middle','DIM',600,(j+.5)*22.5+(j>=4&&j<12?180:0));
      }
      call(...mid(x,y,(r+R)/2,Math.PI*.345),1004,265,1197,'ANNULUS  '+fmt(annular*1000));
    }
    const edge=z=>Math.sqrt(Math.max(0,r*r-z*z));
    for(const i of new Set(parts.map(v=>v.band))){
      const shift=(Math.abs(i)%2)*.5, b1=Math.max(-r,(i-.5)*W*s),b2=Math.min(r,(i+.5)*W*s);
      if(b1>-r+1e-5)line(x-edge(b1),y-b1,x+edge(b1),y-b1,'PART');
      for(let j=Math.ceil(-r/(L*s)-shift);(j+shift)*L*s<r;j++){
        const U=(j+shift)*L*s,V=edge(U),u=Math.max(b1,-V),v=Math.min(b2,V);
        if(v>u)line(x+U,y-u,x+U,y-v,'PART');
      }
    }
    cross(x,y,R+22);
    for(const q of parts){
      const u=(q.x1+q.x2)*500*s,lim=edge(u);
      const z1=Math.max(-lim,q.y1*1000*s),z2=Math.min(lim,q.y2*1000*s);
      if((q.x2-q.x1)*s*1000>35&&z2-z1>16){
        const v=y-(z1+z2)*.5;
        rect(x+u-17,v-8,34,16,null,'#fff');center(x+u,v+4,q.tag,12,'TEXT',600);
      }
    }
    if(parts.length){
      for(const q of [parts[0],parts[parts.length-1]]){
        if((q.y2-q.y1)*1000*s<=16){
          const v=y-(q.y2+q.y1)*500*s;
          call(x,v,x+45,y+(v<y?-1:1)*(R+23),x+200,q.tag+'   EDGE TRIM');
        }
      }
      if(s*L<r*.86&&s*L>60&&W*s>45)dim(x,x+L*s,y-W*s/2,y-W*s*.26,fmt(L));
      if(s*W<r&&W*s>36)dim(y-s*W/2,y+s*W/2,x+r,x+R+43,fmt(W),true);
      call(...mid(x,y,r*.91,2.27),991,860,1192,'TRIM TO CIRCLE');
    }else center(x,y-24,'PLATE DIVISIONS PENDING',14,'LIC',700);
    dim(x-R,x+R,y,995,'Ø '+fmt(D));
    side(108,'01   BOTTOM TAKEOFF');
    const full=parts.filter(q=>Math.abs(q.area-L*W/1e6)<.000001).length;
    sideTable(137,[202,163],[['Item','Net value'],['Field diameter',fmt(2*r/s)],['Plate width',W?fmt(W):'Pending'],['Plate length',L?fmt(L):'Pending'],['Whole rectangles',parts.length?full:'Pending'],['Trimmed pieces',parts.length?parts.length-full:'Pending'],['Field area',fmt(Math.PI*(r/s/1000)**2,3)+' m²'],['Annular pieces',annular>0?'16 (study)':'None shown'],['Annular area',fmt(Math.PI*(R*R-r*r)/(s*s*1e6),3)+' m²']],27);
    side(408,'02   FIELD PLATE INDEX');
    let y0=sideTable(437,[140,84,141],[['Band (N to S)','Qty','Net area m²'],...Array.from(new Set(parts.map(v=>v.band))).slice(0,12).map(i=>{
      const list=parts.filter(v=>v.band===i);
      return [list[0].tag+' – '+list[list.length-1].tag,list.length,fmt(list.reduce((a,b)=>a+b.area,0),3)];
    })],23);
    if(!parts.length)text(1270,y0+28,'No plate layout generated.',14,'start','LIC');
    if(new Set(parts.map(v=>v.band)).size>12)text(1270,y0+17,'First 12 bands shown.',13,'start','LIC');
    y0=Math.max(y0+28,724);side(y0,'03   LAYOUT NOTES');
    notes(1270,y0+54,['01   A = annular sector. B = field piece.','02   Boundaries are nominal seams.','03   Allow for lap, trim, kerf, weld shrinkage','       and edge projection before cutting.','04   Check seam spacing and minimum','       edge pieces. No nesting optimisation.','05   Confirm ring requirement and extent.'],14,21);
    return a.finish();
  }
  function roof(t){
    const {D,Z,closed,illustrative:demo}=t,rad=D/2,slant=Math.hypot(rad,Z);
    const s=factor(706,700,D,D), x=472,y=542,r=rad*s;
    const a=page(t,'RF-401','Roof geometry and framing study',s,x,y,true);
    const {line,poly,rect,circle,center,text,dim,call,cross,caption,north,side,sideTable,notes}=a;
    caption(60,129,closed?'01   ROOF PLAN  /  CROWN AND EAVES':'01   SHELL RIM DATUM  /  NO ROOF MODELLED',closed&&demo?'Illustrative radial arrangement   •   schematic crown and vent':'No framing or plate split assumed');
    north(119,263);
    circle(x,y,r,'OUTLINE');cross(x,y,r+28);
    if(closed&&demo){
      circle(x,y,r-5,'FINE');
      for(let i=0;i<16;i++){
        const phi=i*TAU/16;
        for(const delta of [-2,2]){
          const dx=delta*Math.cos(phi),dy=delta*Math.sin(phi);
          line(...mid(x+dx,y+dy,Math.min(470*s,r*.12),phi),...mid(x+dx,y+dy,r-5,phi),'FINE');
        }
        for(const q of [.34,.68])line(...mid(x,y,q*r,phi),...mid(x,y,q*r,phi+TAU/16),'SEAM');
        const [u,v]=mid(x,y,r*.835,phi+TAU/32);
        circle(u,v,16,'GUIDE','#fff');center(u,v+4,'R'+pad(i+1),12,'DIM',600);
      }
      circle(x,y,Math.min(470*s,r*.12),'OUTLINE','#f2f7fa');
      circle(x,y,Math.min(325*s,r*.09),'PART');cross(x,y,30);
      call(...mid(x,y,Math.min(470*s,r*.12),Math.PI*.36),x+54,y-13,x+119,'CROWN');
    }else{
      center(x,y-28,closed?'CONTINUOUS ROOF ENVELOPE':t.roof==='open'?'OPEN TOP':'ROOF TYPE UNCONFIRMED',17,'LIC',700);
      center(x,y+43,'No framing data available',14,'DIM');
    }
    dim(x-r,x+r,y,963,'Ø '+fmt(D)+'  RIM');
    line(874,110,874,1010,'GUIDE');
    caption(893,130,'02   MERIDIAN  /  NTS','Nominal dimensions in mm');
    const b=362,top=closed&&Z>0?266:b;
    for(const u of [920,1176])line(u,b,u,b+58,'OUTLINE');
    line(1048,208,1048,421,'AXIS');
    if(closed){
      poly([[920,b],[1048,top],[1176,b]],'OUTLINE');
      if(Z){line(920,b,1176,b,'HIDDEN');dim(top,b,1176,1206,fmt(Z),true);}
      if(demo)poly([[920,b+7],[1048,top+7],[1176,b+7]],'FINE');
      if(Z)call(980,317,962,264,890,'SLOPE');
      center(1048,193,t.roof.toUpperCase()+'  /  '+fmt(Math.atan2(Z,rad)*360/TAU,2)+'°',14,'DIM',700);
    }else center(1048,295,'No roof specified',14,'LIC');
    dim(920,1176,b+58,460,fmt(D));
    line(893,511,1216,511,'GUIDE');
    caption(893,554,'03   BAY DEVELOPMENT  /  NTS','Net surface before crown cut or overlap');
    if(closed&&demo){
      const q=TAU/16*rad/slant,u=1053,v=628,R=285;
      const pts=Array.from({length:31},(_,j)=>mid(u,v,R,Math.PI-q*.5+j*q/30));
      poly([[u,v],...pts],'OUTLINE',true,'#f2f6f9');
      line(u,v-25,u,v+R+15,'AXIS');call(...mid(u,v,R*.55,Math.PI+q*.5),973,734,887,'L '+fmt(slant));
      center(u,948,'ARC   '+fmt(t.C/16),14,'DIM',700);center(u,983,'Developed angle   '+fmt(q*360/TAU,3)+'°',14);
    }else notes(901,622,['Bay geometry is withheld until the','roof configuration and supporting','arrangement are established.']);
    side(108,'01   SURFACE GEOMETRY');
    sideTable(137,[199,166],[['Parameter','Value'],['Roof',t.roof==='unknown'?'Unconfirmed':t.roof],['Plan radius',fmt(rad)],['Rise',closed?fmt(Z):'—'],['Meridian length',closed?fmt(slant):'—'],['Slope from horizontal',closed?fmt(Math.atan2(Z,rad)*360/TAU,2)+'°':'—'],['Gross skin area',closed?fmt(Math.PI*rad*slant/1e6,3)+' m²':'—'],['Plate thickness',closed&&t.roofMm?fmt(+t.roofMm):'Pending']],27);
    side(381,'02   FRAMING STUDY');
    sideTable(410,[199,166],[['Component','Layout only'],['Skin sectors',closed&&demo?'R01 – R16':'—'],['Radial lines',closed&&demo?'16 at 22.5°':'—'],['Ring guide radii',closed&&demo?'0.34R / 0.68R':'—'],['Supports','Unverified'],['Connections','Unverified']],27);
    side(603,'03   REVIEW REQUIREMENTS');
    notes(1270,660,['01   No specified framing sections or','       load checks are implied.','','02   Confirm roof type, loads, stability,','       venting and pressure basis.','','03   Resolve centre support, eave joint,','       drainage, access and fall protection.','','04   Surface area omits all penetrations','       and local overlap adjustments.','','05   Do not use a layout study as a','       cutting or erection instruction.'],14,21);
    return a.finish();
  }
  function hatch(a,x,y,w,h,gap=9) {
    a.rect(x,y,w,h,'OUTLINE','#f4f7f9');
    for(let v=gap;v<w+h;v+=gap)a.line(x+Math.max(0,v-h),y+Math.min(v,h),x+Math.min(v,w),y+Math.max(0,v-w),'SHADE');
  }
  function nozzle(t) {
    const {items,illustrative:demo}=t, nz=items[0],od=nz?nz.od:0;
    const s=nz?factor(314,314,demo?od+200:od,demo?od+200:od):1;
    const a=page(t,'NZ-501','Nozzle and pipe neck details',s,981,364,!!nz);
    const {line,poly,rect,circle,center,text,dim,call,cross,caption,table,side,sideTable,notes}=a;
    caption(59,127,'01   RADIAL NECK SECTION  /  NTS','Schematic parts for review   •   no penetration or reinforcement design');
    caption(769,127,'02   FACE VIEW'+(nz?'  /  '+fit(nz.tag,24):''),nz&&demo?'Illustrative flange and bolt pattern':'Only supplied neck geometry shown');
    line(733,109,733,620,'GUIDE');line(51,645,1218,645,'GUIDE');
    // NTS diagram, independent of the first nozzle's actual OD and wall.
    for(const h of [-1,1]){
      const top=h===-1;
      hatch(a,237,top?241:461,34,124);
      hatch(a,271,top?280:490,16,56);
      hatch(a,196,top?336:461,338,29);
      hatch(a,511,top?260:490,46,76);
      rect(511,top?284:522,46,18,'PART','#fff');
      line(495,top?293:531,577,top?293:531,'AXIS');
      poly([[287,top?319:507],[287,top?336:490],[304,top?336:490]],'WELD',true,'#f6d4b9');
      poly([[496,top?336:490],[511,top?336:490],[511,top?321:505]],'WELD',true,'#f6d4b9');
    }
    line(534,365,557,365,'OUTLINE');line(534,461,557,461,'OUTLINE');
    line(557,336,557,365,'OUTLINE');line(557,461,557,490,'OUTLINE');
    line(96,413,632,413,'AXIS');line(254,220,254,604,'AXIS');
    call(244,259,193,211,77,'SHELL WALL');
    call(279,297,333,250,438,'PAD STUDY');
    call(442,347,472,310,418,'NECK');
    call(534,270,583,220,692,'FLANGE');
    call(299,493,349,562,466,'JOINT ZONE','WELD');
    call(536,530,590,571,698,'HOLE AXIS');
    dim(336,490,196,144,nz?'OD  '+fmt(od):'OD PENDING',true);
    dim(271,557,260,194,'PROJECTION  /  VERIFY');
    center(383,621,'Section depicts possible components only. Confirm all interface dimensions.',13,'LIC');
    if(nz){
      const x=981,y=364,r=od*s/2;
      if(demo){
        circle(x,y,r+100*s,'OUTLINE','#f5f8fa');
        circle(x,y,r+52.5*s,'AXIS');
        const bolts=od<400?8:16;
        for(let j=0;j<bolts;j++){
          const P=mid(x,y,r+52.5*s,(j+.5)*TAU/bolts);
          circle(...P,16*s,'PART','#fff');cross(...P,22*s);
        }
      }
      circle(x,y,r,'OUTLINE','#fff');
      if(nz.wall)circle(x,y,r-nz.wall*s,'PART');
      cross(x,y,r+(demo?100*s:0)+22);dim(x-r,x+r,y,575,'NECK OD   '+fmt(od));center(x,619,demo?'Bolt symbols are illustrative only.':'Neck wall shown only when entered.',13,'LIC');
    }else{
      center(981,341,'NO CONNECTION SUPPLIED',17,'LIC',700);
      center(981,376,'Add tag, elevation, OD and azimuth.',14);
    }
    caption(59,686,'03   CONNECTION REGISTER  /  SHELL DATUM','OD and wall in mm   •   elevation from base   •   offsets to axis at shell surface');
    // Screen nominal OD envelopes against centre lines in the developed shell.
    // Positive values do not establish clearance to weld toes, pads or tolerances.
    if(t.div&&items.length>0&&items.length<=6){
      const pitch=t.C/t.p,step=t.H/t.n;
      const values=items.map(v=>{
        const z=v.z*1000,x=t.C*v.angle/360;
        let vertical=Infinity,girth=Infinity;
        for(let i=0;i<t.n;i++){
          if(i)girth=Math.min(girth,Math.abs(i*step-z));
          const dx=x/pitch-.5*(i%2);
          const dy=Math.max(i*step-z,z-(i+1)*step,0);
          vertical=Math.min(vertical,Math.hypot((dx-Math.round(dx))*pitch,dy));
        }
        const V=vertical-v.od/2,G=girth-v.od/2;
        return [fit(v.tag,10),fmt(V),isFinite(G)?fmt(G):'—',Math.min(V,G)<=0?'OD touches / crosses':'Check clearances'];
      });
      table(649,736,[92,118,117,227],[['Tag','To vertical','To girth','OD to seam line (mm)'],...values],31,13);
      text(649,966,'Negative = geometric overlap. Positive gaps still require code review.',13,'start','LIC',600);
    }
    const labels=['Tag','Azim.','Elev.','OD','Wall','East (X)','North (Y)'];
    const rows=items.map(v=>[fit(v.tag,10),fmt(v.angle)+'°',fmt(v.z*1000),fmt(v.od),v.wall?fmt(v.wall):'—',fmt(t.D/2*Math.sin(v.rad)),fmt(t.D/2*Math.cos(v.rad))]);
    for(let i=0;i<2;i++){
      const list=rows.slice(i*6,i*6+6);
      if(list.length)table(59+i*590,736,[92,70,76,68,63,91,94],[labels,...list],31,13);
      else if(!i)text(60,780,'Register empty. No project openings inferred.',14,'start','LIC');
    }
    text(60,993,'Clockwise from north. Check access, weld proximity, opening clearance, piping loads and flange compatibility.',14,'start','DIM');
    side(108,'01   SELECTED CONNECTION');
    sideTable(137,[183,182],[['Property','Value'],['Tag',nz?fit(nz.tag,20):'—'],['Neck OD',nz?fmt(nz.od):'—'],['Wall',nz?.wall?fmt(nz.wall):'Pending'],['Bore',nz?.wall?fmt(nz.od-2*nz.wall):'Pending'],['Elevation',nz?fmt(nz.z*1000):'—'],['Azimuth',nz?fmt(nz.angle)+'°':'—']],28);
    side(366,'02   INTERFACE REVIEW');
    sideTable(395,[187,178],[['Required data','Status'],['Service / duty','Verify'],['Neck projection','Verify'],['Rating and facing','Verify'],['Flange drilling','Verify'],['Reinforcement','Check required'],['Piping loads','Check required'],['Weld / NDE','Verify']],27);
    side(646,'03   DETAIL NOTES');
    notes(1270,702,['01   No pressure class, drilling, gasket','       or assembly standard is assigned.','','02   A reinforcement pad is a review','       option only. Confirm applicability.','','03   The face view refers to the first','       register entry where available.','','04   OD is the neck outside diameter.','       It does not define the cutout size.','','05   Confirm independent pipe support.'],14,21);
    return a.finish();
  }
  function weld(t){
    const {n,p,div}=t;
    const a=page(t,'WD-601','Weld map and joint sections',1,0,1032,false);
    const {line,poly,rect,circle,center,text,dim,call,cross,caption,table,side,sideTable,notes}=a;
    caption(58,128,'01   WELD IDENTIFICATION MAP  /  NTS','Outside development   •   joint IDs follow plate numbers   •   0° at left');
    const l=134,w=1024,h=233,b=439;
    rect(l,b-h,w,h,'OUTLINE');
    if(div){
      for(let i=0;i<n;i++){
        const v=b-i*h/n;
        if(i){line(l,v,l+w,v,'SEAM');if(h/n>=13||i%Math.ceil(13*n/h)===0)text(l+w+10,v+4,'G'+pad(i),12,'start','SEAM',600);}
        for(let j=0;j<p;j++){
          const u=l+w*(j+.5*(i%2))/p;
          line(u,v,u,v-h/n,'WELD');
          if(w/p>45&&h/n>21&&u+45<l+w)text(u+6,v-h/n*.5+4,'V'+pad(j+1),11,'start','LIC',600);
        }
        if(h/n>=13||i%Math.ceil(13*n/h)===0)text(85,v-h/n*.5+4,'C'+pad(i+1),12,'start','DIM',600);
      }
    }else center(646,319,'SEAM MAP PENDING COURSE AND PLATE INPUTS',15,'LIC',700);
    line(l,b,l+w,b,'WELD');
    center(646,465,'J03   /   shell-to-bottom interface',13,'LIC',700);
    for(let i=0;i<=4;i++)center(l+w*i/4,192,i*90+'°',13,'DIM',700);
    line(50,496,1218,496,'GUIDE');line(635,512,635,1009,'GUIDE');
    caption(60,536,'02   GROOVE JOINT  /  NTS','Illustrative preparation and fusion zone');
    caption(661,536,'03   CORNER JOINT  /  NTS','Illustrative shell-to-bottom cross section');
    // Generic joint terminology. Geometry is deliberately not dimensioned.
    const left=[[123,724],[285,724],[323,802],[323,822],[123,822]];
    const right=[[345,822],[345,802],[383,724],[552,724],[552,822]];
    poly(left,'OUTLINE',true,'#f3f7fa');poly(right,'OUTLINE',true,'#f3f7fa');
    for(let i=0;i<14;i++){
      const u=123+12*i,v=552-12*i;
      line(u,724,Math.max(123,u-98),Math.min(822,724+u-123),'SHADE');
      line(v,724,Math.min(552,v+98),Math.min(822,724+552-v),'SHADE');
    }
    poly([[285,724],[301,713],[320,708],[348,708],[369,713],[383,724],[345,802],[345,822],[334,826],[323,822],[323,802]],'WELD',true,'#f9ddc8');
    line(334,664,334,869,'AXIS');
    for(let i=0;i<4;i++)poly([[318-i*8,793-i*17],[334,799-i*17],[350+i*8,793-i*17]],'WELD');
    call(313,711,260,642,133,'WELD FACE','WELD');
    call(368,756,416,671,554,'FUSION LINE');
    call(334,823,400,885,558,'ROOT REGION','WELD');
    call(228,799,184,886,88,'PARENT');
    center(335,951,'Groove angle, root gap and land require a qualified procedure.',14,'LIC');
    hatch(a,903,661,63,183);hatch(a,722,844,430,50);
    poly([[903,784],[903,844],[843,844]],'WELD',true,'#f9ddc8');
    poly([[966,784],[966,844],[1026,844]],'WELD',true,'#f9ddc8');
    line(934.5,624,934.5,914,'AXIS');
    call(916,708,853,660,730,'SHELL');
    call(906,839,797,775,698,'ROOT','WELD');
    call(966,784,1048,700,1169,'TOE','WELD');
    call(996,814,1070,791,1189,'FACE','WELD');
    call(846,883,789,927,699,'BOTTOM');
    center(930,979,'Leg, throat, preparation and weld extent require review.',14,'LIC');
    side(108,'01   JOINT REGISTER');
    sideTable(137,[94,179,92],[['Family','Location','Count'],['Cxx-Vyy','Course seam',div?n*p:'—'],['Gxx','Girth seam',div?n-1:'—'],['J03','Shell / floor','1 ring'],['J04','Opening(s)',t.items.length||'—']],28);
    side(306,'02   PROCEDURE CONTROL');
    sideTable(335,[209,156],[['Record','Review'],['WPS reference','Check'],['PQR / qualification','Check'],['Welder qualification','Check'],['Preheat / interpass','Pending'],['Heat input / PWHT','Pending'],['NDE plan / extent','Pending'],['Acceptance criteria','Pending']],27);
    side(583,'03   QUALITY HOLD POINTS');
    notes(1270,638,['01   Confirm material and traceability.','02   Check drawing and procedure issue.','03   Verify fit-up and joint preparation.','04   Record weld ID and welder identity.','05   Link required NDE and repair history.','06   Review inspection and test records.','','Proposed checks only. Inspection authority','and hold points require project agreement.'],14,22);
    side(861,'04   LIMITATIONS');
    notes(1270,914,['Typical joint terminology only.','No weld size, thermal cycle, soak duration','or acceptance limit is specified.','This drawing is not a welding procedure.'],14,22);
    return a.finish();
  }
  // The site layout uses the same metre-based study as the 3D generator.
  // The paper drawing uses millimetres. All layout details stay provisional.
  function siteLayout(spec,r,h){
    if(host.Site65)return host.Site65({mode:'layout',spec});
    // Standalone SVG/DXF generation without the optional 3D module.
    const k=Math.min(1,r/3,h/3),F=Math.min(12,Math.max(1,Math.round(h/(3*k))));
    const ports=(spec.nozzles||[]).filter(n=>!/^MH/i.test(String(n.tag||''))&&n.od>0&&n.z>=0&&n.z<=h);
    const inlet=ports.find(n=>/inlet|filling|^in$/i.test(n.service||n.duty||''));
    const outlet=ports.find(n=>n!==inlet&&/outlet|drain|^out$/i.test(n.service||n.duty||''));
    const unassigned=ports.filter(n=>!String(n.service||n.duty||'').trim());
    const one=inlet||unassigned.find(n=>n!==outlet),two=outlet||unassigned.find(n=>n!==one);
    return {k,A:28,F,steps:17*F,treads:17,base:238,innerR:.26*k,outerR:1.3*k,bridgeWidth:1.2*k,bridgeRun:2.2*k,
      towerOffset:3.2*k,guard:1.1*k,ground:-.30*k,fireRadius:r+.17*k,fireElevation:h-.5*k,
      pipes:[one,two].filter(n=>spec.illustrative&&n&&n.od<=760*k&&k>=.4&&Number.isFinite(+n.angle))};
  }
  const rad=degree=>degree*TAU/360;
  const at=(x,y,r,degree)=>mid(x,y,r,rad(degree));
  function radialBox(a,x,y,angle,start,end,width,layer,fill='none'){
    const corner=(r,v)=>at(...at(x,y,r,angle),v,angle+90);
    a.poly([corner(start,-width/2),corner(start,width/2),corner(end,width/2),corner(end,-width/2)],layer,true,fill);
  }
  function arc(a,x,y,r,start,end,l,segments=42){
    const pts=Array.from({length:segments+1},(_,j)=>at(x,y,r,start+(end-start)*j/segments));
    a.poly(pts,l);
  }
  function marker(a,code,x,y,l='DIM',size=13){
    a.circle(x,y,size,l,'#fff');a.center(x,y+4,code,12,l,700);
  }
  function reference(a,code,x,y,xc,yc,l='DIM'){
    const angle=Math.atan2(yc-y,xc-x);
    a.line(x,y,xc-13*Math.cos(angle),yc-13*Math.sin(angle),l);a.arrow(x,y,angle,6,l);
    marker(a,code,xc,yc,l);
  }
  function towerPlan(a,t,x,y,s,view=false){
    const g=t.g,ro=g.outerR*s,ri=g.innerR*s;
    a.circle(x,y,ro,'ACCESS','#edf7f4');
    const landingStart=g.base+300;
    for(let j=0;j<=g.treads;j++){
      const alpha=g.base+300*j/g.treads;
      a.line(...at(x,y,ri,alpha),...at(x,y,ro,alpha),'FINE');
    }
    a.poly([...Array.from({length:19},(_,i)=>at(x,y,ro,landingStart+60*i/18)),...Array.from({length:19},(_,i)=>at(x,y,ri,landingStart+60*(1-i/18)))],'ACCESS',true,'#e2f0dd');
    a.circle(x,y,ri,'ACCESS','#fff');
    for(let i=0;i<4;i++){
      const angle=g.A+45+90*i;
      const [u,v]=at(x,y,1.37*g.k*s,angle);
      a.circle(u,v,.062*g.k*s,'ACCESS','#b9d4d0');
    }
    if(view){
      a.cross(x,y,ro+8);
      arc(a,x,y,ro*.72,g.base+12,g.base+278,'RAIL');
      a.arrow(...at(x,y,ro*.72,g.base+278),rad(g.base+278+180),11,'RAIL');
      if(ro>89){
        for(let j=0;j<g.treads;j++)a.center(...at(x,y+3,ro*.49,g.base+300*(j+.5)/g.treads),pad(j+1),10,'DIM',600);
      }
    }
  }
  function wrapPlan(a,t,x,y,r,q){
    const i=r+.16*q,o=r+1.16*q;
    const n=Math.min(220,Math.max(8,Math.round(t.H/(180*t.g.k))));
    for(let j=0;j<=n;j++)a.line(...at(x,y,i,130-100*j/n),...at(x,y,o,130-100*j/n),'FINE');
    arc(a,x,y,o,20,130,'ACCESS');arc(a,x,y,i,30,130,'ACCESS');
    a.line(...at(x,y,r,20),...at(x,y,o,20),'ACCESS');
    a.line(...at(x,y,r,30),...at(x,y,o,30),'ACCESS');
  }
  function sitePlan(t){
    const {g,D,items,showSite:site,stair}=t, tower=stair==='tower', demo=t.illustrative;
    const K=1000*g.k, x=490,y=551;
    const reach=D/2+(site?6:demo?5.2:.35)*K;
    const s=factor(702,702,2*reach,2*reach),r=D*s/2,k=K*s,S=1000*s;
    const slab=r+.65*k,outer=r+6*k,pave=r+2.4*k,ctr=r+g.towerOffset*S;
    const a=page(t,'SP-701','Site plan and external works',s,x,y,true);
    const {line,poly,rect,circle,text,center,caption,dim,table,side,sideTable,notes,north}=a;
    caption(58,124,'01   SITE PLAN  /  PROJECT NORTH',site?'Illustrative landscape, concrete and service routes   •   working origin at shell centre':'Site geometry withheld   •   tank origin and connection set-out only');
    north(104,248);
    const [tx,ty]=at(x,y,ctr,g.A);
    if(site){
      circle(x,y,outer,'SITE','#e3efdf');
      // A narrow stipple, radial apron joints and separate civil/access layers.
      for(let ring=0;ring<3;ring++){
        const rad=pave+(outer-pave)*(.18+.32*ring);
        if(outer-pave<18)continue;
        const n=Math.ceil(rad*TAU/34);
        for(let j=0;j<n;j++){
          const [u,v]=at(x,y,rad,(j+.37*ring)*360/n);
          poly([[u-2,v-2],[u,v+1],[u+2,v-3]],'SITE');
        }
      }
      circle(x,y,pave,'PAVING','#e5e9e9');
      if(pave-slab>8){
        circle(x,y,(pave+slab)/2,'PAVING');
        for(let j=0;j<72;j++){
          line(...at(x,y,slab,j*5),...at(x,y,(pave+slab)/2,j*5),'PAVING');
          line(...at(x,y,(pave+slab)/2,j*5+2.5),...at(x,y,pave,j*5+2.5),'PAVING');
        }
      }
      for(const p of g.pipes)radialBox(a,x,y,p.angle,pave-.12*k,r+4.6*k,1.3*k,'PAVING','#e1e5e3');
      if(tower)radialBox(a,x,y,g.A,ctr-1.6*k,ctr+1.6*k,3.2*k,'PAVING','#d6dddb');
      circle(x,y,slab,'OUTLINE','#c9d2d5');
    }
    circle(x,y,r,'OUTLINE','#fafcfd');
    if(demo&&t.closed){
      for(let i=0;i<16;i++){
        const angle=i*22.5;
        line(...at(x,y,.04*r,angle),...at(x,y,r,angle),'SHADE');
        for(const q of [.34,.68])line(...at(x,y,q*r,angle),...at(x,y,q*r,angle+22.5),'HIDDEN');
      }
      circle(x,y,.4*k,'PART','#f2f6f6');
      circle(x,y,.25*k,'FINE','#fff');
      // Roof markings align with the illustrative assembly, separate from the nozzle register.
      for(const [az,distance,dr] of [[50,r-.96*k,.504],[175,.55*r,.308],[295,.56*r,.308],[83,.62*r,.308],[256,r-.7*k,.234]]){
        const [u,v]=at(x,y,distance,az),q=dr*k;
        circle(u,v,q,'PIPE','#fff');circle(u,v,.63*q,'FINE','#e7f2f7');
        if(q>4)a.cross(u,v,q+2);
      }
    }
    if(demo){
      circle(x,y,g.fireRadius*S,'RING');
      circle(...at(x,y,g.fireRadius*S,83),Math.max(2,.122*k),'RING','#fae7df');
      if(g.manway){
        const az=+g.manway.angle;
        radialBox(a,x,y,az,r+.13*k,r+2.2*k,2.2*k,'ACCESS','#f1f6ee');
        for(let j=1;j<10;j++){
          const u=at(x,y,r+(.13+j*.207)*k,az);
          line(...at(...u,1.1*k,az-90),...at(...u,1.1*k,az+90),'PAVING');
        }
        for(let i=0;i<3;i++)radialBox(a,...at(x,y,k*(1.1+(i+.5)/3),az+90),az,r+.85*k,r+2*k,k/3,'ACCESS','#eff5e9');
      }
      for(const p of g.pipes){
        const d=+p.od*s;
        radialBox(a,x,y,p.angle,r,r+3.9*k,d,'PIPE','#e2f2f8');
        for(const inc of [.45,2.3,2.8,3.9])radialBox(a,x,y,p.angle,r+(inc-.04)*k,r+(inc+.04)*k,d+.15*k,'PIPE','#fff');
        circle(...at(x,y,r+2.55*k,p.angle),Math.max(2,d*.68),'PIPE','#ecf7ff');
      }
    }
    if(tower){
      radialBox(a,x,y,g.A,r,r+g.bridgeRun*S,g.bridgeWidth*S,'ACCESS','#f3f3e5');
      towerPlan(a,t,tx,ty,S);
      line(x,y,tx,ty,'AXIS');
    }else if(stair==='wrap')wrapPlan(a,t,x,y,r,k);
    for(const item of items){
      const [u,v]=mid(x,y,r,item.rad);
      line(...mid(x,y,r-.2*k,item.rad),...mid(x,y,r+.45*k,item.rad),'PART');
      circle(u,v,Math.max(2,Math.min(r,item.od*s/2)),'PART','#fff');
    }
    const datum=site?outer:Math.max(r+8,tower?ctr+g.outerR*S:r);
    a.cross(x,y,datum+15);
    // The section runs through the centre and the projected tower axis.
    const axis=tower?g.A:90;
    if(tower)line(...at(x,y,datum+22,axis+180),...at(x,y,datum+22,axis),'AXIS');
    for(const angle of [axis,axis+180])marker(a,'B',...at(x,y,datum+32,angle),'DIM',15);
    const markers=[['01','Tank shell',r,318,'PART']];
    if(site)markers.push(['02','Concrete plinth',r+.325*k,304,'PART'],['03','Jointed apron',slab+.77*k,269,'DIM'],['04','Grass extent',r+4.75*k,225,'SITE']);
    if(stair)markers.push(['05',tower?'Stair tower':'Shell stair',tower?ctr: r+.67*k,tower?g.A+3:58,'ACCESS']);
    if(demo)markers.push(['06','Ring main',g.fireRadius*S,104,'RING']);
    if(demo&&t.closed)markers.push(['07','Roof hatch',r-.46*k,50,'PIPE'],['08','Service vent',.62*r+.308*k,83,'PIPE']);
    if(demo&&g.manway)markers.push(['09','Manway deck',r+2.2*k,+g.manway.angle,'ACCESS']);
    // Keep custom manway leaders on the same side as the manway, off neighbouring bubbles.
    const approach=ang=>{
      const occupied=[axis,axis+180,318,304,258,225,tower?41:58,104,50,74,180];
      return [0,-8,8,-16,16,-24,24,-32,32,-40,40].map(d=>ang+d)
        .find(d=>occupied.every(v=>Math.cos(rad(v-d))<Math.cos(rad(v===180?17:7))))??ang;
    };
    for(const [id,,q,ang,l] of markers){
      const start=id==='05'&&tower?at(tx,ty,g.outerR*S,53):at(x,y,q,ang);
      const angle=id==='05'&&tower?41:id==='03'?258:id==='08'?74:id==='09'?approach(ang):ang;
      reference(a,id,...start,...at(x,y,datum+47,angle),l);
    }
    if(site)dim(x-outer,x+outer,y,988,'Ø '+fmt(outer*2/s)+'   LANDSCAPE');
    dim(x-r,x+r,y,site?942:961,'Ø '+fmt(D)+'   SHELL');
    line(916,109,916,1016,'GUIDE');
    caption(938,126,'02   SERVICE SET-OUT','Local offsets in mm from tank centre');
    const rows=items.map(v=>[fit(v.tag,7),fmt(D*.5*Math.sin(v.rad)),fmt(D*.5*Math.cos(v.rad))]);
    if(rows.length)table(938,173,[80,97,99],[['Tag','East','North'],...rows],22,12);
    else notes(941,200,['No setting-out points supplied.','Record tagged connections in','Design inputs to populate this view.'],14,22);
    if(rows.length<=5){
      const ox=1062,oy=396;
      circle(ox,oy,48,'PART');a.cross(ox,oy,62);
      const alpha=items[0]?.angle;
      if(alpha!=null){
        const ep=at(ox,oy,48,alpha);
        line(ox,oy,...ep,'PIPE');circle(...ep,4,'PIPE','#fff');
        arc(a,ox,oy,30,0,alpha,'DIM');
        center(ox,480,fit(items[0].tag,12)+'   /   '+fmt(alpha,2)+'° CW',13,'DIM',600);
      }else center(ox,480,'TANK DATUM',13,'DIM',600);
      center(ox,327,'N',12,'DIM',700);center(ox+76,oy+4,'E',12,'DIM',700);
    }
    line(938,504,1214,504,'GUIDE');
    caption(938,538,'03   PERIMETER SECTION','Nominal vertical relationship   /   NTS');
    if(site){
      hatch(a,944,672,94,50);rect(1038,698,89,24,'PAVING','#e4e8e9');
      line(944,722,1206,722,'FINE');
      for(let i=0;i<9;i++)poly([[1135+8*i,716],[1138+8*i,722],[1141+8*i,712]],'SITE');
      for(let i=0;i<4;i++)line(1049+22*i,698,1049+22*i,722,'PAVING');
      rect(973,594,5,73,'OUTLINE','#7d95a0');rect(945,667,47,5,'PART','#7d95a0');
      a.call(1017,665,1049,619,1198,'PLINTH  −'+fmt(.05*K));
      a.call(1164,722,1177,746,1204,'GRADE  −'+fmt(.3*K));
      notes(943,788,['Offsets from tank bottom datum.','Layer depths are schematic.','Set levels from civil survey and','foundation design before use.'],14,23);
      table(939,886,[154,121],[['Plan region','Gross m²'],['Plinth disc',fmt(Math.PI*(slab/S)**2,2)],['Apron ring',fmt(Math.PI*(pave*pave-slab*slab)/(S*S),2)],['Landscape disc',fmt(Math.PI*(outer/S)**2,2)]],28,13);
    }else{
      notes(942,615,['External works withheld.','','No grade, slab, ground cover,','paving or access pad dimensions','are assigned in this mode.','','Obtain the civil survey and site','layout before final setting out.'],14,23);
    }
    side(108,'01   SITE GEOMETRY  /  mm');
    sideTable(137,[197,168],[['Feature','Plan dimension'],['Tank outside datum','Ø '+fmt(D)],['Plinth edge',site?'Ø '+fmt(2*slab/s):'Withheld'],['Paved edge',site?'Ø '+fmt(2*pave/s):'Withheld'],['Grass edge',site?'Ø '+fmt(2*outer/s):'Withheld'],['Tower pad',site&&tower?fmt(3.2*K)+' square':'—'],['Tower centre',tower?'R '+fmt(ctr/s)+' at '+g.A+'°':'—'],['Service apron',site&&g.pipes.length?fmt(1.3*K)+' wide':'—']],27);
    side(374,'02   PLAN KEY');
    sideTable(403,[62,168,135],[['Mark','Feature','View'],...markers.map(([id,description])=>[id,description,id==='05'?'AC-901':id==='01'?'GA-101':id==='06'?'SC-801':'SP-701']),['B–B','Central section','SC-801']],23);
    side(668,'03   COORDINATION');
    notes(1270,722,[
      '01   Local datum only. Survey the actual','       north reference and coordinates.',
      '','02   Ring, runs and access are separate','       visual studies where shown.',
      '','03   Review levels, setbacks, spills,','       drainage, fire access and containment.',
      '','04   Plan areas ignore overlaps and','       exclude supplemental pads and runs.',
      '','05   Refer to NZ-501 for elevation and','       neck data. Pipe routing, valve duties','       and supports remain unverified.'
    ],14,19);
    return a.finish();
  }

  function helicalElevation(a,t,x,b,s,full=true){
    const {g}=t,k=g.k*s,h=t.H*s/1000,o=g.outerR*s,i=g.innerR*s;
    const width=1.37*k*Math.SQRT1_2,rail=g.guard*s;
    const z=f=>b-h*f;
    const project=(angle,dist)=>x+dist*Math.cos(rad(angle-g.A));
    for(const sign of [-1,1])a.rect(x+width*sign-.042*k,z(1)-rail,.084*k,h+rail,'ACCESS','#c5ded9');
    for(let f=0;f<g.F;f++){
      const y=z((f+1)/g.F),y0=z(f/g.F);
      a.line(x-width,y0,x+width,y,'HIDDEN');a.line(x+width,y0,x-width,y,'HIDDEN');
      a.rect(x-o,y, o*1.10,.08*k,'ACCESS','#daf0ea');
      for(const of of [0,.5,1])a.line(x-o,y-of*rail,x-i,y-of*rail,'RAIL');
      for(const u of [x-o,x-i])a.line(u,y,u,y-rail,'RAIL');
      const steps=Math.min(g.treads,Math.max(3,Math.floor(h/g.F/2)));
      for(let j=0;j<steps;j++){
        const angle=g.base+300*j/steps,next=g.base+300*(j+1)/steps;
        const ez=z((f+(j+1)/steps)/g.F),below=z((f+j/steps)/g.F);
        const u=project(angle,o),v=project(next,o),u0=project(angle,i);
        const back=Math.sin(rad(angle+150/steps-g.A))>0;
        const layer=back?'HIDDEN':'ACCESS';
        a.line(u,ez,u0,ez,layer);
        a.line(u,below,v,ez,layer);
        if(!back||full){
          a.line(u,below-rail,v,ez-rail,back?'HIDDEN':'RAIL');
          if(full)a.line(u,below-.5*rail,v,ez-.5*rail,back?'HIDDEN':'RAIL');
          if(j%3===0)a.line(u,below,u,below-rail,back?'HIDDEN':'RAIL');
        }
      }
    }
    const gap=t.g.towerOffset*s,T=z(1);
    a.rect(x-gap,T,t.g.bridgeRun*s,.12*k,'ACCESS','#e1ebef');
    for(const of of [.5,1])a.line(x-gap,T-of*rail,x-gap+t.g.bridgeRun*s,T-of*rail,'RAIL');
    for(const inc of [0,.5,1])a.line(x-gap+t.g.bridgeRun*s*inc,T,x-gap+t.g.bridgeRun*s*inc,T-rail,'RAIL');
    a.line(x-gap,T+.9*k,x-gap+t.g.bridgeRun*s*.67,T+.12*k,'ACCESS');
    a.line(x,T-rail-10,x,b+8,'AXIS');
  }
  function section(t){
    const {D,H,Z,g,stair,closed,illustrative:demo,showSite}=t,tower=stair==='tower';
    const K=g.k*1000;
    const s=factor(888,471,D+(tower?6.2:2.6)*K,H+Z+1.25*K),k=K*s;
    const R=D*.5*s,h=H*s,top=Z*s,b=689,y=b-h,c=y-top,x=625-(tower?1.7*k:0),L=x-R,E=x+R;
    const a=page(t,'SC-801','Architectural section and interfaces',s,x,b,true);
    const {line,poly,rect,circle,text,center,caption,dim,side,sideTable,notes}=a;
    const datum=tower?g.A:90;
    caption(58,124,'01   SECTION  B–B  /  TANK CENTRE','Cut axis '+datum+'° / '+(datum+180)+'° from north   •   floor datum ±0   •   see SP-701 for orientation');
    a.right(1210,124,'Ø '+fmt(D)+'   ×   '+fmt(H)+'   /   '+fit(t.product||'Service pending',22),16,'DIM',600);
    if(showSite){
      const plinth=R+.65*k;
      rect(x-plinth,b+.05*k,2*plinth,.25*k,'PAVING','#d2dbe0');
      line(L-1.5*k,b+.3*k,E+(tower?5:1.5)*k,b+.3*k,'SITE');
      if(tower)rect(E+(g.towerOffset/g.k-1.6)*k,b+.04*k,3.2*k,.26*k,'PAVING','#d2dbe0');
    }
    if(t.level!=null&&t.level>0){
      const lv=t.level*s*1000;
      rect(L,b-lv,2*R,lv,null,'#e0f1f8');
      line(L,b-lv,E,b-lv,'LIQUID');
      if(R>120&&lv>34)text(L+19,b-lv+20,'LIQUID  +'+fmt(t.level*1000),13,'start','PIPE',600);
    }
    const skin=Math.min(4,Math.max(1.2,R*.02));
    rect(L,y,skin,h,'PART','#94adba');rect(E-skin,y,skin,h,'PART','#94adba');
    rect(L-.04*k,b,2*R+.08*k,Math.min(3,.05*k),'PART','#b1c4cc');
    if(t.div){
      for(let j=0;j<t.n;j++){
        const v=b-j*h/t.n;
        if(j){
          line(L,v,E,v,'HIDDEN');
          for(const edge of [L,E])line(edge-4,v,edge+4,v,'WELD');
        }
        if(h/t.n>=34&&R>157){
          const wall=t.walls[j];
          text(E-15,v-.5*h/t.n+4,'C'+pad(j+1)+(wall?'   '+fmt(wall,3)+' mm':''),12,'end','DIM',600);
        }
      }
    }
    if(closed){
      poly([[L-.06*k,y],[x,c],[E+.06*k,y]],'OUTLINE');
      if(demo){
        for(const dir of [-1,1]){
          const rim=x+dir*R;
          poly([[rim,y],[rim,y+.2*k],[x+dir*.4*k,c+.23*k],[x+dir*.4*k,c+.05*k]],'ACCESS',true,'#deeeed');
          for(const fr of [.34,.68]){
            const X=x+dir*fr*R,Y=c+fr*top;
            rect(X-.06*k,Y+.2*k,.12*k,.12*k,'PART','#fff');
          }
          if(stair){
            for(const v of [0,.53,1])line(rim,y-v*1.1*k,rim-dir*Math.min(R*.23,1.2*k),y-v*1.1*k,'RAIL');
            line(rim,y,rim,y-1.1*k,'RAIL');
          }
        }
        rect(x-.33*k,c-.6*k,.66*k,.6*k,'PART','#d9e9ee');
        poly([[x-.48*k,c-.60*k],[x-.13*k,c-.77*k],[x+.13*k,c-.77*k],[x+.48*k,c-.6*k]],'OUTLINE',true,'#d8e5e9');
        rect(x-.24*k,c+.17*k,.48*k,h+top-.17*k,'PART','#d4e3e9');
        rect(x-.56*k,b-.19*k,1.12*k,.19*k,'PART','#a6bac4');
        poly([[x-.24*k,c+.78*k],[x-.54*k,c+.19*k],[x+.54*k,c+.19*k],[x+.24*k,c+.78*k]],'PART',true,'#c8dbe3');
        rect(x-.67*k,c+.17*k,1.34*k,.08*k,'PART','#b0c6cf');
        if(R>100&&h>105){
          reference(a,'03',x-.35*k,c-.47*k,x-72,c-34);
          reference(a,'04',x-.47*R,c+.47*top+.18*k,x-.67*R,c+.47*top+58);
          reference(a,'05',x+.24*k,c+.57*(b-c),x+75,c+.57*(b-c)-35);
        }
      }
    }
    if(demo){
      for(const dir of [-1,1]){
        const u=x+dir*g.fireRadius*s*1000,v=b-g.fireElevation*s*1000;
        circle(u,v,.07*k,'RING','#efd9cc');
        line(u,v,x+dir*R,v,'RING');
      }
      if(R>70&&h>110)reference(a,'06',L-.17*k,y+.5*k,L+55,y+.5*k+37,'RING');
    }
    if(tower)helicalElevation(a,t,E+g.towerOffset*1000*s,b,1000*s,false);
    else if(stair==='wrap'){
      // Stair crossing this radial cut. The rest of the spiral is projected separately on AC-901.
      const v=b-.40*h;
      rect(E+.16*k,v,k,.051*k,'ACCESS','#c1d7d1');
      for(const u of [E+.16*k,E+1.16*k])line(u,v,u,v-1.1*k,'RAIL');
      line(E,v+.55*k,E+1.16*k,v+.05*k,'ACCESS');
    }
    if(R>90&&h>86){
      reference(a,'01',L+skin,b-h*.4,L+65,b-h*.4-22);
      reference(a,'02',x-.5*R,b,x-.5*R+50,b-40);
      if(tower)reference(a,'07',E+3.2*k,b-.56*h,E+4.5*k+40,b-.56*h-20,'ACCESS');
    }
    line(x,c-(demo?.77*k:0)-19,x,b+13,'AXIS');
    if(h>43)dim(y,b,L-(demo?.25*k:0),L-54,fmt(H),true);
    if(top>45)dim(c,y,L-10,L-54,fmt(Z),true);
    if(R>45)dim(L,E,b+.3*k,751,'Ø '+fmt(D)+'   SHELL DATUM');
    if(tower&&k>28)dim(E,E+3.2*k,b+.3*k,751,fmt(g.towerOffset*1000));
    line(53,776,1215,776,'GUIDE');line(621,794,621,1010,'GUIDE');
    caption(58,809,'02   BASE INTERFACE  /  NTS','Bottom plate, shell and support datum');
    // No anchor sizes, foundation embedment or structural plate sizing inferred.
    if(showSite)hatch(a,106,957,412,31);
    else line(84,957,544,957,'AXIS');
    rect(124,944,365,13,'PART','#e4edf1');rect(241,857,15,87,'PART','#e4edf1');
    if(demo){
      poly([[241,928],[226,944],[241,944]],'WELD',true,'#f4d4ba');
      poly([[256,928],[271,944],[256,944]],'WELD',true,'#f4d4ba');
    }
    a.call(247,884,200,868,77,'SHELL');
    a.call(382,951,435,892,580,'FLOOR '+(t.bottom?fmt(+t.bottom,3)+' mm':'PENDING'));
    center(329,1010,showSite?'Concrete depicted for coordination only':'Support surface unassigned',13,'LIC',600);
    caption(645,809,'03   OPENING DATUM  /  NTS','Selected opening projected on its own radial plane');
    const Nz=t.items[0];
    if(Nz){
      const u=838,v=917;
      for(const d of [-1,1]){
        rect(u-9,v+(d<0?-69:28),18,41,'PART','#dfe8ec');
        rect(u-31,v+(d<0?-28:23),174,5,'PIPE','#d8eaf5');
        if(demo)rect(u+122,v+(d<0?-48:28),21,20,'PART','#dfe8ec');
      }
      line(714,v,1040,v,'AXIS');line(u,843,u,996,'AXIS');
      dim(v-28,v+28,u-31,759,'OD '+fmt(Nz.od),true);
      text(1015,895,fit(Nz.tag,13)+'  /  '+fmt(Nz.angle,2)+'°',14,'start','DIM',600);
      text(1015,951,'CL  +'+fmt(Nz.z*1000),14,'start','DIM',600);
      center(916,1009,'See NZ-501 for the complete register',13,'LIC',600);
    }else notes(648,893,['No project connection supplied.','Confirm the neck and shell opening geometry.']);
    side(108,'01   SECTION DATUMS');
    sideTable(137,[197,168],[['Reference','Elevation  /  mm'],['Crown',closed?'+'+fmt(H+Z):'—'],['Top of shell','+'+fmt(H)],['Liquid level',t.level!=null?'+'+fmt(t.level*1000):'Pending'],['Tank bottom','±0'],['Plinth surface',showSite?'−'+fmt(.05*K):'Withheld'],['Surrounding grade',showSite?'−'+fmt(.3*K):'Withheld']],27);
    side(349,'02   SECTION KEY');
    sideTable(378,[56,182,127],[['ID','Component','Drawing'],['01','Shell wall','SH-201'],['02','Bottom plate','BT-301'],
      ...(demo&&closed?[['03','Crown vent','RF-401'],['04','Roof framing','RF-401'],['05','Centre post','Study']]:[]),
      ...(demo?[['06','Ring main','Study']]:[]),...(tower?[['07','Stair tower','AC-901']]:[])],26);
    side(610,'03   MATERIAL REGISTER');
    sideTable(639,[159,206],[['Item','Project record'],['Service',fit(t.product||'Pending',23)],['Plate grade',fit(t.material||'Pending',23)],['Roof',closed&&t.roofMm?fmt(+t.roofMm,3)+' mm':'Pending'],['Floor',t.bottom?fmt(+t.bottom,3)+' mm':'Pending'],['Weld method',fit(t.weldMethod||'Pending',23)],['WPS',fit(t.wps||'Pending',23)]],24,13);
    side(831,'04   INTERFACE REVIEW');
    notes(1270,884,['01   Secondary steel and exterior works','       are illustrative where shown.','02   Level is displayed only if entered.','03   Verify all supports, foundations,','       anchorage, piping loads, operating','       limits and clearances separately.'],14,21);
    return a.finish();
  }

  function access(t){
    const {D,H,stair,g}=t,tower=stair==='tower',K=g.k*1000;
    const wrapLength=rad(100)*(D/2+.66*K),wrapCount=Math.min(220,Math.max(8,Math.round(H/(.18*K))));
    const steps=tower?g.steps:wrapCount,YS=886;
    const s=stair?factor(332,650,tower?4.9*K:wrapLength,H+1.1*K):factor(350,650,D,H);
    const x=tower?309+1.6*s*K/2:310,k=K*s,b=YS,Y=b-s*H;
    const left=tower?x-3.2*k:x-(stair?wrapLength:D)*s/2;
    const right=tower?x+1.37*k:2*x-left;
    const a=page(t,'AC-901','Stair access and landing study',s,tower?x:left,b,true);
    const {line,poly,rect,circle,text,center,caption,dim,side,sideTable,notes}=a;
    caption(58,125,tower?'01   STAIR TOWER  /  RADIAL ELEVATION':stair?'01   DEVELOPED ACCESS PATH':'01   ACCESS REQUIREMENTS',tower?'Bridge to tank at left   •   schematic rails and bracing':stair?'Unrolled at stair centre radius   •   indicative pitch only':'Access withheld   •   nominal shell datum');
    if(tower){
      rect(left-.09*k,Y,.09*k,b-Y,'OUTLINE','#e0e8eb');
      helicalElevation(a,t,x,b,s*1000);
      if(t.showSite)rect(x-1.6*k,b+.04*k,3.2*k,.26*k,'PAVING','#e2e8ee');
      for(let j=0;j<=g.F;j++){
        const yy=b-j*(b-Y)/g.F;
        if((b-Y)/g.F>25||j===0||j===g.F){
          line(right+3,yy,right+41,yy,'GUIDE');
          text(right+45,yy+4,j?'L'+pad(j):'±0',12,'start','DIM',700);
        }
      }
      if(k>21)dim(left,x,b+12,950,fmt(g.towerOffset*1000)+'   C/L');
    }else if(stair){
      const dh=(b-Y)/steps,dx=(right-left)/steps;
      for(let i=0;i<steps;i++){
        const X=left+i*dx,v=b-i*dh;
        poly([[X,v],[X,v-dh],[X+dx,v-dh]],'ACCESS');
        if(i%Math.max(1,Math.round(steps/15))===0)line(X,v,X,v-1.1*k,'RAIL');
      }
      for(const of of [-.08,.58,1.1])line(left,b-of*k,right,Y-of*k,of<0?'PART':'RAIL');
      line(right,Y,right,Y-1.1*k,'RAIL');
      if(right-left>70)dim(left,right,b,950,fmt(wrapLength)+'   TRAVEL ARC');
    }else{
      rect(left,Y,right-left,b-Y,'OUTLINE');
      for(let i=1;i<t.n;i++)line(left,b-(b-Y)*i/t.n,right,b-(b-Y)*i/t.n,'SEAM');
      if(right-left>85)dim(left,right,b,950,'Ø '+fmt(D));
      line(x,Y-18,x,b+18,'AXIS');
    }
    if(b-Y>39)dim(Y,b,left-6,left-43,fmt(H),true);
    center(310,994,stair?'Schematic access geometry. Verify all dimensions.':'No access arrangement specified.',13,'LIC',600);
    line(560,106,560,1012,'GUIDE');
    if(!stair){
      caption(588,125,'02   OPEN ACCESS DECISIONS','No stair dimensions, materials or component counts assigned');
      a.table(588,180,[170,450],[['Topic','Information needed'],['Route','Entry azimuth, obstructions, landings and egress'],['Interface','Structural attachments, imposed loads and movement'],['Protection','Handrails, edge protection and maintenance clearance'],['Civil works','Survey, supports, drainage and foundations'],['Approval','Responsible designer, applicable standard and edition']],45);
      caption(588,500,'03   TANK COORDINATION PLAN','Unassigned shell perimeter   /   NTS');
      circle(878,748,169,'OUTLINE');a.cross(878,748,193);a.north(1141,659);
      for(const it of t.items)circle(...mid(878,748,169,it.rad),6,'PART','#fff');
      center(878,989,'See NZ-501 to check adjacent openings.',14,'DIM',600);
      side(109,'01   ACCESS SELECTION');
      notes(1270,172,['No access geometry generated.','','Only the reference envelope is shown.','Supply an authorised access layout','or choose an illustrative study in the','design options.','','Confirm route, safety requirements and','all interfaces before assigning access.'],14,22);
      return a.finish();
    }
    line(884,104,884,519,'GUIDE');line(582,533,1218,533,'GUIDE');
    caption(583,126,'02   PLAN  /  NTS',tower?'One flight and landing':'Clockwise azimuth datum');
    if(tower){
      const ux=733,uy=330,scale=84/g.k;
      radialBox(a,ux,uy,g.A+180,1.0*g.k*scale,1.87*g.k*scale,g.bridgeWidth*scale,'ACCESS','#f0f5e8');
      towerPlan(a,t,ux,uy,scale,true);
      a.north(621,236);
      center(734,500,'Treads 01–17 ascending clockwise',13,'DIM',600);
    }else{
      const ux=718,uy=327,r=86;
      circle(ux,uy,r,'OUTLINE');a.cross(ux,uy,r+22);a.north(613,236);
      wrapPlan(a,t,ux,uy,r,r/(D/2)*K);
      for(const ang of [20,130])line(ux,uy,...at(ux,uy,r+35,ang),'DIM');
      center(734,500,'Start 130°   /   top 30°   /   landing 20°',13,'DIM',600);
    }
    caption(907,126,'03   GUARD PROFILE  /  NTS','Edge protection study only');
    for(const X of [958,1112])rect(X-3,222,6,177,'ACCESS','#cfe7e1');
    for(const yy of [222,310])rect(943,yy,181,6,'RAIL','#fff3d0');
    hatch(a,938,403,198,19,13);rect(938,381,198,22,'PART','#e5edf1');
    dim(222,403,1137,1172,fmt(g.guard*1000),true);
    center(1062,463,'Rail profile, posts and connections',13,'LIC');
    center(1062,484,'subject to engineering review',13,'LIC');
    caption(584,574,tower?'04   BRIDGE AT ROOF EDGE  /  NTS':'04   LANDING AT ROOF EDGE  /  NTS','Diagrammatic connections and support study');
    line(899,601,899,1009,'GUIDE');
    rect(629,793,13,163,'OUTLINE','#e0ebee');
    line(580,789,633,793,'PART');rect(642,793,199,14,'ACCESS','#e9f0ec');
    for(const cut of [0,1,2])line(651+cut*90,793,651+cut*90,704,'RAIL');
    for(const of of [704,746])line(651,of,831,of,'RAIL');
    line(642,908,790,807,'ACCESS');line(642,917,803,807,'ACCESS');
    a.call(714,857,781,902,866,'SEAT');
    a.call(633,867,605,851,573,'SHELL');
    dim(642,841,703,671,tower?fmt(1000*g.bridgeRun)+'   RUN':'RIM PLATFORM');
    center(732,988,'Verify shell forces and local reinforcement.',13,'LIC');
    caption(924,574,'05   TREAD STUDY  /  NTS','Equal division of the model rise');
    for(let i=0;i<3;i++){
      const X=948+72*i,Y=838-i*58;
      hatch(a,X,Y,72,11,10);
      if(i<2)line(X+72,Y,X+72,Y-58,'HIDDEN');
    }
    line(949,874,1169,697,'ACCESS');line(949,882,1169,705,'ACCESS');
    dim(722,780,1166,1196,fmt(H/steps),true);
    center(1060,931,tower?'Angular pitch   '+fmt(300/g.treads,3)+'°':'Centre arc per tread   '+fmt(wrapLength/steps,2),14,'DIM',600);
    center(1060,964,'Confirm going and clear width.',13,'LIC');
    side(108,'01   ACCESS STUDY');
    sideTable(137,[193,172],[['Parameter','Model value'],['Type',tower?'Spiral tower':'Shell wrap'],['Height',fmt(H)],['Study steps',steps],['Rise per step',fmt(H/steps,2)],['Tread radial span',tower?fmt(1000*(g.outerR-g.innerR)):fmt(K)],['Stair axis',tower?g.A+'° from north':'Shell centre'],['Top transfer',tower?fmt(g.bridgeWidth*1000)+' wide':'Rim landing']],26);
    side(368,'02   '+(tower?'FLIGHT SCHEDULE':'DEVELOPED ROUTE'));
    const entries=tower?Array.from({length:g.F},(_,j)=>['L'+pad(j+1),g.treads,'+'+fmt(H*(j+1)/g.F)]):
      [['Start','130°','±0'],['Midpoint','80°','+'+fmt(H/2)],['Top','30°','+'+fmt(H)],['Landing','20°','+'+fmt(H)]];
    sideTable(397,[119,97,149],[[tower?'Landing':'Location',tower?'Steps':'Azimuth','Elevation / mm'],...entries],24);
    const y=Math.max(587,397+(entries.length+1)*24+24);
    side(y,'03   DESIGN REVIEW');
    notes(1270,y+55,['01   Layout dimensions describe the','       display model only. Verify stair rise,','       going, access width and fall protection.','','02   Review headroom, rescue routes,','       bracing, attachment loads and wind.','','03   Check every opening for interference','       with stairs, platforms and pipework.','','04   No steel sections, fixing sizes,','       foundation or compliance inferred.'],14,20);
    return a.finish();
  }

  function supplement(t,i){
    const names=[['NP-502','Connection orientation and bores'],['AG-602','Anchors and shell stiffening'],['PL-702','Piping and service interfaces'],['CF-802','Foundation load interface'],['MT-902','Shell blanks and plate register']];
    const a=page(t,...names[i],1,0,1032,false),{circle,line,text,center,rect,side,sideTable,header,table,notes}=a;
    const d=v=>v>0?fmt(v,2):'Pending',x=390,y=505,r=277;
    side(116,'DESIGN INPUTS   /   mm');
    sideTable(145,[170,195],[['Item','Recorded / study'],['Envelope OD',fmt(t.D)],['Height',fmt(t.H)],['Grade',fit(t.material||'Pending',21)],['Roof form',t.roof],['Shell courses',t.div?t.n:'Pending'],['Plate count',t.div?t.p*t.n:'Pending'],['Bottom',d(t.bottom)],['Roof',d(t.roofMm)],['Annulus width',d(1000*t.annular)]],32,14);
    side(515,'HOLD POINTS');
    const checks=[['Verify flange class and rating','Check weld and edge spacing','Confirm branch loads and pads'],['Confirm bolt circle and uplift','Verify chair, weld and concrete','Check wind and vacuum cases'],['Review flow and pressure loss','Check support spans and routing','Confirm filter and vent capacity'],['Confirm soil and bearing limits','Obtain foundation design loads','Check differential settlement'],['Confirm thickness and heat IDs','Verify trim and rolling allowances','Review kerf and cutting direction']][i];
    notes(1268,585,checks,15,36);notes(1268,800,['Schematic / no fabrication release','Dimensions govern over graphics','Confirm every illustrative feature'],14,28);
    if(i===0||i===3){
      circle(x,y,r,'OUTLINE');circle(x,y,r-6,'FINE');line(75,y,708,y,'AXIS');line(x,190,x,820,'AXIS');a.north(85,185);
      if(i===0){
        for(const [j,v] of t.items.entries()){
          const [u,w]=mid(x,y,r,v.rad),[e,f]=mid(x,y,r+49,v.rad);
          line(x,y,u,w,'GUIDE');line(u,w,e,f,'PIPE');circle(u,w,7,'PIPE','#e1f5f4');center(e,f-3,String(j+1),15,'TEXT',700)
        }
        header(740,191,470,'NOZZLE DATA   /   AZIMUTH CLOCKWISE FROM NORTH');
        table(740,220,[45,135,73,83,65,69],[['Ref','Tag','Deg','EL','OD','ID'],...t.items.map((v,j)=>[j+1,fit(v.tag,15),fmt(v.angle),fmt(v.z*1000),fmt(v.od),v.wall?fmt(v.od-2*v.wall):'TBC'])],36,13);
        text(740,755,t.items.length?'See NZ-501 for neck sections.':'No recorded openings.',16)
      }else{
        circle(x,y,r+23,'GUIDE');circle(x,y,r-25,'HIDDEN');
        header(751,190,430,'TYPICAL RINGWALL INTERFACE');
        rect(851,476,210,255,'OUTLINE','#e8eef2');rect(770,466,343,10);rect(950,265,10,201);
        for(let j=0;j<8;j++)line(856,510+j*26,935,480+j*26,'SHADE');
        line(725,732,1186,732,'SITE');a.call(956,360,1040,305,1170,'Shell');a.call(905,470,849,406,737,'Floor');
        notes(750,790,['Contact pressure = vertical load / bearing area','Add wind, seismic and eccentricity separately','Concrete dimensions and soil data pending'],15,27)
      }
      center(x,902,'Ø '+fmt(t.D)+' mm   /   PLAN',19,'DIM')
    }
    if(i===1){
      rect(125,248,570,480);for(let k=1;k<t.n;k++)line(125,728-480*k/t.n,695,728-480*k/t.n,'SEAM');
      rect(100,728,620,34,'SITE','#edf2f5');line(410,200,410,804,'AXIS');rect(120,232,580,16,'RING');
      center(410,177,'TOP RING   /   SECTION PENDING',17);center(410,839,'Ø '+fmt(t.D)+'   /   SHELL HEIGHT '+fmt(t.H),18);
      header(755,190,440,'TYPICAL CHAIR   /   DETAIL STUDY');
      rect(858,294,15,375);rect(795,669,360,116,'SITE');rect(873,448,203,14);line(1080,668,873,462);rect(982,418,18,330);rect(970,425,42,23);a.call(990,549,1070,521,1182,'Bolt');a.call(862,376,787,339,739,'Shell');
      notes(758,840,['Chair and ring shown for orientation only.','Use Calculation Centre for load screening.'],16,28)
    }
    if(i===2){
      header(72,130,1125,'SERVICE CONNECTIONS   /   SYMBOLIC ROUTING ONLY');
      table(72,174,[150,216,135,156,175,293],[['Tag','Service','OD (mm)','Wall (mm)','Bore (mm)','Material'],...t.items.map((v,k)=>[fit(v.tag,14),fit(t.nozzles[k].service||'Pending',23),fmt(v.od),d(v.wall),v.wall?fmt(v.od-2*v.wall):'Pending',fit(t.pipeMaterial||'Pending',26)])],31,14);
      rect(155,658,200,213);line(355,821,1100,821,'PIPE');circle(544,821,29,'PIPE');a.poly([[665,795],[735,847],[735,795],[665,847]],'PART',true);rect(850,790,103,62);line(850,852,953,790);center(255,760,'TANK',18);center(544,757,'Meter',16);center(700,757,'Valve',16);center(902,757,'Filter',16);text(123,951,'Filter study    /    '+fit(t.filterSpec||'Awaiting process specification',75),17)
    }
    if(i===4){
      const L=t.C/t.p,h=t.H/t.n;header(72,138,1124,'NOMINAL DEVELOPMENT   /   VERIFY NEUTRAL DIAMETER, SEAMS AND TRIM');
      if(t.div){
        for(let col=0;col<3;col++){
          const data=t.walls.slice(col*20,col*20+20);if(!data.length)break;
          table(72+col*378,201,[67,64,80,87,62],[['Course','Qty','H','Arc','mm'],...data.map((v,k)=>[pad(col*20+k+1),t.p,fmt(h),fmt(L),v?fmt(v):'TBC'])],25,13)
        }
        rect(106,797,1042,145,'OUTLINE','#f1f7f9');for(let j=1;j<Math.min(10,t.p);j++)line(106+j*1042/Math.min(10,t.p),797,106+j*1042/Math.min(10,t.p),942,'SEAM');
        center(627,868,'COURSE STRIP    /    FIRST '+Math.min(10,t.p)+' BLANKS   /   NTS',17,'DIM',700);center(627,987,'Total circumferential length per course  '+fmt(t.C)+' mm',17)
      }else text(84,250,'Specify course and plate counts in Design inputs to generate the register.',19)
    }
    return a.finish()
  }

  function generate(spec){
    const D=num(spec.D)*1000,H=num(spec.H)*1000;
    if(!(D>0&&H>0&&D<=200000&&H<=100000))throw new RangeError('Valid tank diameter and shell height are required.');
    const validate=(v,min,max,key,whole=false)=>{
      if(v==null||v==='')return;
      if(!Number.isFinite(+v)||+v<min||+v>max||(whole&&!Number.isInteger(+v)))throw new RangeError('Invalid '+key+' for drawing.');
    };
    validate(spec.count,0,60,'course count',true);
    validate(spec.plates,0,100,'plate count',true);
    validate(spec.annular,0,D/2000-.0000001,'annular width');
    validate(spec.level,0,H/1000,'liquid level');
    if(spec.roof==='cone')validate(spec.rise,0,50,'roof rise');
    if(spec.nozzles?.length>12)throw new RangeError('A sheet supports up to 12 connections.');
    const div=num(spec.count)>0&&num(spec.plates)>0;
    const n=div?+spec.count:1;
    const p=div?+spec.plates:1;
    const roofType=['flat','open','cone'].includes(spec.roof)?spec.roof:'unknown';
    const items=(spec.nozzles||[]).map((v,i)=>{
      const angle=((num(v.angle)%360)+360)%360;
      return {angle,rad:angle*TAU/360,tag:clean(v.tag,28)||'N'+(i+1),z:num(v.z),od:num(v.od),wall:num(v.wall)};
    }).filter(v=>v.od>0&&v.z>=0&&v.z*1000<=H);
    const walls=String(spec.thickness||'').split(',').map(v=>num(v.trim()));
    const t={...spec,D,H,C:Math.PI*D,Z:roofType==='cone'?num(spec.rise)*1000:0,
      roof:roofType,closed:roofType==='cone'||roofType==='flat',div,n,p,items,
      tag:clean(spec.tag),material:clean(spec.material),annular:num(spec.annular),
      floorWidth:num(spec.floorWidth),floorLength:num(spec.floorLength),
      level:spec.level==null||spec.level===''?null:num(spec.level),
      walls:walls.length===1?Array(n).fill(walls[0]):walls};
    t.g=siteLayout(spec,D/2000,H/1000);
    t.showSite=!!(t.illustrative&&spec.siteView!==false);
    t.stair=t.illustrative&&t.access?(spec.accessType==='wrap'?'wrap':'tower'):'';
    return [arrangement,shell,bottom,roof,nozzle,weld,sitePlan,section,access].map(fn=>fn(t)).concat([0,1,2,3,4].map(i=>supplement(t,i)));
  }
  host.Sheets61={generate,floor};
})(typeof window==='undefined'?globalThis:window);
