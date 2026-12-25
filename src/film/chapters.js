// The film: one day, one camera move. Each chapter is a place. Between places the camera looks
// up, the hour moves on, and it comes down somewhere else.
// from/to: hour of the day. side: where the words sit, so the picture is framed in the free part.
export const CHAPTERS = [
  { id: 'clouds', from: 5.9, to: 7.2, side: 'center', open: true, load: () => import('./scenes/clouds.js') },
  { id: 'field', from: 7.2, to: 10.5, side: 'left', load: () => import('./scenes/field.js') },
  { id: 'road', from: 10.5, to: 15.8, side: 'right', load: () => import('./scenes/road.js') },
  { id: 'desk', from: 15.8, to: 18.1, side: 'left', load: () => import('./scenes/desk.js') },
  { id: 'quantum', from: 18.1, to: 19.6, side: 'right', load: () => import('./scenes/quantum.js') },
  { id: 'night', from: 19.6, to: 24, side: 'center', close: true, load: () => import('./scenes/night.js') },
];
