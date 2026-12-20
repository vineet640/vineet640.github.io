import ThemeToggle from "./ThemeToggle";
import {
  EnergyViz,
  OilViz,
  ProjectFigure,
  SepsisViz,
  SeyfertViz,
  TherapyViz,
} from "./Viz";

const LINKS = {
  email: "mailto:vineetburugu@utexas.edu",
  github: "https://github.com/vineet640",
  linkedin: "https://linkedin.com/in/vineetburugu",
};

const EXPERIENCE = [
  {
    org: "Molex",
    role: "Software Engineer Intern",
    when: "May – Aug 2026",
    where: "Austin, TX",
  },
  {
    org: "AriesView",
    role: "Software Engineer Intern",
    when: "Aug – Dec 2025",
    where: "Boston, MA",
  },
];

type Project = {
  id: string;
  title: string;
  kind: string;
  summary: string;
  href?: string;
  linkLabel?: string;
  viz: React.ReactNode;
  note: string;
};

const PROJECTS: Project[] = [
  {
    id: "sepsis-support-app",
    title: "Sepsis Support App",
    kind: "Clinical decision support",
    summary:
      "A clinical decision-support tool for sepsis care that surfaces patient risk scores, timelines and care-process metrics, alongside AI-generated narrated summaries.",
    href: "https://devpost.com/software/sepsis-copilot",
    linkLabel: "Devpost",
    viz: <SepsisViz />,
    note: "Illustrative only: simplified rules on made-up vitals, not medical guidance. Drag the vitals to see the risk score and care steps change.",
  },
  {
    id: "pediatric-physical-therapy-app",
    title: "Pediatric Physical Therapy App",
    kind: "Mobile health · Best Overall Pitch, Texas Convergent",
    summary:
      "Delivers multi-week exercise programs to partner clinics, with real-time progress tracking shared between parents and therapists.",
    href: "https://docs.google.com/presentation/d/1O6kh-3y9QqPzNwJzpkv1aTZYx-m2yZQKV3YyHeIV-IY/edit?usp=sharing",
    linkLabel: "Slide deck",
    viz: <TherapyViz />,
    note: "Demo data. Tap days in the parent app and the therapist dashboard updates in real time, the way Firestore syncs both sides.",
  },
  {
    id: "austin-energy",
    title: "Austin Energy Anomaly Detection",
    kind: "Energy forecasting · 859 anomalies flagged",
    summary:
      "A system that forecasts electricity use across 200+ city buildings and flags unusual consumption on a daily dashboard for city staff.",
    viz: <EnergyViz />,
    note: "Illustrative week, not Austin Energy data. Switch models to compare forecast error, or move the threshold to see which hours get flagged.",
  },
  {
    id: "predicting-oil-using-mineral-data",
    title: "Predicting Oil from Mineral Data",
    kind: "Subsurface modeling · Top 3 at hackathon",
    summary:
      "An end-to-end modeling pipeline that infers oil presence from sparse mineralogy and wireline measurements by engineering high-resolution features out of coarse well data.",
    href: "https://docs.google.com/presentation/d/1KUJuXl_p9bHLPgoGc6tunuMYjCOQ21rJHnIFzsdjkW8/edit?usp=sharing",
    linkLabel: "Slide deck",
    viz: <OilViz />,
    note: "Synthetic well log. Sparse mineral samples are interpolated into a high-res feature; change the sample spacing and threshold to see which pay zones are found.",
  },
  {
    id: "classifying-seyfert-galaxies",
    title: "Classifying Seyfert Galaxies",
    kind: "Astrophysics research · Published",
    summary:
      "Separates Seyfert Type 1 and Type 2 galaxies without relying on emission-line ratios, finding differences in luminosity, redshift and color-magnitude across a large SIMBAD sample.",
    href: "https://www.scholarlyreview.org/article/121712-emission-line-independent-method-to-classify-seyfert-galaxies",
    linkLabel: "Paper",
    viz: <SeyfertViz />,
    note: "Simulated galaxies, not the SIMBAD sample. Move the luminosity cut or switch the x-axis to see how well the two types separate.",
  },
];

