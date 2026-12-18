"use client";
import {useEffect,useRef,useState} from "react";
import {flushSync} from "react-dom";
import {useTheme} from "next-themes";

const materials = [["light","Paper"],["dark","Graphite"]] as const;

// Sample the leading edge at fixed heights so adjacent polygons interpolate continuously.
function front(x:number,y:number){
 const w=innerWidth,h=innerHeight;
 const points=Array.from({length:57},(_,i)=>h*i/56);
 return Array.from({length:23},(_,frame)=>{
 const t=frame/22;
 const edge=points.map(v=>{
 const d=Math.abs(v-y)/h;
 const lag=.35*d+.12*d*d;
 const p=Math.max(0,Math.min(1,(t-lag)/.53));
 const ripple=Math.sin(Math.PI*p)*(.062*Math.sin(v/h*8-t*6)+.03*Math.sin(v/h*15+t*4));
 const left=x-(x+3)*p+w*ripple;
 const right=x+(w-x+3)*Math.min(1,p*3);
 return [left,right];
 });
 const coords=(side:number)=>edge.map((pair,i)=>`${pair[side].toFixed(1)}px ${points[i].toFixed(1)}px`);
 return {clipPath:'polygon('+[...coords(0),...coords(1).reverse()].join(',')+')'};
 });
}
export function ThemeToggle(){
 const {resolvedTheme,setTheme}=useTheme();
 const [mounted,mount]=useState(false);
 const pending=useRef<ViewTransition|null>(null);
 useEffect(()=>{
 mount(true);
 const stop=()=>pending.current?.skipTransition();
 window.addEventListener("scroll",stop,{passive:true});
 window.addEventListener("resize",stop);
 return ()=>{stop();window.removeEventListener("scroll",stop);window.removeEventListener("resize",stop)};
 },[]);
 function switchTo(theme:string,button:HTMLButtonElement){
 const interrupted=pending.current;
 interrupted?.skipTransition();
 pending.current=null;
 if(!document.startViewTransition||matchMedia("(prefers-reduced-motion: reduce)").matches||interrupted){
 setTheme(theme);return;
 }
 if(theme===resolvedTheme)return;
 const rect=button.getBoundingClientRect();
 const frames=front(rect.x+rect.width/2,rect.y+rect.height/2);
 const transition=document.startViewTransition(()=>{
 if(pending.current===transition)flushSync(()=>setTheme(theme));
 });
 pending.current=transition;
 transition.ready.then(()=>{
 if(pending.current!==transition)return;
 document.documentElement.animate(frames,{duration:740,easing:"cubic-bezier(.37,0,.19,1)",fill:"both",pseudoElement:"::view-transition-new(root)"});
 }).catch(()=>transition.skipTransition());
 transition.finished.finally(()=>{if(pending.current===transition)pending.current=null});
 }
 return <span className="dot" role="group" aria-label="Canvas material">
 {materials.map(([theme,name])=><button type="button" key={theme} aria-label={name} aria-pressed={mounted&&resolvedTheme===theme} data-material={theme}
 onPointerMove={e=>{if(e.pointerType!=="mouse")return;const r=e.currentTarget.getBoundingClientRect();e.currentTarget.style.setProperty("--pull",((e.clientX-r.left-r.width/2)*.13)+"px")}}
 onPointerLeave={e=>e.currentTarget.style.removeProperty("--pull")}
 onClick={e=>switchTo(theme,e.currentTarget)}
 onKeyDown={e=>{if(!["ArrowRight","ArrowLeft"].includes(e.key))return;e.preventDefault();const other=e.currentTarget.parentElement!.querySelector<HTMLButtonElement>(`button:not([data-material="${theme}"])`)!;other.focus();other.click()}}>
 <i aria-hidden="true"/><span aria-hidden="true">{name}</span>
 </button>)}
 </span>
}
