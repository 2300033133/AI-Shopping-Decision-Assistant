// ============================================================
// ShopWise AI — Product Routes
// ============================================================
import { Router, Request, Response } from 'express';
import { prisma } from '../index.js';
import { aggregatePrices } from '../services/priceAggregator.js';

export const productRoutes = Router();

// ─── GET /api/v1/products — Paginated, filtered, sorted ───
productRoutes.get('/', async (req: Request, res: Response) => {
  try {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 24));
    const skip = (page - 1) * limit;

    const {
      category,
      minPrice,
      maxPrice,
      minRating,
      brand,
      sort,
      q,
      inStock,
    } = req.query;

    // Build where clause
    const where: Record<string, unknown> = {};

    if (category && category !== 'all') {
      // Support both category slug and ID
      const cat = await prisma.category.findFirst({
        where: {
          OR: [
            { slug: category as string },
            { id: category as string },
          ],
        },
        include: { children: { select: { id: true } } },
      });
      if (cat) {
        // Include products from this category AND all child categories
        const categoryIds = [cat.id, ...cat.children.map(c => c.id)];
        where.categoryId = { in: categoryIds };
      }
    }

    if (minPrice || maxPrice) {
      where.lowestPrice = {};
      if (minPrice) (where.lowestPrice as Record<string, number>).gte = parseFloat(minPrice as string);
      if (maxPrice) (where.lowestPrice as Record<string, number>).lte = parseFloat(maxPrice as string);
    }

    if (minRating) {
      where.avgRating = { gte: parseFloat(minRating as string) };
    }

    if (brand) {
      const brands = (brand as string).split(',').map(b => b.trim());
      where.brand = { in: brands };
    }

    if (q) {
      const searchTerm = (q as string).toLowerCase();
      where.OR = [
        { name: { contains: searchTerm } },
        { brand: { contains: searchTerm } },
        { description: { contains: searchTerm } },
        { tags: { contains: searchTerm } },
      ];
    }

    // Build orderBy
    let orderBy: Record<string, string> = { avgRating: 'desc' };
    switch (sort) {
      case 'price-low':
        orderBy = { lowestPrice: 'asc' };
        break;
      case 'price-high':
        orderBy = { lowestPrice: 'desc' };
        break;
      case 'rating':
        orderBy = { avgRating: 'desc' };
        break;
      case 'newest':
        orderBy = { createdAt: 'desc' };
        break;
      case 'reviews':
        orderBy = { reviewCount: 'desc' };
        break;
      default:
        orderBy = { reviewCount: 'desc' };
    }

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
        orderBy: orderBy as any,
        skip,
        take: limit,
      }),
      prisma.product.count({ where: where as any }),
    ]);

    // Parse JSON fields and aggregate prices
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
    console.error('Error fetching products:', error);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

// ─── GET /api/v1/products/brands — Distinct brands ────────
productRoutes.get('/brands', async (req: Request, res: Response) => {
  try {
    const { category } = req.query;
    const where: Record<string, unknown> = {};

    if (category && category !== 'all') {
      const cat = await prisma.category.findFirst({
        where: { slug: category as string },
        include: { children: { select: { id: true } } },
      });
      if (cat) {
        where.categoryId = { in: [cat.id, ...cat.children.map(c => c.id)] };
      }
    }

    const products = await prisma.product.findMany({
      where: where as any,
      select: { brand: true },
      distinct: ['brand'],
      orderBy: { brand: 'asc' },
    });

    res.json(products.map(p => p.brand));
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch brands' });
  }
});

// ─── GET /api/v1/products/:id — Single product with listings
productRoutes.get('/:id', async (req: Request, res: Response) => {
  try {
    const product = await prisma.product.findFirst({
      where: {
        OR: [
          { id: req.params.id },
          { slug: req.params.id },
        ],
      },
      include: {
        category: true,
        listings: {
          include: { merchant: true },
          orderBy: { price: 'asc' },
        },
      },
    });

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    const parsed = {
      ...product,
      specs: JSON.parse(product.specs),
      pros: JSON.parse(product.pros),
      cons: JSON.parse(product.cons),
      tags: JSON.parse(product.tags),
      images: product.images ? JSON.parse(product.images) : [],
      priceComparison: aggregatePrices(product.listings),
    };

    res.json(parsed);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch product' });
  }
});
