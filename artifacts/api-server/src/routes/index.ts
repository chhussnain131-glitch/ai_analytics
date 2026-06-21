import { Router, type IRouter } from "express";
import healthRouter from "./health";
import footfallRouter from "./footfall";

const router: IRouter = Router();

router.use(healthRouter);
router.use(footfallRouter);

export default router;
