/**
 * AWS Pricing Data Models (2024)
 * Real pricing data for Lambda and EC2 services
 */

import { PricingData, LambdaPricing, EC2Pricing } from '../types';

// ============================================================================
// AWS LAMBDA PRICING (2024)
// ============================================================================

export const LAMBDA_PRICING: LambdaPricing = {
  requestCost: 0.0000002,         // $0.20 per 1M requests after 1M free
  computeCostPerGBSecond: 0.0000166667, // $0.0000166667 per GB-second
  freeRequests: 1000000,          // 1M free requests per month
  freeComputeGBSeconds: 400000,   // 400,000 GB-seconds free per month
  provisionedConcurrencyPerGBHour: 0.0000041667, // For eliminating cold starts
};

// ============================================================================
// EC2 PRICING (2024) - US East 1
// ============================================================================

export const EC2_PRICING: EC2Pricing = {
  // General Purpose - T3 (Burstable)
  't3.nano': { hourly: 0.0052, vcpu: 2, memory: 0.5, network: 'Up to 5 Gbps', storage: 'EBS Only' },
  't3.micro': { hourly: 0.0104, vcpu: 2, memory: 1, network: 'Up to 5 Gbps', storage: 'EBS Only' },
  't3.small': { hourly: 0.0208, vcpu: 2, memory: 2, network: 'Up to 5 Gbps', storage: 'EBS Only' },
  't3.medium': { hourly: 0.0416, vcpu: 2, memory: 4, network: 'Up to 5 Gbps', storage: 'EBS Only' },
  't3.large': { hourly: 0.0832, vcpu: 2, memory: 8, network: 'Up to 5 Gbps', storage: 'EBS Only' },
  't3.xlarge': { hourly: 0.1664, vcpu: 4, memory: 16, network: 'Up to 5 Gbps', storage: 'EBS Only' },

  // General Purpose - M5 (Balanced)
  'm5.large': { hourly: 0.096, vcpu: 2, memory: 8, network: 'Up to 10 Gbps', storage: 'EBS Only' },
  'm5.xlarge': { hourly: 0.192, vcpu: 4, memory: 16, network: 'Up to 10 Gbps', storage: 'EBS Only' },
  'm5.2xlarge': { hourly: 0.384, vcpu: 8, memory: 32, network: 'Up to 10 Gbps', storage: 'EBS Only' },
  'm5.4xlarge': { hourly: 0.768, vcpu: 16, memory: 64, network: 'Up to 10 Gbps', storage: 'EBS Only' },

  // Compute Optimized - C5 (High Performance)
  'c5.large': { hourly: 0.085, vcpu: 2, memory: 4, network: 'Up to 10 Gbps', storage: 'EBS Only' },
  'c5.xlarge': { hourly: 0.17, vcpu: 4, memory: 8, network: 'Up to 10 Gbps', storage: 'EBS Only' },
  'c5.2xlarge': { hourly: 0.34, vcpu: 8, memory: 16, network: 'Up to 10 Gbps', storage: 'EBS Only' },
  'c5.4xlarge': { hourly: 0.68, vcpu: 16, memory: 32, network: 'Up to 10 Gbps', storage: 'EBS Only' },

  // Compute Optimized - C6g (ARM-based, cost-effective)
  'c6g.medium': { hourly: 0.034, vcpu: 1, memory: 2, network: 'Up to 10 Gbps', storage: 'EBS Only' },
  'c6g.large': { hourly: 0.068, vcpu: 2, memory: 4, network: 'Up to 10 Gbps', storage: 'EBS Only' },
  'c6g.xlarge': { hourly: 0.136, vcpu: 4, memory: 8, network: 'Up to 10 Gbps', storage: 'EBS Only' },
  'c6g.2xlarge': { hourly: 0.272, vcpu: 8, memory: 16, network: 'Up to 10 Gbps', storage: 'EBS Only' },
};

// ============================================================================
// COMPLETE PRICING DATA
// ============================================================================

