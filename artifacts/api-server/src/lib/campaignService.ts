import crypto from "node:crypto";
import { desc, eq } from "drizzle-orm";
import {
  db,
  campaignsTable,
  seatClaimsTable,
  receiptsTable,
  type CampaignRow,
  type SeatClaimRow,
  type ReceiptRow,
} from "@workspace/db";
import { ensureSeeded, resetCampaignToSeed } from "./seed";
import {
  computeInitials,
  fetchLiveLaunchGoodCampaigns,
  fetchLiveLaunchGoodCampaignById,
  fetchLiveLaunchGoodDonors,
  fetchQafZakatProof,
  isLaunchGoodConfigured,
  isPayGoodConfigured,
  isQafConfigured,
  processPayGoodSandboxPayment,
} from "./sponsors";

const JUDGE_FRIENDS = [
  {
    name: "Sana Tariq",
    isAnonymous: false,
    dua: "May Allah accept this and multiply it in the last ten nights.",
  },
  {
    name: "Hamza Patel",
    isAnonymous: false,
    dua: "Joining the squad — let us unlock the full campaign tonight!",
  },
  {
    name: "Anonymous",
    isAnonymous: true,
    dua: "Ya Allah, bring barakah and relief to every recipient.",
  },
  {
    name: "Layla Al-Mansoor",
    isAnonymous: false,
    dua: "For my family and everyone fasting tonight.",
  },
  {
    name: "Zayd Hussain",
    isAnonymous: false,
    dua: "One seat closer to 100% — Ameen.",
  },
  {
    name: "Khadija Yusuf",
    isAnonymous: false,
    dua: "May this reach the community before Fajr.",
  },
];

function computeHoursRemaining(deadlineAt: Date): number {
  const diffMs = deadlineAt.getTime() - Date.now();
  return Math.max(0, Math.round((diffMs / 3600000) * 10) / 10);
}

function formatReceiptRow(row: ReceiptRow) {
  return {
    transactionId: row.transactionId,
    campaignId: row.campaignId,
    campaignTitle: row.campaignTitle,
    donorDisplayName: row.donorDisplayName,
    amount: row.amount,
    seatsClaimed: row.seatsClaimed,
    givingTag: row.givingTag as "Zakat-Verified" | "Sadaqah" | "Rescue Pool",
    paymentProvider: row.paymentProvider,
    paymentMode: row.paymentMode as
      | "paygood_sandbox_api"
      | "paygood_sandbox_modal"
      | "self_reported_launchgood",
    status: row.status as "verified" | "self_reported",
    timestampIso: row.createdAt.toISOString(),
    cardLast4: row.cardLast4,
  };
}

function buildCampaignSummary(row: CampaignRow, claimedSeatsCount: number) {
  const remainingAmount = Math.max(0, row.goalAmount - row.raisedAmount);
  const percentFunded = Math.min(
    100,
    Math.round((row.raisedAmount / row.goalAmount) * 1000) / 10,
  );
  const openSeatsCount = Math.max(0, row.totalSeats - claimedSeatsCount);

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    location: row.location,
    organizer: row.organizer,
    category: row.category,
    summary: row.summary,
    goalAmount: row.goalAmount,
    raisedAmount: row.raisedAmount,
    remainingAmount,
    percentFunded,
    deadlineIso: row.deadlineAt.toISOString(),
    hoursRemaining: computeHoursRemaining(row.deadlineAt),
    isAllOrNothing: row.isAllOrNothing,
    isZakatVerified: row.isZakatVerified,
    zakatCategory: row.zakatCategory,
    seatPrice: row.seatPrice,
    totalSeats: row.totalSeats,
    claimedSeatsCount,
    openSeatsCount,
    status: (row.status === "rescued" || row.raisedAmount >= row.goalAmount
      ? "rescued"
      : "active") as "active" | "rescued",
    sourceMode: (row.sourceMode === "live" ? "live" : "demo") as
      | "live"
      | "demo",
    externalUrl: row.externalUrl,
    rescuedAt: row.rescuedAt ? row.rescuedAt.toISOString() : null,
    imageCategory: (["water", "iftar", "orphan", "medical", "general"].includes(
      row.imageCategory,
    )
      ? row.imageCategory
      : "general") as "water" | "iftar" | "orphan" | "medical" | "general",
  };
}

