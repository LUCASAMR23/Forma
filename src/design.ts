export const colors = [{id:'paprika',name:'Páprica',hex:'#ce5033'}, {id:'chalk',name:'Giz',hex:'#dedbd0'}, {id:'moss',name:'Musgo',hex:'#68735a'}, {id:'cobalt',name:'Cobalto',hex:'#354c9e'}, {id:'graphite',name:'Grafite',hex:'#343638'}] as const;
export const models = [{id:'dome',name:'Domo',subtitle:'Curvas que acolhem.',description:'Uma silhueta generosa. A cúpula arredondada transforma a luz em um convite para ficar.',height:'38',width:'30'}, {id:'cone',name:'Prisma',subtitle:'Precisão em cada linha.',description:'Geometria essencial, presença marcante. Um perfil cônico para dar um novo ritmo ao espaço.',height:'42',width:'28'}, {id:'orb',name:'Órbis',subtitle:'Um pequeno sol particular.',description:'Um volume suave suspenso no espaço. A esfera translúcida espalha uma luz delicada ao redor.',height:'36',width:'26'}] as const;
export type Design = { model: typeof models[number]['id']; color: typeof colors[number]['id']; finish: 'matte'|'metal'; intensity: number; warmth: number; on: boolean };
export type Saved = { id: string; name: string; design: Design };
export const initial: Design = { model:'dome', color:'paprika', finish:'matte', intensity:75, warmth:70, on:true };
export const key = 'forma-collection-v1';
export function isDesign(value: unknown): value is Design {
 if (!value || typeof value !== 'object') return false;
 const d=value as Record<string,unknown>;
 return models.some(m=>m.id===d.model)&&colors.some(c=>c.id===d.color)&&(d.finish==='matte'||d.finish==='metal')&&typeof d.on==='boolean'&&['intensity','warmth'].every(k=>typeof d[k]==='number'&&Number.isFinite(d[k])&&(d[k] as number)>=0&&(d[k] as number)<=100);
}
export function fromURL(): Design { try { const raw=new URLSearchParams(location.hash.slice(1)).get('design');const parsed=raw?JSON.parse(raw):null;return isDesign(parsed)?parsed:{...initial}; } catch{return {...initial};} }
export function readSaved(): Saved[] {try {const raw:unknown=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(raw)?raw.filter((s):s is Saved=>!!s&&typeof s==='object'&&typeof s.id==='string'&&typeof s.name==='string'&&s.name.length<=40&&isDesign(s.design)).slice(0,20):[];}catch{return [];} }
