# Landing · Amanda Loren, Neuropsicóloga

Página única estática (HTML, CSS e JS puros). Conteúdo extraído só do site amandalorenpsi.com.br (ver `docs/servicos-extraidos.md`).

## Abrir no computador
Dê dois cliques em `index.html`, ou rode um servidor local na pasta:

    py -3 -m http.server 5510

e abra http://localhost:5510

## Onde mexer
- Textos: `index.html` (cada capítulo tem um comentário `<!-- N · Nome -->`).
- Cores e fontes: topo de `css/style.css` (`:root`).
- Animações, borboletas, loader e seletor pais/psicólogas: `js/main.js`.
- Fotos: `assets/img/` (WebP otimizado). Os originais ficam em `assets/originais/` (fora do Git).
- WhatsApp: número 5538992364645 nos links `wa.me` do `index.html` e nas mensagens em `js/main.js` (`mensagens`).

## Bibliotecas (CDN, versão fixa)
GSAP 3.12.5 + ScrollTrigger (cdnjs) e Lenis 1.1.18 (unpkg). Sem elas a página continua funcionando, só sem animação de scroll.

## Antes de publicar
Veja `docs/checklist-publicacao.md` (falta o número do CRP e o domínio).
