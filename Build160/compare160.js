// Compare paths in station order rather than sorting by load. The observable
// is [load factor, vertical displacement at the same 49 polar locations].
// Arc length uses an RMS 10 mm scale. No extrapolation or branch rescaling.
function path160(runs){
 const out={issues:[],rows:[],end:[],maxGap:0},warn=s=>{if(!out.issues.includes(s))out.issues.push(s)};
 if(runs.length<2)return out;
 const paths=[];
 for(const r of runs){
  if(!r.rows?.length||r.rows.length!==r.probes159?.length||r.bias159!==runs[0].bias159||r.target158!==runs[0].target158){
   warn('Cannot match paths');return out
  }
  let d=0,prev=new Array(50).fill(0);
  const path=[{d,v:prev}];
  for(let i=0;i<r.rows.length;i++){
   const z=r.probes159[i];
   if(z?.length!==49||!z.every(Number.isFinite)||!Number.isFinite(r.rows[i][1])){
    warn('Invalid path sample');return out
   }
   const v=[r.rows[i][1],...z],inc=Math.hypot(v[0]-prev[0],...z.map((x,j)=>(x-prev[j+1])/70));
   if(!Number.isFinite(inc)){warn('Nonfinite path distance');return out}
   if(inc>1e-13){d+=inc;path.push({d,v});prev=v}
  }
  if(d<=0){warn('Insufficient path movement');return out}
  paths.push(path);out.end.push(d)
 }
 const last=Math.min(...out.end),ptr=Array(runs.length).fill(1);
 if(last<.95*Math.max(...out.end))warn('Unequal path coverage');
 // The difference of two linear segments reaches its maximum norm at
 // an endpoint. Include all breakpoints over the common range.
 const sorted=[...new Set(paths.flatMap(p=>p.map(q=>q.d)).filter(d=>d>0&&d<=last))].sort((a,b)=>a-b);
 for(const d of sorted){
  const values=paths.map((p,i)=>{
   while(p[ptr[i]].d<d)ptr[i]++;
   const a=p[ptr[i]-1],b=p[ptr[i]],t=(d-a.d)/(b.d-a.d);
   return a.v.map((x,j)=>x+t*(b.v[j]-x))
  });
  let field=0,gap=0,pr=0;
  for(let i=1;i<values.length;i++)for(let j=0;j<i;j++){
   const a=values[i],b=values[j],dz=a.slice(1).map((v,k)=>v-b[k+1]);
   const rms=Math.hypot(...dz)/7;
   field=Math.max(field,rms);
   const dl=Math.abs(a[0]-b[0]);
   pr=Math.max(pr,dl);
   const size=v=>Math.hypot(v[0],Math.hypot(...v.slice(1))/70);
   gap=Math.max(gap,100*Math.hypot(dl,rms/10)/Math.max(size(a),size(b),1e-12))
  }
  out.rows.push([d,...values.map(v=>v[0]),pr,field,gap]);
  out.maxGap=Math.max(out.maxGap,gap)
 }
 if(out.maxGap>5)warn('Paths diverge at matched travel');
 return out
}
