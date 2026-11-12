import React, { Suspense } from 'react';
import { ChevronRight } from 'lucide-react';
import useLanguageStore from '../../stores/useLanguageStore';

// Three.js is large, so the globe ships in its own chunk and streams in
// after the hero copy has rendered.
const CryptoGlobe = React.lazy(() => import('../globe/CryptoGlobe'));

const StatCard = ({ statistic }) => (
  <div className="rounded-xl border border-white/10 bg-white/5 p-6 backdrop-blur-md">
    <div className="mb-2 font-heading text-3xl font-bold text-cyan-300">
      {statistic.value}
    </div>
    <div className="font-subheading text-lg text-slate-200">
      {statistic.label}
    </div>
  </div>
);

const Hero = () => {

  const { t } = useLanguageStore();

  const statistics = [
      { label: t('hero.faster'), value: "6" },
      { label: t('hero.accuracy'), value: "50+" },
      { label: t('hero.realtime'), value: "24/7" },
  ];

  return (
    <section
      id="home"
      className="relative isolate flex min-h-[92vh] items-center overflow-hidden bg-slate-950 pb-20 pt-28 md:pt-32"
    >
      <div className="absolute inset-0 z-0">
        <Suspense fallback={null}>
          <CryptoGlobe />
        </Suspense>
      </div>

      {/* Keeps the copy readable over the globe. */}
      <div
        aria-hidden="true"
        className="hero-globe-shade pointer-events-none absolute inset-0 z-[1]"
      />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl text-left">
          <h1 className="mb-6 text-4xl font-bold text-white sm:text-5xl md:text-6xl">
            {t('hero.head1')} <span className="text-cyan-300">{t('hero.head2')}</span>
          </h1>

          <p className="mb-8 max-w-2xl font-subheading text-lg text-slate-300 sm:text-xl">
            {t('hero.sub')}
          </p>

          <div className="flex flex-col gap-4 sm:flex-row">
            <a href="#features" className="btn-primary">
              {t('hero.learn-more')} <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </a>
            <a
              href="#contact"
              className="inline-flex items-center justify-center rounded-[0.6rem] border border-white/25 bg-white/5 px-6 py-3 font-subheading font-semibold tracking-[0.08em] text-white transition-colors hover:border-white/40 hover:bg-white/10"
            >
              {t('hero.get-started')}
            </a>
          </div>
        </div>

        <div className="mt-16 grid max-w-2xl grid-cols-1 gap-4 md:grid-cols-3">
          {statistics.map((stat, index) => (
              <StatCard key={index} statistic={stat} />
          ))}
        </div>
      </div>
    </section>
  )
}

export default Hero;
