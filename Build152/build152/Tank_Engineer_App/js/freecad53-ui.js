(function(root){'use strict';
root.TankFreeCAD=function(ctx){
const C=root.TankFreeCADCore,$=id=>document.getElementById(id),E=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
let latest=null,owner=null;
const linked=DesignTools62(ctx);
function assembly(b){
 return '<section class="card"><h2>FreeCAD · active design assembly</h2>'+
  linked.summary([['Job',b.p.tag],['Diameter',b.spec.D+' m'],['Shell height',b.spec.H+' m'],['Entered roof',b.p.roofType]])+
  linked.warning(b)+'<p>Download the same assembly as the 3D workspace. The macro produces a new FreeCAD document. Missing thicknesses remain surfaces. Review illustrative accessories and connection locations independently. Rerun after changing the saved job.</p>'+
  '<div class="studio-links"><button class="primary" id="fc_job_macro">Download assembly FCMacro</button><button id="fc_job_csv">Job material CSV</button><button id="fc_job_json">Assembly inputs JSON</button></div>'+
  linked.links('3D Workspace','Technical Drawings','Material Takeoff')+
  '<details><summary>Plate, pipe and welding references</summary>'+linked.stock(b)+linked.pipe(b)+
  '<p>The macro uses separate floor and annular thicknesses. It records the entered pipe material, weld method and filters as references. Filter geometry, piping routes and weld sizing require separate design.</p>'+
  linked.schedules(b,'Material summary','Piping and welding')+'</details>'+
  '<p id="fc_job_status" role="status"></p></section>';
}
function bindAssembly(b){
 linked.bind(b);
 const current=linked.guard(b);
 const route=(id,ext,mime,make)=>{$('fc_job_'+id).onclick=()=>{
  try{linked.file(make(current()),'assembly.'+ext,mime);$('fc_job_status').textContent='Prepared the selected assembly file.'}
  catch(e){$('fc_job_status').textContent=e.message}
 }};
 route('macro','FCMacro','text/plain',job=>Cad61.macro(job.spec));
 route('csv','csv','text/csv',job=>Rev61.csv(job.tables['Material takeoff']));
 route('json','json','application/json',job=>JSON.stringify({geometry:job.spec,materialSummary:job.materialSummary,pipingAndWelding:job.tables['Piping and welding'],illustrative:job.assumed,flags:job.flags,scope:'Concept only. Requires engineering review.'},null,2));
 const p=b.p;
 const values={tag:p.tag,diameter:p.diameter,height:p.height,count:p.count,plates:p.plates,
  thickness:p.thickness,bottom:p.bottom,roof:p.roofType==='Unknown'?null:p.roof,rise:p.roofType==='Flat roof'?0:p.roofType==='Cone roof'?p.rise:null,density:p.density,
  nozzles:p.nozzles?b.spec.nozzles.map(n=>[n.tag,n.z,n.angle,n.od,n.wall??''].join(',')).join('\n'):''};
 for(const [key,val] of Object.entries(values))$('fc_'+key).value=val??'';
}
const tab='FreeCAD Engineering Centre';
const links=['3D Workspace','Technical Drawings','Drawing Revisions','Material Takeoff','Nozzles','Engineering Studio','Settlement','UT / Thickness','Floor / MFL','Professional CAD Exchange','Licensed Standards','AI Home'];
function view(){const b=linked.active();let t=ctx.tank()||{},cs=ctx.state().shellCourses.filter(c=>c.tankId===t.id);return '<div id="fc66-centre"></div>'+(b?assembly(b):'')+'<div class="studio-warning">Concept CAD only. FreeCAD is a separately installed desktop application. No certified design, FEA result, plate nesting or shell opening is generated. Confirm dimensions and thicknesses against approved records.</div><section class="card"><h2>'+(b?'Separate manual model builder':'FreeCAD model builder')+'</h2>'+(b?'<p>Only entered dimensions are prefilled below. Complete missing values to test a separate closed-roof model with solid walls. The manual model uses one bottom disc with no annular split. For separate ring thickness and piping records use the job assembly above. These changes stay in this form. The job assembly above remains unchanged.</p>':'')+'<p>Export a locally generated macro. Open it in FreeCAD and run it to create an editable tank assembly. No data is sent to FreeCAD.org.</p><div class="grid2">'+[['tag','Tank reference',t.tankNumber||''],['diameter','Diameter (m)',t.diameterM??''],['height','Shell height (m)',t.shellHeightM??''],['count','Equal-height course count',cs.length||''],['thickness','Course thicknesses (mm, comma-separated)',''],['plates','Plates per course (estimate)',''],['bottom','Bottom thickness (mm)',''],['roof','Roof thickness (mm)',''],['rise','Roof rise (m; 0 flat)',''],['density','Material density (kg/m³)','']].map(([id,label,val])=>'<label>'+label+'<input id="fc_'+id+'" value="'+E(val)+'"></label>').join('')+'</div><label>Nozzle envelopes (optional, one per line: tag, elevation m, angle degrees, OD mm, wall mm)<textarea id="fc_nozzles" placeholder="N1, 2, 0, 200, 8"></textarea></label><label><input type="checkbox" id="fc_confirm"> I have checked the entered dimensions. This is a concept, not a fabrication drawing.</label><div class="studio-links"><button id="fc_build">Prepare FreeCAD model</button><button id="fc_macro" disabled>Download FCMacro</button><button id="fc_csv" disabled>Material / plate CSV</button><button id="fc_json" disabled>CAD job JSON</button></div><div id="fc_status" role="status"></div><div id="fc_results"></div></section><section class="card"><h2>Desktop workflow</h2><ol><li>Install a compatible version of <a href="https://www.freecad.org/download/" target="_blank" rel="noopener noreferrer">FreeCAD</a> on Windows or Mac (current builds require macOS 12+).</li><li>Transfer the FCMacro from your phone if necessary. Review its text; use FreeCAD Macro → Macros → execute your downloaded file.</li><li>Save the editable assembly as FCStd. Select intended components and use File → Export for STEP, IGES, STL or other installed formats.</li><li>A preliminary TechDraw plan/elevation page is attempted if the installed workbench and template are available. Add verified dimensions and title block manually. Use TechDraw for dimensioned sheets, FEM for independently defined loads/mesh/materials and Draft/Part tools for detailed fabrication. These are manual workflows, not automated outputs.</li></ol><a href="https://www.freecad.org/features/" target="_blank" rel="noopener noreferrer">FreeCAD features and workbenches</a></section><section class="card"><h2>Connected engineering tools</h2><p>Use existing validated workspaces for calculations, inspections, drawings and revisions. No automatic round-trip model synchronisation.</p><div class="studio-links">'+links.map(n=>'<button data-fc-go="'+E(n)+'">'+E(n)+'</button>').join('')+'</div><h3>FEA / fabrication review checklist</h3><ul><li>Confirm actual course heights and roof type; equal-height course geometry is a concept.</li><li>Verify material grade, load combinations, boundary conditions, welds and mesh convergence independently.</li><li>Define openings, flanges, reinforcement, supports, floating roof and plate allowances in CAD before fabrication.</li><li>Review corrosion and settlement records; do not use concept geometry as inspection acceptance.</li></ul></section>'}
function bind(){
 const b=linked.active(),current=b?linked.guard(b):()=>null;
 if(b){
   bindAssembly(b);
   root.FreeCAD66?.mount($('fc66-centre'),b,ctx.download,()=>!!current())
 }else root.Transfer66?.welcome($('fc66-centre'));
 latest=null;owner=ctx.tank()?.id;let ids=['tag','diameter','height','count','thickness','plates','bottom','roof','rise','density','nozzles'];function enable(on){for(let k of ['macro','csv','json'])$('fc_'+k).disabled=!on}function reset(){latest=null;enable(false);$('fc_results').innerHTML='';$('fc_status').textContent='Inputs changed — prepare again.'}for(let k of ids)$('fc_'+k).oninput=reset;$('fc_confirm').onchange=reset;
$('fc_build').onclick=()=>{try{current();if(!$('fc_confirm').checked)throw Error('Confirm concept dimensions first.');let j=C.job(Object.fromEntries(ids.map(k=>[k,$('fc_'+k).value])));latest=j;let rows=C.materials(j);$('fc_results').innerHTML='<h3>Concept material estimate</h3><p>Roof mass uses ideal sloped surface area × entered thickness; excludes holes, welds, flanges, scrap and supports. The cone CAD solid is a tapered concept, not constant plate thickness. No forming or nesting allowance.</p><div style="overflow:auto"><table><thead><tr><th>Component</th><th>Qty</th><th>Length mm</th><th>Width mm</th><th>Thickness mm</th><th>kg</th></tr></thead><tbody>'+rows.map(r=>'<tr>'+Object.values(r).map(v=>'<td>'+E(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';$('fc_status').textContent='Validated inputs; export ready. Geometry will be generated in FreeCAD.';enable(true);
 if(root.FreeCAD66){
   const fd=$('fc_results'),target=document.createElement('div');target.id='fc66-manual';fd.prepend(target);
   const raw=Object.fromEntries(ids.map(k=>[k,$('fc_'+k).value]));
   try{
     const trial=Rev61.build({...raw,tag:j.tag,illustrative:false,access:false,siteView:false,annular:0,roofType:j.rise>0?'Cone roof':'Flat roof'},{sheets:false});
     root.FreeCAD66.mount(target,trial,ctx.download,()=>latest===j&&owner===ctx.tank()?.id&&(!b||!!current()))
   }catch(error){target.textContent='Use the manual macro for this layout. The coordinated engine requires a smaller or revised nozzle register. '+error.message}
 }
 }catch(err){latest=null;enable(false);$('fc_status').textContent=err.message;$('fc_results').innerHTML=''}};
function out(type){try{current()}catch(e){$('fc_status').textContent=e.message;enable(false);return}if(!latest||owner!==ctx.tank()?.id)return;let j=latest;ctx.download(type==='macro'?C.macro(j):type==='csv'?C.csv(C.materials(j)):JSON.stringify(j,null,2),j.tag+'_concept.'+({macro:'FCMacro',csv:'csv',json:'json'}[type]),type==='csv'?'text/csv':type==='json'?'application/json':'text/plain')}
for(let k of ['macro','csv','json'])$('fc_'+k).onclick=()=>out(k);document.querySelectorAll('[data-fc-go]').forEach(b=>b.onclick=()=>ctx.go(b.dataset.fcGo))}
return {tabs:[tab],views:{[tab]:view},bind};
};
})(globalThis);
