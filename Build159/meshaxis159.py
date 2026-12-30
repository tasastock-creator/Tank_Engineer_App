from pathlib import Path
p=Path('build159/Tank_Engineer_App/js/assembly114.js')
s=p.read_text()
old='let m=Math.max(1,Math.ceil(h*dr/H-1e-9));'
assert s.count(old)==1
s=s.replace(old,'''let m=x.axisMesh159&&x.arc153?2:Math.max(1,Math.ceil(h*dr/H-1e-9));''')
p.write_text(s)
