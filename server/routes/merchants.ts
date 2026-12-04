// ============================================================
// ShopWise AI — Merchant Routes
// ============================================================
import { Router, Request, Response } from 'express';
import { prisma } from '../index.js';

export const merchantRoutes = Router();

// ─── GET /api/v1/merchants — List all merchants ──────────
merchantRoutes.get('/', async (_req: Request, res: Response) => {
  try {
    const merchants = await prisma.merchant.findMany({
      include: { _count: { select: { listings: true } } },
      orderBy: { name: 'asc' },
    });

    res.json(merchants.map(m => ({
      ...m,
      listingCount: m._count.listings,
    })));
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch merchants' });
  }
});
