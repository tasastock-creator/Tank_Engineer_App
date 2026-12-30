from pathlib import Path
d=Path('desktop159/common')
p=d/'FREECAD_SETUP.txt'
s=p.read_text()
p.write_text(s[:s.index('2. Start')].replace('REVISION 051','REVISION 072')+"""2. Open your installed Tank Engineer Pro shortcut. The server starts
   automatically at http://127.0.0.1:8751. Direct CAD needs Node.js or Python 3
   and local FreeCAD. The Windows built-in viewer does not provide native CAD.
   The installer does not include the separate FreeCAD application.

"""+s[s.index('3. In AI'):])
