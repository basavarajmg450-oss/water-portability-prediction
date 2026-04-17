import React, { useState } from 'react';
import { Droplets, Loader2 } from 'lucide-react';

const PredictionForm = ({ onSubmit, isLoading }) => {
  const [formData, setFormData] = useState({
    ph: 7.0,
    Hardness: 200,
    Solids: 20000,
    Chloramines: 7.0,
    Sulfate: 333,
    Conductivity: 400,
    Organic_carbon: 14,
    Trihalomethanes: 66,
    Turbidity: 4.0,
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: parseFloat(value) || 0 });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const fields = [
    { id: 'ph', label: 'pH (0-14)', min: 0, max: 14, step: 0.01 },
    { id: 'Hardness', label: 'Hardness (mg/L)', min: 0, max: 500, step: 1 },
    { id: 'Solids', label: 'Solids (ppm)', min: 0, max: 60000, step: 100 },
    { id: 'Chloramines', label: 'Chloramines (ppm)', min: 0, max: 15, step: 0.1 },
    { id: 'Sulfate', label: 'Sulfate (mg/L)', min: 0, max: 500, step: 1 },
    { id: 'Conductivity', label: 'Conductivity (μS/cm)', min: 0, max: 800, step: 1 },
    { id: 'Organic_carbon', label: 'Organic Carbon (ppm)', min: 0, max: 30, step: 0.1 },
    { id: 'Trihalomethanes', label: 'Trihalomethanes (μg/L)', min: 0, max: 120, step: 1 },
    { id: 'Turbidity', label: 'Turbidity (NTU)', min: 0, max: 10, step: 0.1 },
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {fields.map((field) => (
          <div key={field.id} className="flex flex-col">
            <label htmlFor={field.id} className="text-sm font-medium text-slate-700 mb-1">
              {field.label}
            </label>
            <input
              id={field.id}
              type="number"
              name={field.id}
              value={formData[field.id]}
              onChange={handleChange}
              min={field.min}
              max={field.max}
              step={field.step}
              className="px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
        ))}
      </div>
      <button
        type="submit"
        disabled={isLoading}
        className="w-full flex items-center justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 transition-colors"
      >
        {isLoading ? (
          <Loader2 className="animate-spin mr-2 h-5 w-5" />
        ) : (
          <Droplets className="mr-2 h-5 w-5" />
        )}
        Predict Potability
      </button>
    </form>
  );
};

export default PredictionForm;
