
"use client";

import { useState } from "react";
import Link from "next/link";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";

export default function RegisterPage() {
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [role, setRole] = useState("KORISNIK");

    const [displayName, setDisplayName] = useState("");
    const [description, setDescription] = useState("");
    const [location, setLocation] = useState("");

    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setMessage("");
        setLoading(true);

        try {
            const response = await fetch("/api/auth/register", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    firstName,
                    lastName,
                    email,
                    password,
                    role,
                    ...(role !== "KORISNIK" && {
                        displayName,
                        description,
                        location,
                    }),
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                console.log("Greška registracije:", data);

                setMessage(
                    data.errors
                        ? JSON.stringify(data.errors.fieldErrors)
                        : data.message || "Registracija nije uspela."
                );
                return;
            }

            setMessage("Registracija je uspešna! Možeš se prijaviti.");

            setFirstName("");
            setLastName("");
            setEmail("");
            setPassword("");
            setRole("KORISNIK");
            setDisplayName("");
            setDescription("");
            setLocation("");

        } catch {
            setMessage("Došlo je do greške. Pokušaj ponovo.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-primary px-4 py-12">

            {/* Dekorativni elementi */}
            <div className="absolute -left-40 top-20 h-96 w-96 rounded-full bg-accent/20 blur-3xl" />
            <div className="absolute -bottom-40 -right-32 h-96 w-96 rounded-full bg-accent/20 blur-3xl" />

            <div className="relative w-full max-w-2xl">

                {/* Logo */}
                <Link href="/" className="mb-8 flex items-center justify-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent text-2xl font-bold text-white shadow-lg">
                        S
                    </div>

                    <span className="text-2xl font-bold tracking-wide text-white">
                        Servis<span className="text-accent">Plus</span>
                    </span>
                </Link>

                {/* Registraciona kartica */}
                <div className="rounded-3xl border border-white/50 bg-white p-7 shadow-2xl sm:p-10">

                    <div className="mb-8 text-center">
                        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-50 text-2xl">
                            ✨
                        </div>

                        <h1 className="mb-2 text-3xl font-bold text-primary">
                            Kreiraj nalog
                        </h1>

                        <p className="text-sm text-gray-500">
                            Dobrodošla na ServisPlus! Započni svoje putovanje sa nama.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="flex flex-col gap-5">

                        {/* Osnovni podaci */}
                        <div>
                            <h2 className="mb-4 border-b border-gray-100 pb-2 text-sm font-bold uppercase tracking-wider text-primary">
                                Osnovni podaci
                            </h2>

                            <div className="grid gap-5 sm:grid-cols-2">
                                <Input
                                    label="Ime"
                                    name="firstName"
                                    value={firstName}
                                    onChange={setFirstName}
                                    placeholder="Unesi ime"
                                />

                                <Input
                                    label="Prezime"
                                    name="lastName"
                                    value={lastName}
                                    onChange={setLastName}
                                    placeholder="Unesi prezime"
                                />
                            </div>
                        </div>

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
                            placeholder="Kreiraj lozinku"
                        />

                        {/* Izbor uloge */}
                        <div>
                            <h2 className="mb-3 border-b border-gray-100 pb-2 text-sm font-bold uppercase tracking-wider text-primary">
                                Tip naloga
                            </h2>

                            <div className="grid gap-3 sm:grid-cols-3">
                                {[
                                    {
                                        value: "KORISNIK",
                                        title: "Korisnik",
                                        icon: "👤",
                                        description: "Tražim usluge",
                                    },
                                    {
                                        value: "SAMOSTALAC",
                                        title: "Samostalac",
                                        icon: "🛠️",
                                        description: "Nudim usluge",
                                    },
                                    {
                                        value: "USLUZNO PREDUZECE",
                                        title: "Preduzeće",
                                        icon: "🏢",
                                        description: "Predstavljam firmu",
                                    },
                                ].map((item) => (
                                    <button
                                        key={item.value}
                                        type="button"
                                        onClick={() => setRole(item.value)}
                                        className={`rounded-xl border-2 p-4 text-center transition ${
                                            role === item.value
                                                ? "border-accent bg-teal-50 shadow-sm"
                                                : "border-gray-200 bg-white hover:border-teal-300"
                                        }`}
                                    >
                                        <div className="mb-2 text-2xl">
                                            {item.icon}
                                        </div>

                                        <div className={`text-sm font-bold ${
                                            role === item.value
                                                ? "text-primary"
                                                : "text-gray-700"
                                        }`}>
                                            {item.title}
                                        </div>

                                        <div className="mt-1 text-xs text-gray-500">
                                            {item.description}
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Dodatni podaci za pružaoce usluga */}
                        {role !== "KORISNIK" && (
                            <div className="flex flex-col gap-5 rounded-2xl border border-teal-100 bg-teal-50/50 p-5">

                                <div>
                                    <h2 className="font-bold text-primary">
                                        Podaci o pružaocu usluga
                                    </h2>

                                    <p className="mt-1 text-xs text-gray-500">
                                        Popuni podatke koji će biti prikazani na tvom javnom profilu.
                                    </p>
                                </div>

                                <Input
                                    label="Naziv profila"
                                    name="displayName"
                                    value={displayName}
                                    onChange={setDisplayName}
                                    placeholder="Unesi naziv profila"
                                />

                                <div className="flex flex-col gap-1.5">
                                    <label
                                        htmlFor="description"
                                        className="text-sm font-medium text-gray-700"
                                    >
                                        Opis
                                    </label>

                                    <textarea
                                        id="description"
                                        value={description}
                                        onChange={(e) => setDescription(e.target.value)}
                                        placeholder="Opiši usluge koje pružaš..."
                                        className="min-h-28 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition placeholder:text-gray-400 focus:border-accent focus:ring-2 focus:ring-accent/20"
                                        rows={4}
                                    />
                                </div>

                                <Input
                                    label="Lokacija"
                                    name="location"
                                    value={location}
                                    onChange={setLocation}
                                    placeholder="Unesi grad ili adresu"
                                />
                            </div>
                        )}

                        {/* Poruka */}
                        {message && (
                            <div className={`rounded-xl border px-4 py-3 text-center text-sm ${
                                message.startsWith("Registracija je uspešna")
                                    ? "border-green-200 bg-green-50 text-green-700"
                                    : "border-red-200 bg-red-50 text-red-600"
                            }`}>
                                {message}
                            </div>
                        )}

                        <Button type="submit" disabled={loading}>
                            {loading ? "Registracija..." : "Kreiraj nalog"}
                        </Button>
                    </form>

                    <div className="my-7 flex items-center gap-3">
                        <div className="h-px flex-1 bg-gray-200" />
                        <span className="text-xs text-gray-400">SERVISPLUS</span>
                        <div className="h-px flex-1 bg-gray-200" />
                    </div>

                    <p className="text-center text-sm text-gray-600">
                        Već imaš nalog?{" "}
                        <Link
                            href="/login"
                            className="font-semibold text-accent transition hover:text-primary"
                        >
                            Prijavi se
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
