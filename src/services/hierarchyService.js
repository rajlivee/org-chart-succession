export function validateMove(employees, employeeId, newManagerId) {
  if (!employeeId || !newManagerId) return { valid: false, message: 'Choose a valid employee and manager.' }
  if (employeeId === newManagerId) return { valid: false, message: 'An employee cannot report to themselves.' }

  let cursor = employees.find((employee) => employee.id === newManagerId)
  const visited = new Set([employeeId])
  while (cursor) {
    if (visited.has(cursor.id)) return { valid: false, message: 'This move would create a reporting cycle.' }
    visited.add(cursor.id)
    cursor = employees.find((employee) => employee.id === cursor.managerId)
  }
  return { valid: true, message: 'Reporting line updated successfully.' }
}

export function getChildren(employees, managerId) {
  return employees.filter((employee) => employee.managerId === managerId)
}
