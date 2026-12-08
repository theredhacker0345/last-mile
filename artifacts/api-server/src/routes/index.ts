import { Router, type IRouter } from "express";
import healthRouter from "./health";
import lastMileRouter from "./lastMile";

const router: IRouter = Router();

router.use(healthRouter);
router.use(lastMileRouter);

export default router;