const COURSEWORK = [
  "Machine Learning",
  "Data Structures & Algorithms",
  "Object-Oriented Programming",
  "Database Systems",
  "Probability",
  "Statistical Modeling",
  "Linear Algebra",
  "Discrete Math",
  "Multivariable Calculus",
];

function Ext({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}

function Section({
  id,
  index,
  label,
  children,
}: {
  id: string;
  index: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="section" aria-labelledby={`${id}-label`}>
      <div className="section-label">
        <span className="section-index">{index}</span>
        <h2 id={`${id}-label`}>{label}</h2>
      </div>
      <div className="section-body">{children}</div>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header className="topbar">
        <div className="wrap topbar-row">
          <nav aria-label="Sections">
            <a href="#about">about</a>
            <a href="#experience">experience</a>
            <a href="#education">education</a>
            <a href="#projects">projects</a>
            <a href="#contact">contact</a>
          </nav>
          <ThemeToggle />
        </div>
      </header>

      <main id="main" className="wrap">
        <div id="top" className="hero">
          <div className="hero-text">
            <h1>
              Vineet Burugu
            </h1>
            <p className="lede">
              I&apos;m a software engineer studying computer science and data
              science. I build full-stack apps and the data systems behind
              them.
            </p>
            <div className="hero-links">
              <a className="btn" href={LINKS.email}>
                Get in touch
              </a>
              <Ext href={LINKS.github}>GitHub</Ext>
              <Ext href={LINKS.linkedin}>LinkedIn</Ext>
            </div>
          </div>
        </div>

        <Section id="about" index="01" label="About">
          <p className="about">
            I love <mark>building software</mark>, from designing it to
            shipping products people actually use. I&apos;ve worked as a
            software engineer intern at Molex and AriesView, and I&apos;ve
            built apps for clinical decision support and mobile health. My
            background in machine learning and data science, including
            research at the Mitra Lab, shapes how I build data-heavy software.
          </p>
          <p className="about">
            I&apos;m always happy to chat, so feel free to reach out.
          </p>
        </Section>

        <Section id="experience" index="02" label="Experience">
          <ol className="jobs">
            {EXPERIENCE.map((job) => (
              <li key={job.org} className="job">
                <div>
                  <h3>{job.role}</h3>
                  <p className="job-org">
                    {job.org}
                  </p>
                </div>
                <div className="job-meta">
                  <span>{job.when}</span>
                  <span>{job.where}</span>
                </div>
              </li>
            ))}
          </ol>
        </Section>

        <Section id="education" index="03" label="Education">
          <div className="edu">
            <div className="edu-head">
              <div>
                <h3>The University of Texas at Austin</h3>
                <p className="job-org">
                  B.S. Data Science &amp; Computer Science
                </p>
              </div>
              <div className="job-meta">
                <span>Expected May 2028</span>
              </div>
            </div>
            <ul className="chips" aria-label="Relevant coursework">
              {COURSEWORK.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </div>
        </Section>

        <Section id="projects" index="04" label="Projects">
          <div className="projects">
            {PROJECTS.map((p, i) => (
              <article key={p.id} id={p.id} className="project">
                <div className="project-head">
                  <span className="project-num">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <p className="project-kind">{p.kind}</p>
                </div>
                <h3>{p.href ? <Ext href={p.href}>{p.title}</Ext> : p.title}</h3>
                <p className="project-summary">{p.summary}</p>
                <ProjectFigure viz={p.viz} note={p.note} />
                {p.href && (
                  <Ext href={p.href}>
                    <span className="project-link">
                      {p.linkLabel} <span aria-hidden="true">→</span>
                    </span>
                  </Ext>
                )}
              </article>
            ))}
          </div>
        </Section>
      </main>

      <footer id="contact" className="wrap footer">
        <p className="footer-kicker">Contact</p>
        <a className="footer-email" href={LINKS.email}>
          vineetburugu<span>@</span>utexas.edu
        </a>
        <div className="footer-row">
          <div className="footer-links">
            <Ext href={LINKS.github}>GitHub</Ext>
            <Ext href={LINKS.linkedin}>LinkedIn</Ext>
          </div>
          <a href="#top" className="footer-top">
            Back to top ↑
          </a>
        </div>
      </footer>
    </>
  );
}
