import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

/** The path the site is published under on GitHub Pages. */
const PAGES_PATH = "/aisdlc-kanban/";

// Limits what the page can load and where it can connect, since script on the
// page could read the API key. Only for builds: the dev server needs inline script.
const POLICY = [
  "default-src 'self'",
  "connect-src 'self' https://api.github.com https://api.anthropic.com",
  "img-src 'self' data:",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
].join("; ");

const contentSecurityPolicy: Plugin = {
  name: "content-security-policy",
  apply: "build",
  transformIndexHtml: () => [
    {
      tag: "meta",
      attrs: { "http-equiv": "Content-Security-Policy", content: POLICY },
      injectTo: "head-prepend",
    },
  ],
};

export default defineConfig(({ command, isPreview }) => ({
  root: "src/web",
  base: command === "build" || isPreview ? PAGES_PATH : "/",
  build: { outDir: "../../dist", emptyOutDir: true },
  plugins: [react(), contentSecurityPolicy],
}));
