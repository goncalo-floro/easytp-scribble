# Level Design: guia para quem trabalha sem abrir a interface

Passa um desenho a palavras. **Não abras a imagem nem leias o código da ferramenta:** o comando vê-a por ti, lê a letra à mão, e responde em poucas linhas.

```bash
node leveldesign.mjs read desenho.jpg             # as coisas, com nome, cor, forma e sítio
node leveldesign.mjs read desenho.jpg --cols 40   # os sítios em quadrados, em vez de pontos
node leveldesign.mjs map desenho.jpg --cols 40    # um mapa de letras, pronto para um nível
node leveldesign.mjs new desenho.jpg PASTA        # guarda tudo numa pasta
```

Aceita PNG e JPG: fotografias de papel, desenhos feitos no computador e pixel art.

## O que sai

```json
{
  "size": [1500, 1000],
  "things": {
    "moeda": { "is": "yellow circle", "at": [[830, 405, 55, 53], [761, 406, 55, 53]] },
    "chão": { "is": "green rect", "at": [[85, 847, 746, 101]] }
  }
}
```

`at` é distância da esquerda, distância de cima, largura e altura. O que não tem nome fica com a cor e a forma, como "círculo vermelho". `title` é um texto solto no topo, e `texts` os que não deram nome a nada.

## Como os textos dão nomes

Por esta ordem: uma legenda (uma amostra com o nome à direita, em duas ou mais linhas), um traço do texto até à coisa, o texto dentro dela, e por fim a coisa mais perto. O nome vale para tudo o que tem a mesma cor, forma e tamanho parecido. Num contorno com o nome lá dentro, como o esboço de um site, vale só para esse.

## Quando não lê bem

Escreve um aviso com os números dos textos e faz um PNG pequeno só com eles. Abre **esse** ficheiro, e não o desenho, e corrige:

```bash
node leveldesign.mjs map desenho.jpg --names 3=lava --names "círculo vermelho=inimigo"
```

`--words lava,trampolim` diz que palavras se esperam, e acerta mais. `--legend X=lava` escolhe a letra do mapa.

## No Platformer

O mapa já vem sem as linhas vazias. 
As letras do mapa já são as do Platformer: `P` início, `F` saída, `#` chão, `=` plataforma, `o` moeda, `w` inimigo, `^` espinhos. Mete as linhas em `levels[0].map`. O que ele não conhece fica com outra letra, explicada por baixo: junta-a à `legend` do nível, ou troca-a por `.`.
