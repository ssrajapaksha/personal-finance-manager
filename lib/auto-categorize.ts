import { prisma } from "@/lib/prisma"

export async function applyCategorization(
  userId: string,
  transactionData: {
    description: string
    merchant?: string | null
  },
) {
  // Get user's rules
  const rules = await prisma.rule.findMany({
    where: { userId },
    include: { category: true },
  })

  // Apply rules to find matching category
  for (const rule of rules) {
    try {
      const pattern = new RegExp(rule.pattern, "i") // Case-insensitive regex
      const textToMatch = rule.matchField === "merchant" ? transactionData.merchant || "" : transactionData.description

      if (pattern.test(textToMatch)) {
        return rule.categoryId
      }
    } catch (error) {
      // Skip invalid regex patterns
      console.warn(`Invalid regex pattern in rule ${rule.id}: ${rule.pattern}`)
      continue
    }
  }

  return null // No matching rule found
}
