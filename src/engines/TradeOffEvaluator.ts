/**
 * Trade-Off Evaluator Engine
 * Evaluates trade-offs and generates neutral recommendations
 */

import { 
  ConstraintInputs, 
  CostProjection, 
  PerformanceMetrics, 
  TradeOffAnalysis, 
  UseCaseSummary,
  TradeOffEvaluatorInterface 
} from '../types';

export class TradeOffEvaluator implements TradeOffEvaluatorInterface {
  
  /**
   * Evaluate strategy based on constraints and metrics
   */
  evaluateStrategy(
    strategy: 'lambda' | 'ec2',
    constraints: ConstraintInputs,
    costs: CostProjection,
    performance: PerformanceMetrics
  ): TradeOffAnalysis {
    const { expectedTraffic, monthlyBudget, trafficPattern, teamSize, expertiseLevel } = constraints;
    
    // Calculate cost efficiency score (1-5 scale)
    const costEfficiencyScore = this.calculateCostEfficiency(costs, monthlyBudget, expectedTraffic);
    
    // Calculate scalability score
    const scalabilityScore = this.calculateScalabilityScore(strategy, performance, trafficPattern);
    
    // Calculate maintenance score (5 = low maintenance)
    const maintenanceScore = this.calculateMaintenanceScore(strategy, teamSize, expertiseLevel);
    
    // Overall fit score
    const overallFit = (costEfficiencyScore + scalabilityScore + maintenanceScore) / 3;
    
    // Identify critical factors
    const criticalFactors = this.identifyCriticalFactors(strategy, constraints, costs, performance);
    
    // Identify risk factors
    const riskFactors = this.identifyRiskFactors(strategy, constraints, costs, performance);
    
    return {
      costEfficiencyScore,
      scalabilityScore,
      maintenanceScore,
      overallFit,
      criticalFactors,
      riskFactors,
    };
  }
  
  /**
   * Generate use case summary without declaring a winner
   */
  generateUseCaseSummary(
    strategy: 'lambda' | 'ec2',
    constraints: ConstraintInputs,
    analysis: TradeOffAnalysis
  ): UseCaseSummary {
    if (strategy === 'lambda') {
      return this.generateLambdaSummary(constraints, analysis);
    } else {
      return this.generateEC2Summary(constraints, analysis);
    }
  }
  
  /**
   * Calculate cost efficiency score (1-5 scale)
   */
  private calculateCostEfficiency(costs: CostProjection, budget: number, traffic: number): number {
    const monthlyCost = costs.monthly.total;
    const budgetUtilization = monthlyCost / budget;
    const costPerRequest = costs.costPerRequest;
    
    let score = 5.0;
    
    // Penalize for exceeding budget
    if (budgetUtilization > 1.0) score -= 2.0;
    else if (budgetUtilization > 0.8) score -= 1.0;
    else if (budgetUtilization > 0.6) score -= 0.5;
    
    // Penalize for high cost per request
    if (costPerRequest > 0.01) score -= 1.5; // > 1 cent per request
    else if (costPerRequest > 0.001) score -= 1.0; // > 0.1 cent per request
    else if (costPerRequest > 0.0001) score -= 0.5; // > 0.01 cent per request
    
    return Math.max(1, Math.min(5, score));
  }
  
  /**
   * Calculate scalability score based on strategy and performance
   */
  private calculateScalabilityScore(
    strategy: 'lambda' | 'ec2',
    performance: PerformanceMetrics,
    trafficPattern: string
  ): number {
    let score = 3.0; // Base score
    
    if (strategy === 'lambda') {
      // Lambda advantages
      score += 1.5; // Excellent auto-scaling
      if (trafficPattern === 'spiky' || trafficPattern === 'unpredictable') score += 1.0;
      
      // Lambda disadvantages
      if (performance.coldStartImpact > 10) score -= 1.0;
      if (performance.coldStartImpact > 20) score -= 0.5;
    } else {
      // EC2 advantages
      if (trafficPattern === 'steady') score += 1.5;
      if (performance.concurrentCapacity > 500) score += 1.0;
      
      // EC2 disadvantages
      if (performance.scalingTime > 60) score -= 1.0;
      if (trafficPattern === 'spiky') score -= 1.5;
    }
    
    return Math.max(1, Math.min(5, score));
  }
  
  /**
   * Calculate maintenance score (5 = low maintenance)
   */
  private calculateMaintenanceScore(
    strategy: 'lambda' | 'ec2',
    teamSize: string,
    expertiseLevel: string
  ): number {
    let score = 3.0; // Base score
    
    if (strategy === 'lambda') {
      // Lambda = low maintenance
      score += 2.0; // Serverless advantage
      if (teamSize === 'small') score += 0.5;
      if (expertiseLevel === 'beginner') score += 0.5;
    } else {
      // EC2 = higher maintenance
      score -= 1.0; // Server management required
      if (expertiseLevel === 'expert') score += 1.5;
      if (teamSize === 'large') score += 1.0;
      if (expertiseLevel === 'beginner') score -= 1.5;
    }
    
    return Math.max(1, Math.min(5, score));
  }
  
