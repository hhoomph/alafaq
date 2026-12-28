import Link from "next/link";
import { TwitterIcon, WhatsAppIcon, TelegramIcon, InstagramIcon, FacebookIcon, YoutubeIcon, TikTokIcon, CloseIcon } from "./icons";

export default function TopBar() {
  return (
    <aside className="fixed inset-y-0 right-0 z-50 w-80 max-w-[85vw] h-dvh translate-x-full bg-brand-dark-bg text-white shadow-2xl transition-transform duration-300 overflow-y-auto overscroll-contain">
      {/* Editors Info Bar */}
      <div className="flex flex-col gap-4 px-5 py-4 border-b border-white/10">
        <div className="flex flex-col gap-2 text-xs text-gray-300">
          <p>رئيس التحرير: وليد عبداللطيف النصف</p>
          <span className="block h-px w-12 bg-white/20" />
          <p>نائب رئيس التحرير: عبدالله غازي المضف</p>
        </div>

        <div>
          {/* Social Media Icons */}
          <div className="flex flex-wrap gap-2">
            <a href="#" aria-label="تويتر" className="inline-flex items-center justify-center w-9 h-9 sm:w-8 sm:h-8 rounded-full bg-white/10 hover:bg-white/20 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50">
              <TwitterIcon size={14} />
            </a>
            <a href="#" aria-label="واتساب" className="inline-flex items-center justify-center w-9 h-9 sm:w-8 sm:h-8 rounded-full bg-white/10 hover:bg-white/20 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50">
              <WhatsAppIcon size={15} />
            </a>
            <a href="#" aria-label="تيك توك" className="inline-flex items-center justify-center w-9 h-9 sm:w-8 sm:h-8 rounded-full bg-white/10 hover:bg-white/20 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50">
              <TikTokIcon size={14} />
            </a>
            <a href="#" aria-label="إنستغرام" className="inline-flex items-center justify-center w-9 h-9 sm:w-8 sm:h-8 rounded-full bg-white/10 hover:bg-white/20 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50">
              <InstagramIcon size={15} />
            </a>
            <a href="#" aria-label="فيسبوك" className="inline-flex items-center justify-center w-9 h-9 sm:w-8 sm:h-8 rounded-full bg-white/10 hover:bg-white/20 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50">
              <FacebookIcon size={8} />
            </a>
            <a href="#" aria-label="إكس" className="inline-flex items-center justify-center w-9 h-9 sm:w-8 sm:h-8 rounded-full bg-white/10 hover:bg-white/20 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50">
              <TwitterIcon size={24} />
            </a>
            <a href="#" aria-label="يوتيوب" className="inline-flex items-center justify-center w-9 h-9 sm:w-8 sm:h-8 rounded-full bg-white/10 hover:bg-white/20 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50">
              <YoutubeIcon size={20} />
            </a>
            <a href="#" aria-label="تيليغرام" className="inline-flex items-center justify-center w-9 h-9 sm:w-8 sm:h-8 rounded-full bg-white/10 hover:bg-white/20 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50">
              <TelegramIcon size={16} />
            </a>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <Link href="/electrony/" className="text-xs text-gray-300 hover:text-white transition-colors rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50">
            عرض أرشيف الأعداد
          </Link>
        </div>
      </div>

      {/* Mid Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
        <button type="button" className="p-2 text-gray-300 hover:text-white transition-colors rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50" aria-label="إغلاق">
          <CloseIcon size={16} color="white" />
        </button>
        <div className="flex items-center gap-4">
          <Link href="/category/podcast/" className="flex items-center justify-center w-11 h-11 sm:w-10 sm:h-10 rounded-full bg-white/10 hover:bg-white/20 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50" aria-label="بودكاست">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 25 25">
              <g fill="none" fillRule="evenodd">
                <g fill="#fff" stroke="#fff" strokeWidth=".4">
                  <g>
                    <path d="M9.365 24.136l1.007-1.745.719-1.245.03-.052c-.766-.626-1.29-1.47-1.537-2.387-.222-.83-.217-1.72.044-2.565l.238.137 1.323.765c.353.203.808.081 1.012-.272.204-.353.082-.809-.27-1.013l-1.324-.764-.337-.194.741-1.284.337.195 1.323.763c.354.204.809.083 1.013-.271.204-.353.082-.808-.272-1.012l-1.323-.764-.336-.195.74-1.284.338.195 1.323.763c.353.205.808.082 1.012-.27.204-.354.082-.81-.27-1.013l-1.324-.764-.238-.137c.602-.649 1.37-1.098 2.2-1.32 1.145-.308 2.406-.18 3.507.455 1.101.636 1.842 1.664 2.15 2.81.222.83.216 1.72-.045 2.565l-.237-.137-1.297-.75c-.354-.203-.809-.08-1.013.272-.204.354-.082.809.271 1.013l1.298.749.336.194-.74 1.284-.338-.194-1.297-.75c-.353-.203-.808-.081-1.012.272-.204.353-.082.808.27 1.013l1.298.748.337.195-.741 1.284-.337-.195-1.297-.749c-.354-.204-.81-.081-1.013.272-.204.353-.082.808.271 1.012l1.297.75.238.136c-.602.649-1.37 1.099-2.2 1.32-.917.246-1.91.214-2.835-.137l-.03.053-.719 1.244-1.007 1.746 1.283.74 1.196-2.07c.84.125 1.69.073 2.496-.143 1.422-.381 2.708-1.27 3.555-2.585l.156-.255.23-.398.74-1.284.742-1.284.741-1.284.23-.397c.84-1.456 1.009-3.121.604-4.633-.405-1.512-1.384-2.87-2.84-3.71-1.454-.841-3.12-1.01-4.633-.605-1.511.406-2.87 1.385-3.71 2.84l-.23.398-.74 1.284-.742 1.284-.741 1.283-.23.398-.15.26.007.003c-.715 1.391-.842 2.95-.461 4.37.216.807.596 1.57 1.124 2.234l-1.195 2.071 1.284.741z" />
                  </g>
                </g>
              </g>
            </svg>
          </Link>
          <div className="flex flex-col items-center gap-2">
            <button className="px-4 py-2 text-xs font-semibold rounded-sm bg-brand-primary text-white hover:bg-[#014a80] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50" type="button">
              الاشتراكات
            </button>
            <Link href="/auth/login" className="text-xs text-gray-300 hover:text-white transition-colors rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50">
              تسجيل الدخول
            </Link>
          </div>
        </div>
      </div>
    </aside>
  );
}


