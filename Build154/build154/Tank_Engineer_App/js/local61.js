/* Tank Engineer R051 — deterministic local answers. No network, private file access,
 * prompt forwarding, project changes, external model, or engineering approvals.
 * Public topic scope only: api.org/products-and-services/standards/digital-catalog
 * Macro workflow: freecad.org/dev/academy/demos/macro-demo/
 */
(function(root){
  'use strict';
  const present=x=>x!=null&&String(x).trim()!==''&&Number.isFinite(Number(x));
  const pos=x=>present(x)&&+x>0;
  const fmt=(v,d=3)=>Number.isFinite(+v)?String(+Number(v).toFixed(d)):'unknown';
  const label=s=>String(s??'').replace(/[<>\u0000-\u001F]/g,' ').replace(/\s+/g,' ').trim().slice(0,85);
  const member=(a,n,alt)=>a&&Object.hasOwnProperty.call(a,n)?a[n]:alt;
  const help='Open a design in Saved Work or start a request such as “Design a 20 m diameter, 12 m high diesel storage tank.”';
  const freecad='Download and extract the project ZIP. Inspect the .FCMacro file before running it in desktop FreeCAD. Open Macro → Macros, select the file and choose Execute. Review the new assembly, save it as FCStd and export the selected parts as STEP if needed. The macro creates a snapshot. Update the project and regenerate the macro after changes. Unknown thicknesses may produce surfaces rather than solids.';
  const scope='API 650 is a candidate for new welded storage tanks. API 653 addresses in-service inspection, repair, alteration and reconstruction. Check applicability, the contract edition and addenda in your authorised copy. This local answer does not read licensed text, verify a clause or certify compliance.';
  const qa='Review material traceability, drawing issue, fit-up, procedure and welder qualifications, weld IDs, inspection records, repair history and test reports. Have the responsible engineer agree the hold points, NDE extent and acceptance criteria. WD-601 lists review items.';
  const weld='WD-601 shows illustrative joint sections and seam IDs. Check the applicable code edition, materials, thicknesses, service conditions and qualified WPS/PQR before choosing weld details. Preheat, interpass limits, PWHT applicability and soak temperature or duration need the applicable approved procedure. No heat cycle is inferred.';
  const gap=(value,unit='')=>present(value)?fmt(value)+unit:'missing';
  const standardRef=p=>p.code?'Entered basis: '+label(p.code)+'. ':'No governing code edition is recorded. ';
  function nozzleResult(t,q){
    const {D,H,count,plates,nozzles}=t;
    if(!nozzles.length)return 'No project openings are defined. Record the tag, service, azimuth clockwise from north, elevation from base, neck OD and wall. Confirm projection, flange, reinforcement and piping loads independently.';
    const keys=q.match(/\b(?:n|mh|nz)[- ]?\d+\b/g)||[];
    const key=x=>String(x).toLowerCase().replace(/[ -]/g,'');
    const relevant=nozzles.filter(n=>!keys.length||keys.some(k=>key(k)===key(n.tag)));
    if(!relevant.length)return 'That tag is absent from the current connection register. Available tags: '+nozzles.map(n=>label(n.tag)).join(', ')+'.';
    const hits=[],out=[];
    const mapped=count>0&&plates>0;
    for(const nz of relevant){
      const tag=label(nz.tag)||'Untagged';
      if(!pos(nz.od)||!present(nz.z)||!present(nz.angle)){out.push(tag+' has incomplete geometry.');continue;}
      const z=1000*nz.z,r=nz.od/2;
      out.push(tag+' at '+fmt(nz.angle)+'°, elevation '+fmt(nz.z)+' m, OD '+fmt(nz.od)+' mm'+(pos(nz.wall)?', wall '+fmt(nz.wall)+' mm':'')+'.');
      if(z-r<=0||z+r>=1000*H)hits.push(tag+' touches or crosses the shell end.');
      if(!mapped)continue;
      // Flat development distances from neck OD to the nearest seam segment.
      const step=1000*H/count,pitch=1000*Math.PI*D/plates,x=1000*Math.PI*D*nz.angle/360;
      for(let i=0;i<count;i++){
        const d=x/pitch-(i%2)*.5,dy=Math.max(0,i*step-z,z-(i+1)*step);
        const toV=Math.hypot((d-Math.round(d))*pitch,dy)-r,toG=Math.abs(z-i*step)-r;
        if(i>0&&toG<=1e-7)hits.push(tag+' intersects girth G'+String(i).padStart(2,'0')+' at '+fmt(i*step)+' mm, nominal OD overlap '+fmt(Math.max(0,-toG))+' mm.');
        if(toV<=1e-7)hits.push(tag+' touches or crosses a vertical seam on course '+(i+1)+'.');
      }
    }
    const review=hits.length?'Geometry flag: '+hits.join(' '):'Confirm all opening locations against the joint map.';
    return [out.join(' '),review,mapped?'':'Seam checks need course and plate counts.','This screen compares neck OD with shell edges and mapped seam lines only. Verify clearances, opening size, repads, flange, access and pipe loads separately. See NZ-501 and SH-201.'].filter(Boolean).join('\n');
  }
  function answer(question,bundle){
    const q=String(question??'').trim().slice(0,5000).toLowerCase().replace(/[–—‐‑]/g,'-');
    if(!q)return '';
    // Project creation is handled by the Command Centre, before this helper.
    if(/\b(design|create|build|generate|model)\b/.test(q)&&/\btank\b/.test(q)&&/\d\s*[- ]?(m|metres?|meters?)\b/.test(q)&&/\b(diameter|high|height|tall)\b/.test(q))return '';
    const p=bundle?.p||{},s=bundle?.spec||{},g=bundle?.geometry||{};
    const D=Number(s.D??p.diameter??g.diameterM),H=Number(s.H??p.height??g.heightM);
    const active=pos(D)&&pos(H),A=Math.PI*D*D/4,C=Math.PI*D;
    const take=(k,alt)=>member(s,k,member(p,k,alt));
    const level=take('level',null),hasLevel=present(level)&&+level>=0&&+level<=H;
    const validN=(n,max)=>Number.isInteger(+n)&&n>0&&n<=max?+n:0;
    const count=validN(take('count'),60),plates=validN(take('plates'),100);
    const roof=String(s.roof??p.roofType??'unknown').toLowerCase().split(' ')[0],rise=Number(take('rise'));
    const nozzles=Array.isArray(s.nozzles)?s.nozzles:[];
    const shell=String(take('thickness','')??'').split(',').map(Number);
    const walls=count&&shell.every(pos)&&(shell.length===1||shell.length===count)?Array.from({length:count},(_,i)=>shell[i]??shell[0]):null;
    const sections=[],add=x=>{if(x&&!sections.includes(x))sections.push(x)};
    const project=fn=>add(active?fn():help);
    const local=/\b(free ai|offline ai|local ai|ai provider|ai gateway|offline assistant|what can you do|how do you work|are you (?:an? )?ai|ai offline)\b/.test(q);
    const macro=/\b(free\s*cad|fcmacro|fcstd|step (?:file|format|export)|export (?:as |to )?step)\b/.test(q);
    const size=/\b(diameter|dimensions?|circumference|radius|how (?:large|big|wide|tall)|shell height|tank height|shell area|surface area|floor area|bottom area|tank size|tank summary|summari[sz]e (?:my |the )?(?:tank|project))\b/.test(q);
    const capacity=/\b(capacit(?:y|ies)|volume|litres?|liters?|m3|how much (?:diesel|water|product|liquid)|liquid level|how much (?:can|does) .*hold|dip table|fill level|ullage|freeboard)\b|m³/.test(q);
    const head=/\b(hydrostatic|liquid head|bottom pressure|head pressure|liquid mass|fluid mass|hydrostatic pressure|weight of (?:the )?(?:liquid|water|diesel))\b/.test(q);
    const mat=/\b(materials?|bom|bill of materials|take[- ]?off|metalwork|steel (?:weight|mass)|shell mass|weight|thick|thickness(?:es)?|tonnage|steel quantity|plate mass|density)\b/.test(q);
    const layout=/\b(plates?|courses?|stagger|seams?|developed length|development|annular|floor layout|bottom layout|cutting list|nesting)\b/.test(q);
    const nozzle=/\b(noz+les?|manways?|manholes?|pipes?|pipe necks?|pipework|bores?|piping|flanges?|clashes|clash|conflicts?|openings?|interference|repad|(?:n|mh|nz)[- ]?\d+)\b/.test(q);
    const roofQ=/\b(roof|rafters?|eaves|roofing)\b/.test(q);
    const welding=/\b(weld(?:s|ing|ed)?|joint details?|wps|pqr|pwht|preheat|heat[- ]?(?:treatment|soak)|interpass|soak|heat input)\b/.test(q);
    const thermal=/\b(thermal|temperatures?|heat tolerance[s]?|flow|animation|cfd)\b/.test(q);
    const standards=/\b(api[- ]?65[03]|api\s+standards?|standards?|clauses?|licen[cs]ed|code edition|design basis|compliance|compliant|certif(?:y|ied|ication))\b/.test(q);
    const quality=/\b(qa|qc|quality|hold points?|verification|nde|ndt|inspection(?:s)?|acceptance|safe to (?:build|use|construct)|construction ready|approved for construction|itp)\b/.test(q);
    const missing=/\b(assum\w*|withheld|pending|missing|withholding|unverified|unconfirmed|tbd|unknown|limitations?|what (?:is|do i|else) (?:needed|need|required)|check (?:my |the )?(?:inputs?|design|tank)|confirmations?)\b/.test(q);
    const sheets=/\b(drawings?|sheets?|svg|dxf|plans?|elevations?|section views?|3d model|zip|downloads?|deliverables?)\b/.test(q);
    if(active&&/\b(product|contents|stored liquid|what is (?:in|inside) (?:my|the) tank)\b/.test(q)&&!capacity&&!head&&!/density/.test(q)){
      add('Stored product: '+(label(p.product)||'unconfirmed')+'. Product density: '+gap(p.liquidDensity,' kg/m³')+'.');
    }
    if(local)add('This built-in assistant answers supported tank questions using local rules and project arithmetic. It works offline and sends no information. Ask about volume, plate counts, seam conflicts, missing inputs, FreeCAD or drawing sheets. A remote language model requires separate gateway access.');
    if(macro)add(freecad);
    if(capacity)project(()=>{
      let line='The gross cylindrical capacity is '+fmt(A*H)+' m³ ('+fmt(A*H*1000,0)+' L), using π × '+fmt(D)+'² × '+fmt(H)+' / 4. This ignores wall thickness, internals and freeboard.';
      if(hasLevel)line+=' At the displayed level of '+fmt(level)+' m the geometric volume is '+fmt(A*level)+' m³, leaving '+fmt(H-level)+' m to the shell rim.';
      else line+=' No valid liquid level is entered.';
      const trial=q.match(/(?:\bat|\bfilled to|\bup to)\s*(-?\d+(?:\.\d+)?)\s*(%|metres?\b|meters?\b|m\b)/);
      if(trial){
        const h=trial[2]==='%'?Number(trial[1])*H/100:Number(trial[1]);
        line+=h<0||h>H?' The requested trial level falls outside the shell.':' A trial level of '+fmt(h)+' m gives '+fmt(A*h)+' m³. The project has not changed.';
      }
      return line+' Confirm the permissible fill limit and calibrated capacity before operation.';
    });
    if(size)project(()=>'GA-101 uses diameter '+fmt(D)+' m and shell height '+fmt(H)+' m. Radius '+fmt(D/2)+' m, circumference '+fmt(C)+' m, shell surface '+fmt(C*H)+' m² and floor projection '+fmt(A)+' m². The shell height excludes roof rise.');
    if(head)project(()=>{
      if(!hasLevel||!pos(p.liquidDensity))return 'Liquid head and mass need a valid liquid level and product density in kg/m³. Product name alone does not determine density.';
      return 'At '+fmt(level)+' m and '+fmt(p.liquidDensity)+' kg/m³, bottom hydrostatic head is '+fmt(p.liquidDensity*9.80665*level/1000)+' kPa (ρgh). Gross cylindrical liquid mass is '+fmt(p.liquidDensity*A*level)+' kg. These omit vapour pressure, dynamics and internal displacement.';
    });
    if(/\b(automatic(?:ally)?|research|auto[ -]?calculat\w*)\b/.test(q)&&/\b(design|inputs?|materials?|thickness|calculate\w*|sizing|specifications?)\b/.test(q))
      add('The calculator uses your saved design inputs. Searches and AI responses are references only. The app calculates geometry, net masses and simple screening values when the required inputs are present. It cannot choose or approve design thicknesses, weld procedures, filter ratings or pipe sizes. Change them in Design inputs and use Apply and rebuild to save.');
    if(/\b(filters?|strainers?)\b/.test(q))project(()=>'Process filters or strainers · '+(p.filterCount===0?'none recorded for this job':(label(p.filterSpec)||'specification pending')+' · '+(p.filterCount==null?'quantity pending':p.filterCount+' entered'))+'. Edit the specification and count under Design inputs → Pipework. Filter selection and sizing require separate review.');
    if(nozzle)project(()=>{
       let out=nozzleResult({D,H,count,plates,nozzles},q);
       if(bundle?.piping?.length){
         const tag=q.match(/\b(?:n|nz|mh)[- ]?\d+\b/g)||[];
         const norm=v=>v.replace(/[ -]/g,'').toLowerCase();
         const list=bundle.piping.filter(n=>!tag.length||tag.some(t=>norm(t)===norm(n.tag))).map(n=>label(n.tag)+' · bore '+gap(n.boreMm,' mm')+(n.isManway?' · manway': ' · straight pipe '+gap(n.massKgPerM,' kg/m')));
         if(list.length)out+=' '+list.join('. ')+'. Enter OD, wall, pipe grade and density in Design inputs. These are nominal section quantities only.';
       }else if(bundle?.piping)out+=' No entered connection data. Any example sizes shown are illustrative.';
       return out
    });
    if(layout)project(()=>{
      let out=count&&plates?'SH-201 shows '+count+' courses × '+plates+' plates = '+count*plates+' shell plates. Each nominal plate is '+fmt(H/count*1000,1)+' mm high by '+fmt(C/plates*1000,1)+' mm of arc. Alternate courses start half a pitch apart.':'Enter shell course and plate counts for the shell layout.';
      const parts=root.Sheets61?.floor?.(s)||[];
      if(parts.length){
        out+=' BT-301 has '+parts.length+' field pieces covering '+fmt(parts.reduce((sum,v)=>sum+v.area,0))+' m².';
        const shortest=Math.min(...parts.map(v=>v.y2-v.y1));
        if(shortest>0&&shortest<s.floorWidth-.000001)out+=' The shortest trimmed height is '+fmt(shortest*1000,1)+' mm ('+parts.filter(v=>Math.abs(v.y2-v.y1-shortest)<1e-6).slice(0,4).map(v=>v.tag).join(', ')+').';
      }
      else out+=' Floor plate divisions require the stock width and length.';
      if(pos(s.annular))out+=' The annular study has 16 sectors at '+fmt(s.annular)+' m radial width.';
      return out+' Net geometry excludes lap, forming, shrinkage and trim. Check narrow edge pieces before nesting.';
    });
    if(/\b(liquid|product|diesel|water) density\b/.test(q))project(()=>'Product density '+gap(p.liquidDensity,' kg/m³')+'. Confirm at the applicable temperature.');
    if(mat&&!/\b(liquid|product|diesel|water) density\b/.test(q)&&!head)project(()=>{
      const material=label(take('material'))||'unassigned';
      let out='Material grade '+material+'. Metal density '+gap(take('density'),' kg/m³')+'. Shell area '+fmt(C*H)+' m² and gross bottom area '+fmt(A)+' m².';
      if(walls)out+=' Wall thickness by course (mm): '+walls.map(v=>fmt(v)).join(', ')+'.';
      else out+=' Shell wall thickness awaits a valid course schedule.';
      const rho=Number(take('density'));
      if(pos(rho)&&walls){
        const shellMass=walls.reduce((acc,w)=>acc+C*H/count*w*.001*rho,0);
        out+=' Approximate shell plate mass '+fmt(shellMass,1)+' kg using nominal area × thickness × '+fmt(rho)+' kg/m³. This excludes scrap, openings, welds and attachments.';
      }else out+=' Mass needs metal density and thickness.';
      const m=bundle.materialSummary;
      if(m){
        out+=' Floor field '+(m.bottomKg==null?'pending':fmt(m.bottomKg)+' kg')+'. ';
        if(+p.annular>0)out+='Annular ring '+gap(m.annularKg,' kg')+'. ';
        if(p.roofType!=='Open')out+='Roof skin '+gap(m.roofKg,' kg')+'. ';
        out+=m.complete?'Net plate mass '+fmt(m.totalKg)+' kg.':(m.subtotalKg!=null?'Known subtotal '+fmt(m.subtotalKg)+' kg. ':'')+'Plate total pending for '+m.missing.join(', ')+'.';
        out+=' Use Design inputs to update thicknesses. '+m.scope;
      }
      return out+' Entered gauges are inputs only. Required plate sizes and allowable stresses need independent engineering review.';
    });
    if(roofQ)project(()=>{
      if(roof==='open')return 'The layout is open at the top. No roof plates are modelled.';
      if(roof!=='flat'&&(roof!=='cone'||!pos(rise)))return 'RF-401 needs the roof type. A cone also needs its rise. No roof framing can be inferred from shell dimensions.';
      const r=D/2,z=roof==='cone'?rise:0,L=Math.hypot(r,z);
      return 'RF-401 shows a '+roof+' roof with rise '+fmt(z)+' m, meridian length '+fmt(L)+' m and gross area '+fmt(Math.PI*r*L)+' m². '+(s.illustrative?'The 16 radial bays are illustrative. ':'')+'Supports, connections, loads, venting and plate overlaps require review.';
    });
    if(welding)add((active?'Recorded welding method · '+(label(p.weldMethod)||'pending')+'. WPS/PQR reference '+(label(p.wps)||'missing')+'. Heat treatment reference '+(label(p.heat)||'missing')+'. ':'')+weld);
    if(thermal)add((active?'Operating temperature '+gap(p.operatingTemp,' °C')+', design temperature '+gap(p.designTemp,' °C')+', material limit '+gap(p.materialTempLimit,' °C')+'. ':'')+'The animation illustrates the chosen scenario. It does not solve fluid flow, heat transfer or thermal stresses. Verify the material limit source and operating envelope independently.');
    if(standards)add((active?standardRef(p):'')+scope);
    if(quality)add(qa+' No construction approval is issued.');
    if(missing&&!local&&!macro)project(()=>{
      const fields=[['liquid level','level'],['product density','liquidDensity'],['roof type','roofType'],['course count','count'],['plates per course','plates'],['shell thickness','thickness'],['floor thickness','bottom'],['material grade','material'],['metal density','density'],['code edition','code'],['site loads','site'],['WPS/PQR','wps'],['heat treatment reference','heat']];
      const gaps=fields.filter(([,key])=>p[key]==null||['','unknown','unconfirmed'].includes(String(p[key]).trim().toLowerCase())).map(v=>v[0]);
      if(!p.nozzles&&(s.illustrative||!nozzles.length))gaps.push('nozzle schedule');
      if(p.roofType==='Cone roof'&&!pos(p.rise))gaps.push('roof rise');
      if(['Cone roof','Flat roof'].includes(p.roofType)&&!pos(p.roof))gaps.push('roof thickness');
      return (s.illustrative?'The display may add example components beyond the recorded inputs. ':'')+(gaps.length?'Outstanding recorded inputs include '+gaps.join(', ')+'. ':'Core input fields are populated. ')+'Withheld values need a verified source. Check the design basis, load cases, venting and foundation with a qualified engineer.';
    });
    if(sheets)add('Open the project drawing set or extract the ZIP. GA-101 covers arrangement and section, SH-201 shell plates, BT-301 the bottom, RF-401 the roof, NZ-501 connections and WD-601 joint details. SVG sheets are for viewing. DXF uses millimetres for scaled views. Do not scale schematic sections.');
    if(!sections.length)return '';
    const basis=active?' • '+(label(p.tag||s.tag)||'Project')+(s.illustrative?' • illustrative layout':' • recorded inputs'):'';
    return 'Local assistant • rule-based, no LLM'+basis+'\n\n'+sections.join('\n\n');
  }
  root.Local61={answer};
})(typeof window==='undefined'?globalThis:window);
