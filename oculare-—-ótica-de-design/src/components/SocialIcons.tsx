import { INSTAGRAM_ICON, WHATSAPP_ICON } from '../data/oculareData';

interface IconProps {
  className?: string;
  onDark?: boolean;
}

export function WhatsAppIcon({ className = 'w-6 h-6', onDark = false }: IconProps) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-center justify-center overflow-hidden shrink-0 ${
        onDark ? '' : 'bg-[#F8F8F6]'
      } ${className}`}
    >
      <img
        src={WHATSAPP_ICON}
        alt=""
        referrerPolicy="no-referrer"
        className={`w-full h-full object-cover object-[50%_46%] scale-[1.75] ${
          onDark
            ? 'contrast-125 invert hue-rotate-180 mix-blend-screen'
            : 'mix-blend-multiply'
        }`}
      />
    </span>
  );
}

export function InstagramIcon({ className = 'w-6 h-6' }: IconProps) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-center justify-center overflow-hidden shrink-0 bg-[#F8F8F6] ${className}`}
    >
      <img
        src={INSTAGRAM_ICON}
        alt=""
        referrerPolicy="no-referrer"
        className="w-full h-full object-contain scale-[1.28] mix-blend-multiply"
      />
    </span>
  );
}
