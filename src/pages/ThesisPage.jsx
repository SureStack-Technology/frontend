import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Radar } from 'lucide-react';
import SEO from '../components/common/SEO';
import { THESIS } from '../content/surestackThesis';

const META = ['24/7 risk intelligence', 'Continuous monitoring', 'Programmable infrastructure'];

const ThesisSection = ({ section }) => (
  <section id={section.id} className="panel scroll-mt-28 p-6 sm:p-8">
    <p className="font-heading text-xs font-bold tracking-[0.3em] text-cyan-700 dark:text-cyan-400">
      SECTION {section.number}
    </p>
    <h2 className="mt-2 font-heading text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
      {section.title}
    </h2>

    <div className="mt-4 space-y-4 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
      {section.paragraphs.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}

      {section.points?.length > 0 && (
        <ul className="space-y-3">
          {section.points.map((point) => (
            <li key={point.label} className="flex gap-3">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-600 dark:bg-cyan-400" aria-hidden="true" />
              <p>
                <span className="font-semibold text-slate-900 dark:text-white">{point.label}: </span>
                {point.text}
              </p>
            </li>
          ))}
        </ul>
      )}

      {section.closing && <p>{section.closing}</p>}
    </div>
  </section>
);

const ThesisPage = () => {
  return (
    <div className="min-h-screen pt-24 pb-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SEO titleKey="seo.thesis_title" descriptionKey="seo.thesis_description" />

        <header className="glass-card p-6 sm:p-10">
          <div className="flex items-center gap-2.5 text-cyan-700 dark:text-cyan-400">
            <BookOpen className="h-5 w-5" aria-hidden="true" />
            <p className="font-heading text-xs font-bold uppercase tracking-[0.3em]">{THESIS.eyebrow}</p>
          </div>

          <h1 className="mt-4 max-w-4xl font-heading text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl dark:text-white">
            {THESIS.title}
          </h1>

          <div className="mt-6 max-w-3xl space-y-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">
            {THESIS.intro.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap gap-2">
            {META.map((item) => (
              <span
                key={item}
                className="rounded-full border border-cyan-600/30 bg-cyan-500/10 px-3 py-1 text-xs font-semibold tracking-wide text-cyan-800 dark:border-cyan-400/30 dark:text-cyan-300"
              >
                {item}
              </span>
            ))}
          </div>
        </header>

        <blockquote className="panel mt-8 border-l-4 border-l-cyan-600 p-6 sm:p-8 dark:border-l-cyan-400">
          <p className="font-subheading text-lg leading-relaxed text-slate-800 sm:text-xl dark:text-slate-100">
            {THESIS.pullQuote}
          </p>
        </blockquote>

        <div className="mt-10 grid gap-8 lg:grid-cols-[15rem_minmax(0,1fr)]">
          <aside className="hidden lg:block">
            <nav aria-label="Thesis contents" className="sticky top-28">
              <p className="mb-3 font-heading text-xs font-bold uppercase tracking-[0.25em] text-slate-500 dark:text-slate-400">
                Contents
              </p>
              <ol className="space-y-1 border-l border-slate-200 dark:border-slate-700">
                {THESIS.sections.map((section) => (
                  <li key={section.id}>
                    <a
                      href={`#${section.id}`}
                      className="block rounded-r-md border-l-2 border-transparent px-3 py-2 text-sm text-slate-600 transition-colors hover:border-cyan-500 hover:bg-cyan-500/5 hover:text-cyan-800 dark:text-slate-300 dark:hover:text-cyan-300"
                    >
                      <span className="mr-2 font-mono text-xs text-slate-400 dark:text-slate-500">{section.number}</span>
                      {section.title}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          </aside>

          <div className="space-y-6">
            {THESIS.sections.map((section) => (
              <ThesisSection key={section.id} section={section} />
            ))}

            <div className="panel flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
              <div className="flex items-start gap-3">
                <Radar className="mt-0.5 h-6 w-6 shrink-0 text-cyan-700 dark:text-cyan-400" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">See the thesis in practice</p>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                    The live risk monitor scores ten major tokens with the SureStack Assessment Engine.
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 flex-wrap gap-3">
                <Link to="/risk" className="btn-primary px-4 py-2 text-sm">
                  Risk Monitor
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link to="/#contact" className="btn-secondary px-4 py-2 text-sm">
                  Talk to us
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ThesisPage;
