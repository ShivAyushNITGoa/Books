// Photo-documentary edition: the 3D world and camera direction are retired;
// only the shot lookup survives.
export function shotAt(shots,t){let i=0;while(i<shots.length-1&&t>=shots[i+1].start)i++;return shots[i];}
