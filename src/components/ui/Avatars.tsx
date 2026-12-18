import type { StudentCosmetics } from '../../domain/types';

export interface AvatarItem {
  id: string;
  label: string;
  emoji: string;
  bg: string;
  price: number;
}

export type ShopRarity = 'free' | 'common' | 'rare' | 'epic' | 'legendary';

export function getShopRarity(price: number): {
  id: ShopRarity;
  label: string;
  pillClass: string;
} {
  if (price <= 0) {
    return { id: 'free', label: 'Gratis', pillClass: 'bg-emerald-100 text-emerald-800' };
  }
  if (price <= 350) {
    return { id: 'common', label: 'Común', pillClass: 'bg-slate-100 text-slate-700' };
  }
  if (price <= 850) {
    return { id: 'rare', label: 'Raro', pillClass: 'bg-sky-100 text-sky-800' };
  }
  if (price <= 2100) {
    return { id: 'epic', label: 'Épico', pillClass: 'bg-purple-100 text-purple-800' };
  }
  return {
    id: 'legendary',
    label: 'Legendario',
    pillClass: 'bg-amber-100 text-amber-900 ring-1 ring-amber-300',
  };
}

export const AVATARS: readonly AvatarItem[] = [
  { id: 'owl', label: 'Búho', emoji: '🦉', bg: 'bg-indigo-100 text-indigo-800', price: 0 },
  { id: 'fox', label: 'Zorro', emoji: '🦊', bg: 'bg-orange-100 text-orange-800', price: 0 },
  { id: 'panda', label: 'Panda', emoji: '🐼', bg: 'bg-emerald-100 text-emerald-800', price: 0 },
  { id: 'lion', label: 'León', emoji: '🦁', bg: 'bg-amber-100 text-amber-800', price: 0 },
  { id: 'dolphin', label: 'Delfín', emoji: '🐬', bg: 'bg-sky-100 text-sky-800', price: 0 },
  { id: 'unicorn', label: 'Unicornio', emoji: '🦄', bg: 'bg-pink-100 text-pink-800', price: 0 },
];

export const UNLOCKABLE_AVATARS: readonly AvatarItem[] = [
  { id: 'corgi', label: 'Corgi Británico', emoji: '🐶', bg: 'bg-sky-100 text-sky-800', price: 120 },
  { id: 'explorer', label: 'Explorador', emoji: '🧭', bg: 'bg-teal-100 text-teal-800', price: 160 },
  { id: 'penguin', label: 'Pingüino Polar', emoji: '🐧', bg: 'bg-cyan-100 text-cyan-800', price: 200 },
  { id: 'koala', label: 'Koala Dormilón', emoji: '🐨', bg: 'bg-slate-200 text-slate-800', price: 240 },
  { id: 'cat_gamer', label: 'Gato Curioso', emoji: '🐱', bg: 'bg-orange-100 text-orange-800', price: 260 },
  { id: 'royal_guard', label: 'Guardia Real', emoji: '💂', bg: 'bg-rose-100 text-rose-800', price: 320 },
  { id: 'shark', label: 'Tiburón Veloz', emoji: '🦈', bg: 'bg-blue-100 text-blue-800', price: 380 },
  { id: 'octopus', label: 'Pulpo Listo', emoji: '🐙', bg: 'bg-fuchsia-100 text-fuchsia-800', price: 440 },
  { id: 'dino', label: 'T-Rex Amigo', emoji: '🦖', bg: 'bg-lime-100 text-lime-800', price: 500 },
  { id: 'wolf', label: 'Lobo Ártico', emoji: '🐺', bg: 'bg-slate-200 text-slate-900', price: 560 },
  { id: 'pirate', label: 'Capitán Pirata', emoji: '🏴‍☠️', bg: 'bg-stone-200 text-stone-900', price: 620 },
  { id: 'ninja', label: 'Ninja Secreto', emoji: '🥷', bg: 'bg-zinc-200 text-zinc-900', price: 750 },
  { id: 'wizard', label: 'Mago Sabio', emoji: '🧙', bg: 'bg-purple-100 text-purple-800', price: 900 },
  { id: 'knight', label: 'Caballero Real', emoji: '🛡️', bg: 'bg-indigo-100 text-indigo-900', price: 1050 },
  { id: 'superhero', label: 'Superhéroe', emoji: '🦸', bg: 'bg-sky-100 text-sky-900', price: 1200 },
  { id: 'astronaut', label: 'Astronauta', emoji: '🚀', bg: 'bg-violet-100 text-violet-800', price: 1350 },
  { id: 'robot', label: 'Robot Genio', emoji: '🤖', bg: 'bg-cyan-100 text-cyan-900', price: 1500 },
  { id: 'alien', label: 'Visitante Espacial', emoji: '👽', bg: 'bg-emerald-100 text-emerald-900', price: 1650 },
  { id: 'dragon', label: 'Dragón Galés', emoji: '🐉', bg: 'bg-emerald-100 text-emerald-800', price: 2000 },
  { id: 'phoenix', label: 'Ave Fénix', emoji: '🔥', bg: 'bg-orange-100 text-orange-800', price: 2400 },
  { id: 'pegasus', label: 'Pegaso Alado', emoji: '🪽', bg: 'bg-sky-100 text-sky-900', price: 2900 },
  { id: 'galaxy_cat', label: 'Gato Estelar', emoji: '🌌', bg: 'bg-indigo-200 text-indigo-950', price: 3400 },
  { id: 'crown_king', label: 'Corona Real', emoji: '👑', bg: 'bg-amber-100 text-amber-900', price: 3800 },
  { id: 'english_trophy', label: 'Trofeo Dorado', emoji: '🏆', bg: 'bg-yellow-100 text-yellow-900', price: 4200 },
];

