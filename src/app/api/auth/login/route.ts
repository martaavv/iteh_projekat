
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { compare } from "bcrypt";
import jwt from "jsonwebtoken";
import { z } from "zod";

import { db } from "@/db";
import { users } from "@/db/schema/korisnici";

const loginSchema = z.object({
    email: z.string().email(),
    password: z.string().min(1),
});

export async function POST(request: Request) {
    try {
        const body = await request.json();

        const validation = loginSchema.safeParse(body);

        if (!validation.success) {
            return NextResponse.json(
                { message: "Neispravni podaci." },
                { status: 400 }
            );
        }

        const { email, password } = validation.data;

        // Pronalazimo korisnika po email adresi
        const [user] = await db
            .select()
            .from(users)
            .where(eq(users.email, email.trim().toLowerCase()))
            .limit(1);

        if (!user) {
            return NextResponse.json(
                { message: "Pogrešan email ili lozinka." },
                { status: 401 }
            );
        }

        // Proveravamo unetu lozinku sa hash-om iz baze
        const passwordIsValid = await compare(
            password,
            user.passwordHash
        );

        if (!passwordIsValid) {
            return NextResponse.json(
                { message: "Pogrešan email ili lozinka." },
                { status: 401 }
            );
        }

        const secret = process.env.JWT_SECRET;

        if (!secret) {
            throw new Error("JWT_SECRET nije podešen.");
        }

        // Kreiramo JWT token
        const token = jwt.sign(
            {
                id: user.id,
                email: user.email,
                role: user.role,
            },
            secret,
            { expiresIn: "7d" }
        );

        const response = NextResponse.json({
            message: "Uspešna prijava!",
            user: {
                id: user.id,
                email: user.email,
                role: user.role,
            },
        });

        // Čuvamo JWT u sigurnom cookie-ju
        response.cookies.set("auth_token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/",
            maxAge: 60 * 60 * 24 * 7,
        });

        return response;

    } catch (error) {
        console.error("Greška prilikom prijave:", error);

        return NextResponse.json(
            { message: "Došlo je do greške prilikom prijave." },
            { status: 500 }
        );
    }
}
