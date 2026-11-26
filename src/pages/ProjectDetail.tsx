// src/pages/ProjectDetail.tsx
import { Fragment, useCallback, useEffect, useMemo, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { motion, easeOut } from "framer-motion";
import type { Variants } from "framer-motion";
import raw from "../data/projects.json";
import styles from "./ProjectDetail.module.css";

type ProcessStep = { title: string; description: string };
type Tech = { name: string; icon: string };
type Links = {
  github?: string;
  solution?: string;
  figma?: string;
  instagram?: string;
  linkedin?: string;
};
type Section = { title: string; text?: string; images?: string[] };

type Project = {
  id: string;
  title: string;
  description: string;
  image: string;
  categories: string[];
  /* quick facts */
  myRole?: string;
  team?: string;
  timeline?: string;
  /* story */
  problem?: string;
  contributions?: string[];
  concept?: string;
  problemPhoto?: string;
  sections?: Section[];
  process?: ProcessStep[];
  outcome?: string;
  technologies?: Tech[];
  links?: Links[];
  gallery?: string[];
};

const projects = raw as Project[];
const asset = (p?: string) =>
  p ? `${import.meta.env.BASE_URL}${p.replace(/^\//, "")}` : "";

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.2 } },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: easeOut } },
};

const linkItemVariants: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: easeOut } },
};

const renderRichText = (text: string) =>
  text.split("\n").map((line, lineIndex) => (
    <Fragment key={lineIndex}>
      {lineIndex > 0 && <br />}
      {line
        .split(/(\*\*[^*]+\*\*)/g)
        .map((part, partIndex) =>
          part.startsWith("**") && part.endsWith("**") ? (
            <strong key={partIndex}>{part.slice(2, -2)}</strong>
          ) : (
            part
          ),
        )}
    </Fragment>
  ));

const LINK_LABELS: [keyof Links, string][] = [
  ["solution", "Live Solution"],
  ["github", "GitHub Repo"],
  ["figma", "Figma Prototype"],
  ["instagram", "Instagram"],
  ["linkedin", "LinkedIn"],
];

