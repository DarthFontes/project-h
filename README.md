# Project H.E.R.O. — wiki da mesa

Um site para a mesa de RPG **Project H.E.R.O.**: reúne a sinopse da campanha, heróis, NPCs, lore e o registro das sessões num só lugar. O moderador escreve e organiza as páginas, e cada jogador entra com a própria conta para ler o que foi liberado para ele e guardar suas anotações.

## Por que existe

Fiz este projeto como um desafio pessoal: construir do zero uma wiki completa, com editor no estilo Notion, contas e permissões, sem framework nem etapa de build, só HTML, CSS e JavaScript puro. Ela roda de graça no GitHub Pages, e o Firebase guarda os dados.

## O que dá para fazer

**Páginas e edição**
- Páginas e subpáginas, acessadas pelos painéis da página inicial. O botão **Menu** volta para ela.
- Busca no topo, por título ou pelo texto da página.
- Botão "← Voltar" para a página anterior.
- Cada um pode colocar uma foto no próprio celular (✎). Ela é arquivada no git junto com as mensagens.
- Relógio da campanha (🕒 na lista de conversas, só o mestre): define a data e a hora do jogo, e as mensagens de todos seguem a partir dela. O tempo do jogo passa 10 vezes mais devagar que o real.
- Lista de conversas com busca, contatos fixados no topo (📌 dentro da conversa, guardado no aparelho) e NPCs organizados em grupos pelo mestre.
- O mestre pode apagar uma conversa do celular por inteiro (🗑 no topo dela), inclusive o que já foi arquivado.
- O mestre pode mover uma página para dentro de outra (Propriedades da página) e revelar uma página restrita aos jogadores com um clique. Ela aparece para eles na hora.
- Edição direto na página: `/` numa linha vazia (ou o botão **+**) insere um bloco, a alça **⠿** arrasta, transforma, duplica ou exclui, e selecionar um texto abre a barra de formatação.
- Blocos: texto, títulos, imagem, destaque, recolhível, colunas, divisor e **pirâmide de investigação**.
- O recolhível guarda outros blocos dentro dele, como imagens ou outra pirâmide.
- Salva sozinho enquanto você escreve.

**Imagens**
- Envio direto pelo site para a pasta `imgs/` do repositório, ou escolha de uma imagem já enviada.
- Tamanho ajustável em cada bloco de imagem.
- Quem está lendo pode clicar numa imagem para vê-la ampliada.

**Pirâmide de investigação**
- Organograma em níveis, no estilo de quadro de investigação sobre cartéis e máfias.
- Cada pessoa tem foto, nome, pista, marcação (Alvo, Preso, Morto ou Desaparecido) e um link opcional para a página dela.

**Aparência**
- Mais de 20 temas, entre eles HQ, mangá, noir, vitral de igreja, quadro de investigação, dossiê confidencial, cyberpunk e terminal retrô.
- Cores, fontes, largura e imagem de fundo por página, com opção de valer também para as subpáginas.
- Página inicial em painéis de quadrinho, configurável.

**Quadro de investigação**
- Cada jogador tem um quadro próprio (botão **Quadro**) para espalhar notas, fotos e páginas do site e ligá-las com barbante.
- Só o dono e o mestre veem o quadro individual.
- Há também um **quadro do grupo**, que todos editam juntos, ao vivo.

**Contas e permissões**
- Cada página pode ser vista por todos, só por jogadores logados ou só pelos jogadores escolhidos.
- O cadastro é aberto. O moderador também cria contas, remove ou restaura o acesso de alguém e exclui perfis. A exclusão apaga anotações e conversas na hora; o login é apagado pela Action do chat alguns minutos depois, e só então o nome fica livre.
- Cada jogador tem nome de exibição, senha e anotações próprias.

**Celular**
- Um botão no canto inferior esquerdo abre um celular com as conversas, em tempo real, com texto e imagens, e aviso sonoro de mensagem nova.
- O mestre cria NPCs, responde como eles, decide quem está na agenda de quem e pode ver todas as conversas.
- As mensagens são arquivadas no git, na branch `chat-data`, por uma GitHub Action que roda a cada 10 minutos. As imagens das conversas ficam na pasta `chat-imgs/` dessa branch, separadas das imagens do site. Para ela funcionar, gere uma chave privada no Firebase (Configurações do projeto > Contas de serviço) e salve o conteúdo no secret `FIREBASE_SERVICE_ACCOUNT` do repositório. Como o repositório é público, as conversas também são.

