"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { Service } from "@/data/services";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import SearchFilters from "@/components/services/SearchFilters";

type Filters = {
  search: string;
  category: string;
  city: string;
  providerType: string;
  minPrice: string;
  maxPrice: string;
  minRating: string;
};

const emptyFilters: Filters = {
  search: "",
  category: "",
  city: "",
  providerType: "",
  minPrice: "",
  maxPrice: "",
  minRating: "",
};

export default function ServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
    useEffect(() => {
    const fetchServices = async () => {
      try {
        const response = await fetch('/api/services');

        if (!response.ok) {
          throw new Error('Greška pri učitavanju usluga.');
        }

        const data: Service[] = await response.json();
        setServices(data);
      } catch (error) {
        setError('Nije moguće učitati usluge. Pokušaj ponovo.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchServices();
  }, []);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [city, setCity] = useState("");
  const [providerType, setProviderType] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [minRating, setMinRating] = useState("");
  const [sortBy, setSortBy] = useState("rating");

  // Čuvamo filtere koji su primenjeni klikom na Pretraži
  const [appliedFilters, setAppliedFilters] =
    useState<Filters>(emptyFilters);

  const categories = [...new Set(services.map((service) => service.category))];
  const cities = [...new Set(services.map((service) => service.city))];

  const handleSearch = () => {
    setAppliedFilters({
      search,
      category,
      city,
      providerType,
      minPrice,
      maxPrice,
      minRating,
    });
  };

  const handleResetFilters = () => {
    setSearch("");
    setCategory("");
    setCity("");
    setProviderType("");
    setMinPrice("");
    setMaxPrice("");
    setMinRating("");
    setAppliedFilters(emptyFilters);
  };

  const filteredServices = services
    .filter((service) => {
      const matchesSearch = service.name
        .toLowerCase()
        .includes(appliedFilters.search.toLowerCase());

      const matchesCategory =
        appliedFilters.category === "" ||
        service.category.toLowerCase() ===
          appliedFilters.category.toLowerCase();

      const matchesCity =
        appliedFilters.city === "" ||
        service.city.toLowerCase() ===
          appliedFilters.city.toLowerCase();

      const matchesProviderType =
        !appliedFilters.providerType ||
        service.providerType === appliedFilters.providerType;

      const matchesMinPrice =
        appliedFilters.minPrice === "" ||
        service.price >= Number(appliedFilters.minPrice);

      const matchesMaxPrice =
        appliedFilters.maxPrice === "" ||
        service.price <= Number(appliedFilters.maxPrice);

      const matchesMinRating =
        appliedFilters.minRating === "" ||
        service.rating >= Number(appliedFilters.minRating);

      return (
        service.isActive &&
        matchesSearch &&
        matchesCategory &&
        matchesCity &&
        matchesProviderType &&
        matchesMinPrice &&
        matchesMaxPrice &&
        matchesMinRating
      );
    })
    .sort((a, b) => {
      if (sortBy === "rating") return b.rating - a.rating;
      if (sortBy === "price-asc") return a.price - b.price;
      if (sortBy === "price-desc") return b.price - a.price;
      return 0;
    });

      if (isLoading) {
    return (
      <main className="min-h-screen bg-[#F5F7FA] px-6 py-10">
        <div className="mx-auto max-w-6xl text-center text-gray-600">
          Učitavanje usluga...
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="min-h-screen bg-[#F5F7FA] px-6 py-10">
        <div className="mx-auto max-w-6xl text-center text-red-600">
          {error}
        </div>
      </main>
    );
  }
  return (
    <main className="min-h-screen bg-[#F5F7FA] px-6 py-10">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-[#172B4D]">
            Pronađi uslugu za sebe
          </h1>
          <p className="mt-1.5 text-gray-600">
            Istraži ponudu usluga i pronađi pravog stručnjaka.
          </p>
        </div>

        <SearchFilters
          search={search}
          setSearch={setSearch}
          category={category}
          setCategory={setCategory}
          city={city}
          setCity={setCity}
          providerType={providerType}
          setProviderType={setProviderType}
          minPrice={minPrice}
          setMinPrice={setMinPrice}
          maxPrice={maxPrice}
          setMaxPrice={setMaxPrice}
          minRating={minRating}
          setMinRating={setMinRating}
          categories={categories}
          cities={cities}
          onSearch={handleSearch}
          onReset={handleResetFilters}
        />

        {/* Broj rezultata + Sortiranje */}
        <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <p className="text-sm font-medium text-gray-600">
            Pronađeno usluga:{" "}
            <span className="font-semibold text-[#172B4D]">
              {filteredServices.length}
            </span>
          </p>

          <div className="flex items-center gap-2">
            <label htmlFor="sort" className="text-sm text-gray-500">
              Sortiraj po:
            </label>
            <select
              id="sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm text-gray-700 outline-none transition focus:border-[#16A6A1]"
            >
              <option value="rating">Najbolje ocenjeno</option>
              <option value="price-asc">Cena: niža ka višoj</option>
              <option value="price-desc">Cena: viša ka nižoj</option>
            </select>
          </div>
        </div>

        {filteredServices.length === 0 ? (
          <div className="rounded-2xl border border-gray-100 bg-white p-10 text-center shadow-sm">
            <p className="font-medium text-[#172B4D]">
              Nema usluga koje odgovaraju izabranim filterima.
            </p>
            <p className="mt-1.5 text-sm text-gray-500">
              Pokušaj da promeniš kriterijume pretrage ili resetuješ filtere.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-4 rounded-lg bg-[#16A6A1]/10 px-4 py-2 text-sm font-medium text-[#16A6A1] transition hover:bg-[#16A6A1]/20"
            >
              Resetuj sve filtere
            </button>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredServices.map((service) => (
              <Card
                key={service.id}
                className="flex flex-col transition-all duration-200 hover:-translate-y-1 hover:shadow-md"
              >
                <div className="mb-4 flex items-center justify-between gap-2">
                  <Badge variant="info">{service.category}</Badge>
                  <span className="inline-flex items-center gap-1 text-sm font-medium text-gray-700">
                    <span className="text-amber-400">★</span>
                    {service.rating}{" "}
                    <span className="font-normal text-gray-400">
                      ({service.reviewCount})
                    </span>
                  </span>
                </div>

                <h2 className="text-xl font-semibold text-[#172B4D]">
                  {service.name}
                </h2>

                <p className="mt-2 line-clamp-2 min-h-10 text-sm text-gray-600">
                  {service.description}
                </p>

                <div className="mt-5 space-y-2 text-sm text-gray-600">
                  <div className="flex items-center gap-2">
                    <svg
                      className="h-4 w-4 shrink-0 text-gray-400"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM12 14a7 7 0 0 0-7 7h14a7 7 0 0 0-7-7Z"
                      />
                    </svg>
                    <span>Provajder: {service.providerName}</span>
                    {service.providerType === "USLUZNO PREDUZECE" && (
                      <svg
                        className="h-4 w-4 shrink-0 text-[#16A6A1]"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                      >
                        <title>Verifikovano preduzeće</title>
                        <path
                          fillRule="evenodd"
                          d="M8.603 3.799A4.49 4.49 0 0 1 12 2.25c1.357 0 2.573.6 3.397 1.549a4.49 4.49 0 0 1 3.498 1.307 4.491 4.491 0 0 1 1.307 3.497A4.49 4.49 0 0 1 21.75 12a4.49 4.49 0 0 1-1.549 3.397 4.491 4.491 0 0 1-1.307 3.497 4.491 4.491 0 0 1-3.497 1.307A4.49 4.49 0 0 1 12 21.75a4.49 4.49 0 0 1-3.397-1.549 4.49 4.49 0 0 1-3.498-1.306 4.491 4.491 0 0 1-1.307-3.498A4.49 4.49 0 0 1 2.25 12c0-1.357.6-2.573 1.549-3.397a4.49 4.49 0 0 1 1.307-3.497 4.49 4.49 0 0 1 3.497-1.307Zm7.007 6.387a.75.75 0 1 0-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 0 0-1.06 1.06l2.25 2.25a.75.75 0 0 0 1.14-.094l3.75-5.25Z"
                          clipRule="evenodd"
                        />
                      </svg>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <svg
                      className="h-4 w-4 shrink-0 text-gray-400"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z"
                      />
                    </svg>
                    <span>Lokacija: {service.city}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <svg
                      className="h-4 w-4 shrink-0 text-gray-400"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <circle cx="12" cy="12" r="9" />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 7v5l3 2"
                      />
                    </svg>
                    <span>Trajanje: {service.durationMinutes} min</span>
                  </div>
                </div>

                <div className="mt-auto flex items-center justify-between border-t border-gray-100 pt-4">
                  <span className="text-lg font-bold text-[#172B4D]">
                    {service.price.toLocaleString("sr-RS")} RSD
                  </span>

                  <Link
                    href={`/services/${service.id}`}
                    className="rounded-lg bg-[#16A6A1] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#138C88]"
                  >
                    Detalji
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
