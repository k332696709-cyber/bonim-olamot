import { MALE_FORM } from '@/constants/registrationForms'
import { RegistrationWithPackages } from './RegistrationWithPackages'

/** Male registration: the packages first, then the one-to-one copy of the Tally questionnaire. */
export function MaleRegistrationForm({ locale: _locale }: { locale: string }) {
  return <RegistrationWithPackages form={MALE_FORM} endpoint="/api/register/male" />
}
