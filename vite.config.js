import { defineConfig } from "vite";
import { compile } from "@riotjs/compiler";
export default defineConfig({
  base: "./",
  plugins: [
    {
      name: "riot-components",
      transform(source, id) {
        if (!id.endsWith(".riot")) return;
        const result = compile(source, { file: id });
        return { code: result.code, map: null };
      },
    },
  ],
  build: { sourcemap: false },
});
