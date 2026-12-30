exec(open("change156.py").read().split("edit('function difference154'")[0])
edit("'arc','pair','div'","'arc','pair','div','extend156','ds','series'")
patch('lab110','const plus=[',"""const plus=[
['650 · 14th §5.10.2.2 · supported cone plate','type156 Roof support|calc156 Reviewed structural minimum mm|ca156 Roof corrosion allowance mm'],
['653 · 5th A4 §4.2.1.2 · roof survey margin','unc156 Absolute uncertainty of lowest area mean mm'],
['2000 · 7th §5.4.3 · vent test plateau','vent156 Test type|flowA156 Initial flow m³/h|flowB156 Increased flow m³/h|pa156 Initial gauge magnitude kPa|pb156 Final gauge magnitude kPa'],""")
patch('lab110','const options={',"""const options={type156:{'':'Choose support',supported:'Supported cone · SI plate',other:'Other'},vent156:{'':'Unconfirmed',pressure:'Direct pressure',vacuum:'Direct vacuum',pilot:'Pilot operated'},""")
patch('analysis74',' if(x.ground155!=null',""" if(x.type156||x.calc156!=null||x.ca156!=null){
  if(standard&&x.edition==='14'&&x.type156==='supported'&&p.roofType==='Cone roof'&&!x.deck&&p.rise>0&&x.calc156>0&&has(x.ca156)&&p.roof>0)
   check('Supported plate minimum','§5.10.2.2 · max(5, reviewed structural thickness) + roof CA. Check §5.10.4.4, load combinations and frangibility separately.',p.roof,Math.max(5,x.calc156)+x.ca156,'mm');
  else miss('Supported plate basis','Confirm supported fixed cone, standard 14th edition, SI plate, reviewed structural minimum and CA.')
 }
 if(x.unc156!=null){
  if(has(x.unc156,x.avg118)&&['yes','no'].includes(x.holeRoof118)){
   const margin=x.avg118-x.unc156-2.2;
   add('653 survey margin','§4.2.1.2 · lowest 250 × 250 mm mean minus supplied uncertainty minus 2.2 mm. Uncertainty deduction is a study assumption. Through holes override margin.',fmt(margin,5)+' mm',x.holeRoof118==='yes'||x.avg118<2.2?'Shortfall':margin<0?'Recheck measurements':'Review')
  }else miss('653 survey evidence','Enter lowest area mean, nonnegative uncertainty and through-hole survey.')
 }
 if(x.vent156||[x.flowA156,x.flowB156,x.pa156,x.pb156].some(v=>v!=null)){
  if(x.vent156==='pilot')miss('2000 plateau exception','§5.4.3 · pilot operated device requires separate ISO 4126-4 assessment.')
  else if(['pressure','vacuum'].includes(x.vent156)&&has(x.flowA156,x.flowB156,x.pa156,x.pb156)&&x.flowB156>x.flowA156&&x.pa156>0){
   const delta=x.pb156-x.pa156;
   add('2000 plateau pair','§5.4.3 · change in gauge magnitude as flow increases. Confirm first plateau with a full bench trace, resolution and §5.4.1 setup.',String(delta)+' kPa · '+(delta>0?'still increasing':delta<0?'magnitude fell, locate first peak':'possible plateau at '+x.pa156+' kPa'),'Review')
  }else miss('2000 plateau basis','Confirm direct device, increasing flows and nonnegative gauge magnitudes.')
 }
 if(x.ground155!=null""")
patch('analysis74','  if(maxLeak&&','  if(x.vent156==="pilot")miss("2000 bench exception","Pilot leakage requires separate ISO 4126-4 assessment.");\n  else if(maxLeak&&')
patch('centre74','const direct=[',"""const direct=[[/Supported plate/i,'plate156'],[/653 survey/i,'survey156'],[/2000 plateau/i,'plateau156'],""")
patch('design119','const fields={',"""const fields={plate156:[140,'§5.10.2.2 · plate minimum',14],survey156:[22,'§4.2.1.2 · roof survey',65305],plateau156:[43,'§5.4.3 · adjusted set',200007],""")
