import { LogoutButton } from "./logout-button";
import { NavLinks } from "./nav-links";
import { T } from "@/i18n/t";
import { LanguageToggle } from "./language-toggle";

type TopBarProps = {
  name: string;
  links: { href: string; label: string }[];
};

export function TopBar({ name, links }: TopBarProps) {
  return (
    <div className="topbar">
      <div className="topbar-inner">
        <NavLinks links={links} />
        <div className="topbar-user">
          <LanguageToggle />
          <span>
            <T values={{ name: name }}>{"Signed in as {name}"}</T>
          </span>
          <LogoutButton />
        </div>
      </div>
    </div>
  );
}
