import type { VercelRequest, VercelResponse } from "@vercel/node";
import { handleContact } from "../server/contact.js";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  await handleContact(req, res);
}
