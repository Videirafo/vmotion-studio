"""Static project audit: local links, module imports, JS syntax, JSON, Python AST."""
import ast,collections,json,pathlib,re,subprocess,sys
from html.parser import HTMLParser
from urllib.parse import urlsplit,unquote
ROOT=pathlib.Path(__file__).resolve().parents[1]
def audit():
 files=subprocess.check_output(["git","ls-files","--cached","--others","--exclude-standard"],cwd=ROOT,text=True).splitlines()
 issues=[];checked=0;pages=0
 def link(f,u):
  parts=urlsplit(u)
  if parts.scheme or parts.netloc or not parts.path:return
  if not (ROOT/f).parent.joinpath(unquote(parts.path)).exists():issues.append((f,"missing reference",u))
 def js(f,s):
  nonlocal checked
  r=subprocess.run(["node","--input-type=module","--check"],input=s,text=True,capture_output=True)
  checked+=1
  if r.returncode:issues.append((f,"syntax",r.stderr[-600:]))
  for u in re.findall(r"""(?:from\s+|import\s*\()\s*["'](\.[^"']+)["']""",s):link(f,u)
 class Page(HTMLParser):
  def __init__(self,f):super().__init__();self.f=f;self.ids=[];self.script=None;self.cur=""
  def handle_starttag(self,tag,attrs):
   a=dict(attrs)
   if a.get("id"):self.ids.append(a["id"])
   for k in ("src","href"):
    if a.get(k):link(self.f,a[k])
   if tag=="script" and not a.get("src"):self.script=a.get("type","");self.cur=""
  def handle_data(self,s):
   if self.script is not None:self.cur+=s
  def handle_endtag(self,tag):
   if tag=="script" and self.script is not None:
    if self.script in ("","module","text/javascript"):js(self.f,self.cur)
    elif self.script=="importmap":
     try:
      for u in json.loads(self.cur)["imports"].values():link(self.f,u)
     except Exception as e:issues.append((self.f,"import map",str(e)))
    self.script=None
 for f in sorted(set(files)):
  p=ROOT/f
  if not p.is_file():continue
  try:
   if p.suffix==".html":
    pages+=1;h=Page(f);h.feed(p.read_text())
    for k,n in collections.Counter(h.ids).items():
     if n>1:issues.append((f,"duplicate id",k))
   elif p.suffix in (".js",".mjs"):
    if f not in ("3d/three.core.js","3d/three.module.js"):js(f,p.read_text())
   elif p.suffix==".py":ast.parse(p.read_text());checked+=1
   elif p.suffix==".json":json.loads(p.read_text());checked+=1
  except Exception as e:issues.append((f,"parse",str(e)))
 print(json.dumps({"pages":pages,"syntax_checks":checked,"issues":issues},ensure_ascii=False,indent=2))
 return not issues
if __name__=="__main__":sys.exit(0 if audit() else 1)
