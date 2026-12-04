// ============================================================
// ShopWise AI — Category Routes
// ============================================================
import { Router, Request, Response } from 'express';
import { prisma } from '../index.js';

export const categoryRoutes = Router();

// ─── GET /api/v1/categories — Full category tree ──────────
categoryRoutes.get('/', async (_req: Request, res: Response) => {
  try {
    // Fetch all categories with product counts
    const categories = await prisma.category.findMany({
      where: { parentId: null }, // top-level only
      include: {
        children: {
          include: {
            _count: { select: { products: true } },
          },
          orderBy: { sortOrder: 'asc' },
        },
        _count: { select: { products: true } },
      },
      orderBy: { sortOrder: 'asc' },
    });

    // Calculate total counts (parent = sum of children + own)
    const tree = categories.map(cat => ({
      id: cat.id,
      name: cat.name,
      slug: cat.slug,
      icon: cat.icon,
      productCount: cat._count.products + cat.children.reduce((sum, c) => sum + c._count.products, 0),
      children: cat.children.map(child => ({
        id: child.id,
        name: child.name,
        slug: child.slug,
        icon: child.icon,
        productCount: child._count.products,
      })),
    }));

    res.json(tree);
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

// ─── GET /api/v1/categories/:slug — Single category with spec schema
categoryRoutes.get('/:slug', async (req: Request, res: Response) => {
  try {
    const category = await prisma.category.findUnique({
      where: { slug: req.params.slug },
      include: {
        children: {
          include: { _count: { select: { products: true } } },
        },
        _count: { select: { products: true } },
      },
    });

    if (!category) {
      return res.status(404).json({ error: 'Category not found' });
    }

    res.json({
      ...category,
      specSchema: category.specSchema ? JSON.parse(category.specSchema) : null,
      productCount: category._count.products,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch category' });
  }
});
