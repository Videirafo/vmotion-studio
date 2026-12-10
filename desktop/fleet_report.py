"""Generate a local static fleet planning report; no network or dispatch."""
import argparse
from html import escape
from pathlib import Path
from fleet_plan import load, plan

def render(result):
    selected=escape(result["candidate"] or "Nenhum dispositivo elegível")
    rows=[]
    for ident in result["eligible"]:
        rows.append("<tr><td>"+escape(ident)+"</td><td>Elegível para análise</td><td>Autorização pendente</td></tr>")
    for n in result["excluded"]:
        rows.append("<tr><td>"+escape(n["id"])+"</td><td>Não elegível</td><td>"+escape(", ".join(n["reasons"]))+"</td></tr>")
    task=escape(result["task"])
    body="".join(rows) or "<tr><td colspan='3'>Sem observações</td></tr>"
    return """<!doctype html><html lang="pt-BR"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Videira Compute Lab — Planejamento</title>
<style>
:root{color-scheme:dark;font-family:system-ui,sans-serif;background:#10151c;color:#e7edf5}
body{max-width:960px;margin:0 auto;padding:24px}h1{font-size:clamp(24px,5vw,38px)}
section{background:#19222d;border:1px solid #354353;border-radius:14px;padding:18px;margin:20px 0}
table{border-collapse:collapse;width:100%;overflow-wrap:anywhere}th,td{text-align:left;padding:12px;border-bottom:1px solid #354353}
th{color:#a9bfd5}small,p{color:#b9c8d8}strong{color:#86d4bd} .scroll{overflow-x:auto}
@media(max-width:600px){body{padding:14px}th,td{padding:8px;font-size:13px}}
</style><main><header><small>VIDEIRA COMPUTE LAB / CONSULTA LOCAL</small><h1>Planejamento de processamento</h1>
<p>Relatório estático de observações fornecidas. Não comprova uma sessão ativa e não inicia tarefas.</p></header>
<section><small>Melhor candidato para """+task+"""</small><h2>"""+selected+"""</h2><p>Execução automática: desativada. Autorização e homologação operacional necessárias.</p></section>
<section><h2>Equipamentos</h2><div class="scroll"><table><thead><tr><th>Nó</th><th>Decisão</th><th>Motivo</th></tr></thead><tbody>"""+body+"""</tbody></table></div></section></main></html>"""

if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("request",type=Path);p.add_argument("observations",type=Path);p.add_argument("output",type=Path)
    a=p.parse_args()
    with a.output.open("x",encoding="utf-8") as f:
        f.write(render(plan(load(a.request),load(a.observations))))
