import { VISIBILITY_NOTES_EN, VISIBILITY_NOTES_HE, VISIBILITY_ROWS } from '@/constants/privacy'

/**
 * "Who sees what": the single table used by the privacy policy and the terms. The rows come from
 * constants/privacy.ts, which is the one place that describes what other people see.
 */
export function VisibilityTable({ he }: { he: boolean }) {
  const i = he ? 0 : 1
  const heads = he
    ? ['מה', 'מועמד אחר, בהצעה', 'מועמד אחר, אחרי עניין הדדי', 'שדכנים']
    : ['What', 'Another candidate, in a proposal', 'Another candidate, after mutual interest', 'Matchmakers']
  const notes = he ? VISIBILITY_NOTES_HE : VISIBILITY_NOTES_EN

  return (
    <div>
      {/* Phones: one small card per row, so nothing has to be scrolled sideways. */}
      <ul className="sm:hidden flex flex-col gap-3">
        {VISIBILITY_ROWS.map((r) => (
          <li key={r.he} className="rounded-lg border border-forest-200 bg-white p-3">
            <p className="font-bold text-forest-800 mb-2">{he ? r.he : r.en}</p>
            <dl className="flex flex-col gap-1.5 text-sm">
              {[[heads[1], r.other[i]], [heads[2], r.mutual[i]], [heads[3], r.staff[i]]].map(([k, v]) => (
                <div key={k} className="flex flex-col">
                  <dt className="text-forest-500">{k}</dt>
                  <dd className="text-forest-800 font-semibold">{v}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
      {/* Wider screens: the table. */}
      <div className="hidden sm:block overflow-x-auto">
        <table className="w-full border-collapse text-sm text-start">
          <thead>
            <tr className="bg-forest-50 text-forest-800">
              {heads.map((h) => (
                <th key={h} scope="col" className="border border-forest-200 px-3 py-2 font-bold text-start align-bottom">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {VISIBILITY_ROWS.map((r) => (
              <tr key={r.he} className="align-top">
                <th scope="row" className="border border-forest-200 px-3 py-2 font-bold text-forest-800 text-start bg-white">{he ? r.he : r.en}</th>
                {[r.other[i], r.mutual[i], r.staff[i]].map((c, k) => (
                  <td key={k} className="border border-forest-200 px-3 py-2 text-forest-700 bg-white">{c}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="mt-3 flex flex-col gap-1 text-sm text-forest-600">
        {notes.map((n) => <li key={n}>{n}</li>)}
      </ul>
    </div>
  )
}
