import { useMemo, useState } from 'react'
import employeeData from './data/employees.json'
import { calculateReadiness } from './services/readinessEngine'
import { getChildren, validateMove } from './services/hierarchyService'
import './App.css'

const initials = (name) => name.split(' ').map((part) => part[0]).join('')

function Icon({ name, size = 18 }) {
  const paths = {
    chart: <><circle cx="12" cy="5" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="19" r="2"/><path d="M12 7v5M12 12H5v5M12 12h7v5"/></>,
    people: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></>,
    settings: <><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06-1.42 1.42-.06-.06a1.7 1.7 0 0 0-1.88-.34A1.7 1.7 0 0 0 15.4 19.52V20h-2v-.48a1.7 1.7 0 0 0-1.04-1.56 1.7 1.7 0 0 0-1.88.34l-.06.06-1.42-1.42.06-.06A1.7 1.7 0 0 0 9.3 15a1.7 1.7 0 0 0-1.56-1.04H7.3v-2h.44A1.7 1.7 0 0 0 9.3 10.92a1.7 1.7 0 0 0-.34-1.88l-.06-.06L10.32 7.56l.06.06a1.7 1.7 0 0 0 1.88.34A1.7 1.7 0 0 0 13.3 6.4V5.9h2v.5a1.7 1.7 0 0 0 1.04 1.56 1.7 1.7 0 0 0 1.88-.34l.06-.06 1.42 1.42-.06.06a1.7 1.7 0 0 0-.34 1.88 1.7 1.7 0 0 0 1.56 1.04h.44v2h-.44A1.7 1.7 0 0 0 19.4 15z"/></>,
    search: <><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></>,
    reset: <><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0"/></>,
  }
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}

function OrgNode({ employee, employees, selectedId, onSelect, onDragStart, onDrop }) {
  const children = getChildren(employees, employee.id)
  return (
    <div className="org-node">
      <div
        className={`employee-card ${selectedId === employee.id ? 'selected' : ''}`}
        draggable
        onDragStart={(event) => onDragStart(event, employee.id)}
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => onDrop(event, employee.id)}
        onClick={() => onSelect(employee)}
        role="button"
        tabIndex="0"
      >
        <div className="avatar">{initials(employee.name)}</div>
        <div className="employee-copy">
          <strong>{employee.name}</strong>
          <span>{employee.title}</span>
          <small>{employee.department}</small>
        </div>
        <span className="drag-dots" title="Drag to re-parent">⠿</span>
      </div>
      {children.length > 0 && (
        <div className="org-children">
          {children.map((child) => (
            <OrgNode key={child.id} employee={child} employees={employees} selectedId={selectedId} onSelect={onSelect} onDragStart={onDragStart} onDrop={onDrop} />
          ))}
        </div>
      )}
    </div>
  )
}