export const ALL_AVATARS: readonly AvatarItem[] = [...AVATARS, ...UNLOCKABLE_AVATARS];

export function getAvatar(avatarId: string): AvatarItem {
  return ALL_AVATARS.find((a) => a.id === avatarId) ?? AVATARS[0];
}

export type StudentThemeId =
  | 'sky'
  | 'london'
  | 'jungle'
  | 'savannah'
  | 'ocean'
  | 'candy'
  | 'dino'
  | 'volcano'
  | 'castle'
  | 'aurora'
  | 'galaxy'
  | 'royal_palace';

export interface StudentThemeOption {
  id: StudentThemeId;
  label: string;
  emoji: string;
  price: number;
  isDark: boolean;
  tagline: string;
  bgClass: string;
  previewClass: string;
  headerClass: string;
  headerTitleClass: string;
  headerSubtitleClass: string;
  sectionHeadingClass: string;
  sectionLabelClass: string;
  cardAccentBorder: string;
  progressBarClass: string;
}

export const STUDENT_THEMES: readonly StudentThemeOption[] = [
  {
    id: 'sky',
    label: 'Cielo Clásico',
    emoji: '☀️',
    price: 0,
    isDark: false,
    tagline: '¡Día soleado para aprender inglés!',
    bgClass: 'from-sky-100 via-sky-50 to-emerald-50',
    previewClass: 'from-sky-400 to-emerald-400',
    headerClass: 'border-sky-200 bg-white/95 text-slate-900',
    headerTitleClass: 'text-slate-900',
    headerSubtitleClass: 'text-emerald-700',
    sectionHeadingClass: 'text-slate-900',
    sectionLabelClass: 'text-slate-600',
    cardAccentBorder: 'border-sky-200',
    progressBarClass: 'from-emerald-400 to-green-500',
  },
  {
    id: 'london',
    label: 'Aventura en Londres',
    emoji: '🚌',
    price: 280,
    isDark: false,
    tagline: 'Welcome to London · Big Ben & Red Bus!',
    bgClass: 'from-sky-100 via-rose-50/70 to-blue-100/80',
    previewClass: 'from-blue-700 via-indigo-600 to-rose-500',
    headerClass: 'border-rose-400/70 bg-gradient-to-r from-blue-900 via-blue-800 to-rose-700 text-white',
    headerTitleClass: 'text-white',
    headerSubtitleClass: 'text-sky-100',
    sectionHeadingClass: 'text-slate-900',
    sectionLabelClass: 'text-blue-900',
    cardAccentBorder: 'border-rose-300',
    progressBarClass: 'from-rose-500 via-amber-400 to-blue-600',
  },
  {
    id: 'jungle',
    label: 'Selva Exploradora',
    emoji: '🌴',
    price: 450,
    isDark: false,
    tagline: 'Into the Jungle · Exploración tropical',
    bgClass: 'from-emerald-100 via-lime-50 to-teal-100/80',
    previewClass: 'from-emerald-600 to-lime-500',
    headerClass: 'border-lime-400/70 bg-gradient-to-r from-emerald-800 via-teal-700 to-lime-600 text-white',
    headerTitleClass: 'text-white',
    headerSubtitleClass: 'text-lime-100',
    sectionHeadingClass: 'text-slate-900',
    sectionLabelClass: 'text-emerald-900',
    cardAccentBorder: 'border-emerald-300',
    progressBarClass: 'from-lime-400 via-emerald-500 to-teal-500',
  },
  {
    id: 'savannah',
    label: 'Sabana Dorada',
    emoji: '🦒',
    price: 650,
    isDark: false,
    tagline: 'Golden Safari · Atardecer entre jirafas',
    bgClass: 'from-amber-100 via-orange-50 to-yellow-100/80',
    previewClass: 'from-amber-600 via-orange-500 to-yellow-400',
    headerClass: 'border-amber-400/70 bg-gradient-to-r from-amber-800 via-orange-700 to-yellow-600 text-white',
    headerTitleClass: 'text-white',
    headerSubtitleClass: 'text-amber-100',
    sectionHeadingClass: 'text-slate-900',
    sectionLabelClass: 'text-amber-950',
    cardAccentBorder: 'border-amber-300',
    progressBarClass: 'from-yellow-400 via-amber-500 to-orange-600',
  },
  {
    id: 'ocean',
    label: 'Fondo Marino',
    emoji: '🐠',
    price: 850,
    isDark: false,
    tagline: 'Deep Blue Sea · Submarino y corales',
    bgClass: 'from-cyan-100 via-sky-50 to-teal-100/90',
    previewClass: 'from-cyan-600 via-sky-500 to-teal-500',
    headerClass: 'border-cyan-400/70 bg-gradient-to-r from-cyan-800 via-sky-700 to-teal-600 text-white',
    headerTitleClass: 'text-white',
    headerSubtitleClass: 'text-cyan-100',
    sectionHeadingClass: 'text-slate-900',
    sectionLabelClass: 'text-cyan-900',
    cardAccentBorder: 'border-cyan-300',
    progressBarClass: 'from-cyan-400 via-sky-500 to-teal-500',
  },
  {
    id: 'candy',
    label: 'Mundo Dulce',
    emoji: '🍭',
    price: 1100,
    isDark: false,
    tagline: 'Sweet Wonderland · Nubes de azúcar y color',
    bgClass: 'from-pink-100 via-rose-50 to-fuchsia-100/80',
    previewClass: 'from-pink-500 via-rose-400 to-amber-300',
    headerClass: 'border-pink-400/70 bg-gradient-to-r from-pink-700 via-rose-600 to-fuchsia-600 text-white',
    headerTitleClass: 'text-white',
    headerSubtitleClass: 'text-pink-100',
    sectionHeadingClass: 'text-slate-900',
    sectionLabelClass: 'text-rose-900',
    cardAccentBorder: 'border-pink-300',
    progressBarClass: 'from-pink-500 via-rose-400 to-amber-400',
  },
  {
    id: 'dino',
    label: 'Parque Jurásico',
    emoji: '🦕',
    price: 1350,
    isDark: false,
    tagline: 'Dino Valley · Aventura prehistórica',
    bgClass: 'from-amber-100 via-lime-50 to-orange-100/80',
    previewClass: 'from-lime-600 via-amber-500 to-orange-500',
    headerClass: 'border-amber-400/70 bg-gradient-to-r from-emerald-900 via-lime-700 to-amber-600 text-white',
    headerTitleClass: 'text-white',
    headerSubtitleClass: 'text-amber-100',
    sectionHeadingClass: 'text-slate-900',
    sectionLabelClass: 'text-amber-950',
    cardAccentBorder: 'border-amber-300',
    progressBarClass: 'from-lime-500 via-amber-500 to-orange-500',
  },
  {
    id: 'volcano',
    label: 'Isla Volcán',
    emoji: '🌋',
    price: 1700,
    isDark: true,
    tagline: 'Lava Island · Energía volcánica nocturna',
    bgClass: 'from-stone-950 via-red-950 to-orange-950',
    previewClass: 'from-stone-900 via-red-700 to-orange-500',
    headerClass: 'border-orange-500/40 bg-gradient-to-r from-stone-950 via-red-900 to-orange-700 text-white',
    headerTitleClass: 'text-white',
    headerSubtitleClass: 'text-amber-200',
    sectionHeadingClass: 'text-white',
    sectionLabelClass: 'text-orange-200',
    cardAccentBorder: 'border-orange-400',
    progressBarClass: 'from-amber-400 via-orange-500 to-red-500',
  },
  {
    id: 'castle',
    label: 'Castillo Medieval',
    emoji: '🏰',
    price: 2100,
    isDark: false,
    tagline: 'Royal Kingdom · Caballeros y dragones',
    bgClass: 'from-violet-100 via-amber-50/70 to-rose-100/70',
    previewClass: 'from-indigo-700 via-purple-600 to-amber-500',
    headerClass: 'border-amber-400/70 bg-gradient-to-r from-slate-800 via-purple-800 to-amber-700 text-white',
    headerTitleClass: 'text-white',
    headerSubtitleClass: 'text-amber-100',
    sectionHeadingClass: 'text-slate-900',
    sectionLabelClass: 'text-purple-950',
    cardAccentBorder: 'border-purple-300',
    progressBarClass: 'from-purple-500 via-rose-500 to-amber-400',
  },
  {
    id: 'aurora',
    label: 'Aurora Polar',
    emoji: '❄️',
    price: 2600,
    isDark: true,
    tagline: 'Northern Lights · Noche ártica mágica',
    bgClass: 'from-slate-950 via-teal-950 to-emerald-950',
    previewClass: 'from-slate-900 via-teal-600 to-emerald-400',
    headerClass: 'border-teal-400/40 bg-gradient-to-r from-slate-950 via-teal-900 to-emerald-800 text-white',
    headerTitleClass: 'text-white',
    headerSubtitleClass: 'text-teal-200',
    sectionHeadingClass: 'text-white',
    sectionLabelClass: 'text-teal-200',
    cardAccentBorder: 'border-teal-400',
    progressBarClass: 'from-teal-400 via-emerald-400 to-cyan-400',
  },
  {
    id: 'galaxy',
    label: 'Galaxia Estelar',
    emoji: '🌌',
    price: 3200,
    isDark: true,
    tagline: 'Space Mission · Ready for liftoff!',
    bgClass: 'from-slate-950 via-indigo-950 to-violet-950',
    previewClass: 'from-indigo-700 via-violet-600 to-fuchsia-500',
    headerClass: 'border-violet-500/40 bg-gradient-to-r from-slate-950 via-indigo-900 to-fuchsia-900 text-white',
    headerTitleClass: 'text-white',
    headerSubtitleClass: 'text-cyan-200',
    sectionHeadingClass: 'text-white',
    sectionLabelClass: 'text-indigo-200',
    cardAccentBorder: 'border-violet-400',
    progressBarClass: 'from-cyan-400 via-violet-400 to-fuchsia-500',
  },
  {
    id: 'royal_palace',
    label: 'Palacio Dorado',
    emoji: '👑',
    price: 4000,
    isDark: false,
    tagline: 'Grand Royal Palace · Edición Legendaria',
    bgClass: 'from-amber-100 via-yellow-50 to-rose-100/80',
    previewClass: 'from-amber-600 via-yellow-500 to-rose-600',
    headerClass: 'border-yellow-400 bg-gradient-to-r from-amber-900 via-amber-700 to-rose-800 text-white',
    headerTitleClass: 'text-white',
    headerSubtitleClass: 'text-yellow-100',
    sectionHeadingClass: 'text-slate-900',
    sectionLabelClass: 'text-amber-950',
    cardAccentBorder: 'border-amber-400',
    progressBarClass: 'from-yellow-400 via-amber-500 to-rose-500',
  },
];

