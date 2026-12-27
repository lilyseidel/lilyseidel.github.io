YOUR PORTFOLIO SITE

EDIT IT
Open content.js in any text editor (Notepad and TextEdit both work). Every word, project,
ability, interest and link is in there, with notes beside each part. Save, then reload the page.

SEE IT ON YOUR COMPUTER
Double-click index.html. You need to be online, because the 3D library and fonts load from the web.

ADD PICTURES
Make a folder called "images" next to index.html and put your files in it.
In content.js write, for example,  image: "images/harbour.jpg"
JPG or WebP, about 1600 pixels wide, works well.
When you preview by double-clicking, your own pictures may show flat instead of bending as you
scroll. That is a browser safety rule for local files. They bend once the site is online.

CHANGE THE COLOURS
In content.js, change  hue: 0  to any number up to 360. The whole world turns with it.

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
three.js (MIT licence). Playfair, Host Grotesk and Anybody (SIL Open Font License).
