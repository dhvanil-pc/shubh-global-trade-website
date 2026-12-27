"use client";

import { usePathname } from "next/navigation";
import {
  ChevronDown,
  CircleQuestionMark,
  CircleUser,
  ExternalLink,
  Handshake,
  Images,
  Inbox,
  Layers,
  LayoutDashboard,
  Menu,
  Package,
  Search,
  Settings,
  SlidersHorizontal,
  Wrench,
  X,
  type LucideIcon,
} from "lucide-react";
import { useRef, useState } from "react";
import { ADMIN_NAV, ADMIN_ROUTES } from "@/config/admin";
import { AdminLink } from "@/components/admin/admin-link";
import { SignOutButton, SignOutIcon } from "@/components/admin/sign-out-button";
import { isActivePath } from "@/components/layout/main-nav";
import { type NavItem } from "@/config/navigation";
import { ROUTES } from "@/config/routes";
import { signOut } from "@/lib/admin/auth-actions";
import { cn } from "@/lib/utils";

const ICONS: Record<string, LucideIcon> = {
  [ADMIN_ROUTES.home]: LayoutDashboard,
  [ADMIN_ROUTES.products]: Package,
  [ADMIN_ROUTES.models]: SlidersHorizontal,
  [ADMIN_ROUTES.categories]: Layers,
  [ADMIN_ROUTES.services]: Wrench,
  [ADMIN_ROUTES.enquiries]: Inbox,
  [ADMIN_ROUTES.projects]: Images,
  [ADMIN_ROUTES.clients]: Handshake,
  [ADMIN_ROUTES.faqs]: CircleQuestionMark,
  [ADMIN_ROUTES.settings]: Settings,
  [ADMIN_ROUTES.seo]: Search,
  [ADMIN_ROUTES.profile]: CircleUser,
};

/**
 * Opened most, so they are loaded ahead. The others load when the pointer reaches them, or when the menu of a
 * phone opens: a finger gives no warning, and a page that starts late shows its loading screen for 300 ms.
 */
const DAILY: string[] = [ADMIN_ROUTES.home, ADMIN_ROUTES.enquiries, ADMIN_ROUTES.products];

interface NavLinkProps extends NavItem {
  newEnquiries: number;
  isAhead?: boolean;
  /** A page under the one above it: set in a little. */
  isSub?: boolean;
  className: string;
  iconClassName: string;
  badgeClassName: string;
  onClick?: () => void;
}

function NavLink({
  href,
  label,
  newEnquiries,
  isAhead = DAILY.includes(href),
  isSub,
  className,
  iconClassName,
  badgeClassName,
  onClick,
}: NavLinkProps) {
  const pathname = usePathname();
  const Icon = ICONS[href];
  const isActive = href === ADMIN_ROUTES.home ? pathname === href : isActivePath(pathname, href);
  return (
    <AdminLink
      href={href}
      isAhead={isAhead}
      onClick={onClick}
      className={cn(className, isSub && "pl-8")}
      aria-current={isActive ? "page" : undefined}
    >
      <Icon aria-hidden className={iconClassName} />
      <span>{label}</span>
      {href === ADMIN_ROUTES.enquiries && newEnquiries > 0 && (
        <span
          className={cn(
            "figures grid place-items-center rounded-full bg-cyan px-1.5 text-sm leading-none font-bold text-deep",
            badgeClassName,
          )}
        >
          {newEnquiries > 99 ? "99+" : newEnquiries}
          <span className="sr-only"> new</span>
        </span>
      )}
    </AdminLink>
  );
}

const ROW =
  "group/link flex w-full items-center gap-3 rounded-control px-3 text-white hover:bg-navy-line aria-[current=page]:bg-white aria-[current=page]:font-semibold aria-[current=page]:text-navy";
/** Computers: compact, so that all pages fit without scrolling. Lower still on a very low window. */
const SIDE_ROW = `${ROW} min-h-10 text-[0.9375rem] font-medium [@media(max-height:46rem)]:min-h-9`;
/** Phones: a full 44px for the finger. */
const MENU_ROW = `${ROW} min-h-11 text-base font-medium`;
const ROW_ICON = "size-5 shrink-0 stroke-[1.75] text-sky group-aria-[current=page]/link:text-blue";
const ROW_BADGE = "ml-auto h-6 min-w-6";
/** A thin line between the content of the website and its settings. */
const GROUP_START = "mt-2 border-t border-navy-line pt-2";
const TAB =
  "relative flex min-h-16 w-full flex-col items-center justify-center gap-1 text-sm leading-none font-semibold text-slate before:absolute before:inset-x-3 before:top-0 before:h-[3px] aria-[current=page]:text-blue aria-[current=page]:before:bg-blue";

interface AdminMenuProps {
  newEnquiries: number;
  /** Turned off under Website Settings. The pages themselves keep working. */
  hiddenMenus: string[];
}

const shownMenus = (hidden: string[]) => ADMIN_NAV.filter(({ href }) => !hidden.includes(href));

/**
 * A page under another one (Product Range under Products) shows once the arrow beside its parent is pressed,
 * and by itself while it is the page on screen.
 */
