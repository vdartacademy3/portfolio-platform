import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Download, Github, Globe2, Linkedin, Mail, Phone, MapPin,
  Search, BriefcaseBusiness, ChevronDown, ArrowLeft, Link2,
} from 'lucide-react';
import { mediaUrl, labelize } from '../lib/api';
import { useTypingEffect } from '../hooks/useTypingEffect';
import { SectionReveal, SectionHeading } from './SectionReveal';
import { Avatar } from './Avatar';
import { StatCounter } from './StatCounter';
import { SkillBar } from './SkillBar';
import { ProjectCard } from './ProjectCard';
import { Timeline } from './Timeline';
import { CertificationCard, AchievementCard } from './Cards';
import { ContactForm } from './ContactForm';
import { ProjectDetailModal } from './ProjectDetailModal';
import { ImageLightbox } from './ImageLightbox';

export function PortfolioLayout({ data, showNotice, heroExtra = null, backLink = null }) {
  const profile = data?.profile || {};
  const projects = data?.projects || [];
  const skills = data?.skills || [];
  const education = data?.education || [];
  const internships = data?.internships || [];
  const certifications = data?.certifications || [];
  const achievements = data?.achievements || [];

  const [query, setQuery] = useState('');
  const [skillFilter, setSkillFilter] = useState('all');
  const [projectFilter, setProjectFilter] = useState('all');
  const [selectedProject, setSelectedProject] = useState(null);
  const [lightboxSrc, setLightboxSrc] = useState(null);

  const filteredProjects = useMemo(() => {
    let list = projects;
    if (projectFilter !== 'all') list = list.filter((p) => p.project_type === projectFilter);
    const q = query.trim().toLowerCase();
    if (!q) return list;
    return list.filter((p) =>
      [p.title, p.description, p.tech_stack, p.role]
        .filter(Boolean)
        .some((v) => v.toLowerCase().includes(q))
    );
  }, [projects, query, projectFilter]);

  const filteredSkills = useMemo(() => {
    if (skillFilter === 'all') return skills;
    return skills.filter((s) => s.category === skillFilter);
  }, [skills, skillFilter]);

  const skillCategories = useMemo(() => {
    const cats = [...new Set(skills.map((s) => s.category))];
    return ['all', ...cats];
  }, [skills]);

  const displayName = profile.display_name || profile.username || 'Developer';
  const typingWords = [
    profile.headline || 'Full Stack Developer',
    'Problem Solver',
    'Open Source Contributor',
    'Lifelong Learner',
  ].filter(Boolean);

  function copyLink() {
    const url = profile.username
      ? `${window.location.origin}/u/${profile.username}`
      : window.location.href;
    navigator.clipboard.writeText(url).then(() => showNotice('Portfolio link copied!'));
  }

  return (
    <div className="min-h-screen">
      {/* Project detail modal */}
      {selectedProject && (
        <ProjectDetailModal project={selectedProject} onClose={() => setSelectedProject(null)} />
      )}

      {/* Image lightbox */}
      <ImageLightbox
        src={lightboxSrc}
        onClose={() => setLightboxSrc(null)}
      />

      {/* ── Hero ── */}
      <section id="home" className="relative min-h-screen flex items-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#0d1117] via-[#0d1f1a] to-[#0d1117]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(0,212,170,0.12),transparent_60%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,rgba(6,182,212,0.08),transparent_60%)]" />
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
            backgroundSize: '60px 60px',
          }}
        />

        <div className="section-container relative z-10 py-32 pt-36">
          {backLink && (
            <Link
              to={backLink.to}
              className="inline-flex items-center gap-2 text-slate-400 hover:text-[#00d4aa] text-sm font-medium mb-10 transition-colors"
            >
              <ArrowLeft size={14} /> {backLink.label}
            </Link>
          )}

          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left */}
            <div>
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
                <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold bg-[#00d4aa]/10 text-[#00d4aa] border border-[#00d4aa]/20 mb-6">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#00d4aa] animate-pulse" />
                  {backLink ? `@${profile.username}` : 'Available for opportunities'}
                </span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.1 }}
                className="text-5xl sm:text-6xl lg:text-7xl font-black text-white leading-[0.95] tracking-tight mb-4"
              >
                {displayName}
              </motion.h1>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="text-xl sm:text-2xl font-semibold text-slate-300 mb-6 h-8"
              >
                <TypingText words={typingWords} />
              </motion.div>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.3 }}
                className="text-slate-400 text-lg leading-relaxed max-w-xl mb-8"
              >
                {profile.bio || 'Passionate developer building impactful digital experiences.'}
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.4 }}
                className="flex flex-wrap gap-3 mb-8"
              >
                <button
                  onClick={() => document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' })}
                  className="btn-primary px-6 py-3 text-base"
                >
                  <BriefcaseBusiness size={18} /> View My Work
                </button>
                {profile.resume && (
                  <a
                    href={mediaUrl(profile.resume)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3 text-base rounded-xl border border-white/20 bg-white/10 text-white hover:border-[#00d4aa] hover:bg-[#00d4aa]/10 hover:text-[#00d4aa] font-semibold transition-all"
                  >
                    <Download size={18} /> Download CV
                  </a>
                )}
                <button
                  onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}
                  className="btn-ghost px-6 py-3 text-base text-slate-300 hover:text-white"
                >
                  <Mail size={18} /> Contact Me
                </button>
                <button
                  onClick={copyLink}
                  className="btn-ghost px-4 py-3 text-base text-slate-400 hover:text-white"
                  title="Copy shareable link"
                >
                  <Link2 size={18} />
                </button>
              </motion.div>

              {/* Social links */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="flex items-center gap-3"
              >
                {profile.github_url && (
                  <a href={profile.github_url} target="_blank" rel="noreferrer" className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:text-white hover:border-white/30 transition-all">
                    <Github size={18} />
                  </a>
                )}
                {profile.linkedin_url && (
                  <a href={profile.linkedin_url} target="_blank" rel="noreferrer" className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:text-[#0077b5] hover:border-[#0077b5]/50 transition-all">
                    <Linkedin size={18} />
                  </a>
                )}
                {profile.portfolio_url && (
                  <a href={profile.portfolio_url} target="_blank" rel="noreferrer" className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:text-white hover:border-white/30 transition-all">
                    <Globe2 size={18} />
                  </a>
                )}
                {profile.email && (
                  <a href={`mailto:${profile.email}`} className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:text-[#00d4aa] hover:border-[#00d4aa]/50 transition-all">
                    <Mail size={18} />
                  </a>
                )}
              </motion.div>
            </div>

            {/* Right — profile card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="hidden lg:flex justify-center"
            >
              <div className="relative">
                <div className="absolute -inset-4 bg-gradient-to-br from-[#00d4aa]/20 to-cyan-400/10 rounded-3xl blur-2xl" />
                <div className="relative glass rounded-3xl p-8 flex flex-col items-center gap-5 w-72">
                  <div
                    className="cursor-zoom-in"
                    onClick={() => profile.profile_picture && setLightboxSrc(mediaUrl(profile.profile_picture))}
                  >
                    <Avatar profile={profile} size="xl" />
                  </div>
                  <div className="text-center">
                    <h2 className="text-xl font-bold text-white">{displayName}</h2>
                    {[profile.city, profile.country].filter(Boolean).length > 0 && (
                      <p className="text-slate-400 text-sm flex items-center justify-center gap-1 mt-1">
                        <MapPin size={12} />
                        {[profile.city, profile.country].filter(Boolean).join(', ')}
                      </p>
                    )}
                  </div>
                  <div className="grid grid-cols-3 gap-3 w-full">
                    {[
                      { label: 'Projects', value: projects.length },
                      { label: 'Skills', value: skills.length },
                      { label: 'Certs', value: certifications.length },
                    ].map((s) => (
                      <div key={s.label} className="text-center p-2 rounded-xl bg-white/5">
                        <div className="text-lg font-black text-white">{s.value}</div>
                        <div className="text-xs text-slate-400">{s.label}</div>
                      </div>
                    ))}
                  </div>
                  {heroExtra}
                </div>
              </div>
            </motion.div>
          </div>

          {/* Scroll indicator */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 text-slate-500"
          >
            <span className="text-xs">Scroll</span>
            <motion.div animate={{ y: [0, 6, 0] }} transition={{ duration: 1.5, repeat: Infinity }}>
              <ChevronDown size={16} />
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ── Stats strip ── */}
      <section style={{ backgroundColor: 'var(--bg-secondary)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
        <div className="section-container py-10">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-8">
            <StatCounter value={projects.length} label="Projects Built" />
            <StatCounter value={skills.length} label="Skills Mastered" />
            <StatCounter value={certifications.length} label="Certifications" />
            <StatCounter value={profile.visitor_count || 0} label="Profile Views" />
          </div>
        </div>
      </section>

      <div className="section-container flex flex-col" style={{ paddingTop: 'var(--layout-py)', paddingBottom: 'var(--layout-py)', gap: 'var(--layout-section)' }}>
        {/* ── About ── */}
        <section id="about" className="scroll-mt-24">
          <SectionHeading eyebrow="About Me" title="Who I Am" />
          <div className="grid md:grid-cols-2 gap-8">
            <SectionReveal>
              <div className="card p-6 h-full">
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-base">
                  {profile.bio || 'Add a bio from your dashboard to tell visitors about yourself.'}
                </p>
                {profile.resume && (
                  <a href={mediaUrl(profile.resume)} target="_blank" rel="noreferrer" className="btn-primary mt-6 self-start inline-flex">
                    <Download size={15} /> Download Resume
                  </a>
                )}
              </div>
            </SectionReveal>
            <SectionReveal delay={0.1}>
              <div className="card p-6 flex flex-col gap-4">
                {profile.email && <ContactRow icon={Mail} label="Email" value={profile.email} />}
                {profile.phone_number && <ContactRow icon={Phone} label="Phone" value={profile.phone_number} />}
                {[profile.city, profile.state, profile.country].filter(Boolean).length > 0 && (
                  <ContactRow
                    icon={MapPin}
                    label="Location"
                    value={[profile.city, profile.state, profile.country].filter(Boolean).join(', ')}
                  />
                )}
              </div>
            </SectionReveal>
          </div>
        </section>

        {/* ── Skills ── */}
        {skills.length > 0 && (
          <section id="skills" className="scroll-mt-24">
            <SectionHeading eyebrow="Capabilities" title="Technical Skills" />
            <div className="flex flex-wrap gap-2 mb-8">
              {skillCategories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSkillFilter(cat)}
                  className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-all ${
                    skillFilter === cat
                      ? 'bg-[#00d4aa] text-white shadow-glow'
                      : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-white/10'
                  }`}
                >
                  {labelize(cat)}
                </button>
              ))}
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredSkills.map((skill, i) => (
                <SectionReveal key={skill.id} delay={i * 0.04}>
                  <SkillBar skill={skill} />
                </SectionReveal>
              ))}
            </div>
          </section>
        )}

        {/* ── Experience ── */}
        {internships.length > 0 && (
          <section id="experience" className="scroll-mt-24">
            <SectionHeading eyebrow="Experience" title="Work & Internships" />
            <Timeline items={internships} />
          </section>
        )}

        {/* ── Education ── */}
        {education.length > 0 && (
          <section id="education" className="scroll-mt-24">
            <SectionHeading eyebrow="Academics" title="Education" />
            <Timeline items={education} />
          </section>
        )}

        {/* ── Projects ── */}
        <section id="projects" className="scroll-mt-24">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="section-eyebrow">Selected Work</p>
              <h2 className="section-title">Projects</h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {['all', 'individual', 'team'].map((f) => (
                <button
                  key={f}
                  onClick={() => setProjectFilter(f)}
                  className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-all capitalize ${
                    projectFilter === f
                      ? 'bg-[#00d4aa] text-white'
                      : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-white/10'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div className="relative mb-8 max-w-md">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              className="input-base pl-10"
              placeholder="Search projects or technologies..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          {filteredProjects.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProjects.map((p, i) => (
                <SectionReveal key={p.id} delay={i * 0.06}>
                  <ProjectCard project={p} onClick={() => setSelectedProject(p)} />
                </SectionReveal>
              ))}
            </div>
          ) : (
            <div className="card p-12 text-center">
              <p className="text-slate-500 dark:text-slate-400">No projects match your search.</p>
            </div>
          )}
        </section>

        {/* ── Certifications ── */}
        {certifications.length > 0 && (
          <section id="certifications" className="scroll-mt-24">
            <SectionHeading eyebrow="Credentials" title="Certifications" />
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {certifications.map((c, i) => (
                <CertificationCard key={c.id} cert={c} index={i} />
              ))}
            </div>
          </section>
        )}

        {/* ── Achievements ── */}
        {achievements.length > 0 && (
          <section id="achievements" className="scroll-mt-24">
            <SectionHeading eyebrow="Wins" title="Achievements" />
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {achievements.map((a, i) => (
                <AchievementCard
                  key={a.id}
                  item={a}
                  index={i}
                  onImageClick={a.image ? () => setLightboxSrc(mediaUrl(a.image)) : undefined}
                />
              ))}
            </div>
          </section>
        )}

        {/* ── Contact ── */}
        <section id="contact" className="scroll-mt-24">
          <SectionHeading
            eyebrow="Get In Touch"
            title="Let's Connect"
            subtitle="Have a project in mind or want to collaborate? I'd love to hear from you."
          />
          <ContactForm username={profile.username} showNotice={showNotice} />
        </section>
      </div>
    </div>
  );
}

function TypingText({ words }) {
  const text = useTypingEffect(words);
  return (
    <span>
      <span className="gradient-text">{text}</span>
      <span className="typing-cursor" />
    </span>
  );
}

function ContactRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center gap-3 text-sm">
      <div className="w-8 h-8 rounded-lg bg-[#00d4aa]/10 flex items-center justify-center shrink-0">
        <Icon size={15} className="text-[#00d4aa]" />
      </div>
      <div>
        <p className="text-xs text-slate-400 dark:text-slate-500">{label}</p>
        <p className="font-medium text-slate-900 dark:text-white">{value}</p>
      </div>
    </div>
  );
}
