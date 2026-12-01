/** Llamadas del navegador a la API de LaCASA. El mensaje de error viene del servidor. */
export type ApiResult<T> = { ok: true; data: T } | { ok: false; status: number; error: string };

export async function api<T = unknown>(
  path: string,
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE" = "GET",
  body?: unknown
): Promise<ApiResult<T>> {
  try {
    const res = await fetch(path, {
      method,
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
      credentials: "same-origin",
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { ok: false, status: res.status, error: data?.error ?? "Algo salió mal. Intenta otra vez." };
    }
    return { ok: true, data: data as T };
  } catch {
    return { ok: false, status: 0, error: "No hay conexión con el servidor." };
  }
}
