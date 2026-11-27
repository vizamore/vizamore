import { requireStaff } from "@/lib/auth";
import { navFor } from "@/lib/nav";
import { Shell } from "@/components/shell";

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const user = await requireStaff({ allowPasswordChange: true });
  return (
    <Shell
      nav={user.mustChangePassword ? [] : navFor(user.perms)}
      me={{ name: user.name, email: user.email, roleName: user.roleName, mailbox: user.mailboxAddress }}
    >
      {children}
    </Shell>
  );
}