## Como montar o seu

### 1. Firebase (plano grátis Spark)
1. Em console.firebase.google.com, crie um projeto e adicione um **app Web**. Copie a configuração para `config.js`.
2. Em **Authentication > Método de login**, ative **E-mail/senha**. Os jogadores entram com um nome de usuário, que o site transforma em `usuario@mesa.local` por baixo.
3. Em **Firestore Database**, crie o banco. Depois, em **Regras**, cole o conteúdo de `firestore.rules` e publique.
4. Crie o **seu usuário moderador**, uma vez só, à mão:
   - Em Authentication > Usuários > Adicionar, use o e-mail `seunome@mesa.local` (em minúsculas) e uma senha forte. Copie o **UID**.
   - Em Firestore > Iniciar coleção, crie a coleção `accounts`. Use o UID como ID do documento e adicione os campos `username` (texto: `seunome`) e `role` (texto: `mod`).

### 2. GitHub Pages
1. Envie todos os arquivos para um repositório, incluindo as pastas `css`, `js` e `imgs`.
2. Em Settings > Pages, escolha **Deploy from a branch** > `main` / root. O endereço do site aparece ali.

### 3. Envio de imagens
Em **Conta > Imagens** (o campo de pasta define onde as novas imagens são salvas; no seletor de imagens há botões de pasta e **+ Pasta**), informe `usuario/repositorio` e um token do GitHub com acesso só a este repositório (permissão Contents: leitura e escrita). O token fica guardado só no seu aparelho. O site reduz fotos com mais de 2000 px ou 2 MB (exceto GIF), e a imagem aparece depois que o GitHub Pages republica, em cerca de 1 minuto.

## Cuidados

- **O que você digita fica visível na hora** para quem pode ver a página. Para preparar algo em segredo, deixe a página em "Só os escolhidos" sem marcar ninguém.
- **Repositório público, imagens públicas.** Não coloque segredos em imagens.
- **Cadastro aberto:** qualquer visitante pode criar conta e ver as páginas de "Jogadores logados". Bloquear uma conta não impede a pessoa de criar outra com outro nome.
- **Jogador que esqueceu a senha:** apague o usuário em Authentication e recrie logo em seguida na aba Jogadores, porque o nome fica livre para cadastro nesse intervalo.
- Sempre que mudar `firestore.rules`, publique as regras de novo no console do Firebase.

## Estrutura

| Arquivo | O que faz |
|---|---|
| `index.html` | Casca da página |
| `config.js` | Configuração do Firebase |
| `firestore.rules` | Quem pode ler e escrever cada dado |
| `css/style.css` | Visual e temas |
| `js/main.js` | Ponto de entrada: navegação, login e ações |
| `js/views.js` | Montagem das telas |
| `js/editor.js` | Editor de blocos |
| `js/blocks.js` | Exibição dos blocos |
| `js/richtext.js` | Formatação de texto e limpeza de HTML |
| `js/pyramid.js` | Pirâmide de investigação |
| `js/picker.js` | Escolha de imagens do repositório |
| `js/lightbox.js` | Imagem ampliada ao clicar |
| `js/board.js` | Quadros de investigação |
| `js/search.js` | Busca de páginas |
| `js/reveal.js` | Aviso de página revelada |
| `js/notify.js` | Som e vibração de mensagem nova |
| `js/phone.js` | Botão do celular e mensagens não lidas |
| `js/phone-screens.js` | Telas do celular e painel do mestre |
| `js/phone-image.js` | Imagens das conversas |
| `scripts/archive-chat.mjs` | Arquiva as mensagens no git |
| `js/themes.js` | Temas e painel de aparência |
| `js/home.js` | Painéis da página inicial |
| `js/data.js` | Leitura e escrita no Firebase e no GitHub |
| `js/autosave.js` | Salvamento automático |
| `js/state.js` | Estado da interface |
| `js/core.js` | Conexão com o Firebase e utilitários |
