export const FEATURED_GAMES=['ghostline','faces','claw','mole','memory'];

export function mountFeaturedGames({document:doc=globalThis.document,games,gameTile}){
 const featured=doc.getElementById('arcade-favorites');
 if(!featured)return;
 games.forEach(game=>gameTile(game,featured).classList.add("featured-game"));
}
