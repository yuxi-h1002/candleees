"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { HeaderSwitches } from "@/components/header-switches";
import { useLang } from "@/components/lang-provider";
import { cartCount, newForArtisan, unreadForCustomer, useStore } from "@/lib/store";

function AccountIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d="M12 12.5a4.8 4.8 0 1 0 0-9.6 4.8 4.8 0 0 0 0 9.6Z" />
      <path d="M3.6 22.1a8.4 8.4 0 0 1 16.8 0" />
    </svg>
  );
}

function CartIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d="M4 7h16l-1.4 13H5.4L4 7Z" />
      <path d="M8.5 9.5V6a3.5 3.5 0 0 1 7 0v3.5" />
    </svg>
  );
}

function MenuIcon({ open }: { open: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      {open ? <path d="m4 4 16 16M20 4 4 20" /> : <path d="M3 6h18M3 12h18M3 18h18" />}
    </svg>
  );
}

function ChevronIcon() {
  return (
    <svg aria-hidden="true" className="mobile-drawer-chevron" viewBox="0 0 24 24">
      <path d="m9 5 7 7-7 7" />
    </svg>
  );
}

export function useArtisanLinks() {
  const { t } = useLang();
  return [
    { href: "/artisan", label: t("ホーム", "Home") },
    { href: "/artisan/shop", label: t("商品", "Shop") },
    { href: "/artisan/orders", label: t("注文", "Orders") },
    { href: "/artisan/analytics", label: t("分析", "Analytics") },
  ];
}

