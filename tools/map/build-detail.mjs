import fs from 'fs';
import {feature} from 'topojson-client';
import {geoMercator,geoPath,geoCentroid,geoNaturalEarth1} from 'd3-geo';
const t50=JSON.parse(fs.readFileSync('node_modules/world-atlas/countries-50m.json','utf8'));
const fc=feature(t50,t50.objects.countries);
const want=['Ethiopia','Yemen','Colombia','Bolivia','Kenya','Panama','El Salvador','Brazil','Costa Rica','Guatemala','Honduras','Nicaragua','Mexico','Peru','Ecuador','Rwanda','Burundi','Uganda','Tanzania','Indonesia','India','Vietnam','China','Papua New Guinea','Jamaica','Taiwan','Thailand','Myanmar','Laos','Dominican Rep.','Puerto Rico','Haiti','Cuba','Venezuela','Bolivia','Zambia','Malawi','Dem. Rep. Congo','Timor-Leste','Philippines','Nepal','Sri Lanka','Cameroon',"Côte d'Ivoire",'Zimbabwe','Australia','United States of America'];
const BW=560,BH=600;
const rel=d0=>d0.split('M').filter(Boolean).map(seg=>{const closed=seg.endsWith('Z');const pts=seg.replace(/Z/g,'').split('L').map(p=>p.split(',').map(Number));let [px,py]=pts[0];let out=`M${px} ${py}`;const r=[];for(let i=1;i<pts.length;i++){const dx=pts[i][0]-px,dy=pts[i][1]-py;px=pts[i][0];py=pts[i][1];if(dx||dy)r.push(`${dx} ${dy}`)}if(r.length)out+='l'+r.join(' ').replace(/ -/g,'-');return out+(closed?'z':'')}).join('');
const out={};let tot=0;
for(const n of new Set(want)){
  const big=['Indonesia','China','Brazil','Australia','Philippines','India','Dem. Rep. Congo','Mexico','Peru','Venezuela'].includes(n);
  const t110b=JSON.parse(fs.readFileSync('node_modules/world-atlas/countries-110m.json','utf8'));
  let f=(big?feature(t110b,t110b.objects.countries):fc).features.find(x=>x.properties.name===n);if(!f){console.log('missing',n);continue}
  if(n==='United States of America'){continue}
  // drop tiny far islands for China/Indonesia? keep
  const p=geoMercator().fitExtent([[0,0],[BW,BH]],f);
  const d=rel(geoPath(p).digits(0)(f));
  const k=p.scale(),[tx,ty]=p.translate();
  const c=geoCentroid(f);
  // verify formula
  const test=[c[0],c[1]],pr=p(test),x=k*test[0]*Math.PI/180+tx,y=-k*Math.log(Math.tan(Math.PI/4+test[1]*Math.PI/360))+ty;
  if(Math.abs(pr[0]-x)>0.5||Math.abs(pr[1]-y)>0.5)console.log('formula mismatch',n,pr,x,y);
  const b=geoPath(p).bounds(f);
  out[n]={d,k:+k.toFixed(3),tx:+tx.toFixed(2),ty:+ty.toFixed(2),c:[+c[0].toFixed(2),+c[1].toFixed(2)],b:b.map(v=>v.map(z=>Math.round(z)))};
  tot+=d.length;
}
// world map projection params for Singapore pin on cover map
const t110=JSON.parse(fs.readFileSync('node_modules/world-atlas/countries-110m.json','utf8'));
const w=feature(t110,t110.objects.countries);w.features=w.features.filter(f=>f.properties.name!=='Antarctica');
const proj=geoNaturalEarth1().fitWidth(1000,w);const yTop=proj([0,62])[1];
const sg=proj([103.82,1.35]);out._sg=[+sg[0].toFixed(1),+(sg[1]-yTop).toFixed(1)];
// lon/lat centroids for all 110m countries
out._ll={};for(const f of w.features){const c=geoCentroid(f);out._ll[f.properties.name]=[+c[0].toFixed(2),+c[1].toFixed(2)]}
fs.writeFileSync('detail.json',JSON.stringify(out));
console.log('countries',Object.keys(out).length-2,'KB',(tot/1024).toFixed(1),'file KB',(fs.statSync('detail.json').size/1024).toFixed(1));
console.log(['Ethiopia','Colombia','Bolivia','Indonesia','China','Brazil'].map(n=>n+':'+(out[n].d.length/1024).toFixed(1)).join(' '));
