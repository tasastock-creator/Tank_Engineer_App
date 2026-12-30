'use strict';
const {test}=require('node:test'),a=require('node:assert/strict'),A=require('../js/analysis74.js');
require('../js/sheets61.js');global.TankProject59=require('../js/project59-core.js');require('../js/rev61-core.js');
const p={...TankProject59.parse('Design a 20 m diameter, 12 m high diesel tank'),diameter:20,height:12,count:6,plates:8,thickness:'10',liquidDensity:840,stress:140,material:'test',basis:'Synthetic',level:12,ca:2,designTemp:20,eff:1,annular:0,density:7850,bottom:8,roofType:'Flat roof',roof:6};
const x={edition:'11',scope:'standard',nom:20,test:12,st:170,method:'one',vdpOK:true,press:0,vac:0,E:200000,nu:.3,stockL:16000,stockW:2400,kerf:5,edge:10,trim:5};
const near=(a1,b,t=1e-7)=>a(Math.abs(a1-b)<t,a1+' vs '+b);
test('20 × 12 gross and design/test separation',()=>{
 near(Math.PI*p.diameter**2*p.height/4,3769.9111843);const rows=A.shell(p,x);near(rows[0].td,8.8796);near(rows[0].tt,6.744705882);
 near(A.shell({...p,ca:3,liquidDensity:940},x)[0].tt,rows[0].tt);a.equal(rows.at(-1).need,6);
 a.throws(()=>A.shell({...p,eff:.85},x))
});
test('VDP offsets satisfy fixed point, both load branches',()=>{
 const rows=A.shell(p,{...x,method:'vdp'});
 for(const q of rows.slice(1)){
  near(q.td-2,.588*(q.h-q.xd/1000));near(q.tt,98/170*(q.ht-q.xt/1000));a(q.iterations>0)
 }
 a.throws(()=>A.shell(p,{...x,method:'vdp',vdpOK:false}))
});
test('missing, pressure, edition and geometry interlocks',()=>{
 for(const delta of [{press:null},{press:1},{edition:'10'},{vac:1},{test:14},{nom:23},{scope:'other'},{method:'x'}])a.throws(()=>A.shell(p,{...x,...delta}));
 for(const delta of [{ca:null},{designTemp:200},{basis:''},{level:7}])a.throws(()=>A.shell({...p,...delta},x))
});
test('3.2 worksheet contradictions cannot produce an approval',()=>{
 const b=Rev61.build({...p,diameter:3.2,height:3.2,level:3.2,liquidDensity:950,count:2,thickness:'8',ca:3,designTemp:200,eff:.85});
 const out=A.calculate(b,{...x,nom:3.2,installed:3048,press:31.39,extra:0,qs:.9,qr:.9,up:0});
 a.equal(out.courses.length,0);a.equal(out.rows.filter(r=>r[0]==='Archived worksheet only').length,4);a.match(out.rows.find(r=>r[0]==='Empty · wind')[2],/ratio -/);a.match(out.rows.find(r=>r[0]==='Liquid head')[2],/29.812/)
});
test('24 × 14 cone water and bolt envelope',()=>{
 const b=Rev61.build({...p,diameter:24,height:14,count:7,level:14,liquidDensity:1000,roofType:'Cone roof',rise:2});
 const out=A.calculate(b,{...x,nom:24,test:14,extra:0,qs:1,qr:1,up:0,bolts:24,bcd:25,boltCap:50});
 a.equal(out.courses.length,7);a(out.rows.some(r=>r[0]==='Rigid bolt circle'));a.equal(b.sheets.length,14)
});
test('37 × 15 floating study and buoyancy',()=>{
 const q={...p,diameter:37,height:15,level:13,liquidDensity:850};
 const z=A.deckStudy(q,{rim:100,depth:.8,deckKg:95000});near(z.draft*Math.PI*18.4**2*850,95000);a(z.freeboard>0&&z.top<15)
});
test('stock allocation, identity, separation and kerf',()=>{
 const s=A.nest(p,x);a.equal(s.length,24);a.equal(new Set(s.flatMap(b=>b.parts.map(v=>v.id))).size,48);
 for(const b of s){const [u,v]=b.parts;a(v.u>=u.u+u.w+x.kerf);a(v.u+v.w+x.edge<=b.w)}
 a.throws(()=>A.nest(p,{...x,stockL:7000}));
 a.deepEqual(A.sections({cuts:'400,500,300',bar:1000,kerf:5}).map(r=>r.left),[90,695])
});
test('uniform load benchmark vs pR/t and peak convergence',()=>{
 const coarse=A.fem(p,x,16,.01),fine=A.fem(p,x,32,.01);
 near(fine.points[96].mpa,10);near(fine.points[96].mm,.5);near(fine.points[0].mm,0);near(coarse.peak,fine.peak,.001);a(fine.residual<1e-8);
 a.throws(()=>A.fem(p,{...x,nu:.5}))
});
test('external verification mesh connectivity and course sets',()=>{
 const deck=A.inp(p,x);a.equal((deck.match(/\*SHELL SECTION/g)||[]).length,6);a(deck.includes('96,96,1,97,192\n'));a(deck.endsWith('*END STEP\n'))
});
