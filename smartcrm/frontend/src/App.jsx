import { useEffect, useMemo, useState } from 'react'
import { Activity, BarChart3, Bell, BriefcaseBusiness, ChevronDown, CircleHelp, Contact, LayoutDashboard, Menu, Plus, Search, Settings, Users, X, Trash2, Pencil, RefreshCw } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { api } from './api'

const emptyForm = { name: '', email: '', phone: '', company: '', source: 'Website', status: 'New', notes: '' }

function App() {
  const [page, setPage] = useState('Dashboard')
  const [stats, setStats] = useState(null)
  const [leads, setLeads] = useState([])
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [mobileNav, setMobileNav] = useState(false)

  async function loadData() {
    setLoading(true); setError('')
    try {
      const [s, l] = await Promise.all([api.stats(), api.leads(search)])
      setStats(s); setLeads(l)
    } catch (e) { setError(`${e.message}. Is the FastAPI backend and PostgreSQL database running?`) }
    finally { setLoading(false) }
  }
  useEffect(() => { loadData() }, [])
  useEffect(() => {
    const t = setTimeout(() => api.leads(search).then(setLeads).catch(e => setError(e.message)), 250)
    return () => clearTimeout(t)
  }, [search])

  function openCreate() { setEditing(null); setForm(emptyForm); setModal(true) }
  function openEdit(lead) {
    setEditing(lead.id)
    setForm({ name: lead.name, email: lead.email, phone: lead.phone, company: lead.company, source: lead.source, status: lead.status, notes: lead.notes })
    setModal(true)
  }
  async function saveLead(e) {
    e.preventDefault(); setError('')
    try {
      if (editing) await api.updateLead(editing, form)
      else await api.createLead(form)
      setModal(false); setForm(emptyForm); await loadData()
    } catch (e) { setError(e.message) }
  }
  async function removeLead(id) {
    if (!window.confirm('Delete this lead?')) return
    try { await api.deleteLead(id); await loadData() } catch (e) { setError(e.message) }
  }

  const chartData = useMemo(() => [
    { month: 'Jan', leads: 18 }, { month: 'Feb', leads: 26 }, { month: 'Mar', leads: 21 },
    { month: 'Apr', leads: 35 }, { month: 'May', leads: 30 }, { month: 'Jun', leads: 44 },
  ], [])
  const navItems = [
    { name: 'Dashboard', icon: LayoutDashboard }, { name: 'Leads', icon: Users },
    { name: 'Contacts', icon: Contact }, { name: 'Deals', icon: BriefcaseBusiness },
    { name: 'Activities', icon: Activity }, { name: 'Analytics', icon: BarChart3 },
  ]

  return <div className="app-shell">
    <aside className={`sidebar ${mobileNav ? 'open' : ''}`}>
      <div className="brand"><div className="brand-mark">S</div><span>SmartCRM</span><button className="mobile-close" onClick={() => setMobileNav(false)}><X size={18}/></button></div>
      <div className="workspace-label">WORKSPACE</div>
      <div className="workspace"><div className="workspace-avatar">AC</div><div><b>Acme Company</b><small>Free workspace</small></div><ChevronDown size={15}/></div>
      <div className="nav-label">MENU</div>
      {navItems.map(item => <button key={item.name} className={`nav-item ${page === item.name ? 'active' : ''}`} onClick={() => { setPage(item.name); setMobileNav(false) }}><item.icon size={18}/>{item.name}</button>)}
      <div className="sidebar-bottom">
        <button className="nav-item"><Settings size={18}/>Settings</button>
        <button className="nav-item"><CircleHelp size={18}/>Help & support</button>
        <div className="profile"><div className="profile-avatar">AK</div><div><b>Admin User</b><small>admin@smartcrm.com</small></div><MoreDots/></div>
      </div>
    </aside>

    <main className="main">
      <header className="topbar">
        <button className="icon-button mobile-menu" onClick={() => setMobileNav(true)}><Menu size={20}/></button>
        <div className="breadcrumb">Workspace <span>/</span> <b>{page}</b></div>
        <div className="top-actions"><button className="icon-button" title="Notifications"><Bell size={18}/></button><div className="top-divider"/><div className="top-user">AK</div></div>
      </header>
      <div className="content">
        {error && <div className="alert"><span>{error}</span><button onClick={() => setError('')}><X size={16}/></button></div>}
        {page === 'Dashboard' ? <Dashboard stats={stats} leads={leads} chartData={chartData} loading={loading} onLeads={() => setPage('Leads')} /> :
          page === 'Leads' ? <section>
            <div className="page-heading"><div><div className="eyebrow">CUSTOMER MANAGEMENT</div><h1>Leads</h1><p>Manage and track your potential customers.</p></div><button className="primary-button" onClick={openCreate}><Plus size={17}/> Add lead</button></div>
            <div className="toolbar"><div className="search-box"><Search size={17}/><input placeholder="Search name, email or company..." value={search} onChange={e => setSearch(e.target.value)}/></div><button className="secondary-button" onClick={loadData}><RefreshCw size={15}/> Refresh</button></div>
            <LeadTable leads={leads} onEdit={openEdit} onDelete={removeLead}/>
          </section> :
          <section><div className="page-heading"><div><div className="eyebrow">SMARTCRM WORKSPACE</div><h1>{page}</h1><p>This module is planned for the next development phase.</p></div></div><div className="placeholder"><div className="placeholder-icon"><BriefcaseBusiness size={25}/></div><h2>{page} module coming next</h2><p>The current starter includes a working Dashboard and Leads module connected to FastAPI and PostgreSQL.</p><button className="secondary-button" onClick={() => setPage('Leads')}>Go to Leads</button></div></section>}
      </div>
    </main>

    {modal && <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && setModal(false)}><form className="modal" onSubmit={saveLead}>
      <div className="modal-header"><div><h2>{editing ? 'Edit lead' : 'Add new lead'}</h2><p>Enter the contact details below.</p></div><button type="button" className="icon-button" onClick={() => setModal(false)}><X size={19}/></button></div>
      <div className="form-grid">
        <label>Full name *<input required minLength="2" value={form.name} onChange={e => setForm({...form, name:e.target.value})} placeholder="e.g. Rahul Sharma"/></label>
        <label>Email address *<input required type="email" value={form.email} onChange={e => setForm({...form, email:e.target.value})} placeholder="rahul@example.com"/></label>
        <label>Phone<input value={form.phone} onChange={e => setForm({...form, phone:e.target.value})} placeholder="+91 98765 43210"/></label>
        <label>Company<input value={form.company} onChange={e => setForm({...form, company:e.target.value})} placeholder="Company name"/></label>
        <label>Lead source<select value={form.source} onChange={e => setForm({...form, source:e.target.value})}><option>Website</option><option>Referral</option><option>Social Media</option><option>Phone</option><option>Email</option><option>Other</option></select></label>
        <label>Status<select value={form.status} onChange={e => setForm({...form, status:e.target.value})}>{['New','Contacted','Qualified','Proposal','Negotiation','Converted','Lost'].map(s => <option key={s}>{s}</option>)}</select></label>
        <label className="full-field">Notes<textarea rows="3" value={form.notes} onChange={e => setForm({...form, notes:e.target.value})} placeholder="Add useful context..."/></label>
      </div>
      <div className="modal-footer"><button type="button" className="secondary-button" onClick={() => setModal(false)}>Cancel</button><button className="primary-button" type="submit">{editing ? 'Save changes' : 'Create lead'}</button></div>
    </form></div>}
  </div>
}

