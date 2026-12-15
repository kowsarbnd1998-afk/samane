import pg from "pg";

const { Pool } = pg;
let pool;
function db() {
  const connectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.DATABASE_URL_UNPOOLED || process.env.POSTGRES_URL_NON_POOLING;
  if (!connectionString) throw new Error("database-not-configured");
  if (!pool) pool = new Pool({ connectionString, max: 2, ssl: /localhost|127\\.0\\.0\\.1/.test(connectionString) ? false : { rejectUnauthorized: false } });
  return pool;
}

export default async function handler(req, res) {
  res.setHeader("cache-control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ error: "method-not-allowed" });
  try {
    const body = req.body && typeof req.body === "object" ? req.body : {};
    const id = Number(body.id);
    const author = String(body.author || "");
    const isManager = String(body.role || "") === "manager";
    if (!id || (!author && !isManager)) return res.status(400).json({ error: "invalid" });
    if (isManager) await db().query("DELETE FROM messages WHERE id = $1", [id]);
    else await db().query("DELETE FROM messages WHERE id = $1 AND author = $2", [id, author]);
    return res.status(200).json({ ok: true });
  } catch (error) {
    return res.status(500).json({ error: "server-error", message: String(error && error.message) });
  }
}
