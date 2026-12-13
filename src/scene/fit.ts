import type { Band } from "../components/scene-slot";

export type Fit = { zoom: number; ox: number; oy: number };

/**
 * Frames the room in a canvas of w x h: the camera zoom, and the view offset
 * that puts the room's centre where the layout wants it. Same >860px
 * breakpoint as styles.css. No three.js here, so the loader can use it to
 * sit where the room will appear.
 */
export function fitRoom(w: number, h: number, band: Band): Fit {
  if (band) {
    // The canvas is only the page band (.stage-inner): the room sits on
    // the right of the content column, taller than the band, so the
    // cards below cut off its base. A post's band is shorter and shows
    // mostly the top of the room.
    const post = band === "post";
    const desk = w > 860;
    const z = desk ? (h + (post ? 210 : 110)) / 6.9 : Math.min(w / 7.6, (h + 60) / 6.9);
    const pad = Math.max(48, (w - 1180) / 2);
    const centreX = desk ? w - pad - 3.65 * z - (post ? 40 : 0) : w / 2 + (post ? w * 0.18 : 0);
    return { zoom: z, ox: w / 2 - centreX, oy: h / 2 - h * (post ? 0.38 : 0.64) };
  }
  if (w > 860) {
    // Inside the hero band (.hero min-height), 62% across the 1180px
    // content column, a little larger than the band so the name and the
    // cards overlap the room.
    // The hero fills what the cards leave of the screen (.hero-home).
    const hero = document.querySelector<HTMLElement>(".hero-home");
    const band = hero ? hero.offsetHeight : Math.min(Math.max(480, h * 0.64), 760);
    const pad = Math.max(48, (w - 1180) / 2);
    const centreX = pad + (w - 2 * pad) * 0.62;
    const z = Math.min((band + 70) / 6.9, (w * 0.62) / 7.3);
    return { zoom: z, ox: w / 2 - centreX, oy: h / 2 - (band / 2 + 62) };
  } else {
    // Under the two-row header, with the hero text right below it.
    const z = w / 7.6;
    return { zoom: z, ox: 0, oy: h / 2 - (100 + z * 3.45) };
  }
}

/** Where the room's centre lands in the canvas, in CSS pixels. */
export function roomCentre(w: number, h: number, band: Band) {
  const f = fitRoom(w, h, band);
  return { x: w / 2 - f.ox, y: h / 2 - f.oy };
}
