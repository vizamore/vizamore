import type { Metadata } from "next";
import { prisma, getSetting } from "@vizamore/db";
import { requirePerm } from "@/lib/auth";
import { PageHeader } from "@/components/page-header";
import { PortalSettingsForm } from "./form";

export const metadata: Metadata = { title: "Portal settings" };

export default async function PortalSettings() {
  await requirePerm("settings.manage");
  const [alertEmail, roundRobin, notify] = await Promise.all([
    getSetting(prisma, "leads.alertEmail"),
    getSetting(prisma, "leads.roundRobin"),
    getSetting(prisma, "leads.notifyCustomerOnStatus"),
  ]);
  return (
    <>
      <PageHeader title="Portal settings" description="How new enquiries are announced and shared out." />
      <PortalSettingsForm initial={{ alertEmail, roundRobin, notifyCustomerOnStatus: notify }} />
    </>
  );
}
