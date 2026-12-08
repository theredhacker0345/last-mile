import { eq, and } from "drizzle-orm";
import {
  db,
  campaignsTable,
  seatClaimsTable,
  receiptsTable,
} from "@workspace/db";
import { logger } from "./logger";

export interface SeedSeat {
  seatNumber: number;
  donorName: string;
  donorInitials: string;
  isAnonymous: boolean;
  duaMessage: string | null;
  minutesAgo: number;
}

export interface SeedCampaignDefinition {
  id: string;
  slug: string;
  title: string;
  location: string;
  organizer: string;
  category: string;
  summary: string;
  goalAmount: number;
  baseRaisedAmount: number;
  baseHoursRemaining: number;
  isAllOrNothing: boolean;
  isZakatVerified: boolean;
  zakatCategory: string | null;
  seatPrice: number;
  totalSeats: number;
  imageCategory: "water" | "iftar" | "orphan" | "medical" | "general";
  seedSeats: SeedSeat[];
}

export const SEED_CAMPAIGNS: SeedCampaignDefinition[] = [
  {
    id: "thar-water-well",
    slug: "thar-water-well",
    title: "Clean Solar Water Well — Thar Desert",
    location: "Tharparkar, Sindh",
    organizer: "Indus Relief Collective",
    category: "Clean Water",
    summary:
      "Solar-powered deep borehole well serving 140 desert households before the summer dry season. All-or-Nothing funding expires tonight.",
    goalAmount: 4000,
    baseRaisedAmount: 3600,
    baseHoursRemaining: 14,
    isAllOrNothing: true,
    isZakatVerified: true,
    zakatCategory: "Al-Fuqara & Al-Masakin (The Poor & Needy)",
    seatPrice: 20,
    totalSeats: 25,
    imageCategory: "water",
    seedSeats: [
      {
        seatNumber: 1,
        donorName: "Amina Siddiqui",
        donorInitials: "AS",
        isAnonymous: false,
        duaMessage: "May every drop be sadaqah jariyah for our grandparents.",
        minutesAgo: 94,
      },
      {
        seatNumber: 2,
        donorName: "Tariq Mansoor",
        donorInitials: "TM",
        isAnonymous: false,
        duaMessage: "Accept this from our family in Ramadan.",
        minutesAgo: 71,
      },
      {
        seatNumber: 3,
        donorName: "Anonymous",
        donorInitials: "AN",
        isAnonymous: true,
        duaMessage: "Ya Allah, grant ease and cool water to every home in Thar.",
        minutesAgo: 52,
      },
      {
        seatNumber: 4,
        donorName: "Zainab Farooq",
        donorInitials: "ZF",
        isAnonymous: false,
        duaMessage: null,
        minutesAgo: 34,
      },
      {
        seatNumber: 5,
        donorName: "Bilal Qureshi",
        donorInitials: "BQ",
        isAnonymous: false,
        duaMessage: "Let us close this well before Fajr!",
        minutesAgo: 18,
      },
    ],
  },
  {
    id: "karachi-dialysis-van",
    slug: "karachi-dialysis-van",
    title: "Mobile Dialysis Van Fuel Fund — Karachi",
    location: "Korangi & Orangi, Karachi",
    organizer: "Shifa Street Medical Trust",
    category: "Medical Aid",
    summary:
      "Covers 90 days of diesel, generator maintenance, and sterile consumables for a mobile renal dialysis clinic serving low-income neighborhoods.",
    goalAmount: 8000,
    baseRaisedAmount: 6880,
    baseHoursRemaining: 19,
    isAllOrNothing: true,
    isZakatVerified: false,
    zakatCategory: null,
    seatPrice: 40,
    totalSeats: 32,
    imageCategory: "medical",
    seedSeats: [
      {
        seatNumber: 1,
        donorName: "Dr. Salman Mirza",
        donorInitials: "SM",
        isAnonymous: false,
        duaMessage: "Shifa and strength for every patient waiting on care.",
        minutesAgo: 110,
      },
      {
        seatNumber: 2,
        donorName: "Anonymous",
        donorInitials: "AN",
        isAnonymous: true,
        duaMessage: null,
        minutesAgo: 83,
      },
      {
        seatNumber: 3,
        donorName: "Hira Naveed",
        donorInitials: "HN",
        isAnonymous: false,
        duaMessage: "For my late uncle who needed dialysis every week.",
        minutesAgo: 46,
      },
      {
        seatNumber: 4,
        donorName: "Omar Khalid",
        donorInitials: "OK",
        isAnonymous: false,
        duaMessage: "Keep the van rolling through Eid!",
        minutesAgo: 21,
      },
    ],
  },
  {
    id: "gaza-iftar-kitchen",
    slug: "gaza-iftar-kitchen",
    title: "Emergency Hot Iftar Kitchen — Gaza & Rafah",
    location: "Southern Gaza & Rafah",
    organizer: "Al-Barakah Community Kitchens",
    category: "Emergency Food",
    summary:
      "Provides 2,500 hot freshly cooked iftar meals and clean drinking water for displaced families during the final ten nights of Ramadan.",
    goalAmount: 10000,
    baseRaisedAmount: 8500,
    baseHoursRemaining: 22,
    isAllOrNothing: true,
    isZakatVerified: true,
    zakatCategory: "Al-Fuqara & Al-Masakin (Urgent Food Relief)",
    seatPrice: 50,
    totalSeats: 35,
    imageCategory: "iftar",
    seedSeats: [
      {
        seatNumber: 1,
        donorName: "Yusuf Al-Khatib",
        donorInitials: "YK",
        isAnonymous: false,
        duaMessage: "May Allah feed and protect every family at maghrib.",
        minutesAgo: 130,
      },
      {
        seatNumber: 2,
        donorName: "Nadia Rahman",
        donorInitials: "NR",
        isAnonymous: false,
        duaMessage: "Claiming a seat with my sisters tonight.",
        minutesAgo: 89,
      },
      {
        seatNumber: 3,
        donorName: "Anonymous",
        donorInitials: "AN",
        isAnonymous: true,
        duaMessage: "Hasbunallahu wa ni'mal wakeel.",
        minutesAgo: 61,
      },
      {
        seatNumber: 4,
        donorName: "Imran Dar",
        donorInitials: "ID",
        isAnonymous: false,
        duaMessage: null,
        minutesAgo: 37,
      },
      {
        seatNumber: 5,
        donorName: "Mariam Hassan",
        donorInitials: "MH",
        isAnonymous: false,
        duaMessage: "Almost there — let us unlock the full $10,000!",
        minutesAgo: 12,
      },
    ],
  },
  {
    id: "sylhet-orphan-stipend",
    slug: "sylhet-orphan-stipend",
    title: "Orphan School & Suhoor Stipend — Sylhet",
    location: "Sylhet Division, Bangladesh",
    organizer: "Noor Orphan Care Foundation",
    category: "Orphan Support",
    summary:
      "Funds a full term of tuition, school uniforms, and Ramadan suhoor & iftar groceries for 65 orphaned children in rural Sylhet.",
    goalAmount: 5000,
    baseRaisedAmount: 4350,
    baseHoursRemaining: 36,
    isAllOrNothing: true,
    isZakatVerified: true,
    zakatCategory: "Al-Fuqara & Al-Masakin (Orphan Care & Maintenance)",
    seatPrice: 25,
    totalSeats: 30,
    imageCategory: "orphan",
    seedSeats: [
      {
        seatNumber: 1,
        donorName: "Farhana Chowdhury",
        donorInitials: "FC",
        isAnonymous: false,
        duaMessage: "May these children grow up with knowledge and barakah.",
        minutesAgo: 145,
      },
      {
        seatNumber: 2,
        donorName: "Anonymous",
        donorInitials: "AN",
        isAnonymous: true,
        duaMessage: "In honor of my mother.",
        minutesAgo: 98,
      },
      {
        seatNumber: 3,
        donorName: "Rashedul Islam",
        donorInitials: "RI",
        isAnonymous: false,
        duaMessage: null,
        minutesAgo: 55,
      },
      {
        seatNumber: 4,
        donorName: "Sadia Karim",
        donorInitials: "SK",
        isAnonymous: false,
        duaMessage: "Ramadan Mubarak to every student in Sylhet.",
        minutesAgo: 24,
      },
    ],
  },
];

