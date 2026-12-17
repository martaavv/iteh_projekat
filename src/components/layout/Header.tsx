
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

interface HeaderProps {
    userName?: string;
}

export default function Header({ userName }: HeaderProps) {
    const router = useRouter();

    async function handleLogout() {
        try {
            const response = await fetch("/api/auth/logout", {
                method: "POST",
            });

            if (!response.ok) {
                alert("Odjava nije uspela.");
                return;
            }

            router.push("/login");
            router.refresh();
        } catch {
            alert("Došlo je do greške prilikom odjave.");
        }
    }

    return (
        <header className="sticky top-0 z-50 border-b border-gray-200 bg-white/95 px-5 py-4 shadow-sm backdrop-blur-md sm:px-8">
            <div className="mx-auto flex max-w-7xl items-center justify-between">

                {/* Logo */}
                <Link href="/" className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-xl font-bold text-white shadow-sm">
                        S
                    </div>

                    <span className="text-xl font-bold tracking-tight text-primary sm:text-2xl">
                        Servis<span className="text-accent">Plus</span>
                    </span>
                </Link>

                {/* Navigacija */}
                <nav className="flex items-center gap-3 sm:gap-6">

                    <Link
                        href="/"
                        className="text-sm font-medium text-gray-600 transition hover:text-accent sm:text-base"
                    >
                        Početna
                    </Link>

                    {userName ? (
                        <>
                            <span className="hidden rounded-full bg-teal-50 px-4 py-2 text-sm font-medium text-primary sm:inline-block">
                                Zdravo, {userName}
                            </span>

                            <button
                                onClick={handleLogout}
                                className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-accent sm:px-5"
                            >
                                Odjavi se
                            </button>
                        </>
                    ) : (
                        <>
                            <Link
                                href="/login"
                                className="text-sm font-medium text-gray-600 transition hover:text-accent sm:text-base"
                            >
                                Prijava
                            </Link>

                            <Link
                                href="/register"
                                className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-primary sm:px-5"
                            >
                                Registracija
                            </Link>
                        </>
                    )}
                </nav>
            </div>
        </header>
    );
}
