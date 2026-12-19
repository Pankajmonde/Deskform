import type { Coupon } from './lib/pricing';
export type Product = { id: string; name: string; category: string; price: number; mrp: number; image: string; variants: string[] };
export const products: Product[] = [
  {id:'keyboard',name:'Form 75 Mechanical Keyboard',category:'Keyboards',price:649900,mrp:799900,image:'/products/keyboard.png',variants:['Chalk / tactile','Graphite / linear']},
  {id:'mouse',name:'Arc Wireless Mouse',category:'Accessories',price:189900,mrp:249900,image:'/products/mouse.png',variants:['Graphite','Cloud']},
  {id:'mat',name:'Field Desk Mat',category:'Desk essentials',price:119900,mrp:149900,image:'/products/mat.png',variants:['Moss','Stone','Black']},
  {id:'stand',name:'Lift Laptop Stand',category:'Stands',price:229900,mrp:299900,image:'/products/stand.png',variants:['Silver','Black']},
  {id:'riser',name:'Level Monitor Riser',category:'Stands',price:349900,mrp:429900,image:'/products/riser-aluminum.png',variants:['Silver','Black']},
  {id:'lamp',name:'Beam Task Lamp',category:'Lighting',price:279900,mrp:349900,image:'/products/lamp.png',variants:['Black','White']},
  {id:'cable',name:'Loop Cable Set',category:'Accessories',price:49900,mrp:69900,image:'/products/cable.png',variants:['Black','Stone']},
  {id:'headphone',name:'Rest Headphone Stand',category:'Stands',price:129900,mrp:169900,image:'/products/headphone.png',variants:['Black','Silver']},
  {id:'tray',name:'Catchall Desk Tray',category:'Desk essentials',price:89900,mrp:119900,image:'/products/tray.png',variants:['Stone','Charcoal']},
  {id:'wrist',name:'Soft Wrist Rest',category:'Desk essentials',price:99900,mrp:129900,image:'/products/wrist.png',variants:['Stone','Black']},
  {id:'timer',name:'Focus Timer',category:'Accessories',price:159900,mrp:199900,image:'/products/timer.png',variants:['White','Black']},
  {id:'shelf',name:'Span Desk Shelf',category:'Stands',price:429900,mrp:549900,image:'/products/shelf.png',variants:['Oak','Walnut']},
];
export const coupons: (Coupon & {title:string; description:string})[] = [
 {code:'FIRST100',title:'A little welcome',description:'₹100 off your order',minimum:49900,expires:'2035-12-31T23:59:59Z',kind:'flat',value:10000},
 {code:'DESK200',title:'Make room for more',description:'₹200 off your order',minimum:149900,expires:'2035-12-31T23:59:59Z',kind:'flat',value:20000},
 {code:'FOCUS15',title:'Find your focus',description:'15% off, up to ₹300',minimum:99900,expires:'2035-12-31T23:59:59Z',kind:'percent',value:15,cap:30000},
 {code:'SETUP10',title:'A better setup',description:'10% off, up to ₹150',minimum:79900,expires:'2035-12-31T23:59:59Z',kind:'percent',value:10,cap:15000},
 {code:'WORK500',title:'The whole setup',description:'₹500 off your order',minimum:349900,expires:'2035-12-31T23:59:59Z',kind:'flat',value:50000},
 {code:'OLD100',title:'Past offer',description:'₹100 off your order',minimum:49900,expires:'2020-01-01T00:00:00Z',kind:'flat',value:10000},
];
