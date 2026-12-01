import React, { useEffect, useState } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import SEO from '../components/common/SEO';
import RiskInfoModal from '../components/common/RiskInfoModal';
import useLanguageStore from '../stores/useLanguageStore';
import { fetchMarketData } from '../services/marketService';
import { assessTokens } from '../services/riskService';

const SKELETON_ROWS = [0, 1, 2, 3, 4];

const PRICE_FORMAT = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 2,
});

const SMALL_PRICE_FORMAT = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 4,
});

// Risk bands: <55 low, 55–69 moderate, 70–84 elevated, >=85 high.
const SCORE_BANDS = [
  {
    limit: 55,
    key: 'low',
    pill: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300',
  },
  {
    limit: 70,
    key: 'moderate',
    pill: 'bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300',
  },
  {
    limit: 85,
    key: 'elevated',
    pill: 'bg-orange-100 text-orange-800 dark:bg-orange-500/15 dark:text-orange-300',
  },
  {
    limit: Infinity,
    key: 'high',
    pill: 'bg-red-100 text-red-800 dark:bg-red-500/15 dark:text-red-300',
  },
];

const scoreBand = (score) => SCORE_BANDS.find((band) => score < band.limit) || SCORE_BANDS[SCORE_BANDS.length - 1];

const toNumber = (value) => {
  if (value === null || value === undefined || value === '') return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
};

const formatPrice = (value) => {
  const price = toNumber(value);
  if (price === null) return '—';
  return (price < 1 ? SMALL_PRICE_FORMAT : PRICE_FORMAT).format(price);
};

const formatPercent = (value) => {
  const percent = toNumber(value);
  if (percent === null) return '—';
  return `${percent >= 0 ? '+' : ''}${percent.toFixed(2)}%`;
};

const formatScore = (value) => {
  const score = toNumber(value);
  if (score === null) return '—';
  return Number.isInteger(score) ? String(score) : score.toFixed(1);
};

const percentClasses = (value) => {
  const percent = toNumber(value);
  if (percent === null) return 'text-slate-500 dark:text-slate-400';
  return percent >= 0
    ? 'text-emerald-600 dark:text-emerald-400'
    : 'text-red-600 dark:text-red-400';
};

const rowScore = (row) => toNumber(row?.risk?.riskScore);

const ScoreCell = ({ row, t }) => {
  const score = rowScore(row);

  if (score === null) {
    return <span className="text-sm text-slate-400 dark:text-slate-500">—</span>;
  }

  const band = scoreBand(score);

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-baseline gap-1">
        <span className="text-2xl font-bold tabular-nums text-slate-900 dark:text-white">{formatScore(score)}</span>
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">/100</span>
      </div>
      <span className={`inline-flex w-fit items-center rounded-full px-2 py-0.5 text-xs font-semibold ${band.pill}`}>
        {t(`riskTable.${band.key}`)}
      </span>
    </div>
  );
};

const ForecastCell = ({ risk, t }) => {
  const predictions = risk?.predictions || null;

  if (!predictions) {
    return <span className="text-sm text-slate-400 dark:text-slate-500">—</span>;
  }

  const entries = [
    { label: '1h', value: predictions.h1 },
    { label: t('riskTable.change24h'), value: predictions.h24 },
    { label: '7d', value: predictions.d7 },
  ];

  return (
    <dl className="flex gap-3">
      {entries.map((entry) => (
        <div key={entry.label} className="flex flex-col">
          <dt className="text-[0.65rem] uppercase tracking-wide text-slate-400 dark:text-slate-500">{entry.label}</dt>
          <dd className="font-mono text-xs font-medium text-slate-700 dark:text-slate-200">{formatScore(entry.value)}</dd>
        </div>
      ))}
    </dl>
  );
};

