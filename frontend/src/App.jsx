import React, { useState } from 'react';
import { Droplets, Upload, LayoutGrid, Info, AlertTriangle, CheckCircle, Database } from 'lucide-react';
import PredictionForm from './components/PredictionForm';
import ResultCard from './components/ResultCard';
import BatchUpload from './components/BatchUpload';
import { predictSingle } from './api';

const App = () => {
  const [activeTab, setActiveTab] = useState('single');
  const [predictionResult, setPredictionResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const handlePredict = async (data) => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await predictSingle(data);
      setPredictionResult(result);
    } catch (err) {
      setError(err.response?.data?.detail || 'An unexpected error occurred. Please check your connection.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setPredictionResult(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center py-10 px-4">
      <header className="max-w-4xl w-full mb-10 text-center space-y-4">
        <div className="flex items-center justify-center space-x-3 mb-2">
          <div className="p-3 bg-blue-600 rounded-2xl shadow-lg shadow-blue-200">
            <Droplets className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-4xl font-black text-slate-800 tracking-tight">
            Aqua<span className="text-blue-600">Pure</span>
          </h1>
        </div>
        <p className="text-lg text-slate-500 max-w-2xl mx-auto font-medium">
          Advanced Water Potability Predictor powered by Machine Learning. 
          Upload samples or input parameters to assess safety risk.
        </p>
      </header>

      <main className="max-w-4xl w-full">
        {/* Navigation Tabs */}
        <div className="flex p-1 bg-slate-200/50 rounded-xl mb-8 max-w-sm mx-auto">
          <button
            onClick={() => { setActiveTab('single'); setPredictionResult(null); }}
            className={`flex-1 flex items-center justify-center py-2 px-4 rounded-lg text-sm font-bold transition-all ${
              activeTab === 'single' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <LayoutGrid className="mr-2 h-4 w-4" />
            Single Test
          </button>
          <button
            onClick={() => { setActiveTab('batch'); setPredictionResult(null); }}
            className={`flex-1 flex items-center justify-center py-2 px-4 rounded-lg text-sm font-bold transition-all ${
              activeTab === 'batch' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <Database className="mr-2 h-4 w-4" />
            Batch Upload
          </button>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl flex items-start animate-in fade-in duration-300">
            <AlertTriangle className="h-5 w-5 mr-3 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Error Processing Request</p>
              <p className="text-sm opacity-90">{error}</p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-1 gap-12">
          {activeTab === 'single' ? (
            <div className="w-full">
              {predictionResult ? (
                <ResultCard result={predictionResult} onReset={handleReset} />
              ) : (
                <div className="bg-white p-8 rounded-2xl shadow-xl border border-slate-100">
                  <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center">
                    <Info className="mr-2 h-5 w-5 text-blue-500" />
                    Water Quality Parameters
                  </h3>
                  <PredictionForm onSubmit={handlePredict} isLoading={isLoading} />
                </div>
              )}
            </div>
          ) : (
            <BatchUpload />
          )}
        </div>
      </main>

      <footer className="mt-20 py-8 border-t border-slate-200 w-full max-w-4xl text-center">
        <p className="text-slate-400 text-sm">
          Built with FastAPI, React, and Scikit-Learn. Water Quality Dataset source: Kaggle.
        </p>
      </footer>
    </div>
  );
};

export default App;
