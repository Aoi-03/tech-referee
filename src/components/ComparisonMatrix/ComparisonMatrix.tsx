/**
 * Animated Comparison Matrix
 * Side-by-side comparison with visual indicators and animations
 */

import React from 'react';
import { ComparisonMatrixProps, MetricScore } from '../../types';

const ComparisonMatrix: React.FC<ComparisonMatrixProps> = ({
  lambdaStrategy,
  ec2Strategy,
  constraints,
  costComparison,
  isLoading
}) => {
  const formatCurrency = (amount: number) => {
    if (amount >= 1000) return `$${(amount / 1000).toFixed(1)}K`;
    return `$${amount.toFixed(0)}`;
  };

  const getMetricColor = (score: number) => {
    if (score >= 4) return 'text-green-600 bg-green-50 border-green-200';
    if (score >= 3) return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    return 'text-red-600 bg-red-50 border-red-200';
  };

  const getMetricIcon = (score: number) => {
    if (score >= 4) return '🟢';
    if (score >= 3) return '🟡';
    return '🔴';
  };

  const renderMetricBar = (score: number, maxScore: number = 5) => {
    const percentage = (score / maxScore) * 100;
    return (
      <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
        <div
          className={`h-2 rounded-full transition-all duration-1000 ease-out ${
            score >= 4 ? 'bg-green-500' : score >= 3 ? 'bg-yellow-500' : 'bg-red-500'
          }`}
          style={{ width: `${percentage}%` }}
        ></div>
      </div>
    );
  };

  const renderStrategy = (
    strategy: typeof lambdaStrategy,
    name: string,
    bgColor: string,
    costs: any
  ) => (
    <div className="flex-1">
      <div className={`${bgColor} text-white p-4 rounded-t-lg text-center`}>
        <h4 className="font-bold text-lg">{name}</h4>
        <p className="text-sm opacity-90">
          {name === 'AWS Lambda' ? 'Serverless' : 'Instance-based'}
        </p>
        <div className="mt-2 text-2xl font-bold">
          {isLoading ? (
            <div className="animate-pulse">Calculating...</div>
          ) : (
            formatCurrency(costs?.monthly?.total || 0)
          )}
        </div>
        <p className="text-xs opacity-75">per month</p>
      </div>

      <div className="bg-white border-2 border-t-0 border-gray-200 rounded-b-lg p-4 space-y-4">
        {/* Scalability */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="text-sm font-medium">Scalability</span>
            <span className="text-sm font-bold flex items-center">
              {getMetricIcon(strategy?.scalability?.value || 0)}
              <span className="ml-1">{strategy?.scalability?.value?.toFixed(1) || 'N/A'}/5</span>
            </span>
          </div>
          {renderMetricBar(strategy?.scalability?.value || 0)}
          <p className="text-xs text-gray-600 mt-1">
            {strategy?.scalability?.reasoning || 'Calculating...'}
          </p>
        </div>

        {/* Cost Efficiency */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="text-sm font-medium">Cost Efficiency</span>
            <span className="text-sm font-bold flex items-center">
              {getMetricIcon(strategy?.costEfficiency?.value || 0)}
              <span className="ml-1">{strategy?.costEfficiency?.value?.toFixed(1) || 'N/A'}/5</span>
            </span>
          </div>
          {renderMetricBar(strategy?.costEfficiency?.value || 0)}
          <p className="text-xs text-gray-600 mt-1">
            {strategy?.costEfficiency?.reasoning || 'Calculating...'}
          </p>
        </div>

        {/* Maintenance Effort */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="text-sm font-medium">Maintenance</span>
            <span className="text-sm font-bold flex items-center">
              {getMetricIcon(strategy?.maintenanceEffort?.value || 0)}
              <span className="ml-1">{strategy?.maintenanceEffort?.value?.toFixed(1) || 'N/A'}/5</span>
            </span>
          </div>
          {renderMetricBar(strategy?.maintenanceEffort?.value || 0)}
          <p className="text-xs text-gray-600 mt-1">
            {strategy?.maintenanceEffort?.reasoning || 'Calculating...'}
          </p>
        </div>

        {/* Cost Breakdown */}
        {costs && (
          <div className="border-t pt-3 mt-3">
            <h5 className="text-xs font-semibold text-gray-700 mb-2">Cost Breakdown</h5>
            <div className="space-y-1 text-xs">
              <div className="flex justify-between">
                <span>Compute:</span>
                <span className="font-medium">{formatCurrency(costs.monthly.compute)}</span>
              </div>
              <div className="flex justify-between">
                <span>Storage:</span>
                <span className="font-medium">{formatCurrency(costs.monthly.storage)}</span>
              </div>
              <div className="flex justify-between">
                <span>Network:</span>
                <span className="font-medium">{formatCurrency(costs.monthly.network)}</span>
              </div>
              <div className="flex justify-between">
                <span>Monitoring:</span>
                <span className="font-medium">{formatCurrency(costs.monthly.monitoring)}</span>
              </div>
              <div className="flex justify-between border-t pt-1 font-semibold">
                <span>Per Request:</span>
                <span>${(costs.costPerRequest * 1000).toFixed(2)}/1K</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-800 flex items-center">
          ⚖️ Side-by-Side Comparison
          {isLoading && (
            <div className="ml-2 animate-spin rounded-full h-4 w-4 border-b-2 border-aws-orange"></div>
          )}
        </h3>
        
        {/* Traffic Info */}
        <div className="text-right text-sm text-gray-600">
          <div>{constraints.expectedTraffic.toLocaleString()} requests/day</div>
          <div className="text-xs">{constraints.trafficPattern} traffic</div>
        </div>
      </div>

      {/* Comparison Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {renderStrategy(
          lambdaStrategy,
          'AWS Lambda',
          'bg-lambda-purple',
          costComparison?.lambda
        )}
        
        {renderStrategy(
          ec2Strategy,
          'Amazon EC2',
          'bg-ec2-orange',
          costComparison?.ec2
        )}
      </div>

      {/* Cost Comparison Summary */}
      {costComparison && !isLoading && (
        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-semibold text-gray-800">Cost Analysis</h4>
              <p className="text-sm text-gray-600">
                Monthly cost difference: {formatCurrency(costComparison.savings.amount)}
              </p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-gray-800">
                {costComparison.savings.percentage.toFixed(1)}%
              </div>
              <div className="text-xs text-gray-600">
                {costComparison.savings.winner === 'lambda' ? 'Lambda saves' : 
                 costComparison.savings.winner === 'ec2' ? 'EC2 saves' : 'Similar costs'}
              </div>
            </div>
          </div>
          
          {/* Cost Projection Chart */}
          <div className="mt-4">
            <h5 className="text-xs font-semibold text-gray-700 mb-2">6-Month Projection</h5>
            <div className="flex space-x-2 h-20 items-end">
              {[1, 2, 3, 4, 5, 6].map((month) => {
                const lambdaCost = costComparison.lambda.monthly.total * Math.pow(1.1, month - 1);
                const ec2Cost = costComparison.ec2.monthly.total * Math.pow(1.1, month - 1);
                const maxCost = Math.max(lambdaCost, ec2Cost);
                
                return (
                  <div key={month} className="flex-1 flex flex-col items-center space-y-1">
                    <div className="flex space-x-1 items-end h-16">
                      <div
                        className="bg-lambda-purple rounded-t w-3 transition-all duration-1000"
                        style={{ height: `${(lambdaCost / maxCost) * 100}%` }}
                        title={`Lambda: ${formatCurrency(lambdaCost)}`}
                      ></div>
                      <div
                        className="bg-ec2-orange rounded-t w-3 transition-all duration-1000"
                        style={{ height: `${(ec2Cost / maxCost) * 100}%` }}
                        title={`EC2: ${formatCurrency(ec2Cost)}`}
                      ></div>
                    </div>
                    <span className="text-xs text-gray-500">M{month}</span>
                  </div>
                );
              })}
            </div>
            <div className="flex justify-center space-x-4 mt-2 text-xs">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-lambda-purple rounded mr-1"></div>
                <span>Lambda</span>
              </div>
              <div className="flex items-center">
                <div className="w-3 h-3 bg-ec2-orange rounded mr-1"></div>
                <span>EC2</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Loading State */}
      {isLoading && (
        <div className="mt-6 text-center">
          <div className="inline-flex items-center space-x-2 text-gray-600">
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-aws-orange"></div>
            <span>Analyzing your constraints...</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default ComparisonMatrix;