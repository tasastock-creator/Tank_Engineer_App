// Reproduce the additional heated 28-sector sensitivity runs.
// From Build155 run node extra155.cjs 64 or node extra155.cjs 128.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const n=Number(process.argv[2]);
if(![64,128].includes(n))throw Error('Use 64 or 128');
const root=path.join(__dirname,'build155/Tank_Engineer_App');
const origin=path.join(root,'tests/predict155.cjs');
const req=require('node:module').createRequire(origin);
let src=fs.readFileSync(path.join(root,'js/assembly114.js'),'utf8');
const fixture=fs.readFileSync(origin,'utf8');
function local(id){if(id==='../js/assembly114.js')return vm.runInThisContext(src);return req(id)}
vm.compileFunction(fixture,['require','process'])(local,{argv:['node',origin,'c','250','r'+n,'0','4','0']});
