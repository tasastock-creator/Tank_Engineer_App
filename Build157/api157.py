exec(open('guard157.py').read().split("edit('let events")[0])
patch('lab110','const plus=[',"""const plus=[
['650 · 14th §5.10.4.4 · rafter layout','radius157 Rafter ring radius m|count157 Equally spaced rafters|fy157 Specified roof yield MPa|load157 Governing uniform load kPa|loss157 Roof CA mm'],
['653 · 5th A4 §4.2.3 · floating roof','floating157 Floating roof type|defect157 Crack, puncture or through hole|pit157 Minimum remaining at pit mm|rate157 Reviewed penetration rate mm/year|years157 Years to next internal inspection'],
['2000 · 7th §5.3.3 · manhole cover','lift157 Full lift at evaluation pressure|theory157 Reviewed theoretical flow per §5.3.2.2.1 Nm³/h|need157 Required flow on same basis Nm³/h'],""")
patch('lab110','const options={',"""const options={floating157:{'':'Choose roof',internal:'Internal',external:'External'},defect157:{'':'Survey unknown',yes:'Found',no:'None found'},lift157:{'':'Unknown',yes:'Confirmed full lift',no:'Partial lift'},""")
patch('analysis74',' if(x.type156||',""" if([x.radius157,x.count157,x.fy157,x.load157,x.loss157].some(v=>v!=null)){
  if(standard&&x.edition==='14'&&p.roofType==='Cone roof'&&!x.deck&&x.type156==='supported'&&x.radius157>0&&2*x.radius157<=D&&x.count157>=3&&Number.isInteger(x.count157)&&x.fy157>0&&x.load157>0&&has(x.loss157)&&p.roof>x.loss157){
   const perimeter=2000*pi*x.radius157, k=Math.sqrt(1500*x.fy157/x.load157), max=Math.min(2100,(p.roof-x.loss157)*k),span=perimeter/x.count157;
   add('Rafter ring spacing','§5.10.4.4 · circumference / count vs min(2100 mm, net gauge × √(1500 Fy / p)). Minimum count by spacing only. Check all rings and members.',fmt(span)+' / '+fmt(max)+' mm · minimum '+Math.ceil(perimeter/max),span>max?'Shortfall':'Screen only');
   if(span<=2100)check('Rafter ring plate','§§5.10.2.2 and 5.10.4.4 · max(5, span / √(1500 Fy / p)) + CA. Spacing case only.',p.roof,Math.max(5,span/k)+x.loss157,'mm');
   if([x.ca118,x.ca156].some(v=>v!=null&&v!==x.loss157))miss('Rafter ring conflict','Reconcile roof allowances across studies before use.')
  }else miss('Rafter ring inputs','Confirm supported fixed cone under 14th edition in supported plate inputs, integer count, ring radius within shell, positive yield and loading, and net plate thickness.')
 }
 if(x.floating157||x.defect157||[x.pit157,x.rate157,x.years157].some(v=>v!=null)){
  if(x.defect157==='yes'||x.pit157===0)add('653 floating damage','§4.2.3.1 · crack, puncture or through hole','Repair or replacement review','Shortfall');
  if(['internal','external'].includes(x.floating157)&&['yes','no'].includes(x.defect157)&&has(x.pit157,x.rate157)&&x.years157>0){
   const left=x.pit157-x.rate157*x.years157;
   add('653 floating projection','§4.2.3.2 · assumed constant rate projection to next inspection. Review local acceleration, uncertainty and supports. See API 650 Annex '+(x.floating157==='external'?'C':'H')+'.',fmt(left,5)+' mm projected · '+(left<=0?'through-pitting risk':'evaluate inspection interval'),left<=0||x.defect157==='yes'?'Shortfall':'Review')
  }else miss('653 floating survey','Supply type, damage survey, pit ligament, penetration rate and interval.')
 }
 if(x.lift157||x.theory157!=null||x.need157!=null){
  if(x.lift157==='yes'&&x.theory157>0&&x.need157>0)check('2000 full lift capacity','§5.3.3 · 0.5 × reviewed theoretical manhole flow. Verify pressure, gas, temperature and reference conditions separately.',.5*x.theory157,x.need157,'Nm³/h');
  else miss('2000 full lift basis','Confirm full lift, independently calculated theoretical flow and required duty at common conditions.')
 }
 if(x.type156||""")
patch('centre74','const direct=[',"""const direct=[[/Rafter ring/i,'ring157'],[/653 floating/i,'float157'],[/2000 full lift/i,'lift157'],""")
patch('design119','const fields={',"""const fields={ring157:[143,'§5.10.4.4 · rafter layout',14],float157:[23,'§4.2.3 · floating roof',65305],lift157:[42,'§5.3.3 · manhole cover',200007],""")
