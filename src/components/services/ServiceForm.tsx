"use client";

import { useState, type FormEvent } from "react";

export type ServiceInput = {
  name: string;
  opis: string;
  cena: number;
  durationMinutes: number;
  kategorija: string;
};

type ServiceFormProps = {
  onAdd: (service: ServiceInput) => void;
};

export default function ServiceForm({ onAdd }: ServiceFormProps) {
  const [name, setName] = useState("");
  const [opis, setOpis] = useState("");
  const [cena, setCena] = useState("");
  const [duration, setDuration] = useState("");
  const [kategorija, setKategorija] = useState("");

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const cenaBroj = Number(cena);
    const trajanjeBroj = Number(duration);

    if (
      !name.trim() ||
      !kategorija.trim() ||
      cena.trim() === "" ||
      duration.trim() === "" ||
      !Number.isFinite(cenaBroj) ||
      !Number.isSafeInteger(trajanjeBroj) ||
      cenaBroj < 0 ||
      trajanjeBroj <= 0
    ) {
      alert("Proveri unete podatke.");
      return;
    }

    onAdd({
      name: name.trim(),
      opis: opis.trim(),
      cena: cenaBroj,
      durationMinutes: trajanjeBroj,
      kategorija: kategorija.trim(),
    });

    setName("");
    setOpis("");
    setCena("");
    setDuration("");
    setKategorija("");
  }

  const inputStyle =
    "w-full rounded-lg border border-gray-300 p-3 text-gray-900";

  return (
    <form
      onSubmit={handleSubmit}
      className="mb-8 space-y-4 rounded-xl bg-white p-6 shadow-md"
    >
      <h2 className="text-2xl font-bold text-[#172B4D]">
        Dodaj novu uslugu
      </h2>

      <div>
        <label htmlFor="service-name" className="block mb-2">
          Naziv usluge
        </label>

        <input
          id="service-name"
          className={inputStyle}
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={150}
          required
        />
      </div>

      <div>
        <label htmlFor="service-description" className="block mb-2">
          Opis usluge
        </label>

        <textarea
          id="service-description"
          className={inputStyle}
          value={opis}
          onChange={(e) => setOpis(e.target.value)}
        />
      </div>

      <div>
        <label htmlFor="service-price" className="block mb-2">
          Cena (RSD)
        </label>

        <input
          id="service-price"
          type="number"
          min="0"
          step="0.01"
          className={inputStyle}
          value={cena}
          onChange={(e) => setCena(e.target.value)}
          required
        />
      </div>

      <div>
        <label htmlFor="service-duration" className="block mb-2">
          Trajanje (minuti)
        </label>

        <input
          id="service-duration"
          type="number"
          min="1"
          step="1"
          className={inputStyle}
          value={duration}
          onChange={(e) => setDuration(e.target.value)}
          required
        />
      </div>

      <div>
        <label htmlFor="service-category" className="block mb-2">
          Kategorija
        </label>

        <input
          id="service-category"
          className={inputStyle}
          value={kategorija}
          onChange={(e) => setKategorija(e.target.value)}
          maxLength={100}
          required
        />
      </div>

      <button
        type="submit"
        className="rounded-lg bg-[#16A6A1] px-6 py-3 font-semibold text-white hover:bg-[#138985]"
      >
        Dodaj uslugu
      </button>
    </form>
  );
}