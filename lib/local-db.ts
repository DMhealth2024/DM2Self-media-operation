import { mkdir, readFile, rename, writeFile } from "fs/promises";
import path from "path";

type LocalDb = Record<string, unknown>;

const dbDir = path.join(process.cwd(), ".data");
const dbPath = path.join(dbDir, "content-growth-console.json");
let writeQueue = Promise.resolve();

export function isValidDbKey(key: unknown): key is string {
  return typeof key === "string" && /^og-[a-z0-9-]+-v\d+$/i.test(key);
}

async function ensureDbDir() {
  await mkdir(dbDir, { recursive: true });
}

export async function readLocalDb(): Promise<LocalDb> {
  try {
    const content = await readFile(dbPath, "utf8");
    const parsed = JSON.parse(content) as LocalDb;
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "ENOENT") {
      return {};
    }
    throw error;
  }
}

async function writeLocalDb(db: LocalDb) {
  await ensureDbDir();
  const tempDbPath = path.join(dbDir, `content-growth-console.${process.pid}.${Date.now()}.${Math.random().toString(36).slice(2)}.tmp.json`);
  await writeFile(tempDbPath, `${JSON.stringify(db, null, 2)}\n`, "utf8");
  await rename(tempDbPath, dbPath);
}

export async function getDbValue(key: string) {
  const db = await readLocalDb();
  return { exists: Object.prototype.hasOwnProperty.call(db, key), value: db[key] };
}

export async function setDbValue(key: string, value: unknown) {
  const operation = writeQueue.then(async () => {
    const db = await readLocalDb();
    db[key] = value;
    await writeLocalDb(db);
    return db[key];
  });
  writeQueue = operation.then(() => undefined, () => undefined);
  return operation;
}
