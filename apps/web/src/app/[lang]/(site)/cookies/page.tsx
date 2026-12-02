import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { langOf, tr } from "@/i18n/lang";

export async function generateMetadata({ params }: PageProps<"/[lang]/cookies">): Promise<Metadata> {
  return { title: tr(await langOf(params), "Cookie policy", "سياسة ملفات تعريف الارتباط") };
}

export default function CookiesPage() {
  return (
    <LegalPage
      href="/cookies"
      title="Cookie policy"
      updated="27 November 2026"
      intro="vizamore.com uses as few cookies as it can. Here's every one of them."
      sections={[
        {
          id: "what",
          title: "What cookies are",
          body: <p>Cookies are small files a website stores in your browser. Some are needed for the site to work; others track you for analytics or advertising. We only use the first kind.</p>,
        },
        {
          id: "list",
          title: "Cookies we set",
          body: (
            <>
              <ul>
                <li>
                  <strong>vz_session</strong>: keeps you signed in to your account after you enter the code we email you. Set only when you sign in, expires after 30 days or when you sign out. Essential.
                </li>
              </ul>
              <p>We also keep two small preferences in your browser&apos;s local storage, which never leave your device: tours you&apos;ve saved with the heart button, and that you&apos;ve seen the cookie notice.</p>
            </>
          ),
        },
        {
          id: "none",
          title: "What we don't use",
          body: <p>No analytics cookies, no advertising or tracking cookies, and no third-party social media cookies. If that changes, we&apos;ll ask for your consent first and update this page.</p>,
        },
        {
          id: "control",
          title: "Controlling cookies",
          body: <p>You can block or delete cookies in your browser settings. If you block vz_session you can still send enquiries, but you won&apos;t be able to stay signed in to track them.</p>,
        },
        {
          id: "contact",
          title: "Questions",
          body: (
            <p>
              Email <a href="mailto:privacy@vizamore.com">privacy@vizamore.com</a>.
            </p>
          ),
        },
      ]}
    />
  );
}
