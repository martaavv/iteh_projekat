

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

interface SidebarProps {
    role: string;
}

export default function Sidebar({ role }: SidebarProps) {
    const pathname = usePathname();

    const commonLinks = [
        { label: "Moj profil", href: "/profile", icon: "👤" },
    ];

    const roleLinks: Record<string, { label: string; href: string; icon: string }[]> = {
        KORISNIK: [
            { label: "Pregled usluga", href: "/services", icon: "🔍" },
            { label: "Moje rezervacije", href: "/dashboard/bookings", icon: "📅" },
        ],

        SAMOSTALAC: [
            { label: "Moje usluge", href: "/dashboard/services", icon: "🛠️" },
            { label: "Dostupni termini", href: "/dashboard/availability", icon: "🗓️" },
            { label: "Rezervacije", href: "/dashboard/bookings", icon: "📋" },
        ],

        "USLUZNO PREDUZECE": [
            { label: "Usluge preduzeća", href: "/dashboard/services", icon: "🏢" },
            { label: "Zaposleni", href: "/dashboard/employees", icon: "👥" },
            { label: "Dostupni termini", href: "/dashboard/availability", icon: "🗓️" },
            { label: "Rezervacije", href: "/dashboard/bookings", icon: "📋" },
        ],
    };

    const links = [...commonLinks, ...(roleLinks[role] || [])];

    return (
        <aside className="min-h-screen w-64 shrink-0 border-r border-gray-200 bg-white p-5">

            <div className="mb-8">
                <p className="px-3 text-xs font-bold uppercase tracking-widest text-gray-400">
                    Navigacija
                </p>

                <h2 className="mt-2 px-3 text-xl font-bold text-primary">
                    Moj dashboard
                </h2>
            </div>

            <nav className="flex flex-col gap-2">
                {links.map((link) => {
                    const isActive = pathname === link.href;

                    return (
                        <Link
                            key={link.href}
                            href={link.href}
                            className={`group flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 ${
                                isActive
                                    ? "bg-accent text-white shadow-md shadow-teal-100"
                                    : "text-gray-600 hover:bg-teal-50 hover:text-primary"
                            }`}
                        >
                            <span className="text-lg">
                                {link.icon}
                            </span>

                            <span>{link.label}</span>

                            {isActive && (
                                <span className="ml-auto h-2 w-2 rounded-full bg-white" />
                            )}
                        </Link>
                    );
                })}
            </nav>

            <div className="mt-10 rounded-2xl bg-primary p-4 text-white">
                <div className="mb-2 text-2xl">✨</div>

                <h3 className="text-sm font-bold">
                    ServisPlus
                </h3>

                <p className="mt-1 text-xs leading-relaxed text-gray-300">
                    Sve usluge na jednom mestu.
                </p>
            </div>
        </aside>
    );
}
