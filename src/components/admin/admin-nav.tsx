"use client";

import { usePathname, useRouter } from "next/navigation";
import {
  ChevronDown,
  CircleQuestionMark,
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
import { useEffect, useRef, useState } from "react";
import { ADMIN_NAV, ADMIN_ROUTES, type AdminNavItem } from "@/config/admin";
import { AdminLink } from "@/components/admin/admin-link";
import { AdminAccount, type AccountProps } from "@/components/admin/admin-account";
import { resetList } from "@/components/admin/lists/use-list-state";
import { MenuTip, useMenuTip } from "@/components/admin/menu-tip";
import { SignOutButton, SignOutIconButton } from "@/components/admin/sign-out-button";
import { isActivePath } from "@/components/layout/main-nav";
import { ROUTES } from "@/config/routes";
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
};

/**
 * Opened most, so they are loaded ahead. The others load when the pointer reaches them, or when the menu of a
 * phone opens: a finger gives no warning, and a page that starts late shows its loading screen for 300 ms.
 */
const DAILY: string[] = [ADMIN_ROUTES.home, ADMIN_ROUTES.enquiries, ADMIN_ROUTES.products];

interface NavLinkProps extends AdminNavItem {
  newEnquiries: number;
  isAhead?: boolean;
  /** Takes the place of the open menu in the history of the browser. */
  replace?: boolean;
  className: string;
  labelClassName?: string;
  iconClassName: string;
  badgeClassName: string;
  onClick?: () => void;
}

