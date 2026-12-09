"""Prepare a reversible installation in the existing native workspace.
Run only with the native server closed. No existing projects are changed.
"""
import argparse, ast, datetime, json, shutil, socket, sys
from pathlib import Path

def prepare(server,index,panel):
    imports="from urllib.parse import urlsplit"
    get_anchor="   if path=='/api/state':self.js(state());return"
    post_anchor="   if not 0<n<=262144:raise ValueError('Requisição inválida')"
    html_anchor='<button id="toggle-library"'
    for text,anchor in [(server,imports),(server,get_anchor),(server,post_anchor),(index,html_anchor), (index,"</body>")]:
        if text.count(anchor)!=1:raise ValueError("Native version not recognized; no changes.")
    if "unified-import" in server or "open-unified" in index:raise ValueError("Already integrated.")
    server=server.replace(imports,imports+"\nfrom unified_bridge import ingest as unified_ingest, inventory as unified_inventory, reference_catalog, reference_preview",1)
    server=server.replace(get_anchor,"   if path=='/unified-panel.js':self.file(UI/'unified-panel.js');return\n   if path=='/api/unified-jobs':self.js(unified_inventory(STORE/'unified-jobs'));return\n   if path=='/api/unified-references':self.js(reference_catalog(ROOT));return\n   if path.startswith('/unified-preview/'):self.file(reference_preview(ROOT,path[17:]));return\n"+get_anchor,1)
    server=server.replace(post_anchor,"   if self.path=='/api/unified-import':\n    if not 0<n<=1500000:raise ValueError('Limite de trabalho')\n    raw=self.rfile.read(n)\n    if len(raw)!=n:raise ValueError('Trabalho incompleto')\n    self.js(unified_ingest(raw,STORE/'unified-jobs',NODE,ROOT/'unified-web'));return\n"+post_anchor,1)
    index=index.replace(html_anchor,'<button id="open-unified">Estúdio integrado</button>'+html_anchor,1).replace("</body>",panel+'<script src="/unified-panel.js" defer></script></body>',1)
    ast.parse(server)
    return server,index

def install(root,repo):
    root=root.resolve();repo=repo.resolve()
    if repo!=root/"unified-web":raise ValueError("Place approved VMotion clone in unified-web.")
    ui=root/"ui-v2"
    if not (root/"projects").is_dir() or not (ui/"launch.py").is_file():raise ValueError("Native workspace not found.")
    source=repo/"desktop"
    for name in ("bridge.py","panel.html","panel.js","validate-job.mjs"):
        if not (source/name).is_file():raise ValueError("Incomplete bridge.")
    with socket.socket() as s:
        s.settimeout(.5)
        if s.connect_ex(("127.0.0.1",8765))==0:raise RuntimeError("Close the native Studio server cleanly before applying. No files modified.")
    oldserver=(ui/"server.py").read_text(encoding="utf-8");oldindex=(ui/"index.html").read_text(encoding="utf-8")
    server,index=prepare(oldserver,oldindex,(source/"panel.html").read_text(encoding="utf-8"))
    if any((ui/name).exists() for name in ("unified_bridge.py","unified-panel.js")):raise ValueError("Bridge files already exist.")
    backup=root/("unified-backup-"+datetime.datetime.now().strftime("%Y%m%d-%H%M%S-%f"))
    backup.mkdir()
    for name in ("server.py","index.html"):shutil.copy2(ui/name,backup/name)
    try:
        shutil.copy2(source/"bridge.py",ui/"unified_bridge.py");shutil.copy2(source/"panel.js",ui/"unified-panel.js")
        (ui/"server.py").write_text(server,encoding="utf-8");(ui/"index.html").write_text(index,encoding="utf-8")
    except Exception:
        for name in ("server.py","index.html"):shutil.copy2(backup/name,ui/name)
        for name in ("unified_bridge.py","unified-panel.js"):(ui/name).unlink(missing_ok=True)
        raise
    return {"installed":True,"backup":str(backup),"projects_modified":False}
if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__);p.add_argument("root",type=Path);a=p.parse_args();print(json.dumps(install(a.root,Path(__file__).resolve().parents[1]),ensure_ascii=False))
