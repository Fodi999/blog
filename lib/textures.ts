import data from '@/data/textures.json';

/* The Monge texture library: surfaces made by Monge's own procedural generator (cad_materials::procedural in the Monge
   repo), packed by scripts/textures/package.py. Files live in R2 under textures/<slug>/<version>/ and are served by
   /api/files like the library's models. Only own textures are listed: no photo, scan or downloaded set. */

export type TextureFile = {
  res: '1k' | '2k' | '4k';
  px: number;
  key: string;
  bytes: number;
  sha256: string;
  octaves: number;
  generate_ms: number;
  write_ms: number;
  rough_avg: number;
  relief_um: number;
};

export type Texture = {
  slug: string;
  version: string;
  name: string;
  category: string;
  tile_mm: number;
  base: [number, number, number];
  metal: number;
  rough_avg: number;
  normal_rms: number;
  /** a colour map (the colour varies — a passivation's tint); its average is `base` */
  colour?: boolean;
  /** what finish it shows — a look, never a claim of conformity */
  finish?: { en: string; pl: string; ru: string };
  files: TextureFile[];
  /** `render_monge` — a Monge Render picture; a surface that has none shows `close`, a close-up of the grain (three.js) */
  assets: { normal_gl: string; roughness: string; render_monge?: string; close?: string; render_three: string; tile: string; color?: string };
};

export const textures = data as Texture[];

export const textureOf = (slug: string): Texture | undefined => textures.find((t) => t.slug === slug);

/** The URL a key is served at (same origin, R2 through /api/files). */
export const fileUrl = (key: string, download = false) => `/api/files/${key}${download ? '?download=1' : ''}`;

/** SHA-256 (hex) of a texture archive by its R2 key, for Repr-Digest. */
export function textureSha(key: string): string | undefined {
  return textures.flatMap((t) => t.files).find((f) => f.key === key)?.sha256;
}

export const fmtBytes = (n: number) => (n >= 1e6 ? `${(n / 1e6).toFixed(1)} MB` : `${Math.round(n / 1e3)} KB`);

/** Colours a plastic is tried on in its page's 3D view (linear RGB). The maps are the same for all of them: a plastic's
    colour is a number, not a map. Examples only — no RAL number and no maker's sample is claimed. The texture's own
    colour (`base`) goes first on the page. */
export const PLASTIC_COLOURS: { id: 'black' | 'grey' | 'white' | 'red' | 'orange' | 'yellow' | 'green' | 'blue'; rgb: [number, number, number] }[] = [
  { id: 'black', rgb: [0.012, 0.012, 0.014] },
  { id: 'grey', rgb: [0.42, 0.43, 0.45] },
  { id: 'white', rgb: [0.82, 0.82, 0.8] },
  { id: 'red', rgb: [0.5, 0.022, 0.018] },
  { id: 'orange', rgb: [0.85, 0.16, 0.008] },
  { id: 'yellow', rgb: [0.82, 0.5, 0.014] },
  { id: 'green', rgb: [0.022, 0.22, 0.06] },
  { id: 'blue', rgb: [0.014, 0.08, 0.35] },
];
