// ============================================================
// ShopWise AI — Express API Server
// ============================================================
import express from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';
import { productRoutes } from './routes/products.js';
import { categoryRoutes } from './routes/categories.js';
import { searchRoutes } from './routes/search.js';
import { merchantRoutes } from './routes/merchants.js';

export const prisma = new PrismaClient();
const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

// ─── Routes ────────────────────────────────────────────────
app.use('/api/v1/products', productRoutes);
app.use('/api/v1/categories', categoryRoutes);
app.use('/api/v1/search', searchRoutes);
app.use('/api/v1/merchants', merchantRoutes);

// ─── Health Check ──────────────────────────────────────────
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ─── Start ─────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n  🚀 ShopWise API server running at http://localhost:${PORT}`);
  console.log(`  📦 Endpoints:`);
  console.log(`     GET /api/v1/products`);
  console.log(`     GET /api/v1/categories`);
  console.log(`     GET /api/v1/search?q=...`);
  console.log(`     GET /api/v1/merchants\n`);
});

process.on('SIGINT', async () => {
  await prisma.$disconnect();
  process.exit(0);
});
