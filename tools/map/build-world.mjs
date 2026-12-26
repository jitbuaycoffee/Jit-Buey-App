import fs from 'fs';
import {feature} from 'topojson-client';
import {geoNaturalEarth1,geoPath,geoCentroid,geoGraticule10} from 'd3-geo';
const topo=JSON.parse(fs.readFileSync('node_modules/world-atlas/countries-110m.json','utf8'));
const fc=feature(topo,topo.objects.countries);
fc.features=fc.features.filter(f=>f.properties.name!=='Antarctica');
const W=1000;
const proj=geoNaturalEarth1().fitWidth(W,fc);
const path=geoPath(proj).digits(0);
const [,yTop]=proj([0,62]),[,yBot]=proj([0,-48]);
const H=yBot-yTop;
let paths='',pins={};
for(const f of fc.features){
  const d0=path(f);if(!d0)continue;
  const d=d0.split('M').filter(Boolean).map(seg=>{const closed=seg.endsWith('Z');const pts=seg.replace(/Z/g,'').split('L').map(p=>p.split(',').map(Number));let [px,py]=pts[0];let out=`M${px} ${py}`;const rel=[];for(let i=1;i<pts.length;i++){const dx=pts[i][0]-px,dy=pts[i][1]-py;px=pts[i][0];py=pts[i][1];if(dx||dy)rel.push(`${dx} ${dy}`)}if(rel.length)out+='l'+rel.join(' ').replace(/ -/g,'-');return out+(closed?'z':'')}).join('');
  const n=f.properties.name;
  paths+=`<path data-n="${n.replace(/"/g,'')}" d="${d}"/>`;
  let c=proj(geoCentroid(f));
  pins[n]=[+c[0].toFixed(1),+(c[1]-yTop).toFixed(1)];
}
const trop=[23.44,-23.44].map(l=>+(proj([0,l])[1]-yTop).toFixed(1));
fs.writeFileSync('map.json',JSON.stringify({W,H:+H.toFixed(1),yTop:+yTop.toFixed(1),paths,pins,trop}));
console.log('H',H.toFixed(1),'paths KB',(paths.length/1024).toFixed(1),'countries',Object.keys(pins).length);
console.log(Object.keys(pins).filter(n=>/Ethiopia|Colombia|Bolivia|Kenya|Panama|Salvador|Rwanda|Burundi|Yemen|Jamaica|Taiwan|Papua|United States|Tanzania|Congo|Lao|Myanmar|Viet/.test(n)).join(', '));