function MoreDots() { return <span className="more-dots">•••</span> }

function Dashboard({ stats, leads, chartData, loading, onLeads }) {
  const cards = [
    { label:'Total leads', value: stats?.total_leads ?? '—', sub:'All recorded prospects', icon:Users, tone:'blue' },
    { label:'New leads', value: stats?.new_leads ?? '—', sub:'Awaiting first contact', icon:Contact, tone:'violet' },
    { label:'Qualified leads', value: stats?.qualified_leads ?? '—', sub:'Sales-ready prospects', icon:BarChart3, tone:'green' },
    { label:'Converted leads', value: stats?.converted_leads ?? '—', sub:'Marked as converted', icon:BriefcaseBusiness, tone:'orange' },
  ]
  return <section>
    <div className="page-heading"><div><div className="eyebrow">OVERVIEW</div><h1>Dashboard</h1><p>Welcome back! Here's what's happening with your sales pipeline.</p></div><button className="secondary-button" onClick={() => window.location.reload()}><RefreshCw size={15}/> Refresh data</button></div>
    <div className="stat-grid">{cards.map(c => <div className="stat-card" key={c.label}><div className="stat-top"><span>{c.label}</span><div className={`stat-icon ${c.tone}`}><c.icon size={18}/></div></div><strong>{c.value}</strong><small>{c.sub}</small></div>)}</div>
    <div className="dashboard-grid">
      <div className="panel chart-panel"><div className="panel-heading"><div><h3>Lead activity</h3><p>Illustrative monthly activity (sample chart)</p></div><span className="period-pill">Last 6 months</span></div><div className="chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={chartData} margin={{top:10,right:8,left:-20,bottom:0}}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf0f5"/><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill:'#8791a3',fontSize:12}}/><YAxis axisLine={false} tickLine={false} tick={{fill:'#8791a3',fontSize:12}}/><Tooltip/><Bar dataKey="leads" fill="#5965e8" radius={[5,5,0,0]} barSize={30}/></BarChart></ResponsiveContainer></div></div>
      <div className="panel source-panel"><div className="panel-heading"><div><h3>Quick insight</h3><p>Current database snapshot</p></div></div><div className="insight-number">{stats?.total_leads ?? 0}</div><div className="insight-caption">total leads stored in PostgreSQL</div><div className="insight-note"><Activity size={16}/> Metrics update from your live API data.</div></div>
    </div>
    <div className="panel recent-panel"><div className="panel-heading"><div><h3>Recent leads</h3><p>Latest records added to your CRM</p></div><button className="text-button" onClick={onLeads}>View all leads →</button></div><LeadTable leads={leads.slice(0,5)} compact/></div>
  </section>
}

function LeadTable({ leads, onEdit, onDelete, compact=false }) {
  return <div className="table-wrap"><table><thead><tr><th>NAME</th><th>COMPANY</th><th>EMAIL</th><th>STATUS</th>{!compact && <th>SOURCE</th>}{!compact && <th>ACTIONS</th>}</tr></thead><tbody>
    {leads.length ? leads.map(lead => <tr key={lead.id}><td><div className="lead-name"><div className="lead-avatar">{lead.name.split(' ').map(n=>n[0]).slice(0,2).join('').toUpperCase()}</div><div><b>{lead.name}</b><small>Lead #{lead.id}</small></div></div></td><td>{lead.company || '—'}</td><td>{lead.email}</td><td><span className={`status status-${lead.status.toLowerCase()}`}>{lead.status}</span></td>{!compact && <td>{lead.source}</td>}{!compact && <td><div className="row-actions"><button title="Edit" onClick={() => onEdit(lead)}><Pencil size={15}/></button><button title="Delete" onClick={() => onDelete(lead.id)}><Trash2 size={15}/></button></div></td>}</tr>) : <tr><td colSpan={compact ? 4 : 6} className="empty-state">No leads found. Add your first lead to get started.</td></tr>}
  </tbody></table></div>
}

export default App
