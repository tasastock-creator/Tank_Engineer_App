from pathlib import Path
d=Path('build156/Tank_Engineer_App/js')
def patch(file,a,b):
 p=d/(file+'.js');s=p.read_text();assert a in s,a;p.write_text(s.replace(a,b,1))
def edit(a,b):patch('assembly114',a,b)
edit('function difference154',"""function compare156(a,b){
 check(a.frames.length>0&&a.frames.length===b.frames.length,'Missing thermal frames');
 return a.frames.map((u,i)=>{
  const v=b.frames[i];
  check(u.seconds===v.seconds&&[u.seconds,u.peak,v.peak].every(Number.isFinite),'Inconsistent thermal history');
  const diff=difference154(u.displacement,v.displacement);
  const stress=100*Math.abs(u.peak-v.peak)/Math.max(Math.abs(u.peak),Math.abs(v.peak),1e-30);
  check([diff.pct,diff.peak,stress].every(Number.isFinite),'Nonfinite comparison');
  return [u.seconds,diff.pct,diff.peak,u.peak,v.peak,stress]
 })
}
function folds156(rows){
 // Bracket changes of sign in the accepted load increments, including flat summits.
 let dir=0,start=0,out=[];
 for(let i=1;i<rows.length;i++){
  const slope=Math.sign(rows[i][1]-rows[i-1][1]);
  if(!slope)continue;
  if(dir&&dir!==slope){
   const b=rows[i-1];
   out.push([dir>0?'Maximum':'Minimum',rows[start][0],rows[i][0],b[1],b[2],b[5],b[6]])
  }
  start=i-1;dir=slope
 }
 return out
}
function difference154""")
edit('root.Assembly114={','root.Assembly114={compare156,folds156,')
edit('<option value="16">16 vs 32','<option value="0">Refine 16 → 128</option><option value="16">16 vs 32')
edit("const low=Number(get('div').value),high=low*2;","""let low=Number(get('div').value),high=low*2;
    const levels=low?[low,high]:[16,32,64,128],pairs=[],audit=[];""")
edit('for(const count of [low,high])','for(const count of levels)')
edit("+(runs.length+1)+' of 2'","+(runs.length+1)+' of '+levels.length")
edit('runs.push(data);',"""if(runs.length){
      const cmp=compare156(runs.at(-1),data),max=j=>Math.max(...cmp.map(v=>v[j]));
      pairs.push([count/2,count,max(1),max(5),cmp.at(-1)[1]]);
      audit.push(...cmp.map(v=>[count/2,count,...v]));
      if(runs.length===2)runs.shift()
     }
     runs.push(data);""")
p=d/'assembly114.js';s=p.read_text();i=s.index('    const comparisons=runs[0].frames');j=s.index('    const worst=',i)
p.write_text(s[:i]+"""    high=levels.at(-1);low=high/2;
    const comparisons=compare156(...runs).map(v=>v.slice(0,5));
"""+s[j:])
edit('    showRoof155(area,runs[0]',"""    if(levels.length===4){
     const consistent=pairs.slice(-2).every(v=>v[2]<=1&&v[3]<=1),sensitive=pairs.some(v=>v[2]>1||v[3]>1);
     area.insertAdjacentHTML('afterbegin','<h4>Increment refinement · all saved times</h4>'+table(['From','To','Max field %','Max peak stress %','Final field %'],pairs.map(v=>v.map((z,i)=>i<2?z:z.toPrecision(5))))+
       '<p role="alert" style="color:#962a21">'+(sensitive?'Step sensitivity detected. ':'')+(consistent?'Both finer pairs agree within 1% at saved times.':'Finer pairs did not meet the 1% study threshold.')+' This numerical threshold is not a code limit. No sizing approval. Maps below show 64 vs 128 only.</p><button id="audit156">Export all comparisons</button>');
     area.querySelector('#audit156').onclick=()=>save('refinement',[['From','To','Seconds','Field %','Max node mm','From MPa','To MPa','Stress %'],...audit])
    }
    showRoof155(area,runs[0]""")
edit("status.textContent='Study only · maximum field difference '","status.textContent='Study only · '+low+' vs '+high+' maximum field difference '")
edit("limit=48,step=.05){","limit=48,step=.05,target=1){")
edit("if(l>=1){reason='Reached reference load'","if(l>=target){reason=target===1?'Reached reference load':'Study multiplier reached'")
edit('},160,x.ds153||.05);','},x.extend156?320:160,x.ds153||.05,x.extend156?2:1);')
edit('<button id="arc114">','<label><input type="checkbox" id="extend156"> Continue to λ = 2 or stop limit</label> <button id="arc114">')
edit('const summary=[],values=[];', 'const summary=[],values=[],folds=[];')
edit('assemblyMesh:key,arc153:true','assemblyMesh:key,extend156:area.ownerDocument.getElementById("extend156").checked,arc153:true')
edit('batch.push(...rows.map(r=>[sectors,...r]));','batch.push(...rows.map(r=>[sectors,...r]));folds.push(...folds156(rows).map(r=>[sectors,...r]));')
edit("      plot153(area.querySelector('canvas'),batch);","""      plot153(area.querySelector('canvas'),batch);
      area.insertAdjacentHTML('beforeend','<h4>Load reversals along the equilibrium path</h4>'+ (folds.length?table(['Sectors','Extremum','Station from','To','Sampled λ','Min Z mm','Negative pivots','Residual'],folds):'<p>No reversal bracketed in the accepted stations.</p>')+'<p>Compare smaller arc steps and independent meshes. A turning point can be missed or belong to a competing branch. These are sampled intervals, not a collapse capacity.</p>');""")
