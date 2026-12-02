import { BlobField } from "@vizamore/ui";
import { EnquiryProvider } from "@/components/enquiry/enquiry-context";
import { SiteHeader, MobileTabBar } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { CookieNotice } from "@/components/site/cookie-notice";
import { getPackagedCountryCodes } from "@/lib/data";
import { currentCustomer } from "@/lib/session";
import { DemoBanner } from "@/demo/views";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [customer, packaged] = await Promise.all([currentCustomer(), getPackagedCountryCodes()]);
  return (
    <EnquiryProvider packagedCountries={packaged}>
      <BlobField fixed />
      <SiteHeader signedIn={!!customer} />
      <main id="main" className="relative min-h-[60vh]">
        {children}
      </main>
      <SiteFooter />
      <MobileTabBar signedIn={!!customer} />
      <CookieNotice />
      {process.env.NEXT_PUBLIC_DEMO === "1" ? <DemoBanner /> : null}
    </EnquiryProvider>
  );
}
