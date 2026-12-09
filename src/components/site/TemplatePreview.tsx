import type { CvData } from "@/lib/cv-types";

// Preview data dengan nama orang Indonesia untuk semua template

export const previewData = {
  bali: {
    personal: {
      fullName: "Dewi Kartika Sari",
      headline: "Digital Marketing Specialist",
      email: "dewi.sari@email.com",
      phone: "0812-3456-7890",
      location: "Denpasar, Bali",
      linkedin: "linkedin.com/in/dewikartika",
      summary:
        "Profesional digital marketing dengan pengalaman 4+ tahun dalam pengelolaan kampanye media sosial, SEO, dan content marketing. Telah berhasil meningkatkan brand awareness berbagai perusahaan di Bali dan nasional.",
      summaryAlign: "left" as const,
    },
    experiences: [
      {
        id: "1",
        position: "Digital Marketing Specialist",
        company: "PT Bali Tourism Board",
        location: "Denpasar",
        startDate: "Mar 2022",
        current: true,
        endDate: "",
        description:
          "Mengelola kampanye digital untuk destinasi wisata Bali dengan budget Rp 500 juta/bulan. Meningkatkan engagement 45% dan konversi pemesanan tour 30%.",
      },
      {
        id: "2",
        position: "Social Media Specialist",
        company: "Bali Coffee Co.",
        location: "Kuta",
        startDate: "Jun 2020",
        current: false,
        endDate: "Feb 2022",
        description:
          "Membangun presence brand di Instagram, TikTok, dan Facebook dengan follower grow 200%. Membuat 100+ konten video per bulan.",
      },
    ],
    educations: [
      {
        id: "1",
        school: "Universitas Udayana",
        degree: "S1",
        field: "Ilmu Komunikasi",
        startDate: "2015",
        endDate: "2019",
        description: "Lulus dengan predikat Cum Laude, IPK 3.8",
      },
    ],
    skills: [
      { id: "1", name: "Social Media Marketing" },
      { id: "2", name: "Google Ads & Meta Ads" },
      { id: "3", name: "SEO & Content Marketing" },
      { id: "4", name: "Google Analytics" },
    ],
    languages: [
      { id: "1", name: "Bahasa Indonesia", level: "Native" },
      { id: "2", name: "English", level: "Advanced" },
    ],
    certificates: [{ id: "1", name: "Google Digital Garage", issuer: "Google", date: "2023" }],
  } as CvData,
  jakarta: {
    personal: {
      fullName: "Ahmad Rizki Pratama",
      headline: "Full Stack Software Engineer",
      email: "ahmad.rizki@techmail.id",
      phone: "0878-1234-5678",
      location: "Jakarta Selatan",
      linkedin: "linkedin.com/in/ahmadrizki",
      website: "ahmadrizki.dev",
      summary:
        "Software engineer dengan 5+ tahun pengalaman dalam pengembangan aplikasi web dan mobile. Spesialisasi dalam ekosistem JavaScript/TypeScript dan cloud infrastructure.",
      summaryAlign: "left" as const,
    },
    experiences: [
      {
        id: "1",
        position: "Senior Software Engineer",
        company: "TokoTalk Indonesia",
        location: "Jakarta",
        startDate: "Jan 2023",
        current: true,
        endDate: "",
        description:
          "Tech lead untuk tim e-commerce dengan 5 engineer. Migrasi monolithic ke microservices menggunakan Kubernetes dan AWS.",
      },
      {
        id: "2",
        position: "Software Engineer",
        company: "Gojek Indonesia",
        location: "Jakarta",
        startDate: "Mar 2020",
        current: false,
        endDate: "Des 2022",
        description:
          "Mengembangkan fitur driver app dan customer app dengan React Native. Implementasi real-time notification system.",
      },
    ],
    educations: [
      {
        id: "1",
        school: "Institut Teknologi Bandung",
        degree: "S1",
        field: "Teknik Informatika",
        startDate: "2014",
        endDate: "2018",
        description: "Fokus pada sistem terdistribusi dan cloud computing",
      },
    ],
    skills: [
      { id: "1", name: "React & Next.js" },
      { id: "2", name: "Node.js & Express" },
      { id: "3", name: "TypeScript" },
      { id: "4", name: "AWS & Docker" },
    ],
    languages: [
      { id: "1", name: "Bahasa Indonesia", level: "Native" },
      { id: "2", name: "English", level: "Professional" },
    ],
    certificates: [
      { id: "1", name: "AWS Certified Solutions Architect", issuer: "Amazon", date: "2023" },
    ],
  } as CvData,
  makassar: {
    personal: {
      fullName: "Nurul Hidayati",
      headline: "HR Manager & Talent Acquisition",
      email: "nurul.hidayati@corp-mail.com",
      phone: "0813-9876-5432",
      location: "Makassar, Sulawesi Selatan",
      linkedin: "linkedin.com/in/nurulhidayati",
      summary:
        "HR professional dengan pengalaman 7+ tahun di perusahaan multinasional dan startup. Spesialisasi dalam talent acquisition dan organizational development.",
      summaryAlign: "left" as const,
    },
    experiences: [
      {
        id: "1",
        position: "HR Manager",
        company: "Bank Sulawesi Selatan",
        location: "Makassar",
        startDate: "Jan 2022",
        current: true,
        endDate: "",
        description:
          "Memimpin tim HR dengan 8 staff. Menyusun talent succession plan dan leadership development program.",
      },
      {
        id: "2",
        position: "Talent Acquisition Lead",
        company: "Grab Indonesia",
        location: "Makassar",
        startDate: "Mar 2019",
        current: false,
        endDate: "Des 2021",
        description:
          "Memimpin recruitment untuk area Sulawesi & Kalimantan dengan target 150 posisi/tahun.",
      },
    ],
    educations: [
      {
        id: "1",
        school: "Universitas Hasanuddin",
        degree: "S1",
        field: "Psikologi Industri & Organisasi",
        startDate: "2012",
        endDate: "2016",
        description: "Aktif di organisasi kemahasiswaan",
      },
    ],
    skills: [
      { id: "1", name: "Talent Acquisition" },
      { id: "2", name: "HRIS & ATS Platforms" },
      { id: "3", name: "Performance Management" },
      { id: "4", name: "Employee Relations" },
    ],
    languages: [
      { id: "1", name: "Bahasa Indonesia", level: "Native" },
      { id: "2", name: "English", level: "Business" },
    ],
    certificates: [{ id: "1", name: "SPMB (HR Strategist)", issuer: "PPRI", date: "2022" }],
  } as CvData,
  bandung: {
    personal: {
      fullName: "Rizky Ramadhan",
      headline: "UI/UX Designer",
      email: "rizky.ramadhan@designhub.co",
      phone: "0821-8765-4321",
      location: "Bandung, Jawa Barat",
      linkedin: "linkedin.com/in/rizkyramadhan",
      website: "rizkyramadhan.design",
      summary:
        "Desainer UI/UX dengan passion dalam menciptakan pengalaman digital yang intuitif. 4+ tahun pengalaman dalam desain aplikasi mobile dan design system.",
      summaryAlign: "left" as const,
    },
    experiences: [
      {
        id: "1",
        position: "Senior UI/UX Designer",
        company: "DANA Indonesia",
        location: "Bandung",
        startDate: "Jul 2022",
        current: true,
        endDate: "",
        description:
          "Lead designer untuk fitur e-wallet utama dengan 15 juta+ users. Membuat design system yang digunakan 8 tim product.",
      },
      {
        id: "2",
        position: "UI/UX Designer",
        company: "Traveloka",
        location: "Jakarta",
        startDate: "Jan 2020",
        current: false,
        endDate: "Jun 2022",
        description:
          "Designer untuk tim flights & hotels booking flow. Mengurangi checkout abandonment 35%.",
      },
    ],
    educations: [
      {
        id: "1",
        school: "Politeknik Negeri Bandung",
        degree: "D4",
        field: "Teknik Informatika - Desain Grafis",
        startDate: "2014",
        endDate: "2018",
        description: "Fokus pada interactive media dan user experience design",
      },
    ],
    skills: [
      { id: "1", name: "Figma & Sketch" },
      { id: "2", name: "Prototyping" },
      { id: "3", name: "User Research" },
      { id: "4", name: "Design System" },
    ],
    languages: [
      { id: "1", name: "Bahasa Indonesia", level: "Native" },
      { id: "2", name: "English", level: "Advanced" },
    ],
    certificates: [
      { id: "1", name: "Google UX Design Certificate", issuer: "Google/Coursera", date: "2023" },
    ],
  } as CvData,
  medan: {
    personal: {
      fullName: "Putri Ayu Wulandari",
      headline: "Finance Manager",
      email: "putri.wulandari@finance.co.id",
      phone: "0812-5678-9012",
      location: "Medan, Sumatera Utara",
      linkedin: "linkedin.com/in/putriayuwulandari",
      summary:
        "Professional finance dengan pengalaman 8+ tahun di industri manufaktur dan perbankan. Spesialisasi dalam financial analysis, budgeting, dan tax planning.",
      summaryAlign: "left" as const,
    },
    experiences: [
      {
        id: "1",
        position: "Finance Manager",
        company: "PTPN IV Palm Oil",
        location: "Medan",
        startDate: "Jan 2021",
        current: true,
        endDate: "",
        description:
          "Memimpin tim finance dengan 12 staff. Menyusun annual budget dan financial forecast. Tax planning yang menghemat Rp 2M/tahun.",
      },
      {
        id: "2",
        position: "Senior Accountant",
        company: "Bank Mandiri",
        location: "Medan",
        startDate: "Mar 2017",
        current: false,
        endDate: "Des 2020",
        description:
          "Financial reporting dan analysis untuk branch dengan asset Rp 500M. Audit coordination dengan KAP Big Four.",
      },
    ],
    educations: [
      {
        id: "1",
        school: "Universitas Indonesia",
        degree: "S1",
        field: "Akuntansi",
        startDate: "2010",
        endDate: "2014",
        description: "Lulus dengan predikat Cum Laude",
      },
      {
        id: "2",
        school: "CPA Indonesia",
        degree: "CPA",
        field: "Professional Certification",
        startDate: "2018",
        endDate: "2018",
        description: "Certified Public Accountant",
      },
    ],
    skills: [
      { id: "1", name: "Financial Analysis" },
      { id: "2", name: "SAP & Oracle" },
      { id: "3", name: "Tax Planning" },
      { id: "4", name: "Budgeting" },
    ],
    languages: [
      { id: "1", name: "Bahasa Indonesia", level: "Native" },
      { id: "2", name: "English", level: "Advanced" },
    ],
    certificates: [{ id: "1", name: "CPA Indonesia", issuer: "IAPI", date: "2018" }],
  } as CvData,
  semarang: {
    personal: {
      fullName: "Bayu Setiawan",
      headline: "Project Manager",
      email: "bayu.setiawan@pm.co.id",
      phone: "0813-2468-1357",
      location: "Semarang, Jawa Tengah",
      linkedin: "linkedin.com/in/bayusetiawan",
      summary:
        "Project manager bersertifikasi PMP dengan pengalaman 6+ tahun mengelola proyek IT dan konstruksi. Track record menyelesaikan proyek tepat waktu dan within budget.",
      summaryAlign: "left" as const,
    },
    experiences: [
      {
        id: "1",
        position: "Project Manager",
        company: "PT Pertamina Patra Niaga",
        location: "Semarang",
        startDate: "Jun 2022",
        current: true,
        endDate: "",
        description:
          "Mengelola 5 proyek IT concurrently dengan total nilai Rp 15M. Implementasi Agile methodology yang meningkatkan delivery speed 40%.",
      },
      {
        id: "2",
        position: "Assistant PM",
        company: "PT Wijaya Karya",
        location: "Jakarta",
        startDate: "Jan 2019",
        current: false,
        endDate: "Mei 2022",
        description:
          "Assisted dalam pengelolaan proyek infrastruktur Rp 50M+. Koordinasi dengan 20+ vendor dan subcontractor.",
      },
    ],
    educations: [
      {
        id: "1",
        school: "Universitas Diponegoro",
        degree: "S1",
        field: "Teknik Sipil",
        startDate: "2013",
        endDate: "2017",
        description: "Fokus pada construction management",
      },
    ],
    skills: [
      { id: "1", name: "Project Management" },
      { id: "2", name: "Agile & Scrum" },
      { id: "3", name: "MS Project" },
      { id: "4", name: "Risk Management" },
    ],
    languages: [
      { id: "1", name: "Bahasa Indonesia", level: "Native" },
      { id: "2", name: "English", level: "Business" },
    ],
    certificates: [
      { id: "1", name: "PMP Certification", issuer: "PMI", date: "2023" },
      { id: "2", name: "Scrum Master", issuer: "Scrum.org", date: "2022" },
    ],
  } as CvData,
  surabaya: {
    personal: {
      fullName: "Maya Putri Anggraini",
      headline: "Supply Chain Manager",
      email: "maya.anggraini@supply.id",
      phone: "0821-3456-7890",
      location: "Surabaya, Jawa Timur",
      linkedin: "linkedin.com/in/mayaanggraini",
      summary:
        "Supply chain profesional dengan pengalaman 7+ tahun di industri FMCG dan manufaktur. Spesialisasi dalam procurement optimization dan logistics management.",
      summaryAlign: "left" as const,
    },
    experiences: [
      {
        id: "1",
        position: "Supply Chain Manager",
        company: "PT Gudang Garam",
        location: "Surabaya",
        startDate: "Mar 2021",
        current: true,
        endDate: "",
        description:
          "Memimpin tim SCM dengan 25 staff. Implementasi Vendor Management System yang menghemat biaya procurement 15%. Optimasi rute distribusi.",
      },
      {
        id: "2",
        position: "Procurement Supervisor",
        company: "PT Semen Indonesia",
        location: "Gresik",
        startDate: "Agt 2017",
        current: false,
        endDate: "Feb 2021",
        description:
          "Mengelola pengadaan material konstruksi Rp 20M/tahun. Negosiasi kontrak dengan 50+ supplier. Vendor performance evaluation system.",
      },
    ],
    educations: [
      {
        id: "1",
        school: "ITS Surabaya",
        degree: "S1",
        field: "Teknik Industri",
        startDate: "2012",
        endDate: "2016",
        description: "Fokus pada operations research dan logistics",
      },
      {
        id: "2",
        school: "CIPS",
        degree: "CIPS Certification",
        field: "Purchasing",
        startDate: "2019",
        endDate: "2019",
      },
    ],
    skills: [
      { id: "1", name: "Procurement" },
      { id: "2", name: "SAP MM" },
      { id: "3", name: "Logistics Management" },
      { id: "4", name: "Supplier Negotiation" },
    ],
    languages: [
      { id: "1", name: "Bahasa Indonesia", level: "Native" },
      { id: "2", name: "English", level: "Advanced" },
      { id: "3", name: "Jawa", level: "Native" },
    ],
    certificates: [{ id: "1", name: "CIPS Level 5", issuer: "CIPS", date: "2019" }],
  } as CvData,
  yogya: {
    personal: {
      fullName: "Dimas Prasetyo",
      headline: "Content Creator & Strategist",
      email: "dimas.prasetyo@creative.id",
      phone: "0878-9012-3456",
      location: "Yogyakarta",
      linkedin: "linkedin.com/in/dimasprasetyo",
      website: "dimasprasetyo.my.id",
      summary:
        "Content creator dengan 4+ tahun pengalaman menciptakan konten digital yang engaging. Spesialisasi dalam storytelling dan brand content strategy untuk millennial dan Gen Z.",
      summaryAlign: "left" as const,
    },
    experiences: [
      {
        id: "1",
        position: "Content Strategist",
        company: "IDN Media",
        location: "Jakarta",
        startDate: "Jan 2023",
        current: true,
        endDate: "",
        description:
          "Merancang content strategy untuk 3 brand. Viral campaign dengan 5M+ reach organik. Partnership dengan 20+ KOL.",
      },
      {
        id: "2",
        position: "Senior Content Creator",
        company: "Brilliant Publishing",
        location: "Yogyakarta",
        startDate: "Mar 2020",
        current: false,
        endDate: "Des 2022",
        description:
          "Memproduksi konten video dan written content untuk social media. YouTube channel growth dari 10K ke 500K subscribers.",
      },
    ],
    educations: [
      {
        id: "1",
        school: "UGM Yogyakarta",
        degree: "S1",
        field: "Komunikasi",
        startDate: "2015",
        endDate: "2019",
        description: "Fokus pada digital communication dan media studies",
      },
    ],
    skills: [
      { id: "1", name: "Content Strategy" },
      { id: "2", name: "Video Production" },
      { id: "3", name: "Social Media" },
      { id: "4", name: "Copywriting" },
    ],
    languages: [
      { id: "1", name: "Bahasa Indonesia", level: "Native" },
      { id: "2", name: "English", level: "Advanced" },
      { id: "3", name: "Jawa", level: "Native" },
    ],
    certificates: [{ id: "1", name: "Google Digital Marketing", issuer: "Google", date: "2023" }],
  } as CvData,
  malang: {
    personal: {
      fullName: "Bagus Aditya",
      headline: "UI/UX & Creative Designer",
      email: "bagus.aditya@creative.id",
      phone: "0812-9876-5432",
      location: "Malang, Jawa Timur",
      linkedin: "linkedin.com/in/bagusaditya",
      website: "bagusaditya.design",
      summary:
        "UI/UX & Creative Designer dengan 5+ tahun pengalaman menciptakan produk digital dan branding yang intuitif serta estetis. Berpengalaman memimpin tim kreatif dalam merancang interface web/app yang user-centric dan meningkatkan konversi user sebesar 40%.",
      summaryAlign: "left" as const,
    },
    experiences: [
      {
        id: "1",
        position: "Senior UI/UX Designer",
        company: "PT Creative Studio Malang",
        location: "Malang",
        startDate: "Jan 2022",
        current: true,
        endDate: "",
        description:
          "Memimpin tim desainer dalam merancang ulang mobile app untuk 5 klien enterprise. Meningkatkan skor kepuasan pengguna sebesar 35% dan mempercepat proses design-to-development handoff.",
      },
      {
        id: "2",
        position: "Product Designer",
        company: "GoTo Financial",
        location: "Jakarta",
        startDate: "Jul 2019",
        current: false,
        endDate: "Des 2021",
        description:
          "Merancang wireframe, user flow, dan high-fidelity mockups untuk fitur pembayaran digital. Berkolaborasi dengan product manager dan engineer untuk merilis 3 fitur utama.",
      },
    ],
    educations: [
      {
        id: "1",
        school: "Universitas Brawijaya",
        degree: "S1",
        field: "Desain Komunikasi Visual",
        startDate: "2015",
        endDate: "2019",
        description: "Fokus pada interaksi digital dan visual branding. Lulus dengan IPK 3.75.",
      },
    ],
    skills: [
      { id: "1", name: "UI/UX Design" },
      { id: "2", name: "Wireframing & Prototyping" },
      { id: "3", name: "Figma & Adobe CC" },
      { id: "4", name: "Interaction Design" },
    ],
    languages: [
      { id: "1", name: "Bahasa Indonesia", level: "Native" },
      { id: "2", name: "English", level: "Professional" },
    ],
    certificates: [
      {
        id: "1",
        name: "Certified Interaction Designer",
        issuer: "Interaction Design Foundation",
        date: "2022",
      },
    ],
  } as CvData,
  ubud: {
    personal: {
      fullName: "Rian Cahyadi",
      headline: "Senior Creative Director & Brand Strategist",
      email: "rian.cahyadi@studio.com",
      phone: "0813-8765-4321",
      location: "Ubud, Bali",
      linkedin: "linkedin.com/in/riancahyadi",
      website: "riancahyadi.co",
      summary:
        "Senior Creative Director dengan 7+ tahun pengalaman memimpin kampanye visual dan strategi brand untuk berbagai klien internasional. Spesialis dalam digital art direction, corporate branding, dan interaksi visual modern. Sukses meluncurkan 15+ kampanye kreatif berskala nasional.",
      summaryAlign: "left" as const,
    },
    experiences: [
      {
        id: "1",
        position: "Senior Creative Director",
        company: "PT Bali Creative Agency",
        location: "Ubud, Bali",
        startDate: "Jan 2021",
        current: true,
        endDate: "",
        description:
          "Memimpin divisi kreatif dan merancang strategi visual untuk kampanye brand global. Meningkatkan kepuasan klien sebesar 45% dan berhasil memenangkan 3 penghargaan desain bergengsi di tingkat regional.",
      },
      {
        id: "2",
        position: "Lead Visual Designer",
        company: "Arah Studio",
        location: "Jakarta",
        startDate: "Agt 2018",
        current: false,
        endDate: "Des 2020",
        description:
          "Bertanggung jawab atas arsitektur identitas visual brand dan aset digital klien. Berkolaborasi dengan product team untuk mendesain aset kampanye marketing terintegrasi.",
      },
    ],
    educations: [
      {
        id: "1",
        school: "Institut Teknologi Bandung",
        degree: "S1",
        field: "Desain Komunikasi Visual",
        startDate: "2014",
        endDate: "2018",
        description:
          "Lulus dengan predikat Cum Laude. Aktif dalam organisasi kemahasiswaan bidang seni rupa.",
      },
    ],
    skills: [
      { id: "1", name: "Creative Direction" },
      { id: "2", name: "Brand Strategy" },
      { id: "3", name: "Visual Art & Layout" },
      { id: "4", name: "Design Systems" },
    ],
    languages: [
      { id: "1", name: "Bahasa Indonesia", level: "Native" },
      { id: "2", name: "English", level: "Fluent" },
    ],
    certificates: [
      {
        id: "1",
        name: "Advanced Art Direction",
        issuer: "Creative Academy",
        date: "2021",
      },
    ],
  } as CvData,
  bogor: {
    personal: {
      fullName: "Andi Pratama",
      headline: "Peneliti & Analis Data",
      email: "andi.pratama@research.id",
      phone: "0812-3456-7890",
      location: "Bogor, Jawa Barat",
      linkedin: "linkedin.com/in/andipratama",
      website: "andipratama.com",
      summary:
        "Peneliti dan Analis Data dengan pengalaman 5+ tahun dalam bidang riset lingkungan dan analisis data spasial. Berpengalaman dalam mengelola proyek penelitian berskala nasional dan publikasi jurnal terindeks Scopus.",
      summaryAlign: "left" as const,
    },
    experiences: [
      {
        id: "1",
        position: "Senior Researcher",
        company: "Lembaga Ilmu Pengetahuan",
        location: "Bogor",
        startDate: "Jan 2020",
        current: true,
        endDate: "",
        description:
          "Memimpin tim peneliti dalam proyek konservasi keanekaragaman hayati. Mengumpulkan dan menganalisis data spasial menggunakan ArcGIS dan R. Menerbitkan 3 makalah ilmiah di jurnal internasional.",
      },
      {
        id: "2",
        position: "Data Analyst",
        company: "Pusat Riset Agrikultur",
        location: "Bogor",
        startDate: "Mar 2017",
        current: false,
        endDate: "Des 2019",
        description:
          "Bertanggung jawab atas pengolahan data statistik pertanian. Berkolaborasi dengan peneliti utama untuk mengembangkan model prediksi hasil panen berbasis machine learning.",
      },
    ],
    educations: [
      {
        id: "1",
        school: "Institut Pertanian Bogor",
        degree: "S2",
        field: "Ilmu Komputer & Analisis Data",
        startDate: "2015",
        endDate: "2017",
        description: "Lulus dengan predikat Cum Laude (IPK 3.90). Fokus pada data mining.",
      },
    ],
    skills: [
      { id: "1", name: "Data Analysis (R, Python)" },
      { id: "2", name: "Spatial Analysis (ArcGIS)" },
      { id: "3", name: "Machine Learning" },
      { id: "4", name: "Scientific Writing" },
    ],
    languages: [
      { id: "1", name: "Bahasa Indonesia", level: "Native" },
      { id: "2", name: "English", level: "Professional" },
    ],
    certificates: [
      {
        id: "1",
        name: "Data Science Specialization",
        issuer: "Coursera",
        date: "2021",
      },
    ],
  } as CvData,
  padang: {
    personal: {
      fullName: "Rina Marlina",
      headline: "Financial Analyst",
      email: "rina.marlina@email.com",
      phone: "0813-2233-4455",
      location: "Padang, Sumatera Barat",
      linkedin: "linkedin.com/in/rinamarlina",
      summary:
        "Financial Analyst dengan 4+ tahun pengalaman di perbankan dan BUMN. Terbiasa menyusun laporan keuangan, analisis anggaran, dan model proyeksi untuk mendukung keputusan manajemen.",
      summaryAlign: "justify" as const,
    },
    experiences: [
      {
        id: "1",
        position: "Financial Analyst",
        company: "Bank Nagari",
        location: "Padang",
        startDate: "Feb 2022",
        current: true,
        endDate: "",
        description:
          "• Menyusun laporan kinerja keuangan bulanan untuk 32 kantor cabang\n• Membangun model proyeksi kredit yang memangkas waktu analisis 40%\n• Mendampingi audit internal dan eksternal tanpa temuan material",
      },
      {
        id: "2",
        position: "Staf Akuntansi",
        company: "PT Semen Padang",
        location: "Padang",
        startDate: "Jul 2020",
        current: false,
        endDate: "Jan 2022",
        description:
          "• Mengelola rekonsiliasi bank dan jurnal penyesuaian bulanan\n• Mengotomasi laporan aging piutang dengan Excel Power Query",
      },
    ],
    educations: [
      {
        id: "1",
        school: "Universitas Andalas",
        degree: "S1",
        field: "Akuntansi",
        startDate: "2016",
        endDate: "2020",
        description: "IPK 3.71 · Asisten Laboratorium Akuntansi Keuangan",
      },
    ],
    skills: [
      { id: "1", name: "Financial Modeling" },
      { id: "2", name: "Budgeting & Forecasting" },
      { id: "3", name: "Microsoft Excel (Advanced)" },
      { id: "4", name: "SAP FI" },
      { id: "5", name: "Power BI" },
    ],
    languages: [
      { id: "1", name: "Bahasa Indonesia", level: "Native" },
      { id: "2", name: "English", level: "Professional" },
    ],
    certificates: [
      {
        id: "1",
        name: "Certified Financial Analyst (Level 1)",
        issuer: "CFA Institute",
        date: "2023",
      },
    ],
    internships: [],
    organizations: [
      {
        id: "1",
        name: "Himpunan Mahasiswa Akuntansi Unand",
        role: "Bendahara Umum",
        startDate: "2018",
        endDate: "2019",
        description: "• Mengelola anggaran organisasi senilai Rp120 juta per tahun",
      },
    ],
  } as CvData,
  manado: {
    personal: {
      fullName: "Kevin Lumowa",
      headline: "Product Designer",
      email: "kevin.lumowa@email.com",
      phone: "0821-7788-9900",
      location: "Manado, Sulawesi Utara",
      linkedin: "linkedin.com/in/kevinlumowa",
      website: "kevinlumowa.design",
      summary:
        "Product Designer dengan 5 tahun pengalaman merancang aplikasi mobile dan web untuk startup fintech dan travel. Menggabungkan riset pengguna, desain sistem, dan prototyping untuk menghasilkan produk yang mudah dipakai.",
      summaryAlign: "left" as const,
    },
    experiences: [
      {
        id: "1",
        position: "Senior Product Designer",
        company: "Torang Travel",
        location: "Remote",
        startDate: "Mar 2022",
        current: true,
        endDate: "",
        description:
          "• Memimpin redesain alur pemesanan yang menaikkan konversi 23%\n• Membangun design system dengan 120+ komponen di Figma\n• Mentoring 3 desainer junior",
      },
      {
        id: "2",
        position: "UI/UX Designer",
        company: "Kawanua Fintech",
        location: "Jakarta",
        startDate: "Jan 2019",
        current: false,
        endDate: "Feb 2022",
        description:
          "• Merancang onboarding e-KYC dengan tingkat penyelesaian 87%\n• Menjalankan 40+ sesi usability testing",
      },
    ],
    educations: [
      {
        id: "1",
        school: "Universitas Sam Ratulangi",
        degree: "S1",
        field: "Teknik Informatika",
        startDate: "2014",
        endDate: "2018",
      },
    ],
    skills: [
      { id: "1", name: "Figma", level: "Expert" },
      { id: "2", name: "User Research", level: "Advanced" },
      { id: "3", name: "Prototyping", level: "Expert" },
      { id: "4", name: "Design System", level: "Advanced" },
      { id: "5", name: "HTML & CSS", level: "Intermediate" },
    ],
    languages: [
      { id: "1", name: "Bahasa Indonesia", level: "Native" },
      { id: "2", name: "English", level: "Fluent" },
    ],
    certificates: [{ id: "1", name: "Google UX Design", issuer: "Coursera", date: "2021" }],
    internships: [],
    organizations: [
      {
        id: "1",
        name: "Komunitas Desainer Manado",
        role: "Co-founder",
        startDate: "2020",
        endDate: "Sekarang",
        description: "• Mengadakan meetup desain bulanan dengan 300+ anggota",
      },
    ],
  } as CvData,
  solo: {
    personal: {
      fullName: "Dimas Prasetyo",
      headline: "Legal Counsel",
      email: "dimas.prasetyo@email.com",
      phone: "0812-4455-6677",
      location: "Surakarta, Jawa Tengah",
      linkedin: "linkedin.com/in/dimasprasetyo",
      summary:
        "Legal Counsel dengan 6 tahun pengalaman di bidang hukum korporasi, perjanjian komersial, dan kepatuhan. Terbiasa mendampingi transaksi bernilai miliaran rupiah dan menyederhanakan risiko hukum menjadi rekomendasi bisnis yang jelas.",
      summaryAlign: "justify" as const,
    },
    experiences: [
      {
        id: "1",
        position: "Legal Counsel",
        company: "PT Batik Nusantara Tbk",
        location: "Surakarta",
        startDate: "Apr 2021",
        current: true,
        endDate: "",
        description:
          "• Meninjau dan menegosiasikan 150+ perjanjian distribusi dan kemitraan per tahun\n• Menyusun kebijakan kepatuhan anti-korupsi yang diadopsi di 14 anak usaha\n• Menurunkan sengketa kontrak 35% lewat standardisasi template perjanjian",
      },
      {
        id: "2",
        position: "Associate",
        company: "Hadi & Rekan Law Firm",
        location: "Semarang",
        startDate: "Agu 2018",
        current: false,
        endDate: "Mar 2021",
        description:
          "• Melakukan uji tuntas hukum untuk 12 transaksi akuisisi\n• Mendampingi klien dalam 20+ perkara perdata di pengadilan negeri",
      },
    ],
    educations: [
      {
        id: "1",
        school: "Universitas Sebelas Maret",
        degree: "S1",
        field: "Ilmu Hukum",
        startDate: "2014",
        endDate: "2018",
        description: "IPK 3.78 · Lulus dengan pujian",
      },
    ],
    skills: [
      { id: "1", name: "Hukum Korporasi" },
      { id: "2", name: "Contract Drafting" },
      { id: "3", name: "Legal Due Diligence" },
      { id: "4", name: "Compliance & GCG" },
      { id: "5", name: "Negosiasi" },
    ],
    languages: [
      { id: "1", name: "Bahasa Indonesia", level: "Native" },
      { id: "2", name: "English", level: "Professional" },
    ],
    certificates: [
      { id: "1", name: "Pendidikan Khusus Profesi Advokat", issuer: "PERADI", date: "2019" },
      { id: "2", name: "Certified Compliance Officer", issuer: "LSP MKS", date: "2022" },
    ],
    internships: [],
    organizations: [],
  } as CvData,
  lombok: {
    personal: {
      fullName: "Ayu Lestari",
      headline: "Growth Marketing Lead",
      email: "ayu.lestari@email.com",
      phone: "0819-3344-5566",
      location: "Mataram, NTB",
      linkedin: "linkedin.com/in/ayulestari",
      website: "ayulestari.id",
      summary:
        "Growth marketer dengan 5 tahun pengalaman membesarkan startup travel dan e-commerce. Menggabungkan data, eksperimen, dan cerita brand untuk menumbuhkan pengguna secara berkelanjutan.",
      summaryAlign: "left" as const,
    },
    experiences: [
      {
        id: "1",
        position: "Growth Marketing Lead",
        company: "Rinjani Trip",
        location: "Mataram",
        startDate: "Jan 2022",
        current: true,
        endDate: "",
        description:
          "• Menaikkan pengguna aktif bulanan dari 40 rb ke 180 rb dalam 18 bulan\n• Menjalankan 60+ eksperimen A/B di funnel pemesanan\n• Memimpin tim 5 orang: konten, performance ads, dan CRM",
      },
      {
        id: "2",
        position: "Digital Marketing Specialist",
        company: "Sasak Commerce",
        location: "Remote",
        startDate: "Mar 2019",
        current: false,
        endDate: "Des 2021",
        description:
          "• Menurunkan biaya akuisisi pelanggan 32% lewat optimasi kampanye Meta dan Google\n• Membangun program afiliasi dengan 400+ kreator lokal",
      },
    ],
    educations: [
      {
        id: "1",
        school: "Universitas Mataram",
        degree: "S1",
        field: "Manajemen",
        startDate: "2015",
        endDate: "2019",
      },
    ],
    skills: [
      { id: "1", name: "Growth Strategy", level: "Expert" },
      { id: "2", name: "Performance Ads", level: "Expert" },
      { id: "3", name: "SQL & Analytics", level: "Advanced" },
      { id: "4", name: "Copywriting", level: "Advanced" },
      { id: "5", name: "Figma", level: "Intermediate" },
    ],
    languages: [
      { id: "1", name: "Bahasa Indonesia", level: "Native" },
      { id: "2", name: "English", level: "Fluent" },
    ],
    certificates: [
      { id: "1", name: "Google Ads Search", issuer: "Google", date: "2023" },
      { id: "2", name: "Growth Marketing", issuer: "CXL Institute", date: "2022" },
    ],
    internships: [],
    organizations: [
      {
        id: "1",
        name: "Komunitas Startup Lombok",
        role: "Ketua",
        startDate: "2021",
        endDate: "Sekarang",
        description: "• Menyelenggarakan demo day tahunan untuk 25+ startup lokal",
      },
    ],
  } as CvData,
  kupang: {
    personal: {
      fullName: "Yohana Ndun",
      headline: "Content Creator & Copywriter",
      email: "yohana.ndun@email.com",
      phone: "0852-1122-3344",
      location: "Kupang, NTT",
      linkedin: "linkedin.com/in/yohanandun",
      website: "yohanandun.id",
      summary:
        "Content creator dan copywriter dengan 4 tahun pengalaman membangun brand lewat video pendek, kampanye media sosial, dan tulisan yang bikin orang berhenti scroll. Terbiasa bekerja cepat dengan data performa konten.",
      summaryAlign: "left" as const,
    },
    experiences: [
      {
        id: "1",
        position: "Lead Content Creator",
        company: "Sasando Studio",
        location: "Kupang",
        startDate: "Feb 2023",
        current: true,
        endDate: "",
        description:
          "• Menaikkan pengikut TikTok brand dari 8 rb ke 210 rb dalam 14 bulan\n• Memproduksi 30+ video pendek per bulan bersama tim 4 orang\n• Menyusun content pillar dan kalender konten untuk 6 klien",
      },
      {
        id: "2",
        position: "Copywriter",
        company: "Flobamora Digital",
        location: "Remote",
        startDate: "Jun 2021",
        current: false,
        endDate: "Jan 2023",
        description:
          "• Menulis naskah iklan dengan CTR rata-rata 2,8%\n• Membuat panduan tone of voice untuk 3 brand lokal",
      },
    ],
    educations: [
      {
        id: "1",
        school: "Universitas Nusa Cendana",
        degree: "S1",
        field: "Ilmu Komunikasi",
        startDate: "2017",
        endDate: "2021",
      },
    ],
    skills: [
      { id: "1", name: "Short-form Video", level: "Expert" },
      { id: "2", name: "Copywriting", level: "Expert" },
      { id: "3", name: "CapCut & Premiere", level: "Advanced" },
      { id: "4", name: "Social Analytics", level: "Advanced" },
      { id: "5", name: "Canva", level: "Intermediate" },
    ],
    languages: [
      { id: "1", name: "Bahasa Indonesia", level: "Native" },
      { id: "2", name: "English", level: "Professional" },
    ],
    certificates: [
      { id: "1", name: "Meta Certified Creative Strategist", issuer: "Meta", date: "2023" },
      { id: "2", name: "Content Marketing", issuer: "HubSpot Academy", date: "2022" },
    ],
    internships: [],
    organizations: [],
  } as CvData,
  cirebon: {
    personal: {
      fullName: "Raka Pratama",
      headline: "Frontend Developer",
      email: "raka.pratama@email.com",
      phone: "0857-6677-8899",
      location: "Cirebon, Jawa Barat",
      linkedin: "linkedin.com/in/rakapratama",
      website: "github.com/rakapratama",
      summary:
        "Frontend developer dengan 4 tahun pengalaman membangun aplikasi web yang cepat dan mudah diakses. Suka mengubah desain Figma jadi antarmuka React yang rapi, dan sesekali membuat game kecil di waktu luang.",
      summaryAlign: "left" as const,
    },
    experiences: [
      {
        id: "1",
        position: "Frontend Developer",
        company: "Batik Tech",
        location: "Cirebon",
        startDate: "Jan 2022",
        current: true,
        endDate: "",
        description:
          "• Memangkas waktu muat dashboard dari 6 detik ke 1,4 detik\n• Membangun pustaka komponen React yang dipakai 5 produk\n• Menaikkan skor aksesibilitas Lighthouse ke 98",
      },
      {
        id: "2",
        position: "Web Developer",
        company: "Kanoman Creative",
        location: "Remote",
        startDate: "Agu 2020",
        current: false,
        endDate: "Des 2021",
        description: "• Mengembangkan 20+ situs company profile dengan Next.js",
      },
    ],
    educations: [
      {
        id: "1",
        school: "Universitas Swadaya Gunung Jati",
        degree: "S1",
        field: "Teknik Informatika",
        startDate: "2016",
        endDate: "2020",
      },
    ],
    skills: [
      { id: "1", name: "React" },
      { id: "2", name: "TypeScript" },
      { id: "3", name: "Next.js" },
      { id: "4", name: "Tailwind CSS" },
      { id: "5", name: "Accessibility" },
      { id: "6", name: "Figma" },
    ],
    languages: [
      { id: "1", name: "Bahasa Indonesia", level: "Native" },
      { id: "2", name: "English", level: "Professional" },
    ],
    certificates: [{ id: "1", name: "Meta Front-End Developer", issuer: "Coursera", date: "2022" }],
    internships: [],
    organizations: [],
  } as CvData,
};

// Template mapping untuk halaman /template
export const templateMap = {
  bali: { name: "Bali", premium: false },
  jakarta: { name: "Jakarta", premium: false },
  makassar: { name: "Makassar", premium: true },
  bandung: { name: "Bandung", premium: false },
  medan: { name: "Medan", premium: false },
  semarang: { name: "Semarang", premium: false },
  surabaya: { name: "Surabaya", premium: true },
  yogya: { name: "Yogyakarta", premium: false },
  malang: { name: "Malang", premium: true },
  ubud: { name: "Ubud", premium: true },
  bogor: { name: "Bogor", premium: true },
  padang: { name: "Padang", premium: true },
  manado: { name: "Manado", premium: true },
  solo: { name: "Solo", premium: true },
  lombok: { name: "Lombok", premium: true },
  kupang: { name: "Kupang", premium: true },
  cirebon: { name: "Cirebon", premium: true },
} as const;

export type TemplateSlug = keyof typeof previewData;