export async function getRescueRadarData() {
  await ensureSeeded();

  const launchgoodConfigured = isLaunchGoodConfigured();
  const liveCampaigns = await fetchLiveLaunchGoodCampaigns();
  let mode: "live" | "demo" = "demo";
  let modeBanner = launchgoodConfigured
    ? "Demo Dataset — Live LaunchGood API Ready"
    : "Demo Dataset — Connect LaunchGood API Key for Live Radar";
  let rows: CampaignRow[] = [];

  if (liveCampaigns && liveCampaigns.length >= 4) {
    mode = "live";
    modeBanner = "Live LaunchGood Radar — Self-Reported Squad Progress";
    for (const lc of liveCampaigns) {
      const remaining = Math.max(20, lc.goalAmount - lc.raisedAmount);
      const seatPrice = Math.max(10, Math.round(remaining / 20 / 5) * 5 || 20);
      const totalSeats = Math.max(10, Math.ceil(remaining / seatPrice));
      await db
        .insert(campaignsTable)
        .values({
          id: lc.id,
          slug: lc.id,
          title: lc.title,
          location: lc.location,
          organizer: lc.organizer,
          category: lc.category,
          summary: lc.summary,
          goalAmount: lc.goalAmount,
          baseRaisedAmount: lc.raisedAmount,
          raisedAmount: lc.raisedAmount,
          deadlineAt: new Date(lc.deadlineIso),
          baseHoursRemaining: Math.max(
            1,
            Math.round((Date.parse(lc.deadlineIso) - Date.now()) / 3600000),
          ),
          isAllOrNothing: lc.isAllOrNothing,
          isZakatVerified: lc.isZakatVerified,
          zakatCategory: lc.zakatCategory,
          seatPrice,
          totalSeats,
          status: lc.raisedAmount >= lc.goalAmount ? "rescued" : "active",
          sourceMode: "live",
          externalUrl: lc.externalUrl,
          imageCategory: "general",
        })
        .onConflictDoNothing();
    }
    rows = await db
      .select()
      .from(campaignsTable)
      .where(eq(campaignsTable.sourceMode, "live"));
  } else {
    rows = await db
      .select()
      .from(campaignsTable)
      .where(eq(campaignsTable.sourceMode, "demo"));
  }

  const allClaims = await db.select().from(seatClaimsTable);
  const claimsByCampaign = new Map<string, number>();
  for (const c of allClaims) {
    claimsByCampaign.set(
      c.campaignId,
      (claimsByCampaign.get(c.campaignId) ?? 0) + 1,
    );
  }

  const allReceipts = await db.select().from(receiptsTable);
  const rescuePoolBalance = allReceipts
    .filter((r) => r.givingTag === "Rescue Pool")
    .reduce((sum, r) => sum + r.amount, 0);

  const summaries = rows.map((row) =>
    buildCampaignSummary(row, claimsByCampaign.get(row.id) ?? 0),
  );

  // Urgency rank: active campaigns first, sorted by soonest deadline then closest to 100%
  summaries.sort((a, b) => {
    if (a.status !== b.status) {
      return a.status === "active" ? -1 : 1;
    }
    if (a.hoursRemaining !== b.hoursRemaining) {
      return a.hoursRemaining - b.hoursRemaining;
    }
    return b.percentFunded - a.percentFunded;
  });

  const rescuedCampaigns = summaries.filter((c) => c.status === "rescued");
  const campaignsRescued = rescuedCampaigns.length;
  const dollarsUnlocked = rescuedCampaigns.reduce(
    (sum, c) => sum + c.goalAmount,
    0,
  );
  const activeSquadSeatsClaimed = summaries.reduce(
    (sum, c) => sum + c.claimedSeatsCount,
    0,
  );
  const totalNearGoalCount = summaries.filter(
    (c) => c.status === "active",
  ).length;

  return {
    mode,
    modeBanner,
    launchgoodConfigured,
    paygoodConfigured: isPayGoodConfigured(),
    qafConfigured: isQafConfigured(),
    impact: {
      campaignsRescued,
      dollarsUnlocked,
      activeSquadSeatsClaimed,
      totalNearGoalCount,
      rescuePoolBalance,
    },
    campaigns: summaries,
  };
}

