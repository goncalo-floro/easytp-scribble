"use strict";
// O que se leva: a lista curta, o mapa e as instruções. É igual na interface e no comando.
globalThis.Export = (() => {
  const line = v => JSON.stringify(v);
  /** O desenho em JSON, com uma coisa por linha. */
  function text(brief) {
    const { things = {}, ...rest } = brief, rows = Object.entries(things).map(([name, t]) => `    ${line(name)}: { "is": ${line(t.is)}, "at": ${line(t.at)} }`);
    return `{\n${[...Object.entries(rest).map(([k, v]) => `  ${line(k)}: ${line(v)}`), `  "things": {${rows.length ? `\n${rows.join(",\n")}\n  ` : ""}}`].join(",\n")}\n}\n`;
  }
  /** A letra de cada nome no mapa: as do Platformer para o que ele conhece, e as outras pela ordem. */
  function letters(names) {
    const out = {}, used = new Set([".", ...Object.keys(Words.PLATFORMER)]), spare = [..."ABDEGHIJKLMNOQRSTUVWXYZadghijknqruxyz0123456789"].filter(c => !used.has(c));
    for (const n of names) out[n] = Words.meaning(n, Words.PLATFORMER) || spare.find(c => !used.has(c)) || "?", used.add(out[n]);
    return out;
  }
  const mapText = (rows, by, say) => `${rows.join("\n")}\n\n${[...new Set(Object.values(by))].map(l => `${l}  ${Object.entries(by).filter(([, x]) => x === l).map(([n]) => n).join(", ")}`).join("\n")}\n`;
  const readme = say => say(`# Um desenho em palavras

- \`drawing.json\`: cada coisa do desenho, com o nome que lhe deste. \`at\` diz onde está: distância da esquerda, distância de cima, largura e altura.
- \`map.txt\`: o mesmo em quadrados, com uma letra por coisa. Por baixo está o que quer dizer cada letra. São as letras do Platformer, sempre que ele conhece a coisa.
- \`cutouts/\`: cada coisa recortada, em PNG, sem o fundo.

Uma IA percebe o desenho só com o \`drawing.json\` ou o \`map.txt\`, sem ver a imagem.
`, `# A drawing in words

- \`drawing.json\`: each thing in the drawing, with the name you gave it. \`at\` says where it is: distance from the left, distance from the top, width and height.
- \`map.txt\`: the same in squares, with one letter per thing. Below is what each letter means. They are Platformer's letters whenever it knows the thing.
- \`cutouts/\`: each thing cut out, as a PNG, without the background.

An AI understands the drawing from \`drawing.json\` or \`map.txt\` alone, without seeing the picture.
`);
  return { text, letters, mapText, readme };
})();
