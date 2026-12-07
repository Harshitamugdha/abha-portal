import Link from "next/link";
import { LogoutButton } from "./logout-button";
import { NavLinks } from "./nav-links";
import { T } from "@/i18n/t";
import { LanguageToggle } from "./language-toggle";
import { getSession } from "@/server/auth/session";

type TopBarProps = {
  name: string;
  links: { href: string; label: string }[];
};

export async function TopBar({ name, links }: TopBarProps) {
  const user = await getSession();

  return (
    <div className="topbar">
      <div className="topbar-inner">
        <NavLinks links={links} />
        <div className="topbar-user">
          <LanguageToggle />
          <span>
            <T values={{ name: name }}>{"Signed in as {name}"}</T>
          </span>
          {user?.role === "PATIENT" && (
            <Link href="/patient?delete=1" className="btn btn-secondary">
              <T>Delete account</T>
            </Link>
          )}
          <LogoutButton />
        </div>
      </div>
    </div>
  );
}
