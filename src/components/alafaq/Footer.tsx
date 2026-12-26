import Link from "next/link";
import Image from 'next/image'
import { TwitterIcon, WhatsAppIcon, TelegramIcon, InstagramIcon, FacebookIcon, YoutubeIcon, TikTokIcon } from "./icons";

export default function Footer() {
  return (
    <footer className="bg-[#262626] text-white mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Logo and Social */}
          <div className="md:col-span-1">
            <div className="mb-4">
              <Image
        src="/images/alAfaqLogo0_MoreDetail-v3_x2_1362x1348.png"
        alt="الآفاق"
        width={800}
        height={450}
        className="h-12 w-auto brightness-0 invert"
      />
            </div>
            <p className="text-xs text-gray-400 mb-4">رئيس التحرير: وليد عبداللطيف النصف</p>
            <p className="text-xs text-gray-400 mb-4">نائب رئيس التحرير: عبدالله غازي المضف</p>
            {/* Social Icons */}
            <div className="flex flex-wrap gap-2">
              <span className="social-icon !bg-white/10 hover:!bg-white/20">
                <TwitterIcon size={14} color="white" />
              </span>
              <span className="social-icon !bg-white/10 hover:!bg-white/20">
                <WhatsAppIcon size={15} color="white" />
              </span>
              <span className="social-icon !bg-white/10 hover:!bg-white/20">
                <TikTokIcon size={14} color="white" />
              </span>
              <span className="social-icon !bg-white/10 hover:!bg-white/20">
                <InstagramIcon size={15} color="white" />
              </span>
              <span className="social-icon !bg-white/10 hover:!bg-white/20">
                <FacebookIcon size={8} color="white" />
              </span>
              <span className="social-icon !bg-white/10 hover:!bg-white/20">
                <TwitterIcon size={16} color="white" />
              </span>
              <span className="social-icon !bg-white/10 hover:!bg-white/20">
                <YoutubeIcon size={16} color="white" />
              </span>
              <span className="social-icon !bg-white/10 hover:!bg-white/20">
                <TelegramIcon size={18} color="white" />
              </span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-bold text-sm mb-4">الأقسام</h4>
            <ul className="space-y-2 text-sm text-gray-300">
              <li><Link href="/categories/22/" className="hover:text-white transition-colors">محليات</Link></li>
              <li><Link href="/categories/17/" className="hover:text-white transition-colors">كتاب وآراء</Link></li>
              <li><Link href="/categories/25/" className="hover:text-white transition-colors">أمن ومحاكم</Link></li>
              <li><Link href="/categories/3/" className="hover:text-white transition-colors">اقتصاد</Link></li>
              <li><Link href="/categories/10/" className="hover:text-white transition-colors">الآفاق الدولي</Link></li>
              <li><Link href="/categories/7/" className="hover:text-white transition-colors">رياضة</Link></li>
            </ul>
          </div>

          {/* More Links */}
          <div>
            <h4 className="font-bold text-sm mb-4">روابط سريعة</h4>
            <ul className="space-y-2 text-sm text-gray-300">
              <li><Link href="/todays_issue/" className="hover:text-white transition-colors">عدد اليوم</Link></li>
              <li><Link href="/electrony/" className="hover:text-white transition-colors">أرشيف الآفاق</Link></li>
              <li><Link href="/allAuthors/" className="hover:text-white transition-colors">كتاب الآفاق</Link></li>
              <li><Link href="/albums/" className="hover:text-white transition-colors">معرض الصور</Link></li>
              <li><Link href="/categories/64746/" className="hover:text-white transition-colors">بودكاست</Link></li>
            </ul>
          </div>
        </div>

        {/* Copyright */}
        <div className="border-t border-gray-700 mt-8 pt-6 text-center text-xs text-gray-500">
          <p>جميع الحقوق محفوظة © 2026 جريدة الآفاق</p>
        </div>
      </div>
    </footer>
  );
}