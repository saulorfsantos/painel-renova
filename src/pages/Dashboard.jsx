import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, RefreshCw, LogOut, Users, Calendar, Clock, CheckCircle, AlertCircle } from 'lucide-react'
import { fetchStats } from '../lib/airtable'
import { logout } from '../lib/auth'
import { STATUS_CONFIG, totalScore } from '../lib/status'
import StatusBadge from '../components/StatusBadge'

const ALL_STATUSES = Object.keys(STATUS_CONFIG)

const KPI_CONFIG = [
  { label: 'Total', key: 'total', icon: Users, bg: 'bg-moss/10', iconColor: 'text-moss' },
  { label: 'Consultas', key: 'consultaAgendada', icon: Calendar, bg: 'bg-blue-50', iconColor: 'text-blue-600' },
  { label: 'Aguard. Plano', key: 'aguardandoPlano', icon: Clock, bg: 'bg-gold/15', iconColor: 'text-amber-700' },
  { label: 'Concluídos', key: 'concluido', icon: CheckCircle, bg: 'bg-moss/10', iconColor: 'text-moss-light' },
  { label: 'Sem Resposta', key: 'semResposta', icon: AlertCircle, bg: 'bg-destructive/10', iconColor: 'text-destructive' },
]

function formatDate(dateStr) {
  if (!dateStr) return '—'
  try {
    return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' }).format(new Date(dateStr))
  } catch {
    return dateStr
  }
}

export default function Dashboard() {
  const navigate = useNavigate()
  const [patients, setPatients] = useState([])
  const [counts, setCounts] = useState({})
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [trilhaFilter, setTrilhaFilter] = useState('all')

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const { counts: c, patients: p } = await fetchStats()
      setCounts(c)
      setPatients(p)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  function handleLogout() {
    logout()
    navigate('/')
  }

  const filtered = patients.filter(p => {
    const q = search.toLowerCase()
    const matchSearch = !q || (p['Nome'] || '').toLowerCase().includes(q) || (p['Telefone'] || '').includes(q)
    const matchStatus = statusFilter === 'all' || p['Status'] === statusFilter
    const matchTrilha = trilhaFilter === 'all' || p['Trilha'] === trilhaFilter
    return matchSearch && matchStatus && matchTrilha
  })

  return (
    <div className="min-h-screen bg-cream">
      {/* Header */}
      <header className="bg-white border-b border-border sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-moss rounded-lg flex items-center justify-center text-sm">🌿</div>
            <div>
              <p className="text-sm font-semibold text-foreground leading-tight">Renova</p>
              <p className="text-xs text-muted-fg leading-tight">Espaço Integrativo</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={load}
              className="p-2 rounded-lg hover:bg-muted text-muted-fg hover:text-foreground transition-colors"
              title="Atualizar"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={handleLogout}
              className="p-2 rounded-lg hover:bg-muted text-muted-fg hover:text-foreground transition-colors"
              title="Sair"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-6">
        {/* KPIs */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-6">
          {KPI_CONFIG.map(k => (
            <div key={k.key} className="bg-white rounded-xl border border-border p-3">
              <div className={`w-8 h-8 rounded-lg ${k.bg} flex items-center justify-center mb-2`}>
                <k.icon className={`w-4 h-4 ${k.iconColor}`} />
              </div>
              <p className="text-2xl font-bold text-foreground">{counts[k.key] ?? '—'}</p>
              <p className="text-xs text-muted-fg mt-0.5">{k.label}</p>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl border border-border p-3 mb-4 flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-fg" />
            <input
              type="text"
              placeholder="Buscar por nome ou telefone…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm bg-cream rounded-lg border border-border outline-none focus:border-moss text-foreground placeholder:text-muted-fg"
            />
          </div>
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="px-3 py-2 text-sm bg-cream rounded-lg border border-border outline-none focus:border-moss text-foreground"
          >
            <option value="all">Todos os status</option>
            {ALL_STATUSES.map(s => (
              <option key={s} value={s}>{STATUS_CONFIG[s].label}</option>
            ))}
          </select>
          <select
            value={trilhaFilter}
            onChange={e => setTrilhaFilter(e.target.value)}
            className="px-3 py-2 text-sm bg-cream rounded-lg border border-border outline-none focus:border-moss text-foreground"
          >
            <option value="all">Todas as trilhas</option>
            <option value="Consulta">Consulta</option>
            <option value="Acompanhamento Terapêutico">Acompanhamento</option>
          </select>
        </div>

        {/* Patient count */}
        <p className="text-xs text-muted-fg mb-3 px-1">
          {loading ? 'Carregando…' : `${filtered.length} paciente${filtered.length !== 1 ? 's' : ''}`}
        </p>

        {/* Patient cards */}
        {loading ? (
          <div className="grid gap-3">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white rounded-xl border border-border p-4 animate-pulse">
                <div className="flex justify-between items-start">
                  <div className="space-y-2">
                    <div className="h-4 w-36 bg-muted rounded" />
                    <div className="h-3 w-24 bg-muted rounded" />
                  </div>
                  <div className="h-6 w-24 bg-muted rounded-full" />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-muted-fg">
            <Users className="w-10 h-10 mx-auto mb-3 opacity-40" />
            <p className="text-sm">Nenhum paciente encontrado</p>
          </div>
        ) : (
          <div className="grid gap-3">
            {filtered.map(patient => {
              const score = totalScore(patient)
              return (
                <button
                  key={patient.id}
                  onClick={() => navigate(`/paciente/${patient.id}`)}
                  className="bg-white rounded-xl border border-border p-4 text-left hover:border-moss/40 hover:shadow-sm transition-all w-full"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      {/* Avatar */}
                      <div className="w-10 h-10 rounded-full bg-moss/10 flex items-center justify-center text-moss font-semibold text-sm shrink-0">
                        {(patient['Nome'] || '?').charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-foreground text-sm truncate">
                          {patient['Nome'] || 'Sem nome'}
                        </p>
                        <p className="text-xs text-muted-fg mt-0.5">{patient['Telefone'] || '—'}</p>
                        <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                          {patient['Trilha'] && (
                            <span className="text-xs text-muted-fg bg-muted px-2 py-0.5 rounded-full">
                              {patient['Trilha'] === 'Acompanhamento Terapêutico' ? 'Acomp.' : patient['Trilha']}
                            </span>
                          )}
                          {score > 0 && (
                            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${score >= 30 ? 'bg-destructive/10 text-destructive' : score >= 15 ? 'bg-orange-100 text-orange-700' : 'bg-gold/15 text-amber-700'}`}>
                              Score {score}
                            </span>
                          )}
                          <span className="text-xs text-muted-fg">
                            {formatDate(patient['Criado Em'])}
                          </span>
                        </div>
                      </div>
                    </div>
                    <StatusBadge status={patient['Status']} small />
                  </div>
                  {patient['Queixas'] && (
                    <p className="text-xs text-muted-fg mt-2.5 line-clamp-1 pl-13">
                      {patient['Queixas']}
                    </p>
                  )}
                </button>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}
