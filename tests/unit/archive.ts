import { readFileSync } from "node:fs";

/* Runs the drawing code inside archive/index.html, so that the port can be
   compared with what the original page really draws. */

const html = readFileSync(new URL("../../archive/index.html", import.meta.url), "utf8");

const between = (from: string, to: string) => {
  const a = html.indexOf(from);
  const b = html.indexOf(to, a);
  if (a < 0 || b < 0) throw new Error(`The archive no longer contains: ${a < 0 ? from : to}`);
  return html.slice(a, b);
};

/** A stand-in element that remembers what was put in it. */
const element = () => ({
  innerHTML: "",
  textContent: "",
  style: {} as Record<string, string>,
  setAttribute() {},
  classList: { toggle() {} },
});

type Archive = {
  // biome-ignore lint/suspicious/noExplicitAny: the archive is untyped JavaScript
  [name: string]: any;
  elements: Record<string, ReturnType<typeof element>>;
};

function run(): Archive {
  const elements: Archive["elements"] = {};
  const get = (id: string) => {
    elements[id] ??= element();
    return elements[id];
  };
  const document = {
    getElementById: get,
    body: { insertAdjacentHTML() {} },
    querySelectorAll: () => Array.from({ length: 7 }, element),
  };
  const code = [
    between("const $=i=>", "for(const s of document.querySelectorAll('[data-scene]'))"),
    between("const peak=", "/* ------------------------------------------------------------------\n   The pile."),
    between("const NAMES=", "const all=[]"),
    between("const redHead=", "const shelves="),
    between("const newborn=", "/* bamboo behind the family"),
    "const stacked={matches:false};",
    between("const grove=", "document.documentElement.style.setProperty('--thumb'"),
    "const giant=(()=>{",
    between("const q=3.3,big=", "const g=$('gaze')"),
    "return $('peek').innerHTML})();",
    `return{fur,ring,limb,rng,n1,PARTS,BODY,MOODS,HATS,HOLDS,ARMS,sit,back,curl,loaf,walk,climb,headOf,SCENES,SPOTS,GROW,grow,stacked,giant,cane,leaves,put,flower,pick,clamp,NAMES,COLORS,SAID,LOVED,ATE};`,
  ].join("\n");
  return { ...new Function("document", code)(document), elements };
}

/** A fresh copy of the archive's pile: its invented pandas, physics and scenery. */
export function archivePile() {
  const elements: Archive["elements"] = {};
  const get = (id: string) => {
    elements[id] ??= element();
    return elements[id];
  };
  const { rng, n1, leaves, cane, climb, put, flower, pick, clamp } = archive;
  const code = [
    "const $=get;",
    between("const NAMES=", "const SAID="),
    "const all=[];let W=0,H=0,cx=0,base=0,rise=0,unit=1,grab=null,grip=.16,nosePoint=[0,0];",
    between("const floor=x=>", "const POSES="),
    between("function invent(", "const fresh="),
    between("function step(h){", "const paint="),
    between("function land(under){", "function fill(){"),
    "function measure(w,h){W=w;H=h;cx=W/2;",
    between("unit=clamp(.58", "const under="),
    "}",
    "return{all,invent,step,measure,unit:()=>unit,base:()=>base,rise:()=>rise,land(u){land(u);return{sides:$('sides').innerHTML,slope:$('slope').innerHTML,lip:$('lip').innerHTML,nose:nosePoint}}};",
  ].join("\n");
  const names = { get, rng, n1, leaves, cane, climb, put, flower, pick, clamp };
  return new Function(...Object.keys(names), code)(...Object.values(names));
}

export const archive = run();
export const archiveHtml = html;

/** Line breaks and indentation between tags are not part of a drawing. */
const tidy = (markup: string) => markup.replace(/>\s+</g, "><").replace(/\s+/g, " ").replaceAll(" />", "/>").trim();

/* The new drawings put a <g> around each part that can move. That changes nothing you can see. */
const PART = /^<g class="(head|face|eyes|mouth|hat|item|tail|cub|lens|arm arm-[lr]|ear ear-[lr])">$/;

function withoutParts(markup: string) {
  const open: boolean[] = [];
  return markup.replace(/<g[^>]*>|<\/g>/g, (tag) => {
    if (tag === "</g>") return open.pop() ? "" : tag;
    const part = PART.test(tag);
    if (!tag.endsWith("/>")) open.push(part);
    return part ? "" : tag;
  });
}

/* The original draws the ears before the body, and the new drawings together with the head. They never touch the body. */
const EARS =
  /((?:<use href="#ear"[^>]*\/>){2})(<use href="#belly"(?:(?!<use href="#(?:ear|head)").)*)(?=<use href="#head")/g;

const squash = (markup: string) => withoutParts(tidy(markup)).replace(EARS, "$2$1");

/** Where two drawings first differ, or null if they are the same. Whole drawings are too long to print. */
export function difference(ours: string, theirs: string) {
  const a = squash(ours);
  const b = squash(theirs);
  if (a === b) return null;
  let i = 0;
  while (a[i] === b[i]) i++;
  return { at: i, ours: a.slice(Math.max(0, i - 40), i + 80), archive: b.slice(Math.max(0, i - 40), i + 80) };
}
