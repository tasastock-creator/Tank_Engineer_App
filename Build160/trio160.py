from pathlib import Path
s=Path('green160.py').read_text().split("  p.select_option('[data-field=mat150]")[0].replace("8751","8796")
s=s[:s.index('src=')]+"""proc=subprocess.Popen([sys.executable,'-m','http.server','8796','--bind','127.0.0.1'],cwd='build160/Tank_Engineer_App',stderr=subprocess.DEVNULL)
"""+s[s.index('try:'):]
exec(s+"""
  p.click('[data-act=tab12]');p.locator('summary').filter(has_text='Post-buckling').click()
  p.select_option('#series114','step');p.fill('#bias114','1')
  p.click('#arc114')
  p.wait_for_selector('#download159',state='attached',timeout=280000)
  p.wait_for_function("!document.querySelector('#arc114').disabled",timeout=280000)
  print(p.inner_text('#audit159'));print(p.inner_text('#result114')[:520])
  p.locator('summary').filter(has_text='Follow paths through reversals').click()
  with p.expect_download() as pathdl:p.click('#trace160')
  pathdl.value.save_as('Ordered160.csv');assert len(Path('Ordered160.csv').read_text().strip().splitlines())>10
  p.locator('summary').filter(has_text='Compare first crossings').click()
  for id,file in [('download159','Compare160.csv'),('export153','Sweep160.csv')]:
   with p.expect_download() as dl:p.click('#'+id)
   dl.value.save_as(file)
  assert len(Path('Compare160.csv').read_text().strip().splitlines())==9
  assert {r.split(',')[-1] for r in Path('Sweep160.csv').read_text().strip().splitlines()[1:]}=={'1','2','3'}
  p.fill('#bias114','0');assert p.locator('#audit159').count()==0
  p.select_option("#series114","pair160");p.click("#arc114")
  p.wait_for_function("!document.querySelector('#arc114').disabled",timeout=150000)
  assert "Formulation comparison" in p.inner_text("#audit159");print(p.inner_text("#audit159"))
  print('page errors',errors);assert not errors
finally:
 proc.terminate();proc.wait()
""")
