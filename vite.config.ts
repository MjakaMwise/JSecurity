import { defineConfig, loadEnv } from "vite";
import type { Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { site } from "./src/content/site";

/** Shared links need the full address of the preview picture, so index.html gets it from the site settings. */
const siteAddress = (): Plugin => ({
  name: "site-address",
  transformIndexHtml: (html) => html.replaceAll("%SITE_URL%", site.url),
});

// https://vitejs.dev/config/
export default defineConfig(({ mode, command }) => {
  const { VITE_FORM_ENDPOINT: endpoint = "", VITE_API_URL: server = "" } = loadEnv(mode, process.cwd(), "VITE_");
  if (command === "build" && endpoint && !/^(https?:\/\/|\/)\S+$/.test(endpoint)) {
    throw new Error("VITE_FORM_ENDPOINT must be a full address that starts with https://");
  }
  // Passwords and messages travel to this address, so it has to be encrypted. Your own computer is the exception.
  if (command === "build" && server.trim() && !/^(https:\/\/[^\s/?#]+|http:\/\/(localhost|127\.0\.0\.1)(:\d+)?)(\/[^\s?#]*)?$/.test(server.trim())) {
    throw new Error("VITE_API_URL must be a full address that starts with https://");
  }

  return {
    server: {
      host: true,
      port: 8080,
      hmr: {
        overlay: false,
      },
    },
    plugins: [react(), siteAddress()],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
  };
});
