import type { Role } from "@/lib/security/policy";

/** Lo que la interfaz sabe del usuario de la sesión. */
export type AppUser = {
  name: string;
  email: string;
  role: Role;
  mfaEnabled: boolean;
  /** Puso el código del segundo factor en esta sesión. */
  mfaVerified: boolean;
};
