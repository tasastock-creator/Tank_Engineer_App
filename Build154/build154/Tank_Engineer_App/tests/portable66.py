"""Use a previously built portable ZIP on an unused local port. No GUI launch."""
import os,subprocess,signal,sys,json,time,tempfile,zipfile,urllib.request,urllib.error
from pathlib import Path
tests=Path(__file__).resolve().parent
root=tests.parents[2]
mode=sys.argv[1] if len(sys.argv)>1 else 'APPLE_MAC'
out=Path(sys.argv[2]).resolve() if len(sys.argv)>2 else Path(tempfile.mkdtemp())
out.mkdir(exist_ok=True,parents=True)
url='http://127.0.0.1:8751'
def send(which, data=b'{}', origin=url):
    req=urllib.request.Request(url+'/__freecad66/'+which,headers={'Origin':origin,'Content-Type':'application/json','X-Tank-Engineer':'66'},data=data)
    try:
        with urllib.request.urlopen(req,timeout=190) as resp:
            return resp.status,resp.read()
    except urllib.error.HTTPError as exc:return exc.code,exc.read()
with tempfile.TemporaryDirectory(prefix='Test CAD ') as tmp:
    z=root/'delivery110'/('Tank_Engineer_Pro_REV_051_'+mode+'.zip')
    subprocess.run(['unzip','-qq',str(z),'-d',tmp],check=True)
    wd=Path(tmp)/z.stem
    launch=[str(next(wd.glob('*.command'))),'--no-browser'] if mode=='APPLE_MAC' else [sys.executable,'-B','desktop-server.py','--no-browser']
    server=subprocess.Popen(launch,cwd=wd,start_new_session=True,env=dict(os.environ,HOME=tmp))
    try:
        for _ in range(80):
            if server.poll() is not None:raise Exception('Server could not start')
            try:
                with urllib.request.urlopen(url+'/__tank_engineer_desktop',timeout=3) as resp:
                    assert b'110 Revision 051' in resp.read()
                break
            except OSError:time.sleep(.1)
        else:raise Exception('Server not ready')
        req=json.dumps({"job":"benchmark","study":{"D":20,"H":12,"t":10,"level":10,"rho":840,"steel":7850,"E":200000,"nu":0.3,"k":45,"cp":480,"alpha":12,"ref":20,"inside":60,"outside":20,"hi":200,"ho":12,"time":3600,"n":24,"m":12,"solar":200,"azimuth":0,"pressure":0,"wind":0}}).encode()
        def post110(data,origin=url):
            q=urllib.request.Request(url+'/__study110',data,{'X-Tank-Engineer':'110','Content-Type':'application/json','Origin':origin})
            try:
                with urllib.request.urlopen(q,timeout=120) as r:return r.status,r.read()
            except urllib.error.HTTPError as e:return e.code,e.read()
        assert post110(req,'https://example.org')[0]==403
        assert post110(b'{}')[0]==422
        status,raw=post110(req)
        assert status==200,(status,raw[:120])
        result=json.loads(raw)
        assert len(result['frames'])==10 and len(result['values'])==288
        print('PASS package CCX',result['verticalResidual'])
        assert send('probe',origin='https://example.invalid')[0]==403
        assert send('probe',b'{"file":"test"}')[0]==400
        assert send('build',b'{}')[0]==400
        assert send('build',b'{"D":20,"H":12,"unknown":"field"}')[0]==422
        subprocess.run(['node',str(tests/'portable66-browser.cjs')],check=True,env=dict(os.environ,TEP_QA_DIR=str(out)))
        for name,tag,d,h,mode in [('sample','TK-0002',20,12,True),('manual','Trial-14',14,8,False)]:
            with zipfile.ZipFile(out/(name+'.zip')) as bundle:
                assert not bundle.testzip()
                r=json.loads(bundle.read('report.json'))
                assert r['ok'] and r['nativeReopened'] and r['stepReadBack'] and r['tag']==tag
                assert r['diameterM']==d and r['heightM']==h and r['illustrative']==mode
                assert r['nativeColours']==r['parts'] and r['solids']==r['stepSolids']
                print('Verified',tag,r['parts'],'components',r['solids'],'solids',r['faces'],'faces')
    finally:
        if server.poll() is None:os.killpg(server.pid,signal.SIGTERM)
        server.wait()
