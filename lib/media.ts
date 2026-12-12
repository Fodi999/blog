/** Screenshots of the new window of Monge 0.15.202 (04.12.2026, test window, full screen, English interface):
    `hero` — library parts with real threads in the render look (the home page's first screen);
    the standards library in the chat, a part built by words, its history tree and check, a sketch.
    `ribs` — the old window of 0.15.196 (20.11.2026): the ribs of a bar close up, the kernel's figure. */
export const shots: Record<'hero' | 'library' | 'words' | 'tree' | 'sketch' | 'checks' | 'parts' | 'ribs', { src: string; w: number; h: number; small?: string }> = {
  hero: { src: '/media/monge-window-hero.webp', w: 2560, h: 1607, small: '/media/monge-window-hero-1280.webp' },
  library: { src: '/media/monge-window-library.webp', w: 1600, h: 1004 },
  words: { src: '/media/monge-window-words.webp', w: 1600, h: 1004 },
  tree: { src: '/media/monge-window-tree.webp', w: 1600, h: 1004 },
  sketch: { src: '/media/monge-window-sketch.webp', w: 1600, h: 1004 },
  checks: { src: '/media/monge-window-checks.webp', w: 1600, h: 1004 },
  parts: { src: '/media/monge-window-parts.webp', w: 1600, h: 1004 },
  ribs: { src: '/media/monge-ribs.webp', w: 1100, h: 825 },
};

export type ShotId = keyof typeof shots;

/** The Monge chat of 0.15.235 (12.12.2026, test window, full screen, English interface, tasks typed in English):
    the window cropped to the part and the chat. `words` — a part by words and a question about its mass,
    `drawing` — the material and a drawing sheet in the chat, `library` — the ISO 4017 table and a bearing built
    by the kernel, `abilities` — the answer to «what can you do?». */
export const chatShots: Record<'words' | 'drawing' | 'library' | 'abilities', { src: string; w: number; h: number }> = {
  words: { src: '/media/monge-chat-words.webp', w: 1600, h: 1249 },
  drawing: { src: '/media/monge-chat-drawing.webp', w: 1600, h: 1249 },
  library: { src: '/media/monge-chat-library.webp', w: 1600, h: 1249 },
  abilities: { src: '/media/monge-chat-abilities.webp', w: 1600, h: 1249 },
};

export type ChatShotId = keyof typeof chatShots;
