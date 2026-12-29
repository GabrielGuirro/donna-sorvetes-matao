# Donna Sorvetes · Matão/SP

Cardápio digital da **Donna Sorvetes – Matão/SP**: Ituzinhos, picolés, potes de sorvete (2 L, 3 L e 5 L) e açaí, com valores da tabela oficial da loja, endereço, horário e telefones.

Página estática (HTML, CSS e JavaScript sem dependências), feita para celular em primeiro lugar. Não tem checkout, pagamento, carrinho de compras nem painel administrativo — a lista (Ituzinhos, picolés, potes e açaí) é só um resumo para copiar ou mostrar na loja.

**Endereço publicado:** https://donna-sorvetes-matao.pages.dev

## O que tem na página

- **Topo e hero**: "Sorvete da Donna em Matão", resumo com preços iniciais, botões "Ver o cardápio" e "Ligar", horário/endereço/telefone e uma vitrine com copo, cascão e picolé recortados sobre uma placa rosa.
- **Cardápio** (fundo rosado), com atalhos para cada categoria:
  - **Ituzinhos · R$ 2,75 cada**: os 27 sabores em cartões iguais (15 recheados, 7 sem recheio e 5 de frutas/águas, cada um com a descrição da tabela e o botão "+ Minha lista"). 8 já têm foto oficial; os demais usam a imagem padrão de Ituzinho (`assets/img/sabores/cut/padrao-ituzinho.webp`) até as fotos chegarem.
  - **Picolés e outros**: os 11 sabores de picolé a R$ 2,20 cada em cartões com botão "+ Minha lista" (Chocolate com foto oficial, os demais com a imagem padrão `padrao-picole.webp`) e, abaixo, os cartões de Totale Zero (R$ 6,00), Skimo (R$ 4,00) e Dueto (R$ 4,00), também com "+ Minha lista".
  - **Potes e açaí**: tudo em cartões, no mesmo esquema dos Ituzinhos, nesta ordem: **Pote 5 L** (R$ 80,00; 15 opções: Flocos, creme e brigadeiro; Doce de leite, baunilha e café crocante; Ninho trufado, diamante e morango; Chocolate, morango e nata; Chandele, laka e morango; Brigadeiro, leite condensado e sensação; Maracujá, limão e abacaxi; Chocolate trufado com maracujá; Creme; Doce de leite com iogurte de frutas vermelhas; Milk trufado; Flocos e brigadeiro; Laka e brigadeiro; Milk creamy e morango; Chocotella e milk creamy), **Pote 3 L** (R$ 55,00; 14 opções: Flocos, creme e brigadeiro; Doce de leite, baunilha e café crocante; Ninho trufado, diamante e morango; Chocolate, morango e nata; Chandele, laka e morango; Brigadeiro, leite condensado e sensação; Chocolate trufado com maracujá; Creme; Doce de leite com iogurte de frutas vermelhas; Milho verde com coco; Flocos e brigadeiro; Laka e brigadeiro; Milk e morango; Chocotella e milk), **Pote 2 L** (R$ 40,00; 11 opções: Flocos, creme e brigadeiro; Ninho trufado, diamante e morango; Chocolate, morango e nata; Chocolate trufado com maracujá; Chocolate trufado; Flocos; Milk trufado; Flocos e brigadeiro; Chocotella e milk creamy; Mousse de maracujá e limão; e Chocolate zero açúcar por R$ 60,00) e, no fim, **Açaí** (5 L R$ 95,00, 3 L R$ 65,00 e 2 L R$ 46,00). Os códigos C1, C11, P1… da planilha servem só de controle interno (aparecem nas chaves do `localStorage`, não no site). Combinações e sabores conforme o `Livro1.xlsx`; preços conforme a `TABELA VALORES.docx`. O açaí de 200 g e o de 8,5 L saíram do site porque não são mais vendidos. Fotos oficiais de pote (de 2 L) aparecem só nos cartões de 2 L correspondentes (flocos, creme e brigadeiro; chocolate zero açúcar; açaí); os demais usam a imagem padrão de pote (`padrao-pote.webp`).
