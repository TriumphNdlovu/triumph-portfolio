// All portfolio content lives here so every app (and the SEO summary) reads
// from one source.

export const PROFILE = {
  name: "Triumph Ndlovu",
  firstName: "Triumph",
  role: "Junior Software Engineer",
  company: "MIP Holdings",
  degree: "BSc Computer Science",
  university: "University of Pretoria",
  email: "realtriumphndlovu@gmail.com",
  phone: "+27 82 779 3863",
  phoneHref: "tel:+27827793863",
  avatar: "/profilePicture.png",
  avatarAlt: "/profilePicture-funk.png",
  githubUser: "TriumphNdlovu",
  links: {
    github: "https://github.com/TriumphNdlovu",
    linkedin: "https://www.linkedin.com/in/triumph-ndlovu-425b73274/",
    whatsapp: "https://wa.me/27827793863",
    blog: "https://tiny-mooncake-80a739.netlify.app/",
    source: "https://github.com/TriumphNdlovu/triumph-portfolio",
  },
  bio: [
    "I'm a Computer Science graduate from the University of Pretoria, currently working as a Junior Software Engineer at MIP Holdings.",
    "I contribute to the development and maintenance of Sanlam's life insurance systems under the Individual Life and Risk division. My role involves enhancing core business logic, resolving production issues, and supporting system upgrades to ensure performance and reliability.",
    "Outside of work, I enjoy exploring modern web technologies like Next.js, Node.js, Tailwind CSS and Java to build clean and scalable applications.",
  ],
};

/** Résumé file in /public, used by every download button. */
export const RESUME_PDF = "/resume.pdf";
export const RESUME_FILENAME = "Triumph-Ndlovu-Resume.pdf";

/** "Now" widget on the desktop and the phone home screen. Keep it current. */
export const NOW = {
  headline: "Building life insurance systems",
  detail: "Core business logic, production fixes and upgrades for Sanlam's Individual Life & Risk division at MIP Holdings.",
  exploring: ["Next.js", "Node.js", "Tailwind CSS", "Java"],
  city: "Pretoria",
  timeZone: "Africa/Johannesburg",
};

export type ProjectKind = "Web App" | "Mobile App" | "Desktop App" | "Website";

export interface Project {
  id: string;
  title: string;
  kind: ProjectKind;
  ai?: boolean;
  description: string;
  techStack: string[];
  imageUrl: string;
  github: string;
}

