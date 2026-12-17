
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";

export default function LoginPage() {
    const router = useRouter();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();

        setMessage("");
        setLoading(true);

        try {
            const response = await fetch("/api/auth/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ email, password }),
            });

            const data = await response.json();

            if (!response.ok) {
                setMessage(data.message || "Pogrešan email ili lozinka.");
                return;
            }

            router.push("/dashboard");
            router.refresh();
        } catch {
            setMessage("Došlo je do greške. Pokušaj ponovo.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-primary px-4 py-12">

            {/* Dekorativni elementi */}
            <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-accent/20 blur-3xl" />
            <div className="absolute -bottom-40 -right-32 h-96 w-96 rounded-full bg-accent/20 blur-3xl" />

            <div className="relative w-full max-w-md">

                {/* Logo i naziv */}
                <Link href="/" className="mb-8 flex items-center justify-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent text-2xl font-bold text-white shadow-lg">
                        S
                    </div>
                    <span className="text-2xl font-bold tracking-wide text-white">
                        Servis<span className="text-accent">Plus</span>
                    </span>
                </Link>

                {/* Forma */}
                <div className="rounded-3xl border border-white/50 bg-white p-8 shadow-2xl sm:p-10">

                    <div className="mb-8 text-center">
                        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-50 text-2xl">
                            👋
                        </div>

                        <h1 className="mb-2 text-3xl font-bold text-primary">
                            Dobro došli nazad!
                        </h1>

                        <p className="text-sm leading-relaxed text-gray-500">
                            Prijavite se na svoj nalog i nastavite
                            da koristite ServisPlus.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="flex flex-col gap-5">

                        <Input
                            label="Email adresa"
                            name="email"
                            type="email"
                            value={email}
                            onChange={setEmail}
                            placeholder="ime@primer.com"
                        />

                        <Input
                            label="Lozinka"
                            name="password"
                            type="password"
                            value={password}
                            onChange={setPassword}
                            placeholder="Unesite lozinku"
                        />

                        {message && (
                            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-center text-sm text-red-600">
                                {message}
                            </div>
                        )}

                        <Button type="submit" disabled={loading}>
                            {loading ? "Prijavljivanje..." : "Prijavi se"}
                        </Button>

                    </form>

                    <div className="my-7 flex items-center gap-3">
                        <div className="h-px flex-1 bg-gray-200" />
                        <span className="text-xs text-gray-400">SERVISPLUS</span>
                        <div className="h-px flex-1 bg-gray-200" />
                    </div>

                    <p className="text-center text-sm text-gray-600">
                        Još nemaš nalog?{" "}
                        <Link
                            href="/register"
                            className="font-semibold text-accent transition hover:text-primary"
                        >
                            Registruj se
                        </Link>
                    </p>
                </div>

                <p className="mt-6 text-center text-xs text-white/60">
                    © 2026 ServisPlus. Sva prava zadržana.
                </p>
            </div>
        </main>
    );
}
