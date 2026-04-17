import React, { useState, useCallback } from 'react';
import { Upload, FileText, Download, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { predictBatchCSV } from '../api';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

const cn = (...inputs) => twMerge(clsx(inputs));

const BatchUpload = () => {
  const [file, setFile] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile && selectedFile.type === 'text/csv') {
      setFile(selectedFile);
      setError(null);
    } else {
      setError('Please select a valid CSV file.');
      setFile(null);
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await predictBatchCSV(file);
      setResults(data);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to process batch. Please ensure your CSV has the correct headers.');
    } finally {
      setIsLoading(false);
    }
  };

  const downloadResults = () => {
    if (!results) return;
    const csvContent = "data:text/csv;charset=utf-8," 
      + ["is_safe,confidence,risk_level"].join(",") + "\n"
      + results.results.map(r => `${r.is_safe},${r.confidence.toFixed(4)},${r.risk_level}`).join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "batch_predictions.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl shadow-md border border-slate-200">
        <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center">
          <Upload className="mr-2 h-5 w-5" />
          Batch Prediction Upload
        </h3>
        
        <div className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-lg p-8 hover:border-blue-400 transition-colors cursor-pointer" onClick={() => document.getElementById('csv-upload').click()}>
          <FileText className="h-12 w-12 text-slate-400 mb-2" />
          <p className="text-slate-600 font-medium">
            {file ? file.name : 'Click to select or drag and drop CSV'}
          </p>
          <p className="text-slate-400 text-xs mt-1">
            Required headers: ph, Hardness, Solids, Chloramines, Sulfate, Conductivity, Organic_carbon, Trihalomethanes, Turbidity
          </p>
          <input
            id="csv-upload"
            type="file"
            className="hidden"
            accept=".csv"
            onChange={handleFileChange}
          />
        </div>

        {error && (
          <div className="mt-4 p-3 bg-red-50 text-red-700 rounded-md text-sm flex items-start">
            <AlertCircle className="h-5 w-5 mr-2 flex-shrink-0" />
            {error}
          </div>
        )}

        <button
          onClick={handleUpload}
          disabled={!file || isLoading}
          className="mt-6 w-full flex items-center justify-center py-3 px-4 rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:bg-slate-400"
        >
          {isLoading ? (
            <Loader2 className="animate-spin mr-2 h-5 w-5" />
          ) : (
            <Upload className="mr-2 h-5 w-5" />
          )}
          {isLoading ? 'Processing...' : 'Upload & Predict'}
        </button>
      </div>

      {results && (
        <div className="bg-white rounded-xl shadow-md border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-500">
          <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
            <h3 className="font-bold text-slate-800">Batch Results Summary</h3>
            <button
              onClick={downloadResults}
              className="flex items-center text-sm font-semibold text-blue-600 hover:text-blue-800"
            >
              <Download className="mr-1 h-4 w-4" />
              Download CSV
            </button>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-slate-100 bg-white">
            <div className="p-4 text-center">
              <div className="text-2xl font-bold text-slate-800">{results.summary.total}</div>
              <div className="text-xs text-slate-500 uppercase tracking-wider">Total</div>
            </div>
            <div className="p-4 text-center">
              <div className="text-2xl font-bold text-safe-green">{results.summary.safe}</div>
              <div className="text-xs text-slate-500 uppercase tracking-wider">Safe</div>
            </div>
            <div className="p-4 text-center">
              <div className="text-2xl font-bold text-unsafe-red">{results.summary.unsafe}</div>
              <div className="text-xs text-slate-500 uppercase tracking-wider">Unsafe</div>
            </div>
            <div className="p-4 text-center">
              <div className="text-2xl font-bold text-blue-600">{results.summary.safe_percentage.toFixed(1)}%</div>
              <div className="text-xs text-slate-500 uppercase tracking-wider">Potability</div>
            </div>
          </div>

          <div className="max-h-64 overflow-y-auto border-t border-slate-100">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 sticky top-0">
                <tr>
                  <th className="px-4 py-2 font-semibold text-slate-600">ID</th>
                  <th className="px-4 py-2 font-semibold text-slate-600">Status</th>
                  <th className="px-4 py-2 font-semibold text-slate-600">Confidence</th>
                  <th className="px-4 py-2 font-semibold text-slate-600">Risk</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {results.results.map((res, i) => (
                  <tr key={i} className="hover:bg-slate-50">
                    <td className="px-4 py-2 text-slate-500">#{i + 1}</td>
                    <td className="px-4 py-2">
                      <span className={cn(
                        "inline-flex items-center px-2 py-0.5 rounded text-xs font-medium",
                        res.is_safe ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                      )}>
                        {res.is_safe ? 'Safe' : 'Unsafe'}
                      </span>
                    </td>
                    <td className="px-4 py-2 text-slate-600">{(res.confidence * 100).toFixed(1)}%</td>
                    <td className="px-4 py-2">
                       <span className={cn(
                        "text-xs font-semibold",
                        res.risk_level === 'High' ? "text-red-600" : 
                        res.risk_level === 'Medium' ? "text-yellow-600" : "text-green-600"
                      )}>
                        {res.risk_level}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default BatchUpload;
