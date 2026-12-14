/** Delivery clock: the VO is already sped 1.1×; everything keys off it. */
export const FPS = 30;
export const VO_SECONDS = 111.51;
export const TAIL = 3.6;                 // end-card tail after the last word
export const DURATION = VO_SECONDS + TAIL;
export const FRAMES = Math.round(DURATION * FPS);

/** Scene starts — one cut per narration beat (29 scenes). */
export const T = {
  kid: 0, teacher: 4.6, what: 8.6, candy: 11.2,
  warMoney: 13.1, fleet: 19.4, bonds: 23.5, iou: 27.4,
  problem: 31.0, piggy: 36.4, stamps: 41.0, fill: 47.0,
  challenge: 52.5, bicycle: 57.4, war: 60.0,
  schools: 61.4, pennies: 66.0, crazy: 68.7,
  jeeps: 69.7, parade: 76.0, cards: 79.4,
  bigger: 82.1, report: 86.5, odometer: 90.6,
  notwar: 95.4, huge: 99.8, showdown: 101.3,
  chapter: 104.5, outro: 110.45,
  end: DURATION,
};

export const CHAPTERS = [
  {index: 0,  name: 'cold open',        end: T.teacher},
  {index: 1,  name: 'teacher springs',  end: T.what},
  {index: 2,  name: 'wait what',        end: T.candy},
  {index: 3,  name: 'candy dream',      end: T.warMoney},
  {index: 4,  name: 'war bill',         end: T.fleet},
  {index: 5,  name: 'the fleet',        end: T.bonds},
  {index: 6,  name: 'war bonds',        end: T.iou},
  {index: 7,  name: 'iou interest',     end: T.problem},
  {index: 8,  name: 'twenty-five',      end: T.piggy},
  {index: 9,  name: 'piggy problem',    end: T.stamps},
  {index: 10, name: 'stamps',           end: T.fill},
  {index: 11, name: 'booklet fill',     end: T.challenge},
  {index: 12, name: 'the challenge',    end: T.bicycle},
  {index: 13, name: 'not a bicycle',    end: T.war},
  {index: 14, name: 'actual war',       end: T.schools},
  {index: 15, name: 'schools join',     end: T.pennies},
  {index: 16, name: 'pool pennies',     end: T.crazy},
  {index: 17, name: 'get crazy',        end: T.jeeps},
  {index: 18, name: 'ninety thousand',  end: T.parade},
  {index: 19, name: 'jeep parade',      end: T.cards},
  {index: 20, name: 'cards vs jeeps',   end: T.bigger},
  {index: 21, name: 'bigger number',    end: T.report},
  {index: 22, name: 'report',           end: T.odometer},
  {index: 23, name: 'seven fifteen',    end: T.notwar},
  {index: 24, name: 'not the whole war',end: T.huge},
  {index: 25, name: 'huge',             end: T.showdown},
  {index: 26, name: 'showdown',         end: T.chapter},
  {index: 27, name: 'chapter close',    end: T.outro},
  {index: 28, name: 'outro',            end: DURATION},
];
