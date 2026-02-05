import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const isProd = process.env.NODE_ENV === "production";
const resolve = (p) => path.resolve(__dirname, p);

async function createServer() {
  const app = express();
  let vite;

  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    vite = await createViteServer({
      server: { middlewareMode: true },
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(resolve("dist/client")));
  }

  app.get("*", async (req, res) => {
    try {
      let template;
      let render;

      if (!isProd) {
        template = fs.readFileSync(resolve("index.html"), "utf-8");
        template = await vite.transformIndexHtml(req.url, template);
        render = (await vite.ssrLoadModule("/src/entry-server.js")).render;
      } else {
        template = fs.readFileSync(resolve("dist/client/index.html"), "utf-8");
        render = (await import("./dist/server/entry-server.js")).render;
      }

      const appHtml = await render();
      const html = template.replace(`<!--app-html-->`, appHtml);
      res.status(200).set({ "Content-Type": "text/html" }).end(html);
    } catch (e) {
      res.status(500).end(e.message);
    }
  });

  return app;
}

createServer().then((app) => {
  app.listen(3000, () => {
    console.log("✅ SSR running at: http://localhost:3000");
  });
});
