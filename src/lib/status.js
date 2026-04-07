export const STATUS_CONFIG = {
  'Novo Contato': { color: 'bg-blue-100 text-blue-700', dot: 'bg-blue-500', label: 'Novo Contato' },
  'Consulta Agendada': { color: 'bg-moss/10 text-moss', dot: 'bg-moss', label: 'Consulta Agendada' },
  'Aguardando Plano': { color: 'bg-gold/20 text-amber-700', dot: 'bg-gold', label: 'Aguardando Plano' },
  'Plano Pronto': { color: 'bg-purple-100 text-purple-700', dot: 'bg-purple-500', label: 'Plano Pronto' },
  'Aguardando Pagamento': { color: 'bg-orange-100 text-orange-700', dot: 'bg-orange-500', label: 'Aguard. Pagamento' },
  'Concluído': { color: 'bg-moss/20 text-moss', dot: 'bg-moss-light', label: 'Concluído' },
  'Sem Resposta': { color: 'bg-muted text-muted-fg', dot: 'bg-muted-fg', label: 'Sem Resposta' },
}

export const SCORE_CATEGORIES = [
  { key: 'score_cabeca', label: '🧠 Cabeça', detail: 'detalhe_cabeca' },
  { key: 'score_olhos', label: '👁️ Olhos', detail: 'detalhe_olhos' },
  { key: 'score_ouvidos', label: '👂 Ouvidos', detail: 'detalhe_ouvidos' },
  { key: 'score_nariz_garganta', label: '🫁 Nariz/Garganta', detail: 'detalhe_nariz_garganta' },
  { key: 'score_boca', label: '👄 Boca', detail: 'detalhe_boca' },
  { key: 'score_pele', label: '🧴 Pele/Cabelo', detail: 'detalhe_pele' },
  { key: 'score_coracao', label: '❤️ Coração', detail: 'detalhe_coracao' },
  { key: 'score_respiratorio', label: '💨 Respiratório', detail: 'detalhe_respiratorio' },
  { key: 'score_digestivo', label: '🫄 Digestivo', detail: 'detalhe_digestivo' },
  { key: 'score_articulacoes', label: '💪 Articulações', detail: 'detalhe_articulacoes' },
  { key: 'score_energia', label: '⚡ Energia', detail: 'detalhe_energia' },
  { key: 'score_mente', label: '🧩 Mente', detail: 'detalhe_mente' },
  { key: 'score_emocional', label: '🎭 Emocional', detail: 'detalhe_emocional' },
  { key: 'score_outros', label: '🔍 Outros', detail: 'detalhe_outros' },
]

export function getScoreColor(score) {
  const n = parseInt(score)
  if (isNaN(n)) return 'bg-muted text-muted-fg'
  if (n === 0) return 'bg-moss/15 text-moss'
  if (n === 1) return 'bg-gold/20 text-amber-700'
  if (n === 2) return 'bg-orange-100 text-orange-700'
  if (n >= 3) return 'bg-destructive/15 text-destructive'
  return 'bg-muted text-muted-fg'
}

export function getScoreBarColor(score) {
  const n = parseInt(score)
  if (isNaN(n)) return 'bg-border'
  if (n === 0) return 'bg-moss/40'
  if (n === 1) return 'bg-gold'
  if (n === 2) return 'bg-orange-400'
  if (n >= 3) return 'bg-destructive'
  return 'bg-border'
}

export function totalScore(patient) {
  return SCORE_CATEGORIES.reduce((sum, cat) => {
    const v = parseInt(patient[cat.key])
    return sum + (isNaN(v) ? 0 : v)
  }, 0)
}
