# The Tech Referee

A decision-support tool that provides objective, side-by-side comparisons between AWS Lambda (Serverless) and Amazon EC2 (Instance-based) hosting strategies for high-traffic regional applications.

## 🎯 Kiro Week 6 Challenge

This project is built for the Kiro Week 6 Challenge with these constraints:
- **No Single Winner**: Never declares either strategy as "best"
- **Constraint-Based Logic**: Uses traffic and budget inputs for calculations
- **Side-by-Side Comparison**: Shows scalability, cost-efficiency, and maintenance effort
- **Verdict-Free Summary**: Highlights "Best for X" and "Avoid for Y" for both options

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm

### Installation & Development

```bash
# Install dependencies (already done)
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Run tests
npm test

# Run linting
npm run lint
```

## 🏗️ Project Structure

```
src/
├── components/
│   ├── ConstraintInput/     # User input forms
│   ├── ComparisonMatrix/    # Side-by-side comparison
│   ├── VerdictFreeSummary/  # Use case summaries
│   └── Common/              # Shared components
├── engines/                 # Calculation engines
│   ├── CostCalculator.ts
│   ├── PerformanceAnalyzer.ts
│   └── TradeOffEvaluator.ts
├── data/                    # AWS pricing and benchmarks
├── types/                   # TypeScript interfaces
├── utils/                   # Utility functions
└── test/                    # Test setup and utilities
```

## 🧪 Testing Strategy

- **Unit Tests**: Specific examples and edge cases
- **Property-Based Tests**: Universal properties with fast-check (100+ iterations)
- **Integration Tests**: Component interaction testing

## 🎨 Design System

- **AWS Orange**: `#FF9900` - Primary actions
- **AWS Blue**: `#232F3E` - Headers and navigation
- **Lambda Purple**: `#9D5AAE` - Lambda-specific elements
- **EC2 Orange**: `#F58536` - EC2-specific elements

## 📋 Implementation Status

- [x] Project setup and dependencies
- [ ] Core data models and interfaces
- [ ] AWS pricing models
- [ ] Calculation engines
- [ ] UI components
- [ ] Testing suite

## 🤝 Contributing

This project follows the spec-driven development approach. See `.kiro/specs/tech-referee/` for detailed requirements, design, and task list.

## 📄 License

Built for educational purposes as part of the Kiro Week 6 Challenge.