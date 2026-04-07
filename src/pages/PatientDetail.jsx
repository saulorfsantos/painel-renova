import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Phone, Mail, User, Weight, Ruler, MessageSquare, FileText, AlertTriangle, Edit2, Check, X } from 'lucide-react'
import { fetchPatient, updatePatient } from '../lib/airtable'
import { SCORE_CATEGORIES, STATUS_CONFIG, getScoreColor, getScoreBarColor, totalScore } from '../lib/status'
import StatusBadge from '../components/StatusBadge'

const ALL_STATUSES = Object.keys(STATUS_CONFIG)

function InfoRow({ icon: Icon, label, value }) {
  if (!value) return null
  return (
    <div className="flex items-start gap-3">
      <div className="w-8 h-8 rounded-lg bg-cream flex items-center justify-center shrink-0 mt-0.5">
        <Icon className="w-4 h-4 text-muted-fg" />
      </div>
      <div>
        <p className="text-xs text-muted-fg">{label}</p>
        <p className="text-sm font-medium text-foreground">{value}</p>
      </div>
    </div>
  )
}

function ScoreBar({ score }) {
  const n = parseInt(score)
  if (isNaN(n)) return null
  const pct = (n / 4) * 100
  return (
    <div className="flex items-center gap-2 flex-1">
      <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
        <div className={`h-full rounded-full ${getScoreBarColor(score)}`} style={{ width: `${pct}%` }} />
      </div>
      <span className={`text-xs font-bold px-1.5 py-0.5 rounded ${getScoreColor(score)}`}>{n}</span>
    </div>
  )
}