export const AWS_PRICING_DATA: PricingData = {
  lambda: LAMBDA_PRICING,
  ec2: EC2_PRICING,
  dataTransfer: {
    outbound: 0.09,               // $0.09 per GB (first 1GB free)
    inbound: 0.00,                // Free
  },
  monitoring: {
    cloudWatch: 0.30,             // $0.30 per metric per month
    xRay: 0.000005,               // $5.00 per 1M traces
  },
};

// ============================================================================
// PERFORMANCE BENCHMARKS
// ============================================================================

export const COLD_START_DATA = {
  nodejs: { average: 100, p99: 300 },      // milliseconds
  python: { average: 150, p99: 400 },
  java: { average: 800, p99: 2000 },
  dotnet: { average: 500, p99: 1200 },
  go: { average: 80, p99: 250 },
  rust: { average: 60, p99: 200 },
};

export const COLD_START_FREQUENCY = {
  lowTraffic: 0.15,     // 15% of requests (< 1000/day)
  mediumTraffic: 0.05,  // 5% of requests (1000-10000/day)
  highTraffic: 0.02,    // 2% of requests (> 10000/day)
  spiky: 0.25,          // 25% during traffic spikes
};

export const EC2_UTILIZATION_EFFICIENCY = {
  steady: 0.85,         // 85% utilization for steady traffic
  spiky: 0.45,          // 45% utilization for spiky traffic
  seasonal: 0.60,       // 60% utilization for seasonal patterns
  unpredictable: 0.35,  // 35% utilization for unpredictable traffic
};

// ============================================================================
// SCALING CHARACTERISTICS
// ============================================================================

export const SCALING_METRICS = {
  lambda: {
    scaleUpTime: 1,               // seconds (near-instant)
    scaleDownTime: 15,            // seconds (after 15 min idle)
    maxConcurrency: 1000,         // default account limit
    costDuringScaling: 1.0,       // no additional cost
  },
  ec2: {
    scaleUpTime: 90,              // seconds (launch new instance)
    scaleDownTime: 300,           // seconds (5 min cooldown)
    maxConcurrency: 'unlimited',   // depends on instance size
    costDuringScaling: 1.2,       // 20% overhead during scaling
  },
};

// ============================================================================
// REGIONAL PRICING MULTIPLIERS
// ============================================================================

export const REGIONAL_MULTIPLIERS = {
  'us-east-1': 1.0,             // Base pricing (N. Virginia)
  'us-west-2': 1.05,            // Oregon (+5%)
  'eu-west-1': 1.10,            // Ireland (+10%)
  'ap-south-1': 0.95,           // Mumbai (-5%)
};

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

export function getRegionalPrice(basePrice: number, region: string): number {
  const multiplier = REGIONAL_MULTIPLIERS[region as keyof typeof REGIONAL_MULTIPLIERS] || 1.0;
  return basePrice * multiplier;
}

export function getColdStartFrequency(trafficPerDay: number, pattern: string): number {
  if (pattern === 'spiky') return COLD_START_FREQUENCY.spiky;
  if (trafficPerDay < 1000) return COLD_START_FREQUENCY.lowTraffic;
  if (trafficPerDay < 10000) return COLD_START_FREQUENCY.mediumTraffic;
  return COLD_START_FREQUENCY.highTraffic;
}

export function getEC2UtilizationEfficiency(pattern: string): number {
  return EC2_UTILIZATION_EFFICIENCY[pattern as keyof typeof EC2_UTILIZATION_EFFICIENCY] || 0.50;
}

export function recommendEC2Instance(trafficPerDay: number, budget: number): string {
  // Simple recommendation logic based on traffic and budget
  const requestsPerSecond = trafficPerDay / (24 * 60 * 60);
  
  if (requestsPerSecond < 10 && budget < 100) return 't3.micro';
  if (requestsPerSecond < 50 && budget < 200) return 't3.small';
  if (requestsPerSecond < 100 && budget < 400) return 't3.medium';
  if (requestsPerSecond < 200 && budget < 800) return 'c6g.large';
  if (requestsPerSecond < 500 && budget < 1500) return 'c6g.xlarge';
  
  return 'c6g.2xlarge'; // High traffic scenarios
}