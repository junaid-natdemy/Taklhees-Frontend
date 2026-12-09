export type GalleryCategoryId = string;

export interface GalleryPhotoItem {
  id: string;
  src: string;
  alt: string;
  title: string;
  category: GalleryCategoryId;
  objectPosition?: string;
  isFeatured?: boolean;
}

export interface GalleryCategoryMeta {
  id: GalleryCategoryId;
  title: string;
  description: string;
}

export interface GalleryPaginationResult {
  pageItems: readonly GalleryPhotoItem[];
  totalItems: number;
  totalPages: number;
  currentPage: number;
  startIndex: number;
  endIndex: number;
}

export const GALLERY_PAGE_SIZE = 10;

export const ALL_GALLERY_CATEGORY: GalleryCategoryMeta = {
  id: 'all',
  title: 'All Moments',
  description:
    'A curated collection of key moments, events and milestones from Takhlees.',
};

/**
 * Paginates photographs into pages of 10 items without loading
 * the entire collection into the DOM simultaneously.
 */
export function paginateGallery(
  photos: readonly GalleryPhotoItem[],
  page: number,
  pageSize = GALLERY_PAGE_SIZE
): GalleryPaginationResult {
  const totalItems = photos.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const currentPage = Math.max(1, Math.min(totalPages, page));
  const start = (currentPage - 1) * pageSize;
  const pageItems = photos.slice(start, start + pageSize);

  return {
    pageItems,
    totalItems,
    totalPages,
    currentPage,
    startIndex: totalItems === 0 ? 0 : start + 1,
    endIndex: start + pageItems.length,
  };
}
