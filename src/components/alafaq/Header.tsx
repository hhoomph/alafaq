"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { MenuIcon, SearchIcon, PdfIcon, UserIcon, CloseIcon } from "./icons";

const categories = [
  { name: "محليات", href: "/categories/22/" },
  { name: "كتاب وآراء", href: "/categories/17/" },
  { name: "أمن ومحاكم", href: "/categories/25/" },
  { name: "اقتصاد", href: "/categories/3/" },
  { name: "الآفاق الدولي", href: "/categories/10/" },
  { name: "لايت", href: "/categories/64662/" },
  { name: "الآفاق الثقافي", href: "/categories/64759/" },
  { name: "رياضة", href: "/categories/7/" },
];

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-white">
      <div className="bg-[#262626] text-white">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-10">
          <div className="flex items-center gap-3">
            <button onClick={() => setMenuOpen(!menuOpen)} className="cursor-pointer" aria-label="القائمة">
              <MenuIcon size={18} />
            </button>
            <Link href="/" className="flex items-center">
              <Image
                src="/images/alAfaqLogo0_MoreDetail-v3_x2_1362x1348.png"
                alt="الآفاق"
                width={120}
                height={32}
                className="h-8 w-auto"
                priority
              />
            </Link>
          </div>

          <div className="hidden md:flex items-center gap-6">
            <Link href="/todays_issue/" className="flex items-center gap-2 text-xs hover:text-gray-300">
              <PdfIcon size={14} />
              <span>عدد اليوم</span>
            </Link>
            <Link href="/search" className="flex items-center gap-2 text-xs hover:text-gray-300">
              <SearchIcon size={14} />
              <span>بحث</span>
            </Link>
            <Link href="/auth/login" className="flex items-center gap-2 text-xs hover:text-gray-300">
              <UserIcon size={14} />
              <span>دخول</span>
            </Link>
          </div>
        </div>
      </div>

      <nav className="border-b border-gray-200 hidden md:block">
        <div className="max-w-7xl mx-auto px-4">
          <ul className="flex items-center gap-1 overflow-x-auto py-2">
            {categories.map((category) => (
              <li key={category.href}>
                <Link
                  href={category.href}
                  className="block px-3 py-2 text-sm font-semibold text-[#005C9C] hover:bg-gray-100 whitespace-nowrap rounded-sm transition-colors"
                >
                  {category.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      {menuOpen && (
        <div className="md:hidden border-b border-gray-200 bg-white">
          <div className="max-w-7xl mx-auto px-4 py-3 space-y-2">
            <div className="flex justify-end">
              <button onClick={() => setMenuOpen(false)} className="p-2 text-gray-600" aria-label="إغلاق">
                <CloseIcon size={18} />
              </button>
            </div>
            {categories.map((category) => (
              <Link
                key={category.href}
                href={category.href}
                className="block px-2 py-2 text-sm font-semibold text-[#005C9C] hover:bg-gray-100 rounded-sm"
                onClick={() => setMenuOpen(false)}
              >
                {category.name}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
