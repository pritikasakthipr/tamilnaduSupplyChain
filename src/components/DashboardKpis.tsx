import React from 'react';
import {OptimizationSummary} from '../types/supplyChain';
import {formatInr, formatNumber} from '../utils/redistributionEngine';

interface DashboardKpisProps {
  summary: OptimizationSummary;
  totalDistrictsCount: number;
}

export const DashboardKpis: React.FC<DashboardKpisProps> = ({
  summary,
  totalDistrictsCount,
}) => {
  const fillRatePct =
    summary.totalShortageQuantity > 0
      ? Math.round(
          (summary.potentialRedistributionQuantity / summary.totalShortageQuantity) * 100
        )
      : 100;

  const cards = [
    {
      label: 'Total Available Supply',
      value: formatNumber(summary.totalAvailableSupply),
      subtext: 'Across active Tamil Nadu entries',
      tone: 'neutral' as const,
    },
    {
      label: 'Total Regional Demand',
      value: formatNumber(summary.totalRegionalDemand),
      subtext: 'Combined district requirement',
      tone: 'neutral' as const,
    },
    {
      label: 'Total Surplus Quantity',
      value: `+${formatNumber(summary.totalSurplusQuantity)}`,
      subtext: 'Available for redistribution',
      tone: 'surplus' as const,
    },
    {
      label: 'Total Shortage Quantity',
      value: `-${formatNumber(summary.totalShortageQuantity)}`,
      subtext: 'Regional deficit before transfer',
      tone: 'shortage' as const,
    },
    {
      label: 'Potential Redistribution',
      value: formatNumber(summary.potentialRedistributionQuantity),
      subtext: `${fillRatePct}% of total shortage covered · ${summary.transfers.length} routes`,
      tone: 'accent' as const,
    },
    {
      label: 'Est. Transport Expenditure',
      value: formatInr(summary.estimatedTransportExpenditureInr),
      subtext:
        summary.estimatedCostSavingsInr > 0
          ? `Saves ${formatInr(summary.estimatedCostSavingsInr)} vs unoptimized`
          : 'Simulated corridor freight cost',
      tone: 'neutral' as const,
    },
    {
      label: 'Districts with Surplus',
      value: `${summary.surplusDistrictCount} / ${totalDistrictsCount}`,
      subtext: 'Net positive supply balance',
      tone: 'surplus' as const,
    },
    {
      label: 'Districts in Shortage',
      value: `${summary.shortageDistrictCount} / ${totalDistrictsCount}`,
      subtext:
        summary.unfulfilledShortageQuantity > 0
          ? `${formatNumber(summary.unfulfilledShortageQuantity)} units remain unmet`
          : 'All shortages matchable',
      tone: 'shortage' as const,
    },
  ];

  return (
    <section aria-label="Tamil Nadu Supply and Demand Summary">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {cards.map((card) => {
          const valueColor =
            card.tone === 'surplus'
              ? 'text-green-700'
              : card.tone === 'shortage'
                ? 'text-red-700'
                : card.tone === 'accent'
                  ? 'text-teal-800'
                  : 'text-slate-900';

          return (
            <div
              key={card.label}
              className="bg-white border border-slate-200 rounded-xl px-4 py-3.5 flex flex-col justify-between"
            >
              <div className="text-xs font-medium text-slate-500">{card.label}</div>
              <div
                className={`text-2xl font-semibold font-mono tabular-nums tracking-tight mt-1.5 ${valueColor}`}
              >
                {card.value}
              </div>
              <div className="text-xs text-slate-500 mt-1 truncate">{card.subtext}</div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
