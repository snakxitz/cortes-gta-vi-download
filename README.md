# Cortes GTA VI no navegador

Use o estúdio para gerar 1, 3 ou 5 cortes verticais de 30 ou 65 segundos de um vídeo próprio. Cada resultado inclui o MP4, a capa em JPG e sugestões editáveis de título, descrição e tags.

## Como usar

1. Após ativar o GitHub Pages, abra o [Cortes GTA VI no navegador](https://snakxitz.github.io/cortes-gta-vi-download/#estudio).
2. Selecione um MP4 ou MOV. Para gameplay sem fala, música ou vídeo mudo, escolha **Sem narração** no estúdio.
3. Na prévia, clique em **Baixar vídeo original** para salvar o arquivo carregado, ou escolha a duração e clique em **Gerar corte**. O vídeo pode ser usado de novo enquanto a aba estiver aberta.
4. Use a biblioteca para assistir, editar e baixar os cortes.

O processamento roda no navegador. O motor de vídeo é baixado na primeira execução. O modelo de transcrição é baixado ao analisar a fala pela primeira vez. No modo sem narração, o estúdio sugere trechos pela variação entre quadros ou distribui os cortes pelo vídeo quando o navegador não consegue analisar as imagens. A biblioteca fica no navegador usado para criar os cortes.

Para usar um vídeo próprio ou autorizado do YouTube, abra o [YTDown](https://app.ytdown.to/pt32/) em outra aba, cole o link, escolha MP4 e baixe o arquivo. Volte ao estúdio e selecione o MP4 baixado.

## Ganchos, títulos e capas

- Cada corte recebe até 4 opções de gancho, título e chamada para comentário. Na biblioteca, **Outra sugestão** alterna entre elas; depois clique em **Atualizar capa**.
- No gancho, a palavra entre `*asteriscos*` fica amarela na capa e no vídeo.
- Com **Gancho na tela** marcado, o gancho aparece nos 3 primeiros segundos do MP4.
- Em vídeos horizontais, a capa põe o gancho acima da cena e o CTA abaixo, longe dos botões do TikTok e do YouTube.
- Sem narração, cada corte do lote começa com um gancho diferente, sem afirmar o que acontece na cena.

## Publicação

O [ZIP da versão para GitHub Pages](downloads/Cortes-GTA-VI-GitHub-Pages.zip?raw=true) reúne os arquivos estáticos.

Carregue os arquivos deste pacote na raiz do repositório. Em **Settings → Pages**, escolha **Deploy from a branch**, **main** e **/(root)**. O GitHub mostra a URL assim que terminar.