export const PROJECTS: Project[] = [
  {
    id: "logitech",
    title: "Logitech Mouse Configurator",
    kind: "Desktop App",
    description:
      "A lightweight Python tool to customise Logitech mouse behaviour: hold-based macros, keyboard shortcuts, mouse sensitivity control and a system-tray background controller.",
    techStack: ["Python", "pystray", "hidapi"],
    imageUrl: "/Logitech_project.png",
    github: "https://github.com/TriumphNdlovu/Logitech_Mouse_Configurator",
  },
  {
    id: "tqg",
    title: "TQG Tickets",
    kind: "Web App",
    description:
      "A complete solution for creating, distributing and managing event tickets, with a focus on secure transactions and preventing ticket duplication.",
    techStack: ["React", "Supabase", "Tailwind CSS", "TypeScript", "Vercel", "Firebase Edge Functions", "Nodemailer"],
    imageUrl: "/TQGShop.png",
    github: "https://github.com/TriumphNdlovu/taquila-gang-events",
  },
  {
    id: "tlt",
    title: "TLT Media Website",
    kind: "Website",
    description: "A modern website for a media company that specialises in video production and photography.",
    techStack: ["Next.js", "Tailwind CSS", "TypeScript", "Vercel", "Cloudinary"],
    imageUrl: "/tlt-media.png",
    github: "https://github.com/TriumphNdlovu/tlt-media",
  },
  {
    id: "jobman",
    title: "Jobman",
    kind: "Web App",
    ai: true,
    description:
      "An AI-powered career recommendation tool that helps users explore career paths based on their skills, education and interests — with tailored suggestions and an explanation of why each career might be a good fit.",
    techStack: ["Angular", "Tailwind CSS", "TypeScript", "Google Generative AI", "Vercel", "Render"],
    imageUrl: "/jobman.png",
    github: "https://github.com/TriumphNdlovu/jobman",
  },
  {
    id: "commitlog",
    title: "Commit Log",
    kind: "Website",
    description:
      "My blog: a space to share thoughts, experiences and insights on technology, software development and the random things I'm curious about as a developer.",
    techStack: ["HTML", "CSS", "Tailwind CSS", "TypeScript"],
    imageUrl: "/Commit_log.png",
    github: "https://github.com/TriumphNdlovu/com-log",
  },
  {
    id: "smartserve",
    title: "SmartServe AI",
    kind: "Web App",
    ai: true,
    description:
      "A self-service AI portal that gives clear and accurate insurance policy answers on demand, 24/7.",
    techStack: ["HTML", "CSS", "JavaScript", "Grok API"],
    imageUrl: "/SmartServe_AI.png",
    github: "https://github.com/TriumphNdlovu/SmartServe_code",
  },
  {
    id: "sweatsession",
    title: "Sweat Session",
    kind: "Mobile App",
    description:
      "A social, location-based mobile app that lets users schedule workout sessions with friends, track progress, view friends' personal bests and earn rewards for reaching fitness goals.",
    techStack: ["Angular", "Ionic", "Firebase", "Tailwind CSS", "TypeScript"],
    imageUrl: "/sweatsession.webp",
    github: "https://github.com/COS301-SE-2023/SweatSession",
  },
  {
    id: "pos",
    title: "Desktop POS System",
    kind: "Desktop App",
    description:
      "A user-friendly point-of-sale desktop app that streamlines sales and inventory for retail businesses, with barcode scanning, real-time inventory updates and secure transaction processing.",
    techStack: ["Java Swing", "Maven", "JPA", "Barcode Scanning", "PostgreSQL"],
    imageUrl: "/pos_system.png",
    github: "https://github.com/TriumphNdlovu/pos_system",
  },
];

export interface Job {
  title: string;
  company: string;
  duration: string;
  description: string;
}

export const EXPERIENCE: Job[] = [
  {
    title: "Junior Software Engineer",
    company: "MIP Holdings (Pty) Ltd",
    duration: "May 2025 – Present",
    description:
      "Contributing to the development and maintenance of life insurance systems for Sanlam under the Individual Life and Risk division. Focused on enhancing business logic, resolving production issues and supporting ongoing system improvements.",
  },
  {
    title: "IT Intern",
    company: "Blue Turtle Technologies",
    duration: "Feb 2025 – Apr 2025",
    description: "Rotated through various departments, learning about the company's IT systems and operations.",
  },
  {
    title: "Tutor",
    company: "University of Pretoria",
    duration: "Jan 2023 – Jun 2023",
    description: "Assisted students with programming assignments and projects, and ran consultation sessions.",
  },
  {
    title: "Freelance Web Developer",
    company: "Self-employed",
    duration: "2021 – Present",
    description: "Building modern websites and web apps for clients, and helping them solve technical issues.",
  },
  {
    title: "Volunteer",
    company: "SPCA",
    duration: "2021",
    description:
      "Worked with a team of five to renovate the SPCA laundry room, improving cleanliness and hygiene for the animals.",
  },
  {
    title: "Tutor",
    company: "University of Pretoria After-school Programme",
    duration: "2019",
    description: "Tutored high-school students in Mathematics and Physical Science.",
  },
];

export const EDUCATION = [
  {
    degree: "BSc Computer Science",
    school: "University of Pretoria",
    duration: "2020 – 2024",
    details: [
      "Data Structures and Algorithms",
      "Software Engineering (passed with distinction)",
      "Computer Architecture",
      "Design Patterns",
    ],
  },
  {
    degree: "National Senior Certificate (Matric)",
    school: "Solomon Mahlangu High School",
    duration: "2014 – 2018",
    details: [
      "Finished 3rd in my class",
      "Distinctions in Mathematics and Physical Science",
      "Computer Lab Assistant",
    ],
  },
];

