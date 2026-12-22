
import Link from "next/link";
import Header from "@/components/layout/Header";

const services = [
    {
        title: "Popravke i održavanje",
        description: "Pronađi majstore za popravke i održavanje doma.",
        icon: "🔧",
    },
    {
        title: "Čišćenje",
        description: "Pronađi pouzdane osobe za čišćenje prostora.",
        icon: "🧹",
    },
    {
        title: "Lepota i nega",
        description: "Otkrij profesionalce za lepotu i ličnu negu.",
        icon: "💇",
    },
    {
        title: "Edukacija",
        description: "Pronađi instruktore i stručnjake za različite oblasti.",
        icon: "📚",
    },
];

export default function HomePage() {
    return (
        <main className="min-h-screen bg-background">
            <Header />

            {/* Hero sekcija */}
            <section className="bg-primary px-6 py-24 text-center text-white">
                <div className="mx-auto max-w-3xl">
                    <h1 className="mb-6 text-4xl font-bold md:text-6xl">
                        Pronađi pravu uslugu za sebe
                    </h1>

                    <p className="mb-8 text-lg text-gray-200">
                        ServisPlus povezuje korisnike sa pouzdanim
                        samostalnim pružaocima usluga i uslužnim preduzećima.
                        Pronađi uslugu koja ti je potrebna jednostavno i brzo.
                    </p>

                    <div className="flex flex-wrap justify-center gap-4">
                        <Link
                            href="/register"
                            className="rounded-lg bg-accent px-6 py-3 font-semibold text-white transition hover:bg-teal-700"
                        >
                            Registruj se
                        </Link>

                        <Link
                            href="/login"
                            className="rounded-lg border border-white px-6 py-3 font-semibold text-white transition hover:bg-white hover:text-primary"
                        >
                            Prijavi se
                        </Link>
                    </div>
                </div>
            </section>

            {/* Kategorije usluga */}
            <section className="mx-auto max-w-6xl px-6 py-16">
                <h2 className="mb-3 text-center text-3xl font-bold text-primary">
                    Koje usluge možeš pronaći?
                </h2>

                <p className="mb-10 text-center text-gray-500">
                    Na jednom mestu pronađi stručnjake za različite potrebe.
                </p>

                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    {services.map((service) => (
                        <div
                            key={service.title}
                            className="rounded-xl border border-gray-200 bg-card p-6 shadow-sm transition hover:-translate-y-1 hover:border-accent hover:shadow-md"
                        >
                            <div className="mb-4 text-4xl">
                                {service.icon}
                            </div>

                            <h3 className="mb-2 text-lg font-bold text-primary">
                                {service.title}
                            </h3>

                            <p className="text-sm leading-relaxed text-gray-500">
                                {service.description}
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Poziv na registraciju */}
            <section className="bg-primary/5 px-6 py-16 text-center">
                <h2 className="mb-4 text-3xl font-bold text-primary">
                    Pronađi uslugu ili ponudi svoje znanje!
                </h2>

                <p className="mx-auto mb-7 max-w-2xl text-gray-600">
                    Bilo da tražiš pouzdanog stručnjaka ili želiš da ponudiš
                    svoje usluge, ServisPlus je pravo mesto za tebe.
                </p>

                <Link
                    href="/register"
                    className="inline-block rounded-lg bg-accent px-7 py-3 font-semibold text-white transition hover:bg-teal-700"
                >
                    Započni odmah
                </Link>
            </section>

            {/* Footer */}
            <footer className="bg-primary px-6 py-6 text-center text-sm text-gray-300">
                © 2026 ServisPlus. Sva prava zadržana.
            </footer>
        </main>
    );
}
