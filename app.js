"use strict";
(() => {
  const groups = {
    ultrasound: {name:"УЗИ", icon:"i-ultrasound", tags:"ультразвук ультразвуковое исследование"},
    visit: {name:"Приём врача", icon:"i-stethoscope", tags:"консультация специалисты врачи"},
    vaccine: {name:"Вакцинация", icon:"i-syringe", tags:"прививка прививки вакцина"},
    checkup: {name:"Чекапы", icon:"i-checkup", tags:"чек-ап чек ап комплексное обследование checkup"}
  };
  // Sample of public prices, 12 Dec 2026: https://a-clinic.ge/ru/services .
  // Null = duration is not published for this listing, never an estimated value.
  const data = [
    {g:"ultrasound",t:"УЗИ брюшной полости",d:30,p:150,x:"Печень, желчный пузырь и желчные протоки, поджелудочная железа, селезёнка.",q:"органы живот живота печени желчного"},
    {g:"ultrasound",t:"УЗИ щитовидной железы",s:"Включая регионарные лимфатические узлы",d:30,p:130,q:"щитовидка щитовидная лимфоузлы"},
    {g:"ultrasound",t:"УЗИ органов малого таза",d:30,p:130,q:"малый таз"},
    {g:"visit",t:"Приём терапевта",d:40,p:150,q:"терапевт"},
    {g:"visit",t:"Приём гастроэнтеролога",d:30,p:180,q:"гастроэнтеролог"},
    {g:"visit",t:"Консультация аллерголога-иммунолога",d:60,p:200,q:"аллерголог иммунолог"},
    {g:"vaccine",t:"Вакцинация от гриппа",s:"Vaxigrip",d:null,p:120,q:"грипп ваксигрип"},
    {g:"vaccine",t:"Вакцинация против гепатита А",s:"Havrix",d:null,p:400,q:"гепатит хаврикс"},
    {g:"vaccine",t:"Вакцинация против клещевого энцефалита",d:null,p:500,q:"клещ энцефалит"},
    {g:"checkup",t:"Чекап для женщин 18–39 лет",d:null,p:1227,q:"женский женщина женщины"},
    {g:"checkup",t:"Чекап для мужчин 18–39 лет",d:null,p:897,q:"мужской мужчина мужчины"},
    {g:"checkup",t:"Чекап для мужчин 40–64 лет",d:null,p:937,q:"мужской мужчина мужчины"}
  ];
  const byId = id => document.getElementById(id);
  const el = (tag, cls, value) => {const e=document.createElement(tag); if (cls) e.className=cls; if(value!==undefined) e.textContent=value; return e;};
  const icon = id => {const ns="http://www.w3.org/2000/svg",s=document.createElementNS(ns,"svg"),use=document.createElementNS(ns,"use");s.setAttribute("aria-hidden","true");use.setAttribute("href","#"+id);s.append(use);return s;};
  const price = item => new Intl.NumberFormat("ru-RU").format(item.p)+" GEL";
  const duration = item => item.d ? item.d+" мин" : "Не указана";
  const norm = s => (s || "").normalize("NFKC").toLowerCase().replace(/ё/g,"е").replace(/[^\p{L}\p{N}]+/gu," ").trim();
  const plural = n => (n%10===1 && n%100!==11)?"услуга":(n%10>=2 && n%10<=4 && !(n%100>=12 && n%100<=14))?"услуги":"услуг";
  const search=byId("service-search"),clear=document.querySelector(".clear-search"),list=byId("service-list"),empty=byId("empty"),dialog=byId("service-dialog");
  const cats=[...document.querySelectorAll(".category")],menu=document.querySelector(".menu-toggle"),mobile=byId("mobile-menu");
  const lookup = data.map(item => norm([item.t,item.s,item.x,item.q,groups[item.g].name,groups[item.g].tags].filter(Boolean).join(" ")));
  let category="ultrasound",returnFocus=null;
  function showDetail(item,button){
    returnFocus=button;
    byId("detail-icon").setAttribute("href","#"+groups[item.g].icon);
    byId("detail-category").textContent=groups[item.g].name+" / Выбранная услуга";
    byId("detail-title").textContent=item.t;
    const extra=byId("detail-extra"); extra.textContent=item.x || item.s || ""; extra.hidden=!extra.textContent;
    byId("detail-time").textContent=duration(item); byId("detail-price").textContent=price(item);
    dialog.showModal();byId("detail-title").focus({preventScroll:true});
  }
  function makeRow(item, searching){
    const row=el("article","service-row"),name=el("div","service-name"),title=el("h3","service-title",item.t);
    name.append(title);
    let subtitle=[searching?groups[item.g].name:null,item.s].filter(Boolean).join(" · ");
    if (subtitle) name.append(el("p","service-sub",subtitle));
    const time=el("div","time"+(item.d?"":" unknown"));time.title=item.d?"Длительность":"Длительность не указана в каталоге клиники";
    time.append(icon("i-clock"),el("span","sr-only","Длительность: "),el("span","",duration(item)));
    const cost=el("div","price");cost.append(el("span","sr-only","Стоимость: "),document.createTextNode(price(item)));
    const btn=el("button","button pick","Выбрать");btn.type="button";btn.setAttribute("aria-label","Выбрать: "+item.t);btn.setAttribute("aria-haspopup","dialog");btn.setAttribute("aria-controls","service-dialog");btn.append(icon("i-arrow"));btn.addEventListener("click",()=>showDetail(item,btn));
    row.append(name,time,cost,btn);return row;
  }
  function render(){
    const raw=search.value.trim(),parts=norm(raw).split(" ").filter(Boolean);
    const results=data.filter((item,i)=> raw ? (parts.length>0 && parts.every(p=>lookup[i].includes(p))) : item.g===category);
    cats.forEach(b=>b.setAttribute("aria-pressed",String(!raw && b.dataset.category===category)));
    byId("section-title").textContent=raw?"Результаты поиска":groups[category].name;
    byId("result-count").textContent=results.length+" "+plural(results.length); clear.hidden=!search.value;empty.hidden=results.length!==0;
    list.replaceChildren(...results.map(item=>makeRow(item,Boolean(raw))));
  }
  function clearSearch(){ search.value="";render();search.focus(); }
  search.addEventListener("input",render);
  search.addEventListener("keydown",ev=>{
    if(ev.key==="Escape" && search.value){ev.preventDefault();clearSearch();}
    if(ev.key==="Enter" && search.value){ev.preventDefault();byId("catalog").scrollIntoView({block:"start"});const first=list.querySelector("button")||byId("empty-reset");first.focus({preventScroll:true});}
  });
  clear.addEventListener("click",clearSearch);byId("empty-reset").addEventListener("click",clearSearch);
  cats.forEach(btn=>btn.addEventListener("click",()=>{category=btn.dataset.category;search.value="";render();}));
  document.querySelector(".dialog-close").addEventListener("click",()=>dialog.close());
  byId("back-to-list").addEventListener("click",()=>dialog.close());
  dialog.addEventListener("click",e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
  dialog.addEventListener("close",()=>{returnFocus?.focus({preventScroll:true});returnFocus=null;});
  function setMenu(show){mobile.hidden=!show;menu.setAttribute("aria-expanded",String(show));menu.setAttribute("aria-label",show?"Закрыть меню":"Открыть меню");menu.querySelector("use").setAttribute("href",show?"#i-x":"#i-menu");}
  menu.addEventListener("click",()=>setMenu(mobile.hidden));mobile.addEventListener("click",e=>{if(e.target.closest("a"))setMenu(false);});
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!mobile.hidden){setMenu(false);menu.focus();}});
  const desktop=window.matchMedia("(min-width:751px)");desktop.addEventListener("change",e=>{if(e.matches)setMenu(false);});
  render();
})();
