/* PPBD global content controller
   All editable website content and shared assets are loaded from /data/*.json.
*/
const PAGE = document.body.className.replace("page-","").toLowerCase();
const PAGE_FILES = {
  beranda:"home.json", tentang:"about.json", organisasi:"organization.json",
  program:"events.json", dhamma:"dhamma.json", media:"news.json", kontak:"contact.json"
};
const $ = (selector, root=document) => root.querySelector(selector);
const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];
const safe = value => String(value ?? "").replace(/[&<>"']/g, c => ({
  "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
}[c]));
async function loadJSON(file){
  const response=await fetch(`../data/${file}`);
  if(!response.ok) throw new Error(`Tidak dapat memuat data/${file}`);
  return response.json();
}
function bindText(scope, selector, data){
  $$(selector).forEach(el=>{
    const key=el.dataset[scope];
    if(key && data[key] !== undefined) el.textContent=data[key];
  });
}
function applyTheme(theme={}){
  const root=document.documentElement;
  const vars={paper:"--paper",surface:"--white",ink:"--ink",muted:"--muted",blue:"--blue",blueDark:"--blue-dark",yellow:"--yellow",yellowSoft:"--yellow-soft",red:"--red",line:"--line"};
  Object.entries(vars).forEach(([key,cssVar])=>{
    if(theme[key]) root.style.setProperty(cssVar,theme[key]);
  });
}
function applyShared(site,pageKey){
  const brand=site.brand||{}, footer=site.footer||{}, loader=site.loader||{};
  const base="../";
  const logoPath=base+(brand.logoPath||"assets/images/logo-ppbd.webp");
  $$("[data-logo]").forEach(img=>{img.src=logoPath;img.alt=brand.logoAlt||"Logo PPBD"});
  $$("[data-brand-name]").forEach(el=>el.textContent=brand.name||"PPBD");
  $$("[data-brand-fullname]").forEach(el=>el.textContent=brand.fullName||"");
  $$("[data-brand-link]").forEach(a=>a.href=base+(brand.homePath||"home/"));
  $$("[data-footer-brand]").forEach(el=>el.textContent=brand.name||"PPBD");
  $$("[data-footer-line]").forEach(el=>el.textContent=footer.brandLine||"");
  $$("[data-footer-copyright]").forEach(el=>el.textContent=footer.copyright||brand.name||"PPBD");
  const socials=$("[data-footer-socials]");
  const socialMark=(platform)=>{
    const common='viewBox="0 0 24 24" aria-hidden="true" focusable="false"';
    const marks={
      Instagram:`<svg ${common}><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="17.5" cy="6.8" r="1.1" fill="currentColor"/></svg>`,
      TikTok:`<svg ${common}><path d="M14 3v11.1a4.2 4.2 0 1 1-3.5-4.14v3.1a1.25 1.25 0 1 0 .45 1V3h3.05c.25 2.1 1.45 3.5 3.6 4.05v3.1A8 8 0 0 1 14 8.7" fill="currentColor"/></svg>`,
      YouTube:`<svg ${common}><rect x="2.5" y="5" width="19" height="14" rx="4" fill="currentColor"/><path d="m10 9 5 3-5 3z" fill="#1D2B50"/></svg>`
    };
    return marks[platform]||`<svg ${common}><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 12h8M12 8v8" stroke="currentColor" stroke-width="1.8"/></svg>`;
  };
  if(socials) socials.innerHTML=(site.socials||[]).map(item=>`
    <a href="${safe(item.url)}" target="_blank" rel="noopener noreferrer" aria-label="${safe(item.platform)}: ${safe(item.label)}">
      ${socialMark(item.platform)}<span>${safe(item.label)}</span>
    </a>`).join("");
  $$("[data-year]").forEach(el=>el.textContent=new Date().getFullYear());
  const pageMeta=site.pages?.[pageKey]||{};
  if(pageMeta.title) document.title=pageMeta.title;
  const desc=$('meta[data-page-description]');
  if(desc && pageMeta.description) desc.content=pageMeta.description;

  const nav=$("[data-site-nav]");
  if(nav){
    const links=site.navigation||[];
    // Replace the Beranda text link with the PPBD emblem in the exact center.
    const left=links.filter(item=>item.key==="about"||item.key==="organization"||item.key==="programs");
    const right=links.filter(item=>item.key==="dhamma"||item.key==="media"||item.key==="contact");
    const makeLink=item=>{
      const active=item.key===pageKey;
      return `<a href="${base+safe(item.path)}" class="nav-link ${active?"active":""}" ${active?'aria-current="page"':""} aria-label="${safe(item.label)}"><i data-lucide="${safe(item.icon||"circle")}"></i><span>${safe(item.label)}</span></a>`;
    };
    nav.innerHTML=`
      <div class="nav-side nav-side-left">${left.map(makeLink).join("")}</div>
      <a class="nav-home-logo ${pageKey==="home"?"active":""}" href="${base+safe(brand.homePath||"home/")}" aria-label="Beranda PPBD" ${pageKey==="home"?'aria-current="page"':""}>
        <img src="${safe(logoPath)}" alt="${safe(brand.logoAlt||"Logo PPBD")}">
      </a>
      <div class="nav-side nav-side-right">${right.map(makeLink).join("")}</div>`;
  }
  const toggle=$(".nav-toggle");
  if(toggle) toggle.setAttribute("aria-label",site.shared?.navToggleLabel||"Buka menu");
  applyTheme(site.theme);
  return {logoPath,loader};
}
function fillPage(scope,data){
  // Accept both the full JSON document ({ page: {...} }) and a page-only object.
  // This keeps every page's hero and section copy populated consistently.
  const page=(data && data.page && typeof data.page==="object") ? data.page : (data||{});
  const attr=scope.replace(/[A-Z]/g, letter=>"-"+letter.toLowerCase());
  bindText(scope,`[data-${attr}]`,page);
}
function applyPageHero(pageData){
  const hero=$("[data-page-hero]");
  const path=pageData?.heroImagePath;
  if(!hero || !path) return;
  const rawPath=String(path).trim();
  const imagePath=/^https?:\/\//i.test(rawPath)
    ? rawPath
    : `../${rawPath.replace(/^\/+/, "")}`;
  hero.dataset.heroImage=path;
  const image=new Image();
  image.decoding="async";
  image.onload=()=>{
    hero.style.setProperty("--hero-photo",`url("${imagePath}")`);
    hero.classList.add("has-hero-photo");
    hero.setAttribute("aria-label",pageData.heroImageAlt||"Foto PPBD");
  };
  image.onerror=()=>{
    hero.classList.add("hero-photo-missing");
    console.warn("Foto hero belum tersedia:",imagePath);
  };
  image.src=imagePath;
}
function renderHome(data){
  fillPage("home",data);
  const target=$("#homeHighlights");
  if(target){
    target.innerHTML=(data.highlights||[]).map(item=>`
      <a class="highlight-card ${safe(item.className||"")}" href="${safe(item.path||"#")}">
        <span class="number-icon"><span>${safe(item.number)}</span><i data-lucide="${safe(item.icon||"sparkles")}"></i></span>
        <h3>${safe(item.title)}</h3><p>${safe(item.description)}</p><b>↗</b>
      </a>`).join("");
  }
  setupReflections(data.reflections||[]);
}
function setupReflections(items){
  const text=$("#reflectionText"),source=$("#reflectionSource"),count=$("#reflectionCount");
  const prev=$("#reflectionPrev"),next=$("#reflectionNext"),stage=$("#reflectionStage");
  if(!text||!items.length)return;
  let index=0,timer=null;
  const show=(nextIndex)=>{
    index=(nextIndex+items.length)%items.length;
    stage?.classList.add("is-changing");
    window.setTimeout(()=>{
      const item=items[index]||{};
      text.textContent=item.text||"";
      source.textContent=item.source||"Refleksi PPBD";
      if(count)count.textContent=`${String(index+1).padStart(2,"0")} / ${String(items.length).padStart(2,"0")}`;
      stage?.classList.remove("is-changing");
    },180);
  };
  const stop=()=>{if(timer)window.clearInterval(timer);timer=null;};
  const start=()=>{stop();if(!window.matchMedia("(prefers-reduced-motion: reduce)").matches)timer=window.setInterval(()=>show(index+1),6500);};
  prev?.addEventListener("click",()=>{show(index-1);start();});
  next?.addEventListener("click",()=>{show(index+1);start();});
  stage?.addEventListener("mouseenter",stop);
  stage?.addEventListener("mouseleave",start);
  stage?.addEventListener("focusin",stop);
  stage?.addEventListener("focusout",start);
  show(0);start();
}
function renderAbout(data){
  fillPage("about",data);
  const ul=$('[data-list="mission"]');
  if(ul) ul.innerHTML=(data.mission||[]).map(item=>`<li>${safe(item)}</li>`).join("");
  const grid=$("#valuesGrid");
  if(grid) grid.innerHTML=(data.values||[]).map((item,i)=>`
    <article><div class="number-icon"><b>${String(i+1).padStart(2,"0")}</b><i data-lucide="${safe(item.icon||"sparkles")}"></i></div>
    <h3>${safe(item.name)}</h3><p>${safe(item.description)}</p></article>`).join("");
  const desc=$('[data-content="description"]'); if(desc) desc.textContent=data.description||"";
  const vision=$('[data-content="vision"]'); if(vision) vision.textContent=data.vision||"";
  const facts=$("#aboutHistoryFacts");
  if(facts){
    const history=data.history||{};
    facts.innerHTML=[
      ["Tahun berdiri",history.founded],
      ["Ketua pertama",history.firstChair],
      ["Periode awal",history.firstTerm]
    ].filter(item=>item[1]).map(item=>`<div class="history-fact"><small>${safe(item[0])}</small><b>${safe(item[1])}</b></div>`).join("");
  }
  const purposes=$("#aboutPurposeList");
  if(purposes) purposes.innerHTML=(data.purposes||[]).map((item,i)=>`
    <article class="purpose-item"><span>${String(i+1).padStart(2,"0")}</span><p>${safe(item)}</p></article>`).join("");
  const logoList=$("#logoMeaningList");
  if(logoList) logoList.innerHTML=(data.logoMeanings||[]).map(item=>`
    <article class="logo-meaning-item">
      <div class="logo-meaning-number">${safe(item.number)}</div>
      <div class="logo-meaning-copy"><h3>${safe(item.title)}</h3><p>${safe(item.description)}</p></div>
    </article>`).join("");
  refreshIcons();
}
function renderOrganization(data){
  fillPage("org",data.page||{});
  const term=data.currentTerm||{};
  const chair=$("#currentChair"),period=$("#currentPeriod");
  if(chair) chair.textContent=term.chair||"Nama Ketua Umum belum diisi";
  if(period) period.textContent=`PERIODE ${term.period||"—"} · MASA BAKTI ${term.servicePeriod||"—"}`;

  const deputies=$("#deputyGrid");
  if(deputies) deputies.innerHTML=(term.deputies||[]).map((person,i)=>`
    <article class="deputy-card">
      <span class="roster-index">${String(i+1).padStart(2,"0")}</span>
      <small>${safe(person.role)}</small><h3>${safe(person.name)}</h3>
    </article>`).join("");

  const list=$("#divisionList");
  if(list) list.innerHTML=(term.coordinators||[]).map((person,i)=>`
    <article class="division-row coordinator-row">
      <span class="num">${String(i+1).padStart(2,"0")}</span>
      <div class="coordinator-role">${safe(person.role)}</div>
      <h3>${safe(person.name)}</h3>
    </article>`).join("");

  const history=$("#presidentTimeline");
  if(history){
    const former=[...(data.formerPresidents||[])].sort((a,b)=>String(b.period||"").localeCompare(String(a.period||"")));
    history.innerHTML=former.length?former.map((person,i)=>`
      <article class="president-item">
        <span>${safe(person.period||"Periode sebelumnya")}</span>
        <h3>${safe(person.name)}</h3>
        ${person.servicePeriod?`<p>Masa bakti ${safe(person.servicePeriod)}</p>`:""}
      </article>`).join(""):`<p class="history-empty">${safe(data.historyEmptyMessage||"Data ketua umum periode sebelumnya akan ditambahkan setelah dikonfirmasi.")}</p>`;
  }
  refreshIcons();
}
function renderEvents(data){
  fillPage("eventsPage",data.page||{});
  const box=$("#eventCards"), events=data.events||[];
  const render=filter=>{
    if(!box) return;
    box.innerHTML=events.filter(e=>filter==="all"||e.status===filter).map(e=>`
      <article class="event-card"><small>${safe(e.dateLabel||e.date||"AGENDA")}</small>
      <h3>${safe(e.title)}</h3><p>${safe(e.description)}</p>
      <div class="event-meta">${safe(e.location)} · ${safe(e.status==="past"?(data.page?.statusPast||"Terlaksana"):(data.page?.statusUpcoming||"Akan datang"))}</div></article>`
    ).join("")||`<p>${safe(data.page?.emptyMessage||"Belum ada agenda.")}</p>`;
    setupMotion(); refreshIcons();
  };
  render("all");
  $$("[data-filter]").forEach(button=>button.addEventListener("click",()=>{
    $$("[data-filter]").forEach(el=>el.classList.remove("active"));
    button.classList.add("active"); render(button.dataset.filter);
  }));
}
function renderDhamma(data){
  fillPage("dhammaPage",data.page||{});
  const quote=$("#dailyQuote"),source=$("#quoteSource");
  if(quote) quote.textContent=`“${data.quote||""}”`;
  if(source) source.textContent=data.source||"";
  const topics=$("#dhammaTopics");
  if(topics) topics.innerHTML=(data.topics||[]).map(item=>`
    <article><div class="number-icon"><b>${safe(item.number)}</b><i data-lucide="${safe(item.icon||"book-open")}"></i></div>
    <h3>${safe(item.title)}</h3><p>${safe(item.description)}</p></article>`).join("");
}
function renderMedia(data){
  fillPage("newsPage",data.page||{});
  const grid=$("#newsGrid");
  if(grid) grid.innerHTML=(data.news||[]).map((item,i)=>`
    <article class="news-card"><div class="news-visual">${item.image?`<img src="${safe(item.image)}" alt="${safe(item.imageAlt||item.title)}">`:`<i data-lucide="${safe(item.icon||["newspaper","camera","film"][i%3])}"></i>`}<span>${String(i+1).padStart(2,"0")}</span></div>
    <div class="news-body"><small>${safe(item.category)}</small><h3>${safe(item.title)}</h3><p>${safe(item.excerpt)}</p></div></article>`).join("");
}
function renderContact(data){
  fillPage("contactPage",data.page||{});
  const panel=$("#contactPanel");
  if(panel) panel.innerHTML=(data.channels||[]).map(item=>`
    <div><small><i data-lucide="${safe(item.icon||"info")}"></i> ${safe(item.label)}</small>
    ${item.url?`<a class="contact-channel-link" href="${safe(item.url)}" ${item.url.startsWith("http")?'target="_blank" rel="noopener noreferrer"':""}>${safe(item.value)}</a>`:`<b>${safe(item.value)}</b>`}</div>`).join("");
  refreshIcons();
}
function refreshIcons(){
  if(window.lucide) window.lucide.createIcons({attrs:{"stroke-width":1.8}});
}
function setupIcons(){
  // Keep icons intentional: navigation, feature cards, values, contact methods and controls.
  // Section eyebrow/kicker labels stay typographic to avoid visual clutter.
  refreshIcons();
}
function setupLoader(config){
  if(config?.enabled===false) return;
  const logo=$("[data-logo]")?.src||"";
  const overlay=document.createElement("div");
  overlay.className="page-loader";
  overlay.innerHTML=`<div class="loader-orbit"><span class="loader-glint"></span><img src="${safe(logo)}" alt="PPBD"></div><span class="loader-caption">${safe(config?.caption||"PPBD")}</span><span class="loader-track"><i></i></span>`;
  document.body.append(overlay);document.body.classList.add("is-loading");
  const hide=()=>setTimeout(()=>{overlay.classList.add("is-hidden");document.body.classList.remove("is-loading");setTimeout(()=>overlay.remove(),650)},350);
  if(document.readyState==="complete") hide(); else window.addEventListener("load",hide,{once:true});
  document.addEventListener("click",event=>{
    const anchor=event.target.closest("a[href]");
    if(!anchor||event.defaultPrevented||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||anchor.target==="_blank") return;
    const href=anchor.getAttribute("href");
    if(!href||href.startsWith("#")||href.startsWith("mailto:")||href.startsWith("tel:")||/^https?:\/\//i.test(href)) return;
    event.preventDefault();overlay.classList.remove("is-hidden");document.body.classList.add("is-loading");
    setTimeout(()=>window.location.href=anchor.href,Number(config?.duration)||430);
  });
}
function setupParallax(){
  const targets=[
    {selector:".hero-art",speed:.16,base:"center"},
    {selector:".about-seal",speed:.11,base:"center"},
    {selector:".org-orbit",speed:.10,base:"center"},
    {selector:".dhamma-wheel",speed:.08,base:"center"}
  ];
  const active=[];
  targets.forEach(item=>{
    $$(item.selector).forEach(el=>{
      el.classList.add("parallax-layer");
      el.dataset.parallaxSpeed=String(item.speed);
      active.push(el);
    });
  });
  if(!active.length || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let ticking=false;
  const update=()=>{
    const vh=window.innerHeight||800;
    active.forEach(el=>{
      const rect=el.getBoundingClientRect();
      const speed=Number(el.dataset.parallaxSpeed)||.1;
      const distance=(rect.top+rect.height/2-vh/2)*speed;
      const offset=Math.max(-42,Math.min(42,-distance));
      el.style.setProperty("--parallax-y",`${offset.toFixed(1)}px`);
    });
    ticking=false;
  };
  const onScroll=()=>{
    if(!ticking){window.requestAnimationFrame(update);ticking=true;}
  };
  window.addEventListener("scroll",onScroll,{passive:true});
  window.addEventListener("resize",onScroll,{passive:true});
  update();
}
function setupHeroParallax(config={}){
  const hero=$("[data-page-hero]");
  if(!hero || config.heroTransition===false || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const nextSection=hero.nextElementSibling;
  if(!nextSection) return;
  const fadeDistance=Math.max(.35,Math.min(1.2,Number(config.heroFadeDistance)||.82));
  const lift=Number(config.heroLift)||34;
  const decorLift=Number(config.decorLift)||20;
  const parallax=Number(config.parallaxStrength)||.055;
  let ticking=false;
  const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
  const update=()=>{
    // The hero is sticky, so its own rect.top stays at zero.
    // Track the next section as it rises over the hero instead.
    const nextTop=nextSection.getBoundingClientRect().top;
    const heroHeight=Math.max(1,hero.getBoundingClientRect().height);
    const progress=clamp((heroHeight-nextTop)/(heroHeight*fadeDistance),0,1);
    const eased=progress*progress*(3-2*progress);
    const opacity=1-eased;
    hero.style.setProperty("--hero-copy-opacity",opacity.toFixed(3));
    hero.style.setProperty("--hero-copy-y",`${(-eased*lift).toFixed(1)}px`);
    hero.style.setProperty("--hero-art-y",`${(-eased*decorLift).toFixed(1)}px`);
    hero.style.setProperty("--hero-parallax-y",`${clamp((heroHeight-nextTop)*parallax,-24,48).toFixed(1)}px`);
    hero.style.setProperty("--hero-transition-progress",eased.toFixed(3));
    ticking=false;
  };
  const onScroll=()=>{
    if(!ticking){requestAnimationFrame(update);ticking=true;}
  };
  window.addEventListener("scroll",onScroll,{passive:true});
  window.addEventListener("resize",onScroll,{passive:true});
  update();
}
function setupMotion(){
  const candidates="main section:not(.cinematic-hero) > .wrap > *, main section:not(.cinematic-hero) > div:not(.wrap) > *, .highlight-card, .event-card, .news-card, .division-row, .values-grid article, .contact-panel, .reflection-heading, .reflection-stage";
  $$(candidates).forEach((el,i)=>{
    if(!el.classList.contains("no-reveal")){el.classList.add("reveal");el.style.setProperty("--reveal-delay",`${Math.min(i%4,3)*75}ms`);}
  });
  if("IntersectionObserver" in window){
    const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
      if(entry.isIntersecting){entry.target.classList.add("is-visible");observer.unobserve(entry.target);}
    }),{threshold:.12});
    $$(".reveal").forEach(el=>observer.observe(el));
  }else $$(".reveal").forEach(el=>el.classList.add("is-visible"));
  if(!$(".reading-progress")){
    const progress=document.createElement("div");progress.className="reading-progress";document.body.append(progress);
    const top=document.createElement("button");top.className="back-top";top.setAttribute("aria-label","Kembali ke atas");top.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 19V5M5.5 11.5 12 5l6.5 6.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';document.body.append(top);
    top.addEventListener("click",()=>window.scrollTo({top:0,behavior:"smooth"}));
    const update=()=>{const max=document.documentElement.scrollHeight-innerHeight;progress.style.width=(max>0?scrollY/max*100:0)+"%";top.classList.toggle("visible",scrollY>500);};
    window.addEventListener("scroll",update,{passive:true});update();
  }
  $$(".btn,.highlight-card,.filter").forEach(el=>el.addEventListener("pointerdown",event=>{
    const rect=el.getBoundingClientRect();el.style.setProperty("--ripple-x",`${event.clientX-rect.left}px`);el.style.setProperty("--ripple-y",`${event.clientY-rect.top}px`);
    el.classList.remove("has-ripple");void el.offsetWidth;el.classList.add("has-ripple");
  }));
}
async function init(){
  try{
    const site=await loadJSON("site.json");
    const pageKey=({beranda:"home",tentang:"about",organisasi:"organization",program:"programs",dhamma:"dhamma",media:"media",kontak:"contact"})[PAGE]||"home";
    const {loader,motion}=applyShared(site,pageKey);
    const toggle=$(".nav-toggle"),nav=$("[data-site-nav]");
    if(toggle&&nav) toggle.addEventListener("click",()=>{const open=nav.classList.toggle("open");toggle.setAttribute("aria-expanded",String(open));});
    const glassNav=$("[data-site-header]");
    const updateGlassNav=()=>glassNav?.classList.toggle("is-scrolled",window.scrollY>36);
    window.addEventListener("scroll",updateGlassNav,{passive:true});updateGlassNav();
    const file=PAGE_FILES[PAGE];
    if(file){
      const data=await loadJSON(file);
      applyPageHero(data.page||{});
      if(PAGE==="beranda") renderHome(data);
      if(PAGE==="tentang") renderAbout(data);
      if(PAGE==="organisasi") renderOrganization(data);
      if(PAGE==="program") renderEvents(data);
      if(PAGE==="dhamma") renderDhamma(data);
      if(PAGE==="media") renderMedia(data);
      if(PAGE==="kontak") renderContact(data);
      requestAnimationFrame(()=>requestAnimationFrame(()=>document.querySelector("[data-page-hero]")?.classList.add("hero-ready")));
    }
    setupIcons();setupMotion();setupParallax();setupHeroParallax(motion);setupLoader(loader);
  }catch(error){
    console.error("PPBD website data error:",error);
    document.body.classList.add("data-error");
    const notice=document.createElement("div");
    notice.className="data-error-notice";
    const isFile=location.protocol==="file:";
    notice.innerHTML=isFile
      ? `<strong>Website belum dijalankan melalui server lokal.</strong><p>Browser memblokir pembacaan file JSON saat halaman dibuka langsung dari File Explorer.</p><p>Jalankan <code>START-WEBSITE.bat</code> dari folder utama project, lalu buka <a href="http://localhost:8000/home/">http://localhost:8000/home/</a>.</p>`
      : `<strong>Data website gagal dimuat.</strong><p>${safe(error.message||"Periksa file JSON dan jalur folder project.")}</p><p>Pastikan folder <code>data</code> berada sejajar dengan folder <code>home</code>, <code>about</code>, dan <code>assets</code>.</p>`;
    document.body.append(notice);
  }
}
init();
