"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";

import Header from "@/components/layout/Header";
import Sidebar from "@/components/layout/Sidebar";

interface User {
    id: number;
    email: string;
    role: string;
}

export default function DashboardLayout({
    children,
}: {
    children: ReactNode;
}) {
    const router = useRouter();
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function getUser() {
            try {
                const response = await fetch("/api/auth/me");

                if (!response.ok) {
                    router.replace("/login");
                    return;
                }

                const data = await response.json();
                setUser(data.user ?? data);
            } catch (error) {
                console.error("Greška pri učitavanju korisnika:", error);
                router.replace("/login");
            } finally {
                setLoading(false);
            }
        }

        getUser();
    }, [router]);

    if (loading) {
        return <div className="p-8">Učitavanje...</div>;
    }

    if (!user) {
        return null;
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <Header userName={user.email} />

            <div className="flex">
                <Sidebar role={user.role} />

                <main className="flex-1 p-8">
                    {children}
                </main>
            </div>
        </div>
    );
}