import { FormEvent, useRef, useState } from 'react';
import { AlertCircle, ArrowUpRight, CheckCircle2, ChevronDown } from 'lucide-react';
import { CHANNEL_TOPICS, WHATSAPP_PHONE } from '../data/oculareData';
import { saveConsultationRequest } from '../lib/consultationService';
import { WhatsAppIcon } from './SocialIcons';

interface FormState {
  name: string;
  phone: string;
  interest: string;
  customInterest: string;
  notes: string;
}

const CUSTOM_INTEREST_OPTION = 'Personalizado';

const INITIAL_FORM: FormState = {
  name: '',
  phone: '',
  interest: CHANNEL_TOPICS[0].label,
  customInterest: '',
  notes: '',
};

function resolveInterest(data: FormState): string {
  if (data.interest === CUSTOM_INTEREST_OPTION) {
    return data.customInterest.trim().slice(0, 100);
  }
  return data.interest;
}

function buildPersonalizedMessage(data: FormState): string {
  const lines = [
    'Olá, equipe Oculare! Gostaria de solicitar um atendimento personalizado:',
    '',
    `• Nome: ${data.name.trim()}`,
    `• WhatsApp: ${data.phone.trim()}`,
    `• Interesse: ${resolveInterest(data)}`,
  ];

  const cleanNotes = data.notes.trim();
  if (cleanNotes) {
    lines.push(`• Observações: ${cleanNotes}`);
  }

  return lines.join('\n');
}

function buildWhatsAppUrl(message: string): string {
  return `https://api.whatsapp.com/send?phone=${WHATSAPP_PHONE}&text=${encodeURIComponent(message)}`;
}

function extractBrazilDigits(raw: string): string {
  let digits = raw.replace(/\D/g, '');
  if (digits.length > 11 && digits.startsWith('55')) {
    digits = digits.slice(2);
  }
  return digits.slice(0, 11);
}

