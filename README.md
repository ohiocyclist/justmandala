# justmandala
Updated version of the Just Mandala project found here on GitHub ( https://github.com/florianjs/Mandala-JS/tree/master ) please pardon the failure to fork correctly.

Like the other project, makes Mandalas using symmetry.

Also has a color chooser, a color importer from the image of your choosing, a random mandala maker, and an auto fill system

There are three ways to run this:

1) Using React and Bootstrap

This is the most full-featured version, with undo and color importation and random mandalas and automatic fill-in and advanced tessellation features.

Does not need the python or vanillajs folder

setup with node/npm,

then command line

npm i, 

then

npm run dev

Put a toe in the water on unit testing with jest, npm test

you can prepare a "distribution" version with npm run build.  This works best with a web server, but can be run stand-alone (double-click index.html) by making some strategic edits to index.html (remove crossorigin and type="module" and to the script, add "defer".  Then change "/assets" to "./assets").  If you are really using a webserver, you might want to remove the wildcard route from main.jsx, which makes the double-click stand-up possible.

2) vanilla JS

only needs what's in the vanilla JS folder

This version can just be served directly from a web browser. Although it gives up a few features -- most notably undo and advanced color control -- it's very easy to read, and easy to launch and share -- just double-click the html file.  It can still make all the sample mandalas shown.

3) python

Very stripped back, mainly proof-of-concept.  Just needs the python folder.  Also needs PyQt6, so not quite batteries-included either.

---------------------
Some sample work:

![Mandala Screenshot](https://github.com/ohiocyclist/justmandala/blob/main/Mandalasamp.png?raw=true)
![Mandala Screenshot](https://github.com/ohiocyclist/justmandala/blob/main/talavera.png?raw=true)
![Mandala Screenshot](https://github.com/ohiocyclist/justmandala/blob/main/mandala8.png?raw=true)
