# Auditoria de integração — V8
Data: 2026-12-08. Escopo: vmotion-studio (base 6d7beea) e leitura dos contratos de studio_live, studio_projects e hybrid_render da HyperVideiraSkill (ed03cb7). Não é auditoria de todos os repositórios da organização nem revisão de segurança profissional.
 
## Inventário e resultado
- Base web: 20 HTML, 33 JS/MJS (incluindo Three.js), 5 Python. Não há Java, servidor HTTP de aplicação, API pública ou pipeline CI pré-existente neste repositório. JavaScript é diferente de Java.
- As 20 páginas foram abertas em Chrome headless a 320 px, sem exceções JavaScript registradas durante abertura nem overflow horizontal. Isso não comprova todos os controles, WebGL/GPU de todos os aparelhos, acessibilidade completa ou qualidade artística.
- Auditoria estática: links locais e imports relativos detectados, IDs duplicados, sintaxe JS/HTML inline, import maps, AST Python e JSON. Dependências vendorizadas Three.js não são revalidadas em profundidade. Não é scanner de vulnerabilidades.
- Testes do motor externo selecionados: 14 testes studio_* e 3 hybrid_render, aprovados no checkout acima. Contratos de produção externos não são intercambiáveis com a história web (schema próprio; fila híbrida aceita storyboard de camadas sólidas; registro Studio trabalha com cenas de template). Nenhum serviço remoto foi iniciado.
 
## Módulos e lacunas
| Módulo | Estado verificado | Trabalho restante |
|---|---|---|
| Painel e navegação | 19 ferramentas cadastradas; 20 páginas abertas | Design system único, navegação contextual, revisão visual humana, teclado e leitor de tela |
| Histórias | Geração local de voz testada V7, direção 2D, exportação WebM | Timeline multitrack real unificada, undo/redo, transições entre planos, ações e lip sync fonético |
| Animação rápida e rig | Editores existentes e abertura validada | Contratos e biblioteca compartilhados, testes de cada interação |
| 3D e câmera | Three.js e editores existentes, abertura validada | Rig facial/corporal de personagem pessoal, render 3D final, assets e materiais compartilhados, testes GPU reais |
| Documentário | Planejamento | Transformar roteiro e fontes em produção executável, sem inventar fontes |
| Biblioteca e materiais | Ferramentas procedurais existentes | Catálogo unificado com busca, tags, versões e previews |
| Personagem IA | Adaptador ComfyUI local; teste de protocolo com fixtures | Inferência real em hardware aprovado, checkpoint/licença, segmentação e aprovação da identidade |
| Áudio | Kokoro PT-BR browser; efeitos e trilhas; Piper local | Mais timbres reais, interpretação, visemas fonéticos, masterização, falhas de rede/cancelamento |
| Projetos | V8 adiciona histórias nomeadas em IndexedDB, backup/importação | Migração do resto dos editores, controle de concorrência de abas, revisão de quotas, sincronização opcional |
| Exportação | V8 HD/Full HD WebM, MP4 Python com recibo hash e codecs | Fila de produção integrada, progresso, render offline determinístico, entrega direta do painel |
| Backend | SQLite e fila segmentada no motor externo, testes focados passam | Contrato comum versionado, adaptadores de entrada, worker autenticado, quotas, cancelamento, observabilidade |
| Segurança | Local-first; sem API pública; hashes de modelo e WAV | Revisão de dependências/CDN, CSP, verificação de licença, gestão de segredos, autenticação e isolamento antes de qualquer servidor público |
| Qualidade | Auditoria estática e contratos | CI executado remotamente, regressão de navegador automatizada, testes Android/iOS reais, revisão de vídeo/áudio e acessibilidade |
 
## Correções V8
- Painel direciona criação à história; central de produção e laboratório não descrevem mais a voz neural como exclusivamente externa.
- Projeto completo inclui plano, arte pessoal rigada utilizada, PCM mono 24 kHz (resampling/downmix quando necessário), hash SHA-256 por WAV e visemas. Limite de 20 histórias locais e 14 MiB por pacote; IndexedDB com catálogo e conteúdo em transação única. O hash detecta corrupção de áudio, não autentica autoria. Arquivo de backup é privado e não contém os modelos neurais. Outros editores continuam separados. A geração ainda grava o slot de rascunho V7, que é distinto de salvar projeto nomeado.
- Resolução WebM HD ou Full HD (render do canvas em 1080x1920, não mera ampliação posterior). MP4 local H.264 CRF 20/AAC 128 kbps com preflight de dimensões, formato, codecs e duração, verificação das trilhas e não sobrescrita.
- QA real: quatro locuções originais salvas, catálogo, reabertura, exportação/importação de backup e cópia; Full HD WebM VP8/Opus e conversão H.264/AAC de 4,010333 s. Testes de contrato verificam rejeição de WAV adulterado e arte ausente. Não foi feito backup de foto pessoal real. Não há sincronização remota.
 
## Arquitetura proposta (não implementada como API)
Navegador -> contrato de projeto comum e mídia privada -> gateway local autenticado -> fila SQLite -> workers de voz/ComfyUI/Three/FFmpeg -> verificador -> entrega com manifesto. Preservar execução no navegador onde funciona. Não introduzir Java/Spring Boot sem requisito concreto: Python já integra os motores e JavaScript atende a UI. O Pages é frontend estático e não hospeda o backend. Não publicar endpoints de GPU/FFmpeg/ComfyUI diretamente, nem misturar outros serviços da VPS. A implantação comercial requer licenças, autenticação, limites de custo, autorização, backups, logs e homologação.
 
## Rodar localmente
No VS Code, abrir o clone, usar Node 22 e Python 3.12+:
```sh
python -m http.server 8080 --bind 127.0.0.1
# Abrir http://127.0.0.1:8080/story.html em um navegador
python tools/audit.py
node test-story.mjs
node test-story-projects.mjs
python -B -m unittest discover -s local-ai -p 'test_*.py'
python local-ai/story_export.py entrada.webm saida.mp4
```
FFmpeg/FFprobe necessários para MP4. Em Windows, Python pode ser chamado por py. Modelo e dependências neurais são carregados na primeira geração; no navegador físico performance e compatibilidade precisam de revisão.
