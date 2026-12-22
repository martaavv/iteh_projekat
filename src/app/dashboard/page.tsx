"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface User {
    email: string;
    role: string;
}

export default function DashboardPage() {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadUser() {
            try {
                const response = await fetch("/api/auth/me");

                if (!response.ok) {
                    return;
                }

                const data = await response.json();
                setUser(data.user ?? data);
            } catch (error) {
                console.error("Greška:", error);
            } finally {
                setLoading(false);
            }
        }

        loadUser();
    }, []);

    if (loading) {
        return <p>Učitavanje...</p>;
    }

    if (!user) {
        return <p>Nije moguće učitati podatke korisnika.</p>;
    }

    const dashboards: Record<string, {
        title: string;
        description: string;
        cards: { title: string; description: string; href?: string }[];
    }> = {
        KORISNIK: {
            title: "Dobro došli na ServisPlus!",
            description: "Ulogovani ste kao KORISNIK - Ovde možete pronaći usluge i pratiti svoje rezervacije.",
            cards: [
                {
                    title: "Moj profil",
                    description: "Pregledajte i izmenite podatke svog naloga.",
                },
                {
                    title: "Pregled usluga",
                    description: "Pronađite pružaoce usluga koji odgovaraju vašim potrebama.",
                },
                {
                    title: "Moje rezervacije",
                    description: "Pregledajte svoje rezervacije i njihov status.",
                    href: "/dashboard/bookings",
                },
            ],
        },
        SAMOSTALAC: {
            title: "Dobro došli na ServisPlus!",
            description: "Ulogovani ste kao SAMOSTALAC - Upravljajte svojim uslugama i dostupnim terminima.",
            cards: [
                {
                    title: "Moj profil",
                    description: "Pregledajte i izmenite podatke svog naloga.",
                },
                {
                    title: "Moje usluge",
                    description: "Kreirajte i uređujte ponudu svojih usluga.",
                },
                {
                    title: "Dostupni termini",
                    description: "Upravljajte kalendarom i terminima za rezervacije.",
                },
                {
                    title: "Rezervacije",
                    description: "Pratite zahteve i rezervacije korisnika.",
                    href: "/dashboard/bookings",
                },
            ],
        },
        "USLUZNO PREDUZECE": {
            title: "Dobro došli na ServisPlus! ",
            description: "Ulogovani ste kao USLUŽNO PREDUZEĆE - Upravljajte uslugama, zaposlenima i poslovanjem svog preduzeća.",
            cards: [
                {
                    title: "Moj profil",
                    description: "Pregledajte i izmenite podatke svog naloga.",
                },
                {
                    title: "Usluge preduzeća",
                    description: "Upravljajte uslugama koje vaše preduzeće nudi.",
                },
                {
                    title: "Zaposleni",
                    description: "Pregledajte i organizujte svoje zaposlene.",
                },
                {
                    title: "Dostupni termini",
                    description: "Upravljajte kalendarom i terminima za rezervacije.",
                },
                {
                    title: "Rezervacije",
                    description: "Pratite rezervacije i zahteve korisnika.",
                    href: "/dashboard/bookings",
                },
            ],
        },
    };

    const dashboard = dashboards[user.role];

    if (!dashboard) {
        return <p>Nepoznata uloga korisnika.</p>;
    }

    return (
        <div>
            <h1 className="mb-3 text-3xl font-bold text-gray-800">
                {dashboard.title}
            </h1>

            <p className="mb-6 text-gray-600">
                {dashboard.description}
            </p>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {dashboard.cards.map((card) => {
                    const content = (
                        <>
                            <h2 className="mb-2 text-lg font-semibold">
                                {card.title}
                            </h2>

                            <p className="text-sm text-gray-600">
                                {card.description}
                            </p>
                        </>
                    );

                    return card.href ? (
                        <Link
                            key={card.title}
                            href={card.href}
                            className="rounded-xl bg-white p-6 shadow-sm transition hover:bg-teal-50 hover:shadow-md"
                        >
                            {content}
                        </Link>
                    ) : (
                        <div
                            key={card.title}
                            className="rounded-xl bg-white p-6 shadow-sm"
                        >
                            {content}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
