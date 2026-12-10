export interface TourismDestination {
  id: string;
  city: string;
  thingsToDoLabel: string;
  image: string;
  query: string;
}

export interface TourismExperience {
  id: string;
  category: string;
  city: string;
  title: string;
  rating: number;
  reviewCount: number;
  priceUsd: number;
  duration: string;
  image: string;
  description: string;
  highlights: string[];
}

export interface SpotlightEventCard {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  href: string;
}

export interface CityGuideCard {
  id: string;
  city: string;
  title: string;
  image: string;
  href: string;
}

export const QUICK_DESTINATIONS: TourismDestination[] = [
  {
    id: "dest-ny",
    city: "New York",
    thingsToDoLabel: "314 things to do",
    image: "/images/tour-nyc-skyline.jpg",
    query: "New York",
  },
  {
    id: "dest-rome",
    city: "Rome",
    thingsToDoLabel: "323 things to do",
    image: "/images/tour-colosseum.jpg",
    query: "Rome",
  },
  {
    id: "dest-london",
    city: "London",
    thingsToDoLabel: "274 things to do",
    image: "/images/guide-london.jpg",
    query: "London",
  },
  {
    id: "dest-paris",
    city: "Paris",
    thingsToDoLabel: "329 things to do",
    image: "/images/tour-paris.jpg",
    query: "Paris",
  },
];

export const CONCERT_SPOTLIGHT_CARDS: SpotlightEventCard[] = [
  {
    id: "concert-u2",
    title: "U2 Tickets",
    subtitle: "63 concerts",
    image: "/images/concert-stage.jpg",
    href: "/experiences/exp-concert-arena",
  },
  {
    id: "concert-oasis",
    title: "Oasis Tickets",
    subtitle: "21 concerts",
    image: "/images/match-ucl.jpg",
    href: "/experiences/exp-concert-stadium",
  },
  {
    id: "concert-bruno",
    title: "Bruno Mars Tickets",
    subtitle: "35 concerts",
    image: "/images/match-derby.jpg",
    href: "/experiences/exp-concert-pop",
  },
  {
    id: "concert-karol",
    title: "Karol G Tickets",
    subtitle: "28 concerts",
    image: "/images/hero-stadium.jpg",
    href: "/experiences/exp-concert-tour",
  },
];

export const FOOTBALL_CLUB_SPOTLIGHT: Array<{
  id: string;
  title: string;
  fallbackGamesLabel: string;
  searchQuery: string;
  filterKey: "la-liga" | "premier-league" | "champions-league";
  image: string;
}> = [
  {
    id: "club-barca",
    title: "FC Barcelona Tickets",
    fallbackGamesLabel: "26 games",
    searchQuery: "Barcelona",
    filterKey: "la-liga",
    image: "/images/club-barca.jpg",
  },
  {
    id: "club-arsenal",
    title: "Arsenal FC Tickets",
    fallbackGamesLabel: "25 games",
    searchQuery: "Arsenal",
    filterKey: "premier-league",
    image: "/images/match-premier.jpg",
  },
  {
    id: "club-madrid",
    title: "Real Madrid CF Tickets",
    fallbackGamesLabel: "25 games",
    searchQuery: "Real Madrid",
    filterKey: "champions-league",
    image: "/images/match-ucl.jpg",
  },
  {
    id: "club-chelsea",
    title: "Chelsea FC Tickets",
    fallbackGamesLabel: "24 games",
    searchQuery: "Chelsea",
    filterKey: "premier-league",
    image: "/images/hero-stadium.jpg",
  },
];

