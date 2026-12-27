/** Champs de l'inscription artiste à contrôler avant l'envoi. */
export interface SignupFields {
  fullName: string;
  stageName: string;
  email: string;
  password: string;
  confirmPassword: string;
  country: string;
  city: string;
  whatsappDialCode: string;
  whatsappLocalNumber: string;
  artistType: 'independent' | 'labelled';
  labelName: string;
  labelManagerContact: string;
  agreeToTerms: boolean;
}

export type SignupField = Exclude<keyof SignupFields, 'whatsappDialCode' | 'artistType'>;

export const isStrongPassword = (password: string) =>
  password.length >= 8 && /[A-Z]/.test(password) && /\d/.test(password) && /[@$!%*?&]/.test(password);

/** Ce qui manque ou n'est pas valide : champ → texte à afficher. Vide = prêt à envoyer. */
export function signupProblems(d: SignupFields): Partial<Record<SignupField, string>> {
  const p: Partial<Record<SignupField, string>> = {};
  if (!d.fullName.trim()) p.fullName = 'signup.errors.fullNameRequired';
  if (!d.stageName.trim()) p.stageName = 'signup.errors.stageNameRequired';
  if (!d.email.trim()) p.email = 'auth.emailRequired';
  else if (!/\S+@\S+\.\S+/.test(d.email)) p.email = 'signup.errors.emailInvalid';
  if (!d.password) p.password = 'auth.passwordRequired';
  else if (!isStrongPassword(d.password)) p.password = 'signup.errors.passwordRequirements';
  if (!d.confirmPassword) p.confirmPassword = 'signup.errors.confirmPasswordRequired';
  else if (d.password !== d.confirmPassword) p.confirmPassword = 'signup.form.passwordsNoMatch';
  if (!d.country) p.country = 'signup.errors.countryRequired';
  else if (!d.city.trim()) p.city = 'signup.errors.cityRequired';
  const phone = d.whatsappLocalNumber.trim();
  if (!phone) p.whatsappLocalNumber = 'signup.errors.whatsappRequired';
  else if (!/^[\d\s-]{6,}$/.test(phone)) p.whatsappLocalNumber = 'signup.errors.whatsappInvalid';
  else if (!d.whatsappDialCode) p.whatsappLocalNumber = 'signup.errors.whatsappDialCodeRequired';
  if (d.artistType === 'labelled') {
    if (!d.labelName.trim()) p.labelName = 'signup.errors.labelNameRequired';
    if (!d.labelManagerContact.trim()) p.labelManagerContact = 'signup.errors.labelManagerContactRequired';
  }
  if (!d.agreeToTerms) p.agreeToTerms = 'signup.errors.agreeToTermsRequired';
  return p;
}
