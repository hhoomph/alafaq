import type { Metadata } from "next";
import Header from "@/components/alafaq/Header";
import Footer from "@/components/alafaq/Footer";

export const metadata: Metadata = { title: "سياسة الخصوصية - جريدة الآفاق" };

export default function PrivacyPage() {
  return (
    <div dir="rtl" className="min-h-screen flex flex-col" style={{ fontFamily: "'AlAfaq Font', 'Cairo', 'Changa', 'IBM-Plex-Sans', sans-serif" }}>
      <Header />
      <main className="flex-1 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 py-10">
          <div className="bg-gradient-to-l from-[#005C9D] to-[#4FCFFF] py-12 text-white">
            <div className="max-w-7xl mx-auto px-4">
              <h1 className="text-3xl font-bold">سياسة الخصوصية</h1>
              <p className="text-white/80 text-sm mt-1">كيف نحمي بياناتك</p>
            </div>
          </div>
          <section className="max-w-7xl mx-auto px-4 py-8">
            <h2 className="text-xl font-bold mb-4 text-gray-900">معلومات نخزنها</h2>
            <p className="text-gray-600 leading-relaxed mb-4">
              نخزن معلومات الحساب (الاسم، البريد الإلكتروني) للتحقق من الأدوار والإدارة، ونخزن بيانات المقالات والتحريرات التي ترفعها.
            </p>
            <p className="text-gray-600 leading-relaxed mb-4">
              نستخدم بياناتك لتقديم الخدمات والإشعارات، ونعرض محتوى الأخبار للمستخدمين بما يخصهم.
            </p>
            <p className="text-gray-600 leading-relaxed">
              إذا كنت ترغب في حذف بياناتك، يمكنك التواصل معنا عبر البريد info@alafaq.com.
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
