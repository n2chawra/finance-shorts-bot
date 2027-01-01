import http.server,os,sys,base64
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'../../../..'));OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'stills')
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a,directory=ROOT,**k)
    extensions_map={**http.server.SimpleHTTPRequestHandler.extensions_map,'.js':'text/javascript','.mjs':'text/javascript'}
    def log_message(s,*a): pass
    def end_headers(s): s.send_header('Cache-Control','no-store'); super().end_headers()
    def do_POST(s):
        b=s.rfile.read(int(s.headers['Content-Length'])); n=os.path.basename(s.path)
        open(os.path.join(OUT,n),'wb').write(b); s.send_response(200); s.end_headers()
if __name__=='__main__': http.server.ThreadingHTTPServer(('127.0.0.1',int(sys.argv[1])),H).serve_forever()