const SkeletonRow = () => (
  <tr aria-hidden="true">
    <td className="p-4">
      <div className="flex items-center gap-3">
        <div className="h-7 w-7 animate-pulse rounded-full bg-slate-200 dark:bg-slate-700" />
        <div className="space-y-2">
          <div className="h-3 w-12 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
          <div className="h-2.5 w-20 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
        </div>
      </div>
    </td>
    <td className="p-4">
      <div className="h-3 w-24 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
    </td>
    <td className="p-4">
      <div className="h-3 w-16 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
    </td>
    <td className="p-4">
      <div className="space-y-2">
        <div className="h-6 w-14 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
        <div className="h-3 w-20 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
      </div>
    </td>
    <td className="p-4">
      <div className="h-8 w-32 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
    </td>
    <td className="p-4">
      <div className="h-3 w-20 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
    </td>
  </tr>
);

const RiskPage = () => {
  const { t } = useLanguageStore();

  const [phase, setPhase] = useState('loading');
  const [rows, setRows] = useState([]);
  const [errorMessage, setErrorMessage] = useState('');
  const [updatedAt, setUpdatedAt] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [showInfo, setShowInfo] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setPhase('loading');
      setErrorMessage('');

      try {
        const markets = await fetchMarketData();
        if (cancelled) return;

        const assessed = await assessTokens(markets);
        if (cancelled) return;

        setRows(Array.isArray(assessed) ? assessed : []);
        setUpdatedAt(Date.now());
        setPhase('ready');
      } catch (error) {
        if (cancelled) return;

        setRows([]);
        setErrorMessage(error?.message || t('riskTable.error'));
        setPhase('error');
      }
    };

    load();

    return () => {
      cancelled = true;
    };
  }, [reloadKey, t]);

  const refresh = () => setReloadKey((key) => key + 1);

  const isLoading = phase === 'loading';
  const modelVersion = rows.reduce((version, row) => version || row?.risk?.modelVersion || '', '');

  return (
    <div className="min-h-screen pt-24 pb-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SEO titleKey="seo.risk_title" descriptionKey="seo.risk_description" />

        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-heading text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
              {t('riskTable.title')}
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-600 sm:text-base dark:text-slate-300">
              {t('riskTable.subtitle')}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setShowInfo(true)}
              aria-label={t('riskTable.info.button')}
              title={t('riskTable.info.button')}
              aria-haspopup="dialog"
              className="btn-secondary px-3 py-2"
            >
              <span aria-hidden="true" className="text-lg font-bold leading-none">?</span>
            </button>
            <button
              type="button"
              onClick={refresh}
              disabled={isLoading}
              aria-label={isLoading ? t('riskTable.refreshing') : t('riskTable.refresh')}
              title={t('riskTable.refresh')}
              className="btn-secondary px-3 py-2 disabled:cursor-not-allowed disabled:opacity-65"
            >
              <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
            </button>
          </div>
        </div>

        <RiskInfoModal isOpen={showInfo} onClose={() => setShowInfo(false)} />

        {phase === 'error' ? (
          <div role="alert" className="panel p-6 sm:p-8">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0 text-red-600 dark:text-red-400" aria-hidden="true" />
              <div>
                <p className="font-semibold text-slate-900 dark:text-white">{t('riskTable.error')}</p>
                {errorMessage && errorMessage !== t('riskTable.error') && (
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{errorMessage}</p>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={refresh}
              className="btn-primary mt-5 px-4 py-2 text-sm"
            >
              {t('riskTable.retry')}
            </button>
          </div>
        ) : (
          <>
            <div className="panel overflow-hidden" aria-busy={isLoading}>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[52rem] border-collapse text-left text-sm">
                  <caption className="sr-only">{t('riskTable.title')}</caption>
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-100 text-xs font-semibold uppercase tracking-wider text-slate-700 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300">
                      <th scope="col" className="p-4">{t('riskTable.asset')}</th>
                      <th scope="col" className="p-4 text-right">{t('riskTable.price')}</th>
                      <th scope="col" className="p-4 text-right">{t('riskTable.change24h')}</th>
                      <th scope="col" className="p-4">{t('riskTable.riskScore')}</th>
                      <th scope="col" className="p-4">{t('riskTable.forecast')}</th>
                      <th scope="col" className="p-4">{t('riskTable.status')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-slate-800 dark:divide-slate-800 dark:text-slate-200">
                    {isLoading && rows.length === 0 && SKELETON_ROWS.map((index) => (
                      <SkeletonRow key={index} />
                    ))}

                    {!isLoading && phase === 'ready' && rows.length === 0 && (
                      <tr>
                        <td colSpan={6} className="p-8 text-center text-sm text-slate-600 dark:text-slate-400">
                          {t('riskTable.empty')}
                        </td>
                      </tr>
                    )}

                    {rows.map((row) => {
                      const unavailable = Boolean(row.error) || rowScore(row) === null;

                      return (
                        <tr key={row.id} className="transition-colors hover:bg-slate-50 dark:hover:bg-white/5">
                          <td className="p-4">
                            <div className="flex items-center gap-3">
                              {row.image ? (
                                <img
                                  src={row.image}
                                  alt=""
                                  width="28"
                                  height="28"
                                  loading="lazy"
                                  className="h-7 w-7 shrink-0 rounded-full"
                                />
                              ) : (
                                <span
                                  aria-hidden="true"
                                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-200 text-[0.6rem] font-bold text-slate-600 dark:bg-slate-700 dark:text-slate-300"
                                >
                                  {String(row.symbol || '?').slice(0, 3)}
                                </span>
                              )}
                              <div>
                                <div className="font-semibold uppercase tracking-wide text-slate-900 dark:text-white">
                                  {row.symbol || '—'}
                                </div>
                                <div className="text-xs text-slate-500 dark:text-slate-400">{row.name || '—'}</div>
                              </div>
                            </div>
                          </td>
                          <td className="whitespace-nowrap p-4 text-right font-mono text-sm tabular-nums">
                            {formatPrice(row.price)}
                          </td>
                          <td className={`whitespace-nowrap p-4 text-right font-mono text-sm font-semibold tabular-nums ${percentClasses(row.change24h)}`}>
                            {formatPercent(row.change24h)}
                          </td>
                          <td className="p-4">
                            <ScoreCell row={row} t={t} />
                          </td>
                          <td className="p-4">
                            {unavailable ? (
                              <span className="text-sm text-slate-400 dark:text-slate-500">—</span>
                            ) : (
                              <ForecastCell risk={row.risk} t={t} />
                            )}
                          </td>
                          <td className="p-4">
                            {unavailable ? (
                              <span className="text-xs text-slate-400 dark:text-slate-500">{t('riskTable.unavailable')}</span>
                            ) : (
                              <span className="inline-flex max-w-[10rem] items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500 dark:bg-emerald-400" aria-hidden="true" />
                                <span className="truncate font-mono" title={row.risk?.backend || undefined}>
                                  {row.risk?.backend || '—'}
                                </span>
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="mt-4 flex flex-col gap-1 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between dark:text-slate-400">
              <p role="status" aria-live="polite">
                {isLoading
                  ? t('riskTable.loading')
                  : updatedAt
                    ? `${t('riskTable.lastUpdated')} ${new Date(updatedAt).toLocaleTimeString()}`
                    : t('riskTable.loading')}
              </p>
              {modelVersion && (
                <p>
                  {t('riskTable.model')} <span className="font-mono">{modelVersion}</span>
                </p>
              )}
            </div>

            <p className="mt-2 max-w-3xl text-xs text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-slate-600 dark:text-slate-300">SureStack Assessment Engine</span>
              {' · '}
              {t('riskTable.disclaimer')}
            </p>
          </>
        )}
      </div>
    </div>
  );
};

export default RiskPage;
