import "server-only";

/**
 * Credencial trampa: una clave de API falsa, publicada a propósito en
 * .env.example como si fuera de una versión vieja. No abre nada. Si alguien
 * la usa, es porque leyó el repositorio buscando qué robar.
 */
export const HONEYTOKEN = "lck_live_7Hq2Vx9mPaR4tY8wZ1cN6bJ3";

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
