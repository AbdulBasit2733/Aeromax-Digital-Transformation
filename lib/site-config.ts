export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "") ||
  "https://aeromaxengineering.com";

export const SITE_CONFIG = {
  url: SITE_URL,
  email: "office@aeromaxengineering.com",
  phone: "+91 9545832507",
  company: "Aeromax Engineering Solutions",
  shortName: "Aeromax Engineering",
  cityPrimary: "Chhatrapati Sambhajinagar",
  cityLegacy: "Aurangabad",
  state: "Maharashtra",
  postalCode: "431007",
  country: "IN",
  geo: {
    latitude: 19.8762,
    longitude: 75.3433,
  },
  address:
    "Shendra DMIC & Chikalthana MIDC, Chhatrapati Sambhajinagar (Aurangabad), Maharashtra 431007, India",
  regions:
    "Shendra DMIC • Chikalthana MIDC • Waluj MIDC • Auric Smart City • Bidkin",
  serviceAreas: [
    "Chhatrapati Sambhajinagar",
    "Aurangabad",
    "Shendra DMIC",
    "Auric Smart City",
    "Chikalthana MIDC",
    "Waluj MIDC",
    "Bidkin DMIC",
    "Paithan MIDC",
    "Jalna MIDC",
    "Nashik",
    "Pune",
    "Maharashtra",
  ],
} as const;
