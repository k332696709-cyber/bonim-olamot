import { FEMALE_FORM } from '@/constants/registrationForms'
import { RegistrationWithPackages } from './RegistrationWithPackages'

/** Female registration: the packages first, then the one-to-one copy of the Tally questionnaire. */
export function FemaleRegistrationForm({ locale: _locale }: { locale: string }) {
  return <RegistrationWithPackages form={FEMALE_FORM} endpoint="/api/register/female" />
}
