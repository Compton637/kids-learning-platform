import { cover as poster, planeArt, flightPlaces } from './art.js';
import { rocketCover, rocketArt } from './rocketart.js';

// Pictures by game, so a screen never has to know which game draws what.
export const coverPlace=game=>game.id==='rocket' ? 'space' : flightPlaces[game.id];
export const cover=game=>game.id==='rocket' ? rocketCover() : poster(game);
/** What the pilot flies in this game, in the paint of the chosen plane. */
export const craft=(game,plane,sideways=false)=>game.id==='rocket' ? rocketArt(plane,sideways) : planeArt(plane);
