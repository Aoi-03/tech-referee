import React, { useState, useEffect } from 'react';
import ConstraintInputPanel from './components/ConstraintInput/ConstraintInputPanel';
import ComparisonMatrix from './components/ComparisonMatrix/ComparisonMatrix';
import { CostCalculator } from './engines/CostCalculator';
import { PerformanceAnalyzer } from './engines/PerformanceAnalyzer';
import { TradeOffEvaluator } from './engines/TradeOffEvaluator';
import { 
  ConstraintInputs, 
  ValidationError, 
  CalculationState,
  HostingStrategy,
  CostComparison,
  VerdictFreeSummary
} from './types';

/**
 * The Tech Referee - Interactive AWS Hosting Strategy Comparison Tool
 * 
 * A decision-support application that provides objective, side-by-side 
 * comparisons between AWS Lambda (Serverless) and Amazon EC2 (Instance-based) 
 * hosting strategies without declaring a winner.
 */
function App() {
  // Initialize calculation engines
  const costCalculator = new CostCalculator();
  const performanceAnalyzer = new PerformanceAnalyzer();
  const tradeOffEvaluator = new TradeOffEvaluator();

  // State management
  const [constraints, setConstraints] = useState<ConstraintInputs>({
    expectedTraffic: 10000,
    monthlyBudget: 500,
    trafficPattern: 'steady',
    teamSize: 'medium',
    expertiseLevel: 'intermediate',
    region: 'us-east-1',
  });

  const [calculationState, setCalculationState] = useState<CalculationState>({
    status: 'idle',
    lambdaStrategy: null,
    ec2Strategy: null,
    costComparison: null,
    summary: null,
    error: null,
  });

  const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);

  // Validate constraints
  const validateConstraints = (newConstraints: ConstraintInputs): ValidationError[] => {
    const errors: ValidationError[] = [];

    if (newConstraints.expectedTraffic <= 0) {
      errors.push({
        field: 'expectedTraffic',
        message: 'Expected traffic must be greater than 0',
        severity: 'error',
      });
    }

    if (newConstraints.monthlyBudget <= 0) {
      errors.push({
        field: 'monthlyBudget',
        message: 'Monthly budget must be greater than 0',
        severity: 'error',
      });
    }

    if (newConstraints.expectedTraffic > 1000000) {
      errors.push({
        field: 'expectedTraffic',
        message: 'Very high traffic - results may be less accurate',
        severity: 'warning',
      });
    }

    return errors;
  };

  // Calculate strategies
  const calculateStrategies = async (newConstraints: ConstraintInputs) => {
    setCalculationState(prev => ({ ...prev, status: 'calculating' }));

    try {
      // Simulate calculation delay for better UX
      await new Promise(resolve => setTimeout(resolve, 800));

      // Calculate costs
      const costComparison = costCalculator.compareStrategies(newConstraints);

      // Analyze performance
      const lambdaPerformance = performanceAnalyzer.analyzeLambdaPerformance(newConstraints);
      const ec2Performance = performanceAnalyzer.analyzeEC2Performance(newConstraints);

      // Evaluate trade-offs
      const lambdaAnalysis = tradeOffEvaluator.evaluateStrategy(
        'lambda',
        newConstraints,
        costComparison.lambda,
        lambdaPerformance
      );

      const ec2Analysis = tradeOffEvaluator.evaluateStrategy(
        'ec2',
        newConstraints,
        costComparison.ec2,
        ec2Performance
      );

      // Create hosting strategies
      const lambdaStrategy: HostingStrategy = {
        name: 'AWS Lambda',
        scalability: {
          value: lambdaAnalysis.scalabilityScore,
          reasoning: lambdaAnalysis.scalabilityScore >= 4 
            ? 'Excellent auto-scaling for variable loads'
            : lambdaAnalysis.scalabilityScore >= 3
            ? 'Good scalability with some limitations'
            : 'Limited scalability for your use case',
          factors: lambdaAnalysis.criticalFactors,
          confidence: 0.9,
        },
        costEfficiency: {
          value: lambdaAnalysis.costEfficiencyScore,
          reasoning: lambdaAnalysis.costEfficiencyScore >= 4
            ? 'Very cost-effective for your traffic pattern'
            : lambdaAnalysis.costEfficiencyScore >= 3
            ? 'Reasonably cost-effective'
            : 'May be expensive for your requirements',
          factors: [`$${costComparison.lambda.costPerRequest.toFixed(4)} per request`],
          confidence: 0.85,
        },
        maintenanceEffort: {
          value: lambdaAnalysis.maintenanceScore,
          reasoning: 'Minimal maintenance - fully managed by AWS',
          factors: ['No server management', 'Automatic scaling', 'Built-in monitoring'],
          confidence: 0.95,
        },
        overallFit: {
          value: lambdaAnalysis.overallFit,
          reasoning: lambdaAnalysis.overallFit >= 4
            ? 'Excellent fit for your requirements'
            : lambdaAnalysis.overallFit >= 3
            ? 'Good fit with some trade-offs'
            : 'May not be ideal for your use case',
          factors: lambdaAnalysis.criticalFactors,
          confidence: 0.8,
        },
      };

      const ec2Strategy: HostingStrategy = {
        name: 'Amazon EC2',
        scalability: {
          value: ec2Analysis.scalabilityScore,
          reasoning: ec2Analysis.scalabilityScore >= 4
            ? 'Excellent performance for predictable loads'
            : ec2Analysis.scalabilityScore >= 3
            ? 'Good scalability with proper configuration'
            : 'Manual scaling may be challenging',
          factors: ec2Analysis.criticalFactors,
          confidence: 0.85,
        },
        costEfficiency: {
          value: ec2Analysis.costEfficiencyScore,
          reasoning: ec2Analysis.costEfficiencyScore >= 4
            ? 'Very cost-effective at scale'
            : ec2Analysis.costEfficiencyScore >= 3
            ? 'Reasonable costs with optimization'
            : 'May be expensive for low utilization',
          factors: [`$${costComparison.ec2.costPerRequest.toFixed(4)} per request`],
          confidence: 0.8,
        },
        maintenanceEffort: {
          value: ec2Analysis.maintenanceScore,
          reasoning: ec2Analysis.maintenanceScore >= 4
            ? 'Manageable with good DevOps practices'
            : ec2Analysis.maintenanceScore >= 3
            ? 'Moderate maintenance required'
            : 'High maintenance overhead',
          factors: ['Server management', 'Security updates', 'Monitoring setup'],
          confidence: 0.9,
        },
        overallFit: {
          value: ec2Analysis.overallFit,
          reasoning: ec2Analysis.overallFit >= 4
            ? 'Excellent fit for your requirements'
            : ec2Analysis.overallFit >= 3
            ? 'Good fit with proper management'
            : 'May require significant operational overhead',
          factors: ec2Analysis.criticalFactors,
          confidence: 0.75,
        },
      };

      // Generate summaries
      const lambdaSummary = tradeOffEvaluator.generateUseCaseSummary('lambda', newConstraints, lambdaAnalysis);
      const ec2Summary = tradeOffEvaluator.generateUseCaseSummary('ec2', newConstraints, ec2Analysis);

      const summary: VerdictFreeSummary = {
        lambda: lambdaSummary,
        ec2: ec2Summary,
        neutralStatement: "Both strategies have their strengths. The best choice depends on your specific constraints and requirements.",
        keyTradeOffs: [
          "Lambda: Lower maintenance vs potential cold starts",
          "EC2: Full control vs operational overhead",
          "Cost efficiency varies significantly with traffic patterns",
          "Scalability approaches differ in speed and complexity"
        ],
      };

      setCalculationState({
        status: 'complete',
        lambdaStrategy,
        ec2Strategy,
        costComparison,
        summary,
        error: null,
      });

    } catch (error) {
      setCalculationState(prev => ({
        ...prev,
        status: 'error',
        error: error instanceof Error ? error.message : 'Calculation failed',
      }));
    }
  };

  // Handle constraint changes
  const handleConstraintChange = (newConstraints: ConstraintInputs) => {
    const errors = validateConstraints(newConstraints);
    setValidationErrors(errors);
    setConstraints(newConstraints);

    // Only calculate if no critical errors
    const hasErrors = errors.some(error => error.severity === 'error');
    if (!hasErrors) {
      calculateStrategies(newConstraints);
    }
  };

  // Initial calculation
  useEffect(() => {
    calculateStrategies(constraints);
  }, []); // Run once on mount
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-aws-blue text-white py-6">
        <div className="container mx-auto px-4">
          <h1 className="text-3xl font-bold text-center">
            🏆 The Tech Referee
          </h1>
          <p className="text-center mt-2 text-gray-300">
            AWS Hosting Strategy Comparison Tool
          </p>
          <p className="text-center mt-1 text-sm text-gray-400">
            Objective analysis • No winners declared • Constraint-based insights
          </p>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">
            Compare AWS Lambda vs EC2 for Your High-Traffic Regional App
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Get objective, constraint-based analysis of scalability, cost-efficiency, 
            and maintenance effort for both hosting strategies. No bias, no winners - 
            just the trade-offs you need to make informed decisions.
          </p>
        </div>

        {/* Interactive Components */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Constraint Input Panel */}
          <div className="lg:col-span-1">
            <ConstraintInputPanel
              constraints={constraints}
              onConstraintChange={handleConstraintChange}
              validationErrors={validationErrors}
              isCalculating={calculationState.status === 'calculating'}
            />
          </div>

          {/* Comparison Matrix */}
          <div className="lg:col-span-2">
            <ComparisonMatrix
              lambdaStrategy={calculationState.lambdaStrategy!}
              ec2Strategy={calculationState.ec2Strategy!}
              constraints={constraints}
              costComparison={calculationState.costComparison!}
              isLoading={calculationState.status === 'calculating'}
            />
          </div>
        </div>

        {/* Verdict-Free Summary */}
        {calculationState.summary && calculationState.status === 'complete' && (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="card">
              <h3 className="text-lg font-semibold mb-3 text-lambda-purple flex items-center">
                <span className="mr-2">⚡</span>
                AWS Lambda Summary
              </h3>
              <div className="space-y-4 text-sm">
                <div>
                  <h4 className="font-medium text-green-600 mb-2 flex items-center">
                    <span className="mr-1">✅</span> Best for:
                  </h4>
                  <ul className="text-gray-600 space-y-1 ml-4">
                    {calculationState.summary.lambda.bestFor.map((item, index) => (
                      <li key={index} className="flex items-start">
                        <span className="mr-2 text-green-500">•</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="font-medium text-red-600 mb-2 flex items-center">
                    <span className="mr-1">⚠️</span> Avoid for:
                  </h4>
                  <ul className="text-gray-600 space-y-1 ml-4">
                    {calculationState.summary.lambda.avoidFor.map((item, index) => (
                      <li key={index} className="flex items-start">
                        <span className="mr-2 text-red-500">•</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="font-medium text-blue-600 mb-2">Key Strengths:</h4>
                  <ul className="text-gray-600 space-y-1 ml-4">
                    {calculationState.summary.lambda.keyStrengths.map((item, index) => (
                      <li key={index} className="flex items-start">
                        <span className="mr-2 text-blue-500">•</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div className="card">
              <h3 className="text-lg font-semibold mb-3 text-ec2-orange flex items-center">
                <span className="mr-2">🖥️</span>
                Amazon EC2 Summary
              </h3>
              <div className="space-y-4 text-sm">
                <div>
                  <h4 className="font-medium text-green-600 mb-2 flex items-center">
                    <span className="mr-1">✅</span> Best for:
                  </h4>
                  <ul className="text-gray-600 space-y-1 ml-4">
                    {calculationState.summary.ec2.bestFor.map((item, index) => (
                      <li key={index} className="flex items-start">
                        <span className="mr-2 text-green-500">•</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="font-medium text-red-600 mb-2 flex items-center">
                    <span className="mr-1">⚠️</span> Avoid for:
                  </h4>
                  <ul className="text-gray-600 space-y-1 ml-4">
                    {calculationState.summary.ec2.avoidFor.map((item, index) => (
                      <li key={index} className="flex items-start">
                        <span className="mr-2 text-red-500">•</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="font-medium text-blue-600 mb-2">Key Strengths:</h4>
                  <ul className="text-gray-600 space-y-1 ml-4">
                    {calculationState.summary.ec2.keyStrengths.map((item, index) => (
                      <li key={index} className="flex items-start">
                        <span className="mr-2 text-blue-500">•</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Key Trade-offs */}
        {calculationState.summary && (
          <div className="mt-8">
            <div className="card">
              <h3 className="text-lg font-semibold mb-4 text-gray-800 flex items-center">
                <span className="mr-2">🔄</span>
                Key Trade-offs to Consider
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {calculationState.summary.keyTradeOffs.map((tradeOff, index) => (
                  <div key={index} className="flex items-start p-3 bg-gray-50 rounded-lg">
                    <span className="mr-2 text-gray-500">•</span>
                    <span className="text-sm text-gray-700">{tradeOff}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* No Winner Declaration */}
        <div className="mt-8 text-center">
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
            <div className="flex items-center justify-center mb-3">
              <span className="text-2xl mr-2">🤝</span>
              <h3 className="text-lg font-semibold text-yellow-800">
                No Single Winner Declared
              </h3>
            </div>
            <p className="text-yellow-700 mb-4">
              {calculationState.summary?.neutralStatement || 
               "Both strategies have their strengths. The best choice depends on your specific constraints and requirements."}
            </p>
            <div className="text-sm text-yellow-600">
              <p>This analysis is based on your specific constraints:</p>
              <p className="mt-1">
                <strong>{constraints.expectedTraffic.toLocaleString()}</strong> requests/day • 
                <strong> ${constraints.monthlyBudget}</strong> budget • 
                <strong> {constraints.trafficPattern}</strong> traffic • 
                <strong> {constraints.teamSize}</strong> team • 
                <strong> {constraints.expertiseLevel}</strong> expertise
              </p>
            </div>
          </div>
        </div>

        {/* Error State */}
        {calculationState.status === 'error' && (
          <div className="mt-8 text-center">
            <div className="bg-red-50 border border-red-200 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-red-800 mb-2">
                Calculation Error
              </h3>
              <p className="text-red-700 mb-4">
                {calculationState.error}
              </p>
              <button
                onClick={() => calculateStrategies(constraints)}
                className="btn-primary"
              >
                Try Again
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-gray-800 text-white py-6 mt-12">
        <div className="container mx-auto px-4 text-center">
          <p className="text-sm text-gray-400 mb-2">
            The Tech Referee • Objective AWS hosting strategy analysis • Built for Kiro Week 6 Challenge
          </p>
          <div className="flex justify-center space-x-4 text-xs text-gray-500">
            <span>Real AWS pricing data (2024)</span>
            <span>•</span>
            <span>Performance benchmarks included</span>
            <span>•</span>
            <span>No bias, just facts</span>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default App