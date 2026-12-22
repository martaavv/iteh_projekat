'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import type { Service } from '@/data/services';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import SearchFilters from '@/components/services/SearchFilters';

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
  search: '',
  category: '',
  city: '',
  providerType: '',
  minPrice: '',
  maxPrice: '',
  minRating: '',
};

export default function ServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [city, setCity] = useState('');
  const [providerType, setProviderType] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [minRating, setMinRating] = useState('');
  const [sortBy, setSortBy] = useState('rating');

  const [appliedFilters, setAppliedFilters] =
    useState<Filters>(emptyFilters);

  useEffect(() => {
    const fetchServices = async () => {
      setIsLoading(true);
      setError('');

      try {
        const params = new URLSearchParams();

        if (appliedFilters.search) {
          params.set('search', appliedFilters.search);
        }

        if (appliedFilters.category) {
          params.set('category', appliedFilters.category);
        }

        if (appliedFilters.city) {
          params.set('location', appliedFilters.city);
        }

        if (appliedFilters.providerType) {
          params.set('providerType', appliedFilters.providerType);
        }

        if (appliedFilters.minPrice) {
          params.set('minPrice', appliedFilters.minPrice);
        }

        if (appliedFilters.maxPrice) {
          params.set('maxPrice', appliedFilters.maxPrice);
        }

        if (appliedFilters.minRating) {
          params.set('minRating', appliedFilters.minRating);
        }

        const query = params.toString();
        const response = await fetch(
          query ? `/api/services?${query}` : '/api/services'
        );

        if (!response.ok) {
          throw new Error('Greška pri učitavanju usluga.');
        }

        const data: Service[] = await response.json();
        setServices(data);
      } catch {
        setError('Nije moguće učitati usluge. Pokušaj ponovo.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchServices();
  }, [appliedFilters]);

  const categories = [
    ...new Set(services.map((service) => service.category)),
  ];

  const cities = [
    ...new Set(services.map((service) => service.city)),
  ];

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
    setSearch('');
    setCategory('');
    setCity('');
    setProviderType('');
    setMinPrice('');
    setMaxPrice('');
    setMinRating('');
    setAppliedFilters(emptyFilters);
  };

  const filteredServices = [...services].sort((a, b) => {
    if (sortBy === 'rating') return b.rating - a.rating;
    if (sortBy === 'price-asc') return a.price - b.price;
    if (sortBy === 'price-desc') return b.price - a.price;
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
        <div className="mt-4 text-center">
          <button
            type="button"
            onClick={() => setAppliedFilters({ ...appliedFilters })}
            className="rounded-lg bg-[#16A6A1] px-4 py-2 text-sm font-medium text-white"
          >
            Pokušaj ponovo
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F5F7FA] px-6 py-10">
      <div className="mx-auto max-w-6xl">

        {/* Povratak na dashboard */}
        <div className="mb-6">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#172B4D] transition-colors hover:text-[#16A6A1]"
          >
            ← Nazad na dashboard
          </Link>
        </div>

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

        <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <p className="text-sm font-medium text-gray-600">
            Pronađeno usluga:{' '}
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
                    {service.rating}{' '}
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
                      <circle cx="12" cy="7" r="4" />
                      <path d="M5 21a7 7 0 0 1 14 0" />
                    </svg>
                    <span>Provajder: {service.providerName}</span>
                    {service.providerType === 'USLUZNO PREDUZECE' && (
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
                      <path d="M12 21s-7.5-4.1-7.5-10.5a7.5 7.5 0 1 1 15 0C19.5 16.9 12 21 12 21Z" />
                      <circle cx="12" cy="10.5" r="3" />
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
                      <path d="M12 7v5l3 2" />
                    </svg>
                    <span>Trajanje: {service.durationMinutes} min</span>
                  </div>
                </div>

                <div className="mt-auto flex items-center justify-between border-t border-gray-100 pt-4">
                  <span className="text-lg font-bold text-[#172B4D]">
                    {Number(service.price).toLocaleString('sr-RS')} RSD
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




