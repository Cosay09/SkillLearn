import * as notificationService from "../services/notificationService.js";
import { parseId } from "../utils/parseId.js";

export async function list(req, res) {
  res.json(await notificationService.list(req.userId));
}

export async function readAll(req, res) {
  await notificationService.markAllRead(req.userId);
  res.json({ ok: true });
}

export async function readOne(req, res) {
  await notificationService.markRead(req.userId, parseId(req.params.id));
  res.json({ ok: true });
}