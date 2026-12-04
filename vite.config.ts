/// <reference types="vitest/config" />
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

// plugins = "extras" que Vite usa al compilar:
//  - react()       -> le enseña a Vite a entender JSX / TSX
//  - tailwindcss() -> activa Tailwind (AGREGADO respecto al ejemplo del profe)
export default defineConfig({
  plugins: [react(), tailwindcss()],
  test: {
    // las pruebas de componentes declaran "@vitest-environment jsdom" arriba del archivo
    setupFiles: ["./src/test/setup.ts"],
    coverage: {
      provider: "v8",
      reporter: ["text", "html", "lcov"],
      include: ["src/**/*.{ts,tsx}"],
      exclude: ["src/**/*.test.{ts,tsx}", "src/test/**", "src/main.tsx", "src/vite-env.d.ts"],
      // la pauta pide mínimo 30%: si la cobertura baja de esto, "npm run coverage" falla
      thresholds: { lines: 30, statements: 30, functions: 30, branches: 30 },
    },
  },
});
