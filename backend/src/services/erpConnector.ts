// Mock ERP connector for Oracle, Workday, SAP, QuickBooks integration

export interface BudgetItem {
  category: string;
  budgetAmount: number;
  spentAmount: number;
  encumbered: number;
  recordId: string;
}

export interface ERPData {
  budgetData: BudgetItem[];
  lastSync: Date;
}

export interface SpendData {
  category: string;
  amount: number;
  date: Date;
  description: string;
  vendor?: string;
  recordId: string;
}

export async function importERPData(
  provider: string,
  grantId: string,
  dateRange?: string
): Promise<ERPData> {
  // Mock implementation - in real app, this would connect to actual ERP systems
  await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API call

  const mockData: ERPData = {
    budgetData: [
      {
        category: 'personnel',
        budgetAmount: 5000000,
        spentAmount: 1200000,
        encumbered: 500000,
        recordId: 'ERP-001',
      },
      {
        category: 'equipment',
        budgetAmount: 3000000,
        spentAmount: 800000,
        encumbered: 1000000,
        recordId: 'ERP-002',
      },
      {
        category: 'contractual',
        budgetAmount: 1500000,
        spentAmount: 400000,
        encumbered: 200000,
        recordId: 'ERP-003',
      },
      {
        category: 'travel',
        budgetAmount: 200000,
        spentAmount: 25000,
        encumbered: 15000,
        recordId: 'ERP-004',
      },
      {
        category: 'supplies',
        budgetAmount: 300000,
        spentAmount: 75000,
        encumbered: 50000,
        recordId: 'ERP-005',
      },
    ],
    lastSync: new Date(),
  };

  // Adjust data based on provider
  switch (provider.toLowerCase()) {
    case 'oracle':
      mockData.budgetData.forEach(item => {
        item.recordId = `ORA-${item.recordId}`;
      });
      break;
    case 'workday':
      mockData.budgetData.forEach(item => {
        item.recordId = `WD-${item.recordId}`;
      });
      break;
    case 'sap':
      mockData.budgetData.forEach(item => {
        item.recordId = `SAP-${item.recordId}`;
      });
      break;
    case 'quickbooks':
      mockData.budgetData.forEach(item => {
        item.recordId = `QB-${item.recordId}`;
      });
      break;
  }

  return mockData;
}

export async function getBudgetData(grantId: string): Promise<BudgetItem[]> {
  // Mock implementation
  await new Promise(resolve => setTimeout(resolve, 500));

  return [
    {
      category: 'personnel',
      budgetAmount: 5000000,
      spentAmount: 1200000,
      encumbered: 500000,
      recordId: 'BUDGET-001',
    },
    {
      category: 'equipment',
      budgetAmount: 3000000,
      spentAmount: 800000,
      encumbered: 1000000,
      recordId: 'BUDGET-002',
    },
    {
      category: 'contractual',
      budgetAmount: 1500000,
      spentAmount: 400000,
      encumbered: 200000,
      recordId: 'BUDGET-003',
    },
  ];
}

export async function getSpendData(
  grantId: string,
  startDate?: string,
  endDate?: string
): Promise<SpendData[]> {
  // Mock implementation
  await new Promise(resolve => setTimeout(resolve, 500));

  const baseDate = new Date();
  return [
    {
      category: 'personnel',
      amount: 150000,
      date: new Date(baseDate.getTime() - 30 * 24 * 60 * 60 * 1000),
      description: 'Monthly salaries and benefits',
      recordId: 'SPEND-001',
    },
    {
      category: 'equipment',
      amount: 25000,
      date: new Date(baseDate.getTime() - 15 * 24 * 60 * 60 * 1000),
      description: 'Network equipment purchase',
      vendor: 'TechCorp Inc.',
      recordId: 'SPEND-002',
    },
    {
      category: 'contractual',
      amount: 75000,
      date: new Date(baseDate.getTime() - 7 * 24 * 60 * 60 * 1000),
      description: 'Engineering services contract',
      vendor: 'Engineering Solutions LLC',
      recordId: 'SPEND-003',
    },
  ];
}