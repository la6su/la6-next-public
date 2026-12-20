# LA6 · 3D portfolio

[Live site](https://lemonroom.ru/) · [Русская версия](https://lemonroom.ru/ru/)

A bilingual portfolio built with Vue, TresJS and Three.js. The opening scene and the work gallery share a camera. The renderer can rest once the gallery settles. Static HTML keeps the case studies readable without JavaScript.

This edition uses geometric studies, a silent test clip and system fonts in place of production media. The live site shows the finished work. Contact details and canonical URLs in the demo use example.org.

## Run locally

Use Bun 1.4.5 or a compatible version.

```sh
bun install --frozen-lockfile
bun run dev
```

Open the local URL printed by Vite. Try the gallery at /#works, a project at /works/porsche-718-spyder and the language switch at /ru/.

## Explore the code

- [Scene components](src/components/scene/) contain the camera, displays, shaders and transitions.
- [Gallery selection](src/components/scene/content-selector.ts) handles dragging, flicks and easing. [Tests](tests/works-slider.test.ts) cover reversal and frame rates.
- [Page definitions](scripts/build-pages.ts) and [server rendering](scripts/render-pages.ts) produce the English and Russian pages.
- [Vite configuration](vite.config.ts) handles the page routes and the production build.

## Verify the build

```sh
bun run lint
bun run type-check:vue
bun run format:check
bun test
bun run build
bun vite preview --host 127.0.0.1
```

The build writes static files to dist/. When deploying your own version, replace the demo assets, contact details, site origin and robots.txt. Configure the host to serve extensionless paths from their matching HTML files.

## License

The code is available under [MIT + NO CLAUDE (MITNC-1.0)](LICENSE). Section 2 excludes Anthropic and related parties. See the [Recollection notice](public/third-party/recollection.txt) for third-party code. Rights to project names, trademarks, the LA6 logo and materials on the live site remain with their respective owners.
