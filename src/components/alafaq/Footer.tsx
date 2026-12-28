"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { TwitterIcon, WhatsAppIcon, TelegramIcon, InstagramIcon, FacebookIcon, YoutubeIcon, TikTokIcon } from "./icons";
interface FooterCategory {
  id: string;
  name: string;
  slug: string;
}
type SiteSettings = Record<string, string | number | boolean | Record<string, unknown> | unknown[]>;
function settingString(settings: SiteSettings, key: string, fallback = ""): string {
  const value = settings[key];
  return typeof value === "string" && value.trim() ? value : fallback;
}
export default function Footer() {
  const [categories, setCategories] = useState<FooterCategory[]>([]);
  const [settings, setSettings] = useState<SiteSettings>({});
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/categories", { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : []))
      .then((data: unknown) => {
        if (Array.isArray(data)) {
          setCategories(
            data
              .filter((item): item is FooterCategory =>
                Boolean(item && typeof item.id === "string" && typeof item.name === "string" && typeof item.slug === "string")
              )
              .map((item) => ({ id: item.id, name: item.name, slug: item.slug }))
          );
        }
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        console.error("Failed to load footer categories:", error);
      });
    fetch("/api/site-settings", { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : {}))
      .then((data: unknown) => {
        if (data && typeof data === "object" && !Array.isArray(data)) {
          setSettings(data as SiteSettings);
        }
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        console.error("Failed to load site settings:", error);
      });
    return () => controller.abort();
  }, []);
  const siteName = settingString(settings, "site_name", "الآفاق");
  const siteDescription = settingString(settings, "site_description", "");
  const editorInChief = settingString(settings, "editor_in_chief", "عليرضا مكتب دار");
  const deputyEditor = settingString(settings, "deputy_editor", "رضا رستمي");
  const contactEmail = settingString(settings, "contact_email", "");
  const contactPhone = settingString(settings, "contact_phone", "");
  const contactAddress = settingString(settings, "contact_address", "");
  const socialHref = (key: string) => settingString(settings, key, "#");
  const socialLinks = [
    { key: "social_twitter", label: "تويتر", icon: <TwitterIcon size={14} color="white" /> },
    { key: "social_whatsapp", label: "واتساب", icon: <WhatsAppIcon size={15} color="white" /> },
    { key: "social_tiktok", label: "تيك توك", icon: <TikTokIcon size={14} color="white" /> },
    { key: "social_instagram", label: "إنستغرام", icon: <InstagramIcon size={15} color="white" /> },
    { key: "social_facebook", label: "فيسبوك", icon: <FacebookIcon size={8} color="white" /> },
    { key: "social_x", label: "إكس", icon: <TwitterIcon size={16} color="white" /> },
    { key: "social_youtube", label: "يوتيوب", icon: <YoutubeIcon size={16} color="white" /> },
    { key: "social_telegram", label: "تيليغرام", icon: <TelegramIcon size={18} color="white" /> },
  ];
  return (
    <footer className="bg-brand-dark-bg text-white mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8 sm:gap-10">
          {/* Logo and Social */}
          <div className="md:col-span-1">
            <div className="mb-4">
              <Image
                src="/images/alAfaqLogo0_MoreDetail-v3_x2_1362x1348.png"
                alt={siteName}
                width={800}
                height={450}
                className="h-10 sm:h-12 w-auto brightness-0 invert"
              />
            </div>
            {siteDescription && <p className="text-xs text-gray-400 mb-3">{siteDescription}</p>}
            <p className="text-xs text-gray-400 mb-1">رئيس التحرير: {editorInChief}</p>
            <p className="text-xs text-gray-400 mb-4">المشرف التحرير: {deputyEditor}</p>
            {(contactAddress || contactPhone || contactEmail) && (
              <div className="mb-4 space-y-1 text-xs text-gray-400">
                {contactAddress && <p>{contactAddress}</p>}
                {contactPhone && <p dir="ltr">{contactPhone}</p>}
                {contactEmail && <p dir="ltr">{contactEmail}</p>}
              </div>
            )}
            {/* Social Icons */}
            <div className="flex flex-wrap gap-2">
              {socialLinks.map(({ key, label, icon }) => (
                <a
                  key={key}
                  href={socialHref(key)}
                  target={socialHref(key) === "#" ? undefined : "_blank"}
                  rel={socialHref(key) === "#" ? undefined : "noopener noreferrer"}
                  aria-label={label}
                  className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
                >
                  {icon}
                </a>
              ))}
            </div>
          </div>
          {/* Quick Links */}
          <div>
            <h4 className="font-bold text-sm mb-4">الأقسام</h4>
            <ul className="space-y-2 text-sm text-gray-300">
              {categories.map((category) => (
                <li key={category.id}>
                  <Link
                    href={`/category/${encodeURIComponent(category.slug)}`}
                    className="hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 rounded-sm"
                  >
                    {category.name}
                  </Link>
                </li>
              ))}
              {categories.length === 0 && (
                <li>
                  <Link href="/" className="hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 rounded-sm">
                    الرئيسية
                  </Link>
                </li>
              )}
            </ul>
          </div>
          {/* More Links */}
          <div>
            <h4 className="font-bold text-sm mb-4">روابط سريعة</h4>
            <ul className="space-y-2 text-sm text-gray-300">
              <li><Link href="/todays_issue/" className="hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 rounded-sm">عدد اليوم</Link></li>
              <li><Link href="/electrony/" className="hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 rounded-sm">أرشيف الآفاق</Link></li>
              <li><Link href="/allAuthors/" className="hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 rounded-sm">كتاب الآفاق</Link></li>
              <li><Link href="/albums/" className="hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 rounded-sm">معرض الصور</Link></li>
              <li><Link href="/masterclass/" className="hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 rounded-sm">ماستر كلاس</Link></li>
              <li><Link href="/contact/" className="hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 rounded-sm">اتصل بنا</Link></li>
              <li><a href="https://www.ofoghhawzah.ir/" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 rounded-sm">موقع الافق حوزه</a></li>
            </ul>
          </div>
        </div>
        {/* Copyright */}
        <div className="border-t border-gray-700 mt-8 pt-6 text-center text-xs text-gray-400">
          <p>جميع الحقوق محفوظة © {new Date().getFullYear()} {siteName}</p>
        </div>
      </div>
    </footer>
  );
}