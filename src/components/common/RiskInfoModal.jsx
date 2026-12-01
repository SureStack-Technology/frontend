import React from 'react';
import { Activity, Layers, ShieldCheck, X } from 'lucide-react';
import Modal from './Modal';
import useLanguageStore from '../../stores/useLanguageStore';

const BANDS = [
  { key: 'low', dot: 'bg-emerald-500 dark:bg-emerald-400' },
  { key: 'moderate', dot: 'bg-amber-500 dark:bg-amber-400' },
  { key: 'elevated', dot: 'bg-orange-500 dark:bg-orange-400' },
  { key: 'high', dot: 'bg-red-500 dark:bg-red-400' },
];

const RiskInfoModal = ({ isOpen, onClose }) => {
  const { t } = useLanguageStore();

  return (
    <Modal isOpen={isOpen} onClose={onClose} labelledBy="risk-info-title" describedBy="risk-info-intro" className="max-w-2xl">
      <div className="p-6 sm:p-8">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-cyan-100 text-cyan-700 dark:bg-cyan-500/15 dark:text-cyan-300">
              <Activity className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 id="risk-info-title" className="text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
              {t('riskTable.info.title')}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('riskTable.info.close')}
            className="rounded-md p-1 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <X className="h-6 w-6" aria-hidden="true" />
          </button>
        </div>

        <p id="risk-info-intro" className="text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
          {t('riskTable.info.intro')}
        </p>

        <div className="mt-6 space-y-6">
          <section>
            <h3 className="mb-2 flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
              <ShieldCheck className="h-4 w-4 text-cyan-700 dark:text-cyan-400" aria-hidden="true" />
              {t('riskTable.info.what.title')}
            </h3>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {t('riskTable.info.what.body')}
            </p>
          </section>

          <section>
            <h3 className="mb-2 flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
              <Activity className="h-4 w-4 text-cyan-700 dark:text-cyan-400" aria-hidden="true" />
              {t('riskTable.info.how.title')}
            </h3>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {t('riskTable.info.how.body')}
            </p>
          </section>

          <section>
            <h3 className="mb-2 text-base font-semibold text-slate-900 dark:text-white">
              {t('riskTable.info.bands.title')}
            </h3>
            <dl className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {BANDS.map((band) => (
                <div
                  key={band.key}
                  className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-950/40"
                >
                  <dt className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                    <span className={`h-2 w-2 shrink-0 rounded-full ${band.dot}`} aria-hidden="true" />
                    {t(`riskTable.${band.key}`)}
                  </dt>
                  <dd className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {t(`riskTable.info.bands.${band.key}`)}
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="rounded-lg border border-cyan-200 bg-cyan-50 p-4 dark:border-cyan-500/30 dark:bg-cyan-500/10">
            <h3 className="mb-2 flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
              <Layers className="h-4 w-4 text-cyan-700 dark:text-cyan-400" aria-hidden="true" />
              {t('riskTable.info.raas.title')}
            </h3>
            <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {t('riskTable.info.raas.body')}
            </p>
          </section>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t('riskTable.disclaimer')}
          </p>
          <button type="button" onClick={onClose} className="btn-primary shrink-0 px-4 py-2 text-sm">
            {t('riskTable.info.closeAction')}
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default RiskInfoModal;
