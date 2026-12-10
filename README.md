# ✦ CaçaPop!

Caça-palavras diário em português com visual de desktop dos anos 2000. Um tema e dez palavras a cada edição, com grades de 16 × 16 a partir de 10 de dezembro de 2026. As edições até 9 de dezembro continuam com as grades originais de 13 × 13, sem perder o progresso. Abra **Calendário** para revisitar qualquer edição desde 1º de dezembro de 2026. As edições viram à meia-noite no fuso de Brasília (`America/Sao_Paulo`).

- Arraste ou marque a primeira e a última letra. No teclado, use as setas e Enter (Esc limpa a seleção).
- O jogo aceita palavras na horizontal, vertical ou diagonal, em ambos os sentidos. A cartela preserva acentos e hífens; a grade contém apenas letras de A a Z.
- Ao encontrar as dez, aparece um cartão com a data da edição, a contagem para o próximo desafio e um atalho para jogar dias anteriores.
- O mesmo dia tem a mesma grade para todo mundo. Não há contas, rastreamento ou servidor de aplicação. O navegador guarda o progresso de cada data separadamente, inclusive a partida da primeira versão.
- HTML, CSS e JavaScript nativos. Ilustrações vetoriais próprias; as referências visuais não foram copiadas.

## Rodar localmente

```sh
python -m http.server 8000
```

Abra `http://localhost:8000`. O servidor local é necessário para carregar os módulos ES.

## Testes

```sh
node --test *.test.mjs
```

As palavras e temas estão em `temas.mjs`; a geração por data, em `jogo.mjs`; os controles e o progresso, em `app.mjs`.

Para rodar o teste opcional de interface, instale `playwright` no Python e o Chromium (`python -m playwright install chromium`), deixe o servidor local ativo e execute `python tests/interface.py` e `python tests/calendario.py`. O teste inclui toques, arraste, teclado, fim de partida e persistência em diferentes tamanhos de tela.
