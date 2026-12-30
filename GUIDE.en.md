# Scribble: guide for working without the interface

It turns a drawing into words. **Don't open the picture and don't read the tool's code:** the command looks at it for you, reads the handwriting, and answers in a few lines.

```bash
node scribble.mjs read drawing.jpg             # the things, with name, color, shape and place
node scribble.mjs read drawing.jpg --cols 40   # places in squares instead of pixels
node scribble.mjs map drawing.jpg --cols 40    # a map of letters, ready for a level
node scribble.mjs new drawing.jpg FOLDER       # save everything in a folder
```

It takes PNG and JPG: photos of paper, drawings made on a computer, and pixel art.

## What comes out

```json
{
  "size": [1500, 1000],
  "things": {
    "coin": { "is": "yellow circle", "at": [[830, 405, 55, 53], [761, 406, 55, 53]] },
    "ground": { "is": "green rect", "at": [[85, 847, 746, 101]] }
  }
}
```

`at` is the distance from the left, the distance from the top, the width and the height. A thing without a name keeps its color and shape, like "red circle". `title` is loose text at the top, and `texts` are the ones that didn't name anything.

## How texts give names

In this order: a legend (a sample with its name on the right, on two or more lines), a line from the text to the thing, text inside it, and last the closest thing. The name counts for everything with the same color, shape and similar size. In an outline with the name inside, like a website sketch, it counts only for that one.

## When it misreads

It writes a warning with the numbers of the texts and makes a small PNG with only those. Open **that** file, not the drawing, and correct them:

```bash
node scribble.mjs map drawing.jpg --names 3=lava --names "red circle=enemy"
```

`--words lava,spring` says which words to expect, and gets more right. `--legend X=lava` chooses the letter on the map.

## In Platformer

The map comes without its empty lines, and its letters are already Platformer's: `P` start, `F` exit, `#` ground, `=` platform, `o` coin, `w` enemy, `^` spikes. Put the lines in `levels[0].map`. What Platformer doesn't know gets another letter, explained below the map: add it to the level's `legend`, or change it to `.`.
