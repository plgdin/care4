export interface InquiryFormValues {
  name: string;
  business: string;
  email: string;
  phone: string;
  industry: string;
  message: string;
}

export type InquiryFieldName = 'name' | 'business' | 'email' | 'phone';
export type InquiryErrors = Partial<Record<InquiryFieldName, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Validates required contact and quote inquiry fields with user-friendly messages.
 */
export function validateInquiryForm(values: InquiryFormValues): InquiryErrors {
  const errors: InquiryErrors = {};

  if (!values.name.trim()) {
    errors.name = 'Please enter a contact name.';
  }
  if (!values.business.trim()) {
    errors.business = 'Please enter your business or property name.';
  }
  if (!values.email.trim()) {
    errors.email = 'Please enter a work email.';
  } else if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  const digitsOnly = values.phone.replace(/\D/g, '');
  if (!values.phone.trim()) {
    errors.phone = 'Please enter a phone number.';
  } else if (digitsOnly.length < 7) {
    errors.phone = 'Please enter a valid phone number (at least 7 digits).';
  }

  return errors;
}
