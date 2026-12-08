import { Router, type IRouter } from "express";
import { postRateLimiter } from "../middlewares/rateLimit";
import {
  GetRescueRadarResponse,
  GetCampaignDetailParams,
  GetCampaignDetailResponse,
  ClaimSquadSeatsParams,
  ClaimSquadSeatsBody,
  ClaimSquadSeatsResponse,
  SoloFinishCampaignParams,
  SoloFinishCampaignBody,
  SoloFinishCampaignResponse,
  GetZakatProofParams,
  GetZakatProofResponse,
  RunJudgeDemoActionParams,
  RunJudgeDemoActionBody,
  RunJudgeDemoActionResponse,
  GetCampaignReceiptParams,
  GetCampaignReceiptResponse,
  SponsorRescuePoolBody,
  SponsorRescuePoolResponse,
  PaygoodCheckoutBody,
  PaygoodCheckoutResponse,
} from "@workspace/api-zod";
import {
  claimCampaignSeats,
  executeJudgeDemoAction,
  getCampaignCelebrationData,
  getCampaignDetailData,
  getCampaignZakatProof,
  getRescueRadarData,
  paygoodCheckoutAction,
  soloFinishCampaignAction,
  sponsorRescuePoolAction,
} from "../lib/campaignService";

const router: IRouter = Router();
const MAX_CAMPAIGN_ID_LENGTH = 128;
const MAX_PAYMENT_AMOUNT = 100_000;

function isValidCampaignId(id: string): boolean {
  return (
    id.length > 0 &&
    id.length <= MAX_CAMPAIGN_ID_LENGTH &&
    id.trim() === id &&
    !/[\u0000-\u001f\u007f]/.test(id)
  );
}

function isValidPaymentAmount(amount: number): boolean {
  return (
    Number.isSafeInteger(amount) &&
    amount >= 1 &&
    amount <= MAX_PAYMENT_AMOUNT
  );
}

function hasSafeOptionalText(
  value: string | null | undefined,
  maxLength: number,
): boolean {
  return value == null || value.length <= maxLength;
}

function isValidCardLast4(value: string | null | undefined): boolean {
  return value == null || /^\d{4}$/.test(value);
}

router.get("/radar", async (req, res): Promise<void> => {
  req.log.info("Fetching Rescue Radar");
  const data = await getRescueRadarData();
  res.json(GetRescueRadarResponse.parse(data));
});

router.get("/campaigns/:id", async (req, res): Promise<void> => {
  const params = GetCampaignDetailParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  if (!isValidCampaignId(params.data.id)) {
    res.status(400).json({ error: "Invalid campaign ID" });
    return;
  }

  const detail = await getCampaignDetailData(params.data.id);
  if (!detail) {
    res.status(404).json({ error: "Campaign not found" });
    return;
  }

  res.json(GetCampaignDetailResponse.parse(detail));
});

