export type EmirateId =
  | "dubai"
  | "abu-dhabi"
  | "sharjah"
  | "ajman"
  | "ras-al-khaimah"
  | "fujairah"
  | "umm-al-quwain";
export type Community = {
  id: string;
  name: string;
  arabic: string;
  emirate: EmirateId;
  lat: number;
  lng: number;
  description: string;
  tags: string[];
  types: string[];
  source: string;
};
export const emirates: {
  id: EmirateId;
  name: string;
  arabic: string;
  source: string;
  access: string;
  description: string;
}[] = [
  {
    id: "dubai",
    name: "Dubai",
    arabic: "دبي",
    source: "https://dubailand.gov.ae/en/open-data/real-estate-data/",
    access: "Official data portal identified",
    description:
      "Explore coastal districts, established neighbourhoods and growing residential communities.",
  },
  {
    id: "abu-dhabi",
    name: "Abu Dhabi",
    arabic: "أبوظبي",
    source: "https://adrec.gov.ae/en/property_and_index",
    access: "Data access requires review",
    description:
      "Island living, cultural destinations and the UAE capital's residential districts.",
  },
  {
    id: "sharjah",
    name: "Sharjah",
    arabic: "الشارقة",
    source: "https://www.shjrerd.gov.ae/",
    access: "Property-level feed not connected",
    description:
      "Waterfront communities, cultural neighbourhoods and expanding residential destinations.",
  },
  {
    id: "ajman",
    name: "Ajman",
    arabic: "عجمان",
    source: "https://data.ajman.ae/",
    access: "Official quarterly sales aggregates connected",
    description:
      "Coastal apartments and established residential communities in the northern emirates.",
  },
  {
    id: "ras-al-khaimah",
    name: "Ras Al Khaimah",
    arabic: "رأس الخيمة",
    source:
      "https://mun.rak.ae/home/rak-municipality/organizational-structure/lands-properties-sector/",
    access: "Aggregate reports identified",
    description:
      "Waterfront destinations, residential villages and a landscape shaped by the Hajar Mountains.",
  },
  {
    id: "fujairah",
    name: "Fujairah",
    arabic: "الفجيرة",
    source: "https://fscfuj.gov.ae/",
    access: "Contextual statistics identified",
    description:
      "East-coast living between the Hajar Mountains and the Gulf of Oman.",
  },
  {
    id: "umm-al-quwain",
    name: "Umm Al Quwain",
    arabic: "أم القيوين",
    source: "https://www.uaq.ae/",
    access: "Property-level feed not connected",
    description:
      "Lagoon-side neighbourhoods and low-rise residential districts.",
  },
];
const d = "https://www.visitdubai.com/en/explore-dubai/dubai-neighbourhoods";
const a = "https://visitabudhabi.ae/en/where-to-go";
export const communities: Community[] = [
  {
    id: "dubai-marina",
    name: "Dubai Marina",
    arabic: "مرسى دبي",
    emirate: "dubai",
    lat: 25.0805,
    lng: 55.1403,
    description:
      "A waterfront district centred on a marina promenade, with high-rise homes and tram connections.",
    tags: ["Waterfront", "Urban", "Transit"],
    types: ["Apartment", "Penthouse"],
    source: d,
  },
  {
    id: "downtown-dubai",
    name: "Downtown Dubai",
    arabic: "وسط مدينة دبي",
    emirate: "dubai",
    lat: 25.1945,
    lng: 55.2784,
    description:
      "Central city living around Burj Khalifa, Dubai Mall and the boulevard.",
    tags: ["Urban", "Central", "Retail"],
    types: ["Apartment", "Penthouse"],
    source: d,
  },
  {
    id: "business-bay",
    name: "Business Bay",
    arabic: "الخليج التجاري",
    emirate: "dubai",
    lat: 25.185,
    lng: 55.265,
    description:
      "A mixed business and residential district alongside the Dubai Water Canal.",
    tags: ["Urban", "Central", "Waterfront"],
    types: ["Apartment", "Penthouse"],
    source: d,
  },
  {
    id: "jvc",
    name: "Jumeirah Village Circle",
    arabic: "قرية جميرا الدائرية",
    emirate: "dubai",
    lat: 25.055,
    lng: 55.208,
    description:
      "A residential community combining apartments, townhouses and neighbourhood parks.",
    tags: ["Residential", "Parks"],
    types: ["Apartment", "Townhouse", "Villa"],
    source: d,
  },
  {
    id: "dubai-hills",
    name: "Dubai Hills Estate",
    arabic: "دبي هيلز استيت",
    emirate: "dubai",
    lat: 25.105,
    lng: 55.245,
    description:
      "A planned residential community with a large park, a mall and a golf course.",
    tags: ["Parks", "Residential", "Retail"],
    types: ["Apartment", "Villa", "Townhouse"],
    source: d,
  },
  {
    id: "palm-jumeirah",
    name: "Palm Jumeirah",
    arabic: "نخلة جميرا",
    emirate: "dubai",
    lat: 25.112,
    lng: 55.139,
    description:
      "An island district with waterfront apartments, villas and hospitality destinations.",
    tags: ["Waterfront", "Island"],
    types: ["Apartment", "Villa", "Penthouse"],
    source: d,
  },
  {
    id: "jlt",
    name: "Jumeirah Lake Towers",
    arabic: "أبراج بحيرات جميرا",
    emirate: "dubai",
    lat: 25.072,
    lng: 55.145,
    description:
      "A mixed-use tower district with lakeside paths and access to the Dubai Metro.",
    tags: ["Transit", "Urban", "Residential"],
    types: ["Apartment", "Penthouse"],
    source: d,
  },
  {
    id: "dubai-silicon-oasis",
    name: "Dubai Silicon Oasis",
    arabic: "واحة دبي للسيليكون",
    emirate: "dubai",
    lat: 25.119,
    lng: 55.378,
    description:
      "A mixed residential and technology district with apartments and villa communities.",
    tags: ["Residential", "Business"],
    types: ["Apartment", "Villa"],
    source: d,
  },
  {
    id: "al-reem",
    name: "Al Reem Island",
    arabic: "جزيرة الريم",
    emirate: "abu-dhabi",
    lat: 24.497,
    lng: 54.408,
    description:
      "An island district with residential towers, waterfront areas and community retail.",
    tags: ["Island", "Urban", "Waterfront"],
    types: ["Apartment", "Penthouse"],
    source: a,
  },
  {
    id: "yas-island",
    name: "Yas Island",
    arabic: "جزيرة ياس",
    emirate: "abu-dhabi",
    lat: 24.488,
    lng: 54.605,
    description:
      "An island destination combining residential neighbourhoods, leisure and entertainment.",
    tags: ["Island", "Leisure", "Residential"],
    types: ["Apartment", "Villa", "Townhouse"],
    source: a,
  },
  {
    id: "saadiyat",
    name: "Saadiyat Island",
    arabic: "جزيرة السعديات",
    emirate: "abu-dhabi",
    lat: 24.538,
    lng: 54.435,
    description:
      "A coastal island known for its cultural district, beaches and residential developments.",
    tags: ["Island", "Culture", "Waterfront"],
    types: ["Apartment", "Villa"],
    source: a,
  },
  {
    id: "khalifa-city",
    name: "Khalifa City",
    arabic: "مدينة خليفة",
    emirate: "abu-dhabi",
    lat: 24.425,
    lng: 54.605,
    description:
      "A predominantly residential district on the mainland of Abu Dhabi.",
    tags: ["Residential", "Low-rise"],
    types: ["Villa", "Apartment"],
    source: a,
  },
  {
    id: "al-ain",
    name: "Al Ain",
    arabic: "العين",
    emirate: "abu-dhabi",
    lat: 24.207,
    lng: 55.744,
    description:
      "An inland city in Abu Dhabi emirate, known for its oases and cultural heritage.",
    tags: ["Culture", "Residential", "Low-rise"],
    types: ["Villa", "Apartment"],
    source: a,
  },
  {
    id: "al-majaz",
    name: "Al Majaz",
    arabic: "المجاز",
    emirate: "sharjah",
    lat: 25.322,
    lng: 55.387,
    description: "A residential waterfront district surrounding Khalid Lagoon.",
    tags: ["Waterfront", "Urban", "Parks"],
    types: ["Apartment"],
    source: "https://www.visitsharjah.com/",
  },
  {
    id: "aljada",
    name: "Aljada",
    arabic: "الجادة",
    emirate: "sharjah",
    lat: 25.31,
    lng: 55.474,
    description: "A planned mixed-use community in the Muwaileh area.",
    tags: ["Residential", "Retail"],
    types: ["Apartment", "Townhouse", "Villa"],
    source: "https://www.arada.com/en/communities/aljada/",
  },
  {
    id: "al-khan",
    name: "Al Khan",
    arabic: "الخان",
    emirate: "sharjah",
    lat: 25.322,
    lng: 55.366,
    description:
      "A coastal district with waterfront residential buildings and beach access.",
    tags: ["Waterfront", "Residential"],
    types: ["Apartment"],
    source: "https://www.visitsharjah.com/",
  },
  {
    id: "ajman-corniche",
    name: "Ajman Corniche",
    arabic: "كورنيش عجمان",
    emirate: "ajman",
    lat: 25.405,
    lng: 55.431,
    description:
      "A seafront stretch with residential towers, beaches and hospitality destinations.",
    tags: ["Waterfront", "Urban"],
    types: ["Apartment"],
    source: "https://visit-ajman.ae/",
  },
  {
    id: "al-nuaimiya",
    name: "Al Nuaimiya",
    arabic: "النعيمية",
    emirate: "ajman",
    lat: 25.386,
    lng: 55.452,
    description:
      "An established urban residential district with apartments and local retail.",
    tags: ["Urban", "Residential", "Retail"],
    types: ["Apartment"],
    source: "https://visit-ajman.ae/",
  },
  {
    id: "al-zorah",
    name: "Al Zorah",
    arabic: "الزوراء",
    emirate: "ajman",
    lat: 25.433,
    lng: 55.465,
    description:
      "A coastal destination adjoining mangroves, with residential and leisure developments.",
    tags: ["Waterfront", "Nature", "Leisure"],
    types: ["Villa", "Apartment"],
    source: "https://visit-ajman.ae/",
  },
  {
    id: "al-hamra",
    name: "Al Hamra Village",
    arabic: "قرية الحمراء",
    emirate: "ras-al-khaimah",
    lat: 25.691,
    lng: 55.779,
    description:
      "A coastal residential community with apartments, villas, a marina and a golf course.",
    tags: ["Waterfront", "Residential", "Leisure"],
    types: ["Apartment", "Villa", "Townhouse"],
    source: "https://visitrasalkhaimah.com/",
  },
  {
    id: "al-marjan",
    name: "Al Marjan Island",
    arabic: "جزيرة المرجان",
    emirate: "ras-al-khaimah",
    lat: 25.67,
    lng: 55.743,
    description:
      "An island destination with residential developments and beachfront hospitality.",
    tags: ["Island", "Waterfront", "Leisure"],
    types: ["Apartment", "Penthouse"],
    source: "https://visitrasalkhaimah.com/",
  },
  {
    id: "mina-al-arab",
    name: "Mina Al Arab",
    arabic: "ميناء العرب",
    emirate: "ras-al-khaimah",
    lat: 25.727,
    lng: 55.846,
    description:
      "A waterfront residential destination with villas, apartments and coastal landscapes.",
    tags: ["Waterfront", "Nature", "Residential"],
    types: ["Apartment", "Villa", "Townhouse"],
    source: "https://visitrasalkhaimah.com/",
  },
  {
    id: "fujairah-city",
    name: "Fujairah City",
    arabic: "مدينة الفجيرة",
    emirate: "fujairah",
    lat: 25.128,
    lng: 56.326,
    description:
      "The emirate's principal city, offering urban services on the UAE's east coast.",
    tags: ["Urban", "Residential"],
    types: ["Apartment", "Villa"],
    source: "https://fujairahtourism.ae/",
  },
  {
    id: "dibba-fujairah",
    name: "Dibba Al Fujairah",
    arabic: "دبا الفجيرة",
    emirate: "fujairah",
    lat: 25.592,
    lng: 56.263,
    description:
      "A coastal town in Fujairah emirate close to the Hajar Mountains.",
    tags: ["Waterfront", "Nature", "Low-rise"],
    types: ["Villa", "Apartment"],
    source: "https://fujairahtourism.ae/",
  },
  {
    id: "al-salamah",
    name: "Al Salamah",
    arabic: "السلمة",
    emirate: "umm-al-quwain",
    lat: 25.527,
    lng: 55.574,
    description: "A residential district within Umm Al Quwain.",
    tags: ["Residential", "Low-rise"],
    types: ["Villa", "Apartment"],
    source: "https://www.uaq.ae/",
  },
  {
    id: "uaq-city",
    name: "Umm Al Quwain City",
    arabic: "مدينة أم القيوين",
    emirate: "umm-al-quwain",
    lat: 25.565,
    lng: 55.555,
    description:
      "The emirate's coastal city, adjoining a lagoon and established residential areas.",
    tags: ["Waterfront", "Residential"],
    types: ["Villa", "Apartment"],
    source: "https://www.uaq.ae/",
  },
];
export const tags = [...new Set(communities.flatMap((c) => c.tags))].sort();
export const emirateName = (id: string) =>
  emirates.find((e) => e.id === id)?.name ?? id;
export const money = (n: number) =>
  new Intl.NumberFormat("en-AE", {
    style: "currency",
    currency: "AED",
    maximumFractionDigits: 0,
  }).format(n);
export const compact = (n: number) =>
  new Intl.NumberFormat("en", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(n);
export function distanceKm(
  aLat: number,
  aLng: number,
  bLat: number,
  bLng: number,
) {
  const rad = Math.PI / 180;
  const h =
    Math.sin(((bLat - aLat) * rad) / 2) ** 2 +
    Math.cos(aLat * rad) *
      Math.cos(bLat * rad) *
      Math.sin(((bLng - aLng) * rad) / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(Math.min(1, h)));
}