- **Grade e preços**: os preços ficam só no selo de cada cartão (não há mais valor no cabeçalho dos grupos, só o título e a contagem de opções à direita). A grade mostra **5 cartões por fileira** no desktop (a partir de 1100 px), 4 entre 1000 e 1099 px, 3 no tablet e 2 no celular.
- **Lista flutuante, tipo carrinho**: um botão fixo no canto inferior direito ("Lista", com a contagem de unidades em um selo) abre uma gaveta lateral chamada "Sua lista". Ao marcar um sabor, o botão "+ Minha lista" do cartão vira um seletor de quantidade (− 1 +) e a gaveta mostra uma linha por item, com miniatura, preço unitário lido do selo de preço do cartão (ex.: "R$ 2,75 cada", "R$ 80,00 cada"), o mesmo seletor (até 99), o subtotal da linha e "×" para remover. Os rótulos levam o tipo do produto para não confundir: "Ituzinho Pudim", "Picolé Chocolate", "Pote 5 L · Flocos, creme e brigadeiro", "Açaí 2 L", "Totale Zero". A contagem mostra itens e unidades ("5 itens escolhidos · 6 unidades no total.") e o rodapé mostra o valor total da lista ("Total R$ 188,15"). "Copiar lista" gera o texto com quantidade e total ("Minha lista na Donna Sorvetes (6 unidades): 1x Ituzinho Pudim, 2x Picolé Chocolate, 1x Pote 5 L · Flocos, creme e brigadeiro, ... Total: R$ 188,15.") e "Limpar" esvazia a lista. A gaveta fecha no ×, no Esc ou tocando fora, prende o foco e trava a rolagem da página. A lista fica guardada no `localStorage` do navegador (`donna-lista-v1`), então recarregar ou voltar ao site mantém itens e quantidades (listas antigas de Ituzinhos, salvas com as mesmas chaves, continuam valendo); "Limpar" (ou zerar todos os itens) apaga o registro, e se o armazenamento estiver indisponível a lista continua funcionando só naquela visita. A lista não é pedido e não reserva sabores; o total é uma estimativa pela tabela (confirme valores e disponibilidade com a loja).
- **Onde fica a loja**: cartões de contato no formato lista — **WhatsApp** (16) 99606-1982 (abre o wa.me com mensagem pronta), **Telefone** (16) 3382-9742, **Endereço** com "Ver no mapa" e **Horário de funcionamento** com o status ao vivo ("Aberto · fecha às 19:00" / "Fechado · abre ter. às 10:00", calculado no fuso de São Paulo), que abre a semana com o dia de hoje destacado; abaixo, a linha de **Redes sociais** (Google, Instagram e Facebook — `facebook.com/donnasorvetesmatao`). Ao lado fica o **mapa do Google** incorporado. Sem cartão de e-mail (não há e-mail confirmado).
- **Avaliações do Google**: logo abaixo, no formato de selo + carrossel: à esquerda o resumo do perfil ("EXCELENTE", estrelas, "Com base em 42 avaliações" e o logo do Google com link); à direita os cartões das avaliações reais em um trilho horizontal com scroll-snap e setas (avatar com inicial, nome, tempo, "G" do Google, estrelas, texto com "Leia mais"). No celular as setas somem e o trilho é arrastado com o dedo.
- **Rodapé** profissional: marca e descrição, colunas de links do cardápio, contato e horário, e a linha legal com "© ano Donna Sorvetes · Matão/SP. Todos os direitos reservados.", "CNPJ 2.367.081/0001-41" e o crédito das fotos.

## Horários, mapa e avaliações do Google

Mesmo racional do site da JVP (`jvpenergiasolar.pages.dev`): os dados do Google são **buscados fora do navegador** e o site é estático.

- `assets/js/google-data.js` é a única fonte dos dados do Google no site (nota, total, horários, períodos e avaliações). O site não chama nenhuma API no navegador.
- `scripts/sync-google.mjs` atualiza esse arquivo pela **Places API (New)** usando a chave secreta `GOOGLE_PLACES_API_KEY` (nunca vai para o navegador) e o Place ID `ChIJIdB20sofuZQRY4pQL3arLt8` (perfil "Sorvete Dio Madona"):
  `GOOGLE_PLACES_API_KEY=... node scripts/sync-google.mjs` (ou `--raw=resposta.json` para converter uma resposta salva).
- O snapshot atual foi lido do perfil público do Google Maps em 28/12/2026: nota **4,7**, **42 avaliações**, horário **todos os dias, 10h às 19h**, e as 5 avaliações que o Google exibe (os cartões mostram as de 5 estrelas: Lucas Batista, Danilo Silva, marcelo galli e Renato Meireles; a de 4 estrelas de Rodrigo Regi Peracini fica no arquivo, filtrada por `minRating`).
- O mapa é o embed do Google Maps (`google.com/maps/embed`), que funciona em iframe sem chave de API; o pin aponta para o perfil da loja.
- O status "Aberto agora · fecha às 19:00" / "Fechado agora · abre seg. às 10:00" é calculado no navegador a partir de `periods`, no fuso `America/Sao_Paulo` (sem JavaScript, aparece "Seg a dom, 10h às 19h").

## Origem dos dados (tabelas oficiais)

- `TABELA ITUZINHOS.docx` (OneDrive · DONNA SORVETES): sabores de Ituzinho e categorias, preço R$ 2,75 e premium R$ 4,00.
- `TABELA PICOLÉS.docx`: lista de picolés.
- `TABELA VALORES.docx`: valores de potes, açaí, Totale Zero, Skimo, Ituzinho e picolé; telefones e Instagram.
- `Livro1.pdf` / `Livro1.xlsx`: combinações de sabores dos potes de 2 L, 3 L e 5 L e tamanhos de açaí.
- Endereço, horário, nota, avaliações e mapa: perfil no Google Maps ("Sorvete Dio Madona", Place ID `ChIJIdB20sofuZQRY4pQL3arLt8`) e Instagram `@donnasorvetesmatao`. CNPJ e nome de exibição fornecidos pelo cliente.

