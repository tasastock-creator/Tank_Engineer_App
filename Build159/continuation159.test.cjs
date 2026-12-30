const {test}=require('node:test'), a=require('node:assert/strict');
require('../js/assembly114.js');
const B=global.Assembly114;
function fixture(f=1){
 const rows=Array.from({length:10},(_,j)=>[j+1,(j+1)/10,-f*(j+1),0,0,0,1e-10,2,.1]);
 return {rows,target158:1,bias159:0,probes159:rows.map(r=>Array(49).fill(r[2]))}
}
test('Compare fields, not only a minimum roof value',()=>{
 const d=fixture(),t=fixture(1.01);
 const r=B.path159([d,t]);a.equal(r.points.length,8);a.deepEqual(r.issues,[]);a.equal(r.points[0][1],-1.25);
 t.probes159[9][3]=10;
 a.match(B.path159([d,t]).issues.join(),/spread/);
 t.bias159=1;a.match(B.path159([d,t]).issues.join(),/unmatched/)
});
test('Loss of stability, load reversal and incomplete traces prevent clearance',()=>{
 const x=fixture(),d=fixture();d.rows[4][1]=.3;d.rows[6][5]=1;d.rows.pop();d.probes159.pop();
 const q=B.path159([x,d]);a.equal(q.points.length,7);
 for(const word of ['incomplete','reversal','onset','Indefinite','Missing'])a(q.issues.join().includes(word));
 a.match(B.path159([x]).issues[0],/Single/);
 d.rows[0][6]=NaN;a.match(B.path159([d,x]).issues.join(),/Residual/)
});
test('All 49 probes sample a manufactured radial linear field on different sectors and subdivisions',()=>{
 for(const n of [12,20,28,36])for(const count of [3,5,7,9]){
  const rings=[],u=[];
  for(let j=0;j<=count;j++){
   const r=5*(1+Math.cos(Math.PI*j/count)),base=u.length/6;
   rings.push({r,at:k=>base+(k%(r?n:1))});
   for(let i=0;i<(r?n:1);i++)u.push(0,0,(r+1)*.001,0,0,0)
  }
  const v=B.sample159(rings,10,n,u);a.equal(v.length,49);
  v.forEach((x,i)=>a(Math.abs(x-1-Math.ceil(i/12)*2.5)<1e-10))
 }
});
test('Rejected rotational trial cannot reach record/commit',()=>{
 const v=[0,0,0,1,0,0],zero=v.map(()=>0);
 let prev=0,count=0;
 const d=B.arc153(6,(y,l)=>({solve:b=>b,p:v,error:0,r:zero,neg:0}),(y,l)=>{
  a(l-prev<=.0150001);a.equal(l,y[3]);prev=l;count++;return [l]
 },100,.1,.1,false,true);
 a(count>=7);a.equal(count,d.rows.length);a(prev>=.1)
});
test('Step guard can follow a smooth limit point on a one degree of freedom equilibrium',()=>{
 // lambda = z - z^3, exact first turning point at z=1/sqrt(3)
 const r=B.arc153(6,(y,l)=>{
  const z=100*y[0],f=l-z+z**3,g=100*(1-3*z*z);
  return {solve:b=>[b[0]/g,0,0,0,0,0],p:[1,0,0,0,0,0],error:Math.abs(f),r:[f,0,0,0,0,0],neg:+(g<0)}
 },y=>[100*y[0],0,0],80,.05,1,false,true);
 a.equal(B.folds156(r.rows).length,1);
 a(Math.abs(Math.max(...r.rows.map(r=>r[1]))-2/Math.sqrt(27))<.001);
});
