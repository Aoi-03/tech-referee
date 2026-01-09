/**
 * Performance Analyzer Engine
 * Analyzes performance characteristics of Lambda vs EC2
 */

import { 
  ConstraintInputs, 
  PerformanceMetrics, 
  ScalabilityAnalysis,
  PerformanceAnalyzerInterface 
} from '../types';
import { 
  COLD_START_DATA, 
  getColdStartFrequency, 
  SCALING_METRICS 
} from '../data/awsPricing';

export class PerformanceAnalyzer implements PerformanceAnalyzerInterface {
  
  /**
   * Analyze Lambda performance characteristics
   */
  analyzeLambdaPerformance(constraints: ConstraintInputs): PerformanceMetrics {
    const { expectedTraffic, trafficPattern } = constraints;
    
    // Cold start analysis
    const coldStartFreq = getColdStartFrequency(expectedTraffic, trafficPattern);
    const avgColdStartTime = COLD_START_DATA.nodejs.average; // Assuming Node.js
    const coldStartImpact = coldStartFreq * 100; // Percentage
    
    // Base response time (without cold starts)
    const baseResponseTime = 50; // 50ms base execution time
    
    // Average response time including cold starts
    const averageResponseTime = baseResponseTime + (coldStartFreq * avgColdStartTime);
    
    // Scaling characteristics
    const scalingTime = SCALING_METRICS.lambda.scaleUpTime;
    
    // Concurrent capacity (default Lambda limit)
    const concurrentCapacity = Math.min(1000, expectedTraffic / 10); // Conservative estimate
    
    // Availability score based on AWS Lambda SLA
    const availabilityScore = 4.8; // 99.95% uptime
    
    // Throughput limit (requests per second)
    const throughputLimit = concurrentCapacity * (1000 / averageResponseTime);
    
    return {
      averageResponseTime,
      coldStartImpact,
      scalingTime,
      concurrentCapacity,
      availabilityScore,
      throughputLimit,
    };
  }
  
  /**
   * Analyze EC2 performance characteristics
   */
  analyzeEC2Performance(constraints: ConstraintInputs): PerformanceMetrics {
    const { expectedTraffic, trafficPattern } = constraints;
    
    // No cold starts for EC2
    const coldStartImpact = 0;
    
    // Base response time (consistent)
    const averageResponseTime = 30; // 30ms base response time
    
    // Scaling time (launch new instances)
    const scalingTime = SCALING_METRICS.ec2.scaleUpTime;
    
    // Concurrent capacity based on instance size
    const baseCapacity = 100; // Requests per second per instance
    const instanceCount = Math.max(1, Math.ceil(expectedTraffic / (24 * 60 * 60 * baseCapacity)));
    const concurrentCapacity = instanceCount * baseCapacity;
    
    // Availability score (depends on multi-AZ setup)
    const availabilityScore = instanceCount > 1 ? 4.9 : 4.5; // Higher with redundancy
    
    // Throughput limit
    const throughputLimit = concurrentCapacity;
    
    return {
      averageResponseTime,
      coldStartImpact,
      scalingTime,
      concurrentCapacity,
      availabilityScore,
      throughputLimit,
    };
  }
  
  /**
   * Calculate scalability score (1-5 scale)
   */
  calculateScalabilityScore(metrics: PerformanceMetrics): number {
    let score = 5.0;
    
    // Penalize for cold starts
    score -= (metrics.coldStartImpact / 100) * 2; // Max -2 points
    
    // Penalize for slow scaling
    if (metrics.scalingTime > 60) score -= 1.5;
    else if (metrics.scalingTime > 30) score -= 1.0;
    else if (metrics.scalingTime > 10) score -= 0.5;
    
    // Bonus for high throughput
    if (metrics.throughputLimit > 1000) score += 0.5;
    
    return Math.max(1, Math.min(5, score));
  }
  
