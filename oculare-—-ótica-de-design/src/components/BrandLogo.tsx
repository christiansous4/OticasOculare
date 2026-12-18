import { BRAND_LOGO } from '../data/oculareData';

interface BrandLogoProps {
  size?: 'header' | 'footer';
}

export function BrandLogo({ size = 'header' }: BrandLogoProps) {
  const isHeader = size === 'header';

  return (
    <img
      src={BRAND_LOGO}
      alt="Oculare"
      referrerPolicy="no-referrer"
      className={`block w-auto shrink-0 object-contain select-none ${
        isHeader ? 'h-10 sm:h-11' : 'h-12'
      }`}
    />
  );
}
