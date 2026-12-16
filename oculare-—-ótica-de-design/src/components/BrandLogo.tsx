import { BRAND_LOGO } from '../data/oculareData';

interface BrandLogoProps {
  size?: 'header' | 'footer';
}

export function BrandLogo({ size = 'header' }: BrandLogoProps) {
  const isHeader = size === 'header';

  return (
    <span
      className={`inline-flex items-center justify-center overflow-hidden shrink-0 ${
        isHeader ? 'h-12 w-24' : 'h-14 w-28 bg-[#F3F2EE]'
      }`}
    >
      <img
        src={BRAND_LOGO}
        alt="Oculare"
        referrerPolicy="no-referrer"
        className={`max-w-none shrink-0 translate-y-[4%] brightness-[1.15] contrast-[1.45] mix-blend-multiply ${
          isHeader ? 'w-[106px] h-[106px]' : 'w-[124px] h-[124px]'
        }`}
      />
    </span>
  );
}