function HeaderInner() {
  const pathname = usePathname();
  const router = useRouter();
  const { t } = useLang();
  const { artisan, customer, loading, signOut } = useAuth();
  const store = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuRef = useRef<HTMLDetailsElement>(null);
  const artisanLinks = useArtisanLinks();

  const isPortal = pathname === "/artisan" || pathname.startsWith("/artisan/");
  const isHome = pathname === "/";
  const cart = store ? cartCount(store) : 0;
  const unread = store ? unreadForCustomer(store) : 0;
  const artisanNew = store ? newForArtisan(store) : 0;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- close menus on navigation
    setMobileOpen(false);
    if (menuRef.current) menuRef.current.open = false;
  }, [pathname]);

  // close the account / sign-in menu on outside click
  useEffect(() => {
    const onDown = (event: PointerEvent) => {
      if (menuRef.current?.open && !menuRef.current.contains(event.target as Node)) menuRef.current.open = false;
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setMobileOpen(false);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [mobileOpen]);

  const customerLinks = [
    { href: "/shop", label: t("ショップ", "Shop"), active: pathname.startsWith("/shop") },
    { href: "/design", label: t("ろうそくをつくる", "Design your own"), active: pathname.startsWith("/design") },
    { href: "/#story", label: t("工房について", "The studio"), active: false },
  ];

  const user = isPortal ? artisan : customer;
  const next = encodeURIComponent(pathname);

  async function handleSignOut() {
    await signOut(isPortal ? "artisan" : "customer");
    router.push(isPortal ? "/" : pathname);
    router.refresh();
  }

  const className = ["site-header", isHome && !mobileOpen && !scrolled ? "home-header" : "", scrolled ? "scrolled" : "", isPortal ? "portal" : ""].join(" ");

  const brand = (
    <Link className="brand brand-jp" href={isPortal ? "/artisan" : "/"}>
      <span>京蝋燭なかむら</span>
      <small>{isPortal ? t("職人", "Artisan") : "Kyo-rousoku Nakamura"}</small>
    </Link>
  );

  /** Sign in → Customer / Artisan. A signed-in artisan browsing the shop gets a link back to the portal. */
  const signInMenu = (
    <details className="utility-menu" ref={menuRef}>
      <summary className="header-signin">{t("ログイン", "Sign in")}</summary>
      <div className="utility-popover">
        <Link href={`/sign-in?role=customer&next=${next}`}>{t("お客様", "Customer")}</Link>
        {artisan ? <Link href="/artisan">{t("職人ポータル", "Artisan portal")}</Link> : <Link href="/sign-in?role=artisan&next=/artisan">{t("職人", "Artisan")}</Link>}
      </div>
    </details>
  );

  return (
    <header className={className}>
      <div className={isPortal ? "header-inner" : "header-inner has-mobile-nav"}>
        <div className="row" style={{ gap: 12 }}>
          {!isPortal ? (
            <button aria-expanded={mobileOpen} aria-label="Menu" className="mobile-nav-toggle utility-icon" onClick={() => setMobileOpen((v) => !v)} type="button">
              <MenuIcon open={false} />
            </button>
          ) : null}
          {brand}
        </div>

        {isPortal ? (
          <nav aria-label={t("職人メニュー", "Artisan menu")} className="main-nav">
            {artisanLinks.map((link) => (
              <Link className={(link.href === "/artisan" ? pathname === "/artisan" : pathname.startsWith(link.href)) ? "active" : ""} href={link.href} key={link.href}>
                {link.label}
                {link.href === "/artisan/orders" && artisanNew ? <span className="nav-badge">{artisanNew}</span> : null}
              </Link>
            ))}
          </nav>
        ) : (
          <nav aria-label="Main" className="main-nav">
            {customerLinks.map((link) => (
              <Link className={link.active ? "active" : ""} href={link.href} key={link.href}>{link.label}</Link>
            ))}
          </nav>
        )}

        <div className="header-actions">
          <HeaderSwitches />
          {!loading && !isPortal && customer ? (
            <Link aria-label={t(`カート（${cart}点）`, `Cart (${cart} items)`)} className="utility-icon cart-icon" href="/account?tab=cart">
              <CartIcon />
              {cart ? <span className="cart-count">{cart}</span> : null}
            </Link>
          ) : null}
          {!loading && user ? (
            <details className="utility-menu" ref={menuRef}>
              <summary aria-label={t("アカウント", "Account")} className="utility-icon">
                <AccountIcon />
                {!isPortal && unread ? <span className="cart-count dot" /> : null}
              </summary>
              <div className="utility-popover">
                <div className="who">
                  <strong>{user.name}</strong>
                  <small>{user.email}</small>
                </div>
                {isPortal ? (
                  <>
                    {artisanLinks.map((link) => <Link href={link.href} key={link.href}>{link.label}</Link>)}
                    <Link href="/">{t("お店を見る（お客様画面）", "View the shop as a customer")}</Link>
                  </>
                ) : (
                  <>
                    <Link href="/account?tab=cart">{t("カート", "Cart")}{cart ? ` (${cart})` : ""}</Link>
                    <Link href="/account?tab=orders">{t("注文", "Orders")}</Link>
                    <Link href="/account?tab=messages">{t("メッセージ", "Messages")}{unread ? ` (${unread})` : ""}</Link>
                    {artisan ? <Link href="/artisan">{t("職人ポータル", "Artisan portal")}</Link> : null}
                  </>
                )}
                <button onClick={handleSignOut} type="button">{t("ログアウト", "Sign out")}</button>
              </div>
            </details>
          ) : !loading ? (
            <>
              {signInMenu}
              {!isPortal ? (
                <button aria-label={t("ログイン", "Sign in")} className="utility-icon header-account-link" onClick={() => setMobileOpen(true)} type="button"><AccountIcon /></button>
              ) : null}
            </>
          ) : null}
        </div>
      </div>

      {mobileOpen ? (
        <div className="mobile-drawer" role="presentation">
          <nav aria-label={t("メニュー", "Menu")} className="mobile-drawer-panel">
            <div className="mobile-drawer-head">
              <button aria-label={t("メニューを閉じる", "Close menu")} className="utility-icon" onClick={() => setMobileOpen(false)} type="button"><MenuIcon open /></button>
              {brand}
              <span />
            </div>
            <div className="mobile-drawer-links">
              {customerLinks.map((link) => (
                <Link aria-current={link.active ? "page" : undefined} href={link.href} key={link.href} onClick={() => setMobileOpen(false)}><span>{link.label}</span><ChevronIcon /></Link>
              ))}
              {customer ? (
                <>
                  <Link href="/account?tab=cart"><span>{t("カート", "Cart")}{cart ? ` (${cart})` : ""}</span><ChevronIcon /></Link>
                  <Link href="/account?tab=orders"><span>{t("注文", "Orders")}</span><ChevronIcon /></Link>
                  <Link href="/account?tab=messages"><span>{t("メッセージ", "Messages")}{unread ? ` (${unread})` : ""}</span><ChevronIcon /></Link>
                </>
              ) : (
                <Link href={`/sign-in?role=customer&next=${next}`}><span>{t("ログイン（お客様）", "Sign in · Customer")}</span><ChevronIcon /></Link>
              )}
              <Link href={artisan ? "/artisan" : "/sign-in?role=artisan&next=/artisan"}><span>{artisan ? t("職人ポータル", "Artisan portal") : t("ログイン（職人）", "Sign in · Artisan")}</span><ChevronIcon /></Link>
            </div>
            {!loading && customer ? (
              <button className="mobile-drawer-account" onClick={handleSignOut} type="button"><AccountIcon /><span>{t("ログアウト", "Sign out")}</span></button>
            ) : null}
            <div className="mobile-drawer-foot">
              <HeaderSwitches />
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}

export function SiteHeader() {
  return (
    <Suspense fallback={<header className="site-header"><div className="header-inner"><span className="brand">京蝋燭なかむら</span></div></header>}>
      <HeaderInner />
    </Suspense>
  );
}