export const TOP_TOURS_AND_ACTIVITIES: TourismExperience[] = [
  {
    id: "exp-nyc-helicopter",
    category: "Tours",
    city: "New York",
    title: "New York Helicopter Flights",
    rating: 4.7,
    reviewCount: 19224,
    priceUsd: 259,
    duration: "15 – 20 mins",
    image: "/images/tour-nyc-skyline.jpg",
    description:
      "Soar above Manhattan's skyline, the Statue of Liberty, Central Park, and the Hudson River on a panoramic sightseeing helicopter flight.",
    highlights: [
      "Panoramic views of One World Trade & Empire State",
      "Noise-canceling headset commentary",
      "Digital e-ticket sent manually after BTC verification",
    ],
  },
  {
    id: "exp-vatican-tours",
    category: "Vatican City",
    city: "Rome",
    title: "Vatican Tickets and Tours",
    rating: 4.6,
    reviewCount: 46909,
    priceUsd: 7,
    duration: "2 – 3 hours",
    image: "/images/tour-vatican.jpg",
    description:
      "Skip the main ticket line for timed entry into the Vatican Museums and Sistine Chapel, with optional guided commentary through Michelangelo's masterpieces.",
    highlights: [
      "Reserved timed admission",
      "Vatican Museums & Sistine Chapel access",
      "Direct email PDF/QR voucher delivery",
    ],
  },
  {
    id: "exp-colosseum-rome",
    category: "Coliseum and Ancient Rome",
    city: "Rome",
    title: "Colosseum, Roman Forum, and Palatine Hill Guided Tours",
    rating: 4.7,
    reviewCount: 16151,
    priceUsd: 48,
    duration: "3 hours",
    image: "/images/tour-colosseum.jpg",
    description:
      "Walk through Ancient Rome with an expert historian covering the Colosseum arena tiers, Roman Forum ruins, and Palatine Hill viewpoints.",
    highlights: [
      "Priority Colosseum entry pass",
      "Roman Forum & Palatine Hill included",
      "Expert English-speaking guide",
    ],
  },
  {
    id: "exp-nyc-tourist-cards",
    category: "Landmarks and Skyscrapers",
    city: "New York",
    title: "New York Tourist Cards",
    rating: 4.6,
    reviewCount: 32963,
    priceUsd: 89,
    duration: "1 – 5 days flexible",
    image: "/images/tour-nyc-taxi.jpg",
    description:
      "All-in-one New York City sightseeing pass unlocking top observation decks, museums, and harbor cruises across Manhattan.",
    highlights: [
      "Access to 90+ NYC attractions",
      "Mobile QR pass ready for instant scanning",
      "Flexible activation window",
    ],
  },
  {
    id: "exp-paris-castle",
    category: "Theme Parks",
    city: "Paris",
    title: "Disneyland Paris 1-Day Park Tickets",
    rating: 4.8,
    reviewCount: 24510,
    priceUsd: 94,
    duration: "Full day",
    image: "/images/tour-castle.jpg",
    description:
      "Enjoy a full day across Disneyland Park and Walt Disney Studios in Paris with dated digital ticket entry.",
    highlights: [
      "Direct park gate QR entry",
      "Full-day access to rides & parades",
      "Optional park-hopper upgrade",
    ],
  },
  {
    id: "exp-niagara-boat",
    category: "Boat Cruises",
    city: "New York",
    title: "Niagara Falls Boat Tour & Observation",
    rating: 4.8,
    reviewCount: 14890,
    priceUsd: 68,
    duration: "4 hours",
    image: "/images/tour-waterfall.jpg",
    description:
      "Cruise right up to the base of Horseshoe Falls and experience the mist from prime observation decks.",
    highlights: [
      "Scenic river boat cruise included",
      "Complimentary waterproof poncho",
      "Guided viewpoint access",
    ],
  },
  {
    id: "exp-milan-cathedral",
    category: "Landmarks & Architecture",
    city: "Milan",
    title: "Milan Duomo Rooftop & Cathedral Tour",
    rating: 4.8,
    reviewCount: 18420,
    priceUsd: 38,
    duration: "2 hours",
    image: "/images/guide-milan.jpg",
    description:
      "Ascend to the Gothic marble terraces of Duomo di Milano and tour the historic cathedral interior in the heart of Milan.",
    highlights: [
      "Elevator access to Duomo rooftops",
      "Cathedral & museum admission",
      "Confirmed email voucher",
    ],
  },
  {
    id: "exp-paris-seine",
    category: "Landmarks & Monuments",
    city: "Paris",
    title: "Eiffel Tower Summit & Seine River Cruise",
    rating: 4.7,
    reviewCount: 28115,
    priceUsd: 79,
    duration: "2.5 hours",
    image: "/images/tour-paris.jpg",
    description:
      "Ascend to the Eiffel Tower viewing decks and pair your visit with a relaxing evening sightseeing cruise along the Seine.",
    highlights: [
      "Reserved elevator access",
      "1-hour Seine River boat pass",
      "Multilingual audio guide",
    ],
  },
  {
    id: "exp-concert-arena",
    category: "Live Concerts",
    city: "London",
    title: "U2 World Tour — Arena Standing & Seated",
    rating: 4.9,
    reviewCount: 3420,
    priceUsd: 145,
    duration: "Evening Event",
    image: "/images/concert-stage.jpg",
    description:
      "Experience legendary arena production live with verified mobile e-tickets delivered to your email after manual BTC verification.",
    highlights: [
      "Seated & floor standing tiers",
      "Guaranteed side-by-side seats",
      "Manual email ticket dispatch",
    ],
  },
  {
    id: "exp-concert-stadium",
    category: "Live Concerts",
    city: "London",
    title: "Oasis Reunion — Stadium Live Pass",
    rating: 4.9,
    reviewCount: 5110,
    priceUsd: 175,
    duration: "Evening Event",
    image: "/images/match-ucl.jpg",
    description:
      "Secure stadium seating for one of the year's biggest rock reunion tours across Europe.",
    highlights: [
      "Lower & upper bowl options",
      "Digital QR pass delivery",
      "WhatsApp concierge support",
    ],
  },
  {
    id: "exp-concert-pop",
    category: "Live Concerts",
    city: "New York",
    title: "Bruno Mars Live — VIP & Floor Passes",
    rating: 4.8,
    reviewCount: 4290,
    priceUsd: 165,
    duration: "Evening Event",
    image: "/images/match-derby.jpg",
    description:
      "Catch Bruno Mars live in concert with crisp sightlines and verified mobile ticket delivery.",
    highlights: [
      "Prime arena sections",
      "Verified mobile transfer",
      "Direct email delivery",
    ],
  },
  {
    id: "exp-concert-tour",
    category: "Live Concerts",
    city: "Madrid",
    title: "Karol G Stadium Tour Tickets",
    rating: 4.8,
    reviewCount: 6180,
    priceUsd: 130,
    duration: "Evening Event",
    image: "/images/hero-stadium.jpg",
    description:
      "High-energy stadium tour tickets with clear pricing and manual verification via Bitcoin (BTC).",
    highlights: [
      "General admission & VIP sections",
      "Official mobile e-ticket",
      "24/7 WhatsApp order support",
    ],
  },
];

export const CITY_GUIDES_LIST: CityGuideCard[] = [
  {
    id: "guide-ny",
    city: "New York",
    title: "The Best Travel Guide to New York",
    image: "/images/tour-nyc-taxi.jpg",
    href: "/experiences/exp-nyc-helicopter",
  },
  {
    id: "guide-rome",
    city: "Rome",
    title: "The Best Travel Guide to Rome",
    image: "/images/tour-colosseum.jpg",
    href: "/experiences/exp-colosseum-rome",
  },
  {
    id: "guide-dublin",
    city: "Dublin",
    title: "The Best Travel Guide to Dublin",
    image: "/images/tour-dublin.jpg",
    href: "/matches",
  },
];
