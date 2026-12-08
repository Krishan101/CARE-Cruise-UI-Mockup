// Media for the landing page. Files live in public/media and ship next to index.html (not inlined), so the page
// stays light. Photos are generated landscape with the subject on the left; the right edge, where the generator's watermark
// sat, was cut off when the files were prepared (stateroom photos 16:9, venue photos portrait). Leave a path undefined until its photo exists.
export const HERO_VIDEO = "media/hero.mp4";
export const HERO_POSTER = "media/hero-poster.jpg";

/** Stateroom photos by stateroom type id. */
export const STATEROOM_PHOTOS: Record<number, string | undefined> = {
  1: "media/photos/stateroom-haven-suite.jpg",
  2: "media/photos/stateroom-club-balcony.jpg",
  3: "media/photos/stateroom-family-large-balcony.jpg",
  4: "media/photos/stateroom-family-balcony.jpg",
  5: "media/photos/stateroom-oceanview.jpg",
  6: "media/photos/stateroom-inside.jpg",
  7: "media/photos/stateroom-studio.jpg",
};
/** Venue photos by key. These are cut portrait, already framed on the subject, so the flick cards centre them. */
export const VENUE_PHOTOS: Record<string, string | undefined> = {
  dining: "media/photos/venue-dining-room.jpg",
  pool: "media/photos/venue-pool-deck.jpg",
  theatre: "media/photos/venue-theatre.jpg",
  spa: "media/photos/venue-spa.jpg",
  bar: "media/photos/venue-bar.jpg",
  kids: "media/photos/venue-kids-club.jpg",
};
