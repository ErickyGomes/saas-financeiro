import type { MemberRole } from "@prisma/client";

declare global {
  namespace Express {
    interface User {
      id: string;
      email: string;
      /** Suporte plataforma a agir como outro utilizador (JWT `imp`). */
      impersonatorId?: string;
    }

    interface Request {
      organizationId?: string;
      membershipRole?: MemberRole;
    }
  }
}

export {};
