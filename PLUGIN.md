This tool turns a drawing into words. Don't open the picture: the tool looks at it for you, reads the handwriting, and answers in a few lines.

## Steps

1. Is it a level for a platform game, and is the Platformer plugin installed? Then use its `draw` command instead of this tool: it goes straight from the drawing to the game.
2. `TOOL read drawing.jpg` lists each thing, with its name, color, shape and place. `TOOL map drawing.jpg --cols 40` gives a map made of letters. Run only the one you need.
3. If it warns that it read a text badly, open the small picture it names, not the drawing, and run it again with `--names 3=lava`. Things without a name keep their color and shape, and get one with `--names "red circle=enemy"`.
4. `TOOL new drawing.jpg FOLDER` saves everything in a folder, if the person wants to keep it.

It takes PNG and JPG: photos of paper, drawings made on a computer, and pixel art. `TOOL help` has the rest, and you rarely need it.
