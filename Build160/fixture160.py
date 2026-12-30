from pathlib import Path
p=Path('build160/Tank_Engineer_App/tests/study151.test.cjs')
s=p.read_text()
assert '1.8661371465827339' in s
p.write_text(s.replace('near(m.factor,1.8661371465827339,1e-6);','''// Dense generalized eigenvalue, consistent linear wall pressure (eigencheck160.py).
 near(m.factor,1.8770842451831202,1e-6);'''))
