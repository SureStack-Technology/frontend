import React from "react";
import { ShieldCheck, Radar, Siren, FileBarChart, Zap, BadgeCheck, LockKeyhole, ArrowRight } from "lucide-react";
import useLanguageStore from "../../stores/useLanguageStore";

const ICONS = [ShieldCheck, Radar, Siren, FileBarChart];
const WHY_ICONS = [Zap, BadgeCheck, LockKeyhole];

const ServiceCard = ({ service, index }) => {
  const Icon = ICONS[index % ICONS.length];

  return (
    <div className="panel p-8 transition-colors hover:border-cyan-500/60 dark:hover:border-cyan-400/60">
      <div className="mb-3 flex flex-row items-center justify-between gap-4">
        <h3 className="text-xl font-bold text-slate-900 sm:text-2xl dark:text-white">
          {service.title}
        </h3>
        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-slate-100 p-3 dark:bg-slate-800">
          <Icon
            className="h-9 w-9 text-cyan-700 dark:text-cyan-400"
            aria-hidden="true"
          />
        </div>
      </div>

      <p className="font-subheading text-lg leading-relaxed text-slate-600 dark:text-slate-300">
        {service.description}
      </p>
    </div>
  );
};

const RiskAsAService = () => {
  const { t } = useLanguageStore();

  const services = [0, 1, 2, 3].map((index) => ({
    title: t(`riskService.items.${index}.title`),
    description: t(`riskService.items.${index}.description`),
  }));

  const whyItems = [0, 1, 2].map((index) => ({
    title: t(`riskService.why.items.${index}.title`),
    description: t(`riskService.why.items.${index}.description`),
  }));

  return (
    <section id="risk-as-a-service" className="py-20">
      <div className="glass-card mx-auto max-w-7xl p-6 sm:p-8 lg:p-10">
        <div className="mb-16 text-center">
          <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-cyan-700 dark:text-cyan-400">
            {t("riskService.eyebrow")}
          </p>
          <h2 className="mb-4 text-3xl font-heading text-slate-900 sm:text-4xl dark:text-white">
            {t("riskService.heading")}
          </h2>
          <p className="mx-auto max-w-2xl text-xl font-subheading text-slate-600 dark:text-slate-300">
            {t("riskService.sub")}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          {services.map((service, index) => (
            <ServiceCard key={index} service={service} index={index} />
          ))}
        </div>

        <div className="mt-16 rounded-xl border border-slate-200 bg-gradient-to-r from-cyan-50 to-blue-50 p-8 dark:border-cyan-800/60 dark:from-cyan-900/30 dark:to-blue-900/30">
          <h3 className="mb-6 text-2xl font-bold text-slate-900 dark:text-white">
            {t("riskService.why.heading")}
          </h3>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {whyItems.map((item, index) => {
              const Icon = WHY_ICONS[index % WHY_ICONS.length];

              return (
                <div key={index}>
                  <div className="mb-3 flex items-center gap-3">
                    <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-cyan-600/40 bg-white/70 text-cyan-700 dark:border-cyan-400/40 dark:bg-slate-900/60 dark:text-cyan-300">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h4 className="font-semibold text-slate-900 dark:text-white">
                      {item.title}
                    </h4>
                  </div>
                  <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center gap-4 text-center">
          <a href="#contact" className="btn-primary">
            {t("riskService.cta")}
            <ArrowRight size={20} aria-hidden="true" />
          </a>
          <p className="max-w-2xl text-sm text-slate-500 dark:text-slate-400">
            {t("riskService.note")}
          </p>
        </div>
      </div>
    </section>
  );
};

export default RiskAsAService;
