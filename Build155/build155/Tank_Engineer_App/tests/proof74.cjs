const {chromium}=require('playwright'),a=require('node:assert/strict');
require('../js/sheets61.js');global.TankProject59=require('../js/project59-core.js');require('../js/rev61-core.js');
const b=Rev61.build({...TankProject59.parse('Design a 20 m diameter, 12 m high diesel tank'),tag:'TK-0002 STUDY',product:'Diesel / example only',level:10,roofType:'Cone roof',rise:1.6,count:6,plates:10,thickness:'12,10,10,8,8,8',density:7850,bottom:8,annular:1,annularThickness:10,roof:6,material:'Study only',floorWidth:2,floorLength:6,nozzles:'N1,1.3,145,350,8,Inlet\nN2,2.9,205,250,6,Outlet\nMH1,1,175,800,10,Access'});
(async()=>{const br=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
try{const p=await br.newPage();
await p.setContent('<style>@page{size:420mm 297mm;margin:0}body{margin:0}svg{display:block;width:419.7mm;height:296.7mm;break-after:page}</style>'+b.sheets.map(s=>s.svg).join(''));
a.equal(await p.locator('svg').count(),14);await p.pdf({path:process.argv[2],preferCSSPageSize:true,printBackground:true});
}finally{await br.close()}})()
