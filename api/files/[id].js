// Explicit Vercel route for file retrieval.
// Reuse the shared API handler so database and response behavior stay consistent.
import handler from "../[...path].js";

export default async function fileHandler(req, res) {
  return handler(req, res);
}
