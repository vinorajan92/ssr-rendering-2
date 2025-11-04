import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express, { Request, Response, NextFunction } from "express";
import { createServer as createViteServer, ViteDevServer } from "vite";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

interface RenderResult {
  config: unknown;
  html: string;
}

interface RenderFunction {
  (configUrl?: string): Promise<RenderResult>;
}

interface ServerEntryModule {
  render: RenderFunction;
}

async function createServer(): Promise<void> {
  const app = express();

  // Create Vite server in middleware mode and configure the app type as
  // 'custom', disabling Vite's own HTML serving logic so parent server
  // can take control
  const vite: ViteDevServer = await createViteServer({
    server: { middlewareMode: true },
    appType: "custom",
  });

  // Use vite's connect instance as middleware. If you use your own
  // express router (express.Router()), you should use router.use
  // When the server restarts (for example after the user modifies
  // vite.config.js), `vite.middlewares` is still going to be the same
  // reference (with a new internal stack of Vite and plugin-injected
  // middlewares). The following is valid even after restarts.
  app.use(vite.middlewares);

  // Serve static-website folder as static files
  app.use('/static-website', express.static(path.resolve(__dirname, 'static-website')));

  app.use("*", async (req: Request, res: Response, next: NextFunction) => {
    const url: string = req.originalUrl;
    const queryParams = req.query;
    console.log(queryParams);
    
    try {
      // 1. Read index.html
      let template: string = fs.readFileSync(
        path.resolve(__dirname, "index.html"),
        "utf-8"
      );

      // 2. Apply Vite HTML transforms. This injects the Vite HMR client,
      //    and also applies HTML transforms from Vite plugins, e.g. global
      //    preambles from @vitejs/plugin-react
      template = await vite.transformIndexHtml(url, template);

      // 3. Load the server entry. ssrLoadModule automatically transforms
      //    ESM source code to be usable in Node.js! There is no bundling
      //    required, and provides efficient invalidation similar to HMR.
      const { render } = await vite.ssrLoadModule("/src/entry-server.tsx");

      // 4. render the app HTML. This assumes entry-server.js's exported
      //     `render` function calls appropriate framework SSR APIs,
      //    e.g. ReactDOMServer.renderToString()
      const { config, html }: RenderResult = await render(queryParams.configurl as string | undefined);

      // 5. Inject the app-rendered HTML into the template.
      let finalHtml: string = template.replace(`<!--ssr-outlet-->`, html);
      const stateScript: string = `
        <script>
          window.__INITIAL_STATE__ = ${JSON.stringify(config)};
        </script>
      `;
      
      finalHtml = finalHtml.replace('</head>', `${stateScript}</head>`);

      // 6. Send the rendered HTML back.
      res.status(200).set({ "Content-Type": "text/html" }).end(finalHtml);
    } catch (e) {
      // If an error is caught, let Vite fix the stack trace so it maps back
      // to your actual source code.
      if (e instanceof Error) {
        vite.ssrFixStacktrace(e);
      }
      next(e);
    }
  });

  const port = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;
  app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
  });
}

createServer().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});