let seedPromise: Promise<void> | null = null;

export async function ensureSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = performSeed().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  return seedPromise;
}

async function performSeed(): Promise<void> {
  const existing = await db.select({ id: campaignsTable.id }).from(campaignsTable);
  if (existing.length >= SEED_CAMPAIGNS.length) {
    return;
  }

  logger.info("Seeding Last Mile demo Ramadan campaigns");
  const now = Date.now();

  for (const def of SEED_CAMPAIGNS) {
    const deadlineAt = new Date(now + def.baseHoursRemaining * 3600 * 1000);

    await db
      .insert(campaignsTable)
      .values({
        id: def.id,
        slug: def.slug,
        title: def.title,
        location: def.location,
        organizer: def.organizer,
        category: def.category,
        summary: def.summary,
        goalAmount: def.goalAmount,
        baseRaisedAmount: def.baseRaisedAmount,
        raisedAmount: def.baseRaisedAmount,
        deadlineAt,
        baseHoursRemaining: def.baseHoursRemaining,
        isAllOrNothing: def.isAllOrNothing,
        isZakatVerified: def.isZakatVerified,
        zakatCategory: def.zakatCategory,
        seatPrice: def.seatPrice,
        totalSeats: def.totalSeats,
        status: "active",
        sourceMode: "demo",
        externalUrl: null,
        imageCategory: def.imageCategory,
        rescuedAt: null,
      })
      .onConflictDoNothing();

    const existingSeats = await db
      .select({ id: seatClaimsTable.id })
      .from(seatClaimsTable)
      .where(eq(seatClaimsTable.campaignId, def.id));

    if (existingSeats.length === 0) {
      for (const s of def.seedSeats) {
        await db.insert(seatClaimsTable).values({
          campaignId: def.id,
          seatNumber: s.seatNumber,
          donorName: s.donorName,
          donorInitials: s.donorInitials,
          isAnonymous: s.isAnonymous,
          amount: def.seatPrice,
          duaMessage: s.duaMessage,
          claimType: "seed",
          transactionId: null,
          createdAt: new Date(now - s.minutesAgo * 60 * 1000),
        });
      }
    }
  }
}

