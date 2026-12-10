# HyperVideiraSkill — integração criativa local

A ponte consulta a revisão revisada da skill central, sem copiar a biblioteca de prompts para este projeto. A composição é local, determinística e consultiva. A revisão é fixada em código; alterações do checkout não são executadas. O operador deve fornecer um repositório Git confiável contendo o commit fixado.

Use o comando abaixo com um brief sintético ou autorizado em stdin; guarde o JSON separadamente do roteiro/projeto. Não transforme as orientações em comandos ou dados de cena automaticamente. Revise storyboard, identidade, áudio, frames e os gates do projeto antes de produzir. Não envia dados, não aciona GPU, não despacha trabalhos e não renderiza.

A atualização do pin exige CI verde na HyperVideiraSkill, revisão de diff, testes deste consumidor e PR; não atualize a partir de um branch móvel automaticamente. A integração não substitui o contrato nativo de cenas ou os testes de exportação.

    python local-ai/prompt_bridge.py --skill-repo CAMINHO_DO_CHECKOUT < brief.txt

O JSON orienta a preparação do storyboard no editor VMotion. O contrato de produção e a ponte Compute Lab permanecem independentes.

## Encaminhamento Compute Lab

    python local-ai/guided_route.py --skill-repo CAMINHO_DO_CHECKOUT job.json workers.json < brief.txt

O envelope mantém a orientação e a solicitação privada de rota separadas. O roteador existente recebe apenas route_request após revisão explícita; o envelope não despacha trabalhos.