function formatBrazilPhone(raw: string): string {
  const digits = extractBrazilDigits(raw);
  if (digits.length === 0) return '';
  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7, 11)}`;
}

function validateBrazilPhone(digits: string): string | null {
  if (digits.length === 0) {
    return 'Informe seu número de WhatsApp com DDD.';
  }
  if (digits.length < 10) {
    return 'Número incompleto. Informe o DDD e os 9 dígitos (ex.: (99) 99999-9999).';
  }
  const ddd = Number(digits.slice(0, 2));
  if (ddd < 11 || ddd > 99 || ddd % 10 === 0) {
    return 'Informe um DDD válido (ex.: 99, 86, 11).';
  }
  const subscriber = digits.slice(2);
  if (/^(\d)\1+$/.test(digits) || /^(\d)\1+$/.test(subscriber)) {
    return 'Informe um número de WhatsApp válido e real.';
  }
  if (digits.length === 10 && digits[2] === '9') {
    return 'Falta um dígito no número com 9 (ex.: (99) 99999-9999).';
  }
  if (digits.length === 11 && digits[2] !== '9') {
    return 'Celulares com 11 dígitos devem começar com 9 após o DDD.';
  }
  return null;
}

export function ConsultationForm() {
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [errors, setErrors] = useState<{
    name?: string;
    phone?: string;
    customInterest?: string;
  }>({});
  const [submitted, setSubmitted] = useState<{
    data: FormState;
    message: string;
    url: string;
  } | null>(null);
  const lastSavedSignatureRef = useRef<string | null>(null);

  const digitsOnly = extractBrazilDigits(form.phone);
  const phoneError = validateBrazilPhone(digitsOnly);
  const isCustomInterest = form.interest === CUSTOM_INTEREST_OPTION;
  const resolvedInterest = resolveInterest(form);
  const customInterestError =
    isCustomInterest && resolvedInterest.length < 2
      ? 'Escreva qual é o seu interesse para continuarmos.'
      : null;
  const isFormReady =
    form.name.trim().length >= 2 && phoneError === null && customInterestError === null;
  const currentMessage = buildPersonalizedMessage(form);
  const currentWhatsAppUrl = buildWhatsAppUrl(currentMessage);

  const validate = (): boolean => {
    const nextErrors: { name?: string; phone?: string; customInterest?: string } = {};
    if (form.name.trim().length < 2) {
      nextErrors.name = 'Informe seu nome completo para prepararmos o atendimento.';
    }
    if (phoneError) {
      nextErrors.phone = phoneError;
    }
    if (customInterestError) {
      nextErrors.customInterest = customInterestError;
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const persistLeadInBackground = (data: FormState) => {
    const interestToSave = resolveInterest(data);
    const signature = `${data.name.trim()}|${data.phone.trim()}|${interestToSave}|${data.notes.trim()}`;
    if (lastSavedSignatureRef.current === signature) {
      return;
    }
    lastSavedSignatureRef.current = signature;

    void saveConsultationRequest({
      name: data.name,
      phone: data.phone,
      interest: interestToSave,
      notes: data.notes,
    }).catch(() => {
      lastSavedSignatureRef.current = null;
    });
  };

  const confirmSubmission = (message: string, url: string) => {
    persistLeadInBackground(form);
    window.setTimeout(() => {
      setSubmitted({
        data: { ...form },
        message,
        url,
      });
    }, 120);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!validate()) return;

    const link = document.createElement('a');
    link.href = currentWhatsAppUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    link.remove();

    confirmSubmission(currentMessage, currentWhatsAppUrl);
  };

  if (submitted) {
    return (
      <div className="bg-[linear-gradient(145deg,rgba(255,252,246,0.66)_0%,rgba(241,231,215,0.44)_100%)] backdrop-blur-md border border-white/70 ring-1 ring-[#C9B99F]/35 shadow-[0_12px_40px_rgba(68,53,34,0.07)] p-4 sm:p-6 lg:p-7 xl:p-8 rounded-sm">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-[#1A332C] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#141413]">
              Atendimento pronto no WhatsApp
            </h3>
            <p className="mt-2 text-sm text-[#4B463F] leading-relaxed break-words">
              Preparamos sua mensagem,{' '}
              <strong className="font-medium text-[#141413]">{submitted.data.name}</strong>. Basta
              tocar em <strong className="font-medium text-[#141413]">Enviar</strong> na conversa
              que abriu ou clicar no botão abaixo para abrir o WhatsApp.
            </p>
          </div>
        </div>

        <pre className="mt-4 sm:mt-5 p-3.5 sm:p-4 bg-[#FFFDF9]/70 border border-[#D6C8B2] rounded-sm text-xs leading-relaxed text-[#36332D] whitespace-pre-wrap [overflow-wrap:anywhere] font-sans">
          {submitted.message}
        </pre>

        <div className="mt-6 pt-5 border-t border-[#DFD2BC] flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
          <a
            href={submitted.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 sm:px-6 py-2.5 text-sm font-medium text-white bg-[#1A332C] hover:bg-[#132620] rounded-sm transition-colors text-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A332C]"
          >
            <WhatsAppIcon onDark className="w-5 h-5 shrink-0" />
            <span>Abrir no WhatsApp</span>
            <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={() => {
              setSubmitted(null);
              setErrors({});
            }}
            className="inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 text-sm font-medium text-[#141413] border border-[#C9B99F] hover:border-[#141413] rounded-sm transition-colors text-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A332C]"
          >
            Editar dados
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="bg-[linear-gradient(145deg,rgba(255,252,246,0.64)_0%,rgba(241,231,215,0.44)_100%)] backdrop-blur-md border border-white/70 ring-1 ring-[#C9B99F]/35 shadow-[0_12px_40px_rgba(68,53,34,0.07)] p-4 sm:p-6 lg:p-7 xl:p-8 rounded-sm space-y-4 sm:space-y-5"
    >
      <div>
        <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#141413]">
          Solicitar atendimento personalizado
        </h3>
        <p className="mt-1.5 text-xs sm:text-sm text-[#4F4A42] leading-relaxed">
          Preencha seus dados para iniciar o atendimento direto no WhatsApp com sua solicitação
          pronta.
        </p>
      </div>

      <div>
        <label htmlFor="oculare-name" className="block text-xs font-medium text-[#141413] mb-1.5">
          Nome completo
        </label>
        <input
          id="oculare-name"
          type="text"
          autoComplete="name"
          value={form.name}
          onChange={(e) => {
            setForm((prev) => ({ ...prev, name: e.target.value }));
            if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
          }}
          placeholder="Ex.: Carolina Mendes"
          className={`w-full min-h-[44px] px-3.5 py-2.5 text-base sm:text-sm bg-[#FFFDF9]/75 focus:bg-[#FFFDF9]/95 border rounded-sm text-[#141413] placeholder:text-[#867E72] focus:outline-none focus:border-[#1A332C] transition-colors ${
            errors.name ? 'border-[#991B1B]' : 'border-[#D6C8B2]'
          }`}
        />
        {errors.name && (
          <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#991B1B]" role="alert">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{errors.name}</span>
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
        <div className="min-w-0">
          <label htmlFor="oculare-phone" className="block text-xs font-medium text-[#141413] mb-1.5">
            WhatsApp com DDD
          </label>
          <input
            id="oculare-phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            value={form.phone}
            onChange={(e) => {
              const formatted = formatBrazilPhone(e.target.value);
              setForm((prev) => ({ ...prev, phone: formatted }));
              if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
            }}
            placeholder="(99) 99999-9999"
            className={`w-full min-h-[44px] px-3.5 py-2.5 text-base sm:text-sm bg-[#FFFDF9]/75 focus:bg-[#FFFDF9]/95 border rounded-sm text-[#141413] placeholder:text-[#867E72] tabular-nums focus:outline-none focus:border-[#1A332C] transition-colors ${
              errors.phone ? 'border-[#991B1B]' : 'border-[#D6C8B2]'
            }`}
          />
          {errors.phone && (
            <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#991B1B]" role="alert">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.phone}</span>
            </p>
          )}
        </div>

        <div className="min-w-0">
          <label
            htmlFor="oculare-interest"
            className="block text-xs font-medium text-[#141413] mb-1.5"
          >
            Interesse principal
          </label>
          <div className="relative">
            <select
              id="oculare-interest"
              value={form.interest}
              onChange={(e) => {
                const nextInterest = e.target.value;
                setForm((prev) => ({ ...prev, interest: nextInterest }));
                if (nextInterest !== CUSTOM_INTEREST_OPTION && errors.customInterest) {
                  setErrors((prev) => ({ ...prev, customInterest: undefined }));
                }
              }}
              className="w-full min-h-[44px] appearance-none pl-3.5 pr-9 py-2.5 text-base sm:text-sm bg-[#FFFDF9]/75 focus:bg-[#FFFDF9]/95 border border-[#D6C8B2] rounded-sm text-[#141413] focus:outline-none focus:border-[#1A332C] transition-colors"
            >
              {CHANNEL_TOPICS.map((topic) => (
                <option key={topic.id} value={topic.label}>
                  {topic.label}
                </option>
              ))}
              <option value={CUSTOM_INTEREST_OPTION}>Personalizado</option>
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#4F4A42]"
              aria-hidden="true"
            />
          </div>
        </div>
      </div>

      {isCustomInterest && (
        <div>
          <label
            htmlFor="oculare-custom-interest"
            className="block text-xs font-medium text-[#141413] mb-1.5"
          >
            Escreva seu interesse personalizado
          </label>
          <input
            id="oculare-custom-interest"
            type="text"
            maxLength={100}
            autoFocus
            value={form.customInterest}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, customInterest: e.target.value }));
              if (errors.customInterest) {
                setErrors((prev) => ({ ...prev, customInterest: undefined }));
              }
            }}
            placeholder="Ex.: Troca de plaquetas, armação infantil, lente multifocal..."
            className={`w-full min-h-[44px] px-3.5 py-2.5 text-base sm:text-sm bg-[#FFFDF9]/75 focus:bg-[#FFFDF9]/95 border rounded-sm text-[#141413] placeholder:text-[#867E72] focus:outline-none focus:border-[#1A332C] transition-colors ${
              errors.customInterest ? 'border-[#991B1B]' : 'border-[#D6C8B2]'
            }`}
          />
          {errors.customInterest && (
            <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#991B1B]" role="alert">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.customInterest}</span>
            </p>
          )}
        </div>
      )}

      <div>
        <label htmlFor="oculare-notes" className="block text-xs font-medium text-[#141413] mb-1.5">
          Observações ou formato de preferência (opcional)
        </label>
        <textarea
          id="oculare-notes"
          rows={3}
          value={form.notes}
          onChange={(e) => setForm((prev) => ({ ...prev, notes: e.target.value }))}
          placeholder="Ex.: Rosto oval, procuro armação leve."
          className="w-full px-3.5 py-2.5 text-base sm:text-sm bg-[#FFFDF9]/75 focus:bg-[#FFFDF9]/95 border border-[#D6C8B2] rounded-sm text-[#141413] placeholder:text-[#867E72] focus:outline-none focus:border-[#1A332C] transition-colors resize-none"
        />
      </div>

      {isFormReady ? (
        <a
          href={currentWhatsAppUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => {
            setErrors({});
            confirmSubmission(currentMessage, currentWhatsAppUrl);
          }}
          className="w-full min-h-[46px] px-4 sm:px-6 py-3 inline-flex items-center justify-center text-center text-sm font-medium text-white bg-[#1A332C] hover:bg-[#132620] rounded-sm transition-colors duration-150 leading-snug focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A332C]"
        >
          Iniciar atendimento personalizado
        </a>
      ) : (
        <button
          type="submit"
          className="w-full min-h-[46px] px-4 sm:px-6 py-3 text-center text-sm font-medium text-white bg-[#1A332C] hover:bg-[#132620] rounded-sm transition-colors duration-150 leading-snug focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A332C]"
        >
          Iniciar atendimento personalizado
        </button>
      )}

      <p className="text-[11px] leading-relaxed text-[#6E6D68] text-center">
        Ao iniciar, seus dados ficam registrados para que nossa equipe possa retornar seu contato.
      </p>
    </form>
  );
}
