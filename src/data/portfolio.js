import { certifications } from "./certifications";

const projects = [
  {
    num: "01",
    role: "A Digital Platform for News and Public Information",
    name: "Omah Berita",
    desc: "A modern digital news platform for local and national coverage.",
    tech: ["React", "Next JS", "Tailwind CSS"],
    image: "/images/omahbe.png",
    link: "https://omahberita.com/",
    year: "2026",
    category: "News Portal",
  },
  {
    num: "02",
    role: "Identification Environment for Trusted Identity Authentication",
    name: "Identia",
    desc: "A Web-Based Application for Monitoring, Managing, and Controlling Rooms and Occupants with Web-Enabled Access Control.",
    tech: ["PHP", "MySQL", "C++"],
    image: "/images/identia.png",
    link: "https://identiaa.vercel.app/",
    year: "2026",
    category: "Access Control",
  },
  {
    num: "03",
    role: "A Unified System for Content Creation and Management",
    name: "Omah Berita CMS",
    desc: "A comprehensive content management system for digital publishing.",
    tech: ["React", "Next JS", "Node.js"],
    image: "/images/cms.png",
    link: "https://omahberita.com/",
    year: "2026",
    category: "Web Application",
  },
  {
    num: "04",
    role: "Evolving Framework for Integrated Infrastructure Data",
    name: "Efidi",
    desc: "An Application for Data Management and Installation Official Reports of New Customers at PT Telkom Akses Malang Region.",
    tech: ["PHP", "MySQL", "Bootstrap", "Python"],
    image: "/images/efidiii.png",
    link: "https://idaman.montaklo.id/",
    year: "2025",
    category: "Web Application",
  },
  {
    num: "05",
    role: "Managing enterprise network integrity and data streams",
    name: "Montaklo",
    desc: "As the core master portal, Montaklo dynamically integrates various independent data monitoring websites",
    tech: ["React", "Next JS"],
    image: "/images/montakloo.png",
    link: "https://montaklo.id/",
    year: "2025",
    category: "Master Portal",
  },
  {
    num: "06",
    role: "IoT-Based Smart Locker Management and Access Control System",
    name: "i-LockGada",
    desc: "A smart lock system integration for secure room access.",
    tech: ["PHP", "MySQL", "C++", "IoT"],
    image: "/images/i-lockgada.png",
    link: "https://i-lockgada.vercel.app/",
    year: "2024",
    category: "Access Control",
  },
];

const row1 = [
  {
    name: "HTML5",
    icon: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/html5/html5-original.svg",
  },
  {
    name: "CSS3",
    icon: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/css3/css3-original.svg",
  },
  {
    name: "JavaScript",
    icon: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/javascript/javascript-original.svg",
  },
  {
    name: "PHP",
    icon: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/php/php-original.svg",
  },
  {
    name: "Python",
    icon: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/python/python-original.svg",
  },
  {
    name: "C++",
    icon: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/cplusplus/cplusplus-original.svg",
  },
  {
    name: "Golang",
    icon: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/go/go-original.svg",
  },
  {
    name: "Laravel",
    icon: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/laravel/laravel-original.svg",
  },
  {
    name: "Next.js",
    icon: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/nextjs/nextjs-original.svg",
  },
  {
    name: "Word",
    icon: "https://img.icons8.com/color/96/microsoft-word-2019.png",
  },
  {
    name: "Excel",
    icon: "https://img.icons8.com/color/96/microsoft-excel-2019.png",
  },
];

