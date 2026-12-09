# Hemant Prajapat Portfolio

Use Node.js 20 or later to install the project dependencies and serve the site locally.

```sh
npm ci
npm start
```

Open http://127.0.0.1:3000. The local server rebuilds the Three.js scene from `hero-3d.js`. Use `npm run build` to update the bundled asset before hosting the site on a static web server.

The portrait and build animations have a standard browser fallback when WebGL is unavailable. The site follows the visitor's reduced-motion setting.
