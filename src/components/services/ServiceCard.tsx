type ServiceCardProps = {
  name: string;
  opis: string;
  cena: number;
  durationMinutes: number;
  kategorija: string;
  onEdit?: () => void;
  onDelete?: () => void;
};

export default function ServiceCard({
  name,
  opis,
  cena,
  durationMinutes,
  kategorija,
  onEdit,
  onDelete,
}: ServiceCardProps) {
  return (
    <div className="flex flex-col rounded-xl bg-white p-6 shadow-md">
      <h2 className="text-xl font-bold text-[#172B4D]">
        {name}
      </h2>

      <p className="mt-2 break-words text-gray-600">
        {opis || "Nema opisa usluge."}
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

      {(onEdit || onDelete) && (
        <div className="mt-auto pt-5">
          <div className="flex flex-wrap gap-3 border-t border-gray-100 pt-4">
            {onEdit && (
              <button
                type="button"
                onClick={onEdit}
                className="rounded-lg border border-[#16A6A1] px-4 py-2 font-medium text-[#138985] hover:bg-teal-50"
              >
                Izmeni
              </button>
            )}

            {onDelete && (
              <button
                type="button"
                onClick={onDelete}
                className="rounded-lg border border-red-200 px-4 py-2 font-medium text-red-600 hover:bg-red-50"
              >
                Obriši
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}