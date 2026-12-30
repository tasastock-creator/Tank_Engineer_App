from pathlib import Path
p=Path('build160/Tank_Engineer_App/js/assembly114.js')
s=p.read_text()
# Make additional path length available without changing tolerances.
s=s.replace('const limit158=finite158?Math.min(2000,Math.ceil(12*target158/ds158))','const limit158=finite158?Math.min(3840,Math.ceil(20*target158/ds158))')
s=s.replace('const probes159=arc.states.map','const probes159=arc.states.map')
p.write_text(s)
