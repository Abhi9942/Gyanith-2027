// Local X runs along each facade, local Y through the lobby.
export const districts={
 3:[44,102,.28,'Grid',0xff4523],
 4:[109,128,-.36,'Forge',0x39dcff],
 5:[160,94,-.65,'Pit',0xbc66ff],
 2:[240,111,-.24,'Stadium',0xff4273]
}
export function world(id,u,v,h){
 const [x,y,a]=districts[id],c=Math.cos(a),s=Math.sin(a)
 return [x+u*c-v*s,y+u*s+v*c,h]
}
export function local(id,x,y){
 const [u,v,a]=districts[id],c=Math.cos(a),s=Math.sin(a)
 return [(x-u)*c+(y-v)*s,(y-v)*c-(x-u)*s]
}