  /**
   * Identify critical success factors
   */
  private identifyCriticalFactors(
    strategy: 'lambda' | 'ec2',
    constraints: ConstraintInputs,
    costs: CostProjection,
    performance: PerformanceMetrics
  ): string[] {
    const factors: string[] = [];
    const { expectedTraffic, trafficPattern, expertiseLevel } = constraints;
    
    if (strategy === 'lambda') {
      if (expectedTraffic < 10000) factors.push('Low to medium traffic volume');
      if (trafficPattern === 'spiky') factors.push('Variable traffic patterns');
      if (performance.coldStartImpact < 10) factors.push('Acceptable cold start impact');
      if (costs.costPerRequest < 0.001) factors.push('Cost-effective per-request pricing');
      factors.push('Minimal operational overhead');
    } else {
      if (expectedTraffic > 50000) factors.push('High traffic volume');
      if (trafficPattern === 'steady') factors.push('Predictable traffic patterns');
      if (expertiseLevel === 'expert') factors.push('Strong DevOps expertise');
      if (performance.averageResponseTime < 50) factors.push('Consistent low latency');
      factors.push('Full control over environment');
    }
    
    return factors;
  }
  
  /**
   * Identify potential risk factors
   */
  private identifyRiskFactors(
    strategy: 'lambda' | 'ec2',
    constraints: ConstraintInputs,
    costs: CostProjection,
    performance: PerformanceMetrics
  ): string[] {
    const risks: string[] = [];
    const { expectedTraffic, trafficPattern, expertiseLevel, monthlyBudget } = constraints;
    
    if (strategy === 'lambda') {
      if (expectedTraffic > 100000) risks.push('High traffic may increase costs significantly');
      if (performance.coldStartImpact > 15) risks.push('Cold starts may impact user experience');
      if (trafficPattern === 'steady') risks.push('Consistent traffic may be more expensive than EC2');
      risks.push('Vendor lock-in to AWS Lambda');
      risks.push('Limited execution time (15 minutes max)');
    } else {
      if (expertiseLevel === 'beginner') risks.push('Requires significant DevOps expertise');
      if (trafficPattern === 'spiky') risks.push('May over-provision for peak capacity');
      if (costs.monthly.total > monthlyBudget * 0.8) risks.push('High fixed costs regardless of usage');
      risks.push('Server management and maintenance overhead');
      risks.push('Security patching and updates required');
    }
    
    return risks;
  }
  
  /**
   * Generate Lambda-specific use case summary
   */
  private generateLambdaSummary(constraints: ConstraintInputs, analysis: TradeOffAnalysis): UseCaseSummary {
    const { expectedTraffic, trafficPattern } = constraints;
    
    const bestFor = [
      'Event-driven applications',
      'Variable or unpredictable traffic',
      'Microservices architecture',
      'Rapid development and deployment',
      'Teams with limited DevOps resources',
    ];
    
    const avoidFor = [
      'Consistently high traffic (>100k requests/day)',
      'Long-running processes (>15 minutes)',
      'Applications requiring persistent connections',
      'Latency-critical applications (<50ms)',
      'Complex server configurations',
    ];
    
    const keyStrengths = [
      'Zero server management',
      'Automatic scaling',
      'Pay-per-use pricing',
      'Built-in high availability',
      'Fast deployment cycles',
    ];
    
    const keyWeaknesses = [
      'Cold start latency',
      'Execution time limits',
      'Vendor lock-in',
      'Limited runtime customization',
      'Potential cost escalation at scale',
    ];
    
    // Dynamic ideal scenarios based on constraints
    const idealScenarios = [];
    if (expectedTraffic < 10000) idealScenarios.push('Low to medium traffic applications');
    if (trafficPattern === 'spiky') idealScenarios.push('Applications with traffic spikes');
    idealScenarios.push('Prototype and MVP development');
    idealScenarios.push('Backend APIs with variable load');
    
    const warningScenarios = [];
    if (expectedTraffic > 50000) warningScenarios.push('High-volume production applications');
    if (analysis.costEfficiencyScore < 3) warningScenarios.push('Cost-sensitive projects with tight budgets');
    warningScenarios.push('Real-time applications requiring <100ms response');
    
    return {
      bestFor,
      avoidFor,
      keyStrengths,
      keyWeaknesses,
      idealScenarios,
      warningScenarios,
    };
  }
  
  /**
   * Generate EC2-specific use case summary
   */
  private generateEC2Summary(constraints: ConstraintInputs, analysis: TradeOffAnalysis): UseCaseSummary {
    const { expectedTraffic, trafficPattern } = constraints;
    
    const bestFor = [
      'Predictable, steady traffic',
      'High-volume applications',
      'Custom server configurations',
      'Long-running processes',
      'Teams with strong DevOps expertise',
    ];
    
    const avoidFor = [
      'Highly variable traffic patterns',
      'Small teams without DevOps skills',
      'Applications with infrequent usage',
      'Rapid prototyping needs',
      'Event-driven architectures',
    ];
    
    const keyStrengths = [
      'Full control over environment',
      'Consistent performance',
      'No execution time limits',
      'Cost-effective at scale',
      'Mature ecosystem and tooling',
    ];
    
    const keyWeaknesses = [
      'Server management overhead',
      'Manual scaling configuration',
      'Fixed costs regardless of usage',
      'Security and maintenance responsibility',
      'Slower deployment cycles',
    ];
    
    // Dynamic ideal scenarios
    const idealScenarios = [];
    if (expectedTraffic > 50000) idealScenarios.push('High-traffic production applications');
    if (trafficPattern === 'steady') idealScenarios.push('Applications with predictable load');
    idealScenarios.push('Legacy application migrations');
    idealScenarios.push('Applications requiring specific OS configurations');
    
    const warningScenarios = [];
    if (expectedTraffic < 1000) warningScenarios.push('Low-traffic applications');
    if (analysis.maintenanceScore < 3) warningScenarios.push('Teams without DevOps expertise');
    warningScenarios.push('Applications with highly variable traffic');
    
    return {
      bestFor,
      avoidFor,
      keyStrengths,
      keyWeaknesses,
      idealScenarios,
      warningScenarios,
    };
  }
}