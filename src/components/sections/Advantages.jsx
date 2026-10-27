import React from 'react';
import { Check, X } from 'lucide-react';
import useLanguageStore from '../../stores/useLanguageStore';

const CompetitiveAdvantage = ({ advantageData = [] }) => {

    const { t } = useLanguageStore();
    const traditional = advantageData.filter(item => item.isRisk);
    const riskProtocol = advantageData.filter(item => !item.isRisk);

    return (
        <div className="mt-16 rounded-xl border border-slate-200 bg-gradient-to-r from-cyan-50 to-blue-50 p-8 dark:border-cyan-800/60 dark:from-cyan-900/30 dark:to-blue-900/30">
            <h3 className="mb-6 text-2xl font-bold text-slate-900 dark:text-white">{t('advantages.heading')}</h3>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {/* Traditional Column */}
                <div>
                    <h4 className="mb-3 font-semibold text-cyan-700 dark:text-cyan-300">{t('advantages.sub1')}</h4>
                    <ul className="space-y-2 font-subheading text-lg text-slate-600 dark:text-slate-300">
                        {traditional.map((item, i) => (
                            <li key={i} className="flex items-start">
                                <X className="mt-0.5 mr-2 h-5 w-5 shrink-0 text-red-600 dark:text-red-400" aria-hidden="true" />
                                {item.text}
                            </li>
                        ))}
                    </ul>
                </div>

                {/* RISK Protocol Column */}
                <div>
                    <h4 className="mb-3 font-semibold text-cyan-700 dark:text-cyan-300">{t('advantages.sub2')}</h4>
                    <ul className="space-y-2 font-subheading text-lg text-slate-600 dark:text-slate-300">
                        {riskProtocol.map((item, i) => (
                            <li key={i} className="flex items-start">
                                <Check className="mt-0.5 mr-2 h-5 w-5 shrink-0 text-green-600 dark:text-green-400" aria-hidden="true" />
                                {item.text}
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default CompetitiveAdvantage;
