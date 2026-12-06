# gamejam

To install dependencies:

```bash
bun install
```

To start the local server:

```bash
bun start
```

Open the local URL printed by Bun (usually `http://localhost:3000`). Bun transpiles `index.ts` and bundles p5 from the installed package, so no CDN is needed. The server uses production mode to bypass a Bun dev-bundler error. Restart it after editing the source.

Do not serve the project root with Live Server: it serves `index.ts` as `video/mp2t`. For a static server, serve `dist/` after building (`live-server dist`).

To build the static site into `dist/`:

```bash
bun run build
```

To type check:

```bash
bun check
```

Run `bun fmt` to format the code.

This project was created using `bun init` in bun v1.4.5. [Bun](https://bun.com) is a fast all-in-one JavaScript runtime.
