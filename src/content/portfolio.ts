// Single source of truth for all portfolio content — no database required.

export const profile = {
  name: "Raghul Arumugam",
  shortName: "Raghul",
  title: "Aspiring Developer · AI & Data Science",
  tagline: "Building thoughtful software, one project at a time.",
  location: "Chennai, Tamil Nadu",
  email: "raghularumugam10@gmail.com",
  phone: "+91 93445 62641",
  linkedin: "https://linkedin.com/in/raghularumugam",
  github: "https://github.com/raghularumugam",
  resumeUrl: "/RAGHUL_ARUMUGAM.pdf",
  school: "Sri Sairam Institute of Technology",
  program: "B.Tech, AI & Data Science (2023 – 2027)",
  cgpa: "7.96 / 10.0",
  hsc: "91.5% — Vellore Govt. Model School",
};

export const technicalSkills = [
  { name: "Python", level: 85 },
  { name: "JavaScript", level: 80 },
  { name: "React.js", level: 82 },
  { name: "Node.js", level: 78 },
  { name: "HTML / CSS", level: 90 },
  { name: "PHP", level: 65 },
  { name: "Git / API", level: 70 },
];

export const softSkills = [
  { name: "Communication", level: 85 },
  { name: "Quick Learner", level: 90 },
  { name: "Problem Solving", level: 80 },
  { name: "Team Work", level: 85 },
  { name: "Creativity", level: 88 },
  { name: "Leadership", level: 70 },
];

export interface PortfolioProject {
  id: string;
  title: string;
  description: string;
  tech: string[];
  liveUrl?: string;
  githubUrl?: string;
  featured?: boolean;
}

export const projects: PortfolioProject[] = [
  { id: "1", title: "BroSpace — Social Networking Platform", description: "Live social networking platform letting users interact, share content and connect.", tech: ["React.js", "Node.js"], liveUrl: "https://brospace.live", featured: true },
  { id: "2", title: "SkillLink — Job Matching Portal", description: "Job portal connecting workers and employers based on skills and location.", tech: ["React.js", "Node.js"] },
  { id: "3", title: "Peplos — Custom Clothing Design", description: "Interactive web app for designing and customizing clothing with real-time visual feedback.", tech: ["React.js", "Node.js"] },
  { id: "4", title: "WiseWork — AI PPT Generator", description: "Web app that automatically generates presentations using AI.", tech: ["HTML", "CSS", "JavaScript", "PHP"] },
  { id: "5", title: "EmoTune — AI Music Generation", description: "Platform that generates songs using AI based on emotion, genre and language.", tech: ["HTML", "CSS", "JS", "Python", "Suno API"] },
  { id: "6", title: "ECG — Voice Emotion Detection", description: "Machine learning model that detects human emotions from voice input.", tech: ["Python", "Machine Learning"] },
];

export const contactLinks = [
  { icon: "📧", label: "Email", value: profile.email, href: `mailto:${profile.email}` },
  { icon: "📱", label: "Phone", value: profile.phone, href: `tel:${profile.phone.replace(/\s/g, "")}` },
  { icon: "💼", label: "LinkedIn", value: "/in/raghularumugam", href: profile.linkedin },
  { icon: "🐙", label: "GitHub", value: "@raghularumugam", href: profile.github },
];
