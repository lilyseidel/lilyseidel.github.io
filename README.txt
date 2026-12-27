YOUR PORTFOLIO SITE

EDIT IT
Open content.js in any text editor (Notepad and TextEdit both work). Every word, folder,
ability, interest and link is in there, with notes beside each part. Save, then reload the page.

SEE IT ON YOUR COMPUTER
Double-click index.html. You need to be online, because the 3D library and fonts load from the web.

ADD GRAPHICS TO A FOLDER
Put the files in the "images" folder next to index.html. Then list them in content.js, under work:
   { title: "Campaign posters", note: "Spring 2026", images: ["images/poster-1.png", "images/poster-2.png"] }
For a caption, write  { src: "images/poster-1.png", caption: "Town hall poster" }  in place of the file name.
JPG, PNG or WebP, about 1600 pixels wide, works well. A folder with images: [] shows empty frames.

THE COLOURS
Night #101b29, navy #1d2639, slate #465975, mist #7b8ca6, bone #e0e1dd.
Pages use them from the top of index.html, the 3D scenes from SPOTS in world.js.

PUT IT ONLINE
1. Host it. Any static host works: Netlify, Cloudflare Pages, GitHub Pages or Vercel.
   Upload this whole folder. There is nothing to build.
2. In your host's settings, add your domain as a custom domain.
3. Copy the DNS records it shows you into Spaceship, under Advanced DNS.

FILES
index.html   page layout and styling
content.js   your content (edit this one)
site.js      navigation, scrolling, sound
world.js     the 3D lagoon
letters.js   letter shapes for the 3D name

CREDITS
three.js (MIT licence). Playfair, Host Grotesk and Instrument Sans (SIL Open Font License).

The LS monogram on the home page is original. It is built from code in world.js (see "monogram"),
and icon.svg is the flat version used in the browser tab. It does not change with the name in
content.js.

The name is drawn in PP Mori Regular by Pangram Pangram (pangrampangram.com). letters.js holds
outlines of the letters in the name only. The font file is not in this folder and must not be
added to it: showing it on a website needs their Web licence. Small text on the home page uses
Instrument Sans, a close open match. With a Web licence, add an @font-face rule for PP Mori in
index.html and put it first in --big.
If you change the name in content.js, new letters show in Instrument Sans until letters.js is redrawn.