export async function getCampaignDetailData(campaignId: string) {
  await ensureSeeded();

  const [row] = await db
    .select()
    .from(campaignsTable)
    .where(eq(campaignsTable.id, campaignId));

  if (!row) {
    return null;
  }

  // In Live Mode, refresh live campaign totals from GET /campaigns/{id} when available
  if (row.sourceMode === "live") {
    const liveFresh = await fetchLiveLaunchGoodCampaignById(row.id);
    if (liveFresh && liveFresh.raisedAmount > row.raisedAmount) {
      await db
        .update(campaignsTable)
        .set({ raisedAmount: liveFresh.raisedAmount })
        .where(eq(campaignsTable.id, row.id));
      row.raisedAmount = liveFresh.raisedAmount;
    }
  }

  const claimRows = await db
    .select()
    .from(seatClaimsTable)
    .where(eq(seatClaimsTable.campaignId, campaignId))
    .orderBy(desc(seatClaimsTable.createdAt));

  const claimBySeat = new Map<number, SeatClaimRow>();
  for (const c of claimRows) {
    claimBySeat.set(c.seatNumber, c);
  }

  const seats = [];
  for (let i = 1; i <= row.totalSeats; i++) {
    const claim = claimBySeat.get(i);
    if (claim) {
      const displayName = claim.isAnonymous ? "Anonymous" : claim.donorName;
      seats.push({
        seatNumber: i,
        status: "claimed" as const,
        donorName: displayName,
        donorInitials: claim.isAnonymous ? "AN" : claim.donorInitials,
        isAnonymous: claim.isAnonymous,
        amount: claim.amount,
        duaMessage: claim.duaMessage,
        claimedAt: claim.createdAt.toISOString(),
        claimType: claim.claimType as
          | "squad_seat"
          | "solo_finisher"
          | "self_reported"
          | "seed",
      });
    } else {
      seats.push({
        seatNumber: i,
        status: "open" as const,
        donorName: null,
        donorInitials: null,
        isAnonymous: false,
        amount: row.seatPrice,
        duaMessage: null,
        claimedAt: null,
        claimType: null,
      });
    }
  }

  // Group batch claims by transactionId (or keep individual seed claims separate)
  const groupedActivities = new Map<
    string,
    {
      id: string;
      donorDisplayName: string;
      donorInitials: string;
      isAnonymous: boolean;
      amount: number | null;
      seatsCount: number;
      duaMessage: string | null;
      claimType:
        | "squad_seat"
        | "solo_finisher"
        | "self_reported"
        | "seed"
        | "launchgood_donor";
      sourceLabel: string;
      createdAt: string;
    }
  >();

  for (const c of claimRows) {
    const key = c.transactionId ? `tx-${c.transactionId}` : `seat-${c.id}`;
    const existing = groupedActivities.get(key);
    const displayName = c.isAnonymous ? "Anonymous" : c.donorName;
    const initials = c.isAnonymous ? "AN" : c.donorInitials;
    const claimType = c.claimType as
      | "squad_seat"
      | "solo_finisher"
      | "self_reported"
      | "seed";
    const sourceLabel =
      claimType === "solo_finisher"
        ? "Solo Finisher"
        : claimType === "self_reported"
          ? "Self-Reported Squad Progress"
          : claimType === "seed"
            ? "Early Squad Member"
            : "Squad Seat Claim";

    if (existing) {
      existing.amount = (existing.amount ?? 0) + c.amount;
      existing.seatsCount += 1;
    } else {
      groupedActivities.set(key, {
        id: key,
        donorDisplayName: displayName,
        donorInitials: initials,
        isAnonymous: c.isAnonymous,
        amount: c.amount,
        seatsCount: 1,
        duaMessage: c.duaMessage,
        claimType,
        sourceLabel,
        createdAt: c.createdAt.toISOString(),
      });
    }
  }

  const activities = Array.from(groupedActivities.values());

  if (row.sourceMode === "live") {
    const lgDonors = await fetchLiveLaunchGoodDonors(row.id);
    for (const d of lgDonors) {
      activities.push({
        id: `lg-${d.id}`,
        donorDisplayName: d.isAnonymous ? "Anonymous" : d.donorDisplayName,
        donorInitials: d.donorInitials,
        isAnonymous: d.isAnonymous,
        amount: d.amount,
        seatsCount: 0,
        duaMessage: d.duaMessage,
        claimType: "launchgood_donor",
        sourceLabel: "LaunchGood Donor",
        createdAt: d.createdAt,
      });
    }
    activities.sort(
      (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt),
    );
  }

  const [latestReceiptRow] = await db
    .select()
    .from(receiptsTable)
    .where(eq(receiptsTable.campaignId, campaignId))
    .orderBy(desc(receiptsTable.createdAt))
    .limit(1);

  const summary = buildCampaignSummary(row, claimRows.length);

  return {
    campaign: summary,
    seats,
    activities,
    latestReceipt: latestReceiptRow ? formatReceiptRow(latestReceiptRow) : null,
    mode: summary.sourceMode,
    launchgoodConfigured: isLaunchGoodConfigured(),
    paygoodConfigured: isPayGoodConfigured(),
    qafConfigured: isQafConfigured(),
  };
}