router.post("/campaigns/:id/claim", postRateLimiter, async (req, res): Promise<void> => {
  const params = ClaimSquadSeatsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  if (!isValidCampaignId(params.data.id)) {
    res.status(400).json({ error: "Invalid campaign ID" });
    return;
  }

  const body =
    req.body && typeof req.body === "object" && "duaNote" in req.body && !("duaMessage" in req.body)
      ? { ...req.body, duaMessage: req.body.duaNote }
      : req.body;

  const parsed = ClaimSquadSeatsBody.safeParse(body);
  if (!parsed.success) {
    req.log.warn({ errors: parsed.error.message }, "Invalid claim seats body");
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  if (
    !hasSafeOptionalText(parsed.data.donorName, 120) ||
    !hasSafeOptionalText(parsed.data.duaMessage, 1_000) ||
    !isValidCardLast4(parsed.data.cardLast4)
  ) {
    res.status(400).json({ error: "Invalid claim seats body" });
    return;
  }

  const result = await claimCampaignSeats(params.data.id, parsed.data);
  if ("error" in result && result.error) {
    res.status(result.status ?? 400).json({ error: result.error });
    return;
  }

  res.json(ClaimSquadSeatsResponse.parse(result.data));
});

router.post("/campaigns/:id/solo-finish", postRateLimiter, async (req, res): Promise<void> => {
  const params = SoloFinishCampaignParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  if (!isValidCampaignId(params.data.id)) {
    res.status(400).json({ error: "Invalid campaign ID" });
    return;
  }

  const body =
    req.body && typeof req.body === "object" && "duaNote" in req.body && !("duaMessage" in req.body)
      ? { ...req.body, duaMessage: req.body.duaNote }
      : req.body;

  const parsed = SoloFinishCampaignBody.safeParse(body ?? {});
  if (!parsed.success) {
    req.log.warn({ errors: parsed.error.message }, "Invalid solo finish body");
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  if (
    !hasSafeOptionalText(parsed.data.donorName, 120) ||
    !hasSafeOptionalText(parsed.data.duaMessage, 1_000) ||
    !isValidCardLast4(parsed.data.cardLast4)
  ) {
    res.status(400).json({ error: "Invalid solo finish body" });
    return;
  }

  const result = await soloFinishCampaignAction(params.data.id, parsed.data);
  if ("error" in result && result.error) {
    res.status(result.status ?? 400).json({ error: result.error });
    return;
  }

  res.json(SoloFinishCampaignResponse.parse(result.data));
});

router.get("/campaigns/:id/zakat-proof", async (req, res): Promise<void> => {
  const params = GetZakatProofParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  if (!isValidCampaignId(params.data.id)) {
    res.status(400).json({ error: "Invalid campaign ID" });
    return;
  }

  const proof = await getCampaignZakatProof(params.data.id);
  if (!proof) {
    res.status(404).json({ error: "Campaign not found" });
    return;
  }

  res.json(GetZakatProofResponse.parse(proof));
});

const handleDemoAction = async (
  req: import("express").Request,
  res: import("express").Response,
): Promise<void> => {
  const params = RunJudgeDemoActionParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  if (!isValidCampaignId(params.data.id)) {
    res.status(400).json({ error: "Invalid campaign ID" });
    return;
  }

  const parsed = RunJudgeDemoActionBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const updated = await executeJudgeDemoAction(
    params.data.id,
    parsed.data.action,
  );
  if (!updated) {
    res.status(404).json({ error: "Campaign not found" });
    return;
  }

  res.json(RunJudgeDemoActionResponse.parse(updated));
};

router.post("/campaigns/:id/demo-action", postRateLimiter, handleDemoAction);
router.post("/campaigns/:id/simulate", postRateLimiter, handleDemoAction);

router.get("/campaigns/:id/receipt", async (req, res): Promise<void> => {
  const params = GetCampaignReceiptParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  if (!isValidCampaignId(params.data.id)) {
    res.status(400).json({ error: "Invalid campaign ID" });
    return;
  }

  const data = await getCampaignCelebrationData(params.data.id);
  if (!data) {
    res.status(404).json({ error: "Campaign not found" });
    return;
  }

  res.json(GetCampaignReceiptResponse.parse(data));
});

router.post("/rescue-pool/sponsor", postRateLimiter, async (req, res): Promise<void> => {
  const parsed = SponsorRescuePoolBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  if (
    !isValidPaymentAmount(parsed.data.amount) ||
    !hasSafeOptionalText(parsed.data.donorName, 120) ||
    !isValidCardLast4(parsed.data.cardLast4)
  ) {
    res.status(400).json({ error: "Invalid sponsorship details" });
    return;
  }

  const receipt = await sponsorRescuePoolAction(parsed.data);
  res.json(SponsorRescuePoolResponse.parse(receipt));
});

router.post("/paygood/checkout", postRateLimiter, async (req, res): Promise<void> => {
  const parsed = PaygoodCheckoutBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  if (
    !isValidPaymentAmount(parsed.data.amount) ||
    !isValidCampaignId(parsed.data.campaignId) ||
    !hasSafeOptionalText(parsed.data.campaignTitle, 200) ||
    !hasSafeOptionalText(parsed.data.donorName, 120) ||
    !isValidCardLast4(parsed.data.cardLast4) ||
    (parsed.data.seatsClaimed !== undefined && parsed.data.seatsClaimed > 1_000)
  ) {
    res.status(400).json({ error: "Invalid checkout details" });
    return;
  }

  req.log.info(
    { campaignId: parsed.data.campaignId, amount: parsed.data.amount },
    "Processing PayGood Sandbox checkout",
  );
  const receipt = await paygoodCheckoutAction(parsed.data);
  res.json(PaygoodCheckoutResponse.parse(receipt));
});

export default router;
