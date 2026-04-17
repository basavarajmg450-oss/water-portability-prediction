import React from 'react';
import { AlertTriangle, CheckCircle, RefreshCcw } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

const cn = (...inputs) => twMerge(clsx(inputs));

const ResultCard = ({ result, onReset }) => {
  const { is_safe, confidence, risk_level, top_features, recommendation } = result;

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden border border-slate-200 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className={cn(
        "p-6 text-white flex items-center justify-between",
        is_safe ? "bg-safe-green" : "bg-unsafe-red"
      )}>
        <div className="flex items-center space-x-3">
          {is_safe ? (
            <CheckCircle className="h-8 w-8" />
          ) : (
            <AlertTriangle className="h-8 w-8" />
          )}
          <div>
            <h2 className="text-2xl font-bold">
              {is_safe ? "Potable" : "Unsafe"}
            </h2>
            <p className="text-white/80 text-sm">Prediction Result</p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-3xl font-bold">{(confidence * 100).toFixed(1)}%</div>
          <div className="text-white/80 text-xs uppercase tracking-wider font-semibold">Confidence</div>
        </div>
      </div>

      <div className="p-6 space-y-6">
        <div>
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Risk Level</span>
            <span className={cn(
              "px-3 py-1 rounded-full text-xs font-bold uppercase",
              risk_level === 'High' ? "bg-red-100 text-red-700" :
              risk_level === 'Medium' ? "bg-yellow-100 text-yellow-700" :
              "bg-green-100 text-green-700"
            )}>
              {risk_level} Risk
            </span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-2">
            <div 
              className={cn(
                "h-2 rounded-full transition-all duration-1000",
                is_safe ? "bg-safe-green" : "bg-unsafe-red"
              )} 
              style={{ width: `${confidence * 100}%` }}
            ></div>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-3">Key Factors</h3>
          <div className="space-y-3">
            {top_features.map((feature, idx) => (
              <div key={idx} className="space-y-1">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-slate-700">{feature.feature}</span>
                  <span className="text-slate-400">{(feature.importance * 100).toFixed(1)}%</span>
                </div>
                <div className="w-full bg-slate-50 rounded-full h-1.5">
                  <div 
                    className="bg-blue-400 h-1.5 rounded-full" 
                    style={{ width: `${feature.importance * 100}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-slate-50 rounded-lg p-4 border border-slate-100">
          <h3 className="text-sm font-semibold text-slate-700 mb-1">Recommendation</h3>
          <p className="text-slate-600 text-sm leading-relaxed">
            {recommendation}
          </p>
        </div>

        <button
          onClick={onReset}
          className="w-full flex items-center justify-center py-2 px-4 border border-slate-300 rounded-md text-slate-700 font-medium hover:bg-slate-50 transition-colors"
        >
          <RefreshCcw className="mr-2 h-4 w-4" />
          New Prediction
        </button>
      </div>
    </div>
  );
};

export default ResultCard;
