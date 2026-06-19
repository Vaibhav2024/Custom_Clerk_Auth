import { CustomJwtSessionClaims } from "@clerk/nextjs/server";

declare global {
  interface CustomJwtSessionClaims {
    publicMetadata: {
      role?: string;
    };
  }
}