const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const q="Design a 20-metre diameter, 12-metre-high diesel storage tank. Create the 3D model, technical drawings, shell plate layouts, nozzle schedule, bill of materials and preliminary engineering calculations. Give a set of animated Visuals as well shoeing liquid flow and Heat tolerances, Use FreeCAD and my authorised API standards.";
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
try{
const page=await browser.newPage({viewport:{width:1680,height:1188}});
for(let n of ['project59-core','rev61-core','sheets61','model61','cad61'])await page.addScriptTag({path:'js/'+n+'.js'});
const sample=await page.evaluate(q=>{
 const b=Rev61.build(TankProject59.parse(q)),s=b.spec;
 const renders=[{labels:true},{cutaway:true,azimuth:152,elevation:32},{exploded:true,azimuth:140,elevation:20}].map(o=>{let c=document.createElement('canvas');c.width=1800;c.height=1200;Model61.render(c,s,o);return c.toDataURL()});
 return {renders,sheets:b.sheets,macro:Cad61.macro(s),s,flags:b.flags}
},q);
console.log(sample.flags);assert.equal(sample.sheets.length,9);
const out=process.env.PREVIEW_DIR||'/tmp/preview61';fs.mkdirSync(out,{recursive:true});
fs.writeFileSync(out+'/Tank-R007.FCMacro',sample.macro);fs.writeFileSync(out+'/spec.json',JSON.stringify(sample.s,null,2));
for(let i=0;i<3;i++)fs.writeFileSync(out+'/R007-'+['Assembly','Cutaway','Exploded'][i]+'.png',Buffer.from(sample.renders[i].split(',')[1],'base64'));
for(let f of sample.sheets)fs.writeFileSync(out+'/'+f.id+'.dxf',f.dxf);
await page.setContent('<style>@page{size:A3 landscape;margin:0}body{margin:0}article{width:420mm;height:296.8mm;break-after:page}article:last-child{break-after:auto}svg{display:block;width:100%;height:100%}</style>'+sample.sheets.map(s=>'<article>'+s.svg+'</article>').join(''));
await page.pdf({path:out+'/R007-Drawings-A3.pdf',preferCSSPageSize:true,printBackground:true});
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)})
