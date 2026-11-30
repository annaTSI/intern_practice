"""Trello REST helper. Credentials from environment only."""
import argparse, os, json, urllib.request, urllib.parse, urllib.error, sys

def api(method,path,**data):
    query=urllib.parse.urlencode({"key":os.environ["TRELLO_KEY"],"token":os.environ["TRELLO_TOKEN"]})
    req=urllib.request.Request("https://api.trello.com/1/"+path+"?"+query, data=urllib.parse.urlencode(data).encode() if data else None,method=method)
    try:
        with urllib.request.urlopen(req,timeout=20) as response: return json.load(response)
    except urllib.error.HTTPError as e: raise RuntimeError(f"Trello HTTP {e.code}; verify permissions and reconcile before retry") from None
    except urllib.error.URLError: raise RuntimeError("Trello network error; reconcile before retry") from None

def main():
    p=argparse.ArgumentParser(); s=p.add_subparsers(dest="cmd",required=True)
    for cmd,args in {"lists":["board"],"cards":["board"],"create":["list_id","name","description"],"comment":["card","text"],"move":["card","list_id"]}.items():
        q=s.add_parser(cmd)
        for a in args:q.add_argument(a)
    a=p.parse_args(); cmd=a.cmd
    if cmd=="lists": result=api("GET",f"boards/{a.board}/lists")
    elif cmd=="cards": result=api("GET",f"boards/{a.board}/cards")
    elif cmd=="create": result=api("POST","cards",idList=a.list_id,name=a.name,desc=a.description)
    elif cmd=="comment": result=api("POST",f"cards/{a.card}/actions/comments",text=a.text)
    else: result=api("PUT",f"cards/{a.card}",idList=a.list_id)
    print(json.dumps(result,indent=2))
if __name__=="__main__":
    try: main()
    except (KeyError,RuntimeError) as e: sys.exit(str(e))
