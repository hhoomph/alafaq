import type { Metadata } from "next";
import Header from "@/components/alafaq/Header";
import Footer from "@/components/alafaq/Footer";
import { prisma } from "@/lib/prisma";

export const dynamic = 'force-dynamic'

export const metadata: Metadata = { title: "الاشتراكات" };

export default async function SubscriptionPage() {
  const plans = await prisma.subscriptionPlan.findMany({
    where: { isActive: true },
    orderBy: { price: "asc" },
  });

  return (
    <div className="min-h-screen flex flex-col">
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
            {plans.length === 0 ? (
              <p className="text-center text-gray-500 py-12">لا توجد خطط اشتراك متاحة حالياً</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {plans.map((plan) => (
                  <div key={plan.id} className="bg-white rounded-sm border border-gray-200 p-6">
                    <h3 className="font-bold text-lg mb-2">{plan.name}</h3>
                    <p className="text-sm text-gray-600 mb-4">{plan.description}</p>
                    <p className="text-2xl font-extrabold text-[#005C9D] mb-4" dir="ltr">
                      {plan.price} {plan.currency}
                      <span className="text-xs font-medium text-gray-500 mr-2">/ {plan.durationDays} يوم</span>
                    </p>
                    <ul className="text-sm text-gray-600 space-y-1">
                      {plan.features.map((feature, index) => (
                        <li key={index}>{feature}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
