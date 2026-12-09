"""Bridge for the existing Windows V Motion Studio workspace.
Store browser production jobs in the native private project directory. No network.
"""
import base64, hashlib, io, json, re, subprocess, wave
from pathlib import Path

LIMIT=1500000
KEY=re.compile(r"[a-f0-9]{64}\Z")
def verify(raw,node,repo):
    if not 0<len(raw)<=LIMIT:raise ValueError("Trabalho acima do limite.")
    j=json.loads(raw)
    if not isinstance(j,dict) or j.get("schema") not in ("vmotion.production/1","vmotion.production/2"):raise ValueError("Formato de produção inválido.")
    # The canonical JS contract is used, not a second approximate plan schema.
    r=subprocess.run([str(node),str(repo/"desktop"/"validate-job.mjs")],input=raw,capture_output=True,timeout=12)
    if r.returncode:raise ValueError("Trabalho rejeitado pelo contrato VMotion.")
    m=json.loads(r.stdout)
    if j.get("audio") is not None:
        a=j["audio"];b=base64.b64decode(a["wav"],validate=True)
        if len(b)>600000 or hashlib.sha256(b).hexdigest()!=a["sha256"]:raise ValueError("Hash da locução inválido.")
        with wave.open(io.BytesIO(b),"rb") as f:
            if f.getnchannels()!=1 or f.getsampwidth()!=2 or f.getframerate()!=24000 or abs(f.getnframes()/24000-m["seconds"])>.04:raise ValueError("Trilha não corresponde à duração.")
    return m

def ingest(raw,store,node,repo):
    m=verify(raw,node,repo);key=hashlib.sha256(raw).hexdigest()
    store.mkdir(parents=True,exist_ok=True)
    path=store/(key+".json")
    try:
        with path.open("xb") as f:f.write(raw)
    except FileExistsError:
        if path.is_symlink() or path.read_bytes()!=raw:raise ValueError("Arquivo existente divergente.")
    return {"id":key,**m,"stored":True,"rendered":False}

def inventory(store):
    rows=[]
    if not store.is_dir():return rows
    for p in sorted(store.glob("*.json"),key=lambda p:p.stat().st_mtime,reverse=True)[:50]:
        if not KEY.fullmatch(p.stem) or p.is_symlink() or p.stat().st_size>LIMIT:continue
        try:
            raw=p.read_bytes()
            if hashlib.sha256(raw).hexdigest()!=p.stem:continue
            j=json.loads(raw)
            rows.append({"id":p.stem,"engine":j["engine"],"width":j["width"],"height":j["height"],"frames":j["frames"],"fps":j["fps"],"audio":bool(j.get("audio"))})
        except (ValueError,KeyError,OSError):continue
    return rows

def render_command(store,key,repo,python,chrome=None):
    if not isinstance(key,str) or not KEY.fullmatch(key):raise ValueError("Trabalho inválido.")
    p=store/(key+".json")
    if p.is_symlink() or not p.is_file() or p.stat().st_size>LIMIT or hashlib.sha256(p.read_bytes()).hexdigest()!=key:raise ValueError("Trabalho ausente ou alterado.")
    out=store/(key+".mp4")
    if out.exists():raise ValueError("MP4 já existe; preserve a evidência.")
    cmd=[str(python),str(repo/"local-ai"/"render_job.py"),str(p),str(out)]
    if chrome:cmd+=["--chrome",str(chrome)]
    return cmd

def reference_catalog(root):
    config=root/"unified-library.json"
    if not config.is_file():return []
    if config.stat().st_size>4096:raise ValueError("Configuração inválida.")
    base=Path(json.loads(config.read_text(encoding="utf-8"))["catalog_directory"]).resolve(strict=True)
    cat=base/"catalog.json"
    if not cat.is_file() or cat.stat().st_size>2*1024*1024:raise ValueError("Catálogo inválido.")
    rows=json.loads(cat.read_text(encoding="utf-8"))["assets"]
    if not isinstance(rows,list) or len(rows)>2000:raise ValueError("Catálogo acima do limite.")
    return [{ "id":x["id"],"path":x["path"],"kind":x["kind"],"preview":bool(x.get("preview")),"rights":"unverified","use":"reference_only"} for x in rows if isinstance(x,dict) and re.fullmatch(r"[a-f0-9]{24}",str(x.get("id",""))) and isinstance(x.get("path"),str) and x.get("kind") in ("image","video","audio","document")]

def reference_preview(root,key):
    if not re.fullmatch(r"[a-f0-9]{24}",key):raise ValueError("Referência inválida.")
    if not any(x["id"]==key and x["preview"] for x in reference_catalog(root)):raise ValueError("Prévia indisponível.")
    base=Path(json.loads((root/"unified-library.json").read_text(encoding="utf-8"))["catalog_directory"]).resolve(strict=True)
    folder=(base/"previews").resolve(strict=True)
    if not folder.is_relative_to(base):raise ValueError("Diretório inválido.")
    path=folder/(key+".jpg")
    if path.is_symlink() or not path.is_file() or not path.resolve().is_relative_to(folder) or path.stat().st_size>5*1024*1024:raise ValueError("Prévia inválida.")
    return path
