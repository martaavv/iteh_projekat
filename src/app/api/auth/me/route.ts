
import { NextRequest, NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { eq } from "drizzle-orm";

import { db } from "@/db";
import { users } from "@/db/schema/korisnici";

export async function GET(request: NextRequest) {
    try {
        // Uzimamo JWT iz cookie-ja
        const token = request.cookies.get("auth_token")?.value;

        if (!token) {
            return NextResponse.json(
                { message: "Korisnik nije prijavljen." },
                { status: 401 }
            );
        }

        const secret = process.env.JWT_SECRET;

        if (!secret) {
            throw new Error("JWT_SECRET nije podešen.");
        }

        // Proveravamo validnost tokena
        const decoded = jwt.verify(token, secret);

        if (
            typeof decoded === "string" ||
            typeof decoded.id !== "number"
        ) {
            return NextResponse.json(
                { message: "Nevažeći token." },
                { status: 401 }
            );
        }

        // Pronalazimo korisnika na osnovu ID-ja iz tokena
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

        if (!user) {
            return NextResponse.json(
                { message: "Korisnik ne postoji." },
                { status: 401 }
            );
        }

        return NextResponse.json({
            user,
        });

    } catch (error) {
        console.error("Greška prilikom provere prijave:", error);

        return NextResponse.json(
            { message: "Sesija je nevažeća ili je istekla." },
            { status: 401 }
        );
    }
}
