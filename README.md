# Grant Reporting & Compliance Autopilot

A comprehensive MVP web application for automating federal grant reporting, compliance tracking, and submission workflows.

## Features

- **NOFO Parsing**: AI-powered extraction of requirements from grant documents
- **Requirements Graph**: Structured visualization of deliverables and compliance obligations  
- **ERP Integration**: Mock connectors for Oracle, Workday, SAP, and QuickBooks
- **Automated Drafting**: AI-generated narrative content with ERP data integration
- **Evidence Management**: Request, upload, and track supporting documentation
- **Report Assembly**: Generate complete submission packages with compliance checking
- **Portal Submissions**: Mock integrations with Grants.gov, DOE, and DOT portals
- **Audit Trail**: Immutable logging of all user actions and system changes
- **RBAC**: Role-based access control for Grant Managers, Program Owners, Finance Leads, and Auditors

## Technology Stack

**Frontend:**
- Next.js 14 with TypeScript
- Tailwind CSS for styling
- React Hook Form for form management
- Heroicons for UI icons

**Backend:**
- Node.js with Fastify framework
- Prisma ORM with PostgreSQL
- JWT authentication with role-based access
- OpenAI integration for document parsing and content generation
- BullMQ for background job processing

**Database:**
- PostgreSQL with comprehensive schema for grants, requirements, deliverables, evidence, and audit logs

## Project Structure

```
├── frontend/           # Next.js React application
│   ├── app/           # App router pages
│   ├── components/    # Reusable UI components
│   └── styles/        # Global CSS and Tailwind config
├── backend/           # Node.js Fastify API
│   ├── src/
│   │   ├── routes/    # API route handlers
│   │   ├── services/  # Business logic services
│   │   ├── middleware/# Authentication and RBAC
│   │   └── schemas/   # Zod validation schemas
│   └── prisma/        # Database schema and migrations
└── README.md
```

## Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL database
- Redis (for background jobs)
- OpenAI API key (optional, for AI features)

### Installation

1. **Install dependencies:**
   ```bash
   npm install
   cd frontend && npm install
   cd ../backend && npm install
   ```

2. **Set up environment variables:**
   ```bash
   cd backend
   cp .env.example .env
   # Edit .env with your database URL and API keys
   ```

3. **Initialize database:**
   ```bash
   cd backend
   npx prisma generate
   npx prisma db push
   npm run db:seed
   ```

4. **Start development servers:**
   ```bash
   # From project root
   npm run dev
   ```

   This starts:
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:3001

### Demo Data

The seed script creates a complete demo environment:

**Demo Users:**
- Grant Manager: `manager@broadbandcorp.gov` / `password123`
- Program Owner: `program@broadbandcorp.gov` / `password123`  
- Finance Lead: `finance@broadbandcorp.gov` / `password123`

**Demo Grant:**
- ARP Broadband Expansion 2023 ($10M award)
- 4 requirements with different types
- 3 deliverables in various stages
- Budget data showing $2.5M spent of $10M
- Evidence requests and uploaded documents
- Completed filing submission

## API Documentation

### Core Endpoints

**Authentication:**
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `GET /api/auth/me` - Current user profile

**Grants:**
- `GET /api/grants` - List all grants
- `POST /api/grants` - Create new grant
- `GET /api/grants/:id` - Get grant details
- `GET /api/grants/:id/dashboard` - Grant dashboard data

**NOFO Processing:**
- `POST /api/nofo/upload` - Upload NOFO document
- `POST /api/nofo/parse` - Parse requirements from document

**ERP Integration:**
- `POST /api/erp/import` - Import budget data from ERP
- `GET /api/erp/budget/:grantId` - Get budget summary
- `GET /api/erp/spend/:grantId` - Get spending data

**Deliverables:**
- `POST /api/deliverables/draft` - Generate AI draft content
- `GET /api/deliverables/:grantId` - List deliverables
- `PUT /api/deliverables/:id` - Update deliverable

**Evidence:**
- `POST /api/evidence/request` - Request evidence
- `POST /api/evidence/:id/upload` - Upload evidence file
- `PUT /api/evidence/:id/review` - Approve/reject evidence

**Filings:**
- `POST /api/filings/generate` - Generate report package
- `POST /api/filings/submit` - Submit to grant portal
- `GET /api/filings/:id` - Get filing details

**Audit:**
- `GET /api/audit` - Get audit logs
- `GET /api/audit/grant/:grantId` - Grant-specific audit trail
- `GET /api/audit/export/:grantId` - Export audit package

## Development

### Database Migrations
```bash
cd backend
npx prisma migrate dev
npx prisma generate
```

### Running Tests
```bash
npm run test
```

### Code Quality
```bash
npm run lint
npm run type-check
```

## Production Deployment

### Build
```bash
npm run build
```

### Environment Setup
- Configure production database URL
- Set JWT secrets
- Configure Redis for job queue
- Set up file storage (AWS S3, etc.)
- Configure SMTP for email notifications

### Security Considerations
- Enable HTTPS in production
- Use secure session cookies
- Implement rate limiting
- Regular security audits
- Secure file upload handling

## Architecture Decisions

### Database Design
- Normalized schema with proper foreign key relationships
- Audit logging with immutable append-only structure
- Flexible JSON fields for dynamic requirement data

### Authentication & Authorization
- JWT-based stateless authentication
- Role-based access control with middleware
- Organization-level data isolation

### File Processing
- Async document parsing with job queues
- Cloud storage integration for scalability
- Virus scanning for uploaded files

### AI Integration
- OpenAI GPT-4 for document parsing and content generation
- Fallback mock data for development/demo
- Structured prompts for consistent outputs

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Submit a pull request

## License

This project is licensed under the MIT License.