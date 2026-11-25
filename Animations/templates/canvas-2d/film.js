// Original vector timing demo: not an authored story or an approved treatment.
export const scene={background:'#173f5f',shots:[{id:'opening',startFrame:0,endFrame:150,
 frame(t){return [
  {id:'title-card',type:'rect',x:.13,y:.14,w:.74,h:.12,fill:'#214f70'},
  {id:'heading',type:'text',x:.5,y:.22,text:'VECTOR MOTION',size:.075,fill:'#f4c95d',align:'center'},
  {id:'track',type:'line',x:.18,y:.55,x2:.82,y2:.55,stroke:'#91b8c9',lineWidth:.008},
  {id:'moving-disc',type:'circle',subject:true,x:.5+.24*Math.sin(t*1.5),y:.55,r:.105,fill:'#2f9e9a',stroke:'#f4c95d',lineWidth:.015},
  {id:'footer',type:'text',x:.5,y:.83,text:'UNAPPROVED DEMO',size:.045,fill:'#ffffff',align:'center'}
 ];}
}],audio:{events:[],beds:[],music:{on:false}}};
