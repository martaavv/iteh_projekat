
"use client";

import { useEffect, useState } from "react";

interface User {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    role: string;
}

interface ProviderProfile {
    id: number;
    displayName: string;
    description: string | null;
    phone: string | null;
    location: string | null;
    imageUrl: string | null;
    providerType: string;
    verified: boolean;
}

export default function ProfilePage() {
    const [user, setUser] = useState<User | null>(null);
    const [profile, setProfile] = useState<ProviderProfile | null>(null);

    const [email, setEmail] = useState("");
    const [displayName, setDisplayName] = useState("");
    const [description, setDescription] = useState("");
    const [location, setLocation] = useState("");

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const isProvider =
        user?.role === "SAMOSTALAC" ||
        user?.role === "USLUZNO PREDUZECE";

    const roleLabel =
        user?.role === "KORISNIK"
            ? "Korisnik"
            : user?.role === "SAMOSTALAC"
              ? "Samostalni pružalac usluga"
              : "Uslužno preduzeće";

    const initials = `${user?.firstName?.charAt(0) || ""}${user?.lastName?.charAt(0) || ""}`.toUpperCase();

    useEffect(() => {
        async function loadProfile() {
            try {
                const userResponse = await fetch("/api/users/me");
                const userData = await userResponse.json();

                if (!userResponse.ok) {
                    throw new Error(
                        userData.message || "Greška pri učitavanju korisnika."
                    );
                }

                const currentUser = userData.user;
                setUser(currentUser);
                setEmail(currentUser.email);

                if (
                    currentUser.role === "SAMOSTALAC" ||
                    currentUser.role === "USLUZNO PREDUZECE"
                ) {
                    const profileResponse = await fetch("/api/providers/me");
                    const profileData = await profileResponse.json();

                    if (!profileResponse.ok) {
                        throw new Error(
                            profileData.message ||
                            "Greška pri učitavanju profila pružaoca."
                        );
                    }

                    setProfile(profileData.profile);
                    setDisplayName(profileData.profile.displayName || "");
                    setDescription(profileData.profile.description || "");
                    setLocation(profileData.profile.location || "");
                }
            } catch (err) {
                setError(
                    err instanceof Error
                        ? err.message
                        : "Došlo je do greške."
                );
            } finally {
                setLoading(false);
            }
        }

        loadProfile();
    }, []);

    async function saveProfile() {
        setMessage("");
        setError("");
        setSaving(true);

        try {
            const userResponse = await fetch("/api/users/me", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    firstName: user?.firstName,
                    lastName: user?.lastName,
                    email,
                }),
            });

            const userData = await userResponse.json();

            if (!userResponse.ok) {
                throw new Error(
                    userData.message || "Izmena email adrese nije uspela."
                );
            }

            if (isProvider) {
                const profileResponse = await fetch("/api/providers/me", {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        displayName,
                        description,
                        location,
                    }),
                });

                const profileData = await profileResponse.json();

                if (!profileResponse.ok) {
                    throw new Error(
                        profileData.message || "Izmena profila nije uspela."
                    );
                }

                setProfile(profileData.profile);
            }

            setMessage("Podaci su uspešno sačuvani!");
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Došlo je do greške."
            );
        } finally {
            setSaving(false);
        }
    }

    const inputClass =
        "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-[#172B4D] outline-none transition placeholder:text-gray-400 focus:border-[#16A6A1] focus:ring-4 focus:ring-[#16A6A1]/10";

    const labelClass =
        "mb-2 block text-sm font-semibold text-[#172B4D]";

    if (loading) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center bg-[#F5F7FA]">
                <div className="text-center">
                    <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-[#16A6A1]/20 border-t-[#16A6A1]" />
                    <p className="text-sm font-medium text-[#172B4D]">
                        Učitavanje profila...
                    </p>
                </div>
            </div>
        );
    }

    if (!user) {
        return (
            <div className="mx-auto max-w-3xl p-8">
                <div className="rounded-2xl border border-red-100 bg-red-50 p-6 text-red-700">
                    Podaci o korisniku nisu dostupni.
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#F5F7FA] px-4 py-8 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-5xl">

                {/* Naslov stranice */}
                <div className="mb-8">
                    <p className="mb-2 text-sm font-semibold uppercase tracking-[0.15em] text-[#16A6A1]">
                        ServisPlus / Nalog
                    </p>

                    <h1 className="text-3xl font-bold tracking-tight text-[#172B4D] sm:text-4xl">
                        Moj profil
                    </h1>

                    <p className="mt-2 text-sm text-gray-500 sm:text-base">
                        Upravljajte svojim ličnim podacima i podešavanjima profila.
                    </p>
                </div>

                {/* Glavna profilna kartica */}
                <div className="mb-7 overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-[0_8px_30px_rgba(23,43,77,0.06)]">

                    <div className="h-3 bg-gradient-to-r from-[#172B4D] via-[#1D4964] to-[#16A6A1]" />

                    <div className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:p-8">

                        <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl bg-[#172B4D] text-3xl font-bold text-white shadow-lg shadow-[#172B4D]/15">
                            {initials || "SP"}
                        </div>

                        <div className="min-w-0 flex-1">
                            <h2 className="text-2xl font-bold text-[#172B4D]">
                                {user.firstName} {user.lastName}
                            </h2>

                            <p className="mt-1 break-all text-sm text-gray-500">
                                {user.email}
                            </p>

                            <div className="mt-4 flex flex-wrap items-center gap-2">
                                <span className="rounded-full bg-[#16A6A1]/10 px-3 py-1.5 text-xs font-bold text-[#128580]">
                                    {roleLabel}
                                </span>

                                {user.role === "USLUZNO PREDUZECE" && (
                                    profile?.verified ? (
                                        <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1.5 text-xs font-bold text-green-700">
                                            <span>✓</span>
                                            Verifikovano preduzeće
                                        </span>
                                    ) : (
                                        <span className="rounded-full bg-gray-100 px-3 py-1.5 text-xs font-semibold text-gray-600">
                                            Nije verifikovano
                                        </span>
                                    )
                                )}
                            </div>
                        </div>

                        <div className="hidden rounded-2xl bg-[#F5F7FA] p-4 text-center sm:block">
                            <p className="text-xs font-medium text-gray-500">
                                Status naloga
                            </p>
                            <p className="mt-1 text-sm font-bold text-green-700">
                                Aktivan
                            </p>
                        </div>
                    </div>
                </div>

                {/* Lični podaci */}
                <div className="mb-7 rounded-3xl border border-gray-100 bg-white p-6 shadow-[0_8px_30px_rgba(23,43,77,0.05)] sm:p-8">

                    <div className="mb-7 flex items-center gap-3 border-b border-gray-100 pb-5">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#16A6A1]/10 text-xl text-[#16A6A1]">
                            ♙
                        </div>

                        <div>
                            <h2 className="text-lg font-bold text-[#172B4D]">
                                Lični podaci
                            </h2>
                            <p className="text-sm text-gray-500">
                                Osnovne informacije o vašem nalogu
                            </p>
                        </div>
                    </div>

                    <div className="grid gap-6 sm:grid-cols-2">

                        <div>
                            <label className={labelClass}>Ime</label>
                            <input
                                value={user.firstName}
                                onChange={(e) =>
                                    setUser({ ...user, firstName: e.target.value })
                                }
                                className={inputClass}
                                placeholder="Unesite ime"
                            />
                        </div>

                        <div>
                            <label className={labelClass}>Prezime</label>
                            <input
                                value={user.lastName}
                                onChange={(e) =>
                                    setUser({ ...user, lastName: e.target.value })
                                }
                                className={inputClass}
                                placeholder="Unesite prezime"
                            />
                        </div>

                        <div>
                            <label className={labelClass}>Email adresa</label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className={inputClass}
                                placeholder="ime@email.com"
                            />
                        </div>

                        <div>
                            <label className={labelClass}>Tip naloga</label>
                            <input
                                value={roleLabel}
                                disabled
                                className={`${inputClass} cursor-not-allowed bg-gray-50 text-gray-500`}
                            />
                        </div>
                    </div>
                </div>

                {/* Podaci o pružaocu usluga */}
                {isProvider && (
                    <div className="mb-7 rounded-3xl border border-gray-100 bg-white p-6 shadow-[0_8px_30px_rgba(23,43,77,0.05)] sm:p-8">

                        <div className="mb-7 flex items-center gap-3 border-b border-gray-100 pb-5">
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#16A6A1]/10 text-xl text-[#16A6A1]">
                                ✦
                            </div>

                            <div>
                                <h2 className="text-lg font-bold text-[#172B4D]">
                                    Profil pružaoca usluga
                                </h2>
                                <p className="text-sm text-gray-500">
                                    Informacije koje drugi korisnici mogu da vide
                                </p>
                            </div>
                        </div>

                        <div className="space-y-6">

                            <div>
                                <label className={labelClass}>
                                    Naziv profila
                                </label>
                                <input
                                    value={displayName}
                                    onChange={(e) => setDisplayName(e.target.value)}
                                    className={inputClass}
                                    placeholder="Unesite naziv profila"
                                />
                            </div>

                            <div>
                                <label className={labelClass}>
                                    Opis profila
                                </label>
                                <textarea
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    rows={5}
                                    className={`${inputClass} resize-y`}
                                    placeholder="Predstavite svoje usluge, iskustvo i ono po čemu se izdvajate..."
                                />
                                <p className="mt-2 text-xs text-gray-400">
                                    Opišite ukratko čime se bavite i koje usluge nudite.
                                </p>
                            </div>

                            <div>
                                <label className={labelClass}>
                                    Adresa / lokacija
                                </label>
                                <input
                                    value={location}
                                    onChange={(e) => setLocation(e.target.value)}
                                    className={inputClass}
                                    placeholder="Unesite grad ili adresu"
                                />
                            </div>
                        </div>

                        {user.role === "USLUZNO PREDUZECE" && (
                            <div className={`mt-7 flex items-start gap-3 rounded-2xl p-4 ${
                                profile?.verified
                                    ? "border border-green-100 bg-green-50"
                                    : "border border-gray-200 bg-gray-50"
                            }`}>
                                <span className={`mt-0.5 text-xl ${
                                    profile?.verified ? "text-green-600" : "text-gray-400"
                                }`}>
                                    {profile?.verified ? "✓" : "○"}
                                </span>

                                <div>
                                    <p className={`text-sm font-bold ${
                                        profile?.verified ? "text-green-800" : "text-gray-700"
                                    }`}>
                                        {profile?.verified
                                            ? "Vaše preduzeće je verifikovano"
                                            : "Vaše preduzeće još nije verifikovano"}
                                    </p>

                                    <p className="mt-1 text-xs text-gray-600">
                                        {profile?.verified
                                            ? "Vaš profil poseduje oznaku verifikacije."
                                            : "Oznaka verifikacije biće prikazana kada budu ispunjeni uslovi za verifikaciju."}
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Poruke */}
                {error && (
                    <div className="mb-6 flex items-start gap-3 rounded-2xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
                        <span className="text-lg">!</span>
                        <p>{error}</p>
                    </div>
                )}

                {message && (
                    <div className="mb-6 flex items-start gap-3 rounded-2xl border border-green-100 bg-green-50 p-4 text-sm font-medium text-green-700">
                        <span className="text-lg">✓</span>
                        <p>{message}</p>
                    </div>
                )}

                {/* Dugme za čuvanje */}
                <div className="flex flex-col-reverse items-stretch justify-between gap-4 rounded-3xl border border-gray-100 bg-white p-5 shadow-[0_8px_30px_rgba(23,43,77,0.05)] sm:flex-row sm:items-center sm:px-8">

                    <p className="text-xs text-gray-500">
                        Ne zaboravite da sačuvate izmene.
                    </p>

                    <button
                        onClick={saveProfile}
                        disabled={saving}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#16A6A1] px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#16A6A1]/20 transition hover:-translate-y-0.5 hover:bg-[#128580] hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
                    >
                        {saving ? (
                            <>
                                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                                Čuvanje...
                            </>
                        ) : (
                            <>
                                <span>✓</span>
                                Sačuvaj izmene
                            </>
                        )}
                    </button>
                </div>

                <p className="mt-6 text-center text-xs text-gray-400">
                    ServisPlus · Vaš profil na jednom mestu
                </p>
            </div>
        </div>
    );
}
