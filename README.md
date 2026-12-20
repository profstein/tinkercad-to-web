# 3D Model Showcase

This viewer will show .glb files on a web page. 

### Get the 3D file

While you can use a number of software to make these, this tutorial focuses on [Tinkercad](https://tinkercad.com). Tinkercad lets you export different file types; the one you need for this is a .glb file. Export your Tinkercad design with **Export → GLTF (.glb)**. 

- Click __Export__
- Click __GTLF (.glb)__
- Give it a short filename like `rocket.glb`.
- Save the file to your computer.

Choose one of the two options below.

You will move the file into a specific folder in the options below.

- **[Add a model to an existing website](#1-add-a-model-to-an-existing-website)** if you already have an HTML page. Visitors can drag the model to rotate it.
- **[Publish a standalone page with GitHub Pages](#2-publish-a-standalone-page-with-github-pages)** if you want a complete page with a title, credits and animation controls.

## Option 1. Add a model to an existing website

### Download the viewer

1. On the GitHub repository page, open **Releases** and select the latest release. Under **Assets**, download **viewer.zip**. Skip the source code downloads.
2. Unzip the file. Copy the entire **viewer** folder next to your HTML file. Keep the files inside it together.
3. Create a folder named **models** beside **viewer** and put your __.glb__ file from before there.

Your website should look like this. Keep your existing files too.

```text
my-website/
├── index.html
├── models/
│   └── rocket.glb
└── viewer/
    ├── three.bundle.js
    ├── viewer.js
    └── THREE-LICENSE.txt
```

### Add the model to your HTML

Paste these two lines once inside the page's `<head>`, in this order. 

```html
<script defer src="viewer/three.bundle.js"></script>
<script defer src="viewer/viewer.js"></script>
```

Paste this in the `<body>` where you want the model to appear.

```html
<model-3d src="models/rocket.glb"
          aria-label="A red and cream rocket with three fins"
          style="display: block; width: 100%; height: 420px;">
</model-3d>
```

__Change `rocket.glb` to your filename__, including the exact spelling and capitalization of your filename. Replace the description in `aria-label` with a short description of your model. Keep the quotes. 

If your HTML file is not in the root folder then you may need to change the path. Paths start from the HTML file. If your page is one folder deeper, use `../viewer/` and `../models/` instead.

The viewer has a transparent background and adds no captions or controls. Choose what text, credit or license to put around it. To show another model, repeat the model tag with a different file.

### Size the model

The model fits inside the space you give it. In the example, `width: 100%` fills the parent element and `height: 420px` sets the height. Try `height: 260px` for a smaller view. To use your stylesheet, remove the entire style attribute and add this CSS.

```css
model-3d {
  display: block;
  width: 100%;
  max-width: 640px;
  height: 480px;
  margin: auto;
}
```

Preview through a web server such as VS Code Live Server. Publish the **viewer** and **models** folders with the rest of your website.

## Option 2. Publish a standalone page with GitHub Pages

### Create your repository

1. On the template's GitHub page, choose **Use this template → Create a new repository**.
2. Give your copy a name such as `my-3d-design`. For GitHub Free, choose **Public**. Use a design and credit you want to share publicly.
3. In your new repository choose **Add file → Upload files**. Put your GLB beside **index.html** and commit the change.

### Connect your model

Open **motion.js**, click the pencil and change the filename near the top. For example, if you uploaded `garden.glb`, use this line.

```js
const modelURL = 'garden.glb';
```

Commit the change. You can remove the sample model.glb once your own model is working.

### Edit the page

In **index.html**, change the browser tab title in `<title>`, the project name in `<h1>` and the description below it. In the credits, replace **Your Name** with your name or team credit. Check the software credit too.

**Optional Creative Commons license.** Use the [Creative Commons chooser](https://creativecommons.org/chooser/) to choose terms for your model. Copy the HTML it provides. Find this line in index.html.

```html
<div id="rights">write license here</div>
```

Replace only **write license here** with the copied HTML, keeping the opening and closing div tags. You can also write your own rights statement or remove this div if you don't want a notice. Commit your edits.

In **style.css**, change the colors and fonts inside `:root`. Try changing `--accent` or `--heading-font`. Keep the **viewer** folder in place.

### Publish

1. Open **Settings → Pages** in your repository.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Choose **main** and **/ (root)**, then **Save**.
4. Once deployment finishes, click **Visit site**. Check your model, credits and links. Share the published page address.

[GitHub Pages publishing guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## If the model doesn't appear

- Open your site through a web server or GitHub Pages. Double-clicking an HTML file can block GLB loading.
- Check spelling, capitalization and folder locations. Check that the filename doesn't end in .glb.glb.
- Use a browser with WebGL 2 and a self-contained Tinkercad GLB.

## CREDITS

The project was designed and finished by @profstein. OpenAI's GPT-6.3 Astra supported writing the code and drafting instructions.

The viewer uses Three.js with its GLTFLoader and OrbitControls add-ons. Keep the included Three.js license with the library.
