// Pure workbench editing helpers, shared with Node regression tests.
export function frameCount(answers){return Math.round(Number(answers.durationSeconds)*30);}
export function fitShots(shots,total){
 if(!Number.isSafeInteger(total)||total<1||!Array.isArray(shots)||!shots.length||shots.length>1000||shots.length>total)throw Error('Cannot distribute shots over this timeline');
 return shots.map((s,i)=>({...structuredClone(s),startFrame:Math.floor(i*total/shots.length),endFrame:Math.floor((i+1)*total/shots.length)}));
}
export function splitLastShot(shots){
 if(!shots.length||shots.length>=1000)throw Error('Shot limit reached');
 const result=structuredClone(shots),last=result.at(-1),middle=Math.floor((last.startFrame+last.endFrame)/2);
 if(middle<=last.startFrame)throw Error('Last shot needs at least two frames to split');
 let n=shots.length+1;while(shots.some(s=>s.id==='shot-'+n))n++;
 const end=last.endFrame;last.endFrame=middle;
 result.push({id:'shot-'+n,startFrame:middle,endFrame:end,overrides:{},assets:[],acceptance:['Author and review this shot']});return result;
}
export function editBoundary(shots,index,endFrame){
 const result=structuredClone(shots);result[index].endFrame=endFrame;if(result[index+1])result[index+1].startFrame=endFrame;return result;
}
export function removeShot(shots,index){
 if(shots.length<=1)throw Error('Keep at least one shot');
 const result=structuredClone(shots),removed=result.splice(index,1)[0];
 if(index>0)result[index-1].endFrame=removed.endFrame;else result[0].startFrame=0;
 return result;
}
export function newIntent(answers){return {schemaVersion:1,id:'my-film',audience:'General viewers',goal:'Explain one observable idea clearly',answers:structuredClone(answers),assets:[],shots:[{id:'opening',startFrame:0,endFrame:frameCount(answers),overrides:{},assets:[],acceptance:['Author and review the opening']} ]};}
export function handoff(intent,resolution){return {schemaVersion:1,kind:'human-readable-agent-handoff',task:intent.goal,project:null,intentFile:intent.id+'.intent.json',requirements:{audience:intent.audience,appearance:intent.answers.visualStyle,dimension:intent.answers.dimension,pace:intent.answers.pace,tone:intent.answers.tone,previewAudio:intent.answers.previewAudio,audioInput:intent.answers.audioInput??'ask',voiceSource:intent.answers.voiceSource??'ask',effectsSource:intent.answers.effectsSource??'ask',musicSource:intent.answers.musicSource??'ask'},audioPreparation:structuredClone(resolution.audio?.scriptToAudio??null),changedPaths:[],checks:[{command:'workbench /api/intent',outcome:'passed',limits:'Contract validation only; not rendering, rights clearance or creative acceptance'}],blockers:resolution.blockers,nextAction:'Review preserved shot requirements; deliberately author a supported project. No commands or approvals are authorized by this handoff.',approvalsStillRequired:['topic','script','visual-bible','look','storyboard','preview','voice','build','delivery'],humanApprovalGranted:false,privacyReviewRequired:true};}
