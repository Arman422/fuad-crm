/** Sample contacts for materials-business discovery walkthroughs. Prototype only. */
window.FUAD_CONTACTS = [
  {
    id: 'sara',
    name: 'Sara N.',
    phone: '+98 912 000 1111',
    company: 'Tehran Materials',
    role: 'Purchasing',
    status: 'customer',
    followUp: '2026-03-05',
    notes: [
      {
        at: '2026-02-28',
        body: 'Met at exhibition booth B12. Interested in steel sheet pricing for Q2. Prefers WhatsApp for quick questions.',
      },
      {
        at: '2026-03-01',
        body: 'Sent sample price list. She will compare with current supplier and reply next week.',
      },
    ],
    activity: [
      { at: '2026-02-28', type: 'met', body: 'First meeting at the materials fair.' },
      { at: '2026-03-01', type: 'message', body: 'Price list shared over chat.' },
    ],
  },
  {
    id: 'mehdi',
    name: 'Mehdi K.',
    phone: '+98 935 222 3333',
    company: '',
    role: '',
    status: 'lead',
    followUp: '2026-03-08',
    notes: [
      {
        at: '2026-03-01',
        body: 'Took his card at the fair — asked about ceramic tile MOQ and delivery to Karaj. No company name on card.',
      },
    ],
    activity: [
      { at: '2026-03-01', type: 'met', body: 'Brief booth conversation; exchanged numbers.' },
    ],
  },
  {
    id: 'reza',
    name: 'Reza A.',
    phone: '+98 913 555 6677',
    company: 'Isfahan Building Supply',
    role: 'Warehouse manager',
    status: 'customer',
    followUp: '2026-03-12',
    notes: [
      {
        at: '2026-02-10',
        body: 'Regular rebar buyer. Wants consistency on 12mm / 16mm stock. Pays net-30 when paperwork is clean.',
      },
      {
        at: '2026-02-25',
        body: 'Complained last delivery was two days late — follow up with logistics before next order.',
      },
    ],
    activity: [
      { at: '2026-02-18', type: 'call', body: 'Confirmed March rebar forecast (~18 tons).' },
      { at: '2026-02-25', type: 'visit', body: 'Dropped by warehouse; checked remaining stock.' },
    ],
  },
  {
    id: 'fatemeh',
    name: 'Fatemeh H.',
    phone: '+98 921 888 9900',
    company: 'Horizon Aluminum',
    role: 'Project coordinator',
    status: 'lead',
    followUp: '2026-03-04',
    notes: [
      {
        at: '2026-02-27',
        body: 'Needs aluminum profiles for a facade job in Shiraz. Asking for cut-to-length options and lead times.',
      },
    ],
    activity: [
      { at: '2026-02-27', type: 'message', body: 'Received WhatsApp with rough drawings.' },
    ],
  },
  {
    id: 'omid',
    name: 'Omid P.',
    phone: '+98 936 111 2233',
    company: 'Pars Cement Trading',
    role: 'Sales',
    status: 'customer',
    followUp: '2026-02-28',
    notes: [
      {
        at: '2026-02-15',
        body: 'Buys cement bags for resale. Sensitive to bag brand and warehouse pickup windows. Follow-up overdue — call him.',
      },
    ],
    activity: [
      { at: '2026-02-15', type: 'call', body: 'Discussed March bag allocation.' },
      { at: '2026-02-20', type: 'order', body: 'Last order: 400 bags Type II.' },
    ],
  },
  {
    id: 'exhibition',
    name: 'Exhibition contact',
    phone: '+98 901 444 5555',
    company: '',
    role: '',
    status: '',
    followUp: '',
    notes: [
      {
        at: '2026-03-01',
        body: 'Phone only from booth card. Said “steel / pipe” — name unclear. Call to introduce and capture name.',
      },
    ],
    activity: [
      { at: '2026-03-01', type: 'met', body: 'Number collected at fair entrance.' },
    ],
  },
]

window.FUAD_formatDate = function formatDate(iso) {
  if (!iso) return ''
  const d = new Date(`${iso}T12:00:00`)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

window.FUAD_isOverdue = function isOverdue(iso) {
  if (!iso) return false
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const d = new Date(`${iso}T12:00:00`)
  return d < today
}

window.FUAD_getContact = function getContact(id) {
  return (window.FUAD_CONTACTS || []).find((c) => c.id === id) || null
}

window.FUAD_queryParam = function queryParam(name) {
  return new URLSearchParams(window.location.search).get(name)
}
