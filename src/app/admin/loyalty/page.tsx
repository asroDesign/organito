import { count, desc, sql } from "drizzle-orm";
import { db } from "@/db";
import { centralLoyaltyMembers } from "@/db/schema";
import { getSettings } from "@/lib/settings";
import { requirePage } from "@/lib/auth";
import { PageHeader } from "@/components/ui";
import Link from "next/link";
import AdminLoyaltyClient from "@/components/AdminLoyaltyClient";

const PAGE_SIZE = 25;

export default async function AdminLoyaltyPage(){
  await requirePage({perm:"SMS_MANAGE"});
  const [members,summaryRows,cfg]=await Promise.all([
    db.select().from(centralLoyaltyMembers).orderBy(desc(centralLoyaltyMembers.updatedAt),desc(centralLoyaltyMembers.id)).limit(PAGE_SIZE),
    db.select({total:count(),consented:sql<number>`count(*) filter (where ${centralLoyaltyMembers.smsConsent})::int`,withBirthdate:sql<number>`count(*) filter (where ${centralLoyaltyMembers.birthdate} is not null)::int`}).from(centralLoyaltyMembers),
    getSettings(),
  ]);
  const row=summaryRows[0];
  const summary={total:Number(row?.total??0),consented:Number(row?.consented??0),withBirthdate:Number(row?.withBirthdate??0)};
  return <><PageHeader title="باشگاه مشتریان مرکزی" subtitle="اعضای صندوق مرکزی، رضایت پیامکی و ارسال تبریک تولد" actions={<Link className="btn-ghost" href="/admin/loyalty/reports">گزارش امتیازها</Link>}/><AdminLoyaltyClient initial={JSON.parse(JSON.stringify(members))} initialSummary={summary} siteName={cfg.siteName} birthdayConfig={{percent:cfg.birthdayRewardPercent,minOrder:cfg.birthdayRewardMinOrder,validityDays:cfg.birthdayRewardValidityDays}}/></>;
}
