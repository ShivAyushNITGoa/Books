// The stick magnitude still scales these maximum speeds continuously.
export function groundSpeed(swimming,fast){return swimming?(fast?3.5:2):(fast?9:4);}
export function stickGroundSpeed(swimming){return swimming?3.5:11;}
export function boatSpeed(fast){return fast?32:22;}
export function manualFlightSpeed(speed,fast){return speed*(fast?1.5:1);}
