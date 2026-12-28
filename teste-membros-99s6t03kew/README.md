# German for Beginners — Área de membros

Área de membros estática e responsiva para entrega da coleção portuguesa com três livros digitais.

## Executar

Na pasta do projeto, execute:

```powershell
node server.js
```

Depois acesse `http://127.0.0.1:8080`. O servidor usa apenas recursos nativos do Node.js e não exige instalação de pacotes.

## PDFs incluídos

Os botões de download estão conectados diretamente a estes arquivos:

- `assets/pdfs/alemao-facil-para-iniciantes.pdf`
- `assets/pdfs/alemao-no-dia-a-dia.pdf`
- `assets/pdfs/gramatica-e-vocabulario.pdf`

Cada volume contém 60 páginas e pode ser baixado tanto pelo card da biblioteca quanto pela janela de detalhes.

## Recursos incluídos

- Interface em português.
- Layout responsivo para desktop, tablet e celular.
- Leitor próprio integrado à área de membros, sem a barra nativa do navegador.
- Leitura contínua com todas as páginas em sequência vertical, zoom, tela cheia, sumário, favoritos e anotações por página.
- Renderização em alta densidade, tipografia ampliada e animações otimizadas para navegação suave.
- Retomada automática no último livro e na última página acessada.
- Busca textual nas 180 páginas, com acesso direto ao resultado dentro do leitor.
- Botão "Ler agora" como ação principal em todos os volumes.
- Detalhes de cada livro em modal acessível.
- Progresso salvo no navegador.
- Biblioteca com downloads funcionais dos três entregáveis.
- Imagem exclusiva da coleção sem elementos comerciais.

O leitor usa o PDF.js, distribuído no próprio projeto em `vendor/pdfjs`, de acordo com a licença Apache 2.0 incluída nessa pasta.
