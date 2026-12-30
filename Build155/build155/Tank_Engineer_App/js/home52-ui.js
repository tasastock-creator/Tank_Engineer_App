window.TankHome52=function(ctx){'use strict';
const C=TankHome52Core,$=id=>document.getElementById(id),E=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const D=()=>{let s=ctx.state();if(!s.home52)s.home52={name:'',sessions:[]};return s.home52};
let session=null,epoch=0,active=false,draft=null,attachments=[],editing=false,mode='free',freeProvider='auto',provider='openai',text='',local=true,web=false,filter='',savedOpen=false;
const P59=TankProject59UI(ctx);
const greeting=()=>D().name?E(D().name):'Engineer';
const btn=(id,label,cl='')=>'<button type="button" id="'+id+'" class="'+cl+'">'+E(label)+'</button>';
const opts=(a,sel)=>a.map(([v,l])=>'<option value="'+E(v)+'"'+(v===sel?' selected':'')+'>'+E(l)+'</option>').join('');
const current=()=>ctx.tank();
function event(label,status,detail=''){if(!session)return;if(status!=="Running"&&session.events.at(-1)?.status==="Running")session.events.pop();session.events.push({label,status,detail:C.clean(detail,2000),at:new Date().toISOString()});}
function saveSession(){if(!session)return;let d=D(),r=structuredClone(session),previous=d.sessions.find(x=>x.id===r.id);
 if(r.tankId&&!previous)throw Error('The saved job is no longer available.');
 if(previous?.project&&previous.designVersion>r.designVersion){session=structuredClone(previous);return}
 const next={...d,sessions:[r,...d.sessions.filter(s=>s.id!==r.id)]};C.validate(next);
 if(r.project){Job62.attach(ctx.state(),r,ctx.uid,{previous});Object.assign(session,structuredClone(r))}
 d.sessions=next.sessions;ctx.save()}
function persist(){try{saveSession()}catch(e){session.error='History not saved: '+e.message}}
function show(){P59.clear();const el=$('home52');if(!el)return;el.hidden=false;el.innerHTML='<header class="h52-head"><div class="h52-brand"><img src="icon-192.png" alt=""><div><b>Tank Engineer Pro</b><small>BUILD 155 · REVISION 068</small></div></div><div class="h52-actions">'+btn('h52Profile',D().name?'Edit name':'Set name')+btn('h52Saved','Saved Work')+btn('api114','API Library')+btn('h52Settings','AI Settings')+btn('h52Dash','Enter Dashboard →','h52-dark')+'</div></header>'+(!D().name||editing?profile():savedOpen?savedWork():session?activity():home());bind();window.Navigation63?.sync();window.Review64UI?.mount(active);window.Workflow65?.mount(active)}
function profile(){return '<div class="h52-welcome"><div class="h52-symbol">✦</div><h1>Welcome to Tank Engineer Pro</h1><p>What should I call you?</p><form id="h52NameForm" class="h52-composer"><label>Your preferred name<input id="h52Name" maxlength="80" required value="'+E(D().name)+'" autocomplete="given-name" placeholder="Enter your name"></label><p>Your name stays on this device and is used to personalise the assistant.</p><div class="h52-actions">'+(D().name?btn('h52NameCancel','Cancel'):'')+'<button type="submit" class="h52-primary">Continue →</button></div></form><p id="h52ProfileStatus" role="status"></p></div>'}
function composer(){return '<div class="h52-composer"><textarea id="h52Question" maxlength="10000" placeholder="Type your question or describe what you want to build…">'+E(text)+'</textarea><div class="h52-composebar"><div class="h52-controls"><label class="h52-toggle"><input id="h52Files" type="file" accept=".txt,.md,.csv,text/plain,text/csv" hidden>＋ Add text files</label><label class="h52-toggle"><input id="h52Web" type="checkbox" '+(web?'checked':'')+'> Approved web + AI review</label><label class="h52-toggle"><input id="h52Local" type="checkbox" '+(local?'checked':'')+'> Project files</label><select aria-label="AI mode" id="h52Mode">'+opts([['local','Offline assistant'],['free','Free AI first'],['paid','Paid AI gateway']],mode)+'</select></div>'+btn('h52Send','Send ↑','h52-primary')+'</div><div id="h52AttachStatus">'+attachments.map(a=>E(a.name)).join(' · ')+'</div>'+(mode==='free'?'<label>Free service<select id="h52Free">'+opts(TankAI38Core.freeRoutes.map(o=>[o.id,o.label]),freeProvider)+'</select></label><small>'+(ctx.connected?.()?'Private gateway connected. You approve external questions.':'Automatic local tools available. Connect a private gateway in AI Settings for network AI.')+'</small>':'')+(mode==='paid'?'<label>Configured AI provider <select id="h52Provider">'+opts(['openai','gemini','groq','mistral','openrouter','cloudflare','ollama'].map(p=>[p,p]),provider)+'</select></label>':'')+'</div>'}
function home(){const current=Job62.find(ctx.state());return '<main class="h52-welcome"><div class="h52-symbol">✦</div><h1>What shall we engineer today, '+greeting()+'?</h1><p>Ask a question, research a standard, or request a complete tank engineering project.</p>'+composer()+'<p class="h52-hint">Local tools work offline. Internet and AI transmission require approval.</p><div id="tr66-welcome"></div><div class="h52-quick">'+[['20 m diesel example','Design a 20-metre diameter, 12-metre-high diesel storage tank. Create the 3D model, technical drawings, shell plate layouts, nozzle schedule, bill of materials and preliminary engineering calculations. Use FreeCAD and my authorised API standards.'],['Research standards','Research tank engineering standards'],['Engineering checks','Check capacity and engineering calculations'],['Generate a report','Prepare an inspection report']].map(([l,q])=>'<button data-h52-prompt="'+E(q)+'">'+E(l)+'</button>').join('')+'</div><div class="h52-bottom">● '+ctx.nav().filter(n=>n!=='AI Home').length+' engineering workspaces available <span>Free research · Licensed standards · Optional paid AI</span></div>'+(current?'<div class="h52-quick"><button type="button" data-h52-history="'+E(current.id)+'">Resume '+E(current.jobCode+' · '+current.project.tag+' · '+current.project.product)+' →</button></div>':'')+history()+ '<p class="h52-hint">Build 155 · Revision 068 · Engineering decisions require qualified validation.</p></main>'}
function savedWork(){return '<main class="h52-welcome"><h1>Saved Work</h1><p>Open a saved engineering session or delete it from this device. Downloaded files and Dashboard assets are not deleted.</p>'+btn('h52SavedBack','Back to AI Home')+'<div class="h52-history">'+(D().sessions.length?D().sessions.map(r=>'<article class="h52-card"><b>'+E(r.project?[(r.jobCode||'Design'),r.project.tag,r.project.product,'Ø '+r.project.diameter+' × '+r.project.height+' m'].join(' · '):r.question.slice(0,100))+'</b><p>'+E(r.question.slice(0,180))+'</p><small>'+E(r.date.slice(0,10))+' · '+E(r.status)+'</small><div class="h52-actions"><button data-h52-history="'+E(r.id)+'">Open work</button><button data-h52-delete="'+E(r.id)+'">Delete work</button></div></article>').join(''):'<p>No saved work yet.</p>')+'</div></main>'}
function history(){return D().sessions.length?'<section class="h52-history"><h3>Project memory</h3>'+D().sessions.slice(0,8).map(r=>'<button data-h52-history="'+E(r.id)+'">'+(r.jobCode?E(r.jobCode+' · '+r.project.tag)+' — ':'')+E(r.question.slice(0,90))+' · '+E(r.date.slice(0,10))+'</button>').join('')+'</section>':''}
function activity(){const s=session;if(s.project)return P59.result(s,greeting(),active,composer());return '<main class="h52-grid"><section><div class="h52-crumb">'+btn('h52New','＋ New request')+'<span>Engineering session · Revision 068 · '+greeting()+'</span></div><div class="h52-request"><small>YOUR REQUEST</small><h2>'+E(s.question)+'</h2></div>' + (!s.project&&TankProject59.parse(s.question)?'<article class="h52-card"><h2>Earlier saved response</h2><p>This request predates automatic project generation. Re-run it with Revision 068 to create the actual engineering files.</p>'+btn('p60_rerun','Re-run with Revision 068','h52-primary')+'</article>':'')+(s.alert?'<p class="r61-alert" role="alert">'+E(s.alert)+'</p>':'')+'<article class="h52-card"><h2>Engineering activity</h2><p>'+E(s.status)+' · '+s.events.length+' recorded events</p><div class="h52-progress"><i style="width:'+Math.min(100,s.status==='Complete'?100:s.events.filter(x=>x.status==='Complete').length/Math.max(5,s.events.length)*100)+'%"></i></div>'+s.events.map(x=>'<div class="h52-event"><b class="h52-state">'+(x.status==='Complete'?'✓':x.status==='Failed'?'!':'⋯')+'</b><div><strong>'+E(x.label)+'</strong><small>'+E(x.detail)+'</small></div><span>'+E(x.status)+'<br>'+E(x.at.slice(11,19))+'</span></div>').join('')+(active?btn('h52Cancel','Cancel pending workflow'):'')+'</article><article class="h52-card"><h2>Engineering response</h2><p><b>'+greeting()+',</b></p><div class="h52-pre">'+E(s.answer||'I am preparing your request.')+'</div>'+ (s.error?'<p class="h52-warning">'+E(s.error)+'</p>':'')+P59.references(s)+(s.geometry?'<h3>Verified arithmetic (geometry only)</h3><div class="h52-pre">'+E(JSON.stringify(s.geometry,null,2))+'</div>':'')+'<p class="h52-warning">Draft only. Check source applicability and obtain qualified engineering approval before use.</p></article>'+'<article class="h52-card"><h2>Draft geometry and deliverables</h2><p>Enter confirmed dimensions or explicitly use the active tank. No design thickness is assumed.</p><div class="h52-fields"><label>Tank reference<input id="h52TankName" value="'+E(draft?.tankNumber||'')+'"></label><label>Diameter (m)<input type="number" id="h52D" value="'+E(draft?.diameterM??'')+'"></label><label>Shell height (m)<input type="number" id="h52H" value="'+E(draft?.shellHeightM??'')+'"></label><label>Liquid level (m), optional<input type="number" id="h52L" value="'+E(draft?.maxLiquidLevelM??'')+'"></label></div><div class="h52-actions">'+btn('h52Geometry','Calculate draft geometry')+btn('h52Active','Use active tank')+btn('h52Creator','Open Tank Creator')+'</div><div class="h52-actions">'+btn('h52Dxf','Export preliminary DXF')+btn('h52Obj','Export preliminary OBJ')+btn('h52Inspect','Generate inspection checklist')+btn('h52Report','Export session report')+'</div></article><article class="h52-card"><h2>Follow-up request</h2>'+composer()+'</article></section><aside><article class="h52-card"><h3>Sources & permissions</h3><div class="h52-list">Project library · '+(local?'Local enabled':'Not used')+'</div><div class="h52-list">Approved public data · '+(s.research?'Retrieved':'Not retrieved')+'</div><div class="h52-list">Licensed standards · <button data-h52-go="Licensed Standards">Open private library</button></div><div class="h52-list">AI provider · '+E(s.aiProvider||'Offline')+'</div></article><article class="h52-card"><h3>Selected engineering workspaces</h3>'+s.tools.map(n=>'<button class="h52-module" data-h52-go="'+E(n)+'">'+E(n)+' →</button>').join('')+'</article><article class="h52-card"><h3>Search every workspace</h3><input id="h52Find" placeholder="Find any module…" value="'+E(filter)+'"><div id="h52Matches">'+moduleList()+'</div></article>'+history()+'</aside></main>'}
function moduleList(){return ctx.nav().filter(n=>n!=='AI Home'&&n.toLowerCase().includes(filter.toLowerCase())).map(n=>'<button class="h52-module" data-h52-go="'+E(n)+'">'+E(n)+' →</button>').join('')}
function capture(){if($('h52Question'))text=$('h52Question').value;if($('h52Web'))web=$('h52Web').checked;if($('h52Local'))local=$('h52Local').checked;if($('h52Free'))$('h52Free').onchange=capture;if($('h52Mode'))mode=$('h52Mode').value;if($('h52Free'))freeProvider=$('h52Free').value;if($('h52Provider'))provider=$('h52Provider').value}
function by(id,fn){if($(id))$(id).onclick=fn}
function paint(){if(ctx.isHome())show()}
function bind(){window.Transfer66?.welcome($('tr66-welcome'));by('p60_rerun',()=>{if(active)return;text=session.question;session=null;draft=null;show();send()});by('p59_jump',()=>document.getElementById('p59_project')?.scrollIntoView({behavior:'smooth'}));by('p59_quickzip',()=>document.getElementById('p59_zip')?.click());by('h52Saved',()=>{if(active){alert('Wait for or cancel the current workflow first.');return}savedOpen=true;show()});by('h52SavedBack',()=>{savedOpen=false;session=null;show()});document.querySelectorAll('[data-h52-delete]').forEach(b=>b.onclick=()=>{if(!confirm('Delete this saved work from this device?'))return;epoch++;attachments=[];let id=b.dataset.h52Delete;Job62.detach(ctx.state(),id);D().sessions=D().sessions.filter(r=>r.id!==id);if(session?.id===id){session=null;draft=null}ctx.save();show()});if(session?.project&&!savedOpen&&!editing&&$('p59_zip'))P59.bind(session.project,b=>{session.project=b.p;session.revision='051';session.geometry=b.geometry;session.followup='';session.answer='Updated geometry · '+b.geometry.grossM3+' m³ gross volume. Review the revised schedule.';event('Engineering package rebuilt','Complete',b.sheets.length+' sheets regenerated. Check engineering holds.');persist();show()});by('h52Dash',()=>{if(session?.project&&!savedOpen&&session.tankId&&ctx.state().active.tankId!==session.tankId){Job62.select(ctx.state(),session.tankId);ctx.save()}ctx.go('Dashboard')});by('h52Settings',()=>ctx.go('AI & Search Setup'));by('h52Profile',()=>{capture();editing=true;show()});by('h52NameCancel',()=>{editing=false;show()});if($('h52NameForm'))$('h52NameForm').onsubmit=e=>{e.preventDefault();try{D().name=C.name($('h52Name').value);editing=false;ctx.save();show()}catch(err){$('h52ProfileStatus').textContent=err.message}};if($('h52Free'))$('h52Free').onchange=capture;if($('h52Mode'))$('h52Mode').onchange=()=>{capture();show()};if($('h52Files'))$('h52Files').onchange=async()=>{try{capture();let node=$('h52Files'),token=epoch,f=node.files[0];if(!f)return;if(!/\.(txt|md|csv)$/i.test(f.name)||f.size>120000)throw Error('Choose authorised text/CSV under 120 KB. Use Document Intelligence for other formats.');if(!confirm('Read this authorised text locally? It will not be sent to AI.'))return;const body=await f.text();if(token!==epoch||node!==$('h52Files')||f!==node.files[0]||!node.isConnected)return;attachments=[{name:C.clean(f.name,120),body:C.clean(body,30000)}];show()}catch(e){alert(e.message)}};by('h52Send',send);by('h52New',()=>{epoch++;active=false;session=null;draft=null;text='';attachments=[];savedOpen=false;show()});by('h52Cancel',()=>{epoch++;active=false;session.status='Cancelled';event('Workflow cancelled','Cancelled','Already submitted network requests may finish, but late results are ignored.');persist();show()});document.querySelectorAll('[data-h52-prompt]').forEach(b=>b.onclick=()=>{text=b.dataset.h52Prompt;show();$('h52Question')?.focus()});document.querySelectorAll('[data-h52-history]').forEach(b=>b.onclick=()=>{epoch++;active=false;attachments=[];savedOpen=false;session=structuredClone(D().sessions.find(r=>r.id===b.dataset.h52History));if(session.status==='Running')session.status='Interrupted';if(session.project&&session.tankId){Job62.select(ctx.state(),session.tankId);ctx.save()}draft=session.draft||null;text='';show()});wireGo();if($('h52Find'))$('h52Find').oninput=()=>{filter=$('h52Find').value;$('h52Matches').innerHTML=moduleList();wireGo()};by('h52Geometry',()=>perform(()=>{draft=C.draft($('h52TankName').value,$('h52D').value,$('h52H').value,$('h52L').value,'Unknown');runGeometry(draft,[])}));by('h52Active',()=>perform(()=>{let t=current();if(!t)throw Error('Select a tank in Dashboard first.');if(!confirm('Use the active tank '+t.tankNumber+' for read-only draft geometry?'))return;draft=structuredClone(t);runGeometry(draft,ctx.courses(t.id))}));by('h52Creator',()=>{ctx.go('Tank Creator');if(draft){for(const [k,v] of Object.entries({tcNumber:draft.tankNumber,tcD:draft.diameterM,tcH:draft.shellHeightM,tcLevel:draft.maxLiquidLevelM??''})){if($(k))$(k).value=v}}});by('h52Dxf',()=>perform(()=>exportGeometry('dxf')));by('h52Obj',()=>perform(()=>exportGeometry('obj')));by('h52Inspect',()=>perform(()=>{session.checklist=C.inspection;ctx.download('PRELIMINARY INSPECTION PLANNING CHECKLIST\n'+C.inspection.map((x,i)=>i+1+'. '+x).join('\n'),'inspection-planning-draft.txt','text/plain');event('Inspection checklist exported','Complete','No actual inspection or interval approved.');persist();show()}));by('h52Report',()=>perform(()=>{event('Session report exported','Complete','Actual recorded results and limitations only.');persist();ctx.download(JSON.stringify(session,null,2),'engineering-session-report.json','application/json');show()}))}
function wireGo(){document.querySelectorAll('[data-h52-go]').forEach(b=>b.onclick=()=>{const n=b.dataset.h52Go;if(ctx.nav().includes(n))ctx.go(n)})}
function perform(fn){try{if(active)throw Error('Wait for or cancel the current request first.');fn()}catch(e){session.error=e.message;event('Requested action not completed','Failed',e.message);persist();show()}}
function runGeometry(t,courses){session.geometry=C.geometry(TankMath,t,courses);session.draft=structuredClone(t);session.courses=structuredClone(courses);event('Geometry calculation','Complete','Cylindrical gross and liquid volumes from confirmed input.');session.error='';persist();show()}
function exportGeometry(kind){if(!session.draft||!session.geometry)throw Error('Calculate or confirm geometry first.');let m=TankMath.model(session.draft,session.courses||[]);let out=kind==='dxf'?TankMath.dxf(TankMath.drawing(m,'ga')):TankMath.obj(m);ctx.download(out,'preliminary-tank.'+kind,'text/plain');event(kind.toUpperCase()+' exported','Complete','Concept geometry only, not for construction.');persist();show()}
async function device(q){
 const model=globalThis.LanguageModel,options={expectedInputs:[{type:'text',languages:['en']}],expectedOutputs:[{type:'text',languages:['en']}]};
 if(!model?.availability||await model.availability(options)!=='available')return '';
 const engine=await model.create(options);
 try{return C.clean(await engine.prompt('Give a concise engineering review of the question below. State uncertainties. Do not claim access to standards, projects, files or approvals. Do not supply invented values or fabrication advice.\n'+q,{signal:AbortSignal.timeout(35000)}),12000)}finally{engine.destroy()}
}
async function send(){
 capture();if(active)return;
 let p;try{p=C.plan(text,ctx.nav())}catch(e){alert(e.message);return}
 const q=p.question,usedLocal=local,usedMode=mode,usedProvider=mode==='paid'?provider:freeProvider,files=attachments.slice(),
 parsed=TankProject59.parse(q),follow=!parsed&&!!session?.project,remote=(!parsed||web)&&(usedMode==='paid'||(usedMode==='free'&&ctx.connected?.()));
 if(remote&&!confirm('Send only the typed question to '+(usedMode==='paid'?'the selected paid provider ('+usedProvider+'). This may incur a charge. Continue?':'your private gateway for free AI ('+usedProvider+')? No paid fallback.')+' No attached files, saved records or library contents will be added.'))return;
 const consent=web&&confirm('Look up the approved Crossref topic “'+TankFree51Core.topics[p.topic].label+'”? Only the fixed public topic is sent.');
 const id=++epoch,origin=ctx.state();
 if(!follow)session={id:ctx.uid('HOME52'),date:new Date().toISOString(),question:q,tools:p.tools,events:[],answer:''};
 else {session.events=session.events.slice(-50);session.followup=q;session.answer='';session.aiSources=[];session.research=null}
 session.status='Running';session.aiProvider='Local engineering tools';session.alert='';session.error='';
 draft=null;text='';attachments=[];active=true;
 event(follow?'Project question':'Request classified','Complete',follow?q:parsed?'Dimensioned tank request · drawing, CAD and calculation workspaces':p.tools.join(' · '));
 let b=null;
 if(parsed){
  try{
   const hit=q.match(/(?:\btag\s*[:=]?\s*|\btank\s+(?:number\s*)?)([A-Za-z]{1,7}[-_]\d{1,8})\b/i)||q.match(/\b((?:T|TK|TANK)[-_]\d{1,8})\b/i);
   if(hit)parsed.tag=hit[1].toUpperCase();
   parsed.accessType=/\b(?:wrap(?:around)?|curved|shell[- ]mounted|external shell)\s*(?:stair|access)/i.test(q)?'wrap':'tower';
   parsed.access=!/\b(?:no|without) (?:an? )?(?:access |spiral )?(?:stair|tower|access)/i.test(q);
   parsed.siteView=!/\b(?:studio (?:view|background)|(?:without|no) (?:the )?(?:landscaping|grass|site context))\b/i.test(q);
   if(/\b(?:open[- ]top(?:ped)?|roofless)\b/i.test(q))parsed.roofType='Open';
   else if(/\bflat[- ]roof/i.test(q))parsed.roofType='Flat roof';
   parsed.sourceNotes=usedLocal?[...(ctx.state().ai38?.standards||[]),...(ctx.state().licensedStandards||[])].slice(0,12).map(r=>({title:String(r.standard||r.title||r.name||'Indexed reference'),edition:String(r.edition||'Unconfirmed'),note:'Local index only. Verify the applicable licensed text.'})):[];
   for(const f of files)parsed.sourceNotes.push({title:f.name,edition:'Local text excerpt',note:f.body.slice(0,800)});
   try{const proposed=globalThis.Live119?.seed(parsed,q,null,files)??parsed;b=P59.generated(proposed)}catch(err){event('Estimate review','Review',err.message);b=P59.generated(parsed)}
   session.project=b.p;session.geometry=b.geometry;session.revision='051';
   session.answer='The '+b.spec.D+' m diameter and '+b.spec.H+' m shell height give a gross volume of '+b.geometry.grossM3+' m³. Review red assumptions in Design inputs. Change a value for a live preview. Confirm project loads, material limits and procedures separately.';
   event('Model and FreeCAD assembly','Complete','Geometry prepared. Use FreeCAD to open or download the native model on your desktop.');
   event('Technical drawing register','Complete',b.sheets.map(f=>f.id).join(' · ')+' · DXF / SVG');
   event('Design review','Review',b.missing.length+' open inputs. '+b.flags.length+' potential conflicts.');
   event('Standards register','Review',parsed.sourceNotes.length+' local references. Licensed clauses require independent verification.');
  }catch(e){session.error=e.message;event('Model generation','Failed',e.message)}
 }else{
  if(follow)b=P59.generated(session.project);
  const localAnswer=Local61.answer(q,b);
  if(localAnswer)session.answer=localAnswer;
  else if(!follow&&usedLocal&&/\b(inspection|findings?|active tank|corrosion|jobs?|asset|MFL|UT)\b/i.test(q))session.answer=C.clean(ctx.local(q).answer,10000);
  else session.answer=p.build?'Enter a diameter and shell height to create a project. For example, design a 20 m diameter, 12 m high diesel storage tank.':'I could not resolve that question with local rules. Choose a connected provider for a more general answer.';
  if(files.length)session.answer+='\n\nLocal excerpts\n'+files.map(f=>f.name+'\n'+f.body.slice(0,1200)).join('\n');
  event('Local review','Complete',b?'Reviewed the open project.':'Checked available local topics.');
 }
 const progress=()=>{persist();paint()};
 if(remote||consent||!parsed&&usedMode==='free'&&globalThis.LanguageModel)progress();
 try{
  if(consent){
   event('Approved research','Running',TankFree51Core.topics[p.topic].label);paint();
   try{let r=await ctx.research(p.topic);if(id!==epoch)return;session.research=r;event('Public metadata returned','Complete',r.rows.length+' bibliographic records. Full papers were not read.')}
   catch(e){if(id!==epoch)return;event('Public lookup unavailable','Failed',e.message)}
  }
  if(remote){
   event('AI request','Running',usedMode+' · '+usedProvider+' · question only');paint();
   try{
    let r=await ctx.ask(q,usedMode,usedProvider,true,usedMode==='paid');if(id!==epoch)return;
    session.aiProvider=C.clean(r.provider,120);session.answer+='\n\nAI draft · '+session.aiProvider+'\n'+C.clean(r.answer,18000);session.alert=C.clean(r.notice||'',600);
    session.aiSources=Array.isArray(r.sources)?r.sources.slice(0,15).map(x=>({title:C.clean(x.title,200),url:C.clean(x.url,400)})):[];
    event('AI response returned','Complete',session.aiProvider+' · Unverified draft.');
   }catch(e){
    if(id!==epoch)return;session.alert=e.message+' Select another free service below or choose paid AI and confirm the request.';
    event('Provider alert','Failed',session.alert)
   }
  }else if(parsed){session.aiProvider='Local concept builder';event('Automatic first design','Complete','Local sizing rules generated the concept. See Activity for the status of any external lookup.')}else if(usedMode==='free'){
   if(usedProvider==='auto'){
    let answer='';try{answer=await device(q)}catch{}
    if(id!==epoch)return;
    if(answer){session.aiProvider='On-device language model';session.answer+='\n\nOn-device AI draft\n'+answer;event('On-device AI','Complete','Local model used. No remote credits used.')}
    else{session.aiProvider='Local tools · AI gateway disconnected';event('Free AI availability','Local','No connected gateway or ready browser model. Local rule-based tools ran without credits.')}
   }else{session.alert='Connect your private gateway in AI Settings to use '+usedProvider+'. Local tools remain available.';event('Selected provider','Local',session.alert)}
  }
  if(id!==epoch)return;
  if(follow)session.followup=q+'\n\n'+session.answer;
  session.status=session.project?'Concept review':session.events.some(e=>e.status==='Failed')?'Complete with limitations':'Complete';
  event('Response prepared','Complete',session.project?'Project saved locally. Engineering holds are listed under Standards & QA.':'Local draft ready for review.');
 }finally{if(id===epoch){active=false;if(origin===ctx.state())progress()}}
}
function openJob(r,which=0){
 epoch++;active=false;editing=savedOpen=false;session=r?structuredClone(r):null;draft=null;text='';attachments=[];if(session?.status==='Running')session.status='Interrupted';if(r)P59.select(r.id,which)
}
function enter(){
 if(!active&&session?.project){
   const row=Job62.find(ctx.state());
   if(!row||row.id!==session.id)openJob(row);
   else session=structuredClone(row)
 }
 show()
}
function navPosition(){
 if(editing||!D().name)return {kind:'profile'};
 if(savedOpen)return {kind:'saved'};
 if(!session)return {kind:'home'};
 if(session.project&&$('p59_project'))return {kind:'design',id:session.id,i:P59.activeSection()};
 return {kind:'activity',id:session.id}
}
function restoreNav(v){
 const row=v.id&&D().sessions.find(x=>x.id===v.id);
 if(row?.project&&row.tankId!==ctx.state().active.tankId){openJob(null);return}
 openJob(row||null,v.i||0);
 savedOpen=v.kind==='saved';editing=v.kind==='profile'
}
return {navPosition,restoreNav,busy:()=>active,edited:()=>P59.isDirty(),focusInput:k=>P59.focusInput(k),show:enter,hide:P59.clear,validate:C.validate,openJob,exportJob:(r,extras=[])=>ctx.download(TankProject59.zip(P59.files(P59.generated(r.project)).concat(extras)),r.jobCode+'-v'+r.designVersion+(extras.length?'-handover':'')+'-REV_051.zip','application/zip')};
};
