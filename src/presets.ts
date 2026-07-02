export interface PresetMeal {
  id: string;
  name_en: string;
  name_zh: string;
  isHomeCooked: boolean;
  notes: string;
  emoji: string;
  svgPath: string;
  base64: string; // filled with clean inline SVG representation
  imageUrl?: string;
}

// Compact SVG drawings of meals as base64 URLs
export const PRESETS: PresetMeal[] = [
  {
    id: "preset_fried_chicken",
    name_en: "Night Market Fried Chicken & Fries",
    name_zh: "夜市鹽酥雞與炸薯條",
    isHomeCooked: false,
    notes: "Late night craving from a street stall.",
    emoji: "🍗",
    svgPath: "M10 20...",
    base64: "PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIiB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCI+CiAgPHJlY3Qgd2lkdGg9IjEwMCIgaGVpZ2h0PSIxMDAiIGZpbGw9IiMxYjFmMjQiLz4KICA8Y2lyY2xlIGN4PSI1MCIgY3k9IjUwIiByPSI0MCIgZmlsbD0iIzM0MmEyMCIvPgogIDxjaXJjbGUgY3g9IjUwIiBjeT0iNTAiIHI9IjM4IiBmaWxsPSIjMmMyOTMwIi8+CiAgPCEtLSBGcmllZCBDaGlja2VuIC0tPgogIDxwYXRoIGQ9Ik0zNSAzNSBDMzUgMTUsIDY1IDE1LCA2NSAzNSBDNjUgNTAsIDgwIDUwLCA4MCA2NSBDODAgODAsIDUwIDgwLCAzNSA3NSBDMjAgNzAsIDIwIDM1LCAzNSAzNSIgZmlsbD0iI2Y1YTYyMyIvPgogIDxjaXJjbGUgY3g9IjQ1IiBjeT0iNDUiIHI9IjEyIiBmaWxsPSIjZTVjMTU4Ii8+CiAgPGNpcmNsZSBjeD0iNTUiIGN5PSI1NSIgcj0iMTUiIGZpbGw9IiNlNWMxNTgiLz4KPC9zdmc+",
    imageUrl: "https://images.unsplash.com/photo-1569058242253-92a9c755a0ec?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "preset_salmon_salad",
    name_en: "Okra, Natto & Egg Anti-Inflame Bowl",
    name_zh: "納豆秋葵溫泉蛋養腸黏膜碗",
    isHomeCooked: true,
    notes: "[🏠 Home Cooked with Good Oils] Okra, natto, garlic, wild yam, pasture egg yolk.",
    emoji: "🥗",
    svgPath: "M0 0...",
    base64: "PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIiB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCI+CiAgPHJlY3Qgd2lkdGg9IjEwMCIgaGVpZ2h0PSIxMDAiIGZpbGw9IiMxYjFmMjQiLz4KICA8Y2lyY2xlIGN4PSI1MCIgY3k9IjUwIiByPSI0MCIgZmlsbD0iIzE1NDAzMCIvPgogIDxjaXJjbGUgY3g9IjUwIiBjeT0iNTAiIHI9IjM4IiBmaWxsPSIjMDYyNTIwIi8+CiAgPC9zdmc+",
    imageUrl: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "preset_grilled_salmon",
    name_en: "Grilled Salmon with Veggies & Olive Oil",
    name_zh: "香煎野生鮭魚與冷壓橄欖油時蔬",
    isHomeCooked: true,
    notes: "[🏠 Home Cooked with Good Oils] Wild coho salmon, seasonal broccoli, and high-quality extra virgin olive oil cooked under light heat.",
    emoji: "🐟",
    svgPath: "M5 5...",
    base64: "PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIiB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCI+CiAgPHJlY3Qgd2lkdGg9IjEwMCIgaGVpZ2h0PSIxMDAiIGZpbGw9IiMxYjFmMjQiLz4KICA8Y2lyY2xlIGN4PSI1MCIgY3k9IjUwIiByPSI0MCIgZmlsbD0iIzM0MjcyMCIvPgogIDxjaXJjbGUgY3g9IjUwIiBjeT0iNTAiIHI9IjM4IiBmaWxsPSIjMWYyNDIxIi8+CiAgPC9zdmc+",
    imageUrl: "https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=600&q=80"
  }
];
