import type { Metadata } from "next";
import Header from "@/components/alafaq/Header";
import Footer from "@/components/alafaq/Footer";

export const metadata: Metadata = { title: "عن الآفاق - جريدة الآفاق" };

export default function AboutPage() {
  return (
    <div dir="rtl" className="min-h-screen flex flex-col" style={{ fontFamily: "'AlAfaq Font', 'Cairo', 'Changa', 'IBM-Plex-Sans', sans-serif" }}>
      <Header />
      <main className="flex-1 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 py-10">
          <div className="bg-gradient-to-l from-[#005C9D] to-[#4FCFFF] py-12 text-white">
            <div className="max-w-7xl mx-auto px-4">
              <h1 className="text-3xl font-bold">عن الآفاق</h1>
              <p className="text-white/80 text-sm mt-1">جريدة الآفاق - منصة إخبارية عربية</p>
            </div>
          </div>
          <section className="max-w-7xl mx-auto px-4 py-8">
            <h2 className="text-xl font-bold mb-4 text-gray-900">من نحن</h2>
            <p className="text-gray-600 leading-relaxed mb-4">
              جريدة الآفاق منصة إخبارية عربية تعنى بإعادة بناء محتوى الأخبار المحلية والعالمية وفق أعلى معايير الجودة.
              نحرص على تقديم تقارير وتحليلات وتقارير خاصة تغطي الكويت والمنطقة العربية والعالم.
            </p>
            <p className="text-gray-600 leading-relaxed">
              نؤمن بأن الإعلام الحقيقي يجب أن يقدم محتوى موثوقا وسريعا، ونعمل على جمع أحدث الأخبار وتوفيرها في شكل مقالات ومنشورات ومقارنات.
            </p>
          </section>
          <section className="max-w-7xl mx-auto px-4 pb-12">
            <h2 className="text-xl font-bold mb-4 text-gray-900">مقالات ذات صلة</h2>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>محليات - الأخبار المحلية</li>
              <li>اقتصاد - الأخبار الاقتصادية</li>
              <li>الآفاق الدولي - الأخبار العالمية</li>
            </ul>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
