import fs from "fs/promises";
import path from "path";

const storageDir = path.join(process.cwd(), "storage");
const rewardsFile = path.join(storageDir, "rewards.json");

async function ensure() {
  await fs.mkdir(storageDir, { recursive: true });
  try { await fs.access(rewardsFile); } catch { await fs.writeFile(rewardsFile, "[]", "utf-8"); }
}

export async function listRewards() {
  await ensure();
  const raw = await fs.readFile(rewardsFile, "utf-8");
  try { return JSON.parse(raw || "[]"); } catch { return []; }
}

export async function setRewards(data) {
  await ensure();
  await fs.writeFile(rewardsFile, JSON.stringify(data, null, 2), "utf-8");
}