export async function resetCampaignToSeed(campaignId: string): Promise<boolean> {
  const def = SEED_CAMPAIGNS.find((c) => c.id === campaignId);
  if (!def) {
    return false;
  }

  const now = Date.now();
  const deadlineAt = new Date(now + def.baseHoursRemaining * 3600 * 1000);

  await db
    .delete(seatClaimsTable)
    .where(eq(seatClaimsTable.campaignId, campaignId));

  await db
    .delete(receiptsTable)
    .where(
      and(
        eq(receiptsTable.campaignId, campaignId),
      ),
    );

  await db
    .update(campaignsTable)
    .set({
      raisedAmount: def.baseRaisedAmount,
      deadlineAt,
      status: "active",
      rescuedAt: null,
    })
    .where(eq(campaignsTable.id, campaignId));

  for (const s of def.seedSeats) {
    await db.insert(seatClaimsTable).values({
      campaignId: def.id,
      seatNumber: s.seatNumber,
      donorName: s.donorName,
      donorInitials: s.donorInitials,
      isAnonymous: s.isAnonymous,
      amount: def.seatPrice,
      duaMessage: s.duaMessage,
      claimType: "seed",
      transactionId: null,
      createdAt: new Date(now - s.minutesAgo * 60 * 1000),
    });
  }

  return true;
}
