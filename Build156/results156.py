import json,numpy as np,csv
with open('Refinement156.csv','w') as out:
 w=csv.writer(out);w.writerow(['From','To','Time s','Displacement difference %','Peak stress difference %','Peak MPa','Max movement difference mm'])
 prev=None
 for count,key in zip([16,32,64,128],['adaptive','fine','r64','r128']):
  data=json.load(open('field156'+key+'.json'))
  u=np.array(data['fields']);p=np.array([v['peak'] for v in data['history']])
  print(u.shape,len(p))
  if prev is not None:
   vals=[]
   for j,(a,b,c,d) in enumerate(zip(prev,u,stress,p)):
    r=[100*np.linalg.norm(a-b)/max(np.linalg.norm(a),np.linalg.norm(b)),100*abs(c-d)/max(c,d),d,max(np.linalg.norm(a-b,axis=1))]
    w.writerow([count//2,count,data["history"][j]["seconds"],*r]);vals.append(r)
   print(np.max(vals,axis=0),vals[-1])
  prev=u;stress=p
