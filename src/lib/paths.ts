/**
 * Rutas internas. En la versión estática (la que se abre con doble clic, sin
 * servidor) las rutas absolutas como "/app" apuntarían a la raíz del disco, así
 * que ahí se usan archivos relativos.
 */
const STATIC = process.env.NEXT_PUBLIC_STATIC_EXPORT === "1";

export const HOME_URL = STATIC ? "index.html" : "/";
export const APP_URL = STATIC ? "app.html" : "/app";

/** "/marca.svg" → "marca.svg" en la versión estática. */
export const asset = (path: string) => (STATIC ? path.replace(/^\//, "") : path);