export function getStudentTheme(themeId: string | null | undefined): StudentThemeOption {
  return STUDENT_THEMES.find((t) => t.id === themeId) ?? STUDENT_THEMES[0];
}

export type AvatarFrameId =
  | 'classic'
  | 'emerald'
  | 'union'
  | 'sunset'
  | 'gold'
  | 'rainbow'
  | 'frost'
  | 'lava'
  | 'neon'
  | 'diamond'
  | 'royal'
  | 'mythic';

export interface AvatarFrameOption {
  id: AvatarFrameId;
  label: string;
  emoji: string;
  price: number;
  ringClass: string;
  description: string;
}

export const AVATAR_FRAMES: readonly AvatarFrameOption[] = [
  {
    id: 'classic',
    label: 'Clásico',
    emoji: '⬜',
    price: 0,
    ringClass: 'ring-2 ring-slate-200 bg-white',
    description: 'Borde limpio por defecto.',
  },
  {
    id: 'emerald',
    label: 'Bosque Esmeralda',
    emoji: '💚',
    price: 160,
    ringClass: 'bg-gradient-to-tr from-emerald-500 via-lime-400 to-teal-500 p-[3px] shadow-xs',
    description: 'Marco verde brillante.',
  },
  {
    id: 'union',
    label: 'Estrella Británica',
    emoji: '🇬🇧',
    price: 300,
    ringClass: 'bg-gradient-to-tr from-blue-700 via-white to-rose-600 p-[3px] shadow-sm',
    description: 'Colores de Londres.',
  },
  {
    id: 'sunset',
    label: 'Atardecer Dorado',
    emoji: '🌅',
    price: 460,
    ringClass: 'bg-gradient-to-tr from-orange-500 via-amber-400 to-pink-500 p-[3px] shadow-sm',
    description: 'Degradado cálido de verano.',
  },
  {
    id: 'gold',
    label: 'Oro Campeón',
    emoji: '🥇',
    price: 650,
    ringClass: 'bg-gradient-to-tr from-amber-500 via-yellow-300 to-orange-500 p-[3px] shadow-sm',
    description: 'Brillo dorado de campeón.',
  },
  {
    id: 'rainbow',
    label: 'Arcoíris',
    emoji: '🌈',
    price: 900,
    ringClass: 'bg-gradient-to-tr from-rose-500 via-amber-400 via-emerald-400 to-sky-500 p-[3px] shadow-sm',
    description: 'Todos los colores juntos.',
  },
  {
    id: 'frost',
    label: 'Hielo Ártico',
    emoji: '❄️',
    price: 1200,
    ringClass: 'bg-gradient-to-tr from-cyan-400 via-sky-200 to-blue-600 p-[3px] shadow-sm',
    description: 'Cristal polar luminoso.',
  },
  {
    id: 'lava',
    label: 'Fuego Volcánico',
    emoji: '🔥',
    price: 1550,
    ringClass: 'bg-gradient-to-tr from-red-600 via-orange-500 to-yellow-400 p-[3.5px] shadow-md',
    description: 'Marco ardiente de energía.',
  },
  {
    id: 'neon',
    label: 'Neón Galáctico',
    emoji: '⚡',
    price: 1950,
    ringClass: 'bg-gradient-to-tr from-fuchsia-500 via-violet-500 to-cyan-400 p-[3.5px] shadow-md',
    description: 'Energía espacial vibrante.',
  },
  {
    id: 'diamond',
    label: 'Diamante Puro',
    emoji: '💎',
    price: 2500,
    ringClass: 'bg-gradient-to-tr from-cyan-300 via-white to-sky-500 p-[3.5px] shadow-md ring-2 ring-cyan-200',
    description: 'Brillo cristalino legendario.',
  },
  {
    id: 'royal',
    label: 'Corona Real',
    emoji: '👑',
    price: 3100,
    ringClass: 'bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 p-[3.5px] shadow-md',
    description: 'Marco legendario con corona.',
  },
  {
    id: 'mythic',
    label: 'Aura Mítica',
    emoji: '✨',
    price: 3900,
    ringClass: 'bg-gradient-to-tr from-yellow-300 via-fuchsia-500 to-indigo-600 p-[4px] shadow-lg ring-2 ring-amber-300',
    description: 'El marco más exclusivo de toda la tienda.',
  },
];

