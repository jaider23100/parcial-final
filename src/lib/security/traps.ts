/** Rutas que LaCASA no tiene y que los escáneres automáticos prueban primero. */
export const TRAP_PATHS = [
  "/admin",
  "/administrador",
  "/wp-admin",
  "/wp-login.php",
  "/phpmyadmin",
  "/.env",
  "/.git/config",
  "/server-status",
];

export const isTrapPath = (pathname: string) =>
  TRAP_PATHS.some((trap) => pathname === trap || pathname.startsWith(`${trap}/`));