function NavLink({
  href,
  label,
  newEnquiries,
  isAhead = DAILY.includes(href),
  replace,
  className,
  labelClassName,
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
      replace={replace}
      onClick={() => {
        if (pathname === href) resetList();
        onClick?.();
      }}
      className={className}
      aria-current={isActive ? "page" : undefined}
    >
      <Icon aria-hidden className={iconClassName} />
      <span className={labelClassName}>{label}</span>
      {href === ADMIN_ROUTES.enquiries && newEnquiries > 0 && (
        <span
          className={cn(
            "figures grid h-5 min-w-5 place-items-center rounded-full bg-cyan px-1.5 leading-none font-bold text-deep",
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
  "group/link flex w-full items-center rounded-lg text-white transition-colors duration-150 hover:bg-navy-line aria-[current=page]:bg-white aria-[current=page]:font-semibold aria-[current=page]:text-navy";
/** Computers: the height follows the window (side-menu in globals.css). In the small menu only the icon is left. */
const SIDE_ROW = `${ROW} min-h-(--row) gap-3 px-3 text-[0.9375rem] leading-tight font-medium group-data-small/panel:justify-center group-data-small/panel:px-0`;
/** Phones: a full 44px for the finger. */
const MENU_ROW = `${ROW} min-h-11 gap-2.5 px-2.5 text-base leading-tight font-medium`;
const ROW_ICON = "size-5 shrink-0 stroke-[1.75] text-sky group-aria-[current=page]/link:text-blue";
/** Quieter than the pages under it: small capitals in a muted light blue. */
const HEADING = "px-3 leading-none font-semibold tracking-[0.8px] text-sky/80 uppercase";
const TAB =
  "relative flex min-h-16 w-full flex-col items-center justify-center gap-1 text-sm leading-none font-semibold text-slate before:absolute before:inset-x-3 before:top-0 before:h-[3px] aria-[current=page]:text-blue aria-[current=page]:before:bg-blue";

interface AdminMenuProps {
  newEnquiries: number;
  /** Turned off under Website Settings. The pages themselves keep working. */
  hiddenMenus: string[];
  account: AccountProps;
}

const shownMenus = (hidden: string[]) => ADMIN_NAV.filter(({ href }) => !hidden.includes(href));

/** The pages under their headings. A heading without pages is left out. */
function inGroups(menus: AdminNavItem[]) {
  return [...new Set(menus.map(({ group }) => group))].map((group) => ({
    group,
    pages: menus.filter((item) => item.group === group),
  }));
}

/**
 * The menu stays in place while pages change, so the number of new enquiries would stay as it was read first. It is
 * read again on opening a page and on coming back to the tab, when it is older than a minute (15 seconds on the
 * pages that are about enquiries). Never while a form with a save bar is open.
 */
function useFreshNumber(account: AccountProps) {
  const router = useRouter();
  const pathname = usePathname();
  const readAt = useRef(0);

  /* The server sends a new `account` every time the menu was read. */
  useEffect(() => {
    readAt.current = Date.now();
  }, [account]);

  useEffect(() => {
    const isAboutEnquiries = pathname === ADMIN_ROUTES.home || isActivePath(pathname, ADMIN_ROUTES.enquiries);
    function refreshIfOld() {
      const isOld = Date.now() - readAt.current > (isAboutEnquiries ? 15_000 : 60_000);
      if (!isOld || document.visibilityState !== "visible" || document.querySelector("[data-save-bar]"))
        return;
      readAt.current = Date.now();
      router.refresh();
    }
    refreshIfOld();
    // These pages have KeepFresh, which asks for everything again on coming back.
    if (isAboutEnquiries) return;
    window.addEventListener("focus", refreshIfOld);
    document.addEventListener("visibilitychange", refreshIfOld);
    return () => {
      window.removeEventListener("focus", refreshIfOld);
      document.removeEventListener("visibilitychange", refreshIfOld);
    };
  }, [pathname, router]);
}

/**
 * Computers: the pages in the navy side panel, under small headings. On a very low window only this list
 * scrolls, and the page on screen is always brought into view. Product Range is folded away until the arrow
 * beside Products is pressed; it shows by itself while it is the page on screen, and always in the small menu,
 * which has no arrows but shows the name of an icon beside it.
 */
export function SideNav({ newEnquiries, hiddenMenus, account }: AdminMenuProps) {
  const pathname = usePathname();
  const menus = shownMenus(hiddenMenus);
  const sub = menus.find((item) => item.isSub);
  const parent = sub && menus.find(({ href }) => href === ADMIN_ROUTES.products);
  const isOnSub = sub !== undefined && isActivePath(pathname, sub.href);
  const [unfolded, setUnfolded] = useState({ isOpen: isOnSub, isByHand: false });
  const [page, setPage] = useState(pathname);
  /* Another page: the page on screen is always shown, and what was unfolded by hand stays so. */
  if (page !== pathname) {
    setPage(pathname);
    setUnfolded((last) => ({ ...last, isOpen: isOnSub || (last.isByHand && last.isOpen) }));
  }
  const isOpen = !parent || unfolded.isOpen;
  const listRef = useRef<HTMLElement>(null);
  const [tip, tipProps] = useMenuTip();
  useFreshNumber(account);

  useEffect(() => {
    listRef.current?.querySelector('[aria-current="page"]')?.scrollIntoView({ block: "nearest" });
  }, [pathname]);

  return (
    <div {...tipProps} className="contents">
      <nav
        ref={listRef}
        aria-label="Admin"
        className="min-h-0 grow [scrollbar-width:thin] [scrollbar-color:transparent_transparent] overflow-x-hidden overflow-y-auto px-3 py-(--menu-pad) hover:[scrollbar-color:var(--navy-line)_transparent] focus-within:[scrollbar-color:var(--navy-line)_transparent] max-lg:hidden"
      >
        {inGroups(menus).map(({ group, pages }) => (
          <div
            key={group}
            className="not-first:mt-(--group-space) group-data-small/panel:not-first:mt-1.5 group-data-small/panel:not-first:border-t group-data-small/panel:not-first:border-navy-line group-data-small/panel:not-first:pt-1.5"
          >
            <p className={cn(HEADING, "pb-(--heading-space) text-xs/none group-data-small/panel:sr-only")}>
              {group}
            </p>
            <ul className="space-y-0.5">
              {pages.map((item) => (
                <li
                  key={item.href}
                  data-tip={item.label}
                  data-unfolded={item === sub && isOpen ? "" : undefined}
                  className={cn(
                    "relative",
                    /* Set in under "Products", on a thin line that starts below its icon. */
                    item === sub &&
                      "ml-5.5 border-l border-navy-line pl-2 group-data-small/panel:ml-0 group-data-small/panel:h-auto! group-data-small/panel:border-0 group-data-small/panel:pl-0 group-data-small/panel:opacity-100! motion-safe:unfold",
                    item === sub && !isOpen && "hidden group-data-small/panel:block",
                  )}
                >
                  <NavLink
                    {...item}
                    newEnquiries={newEnquiries}
                    className={cn("peer", SIDE_ROW, item.isSub && "gap-2.5 px-2.5")}
                    labelClassName="whitespace-nowrap group-data-small/panel:sr-only"
                    iconClassName={ROW_ICON}
                    badgeClassName="ml-auto text-[0.8125rem] group-data-small/panel:absolute group-data-small/panel:top-0 group-data-small/panel:right-0 group-data-small/panel:h-4.5 group-data-small/panel:min-w-4.5 group-data-small/panel:px-1 group-data-small/panel:text-xs"
                  />
                  {sub && item === parent && (
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-label={`${isOpen ? "Hide" : "Show"} ${sub.label}`}
                      onClick={() => setUnfolded({ isOpen: !isOpen, isByHand: true })}
                      className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-lg text-sky transition-colors duration-150 group-data-small/panel:hidden peer-aria-[current=page]:text-blue not-peer-aria-[current=page]:hover:text-white"
                    >
                      <ChevronDown
                        aria-hidden
                        className={cn("size-4.5 transition-transform duration-200", isOpen && "rotate-180")}
                      />
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      <div className="shrink-0 space-y-0.5 border-t border-navy-line px-3 py-(--menu-pad) max-lg:hidden">
        <WebsiteLink className={SIDE_ROW} labelClassName="group-data-small/panel:sr-only" />
        <div className="flex items-center gap-1 group-data-small/panel:flex-col group-data-small/panel:items-stretch group-data-small/panel:gap-0.5">
          <AdminAccount {...account} />
          <SignOutIconButton />
        </div>
      </div>
      <MenuTip tip={tip} />
    </div>
  );
}

/**
 * Phones and tablets: the daily pages and a menu with all of them, in reach of the thumb. It steps
 * aside on a page with a save bar, so that saving is the only thing down there.
 */
export function BottomNav({ newEnquiries, hiddenMenus, account }: AdminMenuProps) {
  const menus = shownMenus(hiddenMenus);
  const menuRef = useRef<HTMLDialogElement>(null);
  const [isMenuUsed, setIsMenuUsed] = useState(false);
  /** The menu has a place of its own in the history of the browser, so the back button closes it. */
  const hasPlace = useRef(false);

  function open() {
    menuRef.current?.showModal();
    setIsMenuUsed(true);
    window.history.pushState(null, "");
    hasPlace.current = true;
  }
  const close = () => menuRef.current?.close();

  useEffect(() => {
    function onBack() {
      if (!hasPlace.current) return;
      hasPlace.current = false;
      menuRef.current?.close();
    }
    window.addEventListener("popstate", onBack);
    return () => window.removeEventListener("popstate", onBack);
  }, []);

  /** Closed in another way: its place is given up too. A link of the menu takes that place over by itself. */
  function onClose() {
    if (hasPlace.current) window.history.back();
    hasPlace.current = false;
  }
  function onLink() {
    hasPlace.current = false;
    close();
  }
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
                badgeClassName="absolute top-1.5 left-1/2 ml-1.5 text-sm"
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
        onClose={onClose}
        // The dialog fills the space around its content only as backdrop, so a press there lands on itself.
        onClick={(event) => event.target === menuRef.current && close()}
        className="sheet on-navy m-0 mt-auto max-h-[92dvh] w-full max-w-none overflow-y-auto overscroll-contain rounded-t-card bg-navy text-white backdrop:bg-deep/60"
      >
        <div className="mx-auto max-w-xl px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <div className="flex items-center justify-between pl-3">
            <h2 className="text-panel">Menu</h2>
            <button
              type="button"
              aria-label="Close menu"
              onClick={close}
              className="grid size-11 place-items-center rounded-control transition-colors duration-150 hover:bg-navy-line"
            >
              <X aria-hidden className="size-6" />
            </button>
          </div>
          {inGroups(menus).map(({ group, pages }) => (
            <div key={group} className="mt-3 first-of-type:mt-1">
              <p className={cn(HEADING, "pb-2 text-sm/none")}>{group}</p>
              <ul className="grid grid-cols-2 gap-x-2 gap-y-0.5">
                {pages.map((item) => (
                  <li key={item.href} className="relative">
                    <NavLink
                      {...item}
                      newEnquiries={newEnquiries}
                      className={MENU_ROW}
                      iconClassName={ROW_ICON}
                      badgeClassName="ml-auto text-sm"
                      isAhead={isMenuUsed}
                      replace
                      onClick={onLink}
                    />
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div className="mt-3 space-y-2 border-t border-navy-line pt-3">
            <AdminAccount {...account} replace onClick={onLink} />
            <div className="grid grid-cols-2 items-center gap-2">
              <WebsiteLink className={MENU_ROW} />
              <SignOutButton isOnDark />
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}

function WebsiteLink({ className, labelClassName }: { className: string; labelClassName?: string }) {
  return (
    <a href={ROUTES.home} target="_blank" rel="noopener" data-tip="View Website" className={className}>
      <ExternalLink aria-hidden className={ROW_ICON} />
      <span className={labelClassName}>View Website</span>
    </a>
  );
}
