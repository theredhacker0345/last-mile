import express, { type Express } from "express";
import cors from "cors";
import pinoHttp from "pino-http";
import router from "./routes";
import { logger } from "./lib/logger";

const app: Express = express();

app.disable("x-powered-by");

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);
app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  res.setHeader("Cross-Origin-Opener-Policy", "same-origin");
  next();
});
const configuredOrigins = process.env["CORS_ALLOWED_ORIGINS"]
  ?.split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);
app.use(
  cors({
    origin:
      configuredOrigins?.includes("*")
        ? "*"
        : configuredOrigins && configuredOrigins.length > 0
          ? (origin, callback) => {
              if (!origin || configuredOrigins.includes(origin)) {
                callback(null, true);
                return;
              }
              callback(null, false);
            }
          : "*",
    credentials: false,
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type"],
    maxAge: 600,
  }),
);
app.use(express.json({ limit: "64kb" }));
app.use(express.urlencoded({ extended: true, limit: "64kb" }));

app.use("/api", router);

app.use((_req, res) => {
  res.status(404).json({ error: "Not found" });
});

app.use(
  (
    error: unknown,
    req: import("express").Request,
    res: import("express").Response,
    _next: import("express").NextFunction,
  ) => {
    const candidate = error as {
      status?: unknown;
      statusCode?: unknown;
      type?: unknown;
    };
    const statusCandidate = candidate?.statusCode ?? candidate?.status;
    const status =
      typeof statusCandidate === "number" &&
      Number.isInteger(statusCandidate) &&
      statusCandidate >= 400 &&
      statusCandidate <= 599
        ? statusCandidate
        : 500;

    // Log only request metadata and a safe error category; raw errors can contain
    // database details, request bodies, provider URLs, or credentials.
    req.log.error(
      {
        status,
        errorType:
          typeof candidate?.type === "string"
            ? candidate.type.slice(0, 64)
            : "internal",
        method: req.method,
        path: req.path,
      },
      "Request failed",
    );

    if (res.headersSent) {
      return;
    }

    const errorMessage =
      status === 413
        ? "Request body too large"
        : status === 400
          ? "Invalid request"
          : status === 404
            ? "Not found"
            : "Internal server error";
    res.status(status).json({ error: errorMessage });
  },
);

export default app;
