
"use client";

type SearchFiltersProps = {
  search: string;
  setSearch: (value: string) => void;
  category: string;
  setCategory: (value: string) => void;
  city: string;
  setCity: (value: string) => void;
  providerType: string;
  setProviderType: (value: string) => void;
  minPrice: string;
  setMinPrice: (value: string) => void;
  maxPrice: string;
  setMaxPrice: (value: string) => void;
  minRating: string;
  setMinRating: (value: string) => void;
  categories: string[];
  cities: string[];
  onSearch: () => void;
  onReset: () => void;
};

export default function SearchFilters({
  search,
  setSearch,
  category,
  setCategory,
  city,
  setCity,
  providerType,
  setProviderType,
  minPrice,
  setMinPrice,
  maxPrice,
  setMaxPrice,
  minRating,
  setMinRating,
  categories,
  cities,
  onSearch,
  onReset,
}: SearchFiltersProps) {
  const selectClass =
    "w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 outline-none transition focus:border-[#16A6A1] focus:ring-2 focus:ring-[#16A6A1]/10";

  const priceInputClass =
    "w-full rounded-lg border border-gray-200 bg-white px-2.5 py-2 text-sm text-gray-700 outline-none transition focus:border-[#16A6A1] focus:ring-2 focus:ring-[#16A6A1]/10";

  const hasActiveFilters =
    search !== "" ||
    category !== "" ||
    city !== "" ||
    providerType !== "" ||
    minPrice !== "" ||
    maxPrice !== "" ||
    minRating !== "";

  return (
    <section className="mb-8 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      {/* Glavna traka za pretragu */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <svg
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <circle cx="11" cy="11" r="8" />
            <path strokeLinecap="round" d="m21 21-4.35-4.35" />
          </svg>
          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Pretraži po nazivu (npr. šišanje, čišćenje, manikir...)"
            className="w-full rounded-xl border border-gray-200 bg-gray-50/50 py-2.5 pl-10 pr-4 text-sm text-gray-700 outline-none transition focus:border-[#16A6A1] focus:bg-white focus:ring-2 focus:ring-[#16A6A1]/10"
          />
        </div>
        <button
          type="button"
          onClick={onSearch}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#16A6A1] px-6 py-2.5 text-sm font-medium text-white transition hover:bg-[#138C88]"
        >
          <svg
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <circle cx="11" cy="11" r="8" />
            <path strokeLinecap="round" d="m21 21-4.35-4.35" />
          </svg>
          Pretraži
        </button>
      </div>

      {/* Brzi tagovi za kategorije */}
      <div className="mt-4 flex flex-wrap items-center gap-2 border-b border-gray-100 pb-4">
        <button
          type="button"
          onClick={() => setCategory("")}
          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
            category === ""
              ? "bg-[#16A6A1]/10 text-[#16A6A1] ring-1 ring-[#16A6A1]/30"
              : "bg-gray-50 text-gray-600 hover:bg-gray-100"
          }`}
        >
          <svg
            className="h-3.5 w-3.5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <rect x="3" y="3" width="7" height="7" rx="1" />
            <rect x="14" y="3" width="7" height="7" rx="1" />
            <rect x="14" y="14" width="7" height="7" rx="1" />
            <rect x="3" y="14" width="7" height="7" rx="1" />
          </svg>
          Sve
        </button>
        {categories.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setCategory(category === item ? "" : item)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
              category === item
                ? "bg-[#16A6A1]/10 text-[#16A6A1] ring-1 ring-[#16A6A1]/30"
                : "bg-gray-50 text-gray-600 hover:bg-gray-100"
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      {/* Filteri u jednom redu */}
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-2">
          <label className="mb-1.5 block text-xs font-medium text-gray-500">
            Kategorija
          </label>
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className={selectClass}
          >
            <option value="">Sve kategorije</option>
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-2">
          <label className="mb-1.5 block text-xs font-medium text-gray-500">
            Grad
          </label>
          <select
            value={city}
            onChange={(event) => setCity(event.target.value)}
            className={selectClass}
          >
            <option value="">Svi gradovi</option>
            {cities.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-2">
          <label className="mb-1.5 block text-xs font-medium text-gray-500">
            Tip pružaoca
          </label>
          <select
            value={providerType}
            onChange={(event) => setProviderType(event.target.value)}
            className={selectClass}
          >
            <option value="">Svi pružaoci</option>
            <option value="SAMOSTALAC">Samostalac</option>
            <option value="USLUZNO PREDUZECE">Uslužno preduzeće</option>
          </select>
        </div>

        <div className="lg:col-span-3">
          <label className="mb-1.5 block text-xs font-medium text-gray-500">
            Cena (RSD)
          </label>
          <div className="flex items-center gap-1.5">
            <input
              type="number"
              min="0"
              value={minPrice}
              onChange={(event) => setMinPrice(event.target.value)}
              placeholder="Od"
              className={priceInputClass}
            />
            <span className="text-gray-400">-</span>
            <input
              type="number"
              min="0"
              value={maxPrice}
              onChange={(event) => setMaxPrice(event.target.value)}
              placeholder="Do"
              className={priceInputClass}
            />
          </div>
        </div>

        <div className="lg:col-span-2">
          <label className="mb-1.5 block text-xs font-medium text-gray-500">
            Minimalna ocena
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-amber-400">
              ★
            </span>
            <select
              value={minRating}
              onChange={(event) => setMinRating(event.target.value)}
              className={`${selectClass} pl-7`}
            >
              <option value="">Sve ocene</option>
              <option value="3">3 i više</option>
              <option value="4">4 i više</option>
              <option value="4.5">4.5 i više</option>
            </select>
          </div>
        </div>

        <div className="lg:col-span-1">
          <button
            type="button"
            onClick={onReset}
            disabled={!hasActiveFilters}
            title="Resetuj filtere"
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <svg
              className="h-3.5 w-3.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"
              />
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 3v5h5" />
            </svg>
            <span className="lg:hidden">Resetuj filtere</span>
          </button>
        </div>
      </div>
    </section>
  );
}
