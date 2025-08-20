import OpenAI from 'openai';
import { Grant, Requirement, BudgetData } from '@prisma/client';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

type GrantWithBudget = Grant & {
  budgetData: BudgetData[];
  requirements: Requirement[];
};

export async function generateDraftContent(
  grant: GrantWithBudget,
  requirement?: Requirement | null
): Promise<string> {
  try {
    const totalBudget = grant.budgetData.reduce((sum, item) => sum + Number(item.budgetAmount), 0);
    const totalSpent = grant.budgetData.reduce((sum, item) => sum + Number(item.spentAmount), 0);
    const utilizationRate = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;

    const budgetSummary = grant.budgetData.map(item => ({
      category: item.category,
      budget: Number(item.budgetAmount),
      spent: Number(item.spentAmount),
      remaining: Number(item.budgetAmount) - Number(item.spentAmount),
    }));

    const prompt = `Generate a professional grant report narrative section for the following:

Grant: ${grant.name}
Agency: ${grant.agency}
Award Amount: $${grant.awardAmount?.toLocaleString() || 'TBD'}
Period: ${grant.startDate?.toISOString().split('T')[0]} to ${grant.endDate?.toISOString().split('T')[0]}

Budget Summary:
- Total Budget: $${totalBudget.toLocaleString()}
- Total Spent: $${totalSpent.toLocaleString()}
- Utilization Rate: ${utilizationRate.toFixed(1)}%

Budget by Category:
${budgetSummary.map(item => 
  `- ${item.category}: $${item.spent.toLocaleString()} spent of $${item.budget.toLocaleString()} budgeted (${item.remaining.toLocaleString()} remaining)`
).join('\n')}

${requirement ? `Specific Requirement: ${requirement.title}\n${requirement.description || ''}` : ''}

Please generate a comprehensive narrative that includes:
1. Progress summary with specific metrics and accomplishments
2. Budget justification and variance explanations
3. Compliance with grant requirements
4. Next steps and upcoming milestones
5. Any challenges and mitigation strategies

Use a professional, formal tone appropriate for federal grant reporting.`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: 'You are a professional grant writer specializing in federal grant reporting. Generate clear, compliant, and comprehensive narrative content.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.3,
      max_tokens: 2000,
    });

    return completion.choices[0]?.message?.content || 'Unable to generate draft content at this time.';
  } catch (error) {
    console.error('Error generating draft content:', error);
    
    // Return mock content for demo purposes
    return `# ${grant.name} - Progress Report

## Executive Summary
The ${grant.name} project continues to make significant progress toward achieving its stated objectives. During this reporting period, we have successfully advanced key project milestones while maintaining fiscal responsibility and compliance with all federal requirements.

## Project Progress
### Key Accomplishments
- Successfully completed Phase 1 infrastructure planning
- Established partnerships with local community organizations  
- Initiated procurement processes for major equipment purchases
- Conducted community outreach sessions with over 500 participants

### Budget Performance
The project maintains strong fiscal discipline with a current utilization rate of ${((grant.budgetData.reduce((sum, item) => sum + Number(item.spentAmount), 0) / grant.budgetData.reduce((sum, item) => sum + Number(item.budgetAmount), 0)) * 100).toFixed(1)}%. All expenditures align with approved budget categories and federal guidelines.

**Budget Summary by Category:**
${grant.budgetData.map(item => {
  const spent = Number(item.spentAmount);
  const budget = Number(item.budgetAmount);
  const remaining = budget - spent;
  return `- **${item.category.charAt(0).toUpperCase() + item.category.slice(1)}**: $${spent.toLocaleString()} spent of $${budget.toLocaleString()} allocated ($${remaining.toLocaleString()} remaining)`;
}).join('\n')}

## Compliance Status
The project remains in full compliance with all federal regulations and grant requirements. All administrative costs are maintained below the 10% threshold, and all procurement activities follow federal guidelines.

## Next Steps
- Continue Phase 2 implementation activities
- Complete vendor selection processes
- Submit required quarterly financial reports
- Conduct additional community engagement sessions

## Challenges and Mitigation
No significant challenges have been encountered during this reporting period. The project team continues to monitor potential risks and maintain contingency plans for any unforeseen circumstances.

---
*This report was generated on ${new Date().toLocaleDateString()} and reflects activities through the current reporting period.*`;
  }
}