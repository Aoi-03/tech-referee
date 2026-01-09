/**
 * Cost Calculator Engine
 * Calculates and compares AWS Lambda vs EC2 costs based on constraints
 */

import { 
  ConstraintInputs, 
  CostProjection, 
  CostComparison, 
  CostBreakdown,
  CostCalculatorInterface 
} from '../types';
import { 
  AWS_PRICING_DATA, 
  getRegionalPrice, 
  recommendEC2Instance,
  getEC2UtilizationEfficiency 
} from '../data/awsPricing';

export class CostCalculator implements CostCalculatorInterface {
  
  /**
   * Calculate AWS Lambda costs based on constraints
   */
  calculateLambdaCosts(constraints: ConstraintInputs): CostProjection {
    const { expectedTraffic, region } = constraints;
    const pricing = AWS_PRICING_DATA.lambda;
    
    // Calculate monthly requests
    const monthlyRequests = expectedTraffic * 30;
    
    // Request costs (after free tier)
    const billableRequests = Math.max(0, monthlyRequests - pricing.freeRequests);
    const requestCost = getRegionalPrice(billableRequests * pricing.requestCost, region);
    
    // Compute costs (assuming 512MB memory, 200ms average execution)
    const memoryGB = 0.5; // 512MB
    const avgExecutionTimeSeconds = 0.2; // 200ms
    const monthlyGBSeconds = monthlyRequests * memoryGB * avgExecutionTimeSeconds;
    const billableGBSeconds = Math.max(0, monthlyGBSeconds - pricing.freeComputeGBSeconds);
    const computeCost = getRegionalPrice(billableGBSeconds * pricing.computeCostPerGBSecond, region);
    
    // Data transfer costs (estimate 1KB response per request)
    const monthlyDataTransferGB = (monthlyRequests * 0.001) / 1024; // 1KB per request
    const dataTransferCost = Math.max(0, monthlyDataTransferGB - 1) * AWS_PRICING_DATA.dataTransfer.outbound;
    
    // Monitoring costs (CloudWatch + X-Ray)
    const monitoringCost = 5; // Basic monitoring
    
    // Storage costs (minimal for Lambda)
    const storageCost = 2; // Code storage and logs
    
    const monthly: CostBreakdown = {
      compute: computeCost + requestCost,
      storage: storageCost,
      network: dataTransferCost,
      monitoring: monitoringCost,
      dataTransfer: dataTransferCost,
      total: computeCost + requestCost + storageCost + dataTransferCost + monitoringCost,
    };
    
    return {
      monthly,
      sixMonth: this.projectCosts(monthly, 6),
      yearly: this.projectCosts(monthly, 12),
      costPerRequest: monthly.total / monthlyRequests,
      costPerHour: monthly.total / (30 * 24),
    };
  }
  
  /**
   * Calculate EC2 costs based on constraints
   */
  calculateEC2Costs(constraints: ConstraintInputs): CostProjection {
    const { expectedTraffic, monthlyBudget, trafficPattern, region } = constraints;
    
    // Recommend instance type based on traffic and budget
    const instanceType = recommendEC2Instance(expectedTraffic, monthlyBudget);
    const instancePricing = AWS_PRICING_DATA.ec2[instanceType];
    
    if (!instancePricing) {
      throw new Error(`Instance type ${instanceType} not found in pricing data`);
    }
    
    // Calculate utilization efficiency
    const utilizationEfficiency = getEC2UtilizationEfficiency(trafficPattern);
    
    // Base compute costs (24/7 running)
    const monthlyHours = 30 * 24; // 720 hours
    const baseComputeCost = getRegionalPrice(instancePricing.hourly * monthlyHours, region);
    
    // Adjust for utilization efficiency (over-provisioning factor)
    const computeCost = baseComputeCost / utilizationEfficiency;
    
    // Storage costs (EBS volumes)
    const storageCost = 20; // 100GB EBS GP3 storage
    
    // Data transfer costs
    const monthlyRequests = expectedTraffic * 30;
    const monthlyDataTransferGB = (monthlyRequests * 0.001) / 1024; // 1KB per request
    const dataTransferCost = Math.max(0, monthlyDataTransferGB - 1) * AWS_PRICING_DATA.dataTransfer.outbound;
    
    // Monitoring costs (CloudWatch detailed monitoring)
    const monitoringCost = 15; // More detailed monitoring needed
    
    // Load balancer costs (for high availability)
    const loadBalancerCost = expectedTraffic > 10000 ? 25 : 0; // ALB if high traffic
    
    const monthly: CostBreakdown = {
      compute: computeCost,
      storage: storageCost,
      network: dataTransferCost + loadBalancerCost,
      monitoring: monitoringCost,
      dataTransfer: dataTransferCost,
      total: computeCost + storageCost + dataTransferCost + monitoringCost + loadBalancerCost,
    };
    
    return {
      monthly,
      sixMonth: this.projectCosts(monthly, 6),
      yearly: this.projectCosts(monthly, 12),
      costPerRequest: monthly.total / monthlyRequests,
      costPerHour: monthly.total / (30 * 24),
    };
  }
  
