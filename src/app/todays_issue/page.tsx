import Header from "@/components/alafaq/Header";
import Footer from "@/components/alafaq/Footer";
import FlipbookSection from "@/components/flipbook/FlipbookSection";
import { getLatestFlipbookIssue } from "@/lib/flipbook";

export const dynamic = 'force-dynamic'

export default async function TodaysIssuePage() {
  const issue = await getLatestFlipbookIssue();
  return (
    <div className="min-h-screen">
      <Header />
      <main>
        <div className="bg-gradient-to-l from-[#005C9D] to-[#4FCFFF] py-10 text-white">
          <div className="max-w-7xl mx-auto px-4">
            <h1 className="text-3xl font-bold">عدد اليوم</h1>
            <p className="text-white/80 text-sm mt-1">تصفح العدد الحالي من الجريدة بصيغة مجلة متحركة</p>
          </div>
        </div>
        <section className="max-w-7xl mx-auto px-4 py-8">
          {issue ? (
            <FlipbookSection issue={issue} />
          ) : (
            <p className="text-center text-gray-500 py-12">لا توجد أعداد منشورة بعد</p>
          )}
        </section>
      </main>
      <Footer />
    </div>
  );
}
