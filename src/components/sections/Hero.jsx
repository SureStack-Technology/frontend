import React from 'react';
import { ChevronRight } from 'lucide-react';
import useLanguageStore from '../../stores/useLanguageStore';

const StatCard = ({ statistic }) => (
  <div className="panel p-6">
    <div className="mb-2 font-heading text-3xl font-bold text-cyan-700 dark:text-cyan-300">
      {statistic.value}
    </div>
    <div className="font-subheading text-lg text-slate-700 dark:text-slate-200">
      {statistic.label}
    </div>
  </div>
);

const Hero = () => {

  const { t } = useLanguageStore();

  const statistics = [
      { label: t('hero.faster'), value: "2,880x"  },
      { label: t('hero.accuracy'), value: "95%+" },
      { label: t('hero.realtime'), value: "24/7" },
  ];

  return (
    <section id="home" className="relative flex min-h-[88vh] items-center pb-20 pt-28 md:pt-32">
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h1 className="mb-6 text-4xl font-bold text-slate-900 sm:text-5xl dark:text-white md:text-6xl">
            {t('hero.head1')} <span className="text-cyan-700 dark:text-cyan-300">{t('hero.head2')}</span>
          </h1>

          <p className="mx-auto mb-8 max-w-3xl text-lg font-subheading text-slate-600 sm:text-xl dark:text-slate-300">
            {t('hero.sub')}
          </p>

          <div className="flex flex-col justify-center gap-4 sm:flex-row">
            <a href="#features" className="btn-primary">
              {t('hero.learn-more')} <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </a>
            <a href="#contact" className="btn-secondary">
              {t('hero.get-started')}
            </a>
          </div>
        </div>

        <div className="mt-16 grid grid-cols-1 gap-8 md:grid-cols-3">
          {statistics.map((stat, index) => (
              <StatCard key={index} statistic={stat} />
          ))}
        </div>
      </div>
    </section>
  )
}

export default Hero;
