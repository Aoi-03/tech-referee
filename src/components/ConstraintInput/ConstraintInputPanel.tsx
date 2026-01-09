/**
 * Interactive Constraint Input Panel
 * Features sliders, real-time validation, and fun animations
 */

import React, { useState, useEffect } from 'react';
import { ConstraintInputs, ValidationError, ConstraintInputPanelProps } from '../../types';

const ConstraintInputPanel: React.FC<ConstraintInputPanelProps> = ({
  constraints,
  onConstraintChange,
  validationErrors,
  isCalculating
}) => {
  const [localConstraints, setLocalConstraints] = useState<ConstraintInputs>(constraints);
  const [isDirty, setIsDirty] = useState(false);

  // Debounced update to parent
  useEffect(() => {
    const timer = setTimeout(() => {
      if (isDirty) {
        onConstraintChange(localConstraints);
        setIsDirty(false);
      }
    }, 500); // 500ms debounce

    return () => clearTimeout(timer);
  }, [localConstraints, isDirty, onConstraintChange]);

  const updateConstraint = <K extends keyof ConstraintInputs>(
    key: K,
    value: ConstraintInputs[K]
  ) => {
    setLocalConstraints(prev => ({ ...prev, [key]: value }));
    setIsDirty(true);
  };

  const getValidationError = (field: keyof ConstraintInputs) => {
    return validationErrors.find(error => error.field === field);
  };

  const formatTrafficDisplay = (traffic: number) => {
    if (traffic >= 1000000) return `${(traffic / 1000000).toFixed(1)}M`;
    if (traffic >= 1000) return `${(traffic / 1000).toFixed(1)}K`;
    return traffic.toString();
  };

  const formatBudgetDisplay = (budget: number) => {
    if (budget >= 1000) return `$${(budget / 1000).toFixed(1)}K`;
    return `$${budget}`;
  };

  return (
    <div className="card space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-800 flex items-center">
          📊 Your Constraints
          {isCalculating && (
            <div className="ml-2 animate-spin rounded-full h-4 w-4 border-b-2 border-aws-orange"></div>
          )}
        </h3>
        {isDirty && (
          <span className="text-xs text-aws-orange animate-pulse">
            Updating...
          </span>
        )}
      </div>

      {/* Traffic Slider */}
      <div className="space-y-3">
        <label className="block text-sm font-medium text-gray-700">
          Expected Traffic: {formatTrafficDisplay(localConstraints.expectedTraffic)} requests/day
        </label>
        <div className="relative">
          <input
            type="range"
            min="100"
            max="1000000"
            step="100"
            value={localConstraints.expectedTraffic}
            onChange={(e) => updateConstraint('expectedTraffic', parseInt(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
          />
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>100</span>
            <span>1K</span>
            <span>10K</span>
            <span>100K</span>
            <span>1M</span>
          </div>
        </div>
        {getValidationError('expectedTraffic') && (
          <p className="text-red-600 text-xs">
            {getValidationError('expectedTraffic')?.message}
          </p>
        )}
      </div>

      {/* Budget Slider */}
      <div className="space-y-3">
        <label className="block text-sm font-medium text-gray-700">
          Monthly Budget: {formatBudgetDisplay(localConstraints.monthlyBudget)}
        </label>
        <div className="relative">
          <input
            type="range"
            min="10"
            max="10000"
            step="10"
            value={localConstraints.monthlyBudget}
            onChange={(e) => updateConstraint('monthlyBudget', parseInt(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
          />
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>$10</span>
            <span>$100</span>
            <span>$1K</span>
            <span>$10K</span>
          </div>
        </div>
        {getValidationError('monthlyBudget') && (
          <p className="text-red-600 text-xs">
            {getValidationError('monthlyBudget')?.message}
          </p>
        )}
      </div>

      {/* Traffic Pattern */}
      <div className="space-y-3">
        <label className="block text-sm font-medium text-gray-700">
          Traffic Pattern
        </label>
        <div className="grid grid-cols-2 gap-2">
          {[
            { value: 'steady', label: '📈 Steady', desc: 'Consistent load' },
            { value: 'spiky', label: '⚡ Spiky', desc: 'Sudden bursts' },
            { value: 'seasonal', label: '🌊 Seasonal', desc: 'Periodic peaks' },
            { value: 'unpredictable', label: '🎲 Random', desc: 'Variable load' },
          ].map((pattern) => (
            <button
              key={pattern.value}
              onClick={() => updateConstraint('trafficPattern', pattern.value as any)}
              className={`p-3 rounded-lg border-2 transition-all duration-200 text-left ${
                localConstraints.trafficPattern === pattern.value
                  ? 'border-aws-orange bg-orange-50 text-aws-orange'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="font-medium text-sm">{pattern.label}</div>
              <div className="text-xs text-gray-500">{pattern.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Team Size */}
      <div className="space-y-3">
        <label className="block text-sm font-medium text-gray-700">
          Team Size
        </label>
        <div className="flex space-x-2">
          {[
            { value: 'small', label: '👤 Small (1-3)', color: 'bg-green-100 text-green-700' },
            { value: 'medium', label: '👥 Medium (4-10)', color: 'bg-blue-100 text-blue-700' },
            { value: 'large', label: '👨‍👩‍👧‍👦 Large (10+)', color: 'bg-purple-100 text-purple-700' },
          ].map((size) => (
            <button
              key={size.value}
              onClick={() => updateConstraint('teamSize', size.value as any)}
              className={`flex-1 p-2 rounded-lg border-2 transition-all duration-200 text-xs font-medium ${
                localConstraints.teamSize === size.value
                  ? `border-aws-orange ${size.color}`
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              {size.label}
            </button>
          ))}
        </div>
      </div>

      {/* Expertise Level */}
      <div className="space-y-3">
        <label className="block text-sm font-medium text-gray-700">
          DevOps Expertise
        </label>
        <div className="flex space-x-2">
          {[
            { value: 'beginner', label: '🌱 Beginner', color: 'bg-red-100 text-red-700' },
            { value: 'intermediate', label: '🌿 Intermediate', color: 'bg-yellow-100 text-yellow-700' },
            { value: 'expert', label: '🌳 Expert', color: 'bg-green-100 text-green-700' },
          ].map((level) => (
            <button
              key={level.value}
              onClick={() => updateConstraint('expertiseLevel', level.value as any)}
              className={`flex-1 p-2 rounded-lg border-2 transition-all duration-200 text-xs font-medium ${
                localConstraints.expertiseLevel === level.value
                  ? `border-aws-orange ${level.color}`
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              {level.label}
            </button>
          ))}
        </div>
      </div>

      {/* AWS Region */}
      <div className="space-y-3">
        <label className="block text-sm font-medium text-gray-700">
          AWS Region
        </label>
        <select
          value={localConstraints.region}
          onChange={(e) => updateConstraint('region', e.target.value as any)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-aws-orange text-sm"
        >
          <option value="us-east-1">🇺🇸 US East (N. Virginia)</option>
          <option value="us-west-2">🇺🇸 US West (Oregon)</option>
          <option value="eu-west-1">🇪🇺 EU West (Ireland)</option>
          <option value="ap-south-1">🇮🇳 Asia Pacific (Mumbai)</option>
        </select>
      </div>

      {/* Quick Scenarios */}
      <div className="border-t pt-4">
        <label className="block text-sm font-medium text-gray-700 mb-3">
          🚀 Quick Scenarios
        </label>
        <div className="grid grid-cols-1 gap-2">
          {[
            {
              name: 'Startup MVP',
              constraints: { expectedTraffic: 1000, monthlyBudget: 100, trafficPattern: 'unpredictable', teamSize: 'small', expertiseLevel: 'beginner', region: 'us-east-1' }
            },
            {
              name: 'Growing SaaS',
              constraints: { expectedTraffic: 25000, monthlyBudget: 500, trafficPattern: 'steady', teamSize: 'medium', expertiseLevel: 'intermediate', region: 'us-east-1' }
            },
            {
              name: 'Enterprise App',
              constraints: { expectedTraffic: 200000, monthlyBudget: 2000, trafficPattern: 'steady', teamSize: 'large', expertiseLevel: 'expert', region: 'us-east-1' }
            },
          ].map((scenario) => (
            <button
              key={scenario.name}
              onClick={() => {
                setLocalConstraints(scenario.constraints as ConstraintInputs);
                setIsDirty(true);
              }}
              className="text-left p-2 rounded border border-gray-200 hover:border-aws-orange hover:bg-orange-50 transition-all duration-200 text-xs"
            >
              <span className="font-medium">{scenario.name}</span>
              <span className="text-gray-500 ml-2">
                {formatTrafficDisplay(scenario.constraints.expectedTraffic)}/day • {formatBudgetDisplay(scenario.constraints.monthlyBudget)}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ConstraintInputPanel;