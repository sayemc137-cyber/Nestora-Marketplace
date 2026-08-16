import { Router, type IRouter } from "express";
import { requireWorkspace, type WorkspaceRequest } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/auth/workspace", requireWorkspace, (req, res): void => {
  const workspace = (req as WorkspaceRequest).workspace;
  if (!workspace) {
    res.status(403).json({ error: "No company or agent workspace is assigned" });
    return;
  }

  res.json({
    userId: workspace.userId,
    role: workspace.role,
    company: workspace.company
      ? {
          id: workspace.company.id,
          name: workspace.company.name,
          slug: workspace.company.slug,
          verified: workspace.company.verified,
        }
      : null,
    agent: workspace.agent
      ? {
          id: workspace.agent.id,
          name: workspace.agent.name,
          companyId: workspace.agent.companyId ?? null,
        }
      : null,
  });
});

export default router;