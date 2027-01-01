# Rabisco

Uma ferramenta para o [Easy Templates](https://github.com/goncalo-floro/easy_templates) que olha para um desenho e o passa a palavras. Separa cada coisa, lê o que escreveste à mão, e usa esses textos como nomes. Serve para o que desenhares: um nível, uma página, um esquema.

### [▶ Abrir o Rabisco](https://goncalo-floro.github.io/easytp-scribble/) · [Instalar no Claude](https://claude.ai/customize/plugins/id/fe051531-e8ee-48fb-8069-2360e717c3d1%40anthropic-plugin-directory?via=directory)

![Um desenho com cada coisa separada e com o nome dela](demo/interface.png)

## O que traz

- **Fotografias de papel ou imagens do computador.** A luz desigual e o papel torto não atrapalham.
- **Escreves o nome uma vez.** Ao lado de uma moeda escreves "moeda", e todas as parecidas ficam moedas. Também serve uma legenda, um traço até à coisa, ou o nome lá dentro.
- **Lê a letra à mão** em português, inglês, espanhol, francês e alemão. O que não ler bem, corriges num toque.
- **Uma lista curta, um mapa em letras, e cada coisa recortada** em PNG sem fundo.
- **Nada sai do teu computador.** Não usa internet nem nenhuma IA de fora.

Já vem dentro do [Platformer](https://github.com/goncalo-floro/easytp-platformer) (na aba Níveis, **A partir de um desenho**) e do [Sites](https://github.com/goncalo-floro/easytp-sites), que faz uma página inteira a partir das caixas que desenhares.

## Usar

```bash
easytp install scribble
easytp scribble                       # abre a interface
easytp help scribble                  # os comandos todos
```

Ou sem a app:

```bash
npx github:goncalo-floro/easytp-scribble map desenho.jpg --cols 40
```

## Com as outras ferramentas

Com os nomes certos, "Fazer com este desenho" abre-o já lido no [Platformer](https://github.com/goncalo-floro/easytp-platformer), no [Top-Down](https://github.com/goncalo-floro/easytp-topdown), na [Novela](https://github.com/goncalo-floro/easytp-novel) ou no [Sites](https://github.com/goncalo-floro/easytp-sites). Tudo fica no teu browser.

## Para uma IA

Em vez de abrir a imagem, lê umas linhas de texto. Está tudo no [GUIDE.md](GUIDE.md).

## Para dar melhores resultados

Traços bem marcados, cada tipo de coisa com a sua cor, e os nomes perto mas sem tocar. Letra separada lê-se melhor do que letra corrida.

<details>
<summary>Para quem mexe na ferramenta</summary>

- `ui/reader.js` separa as formas e liga os nomes, `ui/letters.js` lê as letras, `ui/words.js` tem os nomes do costume. Nenhum precisa do browser, por isso correm em qualquer ferramenta: copia os três, com `ui/weights-1.js` e `ui/weights-2.js`.
- O leitor de letras é uma rede pequena, treinada de raiz com [tipos de letra manuscritos livres](making/letters/). `making/letters-export.py` passa o que aprendeu para `ui/`.
- `node tests/engine.mjs` confirma os desenhos de exemplo. `sh tests/own.sh` testa a interface com a ferramenta [Testes](https://github.com/goncalo-floro/easytp-tests), numa pasta ao lado desta.
- `cli/jpeg.cjs` vem do [jpeg-js](https://github.com/jpeg-js/jpeg-js) (BSD-3-Clause e Apache 2.0).

</details>
