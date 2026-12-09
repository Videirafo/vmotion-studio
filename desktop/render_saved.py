"""Render one saved web production job using the installed Windows Studio tools.
Run only after closing native Studio; never competes with its active queue.
"""
import argparse, os, socket, shutil, subprocess, sys
from pathlib import Path
from bridge import render_command

def main(root,key):
    root=root.resolve();repo=Path(__file__).resolve().parents[1]
    if repo!=root/"unified-web":raise ValueError("Wrong workspace")
    with socket.socket() as s:
        s.settimeout(.5)
        if s.connect_ex(("127.0.0.1",8765))==0:raise RuntimeError("Feche o servidor Studio antes do render local.")
    sys.path.insert(0,str(root))
    from studio_core import NODE,bins,ram_mb
    if ram_mb()<2048 or shutil.disk_usage(root).free<3*1024**3:raise RuntimeError("Render exige 2 GiB RAM livre e 3 GiB disco livre.")
    ff,probe=bins();node=Path(NODE)
    if not node.is_file():raise RuntimeError("Node indisponível.")
    chrome=Path(os.environ.get("ProgramFiles","C:/Program Files"))/"Google/Chrome/Application/chrome.exe"
    if not chrome.is_file():raise RuntimeError("Chrome indisponível.")
    cmd=render_command(root/"projects/ui-v2/unified-jobs",key,repo,sys.executable,chrome)
    env=dict(os.environ);env["PATH"]=os.pathsep.join([str(node.parent),str(ff.parent),env.get("PATH","")])
    subprocess.run(cmd,env=env,check=True,timeout=420)
if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__);p.add_argument("root",type=Path);p.add_argument("id");a=p.parse_args();main(a.root,a.id)
