// Certificado TLS propio para servir LaCASA por HTTPS en desarrollo.
//   pnpm certificado   crea certificates/localhost-key.pem y localhost.pem
//   pnpm dev:https     usa esos archivos
// Es autofirmado y NO se instala en el almacén de confianza del sistema: el
// navegador mostrará una advertencia la primera vez, pero el tráfico va cifrado
// con TLS. En producción el certificado lo emite una autoridad (Let's Encrypt).
// Requiere openssl (viene con Git para Windows, macOS y Linux).
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import path from "node:path";

const DIR = path.join(process.cwd(), "certificates");
const KEY = path.join(DIR, "localhost-key.pem");
const CERT = path.join(DIR, "localhost.pem");

if (existsSync(KEY) && existsSync(CERT) && !process.argv.includes("--nuevo")) {
  console.log("Ya existe el certificado en certificates/. Usa --nuevo para reemplazarlo.");
  process.exit(0);
}

const candidates = [
  "openssl",
  "C:\\Program Files\\Git\\usr\\bin\\openssl.exe",
  "C:\\Program Files\\Git\\mingw64\\bin\\openssl.exe",
];
const openssl = candidates.find((bin) => {
  try {
    execFileSync(bin, ["version"], { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
});
if (!openssl) {
  console.error("No se encontró openssl. Instala Git para Windows o OpenSSL y vuelve a intentar.");
  process.exit(1);
}

mkdirSync(DIR, { recursive: true });
// Curva P-256, válido 365 días, solo para localhost y 127.0.0.1.
execFileSync(
  openssl,
  [
    "req", "-x509", "-newkey", "ec", "-pkeyopt", "ec_paramgen_curve:prime256v1",
    "-nodes", "-sha256", "-days", "365",
    "-keyout", KEY, "-out", CERT,
    "-subj", "/CN=localhost/O=LaCASA desarrollo",
    "-addext", "subjectAltName=DNS:localhost,IP:127.0.0.1",
    "-addext", "extendedKeyUsage=serverAuth",
  ],
  { stdio: ["ignore", "ignore", "inherit"] }
);
console.log("Listo: certificates/localhost.pem y localhost-key.pem (válido 365 días). Corre pnpm dev:https.");
