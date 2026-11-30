// Arranca `next dev` parado en la carpeta del proyecto, la abra quien la abra.
// La base (data/) y .env.local se resuelven desde ahí.
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
process.chdir(root);
const nextBin = path.join(root, "node_modules", "next", "dist", "bin", "next");
process.argv = [process.argv[0], nextBin, "dev", ...process.argv.slice(2)];
await import(pathToFileURL(nextBin).href);
