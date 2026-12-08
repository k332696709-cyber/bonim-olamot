/* eslint-disable */
// Server-only: the gender of a matchmaker, so a message about them can use the right verb forms.
// It is known only from the request they sent to join (matchmaker_applications); unknown means masculine.

export type Who = 'male' | 'female'

export async function matchmakerGender(admin: any, email: string | null | undefined): Promise<Who> {
  if (!email) return 'male'
  try {
    const { data } = await admin.from('matchmaker_applications').select('gender').eq('email', email.toLowerCase()).maybeSingle()
    return data?.gender === 'female' ? 'female' : 'male'
  } catch {
    return 'male'
  }
}

/** A verb in the form for a person's gender: pick('male', 'פתח', 'פתחה'). */
export const pick = (who: string | undefined, m: string, f: string) => (who === 'female' ? f : m)