export async function claimCampaignSeats(
  campaignId: string,
  input: {
    seatNumbers: number[];
    donorName?: string;
    isAnonymous?: boolean;
    duaMessage?: string | null;
    paymentMethod?: "paygood_sandbox" | "self_reported_launchgood";
    cardLast4?: string | null;
  },
) {
  await ensureSeeded();

  const [campaign] = await db
    .select()
    .from(campaignsTable)
    .where(eq(campaignsTable.id, campaignId));

  if (!campaign) {
    return { error: "Campaign not found", status: 404 as const };
  }

  if (
    campaign.status === "rescued" ||
    campaign.raisedAmount >= campaign.goalAmount
  ) {
    return {
      error: "This campaign has already been 100% rescued.",
      status: 400 as const,
    };
  }

  const uniqueSeats = Array.from(new Set(input.seatNumbers));
  if (uniqueSeats.length < 1 || uniqueSeats.length > 5) {
    return {
      error: "Select between 1 and 5 open seats to claim.",
      status: 400 as const,
    };
  }

  for (const s of uniqueSeats) {
    if (!Number.isInteger(s) || s < 1 || s > campaign.totalSeats) {
      return { error: `Seat #${s} is out of range.`, status: 400 as const };
    }
  }

  const existingClaims = await db
    .select()
    .from(seatClaimsTable)
    .where(eq(seatClaimsTable.campaignId, campaignId));

  const availableSeatsCount = Math.max(0, campaign.totalSeats - existingClaims.length);
  if (uniqueSeats.length > availableSeatsCount) {
    return {
      error: `Only ${availableSeatsCount} open seat(s) remain on this campaign.`,
      status: 400 as const,
    };
  }

  const claimedSet = new Set(existingClaims.map((c) => c.seatNumber));
  for (const s of uniqueSeats) {
    if (claimedSet.has(s)) {
      return {
        error: `Seat #${s} has already been claimed.`,
        status: 400 as const,
      };
    }
  }

  const trimmedName = (input.donorName ?? "").trim().slice(0, 40);
  const isAnonymous = Boolean(input.isAnonymous || !trimmedName);
  const donorDisplayName = isAnonymous ? "Anonymous" : trimmedName;
  const initials = computeInitials(donorDisplayName, isAnonymous);
  const duaMessage =
    input.duaMessage && input.duaMessage.trim()
      ? input.duaMessage.trim().slice(0, 140)
      : null;

  // Strictly compute dollar charge server-side from seats * seatPrice
  const totalAmount = uniqueSeats.length * campaign.seatPrice;
  const isSelfReported = input.paymentMethod === "self_reported_launchgood";

  let transactionId: string;
  let paymentProvider: string;
  let paymentMode:
    | "paygood_sandbox_api"
    | "paygood_sandbox_modal"
    | "self_reported_launchgood";
  let cardLast4: string | null = null;
  let receiptStatus: "verified" | "self_reported" = "verified";

  if (isSelfReported) {
    transactionId = `LG-SELF-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
    paymentProvider = "LaunchGood (Self-Reported Squad Progress)";
    paymentMode = "self_reported_launchgood";
    receiptStatus = "self_reported";
  } else {
    const pg = await processPayGoodSandboxPayment({
      amount: totalAmount,
      campaignId: campaign.id,
      campaignTitle: campaign.title,
      donorDisplayName,
      cardLast4: input.cardLast4 ?? null,
    });
    transactionId = pg.transactionId;
    paymentProvider = pg.paymentProvider;
    paymentMode = pg.paymentMode;
    cardLast4 = pg.cardLast4;
  }

  const claimType = isSelfReported ? "self_reported" : "squad_seat";

  for (const seatNumber of uniqueSeats) {
    await db.insert(seatClaimsTable).values({
      campaignId: campaign.id,
      seatNumber,
      donorName: donorDisplayName,
      donorInitials: initials,
      isAnonymous,
      amount: campaign.seatPrice,
      duaMessage,
      claimType,
      transactionId,
    });
  }

  const [receiptRow] = await db
    .insert(receiptsTable)
    .values({
      transactionId,
      campaignId: campaign.id,
      campaignTitle: campaign.title,
      donorDisplayName,
      amount: totalAmount,
      seatsClaimed: uniqueSeats.length,
      givingTag: campaign.isZakatVerified ? "Zakat-Verified" : "Sadaqah",
      paymentProvider,
      paymentMode,
      status: receiptStatus,
      cardLast4,
    })
    .returning();

  const newRaised = Math.min(
    campaign.goalAmount,
    campaign.raisedAmount + totalAmount,
  );
  const rescued =
    newRaised >= campaign.goalAmount ||
    existingClaims.length + uniqueSeats.length >= campaign.totalSeats;

  await db
    .update(campaignsTable)
    .set({
      raisedAmount: rescued ? campaign.goalAmount : newRaised,
      status: rescued ? "rescued" : "active",
      rescuedAt: rescued ? new Date() : null,
    })
    .where(eq(campaignsTable.id, campaign.id));

  const campaignDetail = await getCampaignDetailData(campaign.id);
  return {
    data: {
      campaignDetail: campaignDetail!,
      receipt: formatReceiptRow(receiptRow),
      rescued,
    },
  };
}

export async function soloFinishCampaignAction(
  campaignId: string,
  input: {
    donorName?: string;
    isAnonymous?: boolean;
    duaMessage?: string | null;
    paymentMethod?: "paygood_sandbox" | "self_reported_launchgood";
    cardLast4?: string | null;
  },
) {
  await ensureSeeded();

  const [campaign] = await db
    .select()
    .from(campaignsTable)
    .where(eq(campaignsTable.id, campaignId));

  if (!campaign) {
    return { error: "Campaign not found", status: 404 as const };
  }

  if (
    campaign.status === "rescued" ||
    campaign.raisedAmount >= campaign.goalAmount
  ) {
    return {
      error: "This campaign has already been 100% rescued.",
      status: 400 as const,
    };
  }

  const existingClaims = await db
    .select()
    .from(seatClaimsTable)
    .where(eq(seatClaimsTable.campaignId, campaignId));
  const claimedSet = new Set(existingClaims.map((c) => c.seatNumber));

  const openSeats: number[] = [];
  for (let i = 1; i <= campaign.totalSeats; i++) {
    if (!claimedSet.has(i)) {
      openSeats.push(i);
    }
  }

  const remainingAmount = Math.max(0, campaign.goalAmount - campaign.raisedAmount);
  const trimmedName = (input.donorName ?? "").trim().slice(0, 40);
  const isAnonymous = Boolean(input.isAnonymous || !trimmedName);
  const donorDisplayName = isAnonymous ? "Anonymous" : trimmedName;
  const initials = computeInitials(donorDisplayName, isAnonymous);
  const duaMessage =
    input.duaMessage && input.duaMessage.trim()
      ? input.duaMessage.trim().slice(0, 140)
      : "Closing the final mile — may Allah accept and unlock the full goal.";

  const isSelfReported = input.paymentMethod === "self_reported_launchgood";

  let transactionId: string;
  let paymentProvider: string;
  let paymentMode:
    | "paygood_sandbox_api"
    | "paygood_sandbox_modal"
    | "self_reported_launchgood";
  let cardLast4: string | null = null;
  let receiptStatus: "verified" | "self_reported" = "verified";

  if (isSelfReported) {
    transactionId = `LG-SOLO-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
    paymentProvider = "LaunchGood (Self-Reported Solo Finisher)";
    paymentMode = "self_reported_launchgood";
    receiptStatus = "self_reported";
  } else {
    const pg = await processPayGoodSandboxPayment({
      amount: remainingAmount,
      campaignId: campaign.id,
      campaignTitle: campaign.title,
      donorDisplayName,
      cardLast4: input.cardLast4 ?? null,
    });
    transactionId = pg.transactionId;
    paymentProvider = pg.paymentProvider;
    paymentMode = pg.paymentMode;
    cardLast4 = pg.cardLast4;
  }

  const perSeatAmount =
    openSeats.length > 0
      ? Math.round(remainingAmount / openSeats.length)
      : remainingAmount;

  for (const seatNumber of openSeats) {
    await db.insert(seatClaimsTable).values({
      campaignId: campaign.id,
      seatNumber,
      donorName: donorDisplayName,
      donorInitials: initials,
      isAnonymous,
      amount: perSeatAmount,
      duaMessage,
      claimType: "solo_finisher",
      transactionId,
    });
  }

  const [receiptRow] = await db
    .insert(receiptsTable)
    .values({
      transactionId,
      campaignId: campaign.id,
      campaignTitle: campaign.title,
      donorDisplayName,
      amount: remainingAmount,
      seatsClaimed: Math.max(1, openSeats.length),
      givingTag: campaign.isZakatVerified ? "Zakat-Verified" : "Sadaqah",
      paymentProvider,
      paymentMode,
      status: receiptStatus,
      cardLast4,
    })
    .returning();

  await db
    .update(campaignsTable)
    .set({
      raisedAmount: campaign.goalAmount,
      status: "rescued",
      rescuedAt: new Date(),
    })
    .where(eq(campaignsTable.id, campaign.id));

  const campaignDetail = await getCampaignDetailData(campaign.id);
  return {
    data: {
      campaignDetail: campaignDetail!,
      receipt: formatReceiptRow(receiptRow),
      rescued: true,
    },
  };
}

