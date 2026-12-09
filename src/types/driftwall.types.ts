export type DriftWallTone = 'emerald' | 'gold' | 'crimson';

export interface AdminDriftWallCard {
  id: number;
  column_index: 1 | 2 | 3;
  sequence_number: number;
  title: string;
  category_caption: string;
  tone: DriftWallTone;
  image_url: string;
  image_preview: string;
  target_href: string;
  is_active: boolean;
  updated_at: string;
}

export interface AdminDriftWallUpdatePayload {
  sequence_number?: number;
  title?: string;
  category_caption?: string;
  tone?: DriftWallTone;
  image?: File | null;
  target_href?: string;
  is_active?: boolean;
}
