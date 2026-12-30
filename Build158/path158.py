from pathlib import Path
p=Path('build158/Tank_Engineer_App/js/assembly114.js');s=p.read_text()
def edit(a,b):
 global s
 assert a in s,a
 s=s.replace(a,b)
edit('check(max(state.filter((v,i)=>i%6>=3))<.15,','check(rotation158(state,false).angle<.15,')
edit('const plastic157=[],angles158=[];',"""const plastic157=[],angles158=[];
   const target158=x.extend156?(x.target158??2):1,ds158=x.ds153||.05;
   check([1,2,3,4].includes(target158),'Invalid arc target');
   const limit158=finite158?Math.min(2000,Math.ceil(12*target158/ds158)):(x.extend156?320:160);""")
edit('},x.extend156?320:160,x.ds153||.05,x.extend156?2:1,plastic);','},limit158,ds158,target158,plastic);')
edit('return {rows:arc.rows,plastic157,angles158,reason','return {rows:arc.rows,plastic157,angles158,target158,limit158,finite158,reason')
p.write_text(s)