export async function executeJudgeDemoAction(
  campaignId: string,
  action: "add_friend_claim" | "fill_to_95" | "reset_campaign",
) {
  await ensureSeeded();

  const [campaign] = await db
    .select()
    .from(campaignsTable)
    .where(eq(campaignsTable.id, campaignId));

  if (!campaign) {
    return null;
  }

  if (action === "reset_campaign") {
    await resetCampaignToSeed(campaignId);
    return getCampaignDetailData(campaignId);
  }

  const existingClaims = await db
    .select()
    .from(seatClaimsTable)
    .where(eq(seatClaimsTable.campaignId, campaignId));
  const claimedSet = new Set(existingClaims.map((c) => c.seatNumber));

  const openSeats: number[] = [];
  for (let i = 1; i <= campaign.totalSeats; i++) {
    if (!claimedSet.has(i)) {
      openSeats.push(i);
    }
  }

  if (openSeats.length === 0) {
    return getCampaignDetailData(campaignId);
  }

  if (action === "add_friend_claim") {
    const nextSeat = openSeats[0];
    const friend = JUDGE_FRIENDS[existingClaims.length % JUDGE_FRIENDS.length];
    const txId = `PG-SBX-FRIEND-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;

    await db.insert(seatClaimsTable).values({
      campaignId: campaign.id,
      seatNumber: nextSeat,
      donorName: friend.isAnonymous ? "Anonymous" : friend.name,
      donorInitials: computeInitials(friend.name, friend.isAnonymous),
      isAnonymous: friend.isAnonymous,
      amount: campaign.seatPrice,
      duaMessage: friend.dua,
      claimType: "squad_seat",
      transactionId: txId,
    });

    const newRaised = Math.min(
      campaign.goalAmount,
      campaign.raisedAmount + campaign.seatPrice,
    );
    const rescued =
      newRaised >= campaign.goalAmount || openSeats.length === 1;

    if (rescued) {
      await db.insert(receiptsTable).values({
        transactionId: txId,
        campaignId: campaign.id,
        campaignTitle: campaign.title,
        donorDisplayName: friend.isAnonymous ? "Anonymous" : friend.name,
        amount: campaign.seatPrice,
        seatsClaimed: 1,
        givingTag: campaign.isZakatVerified ? "Zakat-Verified" : "Sadaqah",
        paymentProvider: "PayGood Sandbox Checkout",
        paymentMode: "paygood_sandbox_modal",
        status: "verified",
        cardLast4: "4242",
      });
    }

    await db
      .update(campaignsTable)
      .set({
        raisedAmount: rescued ? campaign.goalAmount : newRaised,
        status: rescued ? "rescued" : "active",
        rescuedAt: rescued ? new Date() : null,
      })
      .where(eq(campaignsTable.id, campaign.id));

    return getCampaignDetailData(campaignId);
  }

  // fill_to_95: fill open seats up to ~95% funded, leaving at least 2 open seats (or 1 if <= 2 remain)
  const targetRaised = Math.floor(campaign.goalAmount * 0.95);
  const dollarsNeeded = Math.max(0, targetRaised - campaign.raisedAmount);
  const maxSeatsToFill = Math.max(0, openSeats.length - 2);
  let seatsToFill = Math.min(
    maxSeatsToFill,
    Math.ceil(dollarsNeeded / campaign.seatPrice),
  );
  // If already >= 95% and more than 1 seat remains, fill down to 1 seat left so judge can close it
  if (seatsToFill === 0 && openSeats.length > 1) {
    seatsToFill = openSeats.length - 1;
  }

  if (seatsToFill > 0) {
    const seatsSlice = openSeats.slice(0, seatsToFill);
    for (let idx = 0; idx < seatsSlice.length; idx++) {
      const seatNum = seatsSlice[idx];
      const friend =
        JUDGE_FRIENDS[(existingClaims.length + idx) % JUDGE_FRIENDS.length];
      await db.insert(seatClaimsTable).values({
        campaignId: campaign.id,
        seatNumber: seatNum,
        donorName: friend.isAnonymous ? "Anonymous" : friend.name,
        donorInitials: computeInitials(friend.name, friend.isAnonymous),
        isAnonymous: friend.isAnonymous,
        amount: campaign.seatPrice,
        duaMessage: idx === seatsSlice.length - 1 ? friend.dua : null,
        claimType: "squad_seat",
        transactionId: `PG-SBX-FILL-${seatNum}-${crypto.randomBytes(2).toString("hex").toUpperCase()}`,
      });
    }

    const addedAmount = seatsSlice.length * campaign.seatPrice;
    const newRaised = Math.min(
      campaign.goalAmount - campaign.seatPrice,
      campaign.raisedAmount + addedAmount,
    );

    await db
      .update(campaignsTable)
      .set({
        raisedAmount: newRaised,
      })
      .where(eq(campaignsTable.id, campaign.id));
  }

  return getCampaignDetailData(campaignId);
}

export async function getCampaignZakatProof(campaignId: string) {
  await ensureSeeded();

  const [campaign] = await db
    .select()
    .from(campaignsTable)
    .where(eq(campaignsTable.id, campaignId));

  if (!campaign) {
    return null;
  }

  const proof = await fetchQafZakatProof({
    campaignTitle: campaign.title,
    category: campaign.category,
    zakatCategory: campaign.zakatCategory,
  });

  return {
    campaignId: campaign.id,
    campaignTitle: campaign.title,
    isZakatVerified: campaign.isZakatVerified,
    ...proof,
  };
}

export async function getCampaignCelebrationData(campaignId: string) {
  const detail = await getCampaignDetailData(campaignId);
  if (!detail || detail.campaign.status !== "rescued") {
    return null;
  }

  let receipt = detail.latestReceipt;
  if (!receipt) {
    const fallbackTx = `PG-SBX-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
    receipt = {
      transactionId: fallbackTx,
      campaignId: detail.campaign.id,
      campaignTitle: detail.campaign.title,
      donorDisplayName: "Last Mile Squad",
      amount: detail.campaign.seatPrice,
      seatsClaimed: detail.campaign.claimedSeatsCount,
      givingTag: detail.campaign.isZakatVerified ? "Zakat-Verified" : "Sadaqah",
      paymentProvider: "PayGood Sandbox Checkout",
      paymentMode: "paygood_sandbox_modal",
      status: "verified",
      timestampIso: detail.campaign.rescuedAt ?? new Date().toISOString(),
      cardLast4: "4242",
    };
  }

  const uniqueNames = Array.from(
    new Set(
      detail.seats
        .filter((s) => s.status === "claimed" && s.donorName)
        .map((s) => (s.isAnonymous ? "Anonymous" : s.donorName!)),
    ),
  );

  const unlockedAmount = detail.campaign.goalAmount;
  const shareText = `We just rescued "${detail.campaign.title}" on Last Mile! $${unlockedAmount.toLocaleString()} in All-or-Nothing Ramadan funding is now 100% UNLOCKED. #BuildGood #LastMile`;

  return {
    campaign: detail.campaign,
    receipt,
    squadFinisherSummary: {
      totalFinishers: Math.max(1, uniqueNames.length),
      finisherNames: uniqueNames.slice(0, 12),
      totalSeatsClosed: detail.campaign.claimedSeatsCount,
      unlockedAmount,
      rescueDurationLabel: "Closed ahead of deadline",
      shareText,
    },
  };
}

