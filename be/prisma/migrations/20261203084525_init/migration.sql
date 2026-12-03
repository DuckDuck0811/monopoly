-- CreateTable
CREATE TABLE "BoardTile" (
    "id" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "shortName" TEXT,
    "subtitle" TEXT,
    "kind" TEXT NOT NULL,
    "region" TEXT,
    "price" INTEGER,
    "owner" TEXT,
    "row" INTEGER NOT NULL,
    "column" INTEGER NOT NULL,
    "description" TEXT,
    "landmark" TEXT,
    "specialty" TEXT,
    "effect" TEXT,
    "rentLevels" JSONB,

    CONSTRAINT "BoardTile_pkey" PRIMARY KEY ("id")
);
