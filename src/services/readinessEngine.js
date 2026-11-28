export const normalizeWeights = (weights) => {
  const total = Object.values(weights).reduce((sum, value) => sum + value, 0)
  if (total === 100) return weights
  return Object.fromEntries(
    Object.entries(weights).map(([key, value]) => [key, Number(((value / total) * 100).toFixed(1))]),
  )
}

export function calculateReadiness(employee, weights = { experience: 40, performance: 40, tenure: 20 }) {
  if (!employee) return null

  const experience = employee.experienceYears == null
    ? null
    : Math.min(Math.max((employee.experienceYears / 15) * 100, 0), 100)
  const performance = employee.performanceScore == null
    ? null
    : Math.min(Math.max((employee.performanceScore / 5) * 100, 0), 100)
  const tenure = employee.tenureYears == null
    ? null
    : Math.min(Math.max((employee.tenureYears / 8) * 100, 0), 100)

  const criteria = { experience, performance, tenure }
  const available = Object.entries(criteria).filter(([, value]) => value != null)
  if (!available.length) return { total: null, criteria, band: 'Not available' }

  const availableWeight = available.reduce((sum, [key]) => sum + (weights[key] || 0), 0)
  const total = available.reduce(
    (sum, [key, value]) => sum + (value * ((weights[key] || 0) / (availableWeight || 1))),
    0,
  )

  const rounded = Math.round(total)
  const band = rounded >= 85 ? 'Ready now' : rounded >= 70 ? 'Ready soon' : 'Developing'
  return { total: rounded, criteria, band }
}
