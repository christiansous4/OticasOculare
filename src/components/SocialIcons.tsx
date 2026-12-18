import { INSTAGRAM_ICON, WHATSAPP_ICON } from '../data/oculareData';

interface IconProps {
  className?: string;
  onDark?: boolean;
}

export function WhatsAppIcon({ className = 'w-6 h-6', onDark = false }: IconProps) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-center justify-center shrink-0 ${className}`}
    >
      <img
        src={WHATSAPP_ICON}
        alt=""
        referrerPolicy="no-referrer"
        className={`w-full h-full object-contain ${onDark ? 'brightness-0 invert' : ''}`}
      />
    </span>
  );
}

export function InstagramIcon({ className = 'w-6 h-6' }: IconProps) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-center justify-center shrink-0 ${className}`}
    >
      <img
        src={INSTAGRAM_ICON}
        alt=""
        referrerPolicy="no-referrer"
        className="w-full h-full object-contain"
      />
    </span>
  );
}