function useSubMenu(menus: NavItem[]) {
  const pathname = usePathname();
  const [choice, setChoice] = useState<boolean | null>(null);
  const subIndex = menus.findIndex((item) => item.isSub);
  const sub = menus[subIndex];
  const parent = menus[subIndex - 1];
  const isOpen = choice ?? (sub !== undefined && isActivePath(pathname, sub.href));
  return {
    shown: isOpen || !parent ? menus : menus.filter((item) => item !== sub),
    /** The arrow of the row above the sub page. It goes right after that row's link. */
    toggleFor: (item: NavItem) =>
      sub && item === parent ? (
        <button
          type="button"
          aria-expanded={isOpen}
          aria-label={`${isOpen ? "Hide" : "Show"} ${sub.label}`}
          onClick={() => setChoice(!isOpen)}
          className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-control text-sky peer-aria-[current=page]:text-blue"
        >
          <ChevronDown aria-hidden className={cn("size-5 transition-transform", isOpen && "rotate-180")} />
        </button>
      ) : null,
  };
}

/** Computers: the pages in the navy side panel. On a very low window only this list scrolls. */
export function SideNav({ newEnquiries, hiddenMenus }: AdminMenuProps) {
  const { shown, toggleFor } = useSubMenu(shownMenus(hiddenMenus));
  return (
    <>
      <nav
        aria-label="Admin"
        className="min-h-0 grow [scrollbar-width:thin] [scrollbar-color:var(--navy-line)_transparent] overflow-y-auto px-3 py-3 max-lg:hidden"
      >
        <ul className="space-y-0.5">
          {shown.map((item) => (
            <li
              key={item.href}
              className={cn("relative", item.href === ADMIN_ROUTES.settings && GROUP_START)}
            >
              <NavLink
                {...item}
                newEnquiries={newEnquiries}
                className={cn("peer", SIDE_ROW)}
                iconClassName={ROW_ICON}
                badgeClassName={ROW_BADGE}
              />
              {toggleFor(item)}
            </li>
          ))}
        </ul>
      </nav>
      <div className="shrink-0 border-t border-navy-line px-3 py-2 max-lg:hidden">
        <WebsiteLink className={SIDE_ROW} />
        <form action={signOut}>
          <button type="submit" data-sign-out="" className={SIDE_ROW}>
            <SignOutIcon className={ROW_ICON} />
            Sign out
          </button>
        </form>
      </div>
    </>
  );
}

/**
 * Phones and tablets: the daily pages and a menu with all of them, in reach of the thumb. It steps
 * aside on a page with a save bar, so that saving is the only thing down there.
 */
export function BottomNav({ newEnquiries, hiddenMenus }: AdminMenuProps) {
  const menus = shownMenus(hiddenMenus);
  const { shown, toggleFor } = useSubMenu(menus);
  const menuRef = useRef<HTMLDialogElement>(null);
  const [isMenuUsed, setIsMenuUsed] = useState(false);
  const open = () => {
    menuRef.current?.showModal();
    setIsMenuUsed(true);
  };
  const close = () => menuRef.current?.close();
  return (
    <>
      <nav
        aria-label="Admin"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] group-has-data-save-bar/panel:hidden lg:hidden"
      >
        <ul className="mx-auto grid max-w-xl auto-cols-fr grid-flow-col">
          {DAILY.flatMap((href) => menus.find((item) => item.href === href) ?? []).map((item) => (
            <li key={item.href}>
              <NavLink
                {...item}
                newEnquiries={newEnquiries}
                className={TAB}
                iconClassName="size-6 shrink-0 stroke-[1.75]"
                badgeClassName="absolute top-1.5 left-1/2 ml-1.5 h-5 min-w-5"
              />
            </li>
          ))}
          <li>
            <button type="button" aria-haspopup="dialog" onClick={open} className={TAB}>
              <Menu aria-hidden className="size-6 shrink-0 stroke-[1.75]" />
              Menu
            </button>
          </li>
        </ul>
      </nav>
      <dialog
        ref={menuRef}
        aria-label="Menu"
        // The dialog fills the space around its content only as backdrop, so a press there lands on itself.
        onClick={(event) => event.target === menuRef.current && close()}
        className="on-navy m-0 mt-auto max-h-[92dvh] w-full max-w-none overflow-y-auto rounded-t-card bg-navy text-white backdrop:bg-deep/60"
      >
        <div className="mx-auto max-w-xl px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <div className="flex items-center justify-between pl-3.5">
            <h2 className="text-h3">Menu</h2>
            <button
              type="button"
              aria-label="Close menu"
              onClick={close}
              className="grid size-11 place-items-center rounded-control hover:bg-navy-line"
            >
              <X aria-hidden className="size-6" />
            </button>
          </div>
          <ul className="mt-1 space-y-0.5">
            {shown.map((item) => (
              <li
                key={item.href}
                className={cn("relative", item.href === ADMIN_ROUTES.settings && GROUP_START)}
              >
                <NavLink
                  {...item}
                  newEnquiries={newEnquiries}
                  className={cn("peer", MENU_ROW)}
                  iconClassName={ROW_ICON}
                  badgeClassName={ROW_BADGE}
                  isAhead={isMenuUsed}
                  onClick={close}
                />
                {toggleFor(item)}
              </li>
            ))}
          </ul>
          <div className="mt-3 grid grid-cols-2 items-center gap-3 border-t border-navy-line pt-3">
            <WebsiteLink className={MENU_ROW} />
            <SignOutButton isOnDark />
          </div>
        </div>
      </dialog>
    </>
  );
}

function WebsiteLink({ className }: { className: string }) {
  return (
    <a href={ROUTES.home} target="_blank" rel="noopener" className={className}>
      <ExternalLink aria-hidden className={ROW_ICON} />
      See website
    </a>
  );
}
