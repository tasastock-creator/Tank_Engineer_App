exec(open('guard157.py').read().split("edit('let events")[0])
patch('home52-ui',"today, '+greeting()+'?</h1>", """today,<span class="name157">'+greeting()+'?</span></h1>""")
p=base/'studio.css'
p.write_text(p.read_text()+"""
/* Home request and follow-up composer */
#home52 .name157{display:block;text-wrap:balance;overflow-wrap:anywhere}
#home52 .h52-composer .h52-composebar{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px;align-items:stretch}
#home52 .h52-composebar .h52-controls{display:contents}
#home52 .h52-composebar .h52-toggle,#home52 .h52-composebar #h52Mode,#home52 .h52-composebar #h52Send{
 box-sizing:border-box;width:100%;height:58px;min-width:0;max-width:none;margin:0;padding:4px 6px;justify-content:center;align-items:center;text-align:center;text-align-last:center;font-size:13px;line-height:1.16;border-radius:9px;cursor:pointer}
#home52 .h52-composebar .h52-toggle{display:flex;flex-direction:row;gap:6px}
#home52 .h52-composer #h52Free,#home52 .h52-composer #h52Provider{max-width:100%;min-width:0}
@media(max-width:805px){
 #home52 .h52-composer .h52-composebar{grid-template-columns:repeat(2,minmax(0,1fr));padding:10px;gap:8px}
 #home52 .h52-composebar #h52Send{grid-column:1/-1;width:calc(50% - 4px);justify-self:center}
 #home52 .h52-welcome h1{font-size:clamp(25px,7vw,36px)}
}
""")
patch('lab110','path152 Cone roof continuation','guard157 Adaptive movement control|path152 Cone roof continuation')
patch('lab110','const options={',"const options={guard157:{'':'Automatic · limit smooth movement','raw':'Legacy diagnostic · unrestricted'},")
edit('const tr=data.trace152,events=data.transitions154;',"""const tr=data.trace152,events=data.transitions154;
     const retries=data.retries157.length;""")
edit("summary.push([count,tr.length,events.length","summary.push([count,tr.length,retries,events.length")
edit("'Divisions','Stations','Restarts'","'Divisions','Stations','Cutbacks for travel','Restarts'")
edit('Intervals mark rejected Newton','Smooth trials exceeding one eighth of nominal roof thickness are retried at smaller increments down to 1/256 unless the legacy option is chosen. At that floor a large movement may remain. Matching paths can share the same accepted increments. This numerical heuristic is not a code rule. Intervals mark rejected Newton')
