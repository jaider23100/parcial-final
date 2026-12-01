import { describe, expect, it } from "vitest";
import { isTrapPath, TRAP_PATHS } from "@/lib/security/traps";

describe("rutas trampa (honeypots)", () => {
  it.each(TRAP_PATHS)("reconoce %s y lo que cuelga de ella", (trap) => {
    expect(isTrapPath(trap)).toBe(true);
    expect(isTrapPath(`${trap}/algo`)).toBe(true);
  });

  it("no confunde rutas reales de LaCASA", () => {
    for (const path of ["/", "/app", "/entrar", "/registro", "/privacidad", "/api/salud", "/administracion-de-riesgo"]) {
      expect(isTrapPath(path)).toBe(false);
    }
  });

  it("no se deja engañar por prefijos parecidos", () => {
    expect(isTrapPath("/adminx")).toBe(false);
    expect(isTrapPath("/.envoy")).toBe(false);
  });
});
