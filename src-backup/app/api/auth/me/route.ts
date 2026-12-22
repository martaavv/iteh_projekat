
import { unstable_rethrow } from "next/navigation";
import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";

export async function GET(request: NextRequest) {
    try {
        const user = await getCurrentUser(request);

        if (!user) {
            return NextResponse.json(
                { message: "Morate biti prijavljeni." },
                { status: 401 }
            );
        }

        return NextResponse.json({ user });
    } catch (error) {
        unstable_rethrow(error);
        console.error("Greška prilikom učitavanja korisnika:", error);

        return NextResponse.json(
            { message: "Došlo je do greške." },
            { status: 500 }
        );
    }
}
