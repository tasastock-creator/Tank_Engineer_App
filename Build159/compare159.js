// Vertical displacement samples on a common physical polar grid. Interpolate
// along rays in the original geometry, never align by the deformed extrema.
function sample159(rings,R,n,u){
 const z=(ring,j)=>1000*u[6*ring.at(j)+2],out=[z(rings.at(-1),0)];
 for(const radius of [.25,.5,.75,1]){
  const i=rings.findIndex((b,j)=>j>0&&b.r<=radius*R);
  check(i>0,'Missing roof sampling station');
  const a=rings[i-1],b=rings[i],s=(a.r-radius*R)/(a.r-b.r);
  for(let k=0;k<12;k++){
   const t=k*n/12,j=Math.floor(t),v=t-j;
   const at=h=>(1-v)*z(h,j)+v*z(h,j+1);
   out.push((1-s)*at(a)+s*at(b))
  }
 }
 return out
}
function path159(data){
 const issues=new Set(),points=[],runs=data.length;
 const flag=s=>issues.add(s);
 const stop=data.map(d=>d.rows.at(-1)?.[1]??0);
 const target=data[0]?.target158;
 if(!runs||!target||data.some(d=>d.target158!==target||!d.rows.length||d.rows.length!==d.probes159?.length||d.bias159!==data[0].bias159))return {issues:['Missing or unmatched runs'],points};
 const reversals=data.map(d=>folds156(d.rows));
 if(runs<2)flag('Single run');
 if(stop.some(l=>l<target))flag('Target incomplete');
 if(data.some(d=>d.rows.some(r=>!r.every(Number.isFinite)||r[6]>=1e-8)))flag('Residual or station error');
 if(data.some(d=>d.rows.some(r=>r[5]>0)))flag('Indefinite tangent');
 if(reversals.some(f=>f.length))flag('Load reversal · first crossings only');
 if(reversals.some(f=>f.length!==reversals[0].length))flag('Different reversal counts');
 if(runs<2)return {issues:[...issues],points};
 const first=data.map(d=>d.rows.find(r=>r[5]>0)?.[1]??null);
 if(first.some(x=>x!==null)&&(first.includes(null)||Math.max(...first)-Math.min(...first)>.05*Math.max(...first)))flag('Different instability onset');
 function probe(d,l){
  const j=d.rows.findIndex(r=>r[1]>=l);
  if(j<0)return null;
  const b=d.rows[j],a=d.rows[j-1]||[0,0,0],f=(l-a[1])/(b[1]-a[1]);
  const v=d.probes159[j],w=d.probes159[j-1];
  return [a[2]+f*(b[2]-a[2]),...v.map((t,i)=>f*t+(1-f)*(w?w[i]:0))]
 }
 for(let j=1;j<=target*8;j++){
  const l=j/8,P=data.map(d=>probe(d,l));
  if(P.includes(null)){flag('Missing common crossing');break}
  if(P.some(p=>!p.every(Number.isFinite)||p.length!==P[0].length)){flag('Invalid probes');break}
  let field=0,peak=0;
  for(let i=1;i<P.length;i++)for(let k=0;k<i;k++){
   const a=P[i].slice(1),b=P[k].slice(1),delta=a.map((x,t)=>x-b[t]);
   const diff=100*Math.hypot(...delta)/Math.max(Math.hypot(...a),Math.hypot(...b),1e-12);
   field=Math.max(field,diff);peak=Math.max(peak,...delta.map(Math.abs))
  }
  const z=P.map(p=>p[0]),pct=100*(Math.max(...z)-Math.min(...z))/Math.max(...z.map(Math.abs),1e-12);
  if(pct>5||field>5)flag('Response spread exceeds 5%');
  points.push([l,...z,pct,field,peak])
 }
 return {issues:[...issues],points}
}
