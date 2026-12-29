import portraitImg from "../assets/story/portrait.jpg";
import rainImg from "../assets/story/rain.jpg";
import stormImg from "../assets/story/storm.jpg";
import chessImg from "../assets/story/chess.jpg";
import pythonImg from "../assets/story/python.jpg";
import backend3dImg from "../assets/story/backend3d.jpg";
import hourglassImg from "../assets/story/hourglass.jpg";
import spaceBgImg from "../assets/story/spacebg.jpg";

export const profileInfo = {
  name: "Nikita Kar",
  role: "Python Developer",
  tagline: "Python · Django · FastAPI · PostgreSQL · Automation",
  location: "BTM Layout, Bengaluru, India",
  email: "karnikita48@gmail.com",
  phone: "+91 6009067532",
  github: "https://github.com/karnikita48",
  linkedin: "https://www.linkedin.com/in/nikita-kar",
};

// Home → Origins → Experience → Works → Skills → Contact → Hobbies
export const chapterNav = [
  { id: "home", numeral: "I", label: "Home", element: "air" },
  { id: "origins", numeral: "II", label: "Origins", element: "water" },
  { id: "experience", numeral: "III", label: "Experience", element: "rain" },
  { id: "works", numeral: "IV", label: "Works", element: "thunder" },
  { id: "skills", numeral: "V", label: "Skills", element: "mist" },
  { id: "contact", numeral: "VI", label: "Contact", element: "stillness" },
  { id: "hobbies", numeral: "VII", label: "Hobbies", element: "chess" },
];

export const mediaAssets = {
  portrait: portraitImg,
  rain: rainImg,
  storm: stormImg,
  chess: chessImg,
  python: pythonImg,
  backend3d: backend3dImg,
  hourglass: hourglassImg,
  spaceBg: spaceBgImg,
};

// Real journey across India drawn from Nikita's existing portfolio
export const originsData = {
  eyebrow: "CHAPTER II · JOURNEY ACROSS INDIA",
  title: "Four cities that shaped the builder.",
  narration:
    "Born in Naharlagun, Arunachal Pradesh, my path carried me across the hills of Sikkim, the energy of Kolkata, and into Bengaluru — every chapter adding depth, grit, and clarity.",
  cards: [
    {
      tag: "SCHOOLING · ARUNACHAL PRADESH",
      title: "Kendriya Vidyalaya No. 1, Itanagar",
      detail:
        "Born in Naharlagun, Arunachal Pradesh. Completed Class 10 & Class 12 (CBSE) at Sector-E, Itanagar — building strong foundations in mathematics, science, and analytical thinking.",
    },
    {
      tag: "COLLEGE · 2022 — 2026 · EAST SIKKIM",
      title: "Sikkim Manipal Institute of Technology (SMIT)",
      detail:
        "B.Tech in Computer Science & Engineering, Majitar, Rangpo, Sikkim. Also served as an Event Management Team Member at Enactus India (SMIT chapter).",
    },
    {
      tag: "INTERNSHIP · JUNE – JULY 2024 · KOLKATA",
      title: "TechnoHacks EduTech — West Bengal",
      detail:
        "Web Development Intern crafting responsive, accessible web interfaces with clean HTML5, CSS3, and modern JavaScript.",
    },
    {
      tag: "CURRENTLY · BENGALURU, KARNATAKA",
      title: "Acowale Technologies — BTM Layout 1st Stage",
      detail:
        "Contributing to the No-Code Block Builder module inside Acodash, an AI-powered business operating system.",
    },
  ],
};

export const craftData = {
  eyebrow: "CHAPTER III · ENGINEERING IN MOTION",
  title: "Quiet persistence builds resilient systems.",
  narration:
    "Rain tests the glass just as production tests code. Across my internships and self-driven engineering, I focus on clean Python backends, relational data modeling, and reliable user-facing systems.",
  cards: [
    {
      tag: "CURRENT WORK · BENGALURU",
      title: "Acowale Technologies (Acodash)",
      detail:
        "Building reusable component libraries, editable live preview interfaces, and dynamic property configuration panels for a No-Code Block Builder.",
    },
    {
      tag: "INTERNSHIP · JUNE – JULY 2024 · KOLKATA",
      title: "TechnoHacks EduTech",
      detail:
        "Delivered responsive landing pages and interactive UI flows with strong focus on layout clarity, accessibility, and DOM performance.",
    },
    {
      tag: "CORE ENGINEERING FOCUS",
      title: "Python Backends, APIs & Automation",
      detail:
        "Architecting readable Python services using Django, Flask, and FastAPI, backed by PostgreSQL, SQLAlchemy/Django ORM, and clean REST API design.",
    },
  ],
};

export const worksData = {
  eyebrow: "CHAPTER IV · FORGED IN THE STORM",
  title: "Selected Works",
  narration:
    "When requirements shift like storm clouds, well-architected code stays calm. Click any plate below to inspect the project details.",
  projects: [
    {
      index: "01",
      title: "No-Code Block Builder (Acodash)",
      category: "SYSTEMS · INTERNSHIP",
      description:
        "Interactive form and business document builder module featuring a reusable block library, live editable preview, and dynamic property configuration panel.",
      stack: ["Modular Architecture", "JSON Schema", "JavaScript", "React"],
      link: "https://github.com/karnikita48",
    },
    {
      index: "02",
      title: "Power BI & Excel Analytics Dashboard",
      category: "DATA · BUSINESS INTELLIGENCE",
      description:
        "Interactive executive analytics dashboard converting raw multi-sheet datasets into KPI trend cards, slicers, PivotTable models, and DAX-driven insights.",
      stack: ["Power BI", "Microsoft Excel", "DAX", "Data Modeling"],
      link: "https://github.com/karnikita48",
    },
    {
      index: "03",
      title: "Student Marks & Calculation Portal",
      category: "ACADEMIC · ANALYTICS ENGINE",
      description:
        "Grade computation, analytics, and attendance calculation portal engineered with structured validation logic and dynamic visual output.",
      stack: ["JavaScript", "Canvas API", "HTML5", "CSS3"],
      link: "https://github.com/karnikita48",
    },
    {
      index: "04",
      title: "Smart Task & Lifecycle Organizer",
      category: "PRODUCTIVITY · UTILITY",
      description:
        "Interactive task management application for creating, prioritizing, editing, and tracking daily workflows with persistent local storage.",
      stack: ["JavaScript", "State Logic", "Local Storage", "Clean UI"],
      link: "https://github.com/karnikita48",
    },
    {
      index: "05",
      title: "Calorie Deficit Calculator",
      category: "COMPUTATION · HEALTH",
      description:
        "Interactive health and fitness computation platform generating personalized daily calorie targets and goal estimates dynamically from user metrics.",
      stack: ["Algorithms", "DOM Logic", "Validation", "Responsive"],
      link: "https://github.com/karnikita48",
    },
    {
      index: "06",
      title: "Global Time Zone Clock",
      category: "REAL-TIME · UTILITY",
      description:
        "Multi-region world clock displaying live updates across international time zones, GMT/UTC offsets, and day/night indicators.",
      stack: ["Date APIs", "Real-Time", "HTML5", "CSS3"],
      link: "https://github.com/karnikita48",
    },
  ],
};

// Exact Python & Full-Stack ecosystem drawn from Nikita's existing portfolio
export const stackData = {
  eyebrow: "CHAPTER V · PRECISION INSTRUMENTS",
  title: "The Python Ecosystem",
  narration:
    "Simplicity is the highest form of precision. My toolkit centers on Python backend engineering, structured relational databases, containerization, and clean frontend delivery.",
  skillGroups: [
    {
      group: "PYTHON & BACKEND",
      items: ["Python", "Django", "Flask", "FastAPI", "REST APIs"],
    },
    {
      group: "DATABASE & ORM",
      items: ["PostgreSQL", "SQL", "SQLAlchemy", "Django ORM"],
    },
    {
      group: "TOOLS & INFRA",
      items: ["Git", "GitHub", "Docker", "Power BI", "Excel"],
    },
    {
      group: "FRONTEND",
      items: ["React.js", "JavaScript (ES6+)", "HTML5 & CSS3", "Tailwind CSS"],
    },
  ],
};
