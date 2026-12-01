import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import security from "eslint-plugin-security";
import sonarjs from "eslint-plugin-sonarjs";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // SAST: reglas de SonarJS (las mismas del analizador de SonarQube para
  // JavaScript/TypeScript) y de eslint-plugin-security.
  sonarjs.configs.recommended,
  security.configs.recommended,
  {
    rules: {
      // Quality gate (docs/calidad/sast.md): complejidad cognitiva máxima 15
      // por función.
      "sonarjs/cognitive-complexity": ["error", 15],
      // Desactivada tras revisar sus 14 hallazgos del reporte inicial: 13 eran
      // índices numéricos de arreglos o llaves constantes (falsos positivos) y
      // el único real (llavero de cifrado indexado por un id que viene de la
      // base) se corrigió usando Map. Ver docs/calidad/sast.md.
      "security/detect-object-injection": "off",
    },
  },
  {
    // Herramientas de línea de comandos que usa el administrador: sus rutas
    // salen de constantes del proyecto, nunca de un usuario.
    files: ["scripts/**"],
    rules: { "security/detect-non-literal-fs-filename": "off" },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "coverage/**",
    "docs/**",
  ]),
]);

export default eslintConfig;
