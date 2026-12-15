const {Engine}=require('../js/engine.js');const kb=require('../data/kb.json');const E=new Engine(kb);
for(const q of process.argv.slice(2)){const r=E.ask(q);console.log('\n### '+q+'  ['+r.type+' conf='+r.conf.toFixed(2)+']');
 if(r.type==='qa')console.log(r.item.id,r.item.q,'\n',r.item.a.slice(0,200));
 if(r.type==='articles')r.articles.forEach(a=>console.log(a.law,E.lawById[a.law].name,a.art,a.text.slice(0,80).replace(/\n/g,' ')));
 console.log('related:',r.related.map(x=>x.q).join(' | '));}
