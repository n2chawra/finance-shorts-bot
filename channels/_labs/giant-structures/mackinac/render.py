"""python render.py <scene> [scale=1] [--nocap]  -> stills/<scene>.png (1080x1920 * scale). Takes turns through a lock."""
import sys,os,subprocess,time,threading,http.server,tempfile,shutil
import serve
name=sys.argv[1]; scale=next((a for a in sys.argv[2:] if a[0]!='-'),'1'); cap='0' if '--nocap' in sys.argv else '1'
D=os.path.dirname(os.path.abspath(__file__)); png=f'{D}/stills/{name}.png'; err=f'{D}/stills/{name}.err'
lock=f'{D}/.lock'; t0=time.time()
while True:
    try: os.close(os.open(lock,os.O_CREAT|os.O_EXCL)); break
    except FileExistsError:
        try:
            if time.time()-os.path.getmtime(lock)>150: os.remove(lock)
        except OSError: pass
        time.sleep(1)
prof=tempfile.mkdtemp(); p=None
try:
    for f in (png,err):
        if os.path.exists(f): os.remove(f)
    s=http.server.ThreadingHTTPServer(('127.0.0.1',0),serve.H); threading.Thread(target=s.serve_forever,daemon=True).start()
    url=f'http://127.0.0.1:{s.server_address[1]}/channels/_labs/giant-structures/mackinac/index.html?s={name}&scale={scale}&cap={cap}'
    p=subprocess.Popen([r'C:\Program Files\Google\Chrome\Application\chrome.exe','--headless=new','--use-angle=d3d11','--ignore-gpu-blocklist','--hide-scrollbars','--remote-debugging-port=0',f'--user-data-dir={prof}','--window-size=540,960',url],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    t=time.time()
    while time.time()-t<110 and not (os.path.exists(png) or os.path.exists(err)): time.sleep(.3)
    time.sleep(.5)
    print(open(err,encoding='utf8').read() if os.path.exists(err) else (f'ok {png} {time.time()-t:.0f}s' if os.path.exists(png) else 'TIMEOUT'))
finally:
    if p: subprocess.run(['taskkill','/F','/T','/PID',str(p.pid)],capture_output=True)
    try: os.remove(lock)
    except OSError: pass
    shutil.rmtree(prof,ignore_errors=True)
