import { defineConfig } from "vite";
import { createVuePlugin } from "vite-plugin-vue2";
import path from "path";

export default defineConfig({
  plugins: [
    createVuePlugin(), // ⬅️ INI YANG BENAR
  ],
  resolve: {
    alias: {
      vue: "vue/dist/vue.esm.js",
      "@": path.resolve(__dirname, "src"),
    },
  },
});






// import { fileURLToPath, URL } from "node:url";

// import { defineConfig } from "vite";
// import legacy from "@vitejs/plugin-legacy";
// import vue2 from "@vitejs/plugin-vue2";

// // https://vitejs.dev/config/
// export default defineConfig({
//   plugins: [
//     vue2(),
//     legacy({
//       targets: ["ie >= 11"],
//       additionalLegacyPolyfills: ["regenerator-runtime/runtime"],
//     }),
//   ],
//   resolve: {
//     alias: {
//       "@": fileURLToPath(new URL("./src", import.meta.url)),
//     },
//   },
// });


