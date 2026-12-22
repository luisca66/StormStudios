"use client";

import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

const navLinks = [
  { key: "startHere", href: "/empieza-aqui" as const },
  { key: "about", href: "/quien-soy" as const },
  { key: "method", href: "/mi-metodo" as const },
  { key: "classes", href: "/clases-taller" as const },
  { key: "course", href: "/curso-armonia" as const },
  { key: "apps", href: "/apps" as const },
  { key: "resources", href: "/resources" as const },
  { key: "book", href: "/el-libro" as const },
  { key: "mastery", href: "/maestria" as const },
  { key: "blog", href: "/blog" as const },
  { key: "contact", href: "/contacto" as const },
] as const;

type NavigationProps = {
  mobile?: boolean;
  onNavigate?: () => void;
};

export default function Navigation({ mobile = false, onNavigate }: NavigationProps) {
  const t = useTranslations("nav");
  const pathname = usePathname();

  return (
    <nav
      aria-label={t("ariaLabel")}
      className={cn(mobile ? "flex flex-col gap-1" : "hidden xl:flex items-center gap-1")}
    >
      {navLinks.map(({ key, href }) => {
        const isActive = pathname.startsWith(href);
        return (
          <Link
            key={key}
            href={href}
            aria-current={isActive ? "page" : undefined}
            onClick={onNavigate}
            className={cn(
              "ss-nav-link whitespace-nowrap py-2 font-medium rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2",
              // Los 11 enlaces deben caber en 1280 px (laptops) junto al logo y el idioma.
              mobile ? "px-2.5 text-sm" : "px-1.5 text-[13px]",
              isActive
                ? "ss-nav-link-active text-blue-600 bg-blue-50"
                : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
            )}
          >
            {t(key as keyof typeof t)}
          </Link>
        );
      })}
    </nav>
  );
}
