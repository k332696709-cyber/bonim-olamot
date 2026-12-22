/* eslint-disable */
// Server-only. A proposal that comes down is deleted for good. Only the pair is remembered (table
// dropped_proposals), so that opening the same proposal again asks "it came down before, try again?"
// instead of silently creating it.

export const DROPPED_CODE = 'previously_dropped'
export const DROPPED_MESSAGE = 'ההצעה הזאת כבר הייתה בין שניהם וירדה. לנסות שוב?'

/** The 409 answer an open-a-match route gives when the pair came down before and nobody confirmed a retry. */
export function droppedAnswer() {
  return { code: DROPPED_CODE, message: DROPPED_MESSAGE }
}

/** True if a proposal between these two came down before. */
export async function wasDropped(admin: any, femaleId: string, maleId: string): Promise<boolean> {
  const { data } = await admin
    .from('dropped_proposals').select('id').eq('female_id', femaleId).eq('male_id', maleId).maybeSingle()
  return !!data
}

/** The pairs, out of the given candidates, whose proposal came down before, as "femaleId|maleId". */
export async function droppedPairs(admin: any, ids: string[]): Promise<Set<string>> {
  const list = ids.filter((x) => /^[0-9a-f-]{36}$/i.test(x))
  if (list.length === 0) return new Set()
  const { data } = await admin.from('dropped_proposals').select('female_id, male_id').in('female_id', list)
  return new Set((data ?? []).map((d: any) => `${d.female_id}|${d.male_id}`))
}

/** Remember that this pair's proposal came down (replacing an older record of the same pair). */
export async function rememberDropped(
  admin: any,
  match: { female_id: string; male_id: string; stage?: string | null },
  byMatchmakerId: string | null,
) {
  await admin.from('dropped_proposals').delete().eq('female_id', match.female_id).eq('male_id', match.male_id)
  const { error } = await admin.from('dropped_proposals').insert({
    female_id: match.female_id,
    male_id: match.male_id,
    dropped_by: byMatchmakerId,
    stage: match.stage ?? null,
  })
  if (error) console.error('remember dropped failed:', error.message)
}

/** The proposal is being tried again on purpose: forget that it came down. */
export async function forgetDropped(admin: any, femaleId: string, maleId: string) {
  await admin.from('dropped_proposals').delete().eq('female_id', femaleId).eq('male_id', maleId)
}