export function getAvatarFrame(frameId: string | null | undefined): AvatarFrameOption {
  return AVATAR_FRAMES.find((f) => f.id === frameId) ?? AVATAR_FRAMES[0];
}

export interface StudentTitleOption {
  id: string;
  label: string;
  emoji: string;
  price: number;
  badgeClass: string;
}

export const STUDENT_TITLES: readonly StudentTitleOption[] = [
  {
    id: 'word_scout',
    label: 'Word Scout',
    emoji: '🔎',
    price: 150,
    badgeClass: 'bg-sky-100 text-sky-900 border-sky-300',
  },
  {
    id: 'tea_lover',
    label: 'Tea Time Fan',
    emoji: '🫖',
    price: 240,
    badgeClass: 'bg-rose-100 text-rose-900 border-rose-300',
  },
  {
    id: 'story_lover',
    label: 'Story Explorer',
    emoji: '📚',
    price: 340,
    badgeClass: 'bg-emerald-100 text-emerald-900 border-emerald-300',
  },
  {
    id: 'listening_pro',
    label: 'Listening Ninja',
    emoji: '🎧',
    price: 460,
    badgeClass: 'bg-indigo-100 text-indigo-900 border-indigo-300',
  },
  {
    id: 'reading_star',
    label: 'Reading Star',
    emoji: '📖',
    price: 580,
    badgeClass: 'bg-amber-100 text-amber-900 border-amber-300',
  },
  {
    id: 'pronunciation_ace',
    label: 'Speaking Ace',
    emoji: '🗣️',
    price: 720,
    badgeClass: 'bg-cyan-100 text-cyan-900 border-cyan-300',
  },
  {
    id: 'grammar_ninja',
    label: 'Grammar Wizard',
    emoji: '🪄',
    price: 900,
    badgeClass: 'bg-purple-100 text-purple-900 border-purple-300',
  },
  {
    id: 'verb_master',
    label: 'Verb Master',
    emoji: '⚡',
    price: 1100,
    badgeClass: 'bg-emerald-100 text-emerald-900 border-emerald-300',
  },
  {
    id: 'london_legend',
    label: 'London Legend',
    emoji: '🇬🇧',
    price: 1350,
    badgeClass: 'bg-blue-100 text-blue-900 border-blue-300',
  },
  {
    id: 'exam_hero',
    label: 'Exam Champion',
    emoji: '🏅',
    price: 1600,
    badgeClass: 'bg-orange-100 text-orange-900 border-orange-300',
  },
  {
    id: 'star_captain',
    label: 'Star Captain',
    emoji: '🚀',
    price: 1900,
    badgeClass: 'bg-violet-100 text-violet-900 border-violet-300',
  },
  {
    id: 'time_traveler',
    label: 'Time Traveler',
    emoji: '⏳',
    price: 2300,
    badgeClass: 'bg-fuchsia-100 text-fuchsia-900 border-fuchsia-300',
  },
  {
    id: 'royal_scholar',
    label: 'Oxford Scholar',
    emoji: '🎓',
    price: 2700,
    badgeClass: 'bg-teal-100 text-teal-900 border-teal-300',
  },
  {
    id: 'dragon_tamer',
    label: 'Dragon Tamer',
    emoji: '🐉',
    price: 3200,
    badgeClass: 'bg-lime-100 text-lime-900 border-lime-400',
  },
  {
    id: 'english_champion',
    label: 'English Champion',
    emoji: '🏆',
    price: 3700,
    badgeClass: 'bg-amber-100 text-amber-950 border-amber-400',
  },
  {
    id: 'grand_master',
    label: 'Grand Master of English',
    emoji: '👑',
    price: 4500,
    badgeClass: 'bg-yellow-100 text-amber-950 border-amber-500',
  },
];

