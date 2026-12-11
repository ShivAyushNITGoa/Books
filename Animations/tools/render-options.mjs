// Preview audio is a per-invocation selection, independent of final-render approval gates.
export const PREVIEW_AUDIO_MODES=Object.freeze(['silent','narration','mix','soundtrack','master']);
export function renderAudioMode({final=false,previewAudio='silent'}={}){
 if(typeof final!=='boolean'||!PREVIEW_AUDIO_MODES.includes(previewAudio))throw Error('Preview audio must be silent, narration, mix, soundtrack or master');
 if(final&&previewAudio!=='silent')throw Error('Preview audio selection cannot override final rendering');
 return final?'mix':previewAudio;
}
export function parseRenderOptions(args){
 const options={final:false,overwrite:false,previewAudio:'silent'};const seen=new Set();
 for(let i=0;i<args.length;i++){
  const flag=args[i];
  if(!['--final','--overwrite','--audio'].includes(flag)||seen.has(flag))throw Error('Unknown or repeated render option: '+flag);
  seen.add(flag);
  if(flag==='--audio'){
   const value=args[++i];if(!PREVIEW_AUDIO_MODES.includes(value))throw Error('--audio requires silent, narration, mix, soundtrack or master');
   options.previewAudio=value;
  }else options[flag.slice(2)]=true;
 }
 if(options.final&&seen.has('--audio'))throw Error('--audio is for previews; --final always uses the approved full mix');
 return options;
}
export function audioContract(mode,record,audio,{expectedAudio}={}){
 if(!['preview','final'].includes(mode))throw Error('Unknown QA mode');
 if(expectedAudio!==undefined&&!PREVIEW_AUDIO_MODES.includes(expectedAudio))throw Error('Unknown expected audio mode');
 const selected=record.audioMode??(mode==='final'?'mix':'silent');const failures=[];
 if(record.mode!==mode)failures.push('Render record mode mismatch');
 if(!PREVIEW_AUDIO_MODES.includes(selected))failures.push('Invalid recorded audio mode');
 if(mode==='final'&&selected!=='mix')failures.push('Final render must use full mix');
 if(expectedAudio!==undefined&&selected!==expectedAudio)failures.push('Audio selection differs from requested QA mode');
 if(selected==='silent'&&audio)failures.push('Silent preview contains unexpected audio');
 if(selected!=='silent'&&!audio)failures.push('Required audio missing');
 if(audio&&(audio.codec_name!=='aac'||Number(audio.sample_rate)!==48000||audio.channels!==2))failures.push('Audio specification mismatch');
 return {audioMode:selected,failures};
}
