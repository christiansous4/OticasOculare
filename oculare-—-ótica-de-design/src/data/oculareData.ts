export const WHATSAPP_PHONE = '5511992228304' as const;

export const SOCIAL_LINKS = {
  instagram: 'https://www.instagram.com/oculareoficial/',
  whatsapp: 'https://api.whatsapp.com/message/KQZCEF3HHBC2M1?autoload=1&app_absent=0',
} as const;

export const BRAND_LOGO = '/assets/aistudio/image_a07b5ac8.png' as const;

export const LOCATION_PIN_ICON = '/assets/aistudio/image_4af1558a.png' as const;

export const INSTAGRAM_ICON = '/assets/aistudio/image_9964d7ac.png' as const;

export const WHATSAPP_ICON = '/assets/aistudio/image_11097293.png' as const;

export const EDITORIAL_IMAGES = {
  hero: '/src/assets/images/hero_oculare_woman_swap_1797454591110.jpg',
} as const;

export const CHANNEL_TOPICS = [
  {
    id: 'grau',
    label: 'Óculos de Grau + Lentes',
    shortLabel: 'Grau & Receita',
    guidance:
      'Envie uma foto da sua receita pelo WhatsApp para receber indicações de armações e orçamento de lentes.',
  },
  {
    id: 'solar',
    label: 'Óculos Solar',
    shortLabel: 'Solar',
    guidance:
      'Conheça os modelos solares disponíveis e opções com proteção UV400 ou lentes polarizadas com grau.',
  },
  {
    id: 'lentes',
    label: 'Lentes de Prescrição',
    shortLabel: 'Lentes Digitais',
    guidance:
      'Trabalhamos com lentes de alto índice, filtro de luz azul, multifocais e antirreflexo de alta nitidez.',
  },
  {
    id: 'visagismo',
    label: 'Consultoria de Visagismo',
    shortLabel: 'Visagismo',
    guidance:
      'Receba sugestões proporcionais ao formato do seu rosto, tom de pele e rotina de uso.',
  },
] as const;

export interface StoreLocation {
  id: string;
  name: string;
  hours?: string[];
  address: string;
  mapsUrl: string;
}

export const STORE_LOCATIONS: StoreLocation[] = [
  {
    id: 'cocais-shopping',
    name: 'Cocais Shopping',
    hours: ['Domingo a domingo · 9h às 21h'],
    address: 'Av. Piauí, 700 – Centro, Timon – MA',
    mapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Av.+Piau%C3%AD,+700+-+Centro,+Timon+-+MA',
  },
  {
    id: 'parque-alvorada',
    name: 'Parque Alvorada',
    hours: ['Segunda a sábado · 8h às 17h', 'Domingo · 14h às 20h'],
    address: 'Av. Benedito Ferreira Campos, 1030 - Parque Alvorada, Timon',
    mapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Av.+Benedito+Ferreira+Campos,+1030+-+Parque+Alvorada,+Timon',
  },
];