export default function ProjectDetail() {
  const { id } = useParams<{ id: string }>();
  const project = projects.find((p) => p.id === id);

  /* every image on the page, in order, so the lightbox can step through all of them */
  const allImages = useMemo(() => {
    if (!project) return [];
    return [
      ...(project.problemPhoto ? [project.problemPhoto] : []),
      ...(project.sections ?? []).flatMap((s) => s.images ?? []),
      ...(project.gallery ?? []),
    ];
  }, [project]);

  const [lbIndex, setLbIndex] = useState<number | null>(null);
  const openImage = (src: string) => {
    const i = allImages.indexOf(src);
    if (i >= 0) setLbIndex(i);
  };

  useEffect(() => {
    if (lbIndex !== null) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prev;
      };
    }
  }, [lbIndex]);

  const onKey = useCallback(
    (e: KeyboardEvent) => {
      if (lbIndex === null || !allImages.length) return;
      const n = allImages.length;
      if (e.key === "Escape") setLbIndex(null);
      if (e.key === "ArrowRight") setLbIndex((i) => (i! + 1) % n);
      if (e.key === "ArrowLeft") setLbIndex((i) => (i! - 1 + n) % n);
    },
    [lbIndex, allImages],
  );

  useEffect(() => {
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onKey]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  if (!project) {
    return (
      <motion.div
        className={styles.container}
        initial="hidden"
        animate="show"
        variants={containerVariants}
      >
        <motion.h1 className={styles.title} variants={itemVariants}>
          Project not found
        </motion.h1>
        <motion.div variants={itemVariants}>
          <Link to="/mywork" className={styles.back}>
            ← Back to My Work
          </Link>
        </motion.div>
      </motion.div>
    );
  }

  const facts = [
    { label: "My role", value: project.myRole },
    { label: "Team", value: project.team },
    { label: "Timeline", value: project.timeline },
    {
      label: "Tools",
      value: project.technologies?.map((t) => t.name).join(", "),
    },
  ].filter((f) => f.value);

  const clickableImg = (src: string, alt: string, className: string) => (
    <img
      key={src}
      src={asset(src)}
      alt={alt}
      className={className}
      onClick={() => openImage(src)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && openImage(src)}
    />
  );

  return (
    <motion.div
      className={styles.container}
      initial="hidden"
      animate="show"
      variants={containerVariants}
    >
      {/* ---------- hero ---------- */}
      <motion.header className={styles.hero} variants={itemVariants}>
        <div className={styles.badges}>
          {project.categories.map((c) => (
            <span key={c} className={styles.badge}>
              {c}
            </span>
          ))}
        </div>
        <h1 className={styles.title}>{project.title}</h1>
        <p className={styles.subtitle}>{project.description}</p>

        {!!facts.length && (
          <dl className={styles.facts}>
            {facts.map((f) => (
              <div key={f.label} className={styles.fact}>
                <dt>{f.label}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </dl>
        )}

        <img
          className={styles.cover}
          src={asset(project.image)}
          alt={project.title}
        />
      </motion.header>

      {/* ---------- story ---------- */}
      <motion.main className={styles.content} variants={containerVariants}>
        {project.problem && (
          <motion.section className={styles.section} variants={itemVariants}>
            <h2>The Challenge</h2>
            <p className={styles.lead}>{project.problem}</p>
          </motion.section>
        )}

        {!!project.contributions?.length && (
          <motion.section className={styles.section} variants={itemVariants}>
            <h2>What I Did</h2>
            <ul className={styles.roleList}>
              {project.contributions.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </motion.section>
        )}

        {project.concept && (
          <motion.section className={styles.section} variants={itemVariants}>
            <h2>The Solution</h2>
            <p>{renderRichText(project.concept)}</p>
            {project.problemPhoto &&
              clickableImg(
                project.problemPhoto,
                "Concept illustration",
                styles.wideImage,
              )}
          </motion.section>
        )}

        {/* full-width showcase blocks */}
        {project.sections?.map((s) => (
          <motion.section
            key={s.title}
            className={styles.showcase}
            variants={itemVariants}
          >
            <div className={styles.showcaseText}>
              <h2>{s.title}</h2>
              {s.text && <p>{renderRichText(s.text)}</p>}
            </div>
            {!!s.images?.length && (
              <div
                className={
                  s.images.length === 1 ? styles.single : styles.imageGrid
                }
              >
                {s.images.map((src, i) =>
                  clickableImg(
                    src,
                    `${s.title} ${i + 1}`,
                    s.images!.length === 1
                      ? styles.wideImage
                      : styles.gridImage,
                  ),
                )}
              </div>
            )}
          </motion.section>
        ))}

        {/* legacy gallery for projects without sections */}
        {!project.sections?.length && !!project.gallery?.length && (
          <motion.section className={styles.showcase} variants={itemVariants}>
            <div className={styles.showcaseText}>
              <h2>Showcase</h2>
            </div>
            <div className={styles.imageGrid}>
              {project.gallery.map((src, i) =>
                clickableImg(
                  src,
                  `${project.title} screenshot ${i + 1}`,
                  styles.gridImage,
                ),
              )}
            </div>
          </motion.section>
        )}

        {!!project.process?.length && (
          <motion.section className={styles.section} variants={itemVariants}>
            <h2>The Process</h2>
            <ol className={styles.process}>
              {project.process.map((step, i) => (
                <li key={step.title} className={styles.step}>
                  <span className={styles.stepNumber}>{i + 1}</span>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </li>
              ))}
            </ol>
          </motion.section>
        )}

        {project.outcome && (
          <motion.section className={styles.outcome} variants={itemVariants}>
            <h2>The Outcome</h2>
            <p>{renderRichText(project.outcome)}</p>
          </motion.section>
        )}

        {!!project.technologies?.length && (
          <motion.section className={styles.section} variants={itemVariants}>
            <h2>Powered By</h2>
            <ul className={styles.techList}>
              {project.technologies.map((t) => (
                <li key={t.name} className={styles.tech}>
                  <img
                    src={t.icon}
                    alt=""
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).style.display =
                        "none";
                    }}
                  />
                  <span>{t.name}</span>
                </li>
              ))}
            </ul>
          </motion.section>
        )}

        {!!project.links?.length && (
          <motion.section className={styles.section} variants={itemVariants}>
            <h2>See It In Action</h2>
            <motion.ul
              className={styles.links}
              variants={containerVariants}
              initial="hidden"
              animate="show"
            >
              {project.links.flatMap((link, i) =>
                LINK_LABELS.filter(([key]) => link[key]).map(
                  ([key, label]) => (
                    <motion.li
                      key={`${i}-${key}`}
                      variants={linkItemVariants}
                      whileHover={{ scale: 1.06 }}
                    >
                      <a
                        href={link[key]}
                        target="_blank"
                        rel="noreferrer"
                        className={styles.link}
                      >
                        {label}
                      </a>
                    </motion.li>
                  ),
                ),
              )}
            </motion.ul>
          </motion.section>
        )}
      </motion.main>

      <motion.footer className={styles.footerNav} variants={itemVariants}>
        <Link to="/mywork" className={styles.back}>
          ← Back to My Work
        </Link>
      </motion.footer>

      {/* ---------- lightbox ---------- */}
      {lbIndex !== null && (
        <div
          className={styles.lightboxOverlay}
          onClick={() => setLbIndex(null)}
        >
          <div
            className={styles.lightboxInner}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className={styles.lightboxClose}
              aria-label="Close"
              onClick={() => setLbIndex(null)}
            >
              ×
            </button>
            {allImages.length > 1 && (
              <button
                className={styles.lightboxPrev}
                aria-label="Previous image"
                onClick={() =>
                  setLbIndex(
                    (i) => (i! - 1 + allImages.length) % allImages.length,
                  )
                }
              >
                ‹
              </button>
            )}
            <img
              className={styles.lightboxImage}
              src={asset(allImages[lbIndex])}
              alt={`${project.title} image ${lbIndex + 1}`}
            />
            {allImages.length > 1 && (
              <button
                className={styles.lightboxNext}
                aria-label="Next image"
                onClick={() =>
                  setLbIndex((i) => (i! + 1) % allImages.length)
                }
              >
                ›
              </button>
            )}
          </div>
        </div>
      )}
    </motion.div>
  );
}
