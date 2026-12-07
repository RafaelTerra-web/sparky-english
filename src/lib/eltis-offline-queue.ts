import type { EltisCoachItem } from "./eltis-coach-types";

export type OfflineEltisQueuedAnswer = {
  itemId: string;
  selected: string;
  elapsedSec: number;
  answeredAt: string;
};

const queueKey = (userId: string) => `sparky-eltis-offline-queue:${userId || "anon"}`;

export function readOfflineEltisQueue(userId: string): OfflineEltisQueuedAnswer[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(queueKey(userId));
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as OfflineEltisQueuedAnswer[]) : [];
  } catch {
    return [];
  }
}

export function enqueueOfflineEltisAnswer(
  userId: string,
  item: Pick<EltisCoachItem, "id">,
  selected: string,
  elapsedSec: number,
) {
  if (typeof window === "undefined") return;
  try {
    const cur = readOfflineEltisQueue(userId);
    cur.push({
      itemId: item.id,
      selected,
      elapsedSec,
      answeredAt: new Date().toISOString(),
    });
    window.localStorage.setItem(queueKey(userId), JSON.stringify(cur.slice(-200)));
  } catch {
    /* ignore storage quota errors */
  }
}

export function clearOfflineEltisQueue(userId: string) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(queueKey(userId));
  } catch {
    /* ignore */
  }
}
