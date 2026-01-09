/**
 * Core TypeScript interfaces for The Tech Referee
 * Constraint-based AWS hosting strategy comparison tool
 */

// ============================================================================
// CONSTRAINT INPUT TYPES
// ============================================================================

export interface ConstraintInputs {
  expectedTraffic: number;        // requests per day
  monthlyBudget: number;          // USD
  trafficPattern: TrafficPattern;
  teamSize: TeamSize;
  expertiseLevel: ExpertiseLevel;
  region: AWSRegion;
}

export type TrafficPattern = 'steady' | 'spiky' | 'seasonal' | 'unpredictable';
export type TeamSize = 'small' | 'medium' | 'large';
export type ExpertiseLevel = 'beginner' | 'intermediate' | 'expert';
export type AWSRegion = 'us-east-1' | 'us-west-2' | 'eu-west-1' | 'ap-south-1';

export interface ValidationError {
  field: keyof ConstraintInputs;
  message: string;
  severity: 'error' | 'warning';
}

// ============================================================================
// HOSTING STRATEGY TYPES
// ============================================================================

export interface MetricScore {
  value: number;                  // 1-5 scale
  reasoning: string;
  factors: string[];
  confidence: number;             // 0-1 scale
}

export interface HostingStrategy {
  name: 'AWS Lambda' | 'Amazon EC2';
  scalability: MetricScore;
  costEfficiency: MetricScore;
  maintenanceEffort: MetricScore;
  overallFit: MetricScore;
}

// ============================================================================
// COST CALCULATION TYPES
// ============================================================================

export interface CostBreakdown {
  compute: number;
  storage: number;
  network: number;
  monitoring: number;
  dataTransfer: number;
  total: number;
}

export interface CostProjection {
  monthly: CostBreakdown;
  sixMonth: CostBreakdown;
  yearly: CostBreakdown;
  costPerRequest: number;
  costPerHour: number;
}

export interface CostComparison {
  lambda: CostProjection;
  ec2: CostProjection;
  savings: {
    amount: number;
    percentage: number;
    winner: 'lambda' | 'ec2' | 'tie';
  };
}

// ============================================================================
// PERFORMANCE TYPES
// ============================================================================

export interface PerformanceMetrics {
  averageResponseTime: number;    // milliseconds
  coldStartImpact: number;        // percentage of requests affected
  scalingTime: number;            // seconds to scale
  concurrentCapacity: number;     // max concurrent requests
  availabilityScore: number;      // 1-5 scale
  throughputLimit: number;        // requests per second
}

export interface ScalabilityAnalysis {
  autoScaling: {
    speed: number;                // 1-5 scale
    efficiency: number;           // 1-5 scale
    cost: number;                 // 1-5 scale
  };
  peakHandling: {
    capacity: number;             // max requests/second
    responseTime: number;         // milliseconds under load
    costMultiplier: number;       // cost increase during peaks
  };
}

// ============================================================================
// TRADE-OFF ANALYSIS TYPES
// ============================================================================

export interface TradeOffAnalysis {
  costEfficiencyScore: number;    // 1-5 scale
  scalabilityScore: number;       // 1-5 scale
  maintenanceScore: number;       // 1-5 scale (5 = low maintenance)
  overallFit: number;            // 1-5 scale
  criticalFactors: string[];
  riskFactors: string[];
}

// ============================================================================
// USE CASE SUMMARY TYPES
// ============================================================================

export interface UseCaseSummary {
  bestFor: string[];
  avoidFor: string[];
  keyStrengths: string[];
  keyWeaknesses: string[];
  idealScenarios: string[];
  warningScenarios: string[];
}

export interface VerdictFreeSummary {
  lambda: UseCaseSummary;
  ec2: UseCaseSummary;
  neutralStatement: string;
  keyTradeOffs: string[];
}

// ============================================================================
// AWS PRICING MODEL TYPES
// ============================================================================

export interface LambdaPricing {
  requestCost: number;            // per request after free tier
  computeCostPerGBSecond: number;
  freeRequests: number;           // per month
  freeComputeGBSeconds: number;   // per month
  provisionedConcurrencyPerGBHour: number;
}

export interface EC2Pricing {
  [instanceType: string]: {
    hourly: number;
    vcpu: number;
    memory: number;               // GB
    network: string;
    storage: string;
  };
}

export interface PricingData {
  lambda: LambdaPricing;
  ec2: EC2Pricing;
  dataTransfer: {
    outbound: number;             // per GB
    inbound: number;              // per GB
  };
  monitoring: {
    cloudWatch: number;           // per metric per month
    xRay: number;                // per trace
  };
}

// ============================================================================
// CALCULATION ENGINE INTERFACES
// ============================================================================

export interface CostCalculatorInterface {
  calculateLambdaCosts(constraints: ConstraintInputs): CostProjection;
  calculateEC2Costs(constraints: ConstraintInputs): CostProjection;
  compareStrategies(constraints: ConstraintInputs): CostComparison;
}

export interface PerformanceAnalyzerInterface {
  analyzeLambdaPerformance(constraints: ConstraintInputs): PerformanceMetrics;
  analyzeEC2Performance(constraints: ConstraintInputs): PerformanceMetrics;
  calculateScalabilityScore(metrics: PerformanceMetrics): number;
  analyzeScalability(constraints: ConstraintInputs): ScalabilityAnalysis;
}

export interface TradeOffEvaluatorInterface {
  evaluateStrategy(
    strategy: 'lambda' | 'ec2',
    constraints: ConstraintInputs,
    costs: CostProjection,
    performance: PerformanceMetrics
  ): TradeOffAnalysis;
  generateUseCaseSummary(
    strategy: 'lambda' | 'ec2',
    constraints: ConstraintInputs,
    analysis: TradeOffAnalysis
  ): UseCaseSummary;
}

// ============================================================================
// COMPONENT PROP TYPES
// ============================================================================

export interface ConstraintInputPanelProps {
  constraints: ConstraintInputs;
  onConstraintChange: (constraints: ConstraintInputs) => void;
  validationErrors: ValidationError[];
  isCalculating: boolean;
}

export interface ComparisonMatrixProps {
  lambdaStrategy: HostingStrategy;
  ec2Strategy: HostingStrategy;
  constraints: ConstraintInputs;
  costComparison: CostComparison;
  isLoading: boolean;
}

export interface VerdictFreeSummaryProps {
  summary: VerdictFreeSummary;
  constraints: ConstraintInputs;
  costComparison: CostComparison;
}

// ============================================================================
// UTILITY TYPES
// ============================================================================

export type CalculationStatus = 'idle' | 'calculating' | 'complete' | 'error';

export interface CalculationState {
  status: CalculationStatus;
  lambdaStrategy: HostingStrategy | null;
  ec2Strategy: HostingStrategy | null;
  costComparison: CostComparison | null;
  summary: VerdictFreeSummary | null;
  error: string | null;
}

// ============================================================================
// ANIMATION AND UI TYPES
// ============================================================================

export interface AnimationConfig {
  duration: number;               // milliseconds
  easing: 'ease-in' | 'ease-out' | 'ease-in-out' | 'linear';
  delay?: number;
}

export interface InteractiveElement {
  id: string;
  type: 'slider' | 'input' | 'toggle' | 'select';
  value: number | string | boolean;
  min?: number;
  max?: number;
  step?: number;
  options?: string[];
  onChange: (value: any) => void;
}