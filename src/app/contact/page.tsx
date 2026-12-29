import type { Metadata } from "next";
import Header from "@/components/alafaq/Header";
import Footer from "@/components/alafaq/Footer";
import { Mail, Phone, MapPin } from "lucide-react";
import { getSiteSettings } from "@/lib/db/queries";
export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: "اتصال بنا" };
function settingText(settings: Record<string, unknown>, key: string, fallback: string): string {
  const value = settings[key];
  return typeof value === "string" && value.trim() ? value : fallback;
}
export default async function ContactPage() {
  const settings = await getSiteSettings();
  const address = settingText(settings, "contact_address", "قم، شارع جمهوری، زقاق 2، رقم 15");
  const phone = settingText(settings, "contact_phone", "32900538 25 98+");
  const email = settingText(settings, "contact_email", "info@alafaq.com");
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 py-10">
          <div className="bg-gradient-to-l from-[#005C9D] to-[#4FCFFF] py-12 text-white">
            <div className="max-w-7xl mx-auto px-4">
              <h1 className="text-3xl font-bold">اتصال بنا</h1>
              <p className="text-white/80 text-sm mt-1">وسيلة التواصل مع فريق جريدة الآفاق</p>
            </div>
          </div>
          <section className="max-w-7xl mx-auto px-4 py-8 rtl:">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white rounded-sm border border-gray-200 p-6 text-center">
                <MapPin size={24} className="mx-auto text-alafaq-blue" />
                <h3 className="font-bold mt-3 mb-1">العنوان</h3>
                <p className="text-sm text-gray-600">{address}</p>
              </div>
              <div className="bg-white rounded-sm border border-gray-200 p-6 text-center">
                <Phone size={24} className="mx-auto text-alafaq-blue" />
                <h3 className="font-bold mt-3 mb-1">الهاتف</h3>
                <p className="text-sm text-gray-600" dir="rtl">{phone}</p>
              </div>
              <div className="bg-white rounded-sm border border-gray-200 p-6 text-center">
                <Mail size={24} className="mx-auto text-alafaq-blue" />
                <h3 className="font-bold mt-3 mb-1">البريد الإلكتروني</h3>
                <p className="text-sm text-gray-600" dir="ltr">{email}</p>
              </div>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}