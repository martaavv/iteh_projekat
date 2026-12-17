type ServiceCardProps = {
  name: string;
  opis: string;
  cena: number;
  durationMinutes: number;
  kategorija: string;
};

export default function ServiceCard({
  name,
  opis,
  cena,
  durationMinutes,
  kategorija,
}: ServiceCardProps) {
  return (
    <div className="rounded-xl bg-white p-6 shadow-md">
      <h2 className="text-xl font-bold text-[#172B4D]">
        {name}
      </h2>

      <p className="mt-2 text-gray-600">
        {opis}
      </p>

      <p className="mt-3 text-sm text-gray-500">
        Kategorija: {kategorija}
      </p>

      <p className="mt-2 text-sm text-gray-500">
        Trajanje: {durationMinutes} minuta
      </p>

      <p className="mt-4 text-lg font-semibold text-[#16A6A1]">
        {cena.toLocaleString("sr-RS")} RSD
      </p>
    </div>
  );
}