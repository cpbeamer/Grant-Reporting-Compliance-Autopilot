import { PrismaClient, UserRole } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create organization
  const organization = await prisma.organization.upsert({
    where: { domain: 'broadbandcorp.gov' },
    update: {},
    create: {
      name: 'Municipal Broadband Corporation',
      domain: 'broadbandcorp.gov',
    },
  });

  // Create users
  const grantManager = await prisma.user.upsert({
    where: { email: 'manager@broadbandcorp.gov' },
    update: {},
    create: {
      email: 'manager@broadbandcorp.gov',
      passwordHash: await bcrypt.hash('password123', 12),
      firstName: 'Sarah',
      lastName: 'Johnson',
      role: UserRole.GRANT_MANAGER,
      organizationId: organization.id,
    },
  });

  const programOwner = await prisma.user.upsert({
    where: { email: 'program@broadbandcorp.gov' },
    update: {},
    create: {
      email: 'program@broadbandcorp.gov',
      passwordHash: await bcrypt.hash('password123', 12),
      firstName: 'Michael',
      lastName: 'Chen',
      role: UserRole.PROGRAM_OWNER,
      organizationId: organization.id,
    },
  });

  const financeLead = await prisma.user.upsert({
    where: { email: 'finance@broadbandcorp.gov' },
    update: {},
    create: {
      email: 'finance@broadbandcorp.gov',
      passwordHash: await bcrypt.hash('password123', 12),
      firstName: 'Lisa',
      lastName: 'Rodriguez',
      role: UserRole.FINANCE_LEAD,
      organizationId: organization.id,
    },
  });

  // Create ARP Broadband Grant
  const grant = await prisma.grant.upsert({
    where: { id: 'arp-broadband-2023' },
    update: {},
    create: {
      id: 'arp-broadband-2023',
      name: 'ARP Broadband Expansion 2023',
      agency: 'Department of Treasury',
      awardNumber: 'ARP-BB-2023-001',
      awardAmount: 10000000,
      startDate: new Date('2023-01-01'),
      endDate: new Date('2024-12-31'),
      organizationId: organization.id,
      status: 'active',
    },
  });

  // Create requirements
  const requirements = await Promise.all([
    prisma.requirement.upsert({
      where: { id: 'req-quarterly-progress' },
      update: {},
      create: {
        id: 'req-quarterly-progress',
        grantId: grant.id,
        type: 'DELIVERABLE',
        title: 'Quarterly Progress Report',
        description: 'Submit quarterly narrative and financial progress reports',
        recurrence: 'quarterly',
        status: 'PENDING',
      },
    }),
    prisma.requirement.upsert({
      where: { id: 'req-monthly-financial' },
      update: {},
      create: {
        id: 'req-monthly-financial',
        grantId: grant.id,
        type: 'DELIVERABLE',
        title: 'Monthly Financial Report',
        description: 'Submit monthly financial expenditure reports',
        recurrence: 'monthly',
        status: 'PENDING',
      },
    }),
    prisma.requirement.upsert({
      where: { id: 'req-procurement-plan' },
      update: {},
      create: {
        id: 'req-procurement-plan',
        grantId: grant.id,
        type: 'DELIVERABLE',
        title: 'Procurement Plan',
        description: 'Submit detailed procurement and vendor selection plan',
        status: 'PENDING',
      },
    }),
    prisma.requirement.upsert({
      where: { id: 'req-admin-cap' },
      update: {},
      create: {
        id: 'req-admin-cap',
        grantId: grant.id,
        type: 'BUDGET_RULE',
        title: 'Administrative Cost Cap',
        description: 'Administrative costs cannot exceed 10% of total award amount',
        status: 'PENDING',
      },
    }),
  ]);

  // Create deliverables
  const deliverables = await Promise.all([
    prisma.deliverable.upsert({
      where: { id: 'del-q1-progress' },
      update: {},
      create: {
        id: 'del-q1-progress',
        grantId: grant.id,
        requirementId: 'req-quarterly-progress',
        title: 'Q1 2024 Progress Report',
        description: 'First quarter progress narrative and financial report',
        dueDate: new Date('2024-04-15'),
        format: 'PDF',
        status: 'DRAFT',
      },
    }),
    prisma.deliverable.upsert({
      where: { id: 'del-march-financial' },
      update: {},
      create: {
        id: 'del-march-financial',
        grantId: grant.id,
        requirementId: 'req-monthly-financial',
        title: 'March 2024 Financial Report',
        description: 'Monthly financial expenditure report for March 2024',
        dueDate: new Date('2024-04-10'),
        format: 'Excel',
        status: 'COMPLETED',
      },
    }),
    prisma.deliverable.upsert({
      where: { id: 'del-procurement-plan' },
      update: {},
      create: {
        id: 'del-procurement-plan',
        grantId: grant.id,
        requirementId: 'req-procurement-plan',
        title: 'Vendor Procurement Plan',
        description: 'Comprehensive plan for selecting broadband infrastructure vendors',
        dueDate: new Date('2024-03-31'),
        format: 'Word',
        status: 'REVIEW',
      },
    }),
  ]);

  // Create budget data
  const budgetData = await Promise.all([
    prisma.budgetData.upsert({
      where: { grantId_category: { grantId: grant.id, category: 'personnel' } },
      update: {},
      create: {
        grantId: grant.id,
        category: 'personnel',
        budgetAmount: 5000000,
        spentAmount: 1200000,
        encumbered: 500000,
        erpSource: 'Oracle',
        erpRecordId: 'ORA-PERS-001',
      },
    }),
    prisma.budgetData.upsert({
      where: { grantId_category: { grantId: grant.id, category: 'equipment' } },
      update: {},
      create: {
        grantId: grant.id,
        category: 'equipment',
        budgetAmount: 3000000,
        spentAmount: 800000,
        encumbered: 1000000,
        erpSource: 'Oracle',
        erpRecordId: 'ORA-EQUIP-001',
      },
    }),
    prisma.budgetData.upsert({
      where: { grantId_category: { grantId: grant.id, category: 'contractual' } },
      update: {},
      create: {
        grantId: grant.id,
        category: 'contractual',
        budgetAmount: 1500000,
        spentAmount: 400000,
        encumbered: 200000,
        erpSource: 'Oracle',
        erpRecordId: 'ORA-CONT-001',
      },
    }),
    prisma.budgetData.upsert({
      where: { grantId_category: { grantId: grant.id, category: 'administrative' } },
      update: {},
      create: {
        grantId: grant.id,
        category: 'administrative',
        budgetAmount: 500000,
        spentAmount: 125000,
        encumbered: 75000,
        erpSource: 'Oracle',
        erpRecordId: 'ORA-ADMIN-001',
      },
    }),
  ]);

  // Create evidence requests
  const evidences = await Promise.all([
    prisma.evidence.upsert({
      where: { id: 'ev-vendor-invoice' },
      update: {},
      create: {
        id: 'ev-vendor-invoice',
        grantId: grant.id,
        deliverableId: 'del-procurement-plan',
        title: 'Vendor Invoice for Broadband Equipment',
        description: 'Invoice for $25,000 fiber optic equipment purchase from TechCorp',
        status: 'UPLOADED',
        requestedBy: grantManager.id,
        uploadedBy: programOwner.id,
        fileName: 'techcorp-invoice-001.pdf',
        filePath: 'evidence/techcorp-invoice-001.pdf',
        fileSize: 245760,
        mimeType: 'application/pdf',
        uploadedDate: new Date(),
      },
    }),
    prisma.evidence.upsert({
      where: { id: 'ev-procurement-docs' },
      update: {},
      create: {
        id: 'ev-procurement-docs',
        grantId: grant.id,
        deliverableId: 'del-procurement-plan',
        title: 'Procurement Documentation',
        description: 'Vendor selection criteria and evaluation matrix',
        status: 'REQUESTED',
        requestedBy: grantManager.id,
      },
    }),
  ]);

  // Create filing
  const filing = await prisma.filing.upsert({
    where: { id: 'filing-q1-2024' },
    update: {},
    create: {
      id: 'filing-q1-2024',
      grantId: grant.id,
      deliverableId: 'del-q1-progress',
      title: 'Q1 2024 Quarterly Report Submission',
      description: 'Complete quarterly report package with narrative, budget, and evidence',
      portal: 'grants.gov',
      status: 'SUBMITTED',
      submissionId: 'GRANTS-2024-Q1-BB-001',
      artifactIds: ['NARRATIVE-001', 'BUDGET-001', 'EVIDENCE-001'],
      submittedDate: new Date('2024-04-14'),
      responseData: {
        submissionId: 'GRANTS-2024-Q1-BB-001',
        status: 'ACCEPTED',
        message: 'Submission successfully received by Grants.gov',
        timestamp: new Date('2024-04-14'),
      },
    },
  });

  // Create audit logs
  await Promise.all([
    prisma.auditLog.create({
      data: {
        userId: grantManager.id,
        action: 'CREATE',
        resource: 'grant',
        resourceId: grant.id,
        details: { grantName: grant.name },
        ipAddress: '192.168.1.100',
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
    }),
    prisma.auditLog.create({
      data: {
        userId: programOwner.id,
        action: 'UPLOAD',
        resource: 'evidence',
        resourceId: 'ev-vendor-invoice',
        details: { fileName: 'techcorp-invoice-001.pdf' },
        ipAddress: '192.168.1.101',
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
    }),
    prisma.auditLog.create({
      data: {
        userId: grantManager.id,
        action: 'SUBMIT',
        resource: 'filing',
        resourceId: filing.id,
        details: { 
          portal: 'grants.gov',
          submissionId: 'GRANTS-2024-Q1-BB-001',
          status: 'ACCEPTED',
        },
        ipAddress: '192.168.1.100',
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
    }),
  ]);

  console.log('✅ Database seeded successfully!');
  console.log('\nDemo Users:');
  console.log('Grant Manager: manager@broadbandcorp.gov / password123');
  console.log('Program Owner: program@broadbandcorp.gov / password123');
  console.log('Finance Lead: finance@broadbandcorp.gov / password123');
  console.log('\nDemo Grant: ARP Broadband Expansion 2023');
  console.log('- 3 deliverables with different statuses');
  console.log('- Budget data showing $2.5M spent of $10M budget');
  console.log('- Evidence requests and uploads');
  console.log('- One successful filing submission');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });