import{T,mat,box,ball,rod,batch}from'./geometry.js';
export function person(parent,{pilot=false,seated=false}={}){
 const root=new T.Group();parent.add(root);const suit=mat(pilot?0x45695f:0xe8b650),skin=mat(0xf4e8d2),dark=mat(0x1a3345),metal=mat(0x809ba3),hair=mat(0x625951),body=new T.Group();root.add(body);
 const y=seated?.35:0;ball(body,suit,[0,1.04+y,0],[.38,.55,.27]);
 for(const side of[-1,1]){rod(body,dark,[side*.18,.77+y,0],[side*.2,.18+y,seated?-.5:0],.085);ball(body,dark,[side*.2,.12+y,seated?-.58:-.09],[.13,.11,.24]);box(body,metal,[side*.28,1.37+y,-.12],[.15,.08,.14]);}
 const head=new T.Group();head.position.y=1.87+y;root.add(head);ball(head,skin,[0,0,0],[.47,.52,.42]);ball(head,pilot?suit:dark,[0,.31,.03],[.49,.30,.44]);
 for(const side of[-1,1]){ball(head,dark,[side*.46,.01,0],[.09,.20,.17]);ball(head,skin,[side*.17,.03,-.391],[.035,.055,.026]);ball(head,dark,[side*.17,.04,-.416],[.022,.036,.014]);rod(head,hair,[side*.17-.07,.16,-.39],[side*.17+.07,.18,-.39],.021);}
 ball(head,skin,[0,-.08,-.44],[.07,.1,.08]);const smile=rod(head,dark,[-.09,-.23,-.38],[.09,-.23,-.38],.014);rod(head,metal,[.42,-.10,-.2],[.20,-.22,-.45],.025);ball(head,dark,[.17,-.22,-.46],[.07,.04,.04]);
 const arms=new T.Group();root.add(arms);function arm(side,target){const elbow=[side*.50,1.09+y,-.1];rod(arms,suit,[side*.32,1.34+y,0],elbow,.065);rod(arms,suit,elbow,target,.05);ball(arms,skin,target,[.09,.09,.09]);}
 arm(-1,[-.39,.96+y,-.58]);const rightSignal=new T.Group();rightSignal.position.set(.32,1.34+y,0);root.add(rightSignal);rod(rightSignal,suit,[0,0,0],[.18,-.25,-.1],.065);rod(rightSignal,suit,[.18,-.25,-.1],[.06,-.38,-.62],.05);ball(rightSignal,skin,[.06,-.38,-.62],[.09,.09,.09]);batch(rightSignal);batch(body);batch(head);batch(arms);
 return{root,head,arms,rightSignal,update(t,{salute=0}={}){head.rotation.z=.025*Math.sin(t*.8);head.rotation.x=.04*Math.sin(t*.5);rightSignal.rotation.x=salute*1.8;}};
}
export function cockpit(){
 const scene=new T.Scene();scene.background=new T.Color(0x81b7d0);scene.add(new T.HemisphereLight(0xe9f6ee,0x284356,3));const key=new T.DirectionalLight(0xffe3b6,3);key.position.set(-4,7,-3);scene.add(key);
 const root=new T.Group();scene.add(root);const navy=mat(0x183443),metal=mat(0x7c99a2),glass=mat(0x477c8c),orange=mat(0xeab36a),mint=mat(0x93cfb7);const actor=person(root,{pilot:true,seated:true});
 box(root,navy,[0,.7,.38],[1.1,1.5,.35]);box(root,navy,[0,.5,-1.35],[2.8,1,1.0]);box(root,metal,[0,1.02,-1.45],[3.0,.11,1.25]);
 for(const x of[-.9,0,.9]){box(root,navy,[x,1.1,-1.55],[.70,.06,.65]);box(root,mint,[x,1.14,-1.55],[.55,.015,.45]);for(let i=0;i<3;i++)box(root,navy,[x-.17+i*.15,1.16,-1.55],[.045,.02,.2+i*.04]);}
 rod(root,navy,[.38,.53,-.65],[.38,1.29,-.65],.055);ball(root,navy,[.38,1.28,-.65],[.08,.1,.07]);
 const throttle=new T.Group();throttle.position.set(-.51,.89,-.33);root.add(throttle);rod(throttle,metal,[0,0,0],[0,.30,-.15],.045);box(throttle,orange,[0,.30,-.15],[.20,.1,.12]);
 for(const s of[-1,1]){rod(root,navy,[s*1.45,.6,.85],[s*1.25,2.6,.85],.08);rod(root,navy,[s*1.25,2.6,.85],[s*.7,3.4,1.4],.075);}rod(root,navy,[-1.25,2.6,.85],[1.25,2.6,.85],.08);
 // Real controls and attached hands, rather than a joke about an automobile pedal.
 return{scene,actor,throttle,update(t){actor.update(t);const u=Math.max(0,Math.min(1,(t-32.6)/.85));throttle.rotation.x=-.12-u*.48;actor.arms.rotation.x=-u*.035;}};
}
