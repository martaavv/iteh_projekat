
import { NextRequest } from "next/server";
import jwt from "jsonwebtoken";
import { eq } from "drizzle-orm";

import { db } from "@/db";
import { users } from "@/db/schema/korisnici";

export type UserRole =
    | "KORISNIK"
    | "SAMOSTALAC"
    | "USLUZNO PREDUZECE";

// Vraća trenutno prijavljenog korisnika ili null
export async function getCurrentUser(request: NextRequest) {
    try {
        const token = request.cookies.get("auth_token")?.value;

        if (!token) return null;

        const secret = process.env.JWT_SECRET;
        if (!secret) throw new Error("JWT_SECRET nije podešen.");

        const decoded = jwt.verify(token, secret);

        if (
            typeof decoded === "string" ||
            typeof decoded.id !== "number"
        ) {
            return null;
        }

        const [user] = await db
            .select({
                id: users.id,
                email: users.email,
                role: users.role,
                createdAt: users.createdAt,
            })
            .from(users)
            .where(eq(users.id, decoded.id))
            .limit(1);

        return user ?? null;

    } catch (error) {
        console.error("Greška prilikom provere korisnika:", error);
        return null;
    }
}

// Proverava da li korisnik ima neku od dozvoljenih uloga
export function hasRole(
    user: { role: string } | null,
    allowedRoles: UserRole[]
): boolean {
    if (!user) return false;

    return allowedRoles.includes(user.role as UserRole);
}
