
export type Service = {
  id: number;
  name: string;
  description: string;
  price: number;
  durationMinutes: number;
  category: string;
  providerName: string;
  providerType: string;
  city: string;
  address: string;
  rating: number;
  reviewCount: number;
  isActive: boolean;
};

export const services: Service[] = [
  {
    id: 1,
    name: "Žensko šišanje",
    description: "Šišanje i oblikovanje kose prema želji klijenta.",
    price: 1800,
    durationMinutes: 45,
    category: "Frizerske usluge",
    providerName: "Studio Bella",
    providerType: "USLUZNO PREDUZECE",
    city: "Beograd",
    address: "Bulevar kralja Aleksandra 50",
    rating: 4.9,
    reviewCount: 28,
    isActive: true,
  },
  {
    id: 2,
    name: "Dubinsko čišćenje nameštaja",
    description: "Profesionalno čišćenje garnitura i tapaciranog nameštaja.",
    price: 3500,
    durationMinutes: 90,
    category: "Čišćenje",
    providerName: "Marko Petrović",
    providerType: "SAMOSTALAC",
    city: "Beograd",
    address: "Zvezdara",
    rating: 4.7,
    reviewCount: 16,
    isActive: true,
  },
  {
    id: 3,
    name: "Manikir",
    description: "Sređivanje noktiju i nega ruku.",
    price: 1500,
    durationMinutes: 60,
    category: "Beauty",
    providerName: "Nail Art Studio",
    providerType: "USLUZNO PREDUZECE",
    city: "Novi Sad",
    address: "Bulevar oslobođenja 20",
    rating: 4.8,
    reviewCount: 35,
    isActive: true,
  },
  {
    id: 4,
    name: "Popravka slavine",
    description: "Popravka ili zamena slavine u kuhinji ili kupatilu.",
    price: 2000,
    durationMinutes: 60,
    category: "Vodoinstalaterske usluge",
    providerName: "Petar Jovanović",
    providerType: "SAMOSTALAC",
    city: "Beograd",
    address: "Voždovac",
    rating: 4.6,
    reviewCount: 12,
    isActive: true,
  },
];
