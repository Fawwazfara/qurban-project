"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface StoryChapter {
  step: number;
  title: string;
  reference: string;
  image: string;
  alt: string;
  narrative: string;
  lesson: string;
}

const CHAPTERS: StoryChapter[] = [
  {
    step: 1,
    title: "Doa dan penantian panjang",
    reference: "QS. Ash-Shaffat: 100",
    image: "/images/story-1.webp",
    alt: "Lukisan lembah oase padang pasir saat senja dengan tenda bercahaya lentera dan bulan sabit",
    narrative:
      "Bertahun-tahun Nabi Ibrahim AS memohon keturunan yang saleh kepada Allah SWT, hingga akhirnya lahir putra yang sangat dinantikan, Nabi Ismail AS.",
    lesson: "Ketulusan doa dan kesabaran menjadi fondasi pengabdian.",
  },
  {
    step: 2,
    title: "Ujian ketaatan melalui mimpi",
    reference: "QS. Ash-Shaffat: 102",
    image: "/images/story-2.webp",
    alt: "Lukisan cahaya pagi menyinari lembah berbatu Mina dan jalan setapak kuno",
    narrative:
      "Dalam mimpinya, Nabi Ibrahim AS menerima perintah berat yang menguji apakah kecintaan kepada Allah melampaui segala kecintaan duniawi. Ia bermusyawarah dengan putranya secara jujur.",
    lesson: "Ketaatan disampaikan dengan dialog yang lembut dan penuh hormat.",
  },
  {
    step: 3,
    title: "Keteguhan hati Nabi Ismail AS",
    reference: "QS. Ash-Shaffat: 102",
    image: "/images/story-3.webp",
    alt: "Lukisan dua siluet berjubah putih berjalan tenang di punggung bukit Mina menuju cahaya fajar",
    narrative:
      "Nabi Ismail AS menjawab dengan tenang agar ayahnya melaksanakan perintah Allah tanpa ragu. Keduanya berserah diri sepenuhnya dalam keikhlasan.",
    lesson: "Keikhlasan bersama menumbuhkan ketenangan di tengah ujian.",
  },
  {
    step: 4,
    title: "Penggantian dengan seekor sembelihan",
    reference: "QS. Ash-Shaffat: 107",
    image: "/images/story-4.webp",
    alt: "Lukisan padang rumput hijau di bawah pohon zaitun dengan seekor domba berbulu putih di bawah sinar pagi",
    narrative:
      "Setelah keduanya membuktikan ketulusan, Allah SWT mengganti pengorbanan tersebut dengan seekor sembelihan yang besar, menjadi syariat ibadah qurban bagi umat manusia.",
    lesson: "Qurban bukan tentang darah dan dagingnya, melainkan ketakwaan serta kepedulian sosial.",
  },
];

export function IbrahimStory() {
  const [activeIndex, setActiveIndex] = useState(0);
  const current = CHAPTERS[activeIndex];

  return (
    <div className="rounded-panel border border-hairline bg-card p-4 sm:p-6 md:p-8 shadow-subtle">
      <div className="grid gap-6 md:gap-8 lg:grid-cols-12 lg:items-center">
        {/* Left: Cohesive editorial gouache artwork with crossfade */}
        <div className="lg:col-span-7 space-y-4">
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-card border border-hairline bg-canvas">
            {CHAPTERS.map((chap, idx) => (
              <img
                key={chap.step}
                src={chap.image}
                alt={chap.alt}
                className={cn(
                  "absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-500 ease-unslop",
                  idx === activeIndex
                    ? "opacity-100 scale-100"
                    : "opacity-0 scale-[1.02] pointer-events-none"
                )}
              />
            ))}
          </div>

          {/* Step controls */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {CHAPTERS.map((chap, idx) => (
                <button
                  key={chap.step}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Pilih bagian ${chap.step}`}
                  className={cn(
                    "h-8 rounded-tag px-3 font-mono text-[12px] tabular-nums transition-colors duration-150 ease-unslop",
                    idx === activeIndex
                      ? "bg-terracotta text-card"
                      : "bg-raised text-ink-secondary hover:text-ink"
                  )}
                >
                  0{chap.step}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  setActiveIndex((prev) => (prev === 0 ? CHAPTERS.length - 1 : prev - 1))
                }
                aria-label="Bagian sebelumnya"
                className="inline-flex h-8 w-8 items-center justify-center rounded-tag border border-hairline bg-canvas text-ink-secondary hover:bg-raised hover:text-ink transition-colors duration-150 ease-unslop"
              >
                <ChevronLeft className="h-4 w-4" strokeWidth={1.5} />
              </button>
              <button
                type="button"
                onClick={() =>
                  setActiveIndex((prev) => (prev === CHAPTERS.length - 1 ? 0 : prev + 1))
                }
                aria-label="Bagian berikutnya"
                className="inline-flex h-8 w-8 items-center justify-center rounded-tag border border-hairline bg-canvas text-ink-secondary hover:bg-raised hover:text-ink transition-colors duration-150 ease-unslop"
              >
                <ChevronRight className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>
          </div>
        </div>

        {/* Right: Narrative text */}
        <div className="lg:col-span-5 space-y-4 px-1">
          <div className="flex items-center gap-3">
            <span className="font-mono text-[12px] text-terracotta tabular-nums">
              Bagian {current.step} dari {CHAPTERS.length}
            </span>
            <span className="text-ink-muted text-[13px]">{current.reference}</span>
          </div>
          <h3 className="font-serif text-[26px] md:text-[30px] leading-[1.15] tracking-[-0.02em] text-ink font-normal">
            {current.title}
          </h3>
          <p className="text-[15px] leading-[1.65] text-ink-secondary">
            {current.narrative}
          </p>
          <div className="rounded-control border border-hairline bg-canvas p-4">
            <p className="text-[12px] text-ink-muted mb-1">Makna bagi pekurban</p>
            <p className="text-[14px] text-ink font-medium leading-[1.5]">
              {current.lesson}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
