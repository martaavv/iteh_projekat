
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
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const isProvider =
        user?.role === "SAMOSTALAC" ||
        user?.role === "USLUZNO PREDUZECE";

    useEffect(() => {
        async function loadProfile() {
            try {
                const userResponse = await fetch("/api/users/me");
                const userData = await userResponse.json();

                if (!userResponse.ok) {
                    throw new Error(userData.message || "Greška pri učitavanju korisnika.");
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
                        throw new Error(profileData.message || "Greška pri učitavanju profila pružaoca.");
                    }

                    setProfile(profileData.profile);
                    setDisplayName(profileData.profile.displayName || "");
                    setDescription(profileData.profile.description || "");
                    setLocation(profileData.profile.location || "");
                }
            } catch (err) {
                setError(err instanceof Error ? err.message : "Došlo je do greške.");
            } finally {
                setLoading(false);
            }
        }

        loadProfile();
    }, []);

    async function saveProfile() {
        setMessage("");
        setError("");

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
                throw new Error(userData.message || "Izmena email adrese nije uspela.");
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
                    throw new Error(profileData.message || "Izmena profila nije uspela.");
                }

                setProfile(profileData.profile);
            }

            setMessage("Podaci su uspešno sačuvani!");
        } catch (err) {
            setError(err instanceof Error ? err.message : "Došlo je do greške.");
        }
    }

    if (loading) {
        return <p className="p-8">Učitavanje profila...</p>;
    }

    if (!user) {
        return <p className="p-8">Podaci o korisniku nisu dostupni.</p>;
    }

    return (
        <div className="mx-auto max-w-3xl">
            <h1 className="mb-2 text-3xl font-bold text-gray-800">
                Moj profil
            </h1>

            <p className="mb-8 text-gray-500">
                Pregled i izmena ličnih podataka.
            </p>

            <div className="space-y-6 rounded-xl border bg-white p-6 shadow-sm">
                <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700">
                        Ime
                    </label>
                    <input
                         value={user.firstName}
                            onChange={(e) =>
                                setUser({ ...user, firstName: e.target.value })
                            }
                        className="w-full rounded-lg border bg-gray-100 px-4 py-2 text-gray-600"
                    />
                </div>

                <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700">
                        Prezime
                    </label>
                    <input
                        value={user.lastName}
                         onChange={(e) =>
                            setUser({ ...user, lastName: e.target.value })
                        }
                        className="w-full rounded-lg border bg-gray-100 px-4 py-2 text-gray-600"
                    />
                </div>

                <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700">
                        Email adresa
                    </label>
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full rounded-lg border px-4 py-2 outline-none focus:border-blue-500"
                    />
                </div>

                <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700">
                        Uloga
                    </label>
                    <input
                        value={user.role}
                        disabled
                        className="w-full rounded-lg border bg-gray-100 px-4 py-2 text-gray-600"
                    />
                </div>

                {isProvider && (
                    <>
                        <hr />

                        <h2 className="text-xl font-semibold text-gray-800">
                            Podaci o pružaocu usluga
                        </h2>

                        <div>
                            <label className="mb-1 block text-sm font-medium text-gray-700">
                                Naziv profila
                            </label>
                            <input
                                value={displayName}
                                onChange={(e) => setDisplayName(e.target.value)}
                                className="w-full rounded-lg border px-4 py-2 outline-none focus:border-blue-500"
                            />
                        </div>

                        <div>
                            <label className="mb-1 block text-sm font-medium text-gray-700">
                                Opis
                            </label>
                            <textarea
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                rows={4}
                                className="w-full rounded-lg border px-4 py-2 outline-none focus:border-blue-500"
                            />
                        </div>

                        <div>
                            <label className="mb-1 block text-sm font-medium text-gray-700">
                                Adresa / lokacija
                            </label>
                            <input
                                value={location}
                                onChange={(e) => setLocation(e.target.value)}
                                className="w-full rounded-lg border px-4 py-2 outline-none focus:border-blue-500"
                            />
                        </div>

                        {user.role === "USLUZNO PREDUZECE" && (
                            <p className="text-sm text-gray-600">
                                Status verifikacije: {profile?.verified ? "Verifikovan" : "Nije verifikovan"}
                            </p>
                        )}
                    </>
                )}

                {error && (
                    <p className="rounded-lg bg-red-50 p-3 text-red-600">
                        {error}
                    </p>
                )}

                {message && (
                    <p className="rounded-lg bg-green-50 p-3 text-green-700">
                        {message}
                    </p>
                )}

                <button
                    onClick={saveProfile}
                    className="rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700"
                >
                    Sačuvaj izmene
                </button>
            </div>
        </div>
    );
}
