import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import categoriesRouter from "./categories";
import workersRouter from "./workers";
import servicesRouter from "./services";
import reviewsRouter from "./reviews";
import messagesRouter from "./messages";
import favoritesRouter from "./favorites";
import miscRouter from "./misc";
import adminRouter from "./admin";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(categoriesRouter);
router.use(workersRouter);
router.use(servicesRouter);
router.use(reviewsRouter);
router.use(messagesRouter);
router.use(favoritesRouter);
router.use(miscRouter);
router.use(adminRouter);

export default router;
