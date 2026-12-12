export const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:4000";
type ApiProject = {
  title: string;
  subtitle: string;
  summary: string | null;
  description: string | null;
  imageUrl: string | null;
  liveUrl: string | null;
  repoUrl: string | null;
  architectureEnabled: boolean;
  architectureLayers: {
    type: string;
    label: string;
    shortLabel: string | null;
    description: string | null;
    technologies: string | null;
    fileReference: string | null;
    input: string | null;
    output: string | null;
    codeExample: string | null;
  }[];
  technologies: { name: string }[];
  gallery: { imageUrl: string; caption: string | null }[];
  caseStudy: {
    problem: string | null;
    approach: string | null;
    solution: string | null;
    implementation: string | null;
    execution: string | null;
    results: string | null;
    features: { title: string }[];
  } | null;
};

export type ApiProfile = {
  id?: string;
  fullName?: string;
  headline?: string;
  intro?: string | null;
  about?: string | null;
  email?: string;
  phone?: string | null;
  location?: string | null;
  avatarUrl?: string | null;
  resumePhotoUrl?: string | null;
  availability?: string | null;
  githubUrl?: string | null;
  linkedinUrl?: string | null;
  websiteUrl?: string | null;
  socialLinks?: { label: string; url: string }[];
  resumes?: { fileUrl: string; label: string }[];
};

type ApiSkill = { category: string; name: string; icon?: string | null };
type ApiExperience = { company: string; role: string; location: string | null; startDate: string; endDate: string | null; description: string; bullets: { text: string }[] };
type ApiEducation = { institution: string; degree?: string | null; field?: string | null; location?: string | null; startDate?: string | null; endDate?: string | null; description?: string | null };
type ApiCertification = { title: string; issuer: string; year: string | null };
type ApiContent = { profile?: ApiProfile | null; projects: ApiProject[]; skills: ApiSkill[]; experience: ApiExperience[]; education: ApiEducation[]; certifications: ApiCertification[] };

const COLORS = [
  { dot: "bg-primary", border: "border-primary/20 hover:border-primary/40", color: "text-primary-text" },
  { dot: "bg-primary", border: "border-primary/20 hover:border-primary/40", color: "text-primary-text" },
  { dot: "bg-success", border: "border-success/20 hover:border-success/40", color: "text-success" },
  { dot: "bg-accent", border: "border-accent/20 hover:border-accent/40", color: "text-accent" },
];
const IMAGES = [
  "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=900&h=560&fit=crop&auto=format",
  "https://images.unsplash.com/photo-1518770660439-4636190af475?w=900&h=560&fit=crop&auto=format",
];

export type PortfolioView = {
  profile?: ApiProfile | null;
  skills: Record<string, { dot: string; border: string; chips: string[] }>;
  projects: Array<{
    title: string;
    subtitle: string;
    summary: string;
    description: string;
    desc: string;
    liveUrl: string | null;
    repoUrl: string | null;
    tech: string[];
    features: string[];
    img: string;
    accentFrom: string;
    accentTo: string;
    badge: string;
    metric: string;
    caseStudy: Array<{ phase: string; tag: string; title: string; body: string }>;
    gallery: Array<{ imageUrl: string; caption: string | null }>;
    architectureEnabled: boolean;
    architectureLayers: Array<{
      type: string;
      label: string;
      shortLabel: string | null;
      description: string | null;
      technologies: string | null;
      fileReference: string | null;
      input: string | null;
      output: string | null;
      codeExample: string | null;
    }>;
  }>;
  experience: Array<{ company: string; logo: string; logoClass: string; role: string; period: string; location: string; desc: string; bullets: string[]; tech: string[]; accentColor: string; lineColor: string }>;
  education: Array<{ degree: string; university: string; period: string; focus: string[]; description: string }>;
  caseStudy: Array<{ phase: string; tag: string; title: string; body: string }>;
  techGrid: Record<string, { color: string; dot: string; items: Array<{ name: string; icon: string | null }> }>;
  certs: Array<{ title: string; issuer: string; year: string; color: string }>;
};

export type ContactMessageInput = { name: string; email: string; subject: string; message: string };

export async function submitContactMessage(message: ContactMessageInput) {
  const response = await fetch(`${API_URL}/api/contact`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(message),
  });

  if (!response.ok) {
    const body = await response.json().catch(() => null) as {
      error?: string;
      issues?: { fieldErrors?: Record<string, string[]> };
    } | null;
    if (response.status === 400 && body?.issues?.fieldErrors) {
      const details = Object.entries(body.issues.fieldErrors)
        .filter(([, errors]) => errors.length > 0)
        .map(([field, errors]) => `${field}: ${errors.join(" ")}`);
      if (details.length) throw new Error(details.join("; "));
    }
    throw new Error("Unable to send your message. Please try again.");
  }
}

function formatPeriod(startDate: string, endDate: string | null) {
  const format = new Intl.DateTimeFormat("en", { month: "short", year: "numeric" });
  return `${format.format(new Date(startDate))} — ${endDate ? format.format(new Date(endDate)) : "Present"}`;
}

