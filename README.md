# Personal Finance Manager

A comprehensive full-stack web application for managing personal finances, built with Next.js 14, TypeScript, Prisma, and SQLite.

## Features

### 🏦 Account Management
- Create and manage multiple accounts (Checking, Savings, Credit Card, Investment)
- Real-time balance calculations based on transactions
- Account type categorization with visual indicators

### 💰 Transaction Management
- Add, edit, and delete transactions
- Advanced filtering and search capabilities
- CSV import with intelligent column mapping
- Auto-categorization using custom rules
- Bulk operations and data validation

### 📊 Dashboard & Analytics
- Interactive charts showing spending trends
- Category breakdown with pie charts
- Top merchants analysis
- Monthly income vs expenses tracking
- Real-time financial summaries

### 🏷️ Categories & Budgets
- Custom category creation with color coding
- Monthly budget planning with progress tracking
- Budget vs actual spending analysis
- Visual progress indicators and alerts

### 🤖 Smart Rules Engine
- Create custom categorization rules
- Pattern-based transaction matching
- Automatic rule application during import
- Retroactive rule application to existing transactions

### 🔐 Authentication
- Secure user authentication with NextAuth
- Demo user for testing and exploration
- Protected routes and session management

## Tech Stack

- **Frontend**: Next.js 14 (App Router), React 18, TypeScript
- **Styling**: Tailwind CSS, shadcn/ui components
- **Backend**: Next.js API Routes, Prisma ORM
- **Database**: SQLite (development), PostgreSQL (production)
- **Authentication**: NextAuth.js with credentials provider
- **Charts**: Recharts for data visualization
- **Testing**: Vitest (unit), Playwright (E2E)
- **Validation**: Zod for schema validation

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn package manager

### Installation

1. **Clone the repository**
   \`\`\`bash
   git clone <repository-url>
   cd personal-finance-manager
   \`\`\`

2. **Install dependencies**
   \`\`\`bash
   npm install
   \`\`\`

3. **Set up environment variables**
   \`\`\`bash
   cp .env.example .env
   \`\`\`
   
   Update the `.env` file with your configuration:
   \`\`\`env
   DATABASE_URL="file:./dev.db"
   NEXTAUTH_SECRET="your-secret-key"
   NEXTAUTH_URL="http://localhost:3000"
   \`\`\`

4. **Set up the database**
   \`\`\`bash
   # Generate Prisma client
   npm run db:generate
   
   # Run database migrations
   npm run db:migrate
   
   # Seed with sample data
   npm run db:seed
   \`\`\`

5. **Start the development server**
   \`\`\`bash
   npm run dev
   \`\`\`

6. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

### Demo User

Use the demo user to explore the application:
- **Email**: demo@example.com
- **Password**: demo123

Or click "Use Demo User" on the sign-in page for instant access.

## Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run typecheck` - Run TypeScript type checking

### Database Scripts

- `npm run db:generate` - Generate Prisma client
- `npm run db:migrate` - Run database migrations
- `npm run db:reset` - Reset database and run migrations
- `npm run db:seed` - Seed database with sample data

### Testing Scripts

- `npm run test` - Run unit tests with Vitest
- `npm run test:e2e` - Run E2E tests with Playwright
- `npm run ci` - Run full CI pipeline (typecheck, build, test)

## Project Structure

\`\`\`
├── app/                    # Next.js app directory
│   ├── api/               # API routes
│   ├── auth/              # Authentication pages
│   ├── accounts/          # Account management
│   ├── transactions/      # Transaction management
│   ├── categories/        # Category management
│   ├── budgets/           # Budget management
│   ├── rules/             # Rules management
│   └── globals.css        # Global styles
├── components/            # React components
│   ├── ui/               # shadcn/ui components
│   ├── charts/           # Chart components
│   ├── accounts/         # Account-specific components
│   ├── transactions/     # Transaction-specific components
│   ├── categories/       # Category-specific components
│   ├── budgets/          # Budget-specific components
│   └── rules/            # Rules-specific components
├── lib/                  # Utility libraries
│   ├── prisma.ts         # Prisma client
│   ├── auth.ts           # NextAuth configuration
│   ├── validations.ts    # Zod schemas
│   └── utils.ts          # Utility functions
├── prisma/               # Database schema and migrations
│   ├── schema.prisma     # Database schema
│   ├── migrations/       # Database migrations
│   └── seed.ts           # Database seeding
├── tests/                # Test files
│   ├── unit/             # Unit tests
│   ├── e2e/              # E2E tests
│   └── setup.ts          # Test setup
└── types/                # TypeScript type definitions
\`\`\`

## API Documentation

### Authentication Endpoints

- `POST /api/auth/signin` - Sign in user
- `POST /api/auth/signout` - Sign out user
- `GET /api/auth/session` - Get current session

### Account Endpoints

- `GET /api/accounts` - Get user accounts
- `POST /api/accounts` - Create new account
- `PUT /api/accounts/[id]` - Update account
- `DELETE /api/accounts/[id]` - Delete account

### Transaction Endpoints

- `GET /api/transactions` - Get transactions (with filtering)
- `POST /api/transactions` - Create new transaction
- `PUT /api/transactions/[id]` - Update transaction
- `DELETE /api/transactions/[id]` - Delete transaction
- `POST /api/transactions/import` - Import transactions from CSV

### Category Endpoints

- `GET /api/categories` - Get user categories
- `POST /api/categories` - Create new category
- `PUT /api/categories/[id]` - Update category
- `DELETE /api/categories/[id]` - Delete category

### Budget Endpoints

- `GET /api/budgets` - Get user budgets
- `POST /api/budgets` - Create new budget
- `PUT /api/budgets/[id]` - Update budget
- `DELETE /api/budgets/[id]` - Delete budget

### Rules Endpoints

- `GET /api/rules` - Get user rules
- `POST /api/rules` - Create new rule
- `PUT /api/rules/[id]` - Update rule
- `DELETE /api/rules/[id]` - Delete rule
- `POST /api/rules/apply` - Apply rules to transactions

## CSV Import Format

The application supports CSV import with the following expected columns:

\`\`\`csv
Date,Description,Amount,Account,Category,Merchant
2024-01-15,"Grocery Store",-45.67,"Checking","Food & Dining","Whole Foods"
2024-01-16,"Salary Deposit",3000.00,"Checking","Income","Employer Inc"
\`\`\`

### Supported Date Formats
- YYYY-MM-DD (2024-01-15)
- MM/DD/YYYY (01/15/2024)
- DD/MM/YYYY (15/01/2024)

### Amount Format
- Negative values for expenses
- Positive values for income
- Supports various decimal formats

## Testing

### Unit Tests

Unit tests are written with Vitest and Testing Library:

\`\`\`bash
npm run test
\`\`\`

Tests cover:
- Component rendering and interactions
- Form validation and submission
- Authentication flows
- Data transformations

### E2E Tests

End-to-end tests use Playwright:

\`\`\`bash
npm run test:e2e
\`\`\`

E2E tests cover:
- Complete user workflows
- Authentication and navigation
- CRUD operations
- CSV import functionality

## Deployment

### Environment Variables

For production deployment, set these environment variables:

\`\`\`env
DATABASE_URL="postgresql://user:password@host:port/database"
NEXTAUTH_SECRET="your-production-secret"
NEXTAUTH_URL="https://your-domain.com"
\`\`\`

### Build and Deploy

\`\`\`bash
# Build the application
npm run build

# Start production server
npm run start
\`\`\`

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Support

For support and questions:
- Create an issue in the repository
- Check the documentation
- Review the test files for usage examples
