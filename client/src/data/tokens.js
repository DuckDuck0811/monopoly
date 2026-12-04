export const TOKENS = [
  {
    id: 'xe-may',
    imageSrc: '/tokens/xe-may.png',
    imageByDirection: {
      left: '/tokens/xe-may.png',
      right: '/tokens/xe-may.png',
      up: '/tokens/xe-may.png',
      down: '/tokens/xe-may.png',
    },
    alt: 'Quân xe máy',
    label: 'Xe máy',
    hex: '#c95442',
    color: 'coral',
    symbol: '★',
  },
  {
    id: 'xe-tai',
    imageSrc: '/tokens/xe-tai.png',
    imageByDirection: {
      left: '/tokens/xe-tai.png',
      right: '/tokens/xe-tai.png',
      up: '/tokens/xe-tai.png',
      down: '/tokens/xe-tai.png',
    },
    alt: 'Quân xe tải',
    label: 'Xe tải',
    hex: '#3b82f6',
    color: 'blue',
    symbol: '◆',
  },
  {
    id: 'xe-buyt',
    imageSrc: '/tokens/xe-buyt.png',
    imageByDirection: {
      left: '/tokens/xe-buyt.png',
      right: '/tokens/xe-buyt.png',
      up: '/tokens/xe-buyt.png',
      down: '/tokens/xe-buyt.png',
    },
    alt: 'Quân xe buýt',
    label: 'Xe buýt',
    hex: '#0ea5e9',
    color: 'sky',
    symbol: '▲',
  },
  {
    id: 'o-to',
    imageSrc: '/tokens/o-to.png',
    imageByDirection: {
      left: '/tokens/o-to.png',
      right: '/tokens/o-to.png',
      up: '/tokens/o-to.png',
      down: '/tokens/o-to.png',
    },
    alt: 'Quân ô tô',
    label: 'Ô tô',
    hex: '#8b5cf6',
    color: 'violet',
    symbol: '●',
  },
]

export function getTokenById(tokenId) {
  return TOKENS.find((t) => t.id === tokenId) || TOKENS[0]
}
