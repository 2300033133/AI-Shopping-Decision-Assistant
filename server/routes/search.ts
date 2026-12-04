// ============================================================
// ShopWise AI — Search Routes (Full-text + Autocomplete)
// ============================================================
import { Router, Request, Response } from 'express';
import { prisma } from '../index.js';
import { aggregatePrices } from '../services/priceAggregator.js';

export const searchRoutes = Router();

// ─── GET /api/v1/search?q=... — Full-text search ─────────
searchRoutes.get('/', async (req: Request, res: Response) => {
  try {
    const q = (req.query.q as string || '').trim().toLowerCase();
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.min(50, parseInt(req.query.limit as string) || 24);
    const skip = (page - 1) * limit;

    if (!q) {
      return res.json({ products: [], pagination: { page, limit, totalCount: 0, totalPages: 0, hasMore: false } });
    }

    // Search across name, brand, description, tags
    const where = {
      OR: [
        { name: { contains: q } },
        { brand: { contains: q } },
        { description: { contains: q } },
        { tags: { contains: q } },
      ],
    };

    const [products, totalCount] = await Promise.all([
      prisma.product.findMany({
        where: where as any,
        include: {
          category: { select: { name: true, slug: true } },
          listings: {
            include: { merchant: true },
            orderBy: { price: 'asc' },
          },
        },
        orderBy: { reviewCount: 'desc' },
        skip,
        take: limit,
      }),
      prisma.product.count({ where: where as any }),
    ]);

    const parsed = products.map(p => ({
      ...p,
      specs: JSON.parse(p.specs),
      pros: JSON.parse(p.pros),
      cons: JSON.parse(p.cons),
      tags: JSON.parse(p.tags),
      images: p.images ? JSON.parse(p.images) : [],
      priceComparison: aggregatePrices(p.listings),
    }));

    res.json({
      products: parsed,
      pagination: {
        page,
        limit,
        totalCount,
        totalPages: Math.ceil(totalCount / limit),
        hasMore: skip + limit < totalCount,
      },
    });
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({ error: 'Search failed' });
  }
});

// ─── GET /api/v1/search/suggest?q=... — Autocomplete ─────
searchRoutes.get('/suggest', async (req: Request, res: Response) => {
  try {
    const q = (req.query.q as string || '').trim().toLowerCase();

    if (!q || q.length < 2) {
      return res.json([]);
    }

    // Product name suggestions
    const products = await prisma.product.findMany({
      where: {
        OR: [
          { name: { contains: q } },
          { brand: { contains: q } },
        ],
      },
      select: {
        id: true,
        name: true,
        brand: true,
        lowestPrice: true,
        image: true,
        category: { select: { name: true, slug: true } },
      },
      take: 6,
      orderBy: { reviewCount: 'desc' },
    });

    // Category suggestions
    const categories = await prisma.category.findMany({
      where: { name: { contains: q } },
      select: { name: true, slug: true, icon: true },
      take: 3,
    });

    res.json({
      products: products.map(p => ({
        type: 'product' as const,
        id: p.id,
        name: p.name,
        brand: p.brand,
        price: p.lowestPrice,
        image: p.image,
        category: p.category.name,
        categorySlug: p.category.slug,
      })),
      categories: categories.map(c => ({
        type: 'category' as const,
        name: c.name,
        slug: c.slug,
        icon: c.icon,
      })),
    });
  } catch (error) {
    res.status(500).json({ error: 'Suggest failed' });
  }
});
