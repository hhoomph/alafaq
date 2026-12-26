import type { Metadata } from "next";
import Header from "@/components/alafaq/Header";
import Footer from "@/components/alafaq/Footer";

export const metadata: Metadata = { title: "الاشتراكات - جريدة الآفاق" };

export default function SubscriptionPage() {
  return (
    <div dir="rtl" className="min-h-screen flex flex-col" style={{ fontFamily: "'AlAfaq Font', 'Cairo', 'Changa', 'IBM-Plex-Sans', sans-serif" }}>
      <Header />
      <main className="flex-1 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 py-10">
          <div className="bg-gradient-to-l from-[#005C9D] to-[#4FCFFF] py-12 text-white">
            <div className="max-w-7xl mx-auto px-4">
              <h1 className="text-3xl font-bold">الاشتراكات</h1>
              <p className="text-white/80 text-sm mt-1">خيارات الاشتراك المميزة</p>
            </div>
          </div>
          <section className="max-w-7xl mx-auto px-4 py-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white rounded-sm border border-gray-200 p-6">
                <h3 className="font-bold text-lg mb-2">الاشتراك الأساسي</h3>
                <p className="text-sm text-gray-600 mb-4">محتوى إخباري يومي مجاني.</p>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>مقالات وتقارير يومية</li>
                  <li>أخبار محلية وعالمية</li>
                </ul>
              </div>
              <div className="bg-white rounded-sm border border-gray-200 p-6">
                <h3 className="font-bold text-lg mb-2">اشتراك مميز</h3>
                <p className="text-sm text-gray-600 mb-4">محتوى حصري وبيانات متقدمة.</p>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>مقالات حصرية ومميزة</li>
                  <li>تحليلات وتفاصيل إضافية</li>
                  <li>محتوى بودكاست</li>
                </ul>
              </div>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