> Os arquivos da loja continuam sendo a fonte da verdade: se algum valor ou sabor mudar, atualize `index.html` (as listas estão em texto puro, sem banco de dados).

## Dados a confirmar

- O cartão de WhatsApp usa o número (16) 99606-1982 (o mesmo da tabela, ao lado de "Valter"), tratado como WhatsApp a pedido do cliente; confirme se é esse o número certo para mensagens.
- CEP: o Google Maps lista 15997-974 e o Instagram local lista 15997-074; por isso o CEP não aparece no cartão de endereço até a confirmação.
- O açaí de 8,5 L e o pote de açaí de 200 g constam nas planilhas antigas, mas saíram do site a pedido do cliente (não são mais vendidos).
- Horário: todos os dias, 10h às 19h (perfil no Google Maps); feriados podem variar, o site avisa isso.
- Não há informação confirmada sobre entrega, WhatsApp comercial ou atacado; o site só publica telefones para ligação.

## Estrutura

```
index.html              página única, com metadados, Open Graph e JSON-LD (IceCreamShop)
assets/css/estilo.css   tokens de cor e tipografia, layout, cartões, animações e movimento reduzido
assets/js/app.js        lista (Ituzinhos, picolés, potes e açaí) com quantidade, total e gaveta; horário (aberto/fechado), avaliações do Google, ano do rodapé e reveals
assets/js/google-data.js dados do perfil no Google (Place ID, nota, avaliações, horários) — gerado por scripts/sync-google.mjs
scripts/sync-google.mjs  atualiza google-data.js pela Places API (New) com GOOGLE_PLACES_API_KEY
assets/fonts/           Gambarino 400 e General Sans 400/500/600 (woff2, auto-hospedadas)
assets/img/             og-image.jpg e recortes dos produtos
assets/img/sabores/cut/ 13 recortes com fundo transparente + 3 imagens padrão (WebP)
assets/favicon.svg      ícone
_headers                cabeçalhos de segurança e cache (Cloudflare Pages)
robots.txt, sitemap.xml
```

### Sobre os recortes

Os recortes em `assets/img/sabores/cut/` foram feitos a partir das fotos oficiais do Instagram `@donnasorvetesoficial`:

- **Remoção de fundo direta** (rembg): picolé de chocolate, Totale, cascão, copo Donna, pote de açaí e pote de flocos, creme e brigadeiro.
- **Isolamento com IA de imagem** sobre a foto oficial, quando o produto só aparecia junto de outros: embalagens dos Ituzinhos (açaí, leite condensado, milho verde, chocolate branco, churros, sensação, coco branco, iogurte) e o pote de chocolate zero açúcar. A embalagem reproduz o design real, mas é uma reconstrução: vale conferir antes de tratar como foto oficial.
- Fotos próprias da loja de Matão podem substituir qualquer recorte mantendo o mesmo estilo de cartão.
- **Imagens padrão (sem foto ainda):** `padrao-ituzinho.webp`, `padrao-picole.webp` e `padrao-pote.webp` são desenhos próprios (embalagem genérica "Donna · Ituzinho · foto em breve", picolé creme com cobertura berry e pote genérico "Donna · Pote · foto em breve"), usados nos sabores que ainda não têm foto. Para trocar por uma foto real: recorte o produto com fundo transparente (WebP, base apoiada embaixo, até 700 px no maior lado), salve em `assets/img/sabores/cut/` e mude o `src` do cartão em `index.html` (ou substitua o arquivo `padrao-*.webp` para trocar todos de uma vez).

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

- Os botões "+ Minha lista" dos cartões usam `aria-pressed`; o seletor de quantidade (no cartão e na gaveta) usa botões com rótulos "Aumentar/Diminuir a quantidade de …" e "Remover … da lista" (na quantidade 1), com a contagem em `aria-live` e status em `role="status"`. A gaveta é um `role="dialog"` com `aria-modal`, foco preso no painel (Tab/Shift+Tab), fechamento por Esc ou toque fora, foco devolvido ao botão flutuante e rolagem da página travada; copiar usa Clipboard API com fallback.
- O ano do rodapé é atualizado pelo JavaScript; as avaliações do Google só aparecem quando há dados reais em `google-data.js` (nunca há depoimento inventado). Sem JavaScript, um `<noscript>` mostra a nota e o link do Google.
- Foco visível em todos os controles; link "Pular para o cardápio".
- Com `prefers-reduced-motion: reduce`, nada anima e nenhum conteúdo fica escondido.
- Sem JavaScript, os botões "+ Minha lista", o botão flutuante e a gaveta somem, aparece uma instrução para anotar os sabores e ligar, e todo o cardápio (com o mapa e o horário em texto) continua legível.

## Créditos

- Fotos de produtos: [@donnasorvetesoficial](https://www.instagram.com/donnasorvetesoficial/)
- Perfil local e informações da loja: [@donnasorvetesmatao](https://www.instagram.com/donnasorvetesmatao/) e Google Maps
- Tipografia: Gambarino (display) e General Sans (texto), auto-hospedadas em `assets/fonts/`
