import { Router, type IRouter } from "express";
import healthRouter from "./health";
import locationsRouter from "./locations";
import propertiesRouter from "./properties";
import companiesRouter from "./companies";
import agentsRouter from "./agents";
import developersRouter from "./developers";
import projectsRouter from "./projects";
import statsRouter from "./stats";
import searchRouter from "./search";

const router: IRouter = Router();

router.use(healthRouter);
router.use(locationsRouter);
router.use(propertiesRouter);
router.use(companiesRouter);
router.use(agentsRouter);
router.use(developersRouter);
router.use(projectsRouter);
router.use(statsRouter);
router.use(searchRouter);

export default router;
