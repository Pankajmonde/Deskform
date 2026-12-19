import type { Coupon } from './lib/pricing';
export type Product = { id: string; name: string; category: string; price: number; mrp: number; image: string; variants: string[] };
const image = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=800&q=80`;
export const products: Product[] = [
  {id:'keyboard',name:'Form 75 Mechanical Keyboard',category:'Keyboards',price:649900,mrp:799900,image:image('photo-1587829741301-dc798b83add3'),variants:['Chalk / tactile','Graphite / linear']},
  {id:'mouse',name:'Arc Wireless Mouse',category:'Accessories',price:189900,mrp:249900,image:image('photo-1527814050087-3793815479db'),variants:['Graphite','Cloud']},
  {id:'mat',name:'Field Desk Mat',category:'Desk essentials',price:119900,mrp:149900,image:image('photo-1498050108023-c5249f4df085'),variants:['Moss','Stone','Black']},
  {id:'stand',name:'Lift Laptop Stand',category:'Stands',price:229900,mrp:299900,image:image('photo-1527443224154-c4a3942d3acf'),variants:['Silver','Black']},
  {id:'riser',name:'Level Monitor Riser',category:'Stands',price:349900,mrp:429900,image:image('photo-1527443224154-c4a3942d3acf'),variants:['Oak','Walnut']},
  {id:'lamp',name:'Beam Task Lamp',category:'Lighting',price:279900,mrp:349900,image:image('photo-1507473885765-e6ed057f782c'),variants:['Black','White']},
  {id:'cable',name:'Loop Cable Set',category:'Accessories',price:49900,mrp:69900,image:image('photo-1558618666-fcd25c85cd64'),variants:['Black','Stone']},
  {id:'headphone',name:'Rest Headphone Stand',category:'Stands',price:129900,mrp:169900,image:image('photo-1505740420928-5e560c06d30e'),variants:['Black','Silver']},
  {id:'tray',name:'Catchall Desk Tray',category:'Desk essentials',price:89900,mrp:119900,image:image('photo-1497366811353-6870744d04b2'),variants:['Stone','Charcoal']},
  {id:'wrist',name:'Soft Wrist Rest',category:'Desk essentials',price:99900,mrp:129900,image:image('photo-1587829741301-dc798b83add3'),variants:['Stone','Black']},
  {id:'timer',name:'Focus Timer',category:'Accessories',price:159900,mrp:199900,image:image('photo-1501139083538-0139583c060f'),variants:['White','Black']},
  {id:'shelf',name:'Span Desk Shelf',category:'Stands',price:429900,mrp:549900,image:image('photo-1497366754035-f200968a6e72'),variants:['Oak','Walnut']},
];
export const coupons: (Coupon & {title:string; description:string})[] = [
 {code:'FIRST100',title:'A little welcome',description:'₹100 off your order',minimum:49900,expires:'2035-12-31T23:59:59Z',kind:'flat',value:10000},
 {code:'DESK200',title:'Make room for more',description:'₹200 off your order',minimum:149900,expires:'2035-12-31T23:59:59Z',kind:'flat',value:20000},
 {code:'FOCUS15',title:'Find your focus',description:'15% off, up to ₹300',minimum:99900,expires:'2035-12-31T23:59:59Z',kind:'percent',value:15,cap:30000},
 {code:'SETUP10',title:'A better setup',description:'10% off, up to ₹150',minimum:79900,expires:'2035-12-31T23:59:59Z',kind:'percent',value:10,cap:15000},
 {code:'WORK500',title:'The whole setup',description:'₹500 off your order',minimum:349900,expires:'2035-12-31T23:59:59Z',kind:'flat',value:50000},
 {code:'OLD100',title:'Past offer',description:'₹100 off your order',minimum:49900,expires:'2020-01-01T00:00:00Z',kind:'flat',value:10000},
];
