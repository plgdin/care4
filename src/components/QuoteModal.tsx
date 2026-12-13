import React, { useState } from 'react';
import { X, CheckCircle, Send } from 'lucide-react';
import { CONTACT_INFO, INDUSTRY_OPTIONS } from '../data/siteData';
import FormSelect from './FormSelect';
import { useAccessibleModal } from '../hooks/useAccessibleModal';
import { InquiryErrors, validateInquiryForm } from '../utils/inquiryValidation';
import { sendInquiryEmail } from '../utils/sendInquiryEmail';

interface QuoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialProduct?: string;
}

export const QuoteModal: React.FC<QuoteModalProps> = ({ isOpen, onClose, initialProduct }) => {
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [fallbackMailto, setFallbackMailto] = useState(false);
  const [startedAt, setStartedAt] = useState(() => Date.now());
  const [website, setWebsite] = useState('');
  const [errors, setErrors] = useState<InquiryErrors>({});
  const [formData, setFormData] = useState({
    name: '',
    business: '',
    email: '',
    phone: '',
    industry: 'Hotels & Resorts',
    message: ''
  });

  const dialogRef = useAccessibleModal(isOpen, onClose);

  // Reset submitted and validation state whenever modal opens
  React.useEffect(() => {
    if (isOpen) {
      setSubmitted(false);
      setSubmitting(false);
      setFallbackMailto(false);
      setStartedAt(Date.now());
      setWebsite('');
      setErrors({});
    }
  }, [isOpen]);

  React.useEffect(() => {
    if (initialProduct && isOpen) {
      setFormData(prev => ({
        ...prev,
        message: `I would like to request pricing and product specifications for: ${initialProduct}`
      }));
    }
  }, [initialProduct, isOpen]);

  if (!isOpen) return null;

  const generateMailtoUrl = () => {
    const subject = encodeURIComponent(`[Care4 Quote Request] ${formData.name} - ${formData.business || 'Hospitality Inquiry'}`);
    const body = encodeURIComponent(
`Care4 Associates - Quotation Request

Contact Name: ${formData.name}
Business / Property: ${formData.business}
Industry Segment: ${formData.industry}
Email: ${formData.email}
Phone: ${formData.phone}

Product Requirements:
${formData.message || 'General catalog quotation'}

Sent via Care4 Associates Web Portal`
    );
    return `mailto:${CONTACT_INFO.inquiryEmail}?subject=${subject}&body=${body}`;
  };

  const generateWhatsAppUrl = () => {
    const text = encodeURIComponent(
`*Care4 Associates - Quotation Request*
*Name:* ${formData.name}
*Business:* ${formData.business}
*Industry:* ${formData.industry}
*Phone:* ${formData.phone}
*Email:* ${formData.email}

*Requirements:*
${formData.message || 'General catalog quotation'}`
    );
    return `${CONTACT_INFO.whatsappUrl}?text=${text}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validateInquiryForm(formData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    const result = await sendInquiryEmail({
      type: 'quote',
      name: formData.name,
      company: formData.business,
      email: formData.email,
      phone: formData.phone,
      industry: formData.industry,
      message: formData.message,
      website,
      startedAt
    });
    setSubmitting(false);

    if (result.ok) {
      setFallbackMailto(false);
      setSubmitted(true);
      return;
    }

    if (result.fieldErrors && Object.keys(result.fieldErrors).length > 0) {
      setErrors(result.fieldErrors as InquiryErrors);
      return;
    }

    setFallbackMailto(true);
    setSubmitted(true);
    try {
      window.location.href = generateMailtoUrl();
    } catch {
      // Fallback handled in success state
    }
  };

  const handleReset = () => {
    setSubmitted(false);
    setSubmitting(false);
    setFallbackMailto(false);
    setStartedAt(Date.now());
    setWebsite('');
    setErrors({});
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        ref={dialogRef}
        className="modal-container"
        role="dialog"
        aria-modal="true"
        aria-labelledby={submitted ? 'quote-success-title' : 'quote-modal-title'}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
      >
        <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Close modal">
          <X size={20} />
        </button>

        {submitted ? (
          <div className="modal-success-state">
            <CheckCircle size={56} color="#16a34a" aria-hidden="true" />
            <h3 id="quote-success-title" className="success-title">
              {fallbackMailto ? 'Inquiry Prepared!' : 'Inquiry Sent!'}
            </h3>
            <p className="success-desc">
              {fallbackMailto ? (
                <>
                  Your quotation details have been generated for{' '}
                  <strong>{CONTACT_INFO.inquiryEmail}</strong>. You can send it directly or chat
                  instantly with our sales team via WhatsApp.
                </>
              ) : (
                <>
                  Thank you — your quote request has been sent to{' '}
                  <strong>{CONTACT_INFO.inquiryEmail}</strong>. You can also chat instantly with
                  our sales team via WhatsApp.
                </>
              )}
            </p>

            <div className="modal-success-actions">
              <a 
                href={generateWhatsAppUrl()} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="btn-modal-whatsapp"
              >
                Chat on WhatsApp ({CONTACT_INFO.whatsapp})
              </a>
              <a 
                href={generateMailtoUrl()} 
                className="btn-modal-email"
              >
                Send via Email App
              </a>
              <button type="button" className="btn-modal-done" onClick={handleReset}>
                Done
              </button>
            </div>
          </div>
        ) : (
          <form className="modal-form" onSubmit={handleSubmit} noValidate>
            <div className="modal-header">
              <span className="modal-badge">Direct Inquiry</span>
              <h3 id="quote-modal-title" className="modal-title">Request a Hospitality Quote</h3>
              <p className="modal-sub">
                Tell us your requirements and we will build a custom product quote for your establishment.
              </p>
            </div>

            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="quote-name">Contact Name *</label>
                <input
                  id="quote-name"
                  type="text"
                  required
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? 'quote-name-error' : undefined}
                  placeholder="e.g. Rahul Sharma"
                  value={formData.name}
                  onChange={(e) => {
                    setFormData({ ...formData, name: e.target.value });
                    if (errors.name) setErrors({ ...errors, name: undefined });
                  }}
                />
                {errors.name && <span id="quote-name-error" className="form-error-msg" role="alert">{errors.name}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="quote-business">Business / Property Name *</label>
                <input
                  id="quote-business"
                  type="text"
                  required
                  aria-invalid={Boolean(errors.business)}
                  aria-describedby={errors.business ? 'quote-business-error' : undefined}
                  placeholder="e.g. Grand Palace Hotel"
                  value={formData.business}
                  onChange={(e) => {
                    setFormData({ ...formData, business: e.target.value });
                    if (errors.business) setErrors({ ...errors, business: undefined });
                  }}
                />
                {errors.business && <span id="quote-business-error" className="form-error-msg" role="alert">{errors.business}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="quote-email">Work Email *</label>
                <input
                  id="quote-email"
                  type="email"
                  required
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'quote-email-error' : undefined}
                  placeholder="rahul@hotel.com"
                  value={formData.email}
                  onChange={(e) => {
                    setFormData({ ...formData, email: e.target.value });
                    if (errors.email) setErrors({ ...errors, email: undefined });
                  }}
                />
                {errors.email && <span id="quote-email-error" className="form-error-msg" role="alert">{errors.email}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="quote-phone">Phone Number *</label>
                <input
                  id="quote-phone"
                  type="tel"
                  required
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby={errors.phone ? 'quote-phone-error' : undefined}
                  placeholder="+91 98765 43210"
                  value={formData.phone}
                  onChange={(e) => {
                    setFormData({ ...formData, phone: e.target.value });
                    if (errors.phone) setErrors({ ...errors, phone: undefined });
                  }}
                />
                {errors.phone && <span id="quote-phone-error" className="form-error-msg" role="alert">{errors.phone}</span>}
              </div>
            </div>

            <div className="form-group full-width">
              <label htmlFor="quote-industry">Industry Segment</label>
              <FormSelect
                id="quote-industry"
                value={formData.industry}
                onChange={(industry) => setFormData({ ...formData, industry })}
                options={INDUSTRY_OPTIONS}
                ariaLabel="Industry Segment"
              />
            </div>

            <div className="form-group full-width">
              <label htmlFor="quote-message">Product Requirements / Message</label>
              <textarea
                id="quote-message"
                rows={3}
                placeholder="Mention categories, items, quantities or specific brands needed..."
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              />
            </div>

            <div className="form-group full-width" style={{ display: 'none' }} aria-hidden="true">
              <label htmlFor="quote-website">Website</label>
              <input
                id="quote-website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />
            </div>

            <button type="submit" className="btn-modal-submit" disabled={submitting}>
              <span>{submitting ? 'Sending…' : 'Send Inquiry'}</span>
              <Send size={16} />
            </button>

            <div className="modal-direct-contact">
              <span className="direct-contact-label">Or reach our Trivandrum office directly:</span>
              <p className="direct-contact-text">
                <strong>{CONTACT_INFO.company}</strong> · Phone: <a href={`tel:${CONTACT_INFO.landlines[0].replace(/\s+/g, '')}`}>{CONTACT_INFO.landlines[0]}</a> · Mobile: <a href={`tel:${CONTACT_INFO.mobiles[0].replace(/\s+/g, '')}`}>{CONTACT_INFO.mobiles[0]}</a> · WhatsApp: <a href={CONTACT_INFO.whatsappUrl} target="_blank" rel="noopener noreferrer">{CONTACT_INFO.whatsapp}</a>
              </p>
            </div>
          </form>
        )}
      </div>

      <style>{`
        .modal-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(16, 40, 67, 0.65);
          backdrop-filter: blur(6px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 2000;
          padding: 20px;
        }
        .modal-container {
          background: #ffffff;
          border-radius: var(--radius-md);
          width: 100%;
          max-width: 580px;
          padding: 40px;
          position: relative;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
          animation: modalAppear 0.25s cubic-bezier(0.16, 1, 0.3, 1);
        }
        @keyframes modalAppear {
          from { opacity: 0; transform: scale(0.96) translateY(10px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }
        .modal-close-btn {
          position: absolute;
          top: 10px;
          right: 10px;
          width: 34px;
          height: 34px;
          border: none;
          background: transparent;
          color: var(--color-navy-dark);
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: color var(--transition-fast), transform var(--transition-fast);
        }
        .modal-close-btn:hover {
          color: var(--color-accent-red);
          transform: rotate(90deg);
        }
        .modal-badge {
          display: inline-block;
          font-family: var(--font-body);
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: var(--color-accent-red);
          background: var(--color-red-badge-bg);
          padding: 4px 10px;
          border-radius: 9999px;
          margin-bottom: 12px;
        }
        .modal-title {
          font-family: var(--font-heading);
          font-size: 26px;
          color: var(--color-navy-dark);
          margin-bottom: 8px;
        }
        .modal-sub {
          font-family: var(--font-body);
          font-size: 14px;
          color: var(--color-text-body);
          margin-bottom: 24px;
        }
        .form-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
          margin-bottom: 16px;
        }
        .form-group {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .form-group.full-width {
          margin-bottom: 16px;
        }
        .form-group label {
          font-family: var(--font-body);
          font-size: 13px;
          font-weight: 600;
          color: var(--color-navy-dark);
        }
        .form-group input, 
        .form-group select, 
        .form-group textarea {
          font-family: var(--font-body);
          font-size: 14px;
          padding: 10px 14px;
          border: 1px solid var(--color-border);
          border-radius: var(--radius-xs);
          transition: border-color var(--transition-fast), box-shadow var(--transition-fast);
        }
        .form-group input:focus, 
        .form-group select:focus, 
        .form-group textarea:focus {
          outline: none;
          border-color: var(--color-primary);
          box-shadow: 0 0 0 3px rgba(2, 52, 141, 0.14);
        }
        .form-group input[aria-invalid="true"],
        .form-group textarea[aria-invalid="true"] {
          border-color: var(--color-accent-red);
        }
        .form-error-msg {
          font-size: 12px;
          font-weight: 600;
          color: var(--color-accent-red);
          margin-top: 2px;
        }
        .btn-modal-submit {
          width: 100%;
          background: var(--color-accent-red);
          color: #ffffff;
          font-family: var(--font-body);
          font-weight: 600;
          font-size: 16px;
          padding: 14px;
          border-radius: var(--radius-xs);
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          transition: background var(--transition-fast);
          margin-top: 8px;
        }
        .btn-modal-submit:hover {
          background: var(--color-accent-red-hover);
        }
        .modal-success-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          padding: 32px 0;
        }
        .success-title {
          font-family: var(--font-heading);
          font-size: 28px;
          color: var(--color-navy-dark);
          margin: 16px 0 8px 0;
        }
        .success-desc {
          font-family: var(--font-body);
          font-size: 15px;
          color: var(--color-text-body);
          margin-bottom: 24px;
          max-width: 420px;
          line-height: 1.5;
        }
        .modal-success-actions {
          display: flex;
          flex-direction: column;
          gap: 10px;
          width: 100%;
          max-width: 380px;
        }
        .btn-modal-whatsapp {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          background: var(--color-accent-red);
          color: #ffffff;
          padding: 12px 20px;
          border-radius: var(--radius-xs);
          font-family: var(--font-body);
          font-weight: 600;
          font-size: 14px;
          text-decoration: none;
          transition: background var(--transition-fast);
        }
        .btn-modal-whatsapp:hover {
          background: var(--color-accent-red-hover);
        }
        .btn-modal-email {
          display: flex;
          align-items: center;
          justify-content: center;
          background: var(--color-bg-alt);
          color: var(--color-navy-dark);
          padding: 10px 20px;
          border: 1px solid var(--color-border);
          border-radius: var(--radius-xs);
          font-family: var(--font-body);
          font-weight: 600;
          font-size: 14px;
          text-decoration: none;
          transition: background var(--transition-fast);
        }
        .btn-modal-email:hover {
          background: var(--color-border);
        }
        .btn-modal-done {
          background: transparent;
          color: #64748b;
          padding: 8px 20px;
          border-radius: var(--radius-xs);
          font-family: var(--font-body);
          font-weight: 600;
          font-size: 13px;
          cursor: pointer;
          border: none;
        }
        .btn-modal-done:hover {
          color: var(--color-navy-dark);
        }
        .modal-direct-contact {
          margin-top: 18px;
          padding-top: 14px;
          border-top: 1px dashed var(--color-border);
          text-align: center;
        }
        .direct-contact-label {
          display: block;
          font-size: 12px;
          color: #64748b;
          margin-bottom: 4px;
          text-transform: uppercase;
          letter-spacing: 0.04em;
          font-weight: 600;
        }
        .direct-contact-text {
          margin: 0;
          font-size: 13px;
          color: var(--color-navy-dark);
        }
        .direct-contact-text a {
          color: var(--color-primary);
          text-decoration: none;
          font-weight: 600;
        }
        .direct-contact-text a:hover {
          text-decoration: underline;
        }
        @media (max-width: 600px) {
          .modal-backdrop {
            padding: 12px;
          }
          .modal-container {
            padding: 24px 20px calc(24px + env(safe-area-inset-bottom, 0px));
            max-height: 92vh;
            max-height: 92dvh;
            overflow-y: auto;
            -webkit-overflow-scrolling: touch;
          }
          .modal-close-btn {
            width: 44px;
            height: 44px;
            top: 8px;
            right: 8px;
          }
          .form-grid {
            grid-template-columns: 1fr;
          }
          /* 16px prevents iOS Safari from auto-zooming on input focus */
          .form-group input,
          .form-group select,
          .form-group textarea {
            font-size: 16px;
            min-height: 44px;
          }
          .btn-modal-submit {
            min-height: 48px;
          }
        }
      `}</style>
    </div>
  );
};
