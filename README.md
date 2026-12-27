# Donna Sorvetes · Matão/SP

Cardápio digital da **Donna Sorvetes – Matão/SP**: Ituzinhos, picolés, potes de sorvete (2 L, 3 L e 5 L) e açaí, com valores da tabela oficial da loja, endereço, horário e telefones.

Página estática (HTML, CSS e JavaScript sem dependências), feita para celular em primeiro lugar. Não tem checkout, pagamento, carrinho nem painel administrativo.

**Endereço publicado:** https://donna-sorvetes-matao.pages.dev

## O que tem na página

- **Topo e hero**: "Sorvete da Donna em Matão", resumo com preços iniciais, botões "Ver o cardápio" e "Ligar", horário/endereço/telefone e uma vitrine com copo, cascão e picolé recortados sobre uma placa rosa.
- **Cardápio** (fundo rosado), com atalhos para cada categoria:
  - **Ituzinhos · R$ 2,75 cada**: os 27 sabores em cartões iguais (15 recheados, 7 sem recheio e 5 de frutas/águas, cada um com a descrição da tabela e o botão "+ Minha lista"). 8 já têm foto oficial; os demais usam a imagem padrão de Ituzinho (`assets/img/sabores/cut/padrao-ituzinho.webp`) até as fotos chegarem.
  - **Picolés e outros**: os 11 sabores de picolé a R$ 2,20 cada em cartões (Chocolate com foto oficial, os demais com a imagem padrão `padrao-picole.webp`) e, abaixo, os cartões de Totale Zero (R$ 6,00), Skimo (R$ 4,00) e Dueto (R$ 4,00).
  - **Potes e açaí**: potes de 2 L (R$ 40,00), 3 L (R$ 55,00), 5 L (R$ 80,00) e 2 L zero açúcar (R$ 60,00); açaí de 200 g (R$ 8,00), 2 L (R$ 46,00), 3 L (R$ 65,00), 5 L (R$ 95,00) e 8,5 L (consulte); as combinações de sabores de cada tamanho de pote, conforme a planilha da loja.
- **Sua lista de Ituzinhos** (coisa viva): é montada pelos botões "+ Minha lista" dos cartões. O painel mostra a contagem, os sabores escolhidos, "Copiar lista", "Limpar" e "Ligar para a loja". A lista não é pedido, não reserva sabores e não tem valor.
- **Onde fica a loja**: endereço, horário, telefone da loja, contato do Valter, Instagram, botão de rota no Google Maps e um painel "Antes de sair de casa".
- **Rodapé** com o nome Donna em largura total, créditos das fotos e aviso de valores.

## Origem dos dados (tabelas oficiais)

- `TABELA ITUZINHOS.docx` (OneDrive · DONNA SORVETES): sabores de Ituzinho e categorias, preço R$ 2,75 e premium R$ 4,00.
- `TABELA PICOLÉS.docx`: lista de picolés.
- `TABELA VALORES.docx`: valores de potes, açaí, Totale Zero, Skimo, Ituzinho e picolé; telefones e Instagram.
- `Livro1.pdf` / `Livro1.xlsx`: combinações de sabores dos potes de 2 L, 3 L e 5 L e tamanhos de açaí.
- Endereço, horário e mapa: Google Maps e perfil `@donnasorvetesmatao`.

> Os arquivos da loja continuam sendo a fonte da verdade: se algum valor ou sabor mudar, atualize `index.html` (as listas estão em texto puro, sem banco de dados).

## Dados a confirmar

- O açaí de 8,5 L aparece na planilha de potes, mas não tem preço na tabela de valores; no site está como "consulte".
- Horário (seg a dom, 10h às 19h) veio do Google Maps; feriados podem variar.
- Não há informação confirmada sobre entrega, WhatsApp comercial ou atacado; o site só publica telefones para ligação.

## Estrutura

```
index.html              página única, com metadados, Open Graph e JSON-LD (IceCreamShop)
assets/css/estilo.css   tokens de cor e tipografia, layout, cartões, animações e movimento reduzido
assets/js/app.js        lista de Ituzinhos (botões dos cartões + copiar/limpar) e reveals
assets/fonts/           Gambarino 400 e General Sans 400/500/600 (woff2, auto-hospedadas)
assets/img/             og-image.jpg e recortes dos produtos
assets/img/sabores/cut/ 13 recortes com fundo transparente + 2 imagens padrão (WebP)
assets/favicon.svg      ícone
_headers                cabeçalhos de segurança e cache (Cloudflare Pages)
robots.txt, sitemap.xml
```

### Sobre os recortes

Os recortes em `assets/img/sabores/cut/` foram feitos a partir das fotos oficiais do Instagram `@donnasorvetesoficial`:

- **Remoção de fundo direta** (rembg): picolé de chocolate, Totale, cascão, copo Donna, pote de açaí e pote de flocos, creme e brigadeiro.
- **Isolamento com IA de imagem** sobre a foto oficial, quando o produto só aparecia junto de outros: embalagens dos Ituzinhos (açaí, leite condensado, milho verde, chocolate branco, churros, sensação, coco branco, iogurte) e o pote de chocolate zero açúcar. A embalagem reproduz o design real, mas é uma reconstrução: vale conferir antes de tratar como foto oficial.
- Fotos próprias da loja de Matão podem substituir qualquer recorte mantendo o mesmo estilo de cartão.
- **Imagens padrão (sem foto ainda):** `padrao-ituzinho.webp` e `padrao-picole.webp` são desenhos próprios (embalagem genérica "Donna · Ituzinho · foto em breve" e picolé creme com cobertura berry), usados nos sabores que ainda não têm foto. Para trocar por uma foto real: recorte o produto com fundo transparente (WebP, base apoiada embaixo, até 700 px no maior lado), salve em `assets/img/sabores/cut/` e mude o `src` do cartão em `index.html` (ou substitua o arquivo `padrao-*.webp` para trocar todos de uma vez).

## Rodar localmente

```powershell
npx serve .
# ou
python -m http.server 8080
```

Também funciona abrindo `index.html` direto no navegador.

## Publicar no Cloudflare Pages

```powershell
npx wrangler pages deploy . --project-name donna-sorvetes-matao --branch main
```

(O projeto `donna-sorvetes-matao` já existe no Cloudflare Pages; o deploy envia os arquivos estáticos da pasta.)

## Acessibilidade e movimento

- Os botões "+ Minha lista" dos cartões usam `aria-pressed`, com contador e status em `role="status"`; copiar usa Clipboard API com fallback.
- Foco visível em todos os controles; link "Pular para o cardápio".
- Com `prefers-reduced-motion: reduce`, nada anima e nenhum conteúdo fica escondido.
- Sem JavaScript, os botões "+ Minha lista" e o painel de ações somem, aparece uma instrução para anotar os sabores e ligar, e todo o cardápio continua legível.

## Créditos

- Fotos de produtos: [@donnasorvetesoficial](https://www.instagram.com/donnasorvetesoficial/)
- Perfil local e informações da loja: [@donnasorvetesmatao](https://www.instagram.com/donnasorvetesmatao/) e Google Maps
- Tipografia: Gambarino (display) e General Sans (texto), auto-hospedadas em `assets/fonts/`