  /**
   * Compare Lambda vs EC2 strategies
   */
  compareStrategies(constraints: ConstraintInputs): CostComparison {
    const lambdaCosts = this.calculateLambdaCosts(constraints);
    const ec2Costs = this.calculateEC2Costs(constraints);
    
    const monthlySavings = lambdaCosts.monthly.total - ec2Costs.monthly.total;
    const savingsPercentage = Math.abs(monthlySavings) / Math.max(lambdaCosts.monthly.total, ec2Costs.monthly.total) * 100;
    
    let winner: 'lambda' | 'ec2' | 'tie' = 'tie';
    if (Math.abs(monthlySavings) > 5) { // Only declare winner if difference > $5
      winner = monthlySavings > 0 ? 'ec2' : 'lambda';
    }
    
    return {
      lambda: lambdaCosts,
      ec2: ec2Costs,
      savings: {
        amount: Math.abs(monthlySavings),
        percentage: savingsPercentage,
        winner,
      },
    };
  }
  
  /**
   * Project costs over multiple months with growth assumptions
   */
  private projectCosts(monthly: CostBreakdown, months: number): CostBreakdown {
    // Assume 10% monthly growth for projections
    const growthRate = 0.10;
    const totalGrowthFactor = Math.pow(1 + growthRate, months - 1);
    
    return {
      compute: monthly.compute * totalGrowthFactor,
      storage: monthly.storage * totalGrowthFactor,
      network: monthly.network * totalGrowthFactor,
      monitoring: monthly.monitoring * totalGrowthFactor,
      dataTransfer: monthly.dataTransfer * totalGrowthFactor,
      total: monthly.total * totalGrowthFactor,
    };
  }
  
  /**
   * Calculate cost breakdown for different traffic scenarios
   */
  calculateScenarioAnalysis(baseConstraints: ConstraintInputs): {
    lowTraffic: CostComparison;
    currentTraffic: CostComparison;
    highTraffic: CostComparison;
  } {
    const currentTraffic = this.compareStrategies(baseConstraints);
    
    const lowTrafficConstraints = { 
      ...baseConstraints, 
      expectedTraffic: Math.max(100, baseConstraints.expectedTraffic * 0.1) 
    };
    const lowTraffic = this.compareStrategies(lowTrafficConstraints);
    
    const highTrafficConstraints = { 
      ...baseConstraints, 
      expectedTraffic: baseConstraints.expectedTraffic * 10 
    };
    const highTraffic = this.compareStrategies(highTrafficConstraints);
    
    return {
      lowTraffic,
      currentTraffic,
      highTraffic,
    };
  }
  
  /**
   * Calculate break-even point between Lambda and EC2
   */
  calculateBreakEvenPoint(constraints: ConstraintInputs): {
    requestsPerDay: number;
    monthlyRequests: number;
    description: string;
  } {
    // Binary search to find break-even point
    let low = 100;
    let high = 1000000;
    let breakEvenTraffic = 0;
    
    while (high - low > 100) {
      const mid = Math.floor((low + high) / 2);
      const testConstraints = { ...constraints, expectedTraffic: mid };
      const comparison = this.compareStrategies(testConstraints);
      
      if (comparison.lambda.monthly.total < comparison.ec2.monthly.total) {
        low = mid;
      } else {
        high = mid;
        breakEvenTraffic = mid;
      }
    }
    
    const monthlyRequests = breakEvenTraffic * 30;
    
    return {
      requestsPerDay: breakEvenTraffic,
      monthlyRequests,
      description: `Lambda becomes more expensive than EC2 at approximately ${breakEvenTraffic.toLocaleString()} requests per day`,
    };
  }
}