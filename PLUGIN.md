This tool turns a drawing into words. Don't open the picture: the tool looks at it for you, reads the handwriting, and answers in a few lines.

## Steps

1. Is the drawing for something another plugin makes, and is that plugin installed? Then use that one instead: it goes straight from the drawing to the result, without reading it here first. A platform level: Platformer, `draw`. A map seen from above: Top-Down, `draw`. A story plan, with boxes joined by lines: Novel, `draw`. The layout of a website: Sites, `new drawing.jpg`.
2. `TOOL read drawing.jpg` lists each thing, with its name, color, shape and place. `TOOL map drawing.jpg --cols 40` gives a map made of letters. Run only the one you need.
3. If it warns that it read a text badly, open the small picture it names, not the drawing, and run it again with `--names 3=lava`. Things without a name keep their color and shape, and get one with `--names "red circle=enemy"`.
4. `TOOL new drawing.jpg FOLDER` saves everything in a folder, if the person wants to keep it.

It takes PNG and JPG: photos of paper, drawings made on a computer, and pixel art. `TOOL help guide` has the rest, and you rarely need it.
