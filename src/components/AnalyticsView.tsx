import React, { useEffect, useState } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { fallbackAnalytics } from '../data/mockParking';
import { AnalyticsPayload } from '../types/parking';
import { getAnalytics } from '../services/api';
import { Target, CheckCircle2, Award } from 'lucide-react';

export const AnalyticsView: React.FC = () => {
  const [data, setData] = useState<AnalyticsPayload>(fallbackAnalytics);

  useEffect(() => {
    let active = true;
    getAnalytics()
      .then((res) => {
        if (active) setData(res);
      })
      .catch(() => {
        // Keep fallback metrics when backend is offline
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Model Analytics & Evaluation
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Measured YOLOv11n PKLot validation metrics, RAW vs. CLAHE ablation, and 25-epoch training curves.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-xs font-mono text-slate-600 dark:text-slate-300 shadow-2xs">
          <span
            className={`w-2 h-2 rounded-full ${
              data.yoloReady ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
            }`}
          />
          {data.modelTag}
        </div>
      </div>

      {/* 3 Summary Evaluation KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">
              Detection Accuracy (mAP@50)
            </span>
            <Target className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="mt-2.5 flex items-baseline gap-2">
            <span className="text-3xl font-bold font-mono text-slate-900 dark:text-slate-100">
              {data.detectionAccuracy}%
            </span>
            <span className="text-xs font-mono font-medium text-emerald-600 dark:text-emerald-400">
              {data.claheGain}
            </span>
          </div>
          <span className="text-[11px] text-slate-400 dark:text-slate-500 block mt-1.5">
            1,500 validation images · 85,264 instances
          </span>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">
              Precision
            </span>
            <CheckCircle2 className="w-4 h-4 text-slate-400" />
          </div>
          <div className="mt-2.5 flex items-baseline gap-2">
            <span className="text-3xl font-bold font-mono text-slate-900 dark:text-slate-100">
              {data.precision}%
            </span>
          </div>
          <span className="text-[11px] text-slate-400 dark:text-slate-500 block mt-1.5">
            Empty: 97.3% · Occupied: 97.2%
          </span>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">
              Recall
            </span>
            <Award className="w-4 h-4 text-slate-400" />
          </div>
          <div className="mt-2.5 flex items-baseline gap-2">
            <span className="text-3xl font-bold font-mono text-slate-900 dark:text-slate-100">
              {data.recall}%
            </span>
          </div>
          <span className="text-[11px] text-slate-400 dark:text-slate-500 block mt-1.5">
            99.1% recall on occupied bays
          </span>
        </div>
      </div>

      {/* 2 Separate Graphs: mAP@50 vs mAP@50-95 and Precision vs Recall */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                Slot Detection Accuracy Across Epochs
              </h3>
              <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">
                mAP@50 vs. mAP@50-95 over 25 Training Epochs
              </p>
            </div>
            <span className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 font-semibold px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/60 dark:border-emerald-800/60">
              Peak: 98.8%
            </span>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.accuracyProgression} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="accuracyGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#059669" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#059669" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.12} vertical={false} />
                <XAxis dataKey="epoch" stroke="#94a3b8" fontSize={10} tickLine={false} interval={3} />
                <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} domain={[30, 100]} unit="%" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderRadius: '8px',
                    border: '1px solid #1e293b',
                    fontSize: '11px',
                    color: '#f8fafc',
                  }}
                  formatter={(val: unknown) => [`${val}%`, '']}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '6px' }} />
                <Area
                  type="monotone"
                  name="mAP@50 (%)"
                  dataKey="map50"
                  stroke="#059669"
                  strokeWidth={2}
                  isAnimationActive={false}
                  fillOpacity={1}
                  fill="url(#accuracyGradient)"
                />
                <Area
                  type="monotone"
                  name="mAP@50-95 (%)"
                  dataKey="map50_95"
                  stroke="#f59e0b"
                  strokeWidth={1.75}
                  isAnimationActive={false}
                  fillOpacity={0}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                Precision & Recall Curves
              </h3>
              <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">
                Validation Precision vs. Recall over 25 Training Epochs
              </p>
            </div>
            <span className="text-[11px] font-mono text-slate-700 dark:text-slate-300 font-semibold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              P: 97.4% · R: 98.5%
            </span>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.precisionProgression} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="precisionGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.12} vertical={false} />
                <XAxis dataKey="epoch" stroke="#94a3b8" fontSize={10} tickLine={false} interval={3} />
                <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} domain={[55, 100]} unit="%" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderRadius: '8px',
                    border: '1px solid #1e293b',
                    fontSize: '11px',
                    color: '#f8fafc',
                  }}
                  formatter={(val: unknown) => [`${val}%`, '']}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '6px' }} />
                <Area
                  type="monotone"
                  name="Precision (%)"
                  dataKey="precision"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  isAnimationActive={false}
                  fillOpacity={1}
                  fill="url(#precisionGradient)"
                />
                <Area
                  type="monotone"
                  name="Recall (%)"
                  dataKey="recall"
                  stroke="#f97316"
                  strokeWidth={2}
                  isAnimationActive={false}
                  fillOpacity={0}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Model Evaluation Report Table */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3 pb-2.5 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-800 dark:text-slate-200">
              Model Evaluation Report (Class Breakdown)
            </h3>
            <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">
              Validated on best.pt across 1,500 PKLot frames (85,264 labeled bay instances)
            </p>
          </div>
          <span className="text-[11px] font-mono text-slate-500">
            IoU Threshold = 0.50
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 text-[11px] text-slate-400 uppercase tracking-wider font-mono">
                <th className="py-2.5 px-3">Class Name</th>
                <th className="py-2.5 px-3">Images</th>
                <th className="py-2.5 px-3">Instances</th>
                <th className="py-2.5 px-3">Precision</th>
                <th className="py-2.5 px-3">Recall</th>
                <th className="py-2.5 px-3">F1-Score</th>
                <th className="py-2.5 px-3">mAP@50-95</th>
                <th className="py-2.5 px-3 text-right">mAP@50</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-mono">
              {data.evaluationReport.map((row, idx) => {
                const isOverall = idx === data.evaluationReport.length - 1;
                return (
                  <tr
                    key={row.className}
                    className={
                      isOverall
                        ? 'bg-slate-50/80 dark:bg-slate-800/40 font-bold text-slate-900 dark:text-slate-100'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50/50 dark:hover:bg-slate-800/20'
                    }
                  >
                    <td className="py-2.5 px-3 font-sans font-medium">
                      {row.className}
                      {isOverall && (
                        <span className="ml-2 text-[10px] font-normal font-mono px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
                          Overall
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-slate-500">{row.images.toLocaleString()}</td>
                    <td className="py-2.5 px-3 text-slate-500">{row.instances.toLocaleString()}</td>
                    <td className="py-2.5 px-3">{row.precision}%</td>
                    <td className="py-2.5 px-3">{row.recall}%</td>
                    <td className="py-2.5 px-3">{row.f1Score}%</td>
                    <td className="py-2.5 px-3">{row.map50_95}%</td>
                    <td className="py-2.5 px-3 text-right text-emerald-600 dark:text-emerald-400 font-bold">
                      {row.map50}%
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* RAW vs CLAHE Ablation & Software Specs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 shadow-xs">
          <h4 className="text-xs font-semibold text-slate-800 dark:text-slate-200 uppercase tracking-wider mb-3">
            RAW vs. CLAHE Enhancement Ablation
          </h4>
          <div className="space-y-2.5 text-xs">
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
              <span className="text-slate-600 dark:text-slate-400">mAP@50 (RAW → CLAHE)</span>
              <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                {data.ablationSummary.rawMap50}% → {data.ablationSummary.claheMap50}%
              </span>
            </div>
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
              <span className="text-slate-600 dark:text-slate-400">Recall (RAW → CLAHE)</span>
              <span className="font-mono font-bold text-slate-700 dark:text-slate-300">
                {data.ablationSummary.rawRecall}% → {data.ablationSummary.claheRecall}%
              </span>
            </div>
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
              <span className="text-slate-600 dark:text-slate-400">mAP@50-95 (RAW → CLAHE)</span>
              <span className="font-mono font-bold text-slate-700 dark:text-slate-300">
                {data.ablationSummary.rawMap50_95}% → {data.ablationSummary.claheMap50_95}%
              </span>
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 shadow-xs">
          <h4 className="text-xs font-semibold text-slate-800 dark:text-slate-200 uppercase tracking-wider mb-3">
            Model & Software Specs
          </h4>
          <div className="space-y-2.5 text-xs font-mono">
            <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
              <span className="font-sans text-slate-600 dark:text-slate-400 shrink-0">Model</span>
              <span className="text-slate-900 dark:text-slate-100 font-semibold text-right">
                {data.softwareSpecs.modelArchitecture}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
              <span className="font-sans text-slate-600 dark:text-slate-400 shrink-0">Dataset</span>
              <span className="text-slate-900 dark:text-slate-100 font-semibold text-right">
                {data.softwareSpecs.trainingDataset}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
              <span className="font-sans text-slate-600 dark:text-slate-400 shrink-0">Backend Stack</span>
              <span className="text-slate-900 dark:text-slate-100 font-semibold text-right">
                {data.softwareSpecs.backendStack}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
