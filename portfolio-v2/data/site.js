// All page text lives here. Edit this file to change content — no database needed.

module.exports = {
  name: "Naeem Majumder",
  role: "Project Lead & MERN Stack Developer",
  location: "Dhaka, Bangladesh",
  email: "naeemmajumder00@gmail.com",
  phone: "+8801688399676",
  description:
    "Naeem Majumder — Project Lead at Oxivos and Backend Specialist at Pixel & Code. I plan, build and ship websites, e-commerce stores and business systems from Dhaka, Bangladesh.",

  socials: [
    { name: "Facebook", icon: "facebook", url: "https://www.facebook.com/naeem.majumder" },
    { name: "LinkedIn", icon: "linkedin", url: "https://www.linkedin.com/in/naeem-majumder-61a7002a0/" },
    { name: "GitHub", icon: "github", url: "https://github.com/NaeemMajumder" },
  ],

  nav: [
    { label: "Home", href: "/" },
    { label: "About", href: "/about" },
    { label: "Projects", href: "/projects" },
    { label: "Contact", href: "/#contact" },
  ],

  // Resume button is hidden while this is null. Put a path like "/files/resume.pdf" to show it.
  resumeUrl: null,

  stats: [
    { value: "8", suffix: "+", label: "Projects shipped" },
    { value: "6", suffix: "", label: "Clients served" },
    { value: "2", suffix: "+", label: "Years building for the web" },
  ],

  intro: {
    eyebrow: "Hi, I'm Naeem",
    title: "I lead projects and build the systems behind them.",
    text: "I'm a Project Lead at Oxivos and a Backend Specialist at Pixel & Code. I take a project from the first client call to the live site: planning the scope, building the back end and front end, and shipping it.",
  },

  services: [
    {
      title: "Front-end development",
      text: "Fast, responsive interfaces in React, Next.js and plain HTML, CSS and JavaScript, built to look right on every screen.",
      tags: ["React", "Next.js", "EJS", "Tailwind"],
    },
    {
      title: "Back-end development",
      text: "APIs, databases, authentication and admin panels in Node.js and Express, plus the integrations a real business needs.",
      tags: ["Node.js", "Express", "MongoDB", "TypeScript"],
    },
    {
      title: "Design to code",
      text: "I turn Figma designs into clean, structured code, and design simple interfaces myself when a project has none.",
      tags: ["Figma", "Responsive", "Accessibility"],
    },
  ],

  process: [
    { title: "Discovery", text: "Understand the business, the users and what success looks like." },
    { title: "Design", text: "Plan the pages, the data and the look before any code is written." },
    { title: "Backend", text: "Build the database, APIs, authentication and admin tools." },
    { title: "Frontend", text: "Build the interface on top of the API, screen by screen." },
    { title: "Testing", text: "Check every flow on real devices and fix what breaks." },
    { title: "Deployment", text: "Launch on the live domain and hand over with support." },
  ],

  // Edit the dates if they are off.
  experience: [
    {
      company: "Oxivos",
      role: "Project Lead",
      period: "2025 — Present",
      text: "Lead client projects at a Dhaka web agency that builds e-commerce stores and business systems: scoping with clients, planning the build and shipping with the team.",
      points: [
        "E-commerce storefronts with admin dashboards",
        "Fake order detection for online shops",
        "Custom business systems and real estate platforms",
      ],
    },
    {
      company: "Pixel & Code",
      role: "Backend Specialist",
      period: "2025 — Present",
      text: "Build and maintain back-end services and APIs for agency projects.",
      points: ["REST APIs with Node.js and Express", "MongoDB data models", "Authentication and integrations"],
    },
  ],

  education: [
    {
      degree: "BSc in Computer Science & Engineering",
      school: "American International University-Bangladesh (AIUB)",
      period: "2023 — 2027 (expected)",
      logo: "/images/education/aiub.webp",
      url: "https://www.aiub.edu/",
    },
    {
      degree: "Higher Secondary Certificate",
      school: "Milestone College",
      period: "2021 — 2022",
      logo: "/images/education/milestone.webp",
      url: "https://www.milestonecollege.com/",
    },
    {
      degree: "Secondary School Certificate",
      school: "I.E.S. Uchcha Madhyamik Bidyalaya",
      period: "2019 — 2020",
      logo: "/images/education/ies.webp",
      url: "https://www.iesumb.edu.bd/",
    },
  ],

  // Logo strip under the hero
  stack: [
    { name: "HTML", icon: "html" },
    { name: "CSS", icon: "css" },
    { name: "JavaScript", icon: "javascript" },
    { name: "React", icon: "react" },
    { name: "Node.js", icon: "nodejs" },
    { name: "MongoDB", icon: "mongodb" },
    { name: "Tailwind", icon: "tailwind" },
    { name: "Bootstrap", icon: "bootstrap" },
    { name: "Git", icon: "git" },
    { name: "Figma", icon: "figma" },
    { name: "Photoshop", icon: "photoshop" },
    { name: "Python", icon: "python" },
    { name: "Java", icon: "java" },
    { name: "C++", icon: "cpp" },
    { name: "C", icon: "c" },
  ],

  skills: {
    primary: ["JavaScript", "TypeScript", "React", "Next.js", "Node.js", "Express", "MongoDB", "EJS", "Tailwind CSS", "HTML & CSS", "Git & GitHub"],
    secondary: ["NestJS", "PostgreSQL", "PHP & MySQL", "C", "C++", "Java", "Python", "Figma", "Photoshop"],
  },

  faq: [
    {
      q: "What kind of projects do you take on?",
      a: "Websites, e-commerce stores, admin dashboards and custom business systems. Most of my work is for businesses in Bangladesh.",
    },
    {
      q: "Which stack do you work with?",
      a: "Mostly the MERN stack (MongoDB, Express, React, Node.js), Next.js and TypeScript. This site itself is Node.js, Express and EJS.",
    },
    {
      q: "Can you work on a project that already exists?",
      a: "Yes. I can review an existing codebase, fix what is broken and add features, or rebuild it if that is the better option.",
    },
    {
      q: "How do we start?",
      a: "Send a message with the form below or call me. Tell me what you need and I will reply with the next steps.",
    },
  ],
};
