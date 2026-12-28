"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarDays,
  ChevronLeft,
  LogIn,
  Menu,
  Newspaper,
  Search,
  User,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
const LOGO_SRC = "/images/alAfaqLogo0_MoreDetail-v3_x2_1362x1348.png";
interface NavCategory {
  name: string;
  slug: string;
}
const quickLinks = [
  { label: "العدد الأخير", href: "/todays_issue/", icon: Newspaper },
  { label: "بحث", href: "/search", icon: Search },
  { label: "دخول", href: "/auth/login", icon: User },
] as const;
function normalizePath(path: string) {
  return path.replace(/\/+$/, "") || "/";
}
function isActivePath(pathname: string, href: string) {
  const current = normalizePath(pathname);
  const target = normalizePath(href);
  if (target === "/") return current === "/";
  return current === target || current.startsWith(`${target}/`);
}
export default function Header() {
  const pathname = usePathname();
  const [categories, setCategories] = useState<NavCategory[]>([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const wasOpenRef = useRef(false);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  // Load navigation categories from the database through the public API.
  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/categories', { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : []))
      .then((data: unknown) => {
        if (!Array.isArray(data)) return;
        setCategories(
          data
            .filter((item): item is { name: string; slug: string } =>
              Boolean(item && typeof item.name === 'string' && typeof item.slug === 'string')
            )
            .map((item) => ({ name: item.name, slug: item.slug }))
        );
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') return;
        console.error('Failed to load navigation categories:', error);
      });
    return () => controller.abort();
  }, []);
  const navItems = [
    { name: "الرئيسية", href: "/" },
    ...categories.map((category) => ({
      name: category.name,
      href: `/category/${encodeURIComponent(category.slug)}`,
    })),
  ];
  const todayLabel = new Intl.DateTimeFormat("ar-KW", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());
  // Lock background scroll, close on Escape, and manage focus while the mobile drawer is open.
  useEffect(() => {
    if (!menuOpen) {
      if (wasOpenRef.current) {
        wasOpenRef.current = false;
        menuButtonRef.current?.focus();
      }
      return;
    }
    wasOpenRef.current = true;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMenu();
    };
    const previousOverflow = document.body.style.overflow;
    document.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [menuOpen, closeMenu]);
  return (
    <header className="sticky top-0 z-50 border-b border-brand-border/60 bg-white shadow-[0_4px_18px_-12px_rgba(1,74,128,0.35)]">
      {/* Utility bar */}
      <div className="bg-gradient-to-l from-[#013459] via-brand-primary to-[#014a80] text-white">
        <div className="mx-auto flex h-10 max-w-7xl items-center justify-between gap-3 px-3 text-[11px] sm:h-9 sm:px-4 sm:text-xs lg:px-6">
          <div className="flex min-w-0 items-center gap-2">
            <CalendarDays size={14} aria-hidden="true" className="shrink-0 text-white/70" />
            <time suppressHydrationWarning className="truncate font-medium">
              {todayLabel}
            </time>
            <span className="hidden text-white/35 sm:inline" aria-hidden="true">
              |
            </span>
            <span className="hidden truncate text-white/70 sm:inline">
              مجلة الآفاق الأسبوعية
            </span>
          </div>
          <nav aria-label="روابط سريعة" className="flex shrink-0 items-center gap-0.5 sm:gap-1">
            {quickLinks.map(({ label, href, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className="inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-white/85 transition-colors duration-200 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 sm:px-2.5"
              >
                <Icon size={13} aria-hidden="true" />
                <span className="hidden sm:inline">{label}</span>
                <span className="sr-only sm:hidden">{label}</span>
              </Link>
            ))}
          </nav>
        </div>
      </div>
      {/* Masthead */}
      <div className="bg-white">
        <div className="mx-auto flex h-20 max-w-7xl items-center gap-2 px-3 sm:h-[72px] sm:gap-4 sm:px-4 lg:px-6">
          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setMenuOpen(true)}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-brand-border/80 text-brand-text transition-colors duration-200 hover:border-brand-primary/40 hover:bg-brand-bg-light hover:text-brand-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/60 md:hidden"
            aria-label="فتح القائمة"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
          >
            <Menu size={20} aria-hidden="true" />
          </button>
          <Link
            href="/"
            aria-label="الآفاق — الصفحة الرئيسية"
            className="group flex shrink-0 items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/60 sm:gap-3"
          >
            <span className="relative flex h-fit w-fit shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-brand-border/70 transition-all duration-300 group-hover:shadow-md group-hover:ring-brand-primary/30 sm:h-12 sm:w-12">
              <Image
                src={LOGO_SRC}
                alt=""
                width={150}
                height={250}
                priority
                sizes="48px"
                className="h-full w-full object-contain p-1 transition-transform duration-300 group-hover:scale-105"
              />
            </span>
            <span className="flex flex-col leading-none">
              <span className="text-[22px] font-extrabold tracking-tight text-brand-primary sm:text-2xl">
                الآفاق
              </span>
              <span className="mt-1 text-[10px] font-medium text-gray-500 sm:text-[11px]">
                مجلة أسبوعية
              </span>
            </span>
          </Link>
          <form
            method="GET"
            action="/search"
            role="search"
            className="mx-auto hidden w-full max-w-xs md:block lg:max-w-sm"
          >
            <div className="relative">
              <Search
                size={15}
                aria-hidden="true"
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="search"
                name="q"
                placeholder="ابحث عن خبر أو مقال..."
                aria-label="بحث في المقالات"
                className="h-10 w-full rounded-full border border-brand-border/80 bg-brand-bg-light/60 pr-9 pl-4 text-sm text-brand-text placeholder:text-gray-400 transition-all duration-200 hover:border-brand-primary/40 focus:border-brand-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-primary/15"
              />
            </div>
          </form>
          <div className="ms-auto flex shrink-0 items-center gap-2 md:ms-0">
            <Link
              href="/search"
              aria-label="بحث"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-brand-border/80 text-brand-text transition-colors duration-200 hover:border-brand-primary/40 hover:bg-brand-bg-light hover:text-brand-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/60 md:hidden"
            >
              <Search size={18} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
      {/* Category navigation */}
      <nav aria-label="التصنيفات الرئيسية" className="border-t border-brand-border/60 bg-white">
        <div className="mx-auto max-w-7xl px-3 sm:px-4 lg:px-6">
          <ul className="scrollbar-hide flex items-center gap-0.5 overflow-x-auto py-1.5 sm:gap-1">
            {navItems.map((category) => {
              const active = isActivePath(pathname, category.href);
              return (
                <li key={category.href} className="shrink-0">
                  <Link
                    href={category.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "group relative inline-flex items-center whitespace-nowrap rounded-lg px-2.5 py-2 text-[13px] font-bold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/60 sm:px-3 sm:text-sm",
                      active
                        ? "text-brand-primary"
                        : "text-brand-text/75 hover:bg-brand-bg-light/80 hover:text-brand-primary"
                    )}
                  >
                    {category.name}
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute inset-x-2.5 bottom-0.5 h-[3px] rounded-full bg-gradient-to-l from-brand-primary to-brand-primary-light transition-all duration-300",
                        active
                          ? "scale-x-100 opacity-100"
                          : "scale-x-0 opacity-0 group-hover:scale-x-100 group-hover:opacity-60"
                      )}
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>
      {/* Mobile drawer overlay */}
      <div
        className={cn(
          "fixed inset-0 z-40 bg-black/50 transition-opacity duration-300 md:hidden",
          menuOpen ? "opacity-100" : "pointer-events-none opacity-0"
        )}
        onClick={closeMenu}
        aria-hidden="true"
      />
      {/* Mobile drawer */}
      <aside
        id="mobile-menu"
        aria-label="القائمة الرئيسية"
        aria-hidden={!menuOpen}
        inert={!menuOpen}
        className={cn(
          "fixed inset-y-0 right-0 z-50 flex w-[min(21rem,88vw)] flex-col bg-white shadow-2xl transition-transform duration-300 ease-out md:hidden",
          menuOpen ? "translate-x-0" : "translate-x-full"
        )}
      >
        <div className="flex items-center justify-between gap-2 border-b border-brand-border/70 px-4 py-3">
          <Link
            href="/"
            onClick={closeMenu}
            className="flex items-center gap-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/60"
          >
            <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl ring-1 ring-brand-border/70">
              <Image
                src={LOGO_SRC}
                alt=""
                width={72}
                height={72}
                sizes="36px"
                className="h-full w-full object-contain p-0.5"
              />
            </span>
            <span className="text-lg font-extrabold text-brand-primary">الآفاق</span>
          </Link>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={closeMenu}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-brand-border/70 text-brand-text transition-colors duration-200 hover:bg-brand-bg-light hover:text-brand-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/60"
            aria-label="إغلاق القائمة"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-4">
          <form method="GET" action="/search" role="search" onSubmit={closeMenu} className="mb-4">
            <div className="relative">
              <Search
                size={15}
                aria-hidden="true"
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="search"
                name="q"
                placeholder="ابحث عن خبر أو مقال..."
                aria-label="بحث في المقالات"
                className="h-11 w-full rounded-xl border border-brand-border/80 bg-brand-bg-light/60 pr-9 pl-3 text-sm text-brand-text placeholder:text-gray-400 transition-all duration-200 focus:border-brand-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-primary/15"
              />
            </div>
          </form>
          <div className="mb-5 grid grid-cols-2 gap-2">
            <Link
              href="/todays_issue/"
              onClick={closeMenu}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-brand-primary to-[#0277bd] px-3 py-3 text-sm font-bold text-white shadow-sm transition-all duration-200 hover:brightness-110 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/60"
            >
              <Newspaper size={16} aria-hidden="true" />
              العدد الأخير
            </Link>
          </div>
          <p className="mb-2 px-1 text-[11px] font-bold uppercase tracking-wider text-gray-400">
            الأقسام
          </p>
          <ul className="space-y-0.5">
            {navItems.map((category) => {
              const active = isActivePath(pathname, category.href);
              return (
                <li key={category.href}>
                  <Link
                    href={category.href}
                    onClick={closeMenu}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "group flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-bold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/60",
                      active
                        ? "bg-brand-primary/10 text-brand-primary"
                        : "text-brand-text/80 hover:bg-brand-bg-light hover:text-brand-primary"
                    )}
                  >
                    {category.name}
                    <ChevronLeft
                      size={15}
                      aria-hidden="true"
                      className="text-gray-300 transition-transform duration-200 group-hover:-translate-x-0.5 group-hover:text-brand-primary"
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
        <div className="border-t border-brand-border/70 px-4 py-3">
          <Link
            href="/auth/login"
            onClick={closeMenu}
            className="flex items-center justify-center gap-2 rounded-xl border border-brand-border/80 px-3 py-2.5 text-sm font-semibold text-brand-text transition-colors duration-200 hover:border-brand-primary/40 hover:bg-brand-bg-light hover:text-brand-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/60"
          >
            <LogIn size={16} aria-hidden="true" />
            تسجيل الدخول
          </Link>
        </div>
      </aside>
    </header>
  );
}