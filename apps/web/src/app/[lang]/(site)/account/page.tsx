import type { Metadata } from "next";
import Link from "@/components/site/link";
import { redirect } from "next/navigation";
import { LogOut } from "@vizamore/ui/icons";
import { prisma } from "@vizamore/db";
import { COUNTRIES, formatPhone } from "@vizamore/core";
import { loadThread } from "@vizamore/mail";
import { buttonClass } from "@vizamore/ui";
import { currentCustomer } from "@/lib/session";
import { signOut } from "@/lib/actions/account";
import { EnquiryBoard, type BoardLead } from "@/components/account/enquiry-board";
import { LiveUpdatesPrompt } from "@/components/account/live-updates";
import { CustomerConversation } from "@/components/conversation/customer-conversation";
import { boardInclude, toBoardLead } from "@/lib/board";
import { DemoAccount } from "@/demo/views";
import { ProfileForm } from "@/components/account/profile-form";
import { Chibi } from "@/components/chibi";
import { countryLabel } from "@/i18n/data";
import { langOf, localePath, tr, type Lang } from "@/i18n/lang";

type Props = PageProps<"/[lang]/account">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: tr(await langOf(params), "My enquiries", "طلباتي"), robots: { index: false } };
}

export default async function AccountPage({ params }: Props) {
  const lang = await langOf(params);
  const t = (en: string, ar: string) => tr(lang, en, ar);
  if (process.env.NEXT_PUBLIC_DEMO === "1") return <DemoAccount />;
  const customer = await currentCustomer();
  if (!customer) redirect(localePath("/account/sign-in", lang));

  const leads = await prisma.lead.findMany({ where: { customerId: customer.id }, orderBy: { createdAt: "desc" }, include: boardInclude });
  const [threads, unread, profileThread] = await Promise.all([
    Promise.all(leads.map((l) => loadThread({ leadId: l.id }))),
    prisma.message.groupBy({ by: ["leadId"], where: { lead: { customerId: customer.id }, author: "STAFF", readByCustomerAt: null }, _count: true }),
    loadThread({ customerId: customer.id }),
  ]);
  const unreadBy = new Map(unread.map((u) => [u.leadId, u._count]));
  const board: BoardLead[] = leads.map((l, i) => ({ ...toBoardLead(l), messages: threads[i], unread: unreadBy.get(l.id) ?? 0 }));

  const first = customer.name.split(" ")[0];
  const nationality = COUNTRIES.find((c) => c.code === customer.nationality);

  return (
    <section className="container-vz pb-28 pt-28 sm:pt-32 lg:pt-36">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-[clamp(2.2rem,1.4rem+3vw,3.8rem)] font-extrabold leading-[1.04] tracking-[-0.02em]">
            {t("Hi", "أهلًا")} {first}
          </h1>
          <p className="lead mt-3">
            {board.length
              ? openLine(board.filter((b) => !["COMPLETED", "CLOSED"].includes(b.status)).length, lang)
              : t("Your enquiries will show up here.", "ستظهر طلباتك هنا.")}
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/" className={buttonClass("accent", "md")}>
            {t("New enquiry", "طلب جديد")}
          </Link>
          <form action={signOut}>
            <input type="hidden" name="lang" value={lang} />
            <button type="submit" className={buttonClass("ghost", "md")}>
              <LogOut aria-hidden className="size-4 rtl:-scale-x-100" /> {t("Sign out", "تسجيل الخروج")}
            </button>
          </form>
        </div>
      </div>

      <div className="mt-8 lg:hidden">
        <LiveUpdatesPrompt />
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_22rem]">
        <div>
          {board.length ? (
            <EnquiryBoard leads={board} />
          ) : (
            <div className="glass flex flex-col items-center rounded-xl px-6 py-16 text-center">
              <Chibi n="096" width={130} />
              <h2 className="mt-4 text-2xl font-extrabold">{t("No enquiries yet", "لا طلبات بعد")}</h2>
              <p className="mt-2 max-w-md text-ink-600">
                {t(
                  "Send one from the home page and it will appear here with every update from your consultant.",
                  "أرسل طلبًا من الصفحة الرئيسية وسيظهر هنا مع كل تحديث من مستشارك.",
                )}
              </p>
              <Link href="/" className={buttonClass("primary", "md", "mt-6")}>
                {t("Get info on another trip", "اطلب معلومات عن رحلة أخرى")}
              </Link>
            </div>
          )}
        </div>
        <aside className="grid h-fit gap-8">
          <section id="messages" className="glass glass-strong scroll-mt-28 rounded-xl p-5 sm:p-6">
            <h2 className="text-xl font-extrabold">{t("Messages and documents", "الرسائل والمستندات")}</h2>
            <p className="mt-1 text-ink-700">
              {t("For anything not tied to one enquiry: questions, or documents to keep on file with us.", "لكل ما لا يخص طلبًا بعينه: أسئلة، أو مستندات نحتفظ بها في ملفك.")}
            </p>
            <CustomerConversation
              scope={{ kind: "profile" }}
              initial={profileThread}
              label={t("Messages with Vizamore", "رسائلك مع فيزامور")}
              emptyText={t("Nothing here yet. Write to us or share a document and the team will reply.", "لا شيء هنا بعد. اكتب لنا أو شارك مستندًا وسيرد عليك الفريق.")}
              className="mt-5"
            />
          </section>
          <ProfileForm
            email={customer.email}
            initial={{
              name: customer.name,
              nationality: customer.nationality,
              phone: customer.phoneE164 ? formatPhone(customer.phoneE164) : "",
            }}
            nationalityLabel={lang === "ar" ? countryLabel(customer.nationality, "ar") : (nationality?.nationality ?? customer.nationality)}
          />
        </aside>
      </div>
    </section>
  );
}

function openLine(n: number, lang: Lang) {
  if (lang === "ar") {
    if (n === 0) return "لا طلبات مفتوحة. كل ما هنا مكتمل.";
    return n === 1 ? "لديك طلب واحد مفتوح." : n === 2 ? "لديك طلبان مفتوحان." : `لديك ${n} طلبات مفتوحة.`;
  }
  if (n === 0) return "No open enquiries. Everything here is finished.";
  return `You have ${n} open ${n === 1 ? "enquiry" : "enquiries"}.`;
}