export interface Certificate {
  name: string;
  issuer: "Udemy" | "LinkedIn Learning" | "IBM";
  url: string;
}

export const CERTIFICATES: Certificate[] = [
  {
    name: "IT Asset Management (ITAM) — Software Asset Management",
    issuer: "Udemy",
    url: "https://www.udemy.com/certificate/UC-5a748d9e-17e0-4c63-b030-5adc63923d38/",
  },
  {
    name: "Better Business Writing Skills",
    issuer: "Udemy",
    url: "https://www.udemy.com/certificate/UC-b960acb8-0484-4d7f-8600-0c24fa22322a/",
  },
  {
    name: "Smart Tips: Soft Skills for Technical Professionals",
    issuer: "Udemy",
    url: "https://www.udemy.com/certificate/UC-d20e7d0e-e24a-478e-9d98-bc4d2fea61d9/",
  },
  {
    name: "NIST Cybersecurity Framework (NIST CSF) for Beginners",
    issuer: "Udemy",
    url: "https://www.udemy.com/certificate/UC-221f1536-b555-4b89-9dfb-0cb247b3665d/",
  },
  {
    name: "Learning Spring with Spring Boot",
    issuer: "LinkedIn Learning",
    url: "https://www.linkedin.com/learning/certificates/e755e49bde416535651d926066f4e854cd6e88375b02eaaabec1b19a486316eb",
  },
  {
    name: "Introduction to Data Science",
    issuer: "LinkedIn Learning",
    url: "https://www.linkedin.com/learning/certificates/e9bbc63656200374d5036c6176c1d9d5df2f08e73fe727445412bdc13f69d8f5",
  },
  {
    name: "Introduction to IBM z/OS",
    issuer: "IBM",
    url: "https://www.credly.com/badges/9125a6a5-fa03-4139-b2f1-729f313355e3/linked_in_profile",
  },
];

export type SkillCategory = "Frontend" | "Backend" | "Tools";

export interface Skill {
  name: string;
  category: SkillCategory;
  /** key into the icon map in the Skills app */
  icon: string;
  /** brand colour for the icon tile */
  color: string;
}

export const SKILLS: Skill[] = [
  { name: "JavaScript", category: "Frontend", icon: "js", color: "#f7df1e" },
  { name: "TypeScript", category: "Frontend", icon: "ts", color: "#3178c6" },
  { name: "React", category: "Frontend", icon: "react", color: "#149eca" },
  { name: "Next.js", category: "Frontend", icon: "next", color: "#000000" },
  { name: "Angular", category: "Frontend", icon: "angular", color: "#dd0031" },
  { name: "Tailwind CSS", category: "Frontend", icon: "tailwind", color: "#06b6d4" },
  { name: "Node.js", category: "Backend", icon: "node", color: "#5fa04e" },
  { name: "Java", category: "Backend", icon: "java", color: "#e76f00" },
  { name: "Spring Boot", category: "Backend", icon: "spring", color: "#6db33f" },
  { name: "Python", category: "Backend", icon: "python", color: "#3776ab" },
  { name: "Firebase", category: "Backend", icon: "firebase", color: "#ffa000" },
  { name: "Supabase", category: "Backend", icon: "supabase", color: "#3ecf8e" },
  { name: "PostgreSQL", category: "Backend", icon: "postgres", color: "#4169e1" },
  { name: "Git", category: "Tools", icon: "git", color: "#f05032" },
  { name: "Maven & Gradle", category: "Tools", icon: "maven", color: "#c71a36" },
  { name: "npm & Yarn", category: "Tools", icon: "npm", color: "#cb3837" },
  { name: "Linux", category: "Tools", icon: "linux", color: "#333333" },
  { name: "Vercel", category: "Tools", icon: "vercel", color: "#000000" },
];

export const SOFT_SKILLS = [
  "Communication",
  "Problem Solving",
  "Time Management",
  "Creativity",
  "Teamwork",
  "Adaptability",
  "Critical Thinking",
];
