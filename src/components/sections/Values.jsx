import React from "react";
import SVG from 'react-inlinesvg';
import useLanguageStore from '../../stores/useLanguageStore';

const PortableText = ({ blocks }) => {
  return blocks.map((block, i) => (
    <p key={i} className="font-subheading text-lg leading-relaxed">
      {block.children.map((child, j) => (
        <span key={j}>{child.text}</span>
      ))}
    </p>
  ));
};

const IconHolder = ({ iconData }) => {

  if (!iconData?.svg) return null;

  return (
    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-slate-100 p-2 dark:bg-slate-800">
      <SVG src={iconData.svg}
        className="h-full w-full text-cyan-700 dark:text-cyan-400"
        viewport="0 0 25 25"/>
    </div>
  );
};

// Modularized value card
const ValueCard = ({ value }) => (
  <div className="panel p-8 transition-colors hover:border-cyan-500/60 dark:hover:border-cyan-400/60">
    <div className="mb-3 flex flex-row items-center justify-between gap-4 rounded-lg">
        <h3 className="text-xl font-bold text-slate-900 sm:text-2xl dark:text-white">{value.title}</h3>
        <IconHolder iconData={value.icon} />
    </div>

    <div className="text-slate-600 dark:text-slate-300">
        {value.description && (
            <PortableText blocks={value.description} />
        )}
    </div>
  </div>
);


const Values = () => {

    const { t } = useLanguageStore();
    const { data = {} } = useLanguageStore();
    const { items: valueData = [] } = data.values || {};

    return (
        <section id="our_values" className="py-20">
            <div className="glass-card mx-auto max-w-7xl p-6 sm:p-8 lg:p-10">
                <div className="mb-16 text-center">
                    <h2 className="mb-4 text-3xl font-heading text-slate-900 sm:text-4xl dark:text-white">{t('values.heading')}</h2>
                    <p className="mx-auto max-w-4xl text-xl font-subheading text-slate-600 sm:text-2xl dark:text-slate-300">
                    {t('values.sub')}
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
                   {valueData.map((value, index) => (
                        <ValueCard key={index} value={value} />
                    ))}
                </div>
            </div>
        </section>
    )
}

export default Values;
