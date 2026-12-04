"use client";
import {useEffect,useRef} from "react";
import {durationTicks,locateTick,measureStart,measureTicks,midiToPitch,pitchToMidi,scoreTicks,activeVoices} from "@/lib/sequencer/model";
import {rollTick,snapTick,snapWriteTick} from "@/lib/sequencer/mouse-editing";
import {noteKey} from "@/lib/sequencer/note-selection";
import {tieChain,tieLinks} from "@/lib/sequencer/tie-chain";
import {PPQ,type NoteEvent,type Score} from "@/lib/sequencer/types";
import type {MouseEditing} from "./ScoreView";
import styles from "./sequencer.module.css";

export default function PianoRoll({score,selected,mouse,voiceId,onSelect,onSelectMany,individualPitches=false,locale,tick=null,positionTick=0}:{score:Score;selected:string[];mouse:MouseEditing;voiceId:Score["voices"][number]["id"];onSelect:(key:string,extend?:boolean)=>void;onSelectMany?:(keys:string[],additive:boolean)=>void;individualPitches?:boolean;locale:string;tick?:number|null;positionTick?:number}){
  const surface=useRef<HTMLDivElement>(null),cancelDrag=useRef<(()=>void)|null>(null);
  const grid=useRef<HTMLDivElement>(null);
  useEffect(()=>()=>cancelDrag.current?.(),[]);
  const events=activeVoices(score).flatMap(voice=>voice.events.map(event=>({voice,event})));
  // v5: the pieces of a tied note are drawn as one bar (only the first one is labelled, only the last one resizes).
  const links=mouse.joinTies?new Map(activeVoices(score).flatMap(voice=>[...tieLinks(voice.events)])):null;
  const noteWidth=(event:NoteEvent)=>links?.get(event.id)?.toNext?durationTicks(event)/PPQ*48:Math.max(12,durationTicks(event)/PPQ*48-2);
  const pitches=events.flatMap(e=>e.event.pitches.map(pitchToMidi));
  const low=Math.min(38,...pitches),high=Math.max(84,...pitches),es=locale==="es";
  useEffect(()=>{const container=surface.current;if(!container||tick===null)return;const x=70+tick/PPQ*48;
    if(x<container.scrollLeft+70||x>container.scrollLeft+container.clientWidth-30)container.scrollTo({left:Math.max(0,x-container.clientWidth/3),behavior:"auto"});
  },[tick]);
  const selectArea = (down: React.PointerEvent<HTMLDivElement>, select: NonNullable<typeof onSelectMany>, start: number) => {
    const host = grid.current;
    if (!host || !down.isPrimary) return;
    cancelDrag.current?.();
    const {clientX, clientY, pointerId, shiftKey, ctrlKey, metaKey} = down;
    const additive = shiftKey || ctrlKey || metaKey;
    const origin = host.getBoundingClientRect();
    const x = clientX - origin.left, y = clientY - origin.top;
    const box = document.createElement("div");
    box.className = styles.rollMarquee;
    box.dataset.testid = "roll-marquee";
    const area = (event: PointerEvent) => {
      const bounds = host.getBoundingClientRect();
      const endX = event.clientX - bounds.left, endY = event.clientY - bounds.top;
      return {left: Math.min(x, endX), right: Math.max(x, endX), top: Math.min(y, endY), bottom: Math.max(y, endY)};
    };
    const move = (event: PointerEvent) => {
      if (event.pointerId !== pointerId) return;
      const {left, right, top, bottom} = area(event);
      if (!box.isConnected && Math.hypot(right - left, bottom - top) < 5) return;
      if (!box.isConnected) host.append(box);
      Object.assign(box.style, {left: `${left}px`, top: `${top}px`, width: `${right - left}px`, height: `${bottom - top}px`});
    };
    const finish = (event: PointerEvent) => {
      if (event.pointerId !== pointerId) return;
      move(event);
      const dragged = box.isConnected;
      cleanup();
      if (!dragged) {
        if (!additive) mouse.onPosition(voiceId, start);
        return;
      }
      const rect = area(event), bounds = host.getBoundingClientRect();
      const ids = new Set<string>();
      for (const note of host.querySelectorAll<HTMLElement>("[data-roll-note]")) {
        const hit = note.getBoundingClientRect();
        if (hit.right >= bounds.left + rect.left && hit.left <= bounds.left + rect.right &&
            hit.bottom >= bounds.top + rect.top && hit.top <= bounds.top + rect.bottom) {
          ids.add(note.dataset.rollSelection!);
        }
      }
      select([...ids], additive);
    };
    const cancel = (event: PointerEvent) => {
      if (event.pointerId === pointerId) cleanup();
    };
    const cleanup = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", finish);
      window.removeEventListener("pointercancel", cancel);
      box.remove();
      cancelDrag.current = null;
    };
    cancelDrag.current = cleanup;
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", finish);
    window.addEventListener("pointercancel", cancel);
  };
  const drag=(e:React.PointerEvent<HTMLButtonElement>,event:NoteEvent,writtenPitch:string,selectionKey:string)=>{
    if(e.button!==0)return;e.preventDefault();e.stopPropagation();
    cancelDrag.current?.();
    if(mouse.tool==="erase"){mouse.onErase(event.id);return;}
    const selectionOnly=mouse.tool==="select"&&!!onSelectMany;
    const button=e.currentTarget,bounds=button.getBoundingClientRect(),resize=!links?.get(event.id)?.toNext&&e.clientX>bounds.right-12;
    const movePitch=individualPitches&&event.pitches.length>1&&!resize?mouse.onMovePitch:undefined;
    const anchor=movePitch?writtenPitch:event.pitches[0];
    const x=e.clientX,y=e.clientY;
    let heardPitch=anchor;mouse.onPreview(event.id,heardPitch,movePitch?anchor:undefined);
    const movedPitch=(delta:number)=>{
      const midi=Math.max(0,Math.min(127,pitchToMidi(anchor)-Math.round(delta/26)));
      return midi===pitchToMidi(anchor)?anchor:midiToPitch(midi);
    };
    const moves=mouse.tool==="write"||(!!mouse.dragWithSelect&&mouse.tool==="select");
    // v5: the other selected notes follow the drag on screen.
    const together=!!mouse.dragWithSelect&&selected.length>1&&selected.includes(event.id),tied=links?tieChain(score,event.id):[];
    const companions=(together||tied.length>1)&&surface.current
      ?[...surface.current.querySelectorAll<HTMLElement>("[data-roll-note]")].filter(el=>el!==button&&((together&&selected.includes(el.dataset.rollNote!))||tied.includes(el.dataset.rollNote!))):[];
    const move=(ev:PointerEvent)=>{if(selectionOnly)return;button.style.transform="translate("+(resize||movePitch?0:ev.clientX-x)+"px,"+(resize?0:ev.clientY-y)+"px)";if(resize)button.style.width=Math.max(12,bounds.width+ev.clientX-x)+"px";
      else{companions.forEach(el=>{el.style.transform=button.style.transform;});}
      if(!resize&&moves){const pitch=movedPitch(ev.clientY-y);if(pitch!==heardPitch){heardPitch=pitch;mouse.onPreview(event.id,pitch,movePitch?anchor:undefined);}}
    };
    const finish=(ev:PointerEvent)=>{
      window.removeEventListener("pointermove",move);window.removeEventListener("pointerup",finish);window.removeEventListener("pointercancel",cancel);
      mouse.onPreviewEnd();
      cancelDrag.current=null;
      button.style.transform="";button.style.width=noteWidth(event)+"px";
      companions.forEach(el=>{el.style.transform="";});
      if(Math.abs(ev.clientX-x)<4&&Math.abs(ev.clientY-y)<4){onSelect(selectionKey,e.shiftKey||(!!onSelectMany&&(e.ctrlKey||e.metaKey)));return;}
      if(selectionOnly)return;
      // v5 snap: the new length is a whole number of grid steps (v4 keeps its free resize).
      if(resize){const raw=durationTicks(event)+(ev.clientX-x)/48*PPQ;mouse.onMove(event.id,event.pitches[0],undefined,mouse.snap?Math.max(mouse.snap,Math.round(raw/mouse.snap)*mouse.snap):Math.max(PPQ/8,raw));}
      else if(moves){
        const pitch=movedPitch(ev.clientY-y);
        if(movePitch){if(pitch!==anchor)movePitch(event.id,anchor,pitch);return;}
        const raw=event.start+(ev.clientX-x)/48*PPQ,start=mouse.snap?snapTick(score,raw,mouse.snap):rollTick(score,raw,PPQ/8);
        mouse.onMove(event.id,pitch,start);
      }
    };
    const cancel=()=>{cancelDrag.current=null;companions.forEach(el=>{el.style.transform="";});mouse.onPreviewEnd();window.removeEventListener("pointermove",move);window.removeEventListener("pointerup",finish);window.removeEventListener("pointercancel",cancel);button.style.transform="";button.style.width=noteWidth(event)+"px";};
    cancelDrag.current=cancel;
    window.addEventListener("pointermove",move);window.addEventListener("pointerup",finish,{once:true});window.addEventListener("pointercancel",cancel,{once:true});
  };
  return <div ref={surface} className={styles.roll} data-testid="piano-roll"><div ref={grid} className={styles.rollInner} style={{width:70+scoreTicks(score)/PPQ*48}}>
    <div className={styles.rollMeasures}>{score.measures.map((measure,i)=><div key={measure.id} style={{left:70+measureStart(score,i+1)/PPQ*48,width:measureTicks(measure)/PPQ*48}}>{es?"Compás ":"Measure "}{i+1} · {measure.time.join("/")}</div>)}</div>
    {score.measures.map((measure,i)=><div key={measure.id} className={styles.rollBarline} style={{left:70+measureStart(score,i+1)/PPQ*48}}/>)}
    <div data-testid="roll-cursor" className={styles.rollCursor} style={{left:70+(tick??positionTick)/PPQ*48,background:tick===null?"#2563eb":"#e11d48"}}/>
    {Array.from({length:high-low+1},(_,i)=>high-i).map(midi=><div className={styles.rollRow} style={{background:[1,3,6,8,10].includes(midi%12)?"#f1f5f9":"#fff"}} key={midi}>
      <span className={styles.rollLabel}>{midiToPitch(midi)}</span><div className={styles.rollTrack} data-pitch={midiToPitch(midi)}
        onPointerDown={e=>{if(e.button!==0||mouse.tool==="erase"||e.target!==e.currentTarget)return;e.preventDefault();const x=e.clientX-e.currentTarget.getBoundingClientRect().left,start=mouse.snap?snapWriteTick(score,x/48*PPQ,mouse.snap):rollTick(score,x/48*PPQ,mouse.step);if(mouse.tool==="select"){if(onSelectMany)selectArea(e,onSelectMany,start);else mouse.onPosition(voiceId,start);}else mouse.onWrite(voiceId,start,midiToPitch(midi));}}
        onContextMenu={e=>e.preventDefault()}>
        {events.flatMap(({voice,event})=>event.pitches.filter(pitch=>pitchToMidi(pitch)===midi).map(pitch=>({voice,event,pitch}))).map(({voice,event,pitch})=>{
          const link=links?.get(event.id);
          const selectionKey=individualPitches&&event.pitches.length>1?noteKey(event.id,pitch):event.id;
          const pressed=selected.includes(event.id)||selected.includes(selectionKey);
          const label=individualPitches?pitch:midiToPitch(midi);
          return <button key={noteKey(event.id,pitch)}
          data-roll-note={event.id} data-roll-selection={selectionKey} data-tie={link?(link.fromPrevious?(link.toNext?"middle":"end"):(link.toNext?"start":undefined)):undefined} className={styles.rollNote} aria-pressed={pressed} aria-label={voice.name+", "+label+", "+(es?"compás ":"measure ")+locateTick(score,event.start).measure}
          onPointerDown={e=>drag(e,event,pitch,selectionKey)} onClick={e=>{if(e.detail===0)onSelect(selectionKey,e.shiftKey||(!!onSelectMany&&(e.ctrlKey||e.metaKey)));}}
          onContextMenu={e=>{e.preventDefault();e.stopPropagation();mouse.onErase(event.id);}}
          style={{left:event.start/PPQ*48,width:noteWidth(event),background:pressed?"#f59e0b":({melody:"#2563eb",soprano:"#ec4899",alto:"#f59e0b",tenor:"#10b981",bass:"#8b5cf6"}[voice.id]),
            ...(link?.fromPrevious?{borderTopLeftRadius:0,borderBottomLeftRadius:0,borderLeftWidth:0}:{}),
            ...(link?.toNext?{borderTopRightRadius:0,borderBottomRightRadius:0,borderRightWidth:0,paddingRight:0}:{})}}>
          {link?.fromPrevious?"":label}{!link?.toNext&&<span className={styles.resizeGrip} aria-hidden="true">⋮</span>}</button>;})}
      </div></div>)}
  </div></div>;
}