const row2 = [
  {
    name: "CodeIgniter",
    icon: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/codeigniter/codeigniter-plain.svg",
  },
  {
    name: "React",
    icon: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/react/react-original.svg",
  },
  {
    name: "Svelte",
    icon: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/svelte/svelte-original.svg",
  },
  {
    name: "MySQL",
    icon: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/mysql/mysql-original.svg",
  },
  {
    name: "Firebase",
    icon: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/firebase/firebase-original.svg",
  },
  {
    name: "Git",
    icon: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/git/git-original.svg",
  },
  {
    name: "Node.js",
    icon: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/nodejs/nodejs-original.svg",
  },
  {
    name: "GitHub",
    icon: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/github/github-original.svg",
  },
  {
    name: "Vercel",
    icon: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/vercel/vercel-original.svg",
  },
  {
    name: "PowerPoint",
    icon: "https://img.icons8.com/color/96/microsoft-powerpoint-2019.png",
  },
  { name: "PDF", icon: "https://img.icons8.com/color/96/pdf-2.png" },
];

const career = [
  {
    year: "2025",
    title:
      "An Undergraduate Internship Program as part of the University Academic Curriculum",
    org: "PT Telkom Akses Malang Region",
    companyLogo: "/images/telkom-akses.png",
    image: "/images/telkom.png",
  },
];


export const defaultPortfolio = {
  profile: {
    name: "Nur Hadi Imamuddin",
    label: "Personal digital portfolio",
    intro: "Hello, I'm Nur",
    accent: "Hadi",
    surname: "Imamuddin",
    logo: "/mine_nobg.png",
    birthday: "January 18, 2005",
    location: "Probolinggo, East Java, Indonesia",
    heading: "What I Do",
    description: "build modern web applications, intuitive user interfaces, and smart IoT solutions with a focus on performance and reliability.",
    blogLabel: "Blog",
    projectIntro: "Some of my",
    projectAccent: "favorite",
    projectEnd: "projects.",
    careerTitle: "Career",
    certificationTitle: "Certifications",
    certificationButton: "View Certification",
    articleTitle: "",
    articleButton: "View all articles",
    blogTitle: "Hello Again,",
    blogAccent: "World!",
    blogEnd: "",
    blogDescription: "A few stories from home, the newsroom, and the projects I’ve worked on.",
    contactHeading: "Get in touch.",
    contactFormTitle: "Send me a message",
    contactFormSubtitle: "Have a project in mind or a question about my work? I’d love to hear from you.",
    email: "nurhadiimamuddin@gmail.com",
    linkedin: "https://www.linkedin.com/in/nur-hadi-imamuddin-0b2b85377/",
    github: "https://github.com/NurHadiImamuddin18/",
    instagram: "https://www.instagram.com/hyadiv_/",
    threads: "https://www.threads.com/@hyadiv_",
    x: "https://x.com/hyadiv_",
    namePlaceholder: "Your Name",
    emailPlaceholder: "Your Email",
    messagePlaceholder: "Your Message",
    sendLabel: "Send Message",
    latestCount: "3", nextCount: "1", nextLabel: "Read next", blogColor: "#455ce9",
    navHome: "Home",
    navCv: "Curriculum Vitae",
    navProjects: "Projects",
    navCareers: "Careers",
    navCertifications: "Certifications",
    navBlog: "Blogs",
    navContact: "Contact",
    profession: "Software Engineer",
    metaDescription: "Nur Hadi Imamuddin — Software Engineer based in East Java. Building robust, user-centric systems from full-stack web applications to IoT integrations.",
    shareDescription: "Software Engineer crafting digital experiences with deep logic, sleek aesthetics, and scalable architectures.",
  },
  projects: projects.map(({ num, name, role, image, link, year }) => ({ id: num, name, role, image, link, year })),
  technologies: [row1, row2].flatMap((items, i) => items.map(({ name, icon }, j) => ({
    id: `tech-${i}-${j}`, name, image: icon, row: String(i + 1),
  }))),
  education: [
    { id: "polije", name: "State Polytechnic of Jember", description: "Computer Engineering", year: "2023 - 2026", image: "/images/polije.png" },
    { id: "smk", name: "Vocational High School of Darul Lughah Wal Karomah", description: "Software Engineering", year: "2020 - 2023", image: "/images/smk.webp" },
  ],
  careers: career.map((item, i) => ({ ...item, id: String(i + 1) })),
  certifications: certifications.map((item) => ({ ...item, id: String(item.id) })),
};
