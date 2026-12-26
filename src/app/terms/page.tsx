import type { Metadata } from "next";
import Header from "@/components/alafaq/Header";
import Footer from "@/components/alafaq/Footer";

export const metadata: Metadata = { title: "شروط الاستخدام - جريدة الآفاق" };

export default function TermsPage() {
  return (
    <div dir="rtl" className="min-h-screen flex flex-col" style={{ fontFamily: "'AlAfaq Font', 'Cairo', 'Changa', 'IBM-Plex-Sans', sans-serif" }}>
      <Header />
      <main className="flex-1 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 py-10">
          <div className="bg-gradient-to-l from-[#005C9D] to-[#4FCFFF] py-12 text-white">
            <div className="max-w-7xl mx-auto px-4">
              <h1 className="text-3xl font-bold">شروط الاستخدام</h1>
              <p className="text-white/80 text-sm mt-1">بين أطر عمل استخدام المنصة</p>
            </div>
          </div>
          <section className="max-w-7xl mx-auto px-4 py-8">
            <h2 className="text-xl font-bold mb-4 text-gray-900">1. الخدمة</h2>
            <p className="text-gray-600 leading-relaxed mb-4">
              توفر المنصة محتوى إخباري عربي متنوع، بما في ذلك الأخبار المحلية والعالمية والمقالات والبودكاست.
            </p>
            <h2 className="text-xl font-bold mb-4 text-gray-900">2. الاستخدام المسموح</h2>
            <p className="text-gray-600 leading-relaxed mb-4">
              يمكن للمستخدم التصفح والاستخدام المشروع دون تغيير المحتوى، مع الالتزام بجميع القوانين واللوائح.
            </p>
            <h2 className="text-xl font-bold mb-4 text-gray-900">3. الاشتراكات</h2>
            <p className="text-gray-600 leading-relaxed">
              الخدمات المميزة تتطلب اشتراكا. لمعرفة الخيارات والأسعار، راجع صفحة الاشتراكات.
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
