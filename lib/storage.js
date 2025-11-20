import fs from "fs/promises";
import path from "path";

const storageDir = path.join(process.cwd(), "storage");
const ordersFile = path.join(storageDir, "orders.json");
const buyersFile = path.join(storageDir, "buyer_logs.json");

async function ensureStorage() {
  try {
    await fs.mkdir(storageDir, { recursive: true });
  } catch {}
  for (const file of [ordersFile, buyersFile]) {
    try {
      await fs.access(file);
    } catch {
      await fs.writeFile(file, "[]", "utf-8");
    }
  }
}

async function readJson(filePath) {
  await ensureStorage();
  const raw = await fs.readFile(filePath, "utf-8");
  try {
    return JSON.parse(raw || "[]");
  } catch {
    return [];
  }
}

async function writeJson(filePath, data) {
  const json = JSON.stringify(data, null, 2);
  await fs.writeFile(filePath, json, "utf-8");
}

export async function appendOrder(order) {
  const list = await readJson(ordersFile);
  const withId = {
    id: list.length ? list[list.length - 1].id + 1 : 1,
    ...order,
  };
  list.push(withId);
  await writeJson(ordersFile, list);
  return withId;
}

export async function appendBuyerLog(log) {
  const list = await readJson(buyersFile);
  const withId = {
    id: list.length ? list[list.length - 1].id + 1 : 1,
    ...log,
  };
  list.push(withId);
  await writeJson(buyersFile, list);
  return withId;
}

export async function getAllOrders() {
  return await readJson(ordersFile);
}

export async function getAllBuyerLogs() {
  return await readJson(buyersFile);
}

const cartsFile = path.join(storageDir, "carts.json");

export async function readCarts() {
  await ensureStorage();
  try {
    const raw = await fs.readFile(cartsFile, "utf-8");
    return JSON.parse(raw || "[]");
  } catch {
    await fs.writeFile(cartsFile, "[]", "utf-8");
    return [];
  }
}

export async function writeCarts(data) {
  const json = JSON.stringify(data, null, 2);
  await fs.writeFile(cartsFile, json, "utf-8");
}

export async function getCartByUserId(userId) {
  if (!userId) return [];
  const list = await readCarts();
  const found = list.find((c) => c.userId === Number(userId));
  return found ? found.items : [];
}

export async function upsertCartItem(userId, item) {
  if (!userId) throw new Error("userId required");
  const list = await readCarts();
  let cart = list.find((c) => c.userId === Number(userId));
  if (!cart) {
    cart = { userId: Number(userId), items: [] };
    list.push(cart);
  }
  const existing = cart.items.find((it) => Number(it.productId) === Number(item.productId));
  if (existing) {
    existing.quantity = Number(item.quantity) || existing.quantity + 1;
  } else {
    cart.items.push({ productId: Number(item.productId), quantity: Number(item.quantity) || 1 });
  }
  await writeCarts(list);
  return cart.items;
}

export async function removeCartItem(userId, productId) {
  if (!userId) throw new Error("userId required");
  const list = await readCarts();
  const cart = list.find((c) => c.userId === Number(userId));
  if (!cart) return [];
  cart.items = cart.items.filter((it) => Number(it.productId) !== Number(productId));
  await writeCarts(list);
  return cart.items;
}

export async function clearCart(userId) {
  if (!userId) throw new Error("userId required");
  const list = await readCarts();
  const cart = list.find((c) => c.userId === Number(userId));
  if (!cart) return [];
  cart.items = [];
  await writeCarts(list);
  return cart.items;
}


