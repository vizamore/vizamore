import type { PrismaClient } from "./generated/prisma/client";

export const SETTING_DEFAULTS = {
  /** Where new-lead alerts go. Empty disables alerts. */
  "leads.alertEmail": "sales@vizamore.com" as string,
  /** Round-robin new leads across active sales staff with portal access. */
  "leads.roundRobin": false as boolean,
  /** Last employee id that received a round-robin lead. */
  "leads.roundRobinCursor": "" as string,
  /** Email customers when their enquiry status changes. */
  "leads.notifyCustomerOnStatus": true as boolean,
} as const;

export type SettingKey = keyof typeof SETTING_DEFAULTS;

export async function getSetting<K extends SettingKey>(db: PrismaClient, key: K): Promise<(typeof SETTING_DEFAULTS)[K]> {
  const row = await db.setting.findUnique({ where: { key } });
  return (row?.value as (typeof SETTING_DEFAULTS)[K] | undefined) ?? SETTING_DEFAULTS[key];
}

export async function setSetting<K extends SettingKey>(db: PrismaClient, key: K, value: (typeof SETTING_DEFAULTS)[K]) {
  await db.setting.upsert({ where: { key }, create: { key, value }, update: { value } });
}
