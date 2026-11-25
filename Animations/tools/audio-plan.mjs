// Provider-neutral intake/planning only. Never downloads, generates, mixes or approves audio.
export const AUDIO_QUESTIONS=Object.freeze([
 {key:'audioInput',question:'What audio is available or should be made for this video? Full mix means an already combined soundtrack.',choices:['ask','full-mix','vo-only','separate-stems','create','hybrid','none']},
 {key:'voiceSource',question:'Where should voice-over/dialogue come from? Separate from preview silence and effects.',choices:['ask','provided','record','generate','internet','library','none']},
 {key:'effectsSource',question:'Where should sound effects/ambience come from?',choices:['ask','provided','record','generate','internet','library','procedural','none']},
 {key:'musicSource',question:'Where should music come from? Select none if not wanted.',choices:['ask','provided','record','generate','internet','library','procedural','none']}
]);
export function audioDefaults(input){
 const out={...input};for(const q of AUDIO_QUESTIONS)if(!Object.hasOwn(out,q.key))out[q.key]='ask';return out;
}
const STEPS={
 ask:'Ask the user; do not choose a provider, assume missing files, generate sound or inherit a previous request.',
 provided:'Inventory authorized supplied files and confirm role/content, transcript, channels, source offsets, trims and intended timeline placement. Keep the original unchanged.',
 record:'Agree performance/foley needs, microphone/room, speakers, consent and recording specifications. Record deliberately; retain original takes and an edit decision list.',
 generate:'Agree script or sound brief, voice identity permission, provider/local model, cost, privacy and license. Run only an explicitly authorized optional generation job; save actual output and provenance, not a claimed recording.',
 internet:'Locate candidate audio only with permission/network access. Verify original source, exact license/attribution/commercial and derivative terms, voice consent and allowed downloading; download deliberately, pin local bytes/hash and retain evidence. Publicly accessible is not cleared.',
 library:'Select from a user-authorized local/stock library. Record asset ID, license/receipt, attribution and usage restrictions; copy authorized source with a stable hash, not credentials.',
 procedural:'Author bounded deterministic local synthesis/cues and benchmark it. Existing procedural event/bed/score support is not arbitrary sound generation or an external-track importer.',
 none:'No track requested for this role. Do not substitute a tone, fake speech, music or silence for another explicitly requested track.'
};
export function planAudio(a){
 const selected=audioDefaults(a),blockers=[],warnings=[],{audioInput,previewAudio}=selected;
 for(const q of AUDIO_QUESTIONS)if(!q.choices.includes(selected[q.key]))throw Error('Invalid '+q.key);
 const tracks=audioInput==='full-mix'
  ?[{role:'master',origin:'provided',steps:STEPS.provided+' Treat the supplied full mix as one master. Do not add duplicate narration, music or effects. Ask whether it must be preserved exactly or may be remixed/normalized.'}]
  :['voice','effects','music'].map(role=>({role,origin:selected[role==='voice'?'voiceSource':role+'Source'],steps:STEPS[selected[role==='voice'?'voiceSource':role+'Source']]}));
 const unresolved=audioInput==='ask'?['audioInput']:[];
 if(audioInput!=='full-mix'&&audioInput!=='none')for(const t of tracks)if(t.origin==='ask')unresolved.push(t.role+'Source');
 if(unresolved.length)warnings.push('Audio intake unresolved: '+unresolved.join(', ')+'. Confirm supplied/generated/recorded/library/online choices for this request; no automatic acquisition.');
 if(audioInput==='none'&&previewAudio==='with-audio')blockers.push('Audio preview requested but audioInput is none; resolve the contradiction, do not silently render silence.');
 const network=tracks.filter(t=>t.origin==='internet');
 if(selected.offline==='yes'&&network.length)blockers.push('Online audio acquisition conflicts with offline=yes. Supply pre-cleared local files or explicitly revise the offline requirement.');
 if(tracks.some(t=>t.origin==='generate'))warnings.push('Generation is an optional external/local task, not a bundled TTS/SFX API. Confirm rights, consent, costs and privacy; offline generation requires an already available licensed local model.');
 if(audioInput==='full-mix'&&['voiceSource','effectsSource','musicSource'].some(k=>!['ask','none'].includes(selected[k])))blockers.push('Full-mix input plus separate source selections is ambiguous. Choose hybrid and specify what to preserve/add/replace; avoid double mixing.');
 if(audioInput==='none'&&['voiceSource','effectsSource','musicSource'].some(k=>!['ask','none'].includes(selected[k])))blockers.push('audioInput none conflicts with selected audio sources; preserve the choices and ask which requirement should change.');
 if(selected.voiceSource==='none'&&selected.narration!=='none')warnings.push('Narration requested but voiceSource is none. Clarify before narrated production; no fake voice/word evidence may fill the gap.');
 if(selected.voiceSource==='generate'&&selected.narration==='recording')warnings.push('Generated VO and recording narration declarations differ; confirm the intended source rather than silently rewriting either choice.');
 const needsImport=audioInput==='full-mix'||audioInput==='separate-stems'||audioInput==='hybrid'||tracks.some(t=>t.role!=='voice'&&!['ask','none','procedural'].includes(t.origin));
 if(needsImport){
  warnings.push('Root mixer currently accepts configured narration plus authored procedural sound, not an arbitrary premixed master or imported external SFX/music stems. Intake records intent only; external stem/master integration needs implementation and audio QA.');
  if(previewAudio==='with-audio')blockers.push('Requested supplied master/external-stem preview needs an audio import/mix adapter; planning does not make it renderable. Do not stuff a full mix into the clean-voice path.');
 }
 return {kind:'advisory-audio-intake',input:audioInput,previewAudio,tracks:audioInput==='none'?[]:tracks,unresolved,
  mixPolicy:audioInput==='full-mix'?'preserve-master-until-user-authorizes-changes':'confirm-stem-placement-gain-ducking-trims-and-mix',
  checks:['Decode actual bytes; extension is not a codec/container guarantee. Check duration, sample rate, channels, silence, clipping and corruption.',
   'Record source/license/consent/attribution and original SHA256; private VO stays local. Never commit secrets, private recordings or uncleared downloads.',
   'Agree audio-led versus picture-led timing. Preserve source in/out and offsets on the shared 30 fps timeline; no automatic truncation, stretching or repeated retiming.',
   'For speech, match the approved transcript and correct measured word boundaries against the actual recording. For SFX/music, use cue/source timing rather than fabricated words.',
   'Review loudness/true peak, clipping, channel/downmix behavior, transitions, intelligibility, missing/duplicated sound and sync by full decode and listening.'],
  alternatives:['Supplied complete soundtrack','Supplied VO only with optional added sound','Separate VO/dialogue, SFX/ambience and music stems','New consented recording or generated VO/SFX/music','Rights-cleared online or local/stock-library audio','Deterministic procedural sound','Hybrid sources or a silent preview; other arrangements belong in asset notes and require clarification'],
  support:{sourcePlanning:true,downloads:false,generation:false,automaticImport:false,arbitraryStemMixing:false,premixedMasterPassthrough:false,interactivePlayerAudio:false,rootPreviewModes:['silent','narration','mix','soundtrack'],finalVoiceAndApprovalGatesUnchanged:true},
  blockers,warnings,execution:'No acquisition, media processing, service call, project write, render or approval is performed.'};
}
