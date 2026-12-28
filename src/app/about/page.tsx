import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/alafaq/Header";
import Footer from "@/components/alafaq/Footer";
import { getSiteSettings } from "@/lib/db/queries";
import { getCategories } from "@/lib/data-adapter";

export const dynamic = 'force-dynamic'

export const metadata: Metadata = { title: "عن الآفاق" };

export default async function AboutPage() {
  const [settings, categories] = await Promise.all([getSiteSettings(), getCategories()]);
  const siteName = typeof settings.site_name === "string" && settings.site_name ? settings.site_name : "الآفاق";
  const siteDescription =
    typeof settings.site_description === "string" && settings.site_description
      ? settings.site_description
      : "جريدة الآفاق - منصة إخبارية عربية";
  const aboutText =
    typeof settings.about_text === "string" && settings.about_text
      ? settings.about_text
      : "جريدة الآفاق منصة إخبارية عربية تعنى بإعادة بناء محتوى الأخبار المحلية والعالمية وفق أعلى معايير الجودة. نحرص على تقديم تقارير وتحليلات وتقارير خاصة تغطي الكويت والمنطقة العربية والعالم.";

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 py-10">
          <div className="bg-gradient-to-l from-[#005C9D] to-[#4FCFFF] py-12 text-white">
            <div className="max-w-7xl mx-auto px-4">
              <h1 className="text-3xl font-bold">عن {siteName}</h1>
              <p className="text-white/80 text-sm mt-1">{siteDescription}</p>
            </div>
          </div>
          <section className="max-w-7xl mx-auto px-4 py-8">
            <h2 className="text-xl font-bold mb-4 text-gray-900">من نحن</h2>
            <p className="text-gray-600 leading-relaxed mb-4">{aboutText}</p>
            <p className="text-gray-600 leading-relaxed">
              نؤمن بأن الإعلام الحقيقي يجب أن يقدم محتوى موثوقا وسريعا، ونعمل على جمع أحدث الأخبار وتوفيرها في شكل مقالات ومنشورات ومقارنات.
            </p>
          </section>
          {categories.length > 0 && (
            <section className="max-w-7xl mx-auto px-4 pb-12">
              <h2 className="text-xl font-bold mb-4 text-gray-900">أقسام الموقع</h2>
              <ul className="space-y-2 text-sm text-gray-600">
                {categories.slice(0, 6).map((category) => (
                  <li key={category.id}>
                    <Link href={`/category/${encodeURIComponent(category.slug)}`} className="hover:text-[#005C9D] hover:underline">
                      {category.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
