// Media for the landing page. Files live in public/media and ship next to index.html (not inlined), so the page
// stays light. Photos are generated landscape with the subject on the left; every slot crops from the left, which
// keeps a generator's corner watermark (bottom right) out of view. Leave a path undefined until its photo exists.
export const HERO_VIDEO = "media/hero.mp4";
export const HERO_POSTER = "media/hero-poster.jpg";

/** Stateroom photos by stateroom type id. */
export const STATEROOM_PHOTOS: Record<number, string | undefined> = {};
/** Venue photos by key. */
export const VENUE_PHOTOS: Record<string, string | undefined> = {};
