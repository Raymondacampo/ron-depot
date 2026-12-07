import { User } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { AccountDropdown } from "@/components/layout/account-dropdown";
import { headerIconClass } from "@/components/layout/nav-styles";
import { getCurrentSession } from "@/lib/auth/session";
import { Link } from "@/lib/i18n/navigation";

export async function AccountMenu() {
  const t = await getTranslations("Nav");
  const session = await getCurrentSession();

  if (!session) {
    return (
      <Link href="/sign-in" aria-label={t("signIn")} className={headerIconClass}>
        <User aria-hidden="true" className="size-5" />
      </Link>
    );
  }

  return <AccountDropdown isAdmin={session.user.role === "admin"} />;
}
