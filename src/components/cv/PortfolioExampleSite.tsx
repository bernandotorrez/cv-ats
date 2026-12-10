/**
 * Situs portofolio contoh (data fiktif) untuk dialog "Lihat contoh". Dimuat terpisah (lazy)
 * karena PortfolioSite membawa CSS dan renderer CV yang berat.
 */
import { PortfolioSite } from "@/components/cv/PortfolioSite";
import { emptyCv, type CvData } from "@/lib/cv-types";
import { readPortfolioProjects, type PortfolioTheme } from "@/lib/portfolio";

const EXAMPLE_CV = {
  ...emptyCv,
  personal: {
    ...emptyCv.personal,
    fullName: "Sari Wulandari",
    headline: "Product Designer · UI/UX",
    location: "Bandung, Jawa Barat",
    email: "sari.wulandari@email.com",
    phone: "0812-3456-7890",
    linkedin: "linkedin.com/in/sariwulandari",
    photoUrl: "/mentor-female.webp",
    summary:
      "Desainer produk dengan 5 tahun pengalaman membangun aplikasi untuk UMKM dan fintech. Saya senang mengubah alur yang rumit jadi sederhana, lalu membuktikannya lewat data dan riset pengguna.",
  },
  experiences: [
    {
      id: "e1",
      company: "PT Kasir Nusantara",
      position: "Senior Product Designer",
      location: "Bandung",
      startDate: "Mar 2022",
      endDate: "",
      current: true,
      description:
        "- Memimpin redesain aplikasi kasir untuk 20 rb+ UMKM\n- Membangun design system dengan 120+ komponen",
    },
    {
      id: "e2",
      company: "Kawanua Fintech",
      position: "UI/UX Designer",
      location: "Jakarta",
      startDate: "Jan 2020",
      endDate: "Feb 2022",
      current: false,
      description: "- Merancang onboarding e-KYC dengan tingkat penyelesaian 87%",
    },
    {
      id: "e3",
      company: "Studio Rupa",
      position: "Junior Designer",
      location: "Bandung",
      startDate: "Jul 2019",
      endDate: "Des 2019",
      current: false,
      description: "",
    },
  ],
  educations: [
    {
      id: "d1",
      school: "Institut Teknologi Bandung",
      degree: "S1",
      field: "Desain Produk",
      startDate: "2015",
      endDate: "2019",
    },
  ],
  skills: [
    { id: "s1", name: "Figma", level: "Expert" },
    { id: "s2", name: "Riset pengguna", level: "Advanced" },
    { id: "s3", name: "Design system", level: "Advanced" },
    { id: "s4", name: "Prototyping", level: "Expert" },
  ],
  languages: [
    { id: "l1", name: "Indonesia", level: "Native" },
    { id: "l2", name: "Inggris", level: "Profesional" },
  ],
} as CvData;

const EXAMPLE_PROJECTS = readPortfolioProjects([
  {
    id: "p1",
    title: "Redesain aplikasi kasir UMKM",
    description:
      "Menyederhanakan alur pembayaran dari 6 langkah jadi 3. Waktu transaksi rata-rata turun 40% setelah rilis.",
    url: "https://www.behance.net",
    role: "Lead UI Designer",
    year: "2025",
    tags: ["Figma", "Riset pengguna", "Usability test"],
  },
  {
    id: "p2",
    title: "Onboarding e-KYC fintech",
    description: "Alur verifikasi identitas yang diselesaikan 87% pengguna baru.",
    url: "",
    role: "UI/UX Designer",
    year: "2023",
    tags: ["Mobile", "Prototyping"],
  },
  {
    id: "p3",
    title: "Design system Kasir Nusantara",
    description: "120+ komponen yang dipakai 4 tim produk, mempercepat rilis fitur baru.",
    url: "",
    role: "Design System",
    year: "2024",
    tags: ["Figma", "Dokumentasi"],
  },
]);

export default function PortfolioExampleSite({ theme }: { theme: PortfolioTheme }) {
  return (
    <PortfolioSite
      cvData={EXAMPLE_CV}
      title="Contoh"
      templateId="jakarta"
      theme={theme}
      projects={EXAMPLE_PROJECTS}
    />
  );
}
