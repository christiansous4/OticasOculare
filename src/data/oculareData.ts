export const WHATSAPP_PHONE = '5511992228304' as const;

export const SOCIAL_LINKS = {
  instagram: 'https://www.instagram.com/oculareoficial/',
  whatsapp: 'https://api.whatsapp.com/message/KQZCEF3HHBC2M1?autoload=1&app_absent=0',
} as const;

export const BRAND_LOGO = '/assets/oculare-logo-transparent.png' as const;

export const LOCATION_PIN_ICON = '/assets/aistudio/image_4af1558a.png' as const;

export const INSTAGRAM_ICON = '/assets/instagram-icon-transparent.png' as const;

export const WHATSAPP_ICON = '/assets/whatsapp-icon-transparent.png' as const;

export const EDITORIAL_IMAGES = {
  hero: '/src/assets/images/hero_oculare_woman_swap_1797454591110.jpg',
} as const;

export interface EyewearShowcaseItem {
  id: string;
  src: string;
  brand: string;
  category: string;
  title: string;
  description: string;
  alt: string;
  objectPosition: string;
}

export const EYEWEAR_SHOWCASE: EyewearShowcaseItem[] = [
  {
    id: 'red-nose-neon',
    src: '/assets/aistudio/image_4a0d27c3.png',
    brand: 'Red Nose',
    category: 'Esportivo',
    title: 'Armação Preto Fosco & Neon',
    description: 'Modelo leve preto fosco com detalhes em verde neon e faixa elástica ajustável.',
    alt: 'Armação de grau Red Nose preto fosco com haste interna verde neon e faixa esportiva',
    objectPosition: '50% 56%',
  },
  {
    id: 'mormaii-carmim-grafite',
    src: '/assets/aistudio/image_4527dd8f.png',
    brand: 'Mormaii & Carmim',
    category: 'Acetato',
    title: 'Mormaii Atenas & Carmim',
    description: 'Armações versáteis em acetato preto e translúcido disponíveis em nossas unidades.',
    alt: 'Armações Mormaii Atenas e Carmim sobre expositor branco na vitrine da Ótica Oculare',
    objectPosition: '50% 52%',
  },
  {
    id: 'carmim-paris-dourado',
    src: '/assets/aistudio/image_1d26fd01.png',
    brand: 'Carmim Paris',
    category: 'Metal Dourado',
    title: 'Coleção Dourada Carmim',
    description: 'Armações metálicas douradas com traço fino e acabamento sofisticado.',
    alt: 'Armações douradas Carmim Paris em metal fino sobre prateleira iluminada',
    objectPosition: '50% 54%',
  },
  {
    id: 'carmim-gatinho-preto',
    src: '/assets/aistudio/image_bc31ce4b.png',
    brand: 'Carmim',
    category: 'Gatinho Clássico',
    title: 'Carmim Preto com Detalhes',
    description: 'Design gatinho elegante em acetato preto com aplicação metálica nas hastes.',
    alt: 'Dois modelos de armação Carmim em acetato preto com detalhe dourado nas hastes',
    objectPosition: '50% 55%',
  },
  {
    id: 'lougge-tartaruga-preto',
    src: '/assets/aistudio/image_2e41a6e5.png',
    brand: 'Lougge',
    category: 'Gatinho',
    title: 'Lougge Tartaruga e Preto',
    description: 'Curvatura sutil em acetato tartaruga e preto brilhante para o dia a dia.',
    alt: 'Armações Lougge nos tons tartaruga e preto em formato gatinho sobre expositor',
    objectPosition: '50% 55%',
  },
  {
    id: 'carmim-lougge-classicos',
    src: '/assets/aistudio/image_14a60010.png',
    brand: 'Carmim & Lougge',
    category: 'Uso Diário',
    title: 'Seleção Tartaruga & Caramelo',
    description: 'Combinações clássicas em acetato leve acompanhadas de estojo estruturado.',
    alt: 'Armação Carmim preta apoiada em estojo caramelo ao lado de modelo Lougge tartaruga',
    objectPosition: '50% 53%',
  },
];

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

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'pagamento',
    question: 'Pagamento e parcelamento',
    answer:
      'Parcelamento em até 10x sem juros. Confirme condições de entrada, descontos à vista e regras de cupom entrando em contato nos nossos canais oficiais ou em uma das nossas lojas físicas.',
  },
  {
    id: 'receita-pedido',
    question: 'Como envio minha receita e solicito orçamento?',
    answer:
      'Você pode enviar uma foto da sua receita pelo nosso WhatsApp ou preencher o formulário de atendimento acima para receber indicações de armações e orçamento de lentes sob medida.',
  },
  {
    id: 'laboratorio',
    question: 'Vocês possuem laboratório próprio?',
    answer:
      'Sim. Na Oculare contamos com laboratório próprio, modelos variados de armações de grau e solares, e lentes com opções nacionais.',
  },
  {
    id: 'consultas-receita',
    question: 'Avaliação visual e prescrição',
    answer:
      'Oferecemos consulta facilitada e atendimento com equipamentos de medição de precisão. Para um atendimento ainda mais assertivo, traga sua receita atualizada e consulte nossa equipe sobre orientações de adaptação ao seu grau.',
  },
  {
    id: 'prazos-entrega',
    question: 'Prazos de confecção e entrega',
    answer:
      'O prazo padrão de entrega dos óculos é de até 30 dias úteis, variando conforme a especificação das lentes escolhidas. Em casos específicos, contamos com montagem expressa em nosso laboratório próprio a partir de 30 minutos — confirme a disponibilidade para o seu grau com nossa equipe.',
  },
];
