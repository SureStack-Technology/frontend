import React from "react";
import SVG from 'react-inlinesvg';
import Advantages from './Advantages';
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
        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-slate-100 p-3 dark:bg-slate-800">
            <SVG src={iconData.svg}
                className="text-cyan-700 dark:text-cyan-400"
                style={{ height: '36px', width: '36px' }}
                uniquifyIDs={true} />
        </div>
    );
}

// Modularized feature card
const FeatureCard = ({ feature }) => (
  <div className="panel p-8 transition-colors hover:border-cyan-500/60 dark:hover:border-cyan-400/60">
    <div className="mb-3 flex flex-row items-center justify-between gap-4 rounded-lg">
        <h3 className="text-xl font-bold text-slate-900 sm:text-2xl dark:text-white">{feature.title}</h3>
        <IconHolder iconData={feature.icon} />
    </div>

    <div className="text-slate-600 dark:text-slate-300">
        {feature.description && (
            <PortableText blocks={feature.description} />
        )}
    </div>
  </div>
);


const Features = () => {

    const { t } = useLanguageStore();
    const { data = {}, loading, initialized } = useLanguageStore();
    const { metadata, items: featureData = [], advantages: advantageData = [] } = data.features || {};

    if (loading && !initialized) {
        return <div className="py-20 text-center text-slate-600 dark:text-slate-300">Loading Security Protocols...</div>;
    }

    if (loading && !metadata) {
        return <div className="py-20 text-center text-slate-600 dark:text-slate-300">Syncing localized protocols...</div>;
    }

    return (
        <section id="features" className="py-20">
            <div className="glass-card mx-auto max-w-7xl p-6 sm:p-8 lg:p-10">
                <div className="mb-16 text-center">
                    <h2 className="mb-4 text-3xl font-heading text-slate-900 sm:text-4xl dark:text-white">
                        {t('features.heading')}
                    </h2>
                    <p className="mx-auto max-w-2xl text-xl font-subheading text-slate-600 dark:text-slate-300">
                        {t('features.sub')}
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
                   {featureData.map((feature, index) => (
                        <FeatureCard key={index} feature={feature} />
                    ))}
                </div>

                <Advantages advantageData={advantageData} />
            </div>
        </section>
    )
}

export default Features;