  /**
   * Analyze scalability characteristics
   */
  analyzeScalability(constraints: ConstraintInputs): ScalabilityAnalysis {
    const { expectedTraffic, trafficPattern } = constraints;
    
    const lambdaMetrics = this.analyzeLambdaPerformance(constraints);
    const ec2Metrics = this.analyzeEC2Performance(constraints);
    
    // Lambda scalability analysis
    const lambdaScaling = {
      speed: 5, // Near-instant scaling
      efficiency: trafficPattern === 'spiky' ? 5 : 4, // Excellent for variable loads
      cost: expectedTraffic < 10000 ? 5 : 3, // Cost-effective for low-medium traffic
    };
    
    // EC2 scalability analysis
    const ec2Scaling = {
      speed: 2, // Slower scaling (90+ seconds)
      efficiency: trafficPattern === 'steady' ? 5 : 2, // Best for predictable loads
      cost: expectedTraffic > 50000 ? 5 : 3, // Cost-effective for high traffic
    };
    
    // Peak handling analysis
    const requestsPerSecond = expectedTraffic / (24 * 60 * 60);
    const peakMultiplier = trafficPattern === 'spiky' ? 10 : 3;
    const peakRequests = requestsPerSecond * peakMultiplier;
    
    return {
      autoScaling: {
        lambda: lambdaScaling,
        ec2: ec2Scaling,
      },
      peakHandling: {
        capacity: Math.max(lambdaMetrics.throughputLimit, ec2Metrics.throughputLimit),
        responseTime: peakRequests > 1000 ? 200 : 100, // Higher latency under load
        costMultiplier: trafficPattern === 'spiky' ? 2.5 : 1.5,
      },
    } as any; // Type assertion for complex nested structure
  }
  
  /**
   * Compare performance between Lambda and EC2
   */
  comparePerformance(constraints: ConstraintInputs): {
    lambda: PerformanceMetrics & { scalabilityScore: number };
    ec2: PerformanceMetrics & { scalabilityScore: number };
    recommendation: string;
  } {
    const lambdaMetrics = this.analyzeLambdaPerformance(constraints);
    const ec2Metrics = this.analyzeEC2Performance(constraints);
    
    const lambdaScore = this.calculateScalabilityScore(lambdaMetrics);
    const ec2Score = this.calculateScalabilityScore(ec2Metrics);
    
    let recommendation = "Both strategies have performance trade-offs";
    
    if (lambdaScore > ec2Score + 0.5) {
      recommendation = "Lambda shows better scalability characteristics for your traffic pattern";
    } else if (ec2Score > lambdaScore + 0.5) {
      recommendation = "EC2 shows better performance characteristics for your requirements";
    }
    
    return {
      lambda: { ...lambdaMetrics, scalabilityScore: lambdaScore },
      ec2: { ...ec2Metrics, scalabilityScore: ec2Score },
      recommendation,
    };
  }
  
  /**
   * Analyze latency impact under different scenarios
   */
  analyzeLatencyImpact(constraints: ConstraintInputs): {
    scenario: string;
    lambdaLatency: number;
    ec2Latency: number;
    impact: string;
  }[] {
    const scenarios = [
      { name: 'Normal Load', multiplier: 1 },
      { name: 'Peak Traffic (3x)', multiplier: 3 },
      { name: 'Traffic Spike (10x)', multiplier: 10 },
      { name: 'Cold Start Scenario', multiplier: 1, coldStart: true },
    ];
    
    return scenarios.map(scenario => {
      const lambdaMetrics = this.analyzeLambdaPerformance(constraints);
      const ec2Metrics = this.analyzeEC2Performance(constraints);
      
      let lambdaLatency = lambdaMetrics.averageResponseTime * scenario.multiplier;
      let ec2Latency = ec2Metrics.averageResponseTime * scenario.multiplier;
      
      if (scenario.coldStart) {
        lambdaLatency += COLD_START_DATA.nodejs.average;
      }
      
      // Add congestion under high load
      if (scenario.multiplier > 5) {
        lambdaLatency *= 1.2; // 20% increase under extreme load
        ec2Latency *= 1.5; // 50% increase if not properly scaled
      }
      
      let impact = "Similar performance";
      if (Math.abs(lambdaLatency - ec2Latency) > 50) {
        impact = lambdaLatency < ec2Latency ? "Lambda advantage" : "EC2 advantage";
      }
      
      return {
        scenario: scenario.name,
        lambdaLatency: Math.round(lambdaLatency),
        ec2Latency: Math.round(ec2Latency),
        impact,
      };
    });
  }
}