export default function PatientDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [patient, setPatient] = useState(null)
  const [loading, setLoading] = useState(true)
  const [savingStatus, setSavingStatus] = useState(false)
  const [editStatus, setEditStatus] = useState(false)
  const [newStatus, setNewStatus] = useState('')

  useEffect(() => {
    fetchPatient(id)
      .then(p => { setPatient(p); setNewStatus(p['Status'] || '') })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [id])

  async function handleSaveStatus() {
    if (!newStatus || newStatus === patient['Status']) { setEditStatus(false); return }
    setSavingStatus(true)
    try {
      const updated = await updatePatient(id, { Status: newStatus })
      setPatient(updated)
      setEditStatus(false)
    } catch (e) {
      console.error(e)
    } finally {
      setSavingStatus(false)
    }
  }

  if (loading) return (
    <div className="min-h-screen bg-cream flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-moss border-t-transparent rounded-full animate-spin" />
    </div>
  )

  if (!patient) return (
    <div className="min-h-screen bg-cream flex items-center justify-center text-muted-fg">
      Paciente não encontrado
    </div>
  )

  const score = totalScore(patient)
  const hasScores = SCORE_CATEGORIES.some(c => patient[c.key] !== undefined && patient[c.key] !== '')

  return (
    <div className="min-h-screen bg-cream">
      {/* Header */}
      <header className="bg-white border-b border-border sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="p-2 rounded-lg hover:bg-muted text-muted-fg hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-foreground truncate">{patient['Nome'] || 'Paciente'}</p>
            <p className="text-xs text-muted-fg">{patient['Telefone'] || '—'}</p>
          </div>
          <StatusBadge status={patient['Status']} small />
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6 space-y-4">

        {/* Personal data card */}
        <div className="bg-white rounded-xl border border-border p-5">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-14 h-14 rounded-full bg-moss/10 flex items-center justify-center text-moss font-bold text-xl">
              {(patient['Nome'] || '?').charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="font-semibold text-foreground text-base">{patient['Nome'] || 'Sem nome'}</h2>
              <div className="flex items-center gap-2 mt-1">
                {patient['Trilha'] && (
                  <span className="text-xs bg-muted text-muted-fg px-2 py-0.5 rounded-full">{patient['Trilha']}</span>
                )}
                {patient['Tipo'] && (
                  <span className="text-xs bg-moss/10 text-moss px-2 py-0.5 rounded-full">{patient['Tipo']}</span>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <InfoRow icon={Phone} label="WhatsApp" value={patient['Telefone']} />
            <InfoRow icon={Mail} label="E-mail" value={patient['Email']} />
            <InfoRow icon={User} label="Idade" value={patient['idade'] ? `${patient['idade']} anos` : null} />
            <InfoRow icon={Weight} label="Peso" value={patient['peso'] ? `${patient['peso']} kg` : null} />
            <InfoRow icon={Ruler} label="Altura" value={patient['altura'] ? `${patient['altura']} m` : null} />
          </div>
        </div>

        {/* Status management */}
        <div className="bg-white rounded-xl border border-border p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-foreground">Status do Atendimento</h3>
            {!editStatus ? (
              <button
                onClick={() => setEditStatus(true)}
                className="flex items-center gap-1.5 text-xs text-moss hover:text-moss-light font-medium transition-colors"
              >
                <Edit2 className="w-3.5 h-3.5" />
                Alterar
              </button>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  onClick={handleSaveStatus}
                  disabled={savingStatus}
                  className="p-1.5 rounded-lg bg-moss text-white hover:bg-moss-light transition-colors disabled:opacity-60"
                >
                  <Check className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => { setEditStatus(false); setNewStatus(patient['Status'] || '') }}
                  className="p-1.5 rounded-lg bg-muted text-muted-fg hover:text-foreground transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          {editStatus ? (
            <select
              value={newStatus}
              onChange={e => setNewStatus(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-cream rounded-lg border border-border outline-none focus:border-moss text-foreground"
            >
              {ALL_STATUSES.map(s => (
                <option key={s} value={s}>{STATUS_CONFIG[s].label}</option>
              ))}
            </select>
          ) : (
            <StatusBadge status={patient['Status']} />
          )}

          {patient['Data Consulta'] && (
            <div className="mt-3 p-3 bg-blue-50 rounded-lg">
              <p className="text-xs text-blue-600 font-medium">📅 Consulta agendada</p>
              <p className="text-sm text-blue-800 font-semibold mt-0.5">
                {new Intl.DateTimeFormat('pt-BR', { dateStyle: 'full', timeStyle: 'short' }).format(new Date(patient['Data Consulta']))}
              </p>
            </div>
          )}
        </div>

        {/* Queixas */}
        {(patient['Queixas'] || patient['queixa_principal']) && (
          <div className="bg-white rounded-xl border border-border p-5">
            <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-moss" />
              Queixas
            </h3>
            {patient['queixa_principal'] && (
              <div className="mb-3">
                <p className="text-xs text-muted-fg mb-1">Queixa principal</p>
                <p className="text-sm text-foreground bg-cream p-3 rounded-lg">{patient['queixa_principal']}</p>
              </div>
            )}
            {patient['Queixas'] && (
              <div>
                <p className="text-xs text-muted-fg mb-1">Resumo das queixas</p>
                <p className="text-sm text-foreground bg-cream p-3 rounded-lg">{patient['Queixas']}</p>
              </div>
            )}
            {patient['sintomas_extras'] && patient['sintomas_extras'] !== 'não' && patient['sintomas_extras'] !== 'Não' && (
              <div className="mt-3">
                <p className="text-xs text-muted-fg mb-1">Sintomas extras</p>
                <p className="text-sm text-foreground bg-cream p-3 rounded-lg">{patient['sintomas_extras']}</p>
              </div>
            )}
            {patient['historico_familiar'] && (
              <div className="mt-3">
                <p className="text-xs text-muted-fg mb-1">Histórico familiar</p>
                <p className="text-sm text-foreground bg-cream p-3 rounded-lg">{patient['historico_familiar']}</p>
              </div>
            )}
          </div>
        )}

        {/* Score metabólico */}
        {hasScores && (
          <div className="bg-white rounded-xl border border-border p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-gold" />
                Rastreamento Metabólico
              </h3>
              <span className={`text-sm font-bold px-2.5 py-1 rounded-lg ${score >= 30 ? 'bg-destructive/10 text-destructive' : score >= 15 ? 'bg-orange-100 text-orange-700' : 'bg-gold/15 text-amber-700'}`}>
                Score total: {score}
              </span>
            </div>

            <div className="space-y-3">
              {SCORE_CATEGORIES.map(cat => {
                const val = patient[cat.key]
                const detail = patient[cat.detail]
                if (val === undefined || val === '') return null
                return (
                  <div key={cat.key}>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-foreground w-32 shrink-0">{cat.label}</span>
                      <ScoreBar score={val} />
                    </div>
                    {detail && parseInt(val) >= 2 && (
                      <p className="text-xs text-muted-fg mt-1 ml-34 pl-34" style={{ marginLeft: '8.5rem' }}>
                        {detail}
                      </p>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Last message */}
        {patient['Última Mensagem'] && (
          <div className="bg-white rounded-xl border border-border p-5">
            <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-muted-fg" />
              Última Mensagem
            </h3>
            <p className="text-sm text-foreground bg-cream p-3 rounded-lg italic">
              "{patient['Última Mensagem']}"
            </p>
          </div>
        )}

        {/* Exams */}
        {patient['Exames'] && patient['Exames'].length > 0 && (
          <div className="bg-white rounded-xl border border-border p-5">
            <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
              <FileText className="w-4 h-4 text-moss" />
              Exames
            </h3>
            <div className="space-y-2">
              {patient['Exames'].map((exam, i) => (
                <a
                  key={i}
                  href={exam.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 p-3 bg-cream rounded-lg hover:bg-muted transition-colors"
                >
                  <FileText className="w-4 h-4 text-moss shrink-0" />
                  <span className="text-sm text-foreground flex-1 truncate">{exam.filename}</span>
                  <span className="text-xs text-muted-fg">Abrir →</span>
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Therapeutic plan */}
        {patient['Plano Terapêutico'] && patient['Plano Terapêutico'].length > 0 && (
          <div className="bg-white rounded-xl border border-border p-5">
            <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
              <FileText className="w-4 h-4 text-gold" />
              Plano Terapêutico
            </h3>
            <div className="space-y-2">
              {patient['Plano Terapêutico'].map((plan, i) => (
                <a
                  key={i}
                  href={plan.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 p-3 bg-gold/10 rounded-lg hover:bg-gold/20 transition-colors"
                >
                  <FileText className="w-4 h-4 text-gold shrink-0" />
                  <span className="text-sm text-foreground flex-1 truncate">{plan.filename}</span>
                  <span className="text-xs text-amber-700">Download →</span>
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Session info */}
        <div className="pb-4">
          <p className="text-xs text-muted-fg text-center">
            Registrado em: {patient['Criado Em'] ? new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(patient['Criado Em'])) : '—'}
          </p>
        </div>

      </main>
    </div>
  )
}