export async function sponsorRescuePoolAction(input: {
  amount: number;
  donorName?: string;
  isAnonymous?: boolean;
  cardLast4?: string | null;
}) {
  return paygoodCheckoutAction({
    amount: input.amount,
    campaignId: "rescue-pool",
    campaignTitle: "Last Mile Rescue Pool",
    donorName: input.donorName,
    isAnonymous: input.isAnonymous,
    seatsClaimed: 1,
    givingTag: "Rescue Pool",
    cardLast4: input.cardLast4,
  });
}

export async function paygoodCheckoutAction(input: {
  amount: number;
  campaignId: string;
  campaignTitle?: string;
  donorName?: string;
  isAnonymous?: boolean;
  seatsClaimed?: number;
  givingTag?: "Zakat-Verified" | "Sadaqah" | "Rescue Pool";
  cardLast4?: string | null;
}) {
  const trimmedName = (input.donorName ?? "").trim().slice(0, 40);
  const isAnonymous = Boolean(input.isAnonymous || !trimmedName);
  const donorDisplayName = isAnonymous ? "Anonymous" : trimmedName;
  const title = input.campaignTitle?.trim() || "Last Mile Rescue Pool";
  const givingTag = input.givingTag ?? "Rescue Pool";

  const pg = await processPayGoodSandboxPayment({
    amount: input.amount,
    campaignId: input.campaignId,
    campaignTitle: title,
    donorDisplayName,
    cardLast4: input.cardLast4 ?? null,
  });

  const [receiptRow] = await db
    .insert(receiptsTable)
    .values({
      transactionId: pg.transactionId,
      campaignId: input.campaignId,
      campaignTitle: title,
      donorDisplayName,
      amount: Math.round(input.amount),
      seatsClaimed: input.seatsClaimed ?? 1,
      givingTag,
      paymentProvider: pg.paymentProvider,
      paymentMode: pg.paymentMode,
      status: "verified",
      cardLast4: pg.cardLast4,
    })
    .returning();

  return formatReceiptRow(receiptRow);
}
