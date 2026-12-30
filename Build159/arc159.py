from pathlib import Path
s=Path('green159.py').read_text().split("  p.select_option('[data-field=mat150]")[0]
exec(s+"""
  for k,v in dict(heel158=1,reserve158=.5,gust158=190,survey158='8,8,8,8,8',joints158='1',future158=1,yield158=235,tensile158=400,sg158=1,test=12,pointCourse158=1,pointZ158=1.5,pointT158=3,normalBank158='150,150',fireBank158='400').items():p.fill('[data-field='+k+']',str(v))
  for k,v in dict(basis158='reviewed',roof158='other',serviceType158='existing',ventCheck158='yes',ventMode='normal').items():p.select_option('[data-field='+k+']',v)
  p.select_option("[data-field=mat150]","j2");p.fill("[data-field=yield150]","45");p.fill("[data-field=hard150]","1500")
  p.click('[data-act=tab2]')
  for key in ['cap158','wind158','service158','hydro158','localHt158','duty158','fire158']:
   t=p.locator('[data-read119='+key+']');assert t.count(),key
   t.first.click();p.wait_for_selector('#read119 pre:not(:empty)');print(key,p.inner_text('#read119 span'));p.keyboard.press('Escape')
  p.click('[data-act=tab12]');p.locator('summary').filter(has_text='Post-buckling').click()
  p.select_option('#ds114','0.1');p.select_option('#kin114','finite');p.click('#arc114')
  p.wait_for_selector('#export153',timeout=210000);print(p.inner_text('#result114')[:390]);assert 'Load reversals' in p.inner_text('#result114')
  p.locator('#station158').press('Home');assert 'station 1 ' in p.inner_text('#reading158')
  with p.expect_download() as dl:p.click('#export153')
  dl.value.save_as('Arc159.csv');assert not errors
  p.select_option('#ds114','0.05');assert not p.locator('#station158').count()
finally:
 print('page errors',errors);proc.terminate();proc.wait()
""")