function App() {
  const [employees, setEmployees] = useState(employeeData.employees)
  const [selectedRoleId, setSelectedRoleId] = useState(employeeData.roles[0].id)
  const [selectedEmployee, setSelectedEmployee] = useState(employeeData.employees[0])
  const [weights, setWeights] = useState({ experience: 40, performance: 40, tenure: 20 })
  const [zoom, setZoom] = useState(0.82)
  const [notice, setNotice] = useState('')
  const [draggedId, setDraggedId] = useState(null)

  const selectedRole = employeeData.roles.find((role) => role.id === selectedRoleId)
  const incumbent = employees.find((employee) => employee.id === selectedRole.incumbentId)
  const candidates = useMemo(() => employees
    .filter((employee) => employee.id !== selectedRole.incumbentId)
    .map((employee) => ({ ...employee, readiness: calculateReadiness(employee, weights) }))
    .sort((a, b) => (b.readiness.total || 0) - (a.readiness.total || 0))
    .slice(0, 5), [employees, selectedRole, weights])

  const weightTotal = Object.values(weights).reduce((sum, value) => sum + value, 0)
  const updateWeight = (key, value) => setWeights((current) => ({ ...current, [key]: Number(value) }))

  const onDrop = (event, managerId) => {
    event.preventDefault()
    if (!draggedId) return
    const result = validateMove(employees, draggedId, managerId)
    setNotice(result.message)
    if (result.valid) {
      setEmployees((current) => current.map((employee) =>
        employee.id === draggedId ? { ...employee, managerId } : employee,
      ))
    }
    setDraggedId(null)
  }

  const resetHierarchy = () => {
    setEmployees(employeeData.employees.map((employee) => ({ ...employee })))
    setNotice('Original hierarchy restored.')
  }

  const roots = employees.filter((employee) => employee.managerId === null)

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><span className="brand-mark"><Icon name="chart" size={20}/></span><span>OrgFlow</span></div>
        <nav>
          <button className="nav-item active"><Icon name="chart"/><span>Organization</span></button>
          <button className="nav-item"><Icon name="people"/><span>Succession</span></button>
          <button className="nav-item"><Icon name="settings"/><span>Settings</span></button>
        </nav>
        <div className="sidebar-user">
          <div className="avatar small">AR</div>
          <div><strong>Alex Rivera</strong><span>HR Admin</span></div>
        </div>
      </aside>

      <main className="workspace">
        <header className="topbar">
          <div>
            <div className="breadcrumbs">People <span>/</span> Organization</div>
            <h1>Organization Chart</h1>
          </div>
          <div className="top-actions">
            <button className="icon-button" aria-label="Notifications"><Icon name="bell"/></button>
            <button className="primary-button" onClick={resetHierarchy}><Icon name="reset" size={16}/> Reset chart</button>
          </div>
        </header>

        <div className="content-grid">
          <section className="chart-card">
            <div className="chart-toolbar">
              <div className="search-box"><Icon name="search" size={16}/><input aria-label="Search employees" placeholder="Search employee"/></div>
              <div className="zoom-controls">
                <button aria-label="Zoom out" onClick={() => setZoom((value) => Math.max(0.55, value - 0.1))}>−</button>
                <span>{Math.round(zoom * 100)}%</span>
                <button aria-label="Zoom in" onClick={() => setZoom((value) => Math.min(1.25, value + 0.1))}>+</button>
              </div>
              <button className="fit-button" onClick={() => setZoom(0.82)}>Fit</button>
            </div>

            {notice && <div className="notice">{notice}<button onClick={() => setNotice('')} aria-label="Dismiss">×</button></div>}

            <div className="chart-viewport">
              <div className="org-chart" style={{ transform: `scale(${zoom})` }}>
                {roots.length ? roots.map((root) => (
                  <OrgNode
                    key={root.id}
                    employee={root}
                    employees={employees}
                    selectedId={selectedEmployee.id}
                    onSelect={setSelectedEmployee}
                    onDragStart={(event, id) => { setDraggedId(id); event.dataTransfer.effectAllowed = 'move' }}
                    onDrop={onDrop}
                  />
                )) : <p>No reporting hierarchy found.</p>}
              </div>
            </div>
          </section>

          <aside className="right-panel">
            <div className="panel-heading">
              <div><span className="eyebrow">Succession planning</span><h2>{selectedRole.title}</h2></div>
              <button className="dots-button" aria-label="More options">•••</button>
            </div>
            <div className="incumbent">
              <div className="avatar">{initials(incumbent?.name || '')}</div>
              <div><span>Current incumbent</span><strong>{incumbent?.name}</strong></div>
            </div>

            <label className="role-select">
              <span>Role</span>
              <select value={selectedRoleId} onChange={(event) => setSelectedRoleId(event.target.value)}>
                {employeeData.roles.map((role) => <option value={role.id} key={role.id}>{role.title}</option>)}
              </select>
            </label>

            <div className="candidate-header"><h3>Potential successors</h3><span>{candidates.length} candidates</span></div>
            <div className="candidate-list">
              {candidates.map((candidate, index) => (
                <button className="candidate-card" key={candidate.id} onClick={() => setSelectedEmployee(candidate)}>
                  <span className="rank">{index + 1}</span>
                  <div className="avatar">{initials(candidate.name)}</div>
                  <div className="candidate-name"><strong>{candidate.name}</strong><span>{candidate.title}</span></div>
                  <div className="readiness">
                    <strong>{candidate.readiness.total ?? '—'}%</strong>
                    <span>{candidate.readiness.band}</span>
                  </div>
                </button>
              ))}
            </div>

            <div className="weights">
              <div className="weights-heading"><h3>Readiness weights</h3><span className={weightTotal === 100 ? 'valid' : 'invalid'}>{weightTotal}%</span></div>
              {[
                ['experience', 'Experience'],
                ['performance', 'Performance'],
                ['tenure', 'Tenure'],
              ].map(([key, label]) => (
                <label className="weight-row" key={key}>
                  <div><span>{label}</span><strong>{weights[key]}%</strong></div>
                  <input type="range" min="0" max="100" value={weights[key]} onChange={(event) => updateWeight(key, event.target.value)} />
                </label>
              ))}
              {weightTotal !== 100 && <p className="weight-warning">Weights should total 100% for a balanced score.</p>}
            </div>
          </aside>
        </div>
      </main>
    </div>
  )
}

export default App
