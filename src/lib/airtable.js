const BASE_URL = 'https://api.airtable.com/v0'

function getHeaders() {
  return {
    'Authorization': `Bearer ${import.meta.env.VITE_AIRTABLE_KEY}`,
    'Content-Type': 'application/json',
  }
}

function getTableUrl(path = '') {
  const base = import.meta.env.VITE_AIRTABLE_BASE_ID
  const table = import.meta.env.VITE_AIRTABLE_TABLE_ID
  return `${BASE_URL}/${base}/${table}${path}`
}

export async function fetchPatients(filterStatus = null) {
  const params = new URLSearchParams()
  params.set('sort[0][field]', 'Criado Em')
  params.set('sort[0][direction]', 'desc')
  params.set('pageSize', '100')
  if (filterStatus) {
    params.set('filterByFormula', `{Status}="${filterStatus}"`)
  }

  const res = await fetch(`${getTableUrl()}?${params}`, { headers: getHeaders() })
  if (!res.ok) throw new Error(`Airtable error: ${res.status}`)
  const data = await res.json()
  return data.records.map(r => ({ id: r.id, ...r.fields }))
}

export async function fetchPatient(recordId) {
  const res = await fetch(getTableUrl(`/${recordId}`), { headers: getHeaders() })
  if (!res.ok) throw new Error(`Airtable error: ${res.status}`)
  const data = await res.json()
  return { id: data.id, ...data.fields }
}

export async function updatePatient(recordId, fields) {
  const res = await fetch(getTableUrl(`/${recordId}`), {
    method: 'PATCH',
    headers: getHeaders(),
    body: JSON.stringify({ fields }),
  })
  if (!res.ok) throw new Error(`Airtable error: ${res.status}`)
  const data = await res.json()
  return { id: data.id, ...data.fields }
}

export async function fetchStats() {
  const all = await fetchPatients()
  const counts = {
    total: all.length,
    novoContato: 0,
    consultaAgendada: 0,
    aguardandoPlano: 0,
    planoPronto: 0,
    aguardandoPagamento: 0,
    concluido: 0,
    semResposta: 0,
  }
  for (const p of all) {
    const s = p['Status']
    if (s === 'Novo Contato') counts.novoContato++
    else if (s === 'Consulta Agendada') counts.consultaAgendada++
    else if (s === 'Aguardando Plano') counts.aguardandoPlano++
    else if (s === 'Plano Pronto') counts.planoPronto++
    else if (s === 'Aguardando Pagamento') counts.aguardandoPagamento++
    else if (s === 'Concluído') counts.concluido++
    else if (s === 'Sem Resposta') counts.semResposta++
  }
  return { counts, patients: all }
}
