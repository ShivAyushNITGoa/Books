/* Narrated story grammar: B is the recurring protagonist. A and C are
 * contextual coworkers, not alternating on-camera narrators. Insert shots
 * photograph actual 3D objects, never a second talking head. */
const S=(cast,sit,insert,visual,dramatic)=>({cast,sit,insert,visual,dramatic});
export const STORY=[
 S('hero',true,'papers','observe','Introduce B at work, then cut to the notes they are studying; the story begins with the listener.'),
 S('office',true,'papers','clutter','A busy coworker and a crowded desk put pressure on B before the pause.'),
 S('hero',true,'reaction','observe','Stay with B as attention shifts from the noise to a deliberate pause.'),
 S('hero',false,'clock','question','Leave the desk; a clock suggests the value of a pause.'),
 S('hero',false,'papers','plan','A single clear plan emerges among working notes.'),
 S('office',true,'papers','clutter','Show information overload through a cluttered desk, not a dialogue exchange.'),
 S('hero',true,'reaction','observe','B listens and lets the room finish.'),
 S('hero',false,'steps','observe','Follow B along the connecting corridor while considering the situation.'),
 S('hero',false,'board','plan','The studio board and B’s measured gesture suggest one useful idea.'),
 S('meeting',true,'papers','clutter','Introduce a workplace problem through the team and their scattered task notes.'),
 S('meeting',true,'clock','clutter','Agitation builds around the problem; a clock insert lets time pass while B stays attentive.'),
 S('hero',true,'reaction','observe','Hold on B listening before the decision.'),
 S('hero',true,'papers','plan','The meeting notes settle into a simple route toward a solution.'),
 S('meeting',true,'board','plan','Return to the room as attention moves to the shared plan.'),
 S('hero',true,'homePhone','observe','At home, an incoming message lights the phone on the sofa; the next shot cuts to B already holding it.'),
 S('hero',true,'phone','messages','Messages arrive; B repeatedly checks the phone.'),
 S('hero',false,'phone','pause','Outside, B lowers the phone and chooses to pause.'),
 S('hero',false,'reaction','question','The protagonist looks outward; pausing is not the same as silence.'),
 S('hero',true,'reaction','observe','The first practice is shown as listening without interruption.'),
 S('hero',false,'papers','question','At the work surface, B considers whether a thought is necessary.'),
 S('hero',false,'steps','pause','B lowers the phone, sets a boundary and walks onward.'),
 S('hero',false,'sky','plan','A look up to the sky opens the story outward after the boundary.'),
 S('hero',false,'reaction','question','A private question at the corridor junction.'),
 S('hero',false,'papers','question','Two possible notes resolve to one considered choice.'),
 S('office',true,'papers','clutter','Return to the familiar busy desk, now understood differently.'),
 S('hero',true,'papers','plan','Return to the marked work note from the opening: it is now part of a clear, shared plan.')
];
