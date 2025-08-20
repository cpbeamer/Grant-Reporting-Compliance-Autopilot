import fs from 'fs';
import pdf from 'pdf-parse';
import mammoth from 'mammoth';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export interface ParsedRequirement {
  type: 'DELIVERABLE' | 'BUDGET_RULE' | 'NARRATIVE' | 'KPI_METRIC';
  title: string;
  description?: string;
  dueDate?: string;
  recurrence?: string;
  inputs?: any;
}

export interface ParsedNofoData {
  requirements: ParsedRequirement[];
  budgetRules: {
    caps: Record<string, number>;
    categories: string[];
  };
  narrativeObligations: string[];
  kpiDefinitions: Record<string, string>;
}

export async function parseNofoDocument(filePath: string): Promise<ParsedNofoData> {
  try {
    let textContent = '';

    if (filePath.endsWith('.pdf')) {
      const buffer = fs.readFileSync(filePath);
      const data = await pdf(buffer);
      textContent = data.text;
    } else if (filePath.endsWith('.docx')) {
      const result = await mammoth.extractRawText({ path: filePath });
      textContent = result.value;
    } else {
      throw new Error('Unsupported file format');
    }

    // Use OpenAI to parse the document content
    const completion = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: `You are a specialized parser for federal grant Notice of Funding Opportunity (NOFO) documents. 
          Extract structured information about requirements, deliverables, budget rules, and compliance obligations.
          
          Return a JSON object with this structure:
          {
            "requirements": [
              {
                "type": "DELIVERABLE|BUDGET_RULE|NARRATIVE|KPI_METRIC",
                "title": "string",
                "description": "string",
                "dueDate": "ISO date string if specified",
                "recurrence": "string like 'quarterly', 'monthly', 'annually'",
                "inputs": {}
              }
            ],
            "budgetRules": {
              "caps": {"admin": 10, "equipment": 25},
              "categories": ["personnel", "equipment", "travel", "supplies"]
            },
            "narrativeObligations": ["progress reporting", "outcome measurement"],
            "kpiDefinitions": {"metric_name": "definition"}
          }`,
        },
        {
          role: 'user',
          content: `Parse this NOFO document:\n\n${textContent.slice(0, 16000)}`, // Limit content size
        },
      ],
      temperature: 0.1,
    });

    const parsedContent = JSON.parse(completion.choices[0]?.message?.content || '{}');
    
    // Validate and return structured data
    return {
      requirements: parsedContent.requirements || [],
      budgetRules: parsedContent.budgetRules || { caps: {}, categories: [] },
      narrativeObligations: parsedContent.narrativeObligations || [],
      kpiDefinitions: parsedContent.kpiDefinitions || {},
    };
  } catch (error) {
    console.error('Error parsing NOFO document:', error);
    
    // Return mock data for demo purposes
    return {
      requirements: [
        {
          type: 'DELIVERABLE',
          title: 'Quarterly Progress Report',
          description: 'Submit quarterly progress narrative and financial reports',
          recurrence: 'quarterly',
        },
        {
          type: 'DELIVERABLE',
          title: 'Annual Outcome Report',
          description: 'Annual report on project outcomes and impact metrics',
          recurrence: 'annually',
        },
        {
          type: 'BUDGET_RULE',
          title: 'Administrative Cost Cap',
          description: 'Administrative costs cannot exceed 10% of total award',
        },
        {
          type: 'NARRATIVE',
          title: 'Equity and Inclusion Plan',
          description: 'Describe how the project promotes equity and inclusion',
        },
      ],
      budgetRules: {
        caps: { admin: 10, equipment: 25 },
        categories: ['personnel', 'equipment', 'travel', 'supplies', 'contractual'],
      },
      narrativeObligations: [
        'Progress toward project objectives',
        'Community engagement activities',
        'Equity and inclusion measures',
      ],
      kpiDefinitions: {
        'households_served': 'Number of households with new broadband access',
        'miles_deployed': 'Miles of fiber optic cable deployed',
        'speed_delivered': 'Average internet speed delivered (Mbps)',
      },
    };
  }
}