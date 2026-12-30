from pathlib import Path
s=Path('green159.py').read_text().split("  p.select_option('[data-field=mat150]")[0]
exec(s+"""
  for k,v in [('ground155',0.1),('allow155',20),('live155',50)]:p.fill('[data-field='+k+']',str(v))
  p.select_option('[data-field=path152]','adaptive')
  p.select_option('[data-field=predict155]','yes')
  p.click('[data-act=tab2]');assert p.locator('[data-read119=snow155]').count()>=1
  p.click('[data-act=tab12]');p.locator('summary').filter(has_text='Post-buckling').click()
  p.select_option('#ds114','0.1');p.select_option('#div114','0');p.click('#pair114')
  p.wait_for_timeout(3500);print(p.inner_text('#feedback114'))
  p.wait_for_selector('#paired154',timeout=230000)
  with p.expect_download() as dl:p.click('#paired154')
  csv=Path(dl.value.path()).read_text();assert len(csv.strip().splitlines())>5
  print(csv[:170]);assert not errors
  assert p.locator("#result114 svg").count()>=3
  with p.expect_download() as dl:p.click("#audit156")
  assert len(Path(dl.value.path()).read_text().strip().splitlines())==31
  with p.expect_download() as dl:p.click("#saveNodes155")
  assert "128 dx mm" in Path(dl.value.path()).read_text();assert "Vector difference" in Path(dl.value.path()).read_text()
  p.click("#solve114");p.wait_for_selector("#pathCsv152",timeout=230000);assert "Adaptive restart count" in p.inner_text("#result114");assert not errors
  p.locator('#result114').first.screenshot(path='Pair159.png')
finally:
 print('page errors',errors);proc.terminate();proc.wait()
""")
