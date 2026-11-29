import expressAsyncHandler from "express-async-handler";
import { stats } from "../stats.js"
import prisma from "../db/db.js";
import fs from "fs";
import cacheClear from "../commands/cache_clear.js";

const adminStats = expressAsyncHandler(async (req, res) => {
  const cacheEntries = await prisma.path.count();
  let cacheSize = 0;
  const cacheFiles = await prisma.path.findMany();
  for (const cache of cacheFiles) {
    const fileStats = await fs.statSync(cache.localFilePath);
    cacheSize += fileStats.size;
  }
  const hitRate = ((stats.cacheHits / stats.totalRequests) * 100).toFixed(2);
  res.json({
    hitRate,
    totalRequests: stats.totalRequests,
    cacheEntries,
    cacheSize,
    recentRequests: stats.recentRequests,
  });
});

const adminDelete = expressAsyncHandler(async (req, res) => {
  try {
    console.log("CURRENT BRANCH CODE: PURGE CALLED");
    await cacheClear();
    console.log("BEFORE RESET:", stats);

    stats.cacheHits = 0;
    stats.cacheMisses = 0;
    stats.totalRequests = 0;
    stats.recentRequests = [];
    console.log("AFTER RESET:", stats);
    res.send("Purge Success");

  } catch (error) {
    console.error(error.message);
    res.status(500).send("erooorrrrrrrr")
  }
})

export { adminStats, adminDelete };