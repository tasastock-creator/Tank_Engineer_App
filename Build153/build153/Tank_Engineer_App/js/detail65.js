/* Optional R051 shell plate study. Coordinates in the DXF are full-size mm
 * from the left-hand toe of the selected plate, as on SH-201. */
(function(root){
  'use strict';
  const mm=n=>String(+n.toFixed(3));
  const xml=s=>String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'})[x]);
  const tidy=(s,limit=25)=>String(s||'Pending').replace(/[\u0000-\u001f]+/g,' ').slice(0,limit);
  const ascii=s=>String(s).replace(/Ø/g,'D').replace(/°/g,' deg').replace(/²/g,'^2').replace(/×/g,'x').replace(/[^ -~]/g,' ');
  const pad=n=>String(n).padStart(2,'0');
  const register=b=>b.tables['Shell plate register'];
  const angle=a=>((a%360)+360)%360;
  const polar=(x,y,r,a)=>[x+r*Math.sin(a*Math.PI/180),y-r*Math.cos(a*Math.PI/180)];
  function geometry(b,id){
    const s=b.spec,rows=register(b);
    const i=rows.findIndex(r=>r[0]===id)-1;
    if(i<0||!s.count||!s.plates||i>=s.count*s.plates)throw new RangeError('Choose a plate from the current shell register.');
    const course=Math.floor(i/s.plates),plate=i%s.plates;
    const start=(plate+.5*(course%2))*360/s.plates,sweep=360/s.plates;
    const circumference=s.D*Math.PI*1000,w=circumference/s.plates,h=s.H*1000/s.count;
    const z=course*h,t=rows[i+1][5],layout=rows[i+1][6];
    const points=[];
    for(const n of s.nozzles||[]){
      const y=1000*n.z-z,r=+n.od/2;
      const shift=angle(+n.angle-start)*circumference/360;
      // An OD crossing north may intersect the plate on either side of the datum.
      for(const x of [shift,shift-circumference]){
        const dx=Math.max(-x,x-w,0),dy=Math.max(-y,y-h,0);
        if(!(r>0&&Math.hypot(dx,dy)<=r+1e-6))continue;
        points.push({tag:tidy(n.tag,10),x,y,r,edge:x<=r||w-x<=r||y<=r||h-y<=r});
      }
    }
    return {id,w,h,z,t,layout,course,plate,start,sweep,points,area:w*h/1e6};
  }

  function generate(b,id){
    const s=b.spec,g=geometry(b,id),{w,h,z,t,layout,course,plate,start,sweep,points,area}=g;
    // Fit complete neck envelopes, including those beyond the seam. No trim is inferred.
    let xmin=0,ymin=0,xmax=w,ymax=h;
    for(const p of points){
      xmin=Math.min(xmin,p.x-p.r);xmax=Math.max(xmax,p.x+p.r);
      ymin=Math.min(ymin,p.y-p.r);ymax=Math.max(ymax,p.y+p.r);
    }
    const scale=Math.min(955/(xmax-xmin),382/(ymax-ymin)),
      x0=603-(xmin+xmax)*scale/2,y0=388+(ymin+ymax)*scale/2;
    const X=v=>x0+v*scale,Y=v=>y0-v*scale;
    const cols={PLATE:'#143746',DATUM:'#508099',NOTE:'#184466',DIM:'#126e93',NECK:'#05745f',REVIEW:'#aa511c'};
    const dxf=[0,'SECTION',2,'HEADER',9,'$ACADVER',1,'AC1009',9,'$INSUNITS',70,4,0,'ENDSEC',0,'SECTION',2,'TABLES',0,'TABLE',2,'LAYER',70,7];
    for(const [i,key] of ['0',...Object.keys(cols)].entries())dxf.push(0,'LAYER',2,key,70,0,62,[7,7,4,7,5,3,1][i],6,'CONTINUOUS');
    dxf.push(0,'ENDTAB',0,'ENDSEC',0,'SECTION',2,'ENTITIES');
    const CadX=x=>mm((x-x0)/scale),CadY=y=>mm((y0-y)/scale);
    const svg=['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1680 1188" width="1680" height="1188" role="img" aria-label="Shell plate '+xml(id)+'"><rect width="100%" height="100%" fill="white"/><g font-family="Arial,Helvetica,sans-serif">'];
    function line(a,b,c,d,l='NOTE',width=1){
      if(Math.hypot(c-a,d-b)<1e-7)return;
      svg.push('<line x1="'+a+'" y1="'+b+'" x2="'+c+'" y2="'+d+'" stroke="'+cols[l]+'" stroke-width="'+width+'"'+(l==='DATUM'?' stroke-dasharray="12 3 2 3"':'')+'/>');
      dxf.push(0,'LINE',8,l,10,CadX(a),20,CadY(b),30,0,11,CadX(c),21,CadY(d),31,0);
    }
    function rect(x,y,w,h,l='NOTE',fill='none',th=1){
      if(fill!=='none')svg.push('<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'"/>');
      line(x,y,x+w,y,l,th);line(x+w,y,x+w,y+h,l,th);line(x+w,y+h,x,y+h,l,th);line(x,y+h,x,y,l,th);
    }
    function circle(x,y,r,l='NOTE'){
      svg.push('<circle cx="'+x+'" cy="'+y+'" r="'+r+'" stroke="'+cols[l]+'" stroke-width="1.6" fill="none"/>');
      dxf.push(0,'CIRCLE',8,l,10,CadX(x),20,CadY(y),30,0,40,mm(r/scale));
    }
    function txt(x,y,value,size=15,l='NOTE',weight=400,align='start'){
      svg.push('<text x="'+x+'" y="'+y+'" text-anchor="'+align+'" fill="'+cols[l]+'" font-size="'+size+'" font-weight="'+weight+'">'+xml(value)+'</text>');
      dxf.push(0,'TEXT',8,l,10,CadX(x),20,CadY(y),30,0,40,mm(size*.715/scale),1,ascii(value),41,.85);
      if(align!=='start')dxf.push(72,align==='end'?2:1,11,CadX(x),21,CadY(y),31,0);
    }
    function table(x,y,widths,rows,step=29){
      const W=widths.reduce((a,b)=>a+b);
      rows.forEach((row,j)=>{
        const v=y+step*j;
        rect(x,v,W,step,'NOTE',j%2?'white':j?'#f4f8fa':'#e5eef1');
        let u=x;
        row.forEach((s,i)=>{
          if(i)line(u,v,u,v+step);
          txt(u+8,v+step*.5+5,s,14,s==='Review'?'REVIEW':j?'NOTE':'DIM',j?400:700);
          u+=widths[i];
        });
      });
    }
    function tick(x,y){
      line(x-6,y+6,x+6,y-6,'DIM',2);
    }
    const tag=tidy(s.tag||'Concept tank',23);
    rect(23,20,1634,1148);rect(31,28,1618,1132,'PLATE','#fff',2);
    rect(31,28,1618,68,'NOTE','#edf4f5');
    txt(55,71,'PL  /  '+id,25,'DIM',700);
    txt(280,71,'SHELL PLATE   /   DEVELOPED OUTSIDE FACE',24,'PLATE',700);
    txt(1621,57,'PRELIMINARY   /   NOT FOR CONSTRUCTION',18,'REVIEW',700,'end');
    txt(1621,80,layout+' layout   /   engineering review required',14,'REVIEW',400,'end');
    line(1164,96,1164,1040);line(31,1040,1649,1040,'PLATE',2);
    txt(56,133,'01   PLATE ELEVATION   /   mm',17,'PLATE',700);
    txt(56,157,'Origin at lower left. X follows the clockwise arc. Y increases vertically from the course base.',14,'DIM');
    txt(1137,133,'SH-201   /   NZ-501   /   WD-601',15,'DIM',600,'end');
    rect(X(0),Y(h),w*scale,h*scale,'PLATE','#f5f9fa',2.7);
    const xa=X(0),xb=X(w),ya=Y(0),yb=Y(h);
    for(const x of [xa,xb]){line(x,ya+3,x,635,'DIM');tick(x,626)}
    for(const y of [ya,yb]){line(xa-3,y,92,y,'DIM');tick(102,y)}
    line(xa,626,xb,626,'DIM');line(102,ya,102,yb,'DIM');
    txt((xa+xb)/2,617,mm(w)+'  ARC',15,'DIM',600,'middle');
    txt(92,(ya+yb)/2+4,mm(h),13,'DIM',600,'end');
    if(w*scale>250&&h*scale>140&&!points.length){
      txt(603,392,id,26,'PLATE',700,'middle');
      txt(603,420,'OUTSIDE FACE',14,'DIM',600,'middle');
    }
    for(const p of points){
      const x=X(p.x),y=Y(p.y),r=p.r*scale,l=p.edge?'REVIEW':'NECK';
      circle(x,y,r,l);line(x-r-6,y,x+r+6,y,'DATUM');line(x,y-r-6,x,y+r+6,'DATUM');
      const dir=x>895?-1:1,Ytag=y>501?y-26:y+30;
      line(x+dir*r,y,x+dir*(r+15),Ytag,l);
      txt(x+dir*(r+20),Ytag+4,p.tag,13,l,700,dir===1?'start':'end');
    }
    txt(56,672,'Nominal arc = πD / '+s.plates+'     •     Course height = H / '+s.count+'     •     Verify diameter and rolling datum before development.',15,'DIM');
    line(51,693,1142,693);
    txt(56,727,'02   PLATE LOCATION   /   NTS',17,'PLATE',700);
    txt(56,749,'Plan from above   /   clockwise from north',14,'DIM');
    const ox=214,oy=894,r=104;
    circle(ox,oy,r);circle(ox,oy,r-10);
    for(let j=0;j<s.plates;j++){
      const a=start+j*sweep;
      line(...polar(ox,oy,r-10,a),...polar(ox,oy,r+5,a),'PLATE');
    }
    for(let j=0;j<64;j++)line(...polar(ox,oy,r-5,start+j*sweep/64),...polar(ox,oy,r-5,start+(j+1)*sweep/64),'NECK',9);
    for(const a of [start,start+sweep])line(ox,oy,...polar(ox,oy,r+6,a),'DATUM');
    txt(ox,781,'N   0°',14,'DIM',700,'middle');
    txt(ox,899,id,16,'NECK',700,'middle');
    txt(ox,1021,'Highlighted arc identifies this plate.',14,'NECK',600,'middle');
    line(406,711,406,1019);
    txt(429,727,'03   COURSE AND SEAM REFERENCES',17,'PLATE',700);
    const cid='C'+pad(course+1),adj=(j)=>cid+'-P'+pad((j+s.plates)%s.plates+1);
    table(429,754,[186,223,291],[
      ['Boundary','Reference','Nominal datum'],
      ['Start',cid+'-V'+pad(plate+1),mm(start)+'°'],
      ['End',cid+'-V'+pad((plate+1)%s.plates+1),mm(angle(start+sweep))+'°'],
      ['Lower edge',course?'G'+pad(course):'Tank bottom','EL +'+mm(z)],
      ['Upper edge',course+1<s.count?'G'+pad(course+1):'Shell rim','EL +'+mm(z+h)],
      ['Previous / next',adj(plate-1)+' / '+adj(plate+1),'Clockwise sequence']
    ],31);
    txt(429,975,'Alternating courses use a half-pitch stagger. Confirm the seam layout independently.',15);
    txt(429,1003,'Allowances excluded for trim, rolling, edge preparation, weld shrinkage and tolerances.',15,'REVIEW',600);
    txt(1186,134,'04   PLATE SCHEDULE',17,'PLATE',700);
    table(1186,159,[190,249],[
      ['Property','Nominal value'],['Tank',tag],['Plate',id],['Plate grade',tidy(s.material,24)],
      ['Arc length',mm(w)+' mm'],['Height',mm(h)+' mm'],['Thickness',t?mm(+t)+' mm':'Pending'],
      ['Gross area',mm(area)+' m²'],['Course quantity',s.plates],['Layout',layout]
    ]);
    txt(1186,485,'05   NECK OD REFERENCES   /   mm',17,'PLATE',700);
    const rows=points.slice(0,12).map(p=>[p.tag,mm(p.x),mm(p.y),mm(2*p.r),p.edge?'Review':'Inside']);
    table(1186,507,[100,89,89,75,86],[['Tag','X','Y','OD','Edge'],...rows],27);
    if(!points.length)txt(1194,565,'No recorded neck OD intersects this plate.',15);
    if(points.length>12)txt(1194,882,'First 12 shown. Refer to NZ-501.',14,'REVIEW',700);
    txt(1186,918,'OD circles are references only. No cut sizes assigned.',15,'REVIEW',600);
    txt(1186,949,'Review any neck that touches a plate edge.',15);
    txt(1186,975,'Negative offsets refer to adjacent plates.',15);
    txt(1186,1001,'Verify openings, reinforcement and seam clearance.',15);
    for(const x of [413,966,1320,1515])line(x,1040,x,1160);
    txt(55,1094,'TANK ENGINEER PRO',26,'PLATE',700);
    txt(55,1129,'MECHANICAL   /   STORAGE TANKS',15,'DIM',700);
    for(const [x,label,value] of [[438,'DRAWING TITLE','Individual shell plate   /   '+id],[989,'REFERENCE',tag],[1344,'SCALE','NTS   /   mm'],[1535,'APP REV','007']]){
      txt(x,1082,label,14,'DIM',700);txt(x,1123,value,19,'PLATE',600);
    }
    svg.push('</g></svg>');dxf.push(0,'ENDSEC',0,'EOF');
    return {...g,svg:svg.join(''),dxf:dxf.join('\r\n')+'\r\n'};
  }
  function mount(container,b,download){
    const s=b.spec,rows=register(b);
    container.innerHTML='<h3>Individual shell plate</h3>';
    if(!s.count||!s.plates||rows.length<=1){
      container.insertAdjacentHTML('beforeend','<p>Enter the course count and plates per course to generate individual plate drawings.</p>');
      return;
    }
    container.insertAdjacentHTML('beforeend',
      '<p>Choose a plate from SH-201 to review its nominal dimensions, adjacent seams and neck positions. Preliminary only. Allowances excluded.</p>'+
      '<div style="display:flex;gap:8px;align-items:end;flex-wrap:wrap">'+
      '<label>Course<select data-course style="display:block"></select></label>'+
      '<label>Plate<select data-plate style="display:block"></select></label>'+
      '<button type="button" data-svg>Plate SVG</button><button type="button" data-dxf>Plate DXF</button><button type="button" data-csv>Plate schedule CSV</button></div>'+
      '<p data-caption aria-live="polite"></p><div data-preview style="overflow:auto;background:white;border:1px solid #cddbdd"></div>');
    const get=name=>container.querySelector('[data-'+name+']');
    const courses=get('course'),plates=get('plate'),preview=get('preview');
    const list=(n,prefix)=>Array.from({length:n},(_,i)=>'<option value="'+i+'">'+prefix+pad(i+1)+'</option>').join('');
    courses.innerHTML=list(s.count,'C');plates.innerHTML=list(s.plates,'P');
    let current;
    const draw=()=>{
      const index=(+courses.value)*s.plates+(+plates.value)+1;
      current=generate(b,rows[index][0]);
      get('caption').textContent=current.id+'   ·   '+mm(current.w)+' × '+mm(current.h)+' mm   ·   '+(current.t?current.t+' mm thick':'Thickness pending')+'   ·   '+current.layout+' layout';
      preview.innerHTML=current.svg;
      preview.firstElementChild.style.cssText='display:block;width:100%;height:auto;min-width:850px';
    };
    courses.onchange=plates.onchange=draw;
    draw();
    const prefix=tidy(s.tag||'Tank').replace(/[^A-Za-z0-9_-]/g,'_');
    get('svg').onclick=()=>download(current.svg,prefix+'-'+current.id+'.svg','image/svg+xml');
    get('dxf').onclick=()=>download(current.dxf,prefix+'-'+current.id+'.dxf','application/dxf');
    get('csv').onclick=()=>download(root.Rev61.csv(rows),prefix+'-plate-schedule.csv','text/csv;charset=utf-8');
  }
  root.Detail65={mount,generate};
})(globalThis);
