require('dotenv').config();

const express = require('express');
const { PrismaClient } = require('@prisma/client');

const app = express();
const port = process.env.PORT || 3000;
const prisma = new PrismaClient();

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.get('/api/board/tiles', async (req, res) => {
  const tiles = await prisma.boardTile.findMany({
    orderBy: { id: 'asc' },
  });

  if (tiles.length !== 40 || tiles.filter((tile) => tile.kind === 'city').length !== 22) {
    return res.status(503).json({ error: 'Board data is incomplete. Run the database seed.' });
  }

  res.json(tiles);
});

app.use((error, req, res, next) => {
  console.error('API request failed:', error);
  res.status(500).json({ error: 'Unable to load board data.' });
});

app.listen(port, () => {
  console.log(`Backend running at http://localhost:${port}`);
});
