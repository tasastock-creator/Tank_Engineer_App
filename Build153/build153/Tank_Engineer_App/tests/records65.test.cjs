const test=require('node:test'),assert=require('node:assert/strict');
require('../js/records65.js');
const R=global.Records65;
const date='2026-04-09';
const sample=[
 'A,shell,ut,0,0,,,9.2,mm,2026-04-04',
 'B,shell,temp,90,3,,,-4.5,C,2026-04-05',
 'C,floor,loss,,,-6,8,100,%,2026-04-06',
 'D,roof,stress,,,0,0,35,MPa,2026-04-07',
 'E,roof,deviation,,,3,-4,-2.8,mm,2026-04-08'
];
function fixture(){
 const project={diameter:20,height:12,roofType:'Cone roof',rise:1.8};
 const j={id:'home-1',tankId:'tank-1',project};
 const s={home52:{sessions:[j]},tanks:[{id:j.tankId,homeSessionId:j.id}],
   active:{tankId:j.tankId,inspectionId:'inspect-1'},inspections:[{tankId:j.tankId,id:'inspect-1'},{tankId:j.tankId,id:'inspect-2'}]};
 const b={id:'batch-1',jobId:j.id,tankId:j.tankId,inspectionId:'inspect-1',source:'Synthetic A',geometry:{...project},
   points:R.parse([R.header,...sample].join('\n'),project)};
 s.records65={version:1,items:[b]};
 return {s,j,b}
}
test('Local frame, roof projection, labels, signed units and most recent date first',()=>{
 const {s,j}=fixture();
 assert.ok(R.validate(s));
 const actual=R.from(s,j);
 assert.deepEqual(actual.map(p=>p.label),['E','D','C','B','A']);
 assert.deepEqual(actual[0],{surface:'roof',metric:'deviation',x:3,y:-4,z:12.9,value:-2.8,label:'E',date:'2026-04-08',source:'CSV · Synthetic A'});
 assert.equal(actual[1].z,13.8);assert.equal(actual[2].z,0);
 assert.equal(actual[3].x,10);assert.ok(Math.abs(actual[3].y)<1e-9);assert.equal(actual[3].z,3);
 assert.equal(actual[4].x,0);assert.equal(actual[4].y,10);
});
test('Old geometry and different inspections never silently display on the current design',()=>{
 const {s,j,b}=fixture();
 j.project.rise=2;assert.equal(R.from(s,j).length,3);
 j.project.roofType='Flat roof';assert.equal(R.from(s,j).length,3);
 Object.assign(b.geometry,{roofType:'Flat roof',rise:null});assert.equal(R.from(s,j)[0].z,12);
 j.project.diameter=18;assert.deepEqual(R.from(s,j),[]);assert.ok(R.validate(s));
 j.project.diameter=20;j.project.height=11;assert.deepEqual(R.from(s,j),[]);
 j.project.height=12;s.active.inspectionId='inspect-2';assert.deepEqual(R.from(s,j),[]);
 s.active.inspectionId='inspect-1';assert.equal(R.from(s,j).length,5);
 assert.deepEqual(R.from(s,{...j,id:'other'}),[]);s.active.tankId='other';assert.deepEqual(R.from(s,j),[]);
 R.detach(s,'unrelated');assert.equal(s.records65.items.length,1);
 R.detach(s,j.id);assert.equal(s.records65.items.length,0);assert.ok(R.validate(s));
});
test('CSV is bounded and rejects invalid units, locations, dates, text and duplicate rows',()=>{
 const {j}=fixture(),parse=(line,p=j.project)=>R.parse(R.header+'\r\n'+line,p);
 const row=sample[0],bad=[
  '',row+'\n'+row,row+',',row.replace('2026-04-04','2026-02-29'),row.replace('shell','any'),row.replace('0,0','360.1,0'),
  row.replace('0,0','0,-1'),row.replace('0,0','0,12.1'),row.replace('0,0','0,'),row.replace(',,,',',3,,'),row.replace('mm','in'),
  row.replace('9.2','0'),row.replace('9.2',''),row.replace('9.2','Infinity'),row.replace('9.2','0x80'),row.replace('A','<img>'),
  sample[1].replace('-4.5','-273.2'),sample[2].replace('100','100.1'),sample[2].replace('-6','-6.01'),
  sample[3].replace('35','-1'),sample[3].replace(',,,',',0,,'),sample[4].replace('3,-4',',-4')
 ];
 for(const line of bad)assert.throws(()=>parse(line),Error,line);
 assert.throws(()=>R.parse('wrong header\n'+row,j.project),/header/);
 assert.throws(()=>parse(sample[3],{...j.project,roofType:'Unknown'}),/actual/);
 assert.throws(()=>parse(sample[4],{...j.project,roofType:'Open'}),/actual/);
 assert.equal(parse(row.replace('0,0','360,12').replace('9.2','"9.2"'))[0].b,12);
 assert.equal(parse(sample[1].replace('C,','°C,'))[0].value,-4.5);
});
test('Store validation fails closed for invalid batch or record shapes and broken references',()=>{
 assert.equal(R.validate({}),true);
 for(const mutate of [
  (s,b)=>b.tankId='unknown',(s,b)=>b.inspectionId='other',(s,b)=>b.jobId='other',(s,b)=>b.source='<script>',
  (s,b)=>b.points[0].value=NaN,(s,b)=>b.points[1].raw='payload',(s,b)=>b.points[2].a=1000,
  (s,b)=>b.points[3].date='2025-02-29',(s,b)=>b.points[0].metric=['ut'],(s,b)=>b.geometry.height=-10,
  (s,b)=>s.records65.items.push({...b,id:'batch-2'}),(s,b)=>s.records65.items.push({...b,source:'other'}),
  s=>s.records65.version=2,s=>s.records65={version:1,items:[],extra:true}
 ]){
  const {s,j,b}=fixture();mutate(s,b);assert.throws(()=>R.validate(s));assert.deepEqual(R.from(s,j),[])
 }
});
test('Only located, dated UT, digital twin and staged floor records for this job are mapped',()=>{
 const {s,j}=fixture();delete s.records65;
 const link={inspectionId:s.active.inspectionId,tankId:j.tankId},row={id:'UT-A',inspectionId:s.active.inspectionId,location:'270°',current:'9.9',currentDate:date,elevationM:'4.0'};
 s.ut=[row,{...row,location:'plate #6'},{...row,elevationM:''},{...row,currentDate:'bad'},{...row,notes:'Imported from Document Intelligence'},{...row,tankId:'other'},{...row,inspectionId:'inspect-2'}];
 s.floor=[{...link,id:'F',loss:25}];
 const map={...link,ref:'B1',rows:[{tag:'D-A',surface:'shell',a:0,b:5.25,thickness:8,date},{tag:'D-B',surface:'floor',a:-4,b:1,thickness:8.2,date}]};
 s.pro33={maps:[map,{...map,inspectionId:'inspect-2'}]};
 const b={...link,id:'B2',kind:'MFL',rows:[{pointId:'I-A',xM:5,yM:0,value:25,kind:'MFL',date}]};
 const extra=b.rows[0];
 b.rows.push({...extra,date:''},{...extra,xM:11},{...extra,zone:'EXAMPLE'},{...extra,notes:'Demonstration only'});
 s.advanced27={imports:[b,{...b,inspectionId:'inspect-2'},{...b,tankId:'other'},{...b,id:'B1',kind:'UT',rows:[{...extra,kind:'UT'}]}]};
 const rec=R.from(s,j);
 assert.deepEqual(rec.map(p=>p.label),['UT-A','D-B','D-A','I-A']);assert.equal(rec[0].x,-10);
 assert.equal(rec[3].metric,'loss');assert.match(rec[3].source,/Staged MFL/);
});
test('Viewer limit selects the newest 50,000 across separate sources',()=>{
 const {s,j}=fixture();
 const row={surface:'floor',a:0,b:0,thickness:7,date:'2025-01-01'};
 s.pro33={maps:Array.from({length:5},(_,i)=>({...s.active,ref:'Test '+i,rows:Array.from({length:10000},(_,n)=>({...row,tag:'P'+n}))}))};
 const rec=R.from(s,j);assert.equal(rec.length,50000);assert.equal(rec[0].label,'E');assert.equal(rec.at(-1).label,'P5')
});
