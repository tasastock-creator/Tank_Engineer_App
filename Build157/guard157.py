from pathlib import Path
base=Path('build157/Tank_Engineer_App')
def patch(file,a,b):
 p=base/'js'/(file+'.js');s=p.read_text();assert a in s,a;p.write_text(s.replace(a,b,1))
def edit(a,b):patch('assembly114',a,b)
edit('let events152=0;','const retries157=[];let events152=0;')
edit('     totalIt+=solution.iterations;',"""     // Reject a smooth but overlong trial. Preserve discontinuities at the load floor.
     const cap157=x.guard157==='raw'?Infinity:p.roof/8;
     if(travel>cap157&&delta>floor){
      retries157.push([fraction,delta,travel,cap157]);
      state=backup;events152=before;delta/=2;continue
     }
     totalIt+=solution.iterations;""")
edit('delta=Math.min(1/(div154*(transitions154.length?2:1)),delta*2)','delta=Math.min(1/(div154*(transitions154.length?2:1)),delta*(travel>cap157/2&&!cause?1:2))')
edit('trace152,transitions154','trace152,retries157,transitions154')
