export type Expr = 'normal' | 'happy' | 'shy' | 'surprise';
export type Who = 'jeremy' | 'judy' | 'narration';

export type Line = {
  who: Who;
  text: string;
  expr?: Expr;
  outfit?: string;   // overrides default outfit for this beat
  acc?: string | null;
};

export type ChainStep = {
  key: string;       // texture key -> assets/items/<key>.svg
  name: string;
};

export type Chapter = {
  id: string;
  no: number;
  title: string;
  subtitle: string;
  place: string;
  chain: ChainStep[];       // index 0 = level 1 ... last = memento
  charges: number;          // generator taps allowed
  preplaced: number[];      // levels pre-seeded on the board (1-based)
  outfits: { jeremy: string; judy: string };
  accessories?: { jeremy?: string | null; judy?: string | null };
  intro: Line[];
  outro: Line[];
  mementoNote: string;      // line shown on the memento card
};

/** A content pack is exactly what a remote resource bundle will contain. */
export type ContentPack = {
  packVersion: number;
  lang: string;
  chapters: Chapter[];
};