export function getStudentTitle(titleId: string | null | undefined): StudentTitleOption | null {
  if (!titleId) return null;
  return STUDENT_TITLES.find((t) => t.id === titleId) ?? null;
}

export type ShopItemCategory = 'avatar' | 'theme' | 'frame' | 'title';

export function shopItemKey(category: ShopItemCategory, id: string): string {
  return `${category}:${id}`;
}

const SHOP_PRICE_MAP: Record<string, number> = (() => {
  const map: Record<string, number> = {};
  for (const a of ALL_AVATARS) map[shopItemKey('avatar', a.id)] = a.price;
  for (const t of STUDENT_THEMES) map[shopItemKey('theme', t.id)] = t.price;
  for (const f of AVATAR_FRAMES) map[shopItemKey('frame', f.id)] = f.price;
  for (const ti of STUDENT_TITLES) map[shopItemKey('title', ti.id)] = ti.price;
  return map;
})();

export function getShopItemPrice(itemKey: string): number {
  return SHOP_PRICE_MAP[itemKey] ?? 0;
}

export function computeSpentCoins(ownedItems: readonly string[]): number {
  const unique = new Set(ownedItems);
  let total = 0;
  for (const key of unique) {
    total += getShopItemPrice(key);
  }
  return total;
}

export function isItemOwned(
  itemKey: string,
  cosmetics: StudentCosmetics | null | undefined,
  currentAvatarId?: string,
): boolean {
  if (getShopItemPrice(itemKey) === 0) return true;
  if (cosmetics?.ownedItems.includes(itemKey)) return true;

  // Grandfather items already equipped before the shop migration
  if (currentAvatarId && itemKey === shopItemKey('avatar', currentAvatarId)) return true;
  if (cosmetics?.equippedTheme && itemKey === shopItemKey('theme', cosmetics.equippedTheme)) {
    return true;
  }
  if (cosmetics?.equippedFrame && itemKey === shopItemKey('frame', cosmetics.equippedFrame)) {
    return true;
  }
  if (cosmetics?.equippedTitle && itemKey === shopItemKey('title', cosmetics.equippedTitle)) {
    return true;
  }
  return false;
}

function themeStorageKey(studentId: string): string {
  return `englishapp_theme_${studentId}`;
}

export function getStoredStudentThemeId(studentId: string): StudentThemeId {
  try {
    const raw = localStorage.getItem(themeStorageKey(studentId));
    return getStudentTheme(raw).id;
  } catch {
    return 'sky';
  }
}

export function setStoredStudentThemeId(studentId: string, themeId: StudentThemeId): void {
  try {
    localStorage.setItem(themeStorageKey(studentId), themeId);
  } catch {
    // Ignore storage restrictions
  }
}
