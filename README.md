# Donna Sorvetes · Matão/SP

Vitrine digital da **Donna Sorvetes – Matão/SP**: Ituzinhos, potes de sorvete (2 L, 3 L e 5 L), picolés e linha Totale, com endereço, horário e telefone da loja.

O site é uma página estática (HTML, CSS e JavaScript sem dependências), feita para celular em primeiro lugar. Não tem checkout, pagamento, carrinho nem painel administrativo.

**Endereço publicado:** https://donna-sorvetes-matao.pages.dev

## O que tem na página

- **Hero** com o nome DONNA como monumento e a foto do freezer da Donna no lugar do "O".
- **Sabores** em cards no estilo cardápio digital: placa colorida arredondada com o **recorte do produto saindo por cima** (fundo transparente) e base clara com o tipo do produto e o sabor em negrito. Três abas: Ituzinhos (8 sabores), Potes (4) e Picolés e cones (picolé de chocolate, linha Totale, cascão e copo Donna). Cada card de Ituzinho tem o botão "+ Minha lista", que marca o sabor direto na lista logo abaixo. Abaixo dos cards de cada aba ficam os demais sabores já divulgados pela Donna.
- **Sua lista de Ituzinhos** (coisa viva): 24 sabores em botões que montam uma lista para copiar e levar na conversa com a loja. A lista não é pedido, não reserva sabores e não tem valor.
- **Sobre** com a foto do copo como capitular.
- **Como comprar**: acordeão em quatro passos (monte a lista, confirme com a loja, retire em Matão, leve para casa).
- **Contato** em linhas de display, com link para o mapa e para o telefone.
- **Chamada final** e rodapé com o nome em largura total.

## Dados comerciais

- Preços, condições de entrega, atacado e disponibilidade diária de sabores **não foram confirmados** e por isso aparecem como "consulte a loja" / "confirme com a loja".
- Endereço, telefone, horário e mapa usam informações públicas do Instagram local (`@donnasorvetesmatao`) e do Google Maps; confirme antes de publicar mudanças.
- As fotos de produtos são do Instagram oficial `@donnasorvetesoficial` e estão creditadas no rodapé. Não há fotos próprias da loja de Matão neste projeto.
- Os recortes dos cards (`assets/img/sabores/cut/`) foram feitos a partir dessas fotos oficiais: parte por remoção de fundo direta (picolé, Totale, açaí, cascão, copo) e parte por edição com IA de imagem para isolar embalagem/pote que só apareciam em fotos com vários produtos juntos (Ituzinhos e potes). A embalagem reproduz o design real das fotos, mas vale conferir antes de tratar como foto oficial.

## Estrutura

```
index.html              página única, com metadados, Open Graph e JSON-LD (IceCreamShop)
assets/css/estilo.css   tokens de cor e tipografia, layout, cards de sabores, animações e movimento reduzido
assets/js/app.js        abas de sabores, cards "Minha lista", acordeão, lista de Ituzinhos e reveals
assets/fonts/           Gambarino 400 e General Sans 400/500/600 (woff2, auto-hospedadas)
assets/img/             fotos de apoio (hero, passos, sobre) e og-image.jpg
assets/img/sabores/cut/  16 recortes com fundo transparente (WebP) usados nos cards
assets/favicon.svg      ícone
_headers                cabeçalhos de segurança e cache (Cloudflare Pages)
robots.txt, sitemap.xml
```

## Rodar localmente

Qualquer servidor estático serve. Por exemplo:

```powershell
npx serve .
# ou
python -m http.server 8080
```

Também funciona abrindo `index.html` direto no navegador.

## Publicar no Cloudflare Pages

O projeto já está ligado ao projeto `donna-sorvetes-matao` do Cloudflare Pages:

```powershell
npx wrangler pages deploy . --project-name donna-sorvetes-matao
```

O deploy é feito a partir da pasta do projeto (somente os arquivos estáticos). Para usar um domínio próprio, adicione o domínio no painel do Cloudflare Pages e ajuste `canonical` e `og:image` no `index.html` se o endereço mudar.

## Acessibilidade e movimento

- Navegação por teclado nas abas de sabores (setas, Home e End) e no acordeão (setas, Home e End).
- Foco visível em todos os controles; link "Pular para o conteúdo".
- Contraste de texto conferido nos fundos, botões e chips usados na página.
- Com `prefers-reduced-motion: reduce`, nenhuma animação de entrada ou revelação esconde conteúdo.
- Sem JavaScript, as abas de sabores somem e todos os cards ficam visíveis com seus subtítulos, a lista mostra instruções (sem os botões) e todos os passos do acordeão ficam abertos.

## Créditos

- Fotos de produtos: [@donnasorvetesoficial](https://www.instagram.com/donnasorvetesoficial/)
- Perfil local e informações da loja: [@donnasorvetesmatao](https://www.instagram.com/donnasorvetesmatao/) e Google Maps
- Tipografia: Gambarino (display) e General Sans (texto), auto-hospedadas em `assets/fonts/`
