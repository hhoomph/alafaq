import Header from "@/components/alafaq/Header";
import Footer from "@/components/alafaq/Footer";
import FlipbookSection from "@/components/flipbook/FlipbookSection";

export const dynamic = 'force-dynamic'

export default function TodaysIssuePage() {
  return (
    <div dir="rtl" className="min-h-screen" style={{ fontFamily: "'AlAfaq Font', 'Cairo', 'Changa', 'IBM-Plex-Sans', sans-serif" }}>
      <Header />
      <main>
        <div className="bg-gradient-to-l from-[#005C9D] to-[#4FCFFF] py-10 text-white">
          <div className="max-w-7xl mx-auto px-4">
            <h1 className="text-3xl font-bold">عدد اليوم</h1>
            <p className="text-white/80 text-sm mt-1">تصفح العدد الحالي من الجريدة بصيغة مجلة متحركة</p>
          </div>
        </div>
        <section className="max-w-7xl mx-auto px-4 py-8">
          <FlipbookSection />
        </section>
      </main>
      <Footer />
    </div>
  );
}