function formatMonthYear(value?: string | null) {
  if (!value) return "";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  return new Intl.DateTimeFormat("en", { month: "short", year: "numeric" }).format(date);
}

function isUsableAssetUrl(value?: string | null) {
  return Boolean(value && !value.includes("localhost:4000/uploads/") && !value.includes("127.0.0.1:4000/uploads/"));
}

function normalizeSocialUrl(value?: string | null) {
  const address = value?.trim();
  if (!address) return null;
  try {
    const url = new URL(address.startsWith("//") ? `https:${address}` : /^[a-z][a-z\d+.-]*:/i.test(address) ? address : `https://${address}`);
    return ["https:", "http:"].includes(url.protocol) && url.hostname.includes(".") ? url.href : null;
  } catch {
    return null;
  }
}

export async function fetchPortfolioContent(): Promise<PortfolioView> {
  const response = await fetch(`${API_URL}/api/portfolio/content`);
  if (!response.ok) throw new Error("Unable to load portfolio content.");
  const content = await response.json() as ApiContent;
  const categoryNames = [...new Set(content.skills.map((skill) => skill.category))];
  const skills = Object.fromEntries(categoryNames.map((category, index) => [
    category,
    { ...COLORS[index % COLORS.length], chips: content.skills.filter((skill) => skill.category === category).map((skill) => skill.name) },
  ]));
  const socialLinks = content.profile?.socialLinks ?? [];
  const profile = content.profile ? {
    ...content.profile,
    githubUrl: normalizeSocialUrl(content.profile.githubUrl || socialLinks.find((link) => /github/i.test(link.label))?.url),
    linkedinUrl: normalizeSocialUrl(content.profile.linkedinUrl || socialLinks.find((link) => /linkedin/i.test(link.label))?.url),
    websiteUrl: normalizeSocialUrl(content.profile.websiteUrl || socialLinks.find((link) => /website|portfolio/i.test(link.label))?.url),
  } : content.profile;

  return {
    profile,
    skills,
    projects: content.projects.map((project, index) => ({
      title: project.title,
      subtitle: project.subtitle,
      summary: project.summary ?? "",
      description: project.description ?? "",
      desc: project.summary ?? project.description ?? "",
      liveUrl: project.liveUrl,
      repoUrl: project.repoUrl,
      tech: project.technologies.map((technology) => technology.name),      features: project.caseStudy?.features?.map((feature) => feature.title).filter(Boolean) ?? [],
      img: isUsableAssetUrl(project.imageUrl) ? project.imageUrl! : IMAGES[index % IMAGES.length],
      accentFrom: "from-primary",
      accentTo: "to-accent",
      badge: "text-primary-text bg-primary/10 border-primary/20",
      metric: project.caseStudy?.results ?? "Featured Project",
      gallery: (project.gallery ?? []).filter((image) => isUsableAssetUrl(image.imageUrl)),
      caseStudy: project.caseStudy ? [
        { phase: "01", tag: "Problem", title: "Context", body: project.caseStudy.problem ?? "" },
        { phase: "02", tag: "Approach", title: "Core Approach", body: project.caseStudy.approach ?? "" },
        { phase: "03", tag: "Solution", title: "Solution", body: project.caseStudy.solution ?? "" },
        { phase: "04", tag: "Implementation", title: "Build", body: project.caseStudy.implementation ?? "" },
        { phase: "05", tag: "Execution", title: "Execution", body: project.caseStudy.execution ?? "" },
        { phase: "06", tag: "Results", title: "Outcome", body: project.caseStudy.results ?? "" },
      ].filter((step) => step.body) : [],
      architectureEnabled: project.architectureEnabled,
      architectureLayers: project.architectureLayers ?? [],
    })),
    experience: content.experience.map((item, index) => ({
      company: item.company, logo: item.company.charAt(0), logoClass: index % 2 ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground",
      role: item.role, period: formatPeriod(item.startDate, item.endDate), location: item.location ?? "Remote", desc: item.description,
      bullets: item.bullets.map((bullet) => bullet.text), tech: [], accentColor: "text-primary-text", lineColor: "bg-primary/30",
    })),
    education: content.education.map((item) => ({
      degree: item.degree ?? "Academic background",
      university: item.institution,
      period: [formatMonthYear(item.startDate), formatMonthYear(item.endDate)].filter(Boolean).join(" — ") || "Dates unavailable",
      focus: item.field ? [item.field] : [],
      description: item.description ?? "Academic background and key learning focus.",
    })),
    caseStudy: [],
    techGrid: Object.fromEntries(categoryNames.map((category, index) => [category, {
      color: COLORS[index % COLORS.length].color,
      dot: COLORS[index % COLORS.length].dot,
      items: content.skills
        .filter((skill) => skill.category === category)
        .map((skill) => ({ name: skill.name, icon: skill.icon ?? null })),
    }])),
    certs: content.certifications.map((certification, index) => ({ ...certification, year: certification.year ?? "", color: `${COLORS[index % COLORS.length].color} bg-muted border-border` })),
  };
}
