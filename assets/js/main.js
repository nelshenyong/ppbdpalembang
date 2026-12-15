/* PPBD global content controller
   All editable website content and shared assets are loaded from /data/*.json.
*/
const PAGE = [...document.body.classList].find(name=>name.startsWith("page-"))?.slice(5).toLowerCase()||"";
const ROOT_PATH = PAGE === "beranda" ? "" : "../";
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
  const response=await fetch(`${ROOT_PATH}data/${file}`);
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
  const base=ROOT_PATH;
  const logoPath=base+(brand.logoPath||"assets/images/logo-ppbd.webp");
  $$("[data-logo]").forEach(img=>{img.src=logoPath;img.alt=brand.logoAlt||"Logo PPBD"});
  $$("[data-brand-name]").forEach(el=>el.textContent=brand.name||"PPBD");
  $$("[data-brand-fullname]").forEach(el=>el.textContent=brand.fullName||"");
  $$("[data-brand-link]").forEach(a=>a.href=base+(brand.homePath||"index.html"));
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
  const keywords=$('meta[name="keywords"]');
  if(keywords && pageMeta.keywords) keywords.content=pageMeta.keywords;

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
      <a class="nav-home-logo ${pageKey==="home"?"active":""}" href="${base+safe(brand.homePath||"index.html")}" aria-label="Beranda PPBD" ${pageKey==="home"?'aria-current="page"':""}>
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
    : `${ROOT_PATH}${rawPath.replace(/^\/+/, "")}`;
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
  stage?.addEventListener("click",event=>{
    if(event.target.closest("#reflectionPrev")){show(index-1);start();}
    if(event.target.closest("#reflectionNext")){show(index+1);start();}
  });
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
    const former=data.formerPresidents||[];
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
  const filters=$("[data-filter]")?.parentElement;
  filters?.addEventListener("click",event=>{
    const button=event.target.closest("[data-filter]");
    if(!button)return;
    filters.querySelectorAll("[data-filter]").forEach(el=>{el.classList.remove("active");el.setAttribute("tone","clear");});
    button.classList.add("active");button.setAttribute("tone","tinted");render(button.dataset.filter);
  });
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
  if(config?.enabled===false){
    $(".page-loader")?.remove();
    document.body.classList.remove("is-loading");
    return;
  }
  const logo=$("[data-logo]")?.src||"";
  let overlay=$(".page-loader");
  if(!overlay){
    overlay=document.createElement("div");
    overlay.className="page-loader";
    overlay.innerHTML=`<div class="loader-orbit"><span class="loader-glint"></span><img src="${safe(logo)}" alt="PPBD"></div><span class="loader-caption">${safe(config?.caption||"PPBD")}</span><span class="loader-track"><i></i></span>`;
    document.body.append(overlay);
  }
  const caption=$(".loader-caption",overlay);
  if(caption) caption.textContent=config?.caption||"PPBD";
  document.body.classList.add("is-loading");
  const hide=()=>setTimeout(()=>{overlay.classList.add("is-hidden");document.body.classList.remove("is-loading");setTimeout(()=>overlay.remove(),650)},350);
  if(document.readyState==="complete") hide(); else window.addEventListener("load",hide,{once:true});
}
function setupIdleClock(config={},site={},dhammaPromise=Promise.resolve(null)){
  if(config.enabled===false) return;
  const delaySeconds=Math.max(1,Number(config.delaySeconds)||5);
  const brand=site.brand||{};
  const tagline=config.tagline||site.footer?.brandLine||"Bertumbuh dalam Dhamma, berkarya dalam persaudaraan.";
  const logo=$("[data-logo]")?.src||`${ROOT_PATH}${brand.logoPath||"assets/images/logo-ppbd.webp"}`;
  const screen=document.createElement("section");
  screen.className="idle-aod";
  screen.setAttribute("role","dialog");
  screen.setAttribute("aria-modal","true");
  screen.setAttribute("aria-label",config.ariaLabel||"Tampilan jam PPBD");
  screen.setAttribute("aria-hidden","true");
  screen.inert=true;
  screen.innerHTML=`
    <div class="idle-aod__top">
      <div class="idle-aod__identity"><img src="${safe(logo)}" alt=""><span>${safe(config.brandLabel||brand.name||"PPBD PALEMBANG")}</span></div>
      <span class="idle-aod__label">${safe(config.label||"SEJENAK BERSAMA METTA")}</span>
    </div>
    <div class="idle-aod__main">
      <div class="idle-aod__timegroup">
        <time class="idle-aod__time" data-idle-time></time>
        <p class="idle-aod__date" data-idle-date></p>
        <p class="idle-aod__tagline">${safe(tagline)}</p>
      </div>
      <div class="idle-aod__emblem"><span></span><img src="${safe(logo)}" alt=""></div>
    </div>
    <div class="idle-aod__bottom">
      <div class="idle-aod__status"><i></i><p class="idle-aod__dhamma" data-idle-dhamma></p></div>
      <lg-button class="idle-aod__resume" type="button" tone="clear" radius="capsule" refraction="4" bezel="0.65" curvature="3" chroma="0.04" specular="0.4" specular-width="1.4">${safe(config.resumeLabel||"Sentuh layar untuk kembali")}</lg-button>
    </div>`;
  document.body.append(screen);

  // Decode both logo copies before revealing the AOD to avoid a partial first paint.
  const logosReady=Promise.all([...screen.querySelectorAll("img")].map(img=>{
    img.decoding="async";
    return typeof img.decode==="function"?img.decode().catch(()=>{}):Promise.resolve();
  }));

  const timeNode=$("[data-idle-time]",screen);
  const dateNode=$("[data-idle-date]",screen);
  const dhammaNode=$("[data-idle-dhamma]",screen);
  const resumeButton=$(".idle-aod__resume",screen);
  const pageNodes=[...document.body.children].filter(node=>node!==screen);
  const previousInert=new Map(pageNodes.map(node=>[node,node.inert]));
  let timer=0,clockTimer=0,reflectionTimer=0,lastFocused=null,isVisible=false,reflections=[],reflectionIndex=-1;

  const updateClock=()=>{
    const now=new Date();
    const parts=new Intl.DateTimeFormat(config.locale||"id-ID",{hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(now);
    timeNode.textContent=`${parts.find(part=>part.type==="hour")?.value||"00"}:${parts.find(part=>part.type==="minute")?.value||"00"}`;
    dateNode.textContent=new Intl.DateTimeFormat(config.locale||"id-ID",{weekday:"long",day:"numeric",month:"long",year:"numeric"}).format(now);
    timeNode.dateTime=now.toISOString();
  };
  const clearIdleTimer=()=>{window.clearTimeout(timer);timer=0;};
  const showNextReflection=()=>{
    if(!isVisible||!reflections.length) return;
    reflectionIndex=(reflectionIndex+1)%reflections.length;
    dhammaNode.classList.add("is-changing");
    window.setTimeout(()=>{
      if(!isVisible) return;
      dhammaNode.textContent=reflections[reflectionIndex];
      dhammaNode.classList.remove("is-changing");
    },220);
  };
  const armIdleTimer=()=>{
    clearIdleTimer();
    if(!document.hidden&&!isVisible) timer=window.setTimeout(showScreen,delaySeconds*1000);
  };
  const showScreen=()=>{
    if(isVisible||document.hidden) return;
    isVisible=true;
    lastFocused=document.activeElement;
    pageNodes.forEach(node=>{node.inert=true;});
    screen.inert=false;
    screen.setAttribute("aria-hidden","false");
    logosReady.then(()=>requestAnimationFrame(()=>{if(isVisible) screen.classList.add("is-visible");}));
    updateClock();
    clockTimer=window.setInterval(updateClock,15000);
    dhammaPromise.then(data=>{
      if(!isVisible) return;
      reflections=(Array.isArray(data?.reflections)?data.reflections:[]).filter(text=>typeof text==="string"&&text.trim());
      if(!reflections.length&&data?.quote) reflections=[data.quote];
      showNextReflection();
      if(reflections.length>1) reflectionTimer=window.setInterval(showNextReflection,9000);
    });
    $(".lg-button__el",resumeButton)?.focus({preventScroll:true});
  };
  const hideScreen=()=>{
    if(!isVisible) return;
    isVisible=false;
    screen.classList.remove("is-visible");
    screen.setAttribute("aria-hidden","true");
    screen.inert=true;
    window.clearInterval(clockTimer);clockTimer=0;
    window.clearInterval(reflectionTimer);reflectionTimer=0;
    pageNodes.forEach(node=>{node.inert=previousInert.get(node)||false;});
    if(lastFocused?.isConnected&&typeof lastFocused.focus==="function") lastFocused.focus({preventScroll:true});
    lastFocused=null;
    armIdleTimer();
  };
  const onActivity=()=>{
    if(isVisible) hideScreen();
    else armIdleTimer();
  };
  const onVisibilityChange=()=>{
    clearIdleTimer();
    if(document.hidden){hideScreen();return;}
    armIdleTimer();
  };

  ["pointerdown","pointermove","keydown","wheel","touchstart","scroll"].forEach(type=>{
    window.addEventListener(type,onActivity,{passive:type!=="keydown",capture:type==="scroll"});
  });
  resumeButton.addEventListener("click",hideScreen);
  document.addEventListener("visibilitychange",onVisibilityChange);
  armIdleTimer();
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
    const top=document.createElement("lg-button");top.className="back-top";top.setAttribute("aria-label","Kembali ke atas");top.setAttribute("tone","tinted");top.setAttribute("radius","capsule");top.setAttribute("refraction","4");top.setAttribute("bezel","0.8");top.setAttribute("curvature","3");top.setAttribute("chroma","0.05");top.setAttribute("specular","0.45");top.setAttribute("specular-width","1.5");top.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 19V5M5.5 11.5 12 5l6.5 6.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';document.body.append(top);
    top.addEventListener("click",()=>window.scrollTo({top:0,behavior:"smooth"}));
    const update=()=>{const max=document.documentElement.scrollHeight-innerHeight;progress.style.width=(max>0?scrollY/max*100:0)+"%";top.classList.toggle("visible",scrollY>500);};
    window.addEventListener("scroll",update,{passive:true});update();
  }
  $$(".btn,.highlight-card,.filter").forEach(el=>el.addEventListener("pointerdown",event=>{
    const rect=el.getBoundingClientRect();el.style.setProperty("--ripple-x",`${event.clientX-rect.left}px`);el.style.setProperty("--ripple-y",`${event.clientY-rect.top}px`);
    el.classList.remove("has-ripple");void el.offsetWidth;el.classList.add("has-ripple");
  }));
}
async function setupLiquidGlass(){
  await import("./liquidglass/components.js");
  document.documentElement.style.setProperty("--lg-accent","var(--blue)");
  document.documentElement.style.setProperty("--lg-on-glass","#fffdf2");
  document.documentElement.style.setProperty("--lg-text","var(--ink)");
  document.documentElement.style.setProperty("--lg-tint-strong","rgba(255,253,242,.76)");
  const upgradeToGlassButton=element=>{
    const host=document.createElement("lg-button");
    [...element.attributes].forEach(attribute=>host.setAttribute(attribute.name,attribute.value));
    if(element.matches("a.btn"))host.style.setProperty("background","transparent","important");
    const photoHeroButton=element.classList.contains("btn-blue")&&element.closest(".home-hero.has-hero-photo");
    if(!host.hasAttribute("tone")){
      const tone=element.classList.contains("nav-link")?"clear":
        element.classList.contains("filter")?(element.classList.contains("active")?"tinted":"clear"):
        element.closest(".footer-socials")?"clear":
        element.classList.contains("btn-light")||photoHeroButton?"light":"tinted";
      host.setAttribute("tone",tone);
    }
    if(photoHeroButton){
      host.style.setProperty("--lg-on-glass","#1c2230");
      host.style.setProperty("--lg-text","#1c2230");
      host.style.setProperty("--lg-tint-strong","rgba(245,223,120,.82)");
    }else if(element.classList.contains("btn-light")){
      host.style.setProperty("--lg-text","#242321");
      host.style.setProperty("--lg-tint-strong","rgba(197,161,91,.78)");
    }else if(element.classList.contains("btn-blue")){
      host.style.setProperty("--lg-on-glass","#fffdf2");
      host.style.setProperty("--lg-accent","#172b70");
    }
    host.setAttribute("radius","capsule");
    host.setAttribute("refraction",element.classList.contains("nav-link")?"6":"5");
    host.setAttribute("bezel",element.classList.contains("nav-link")?"0.45":"0.65");
    host.setAttribute("curvature","3");
    host.setAttribute("chroma","0.06");
    host.setAttribute("specular","0.45");
    host.setAttribute("specular-width","1.5");
    host.append(...element.childNodes);
    element.replaceWith(host);
    const control=host.querySelector(".lg-button__el");
    [...host.attributes].filter(attribute=>attribute.name.startsWith("aria-")&&attribute.name!=="aria-label")
      .forEach(attribute=>control?.setAttribute(attribute.name,attribute.value));
    ["target","rel","download"].forEach(name=>{if(host.hasAttribute(name))control?.setAttribute(name,host.getAttribute(name));});
    return host;
  };
  $$("button,a.btn,.nav-link,.footer-socials a").forEach(upgradeToGlassButton);
  const {createGlass}=await import("./liquidglass/liquid-glass.js");
  window.PPBDGlassElement=(element,options={})=>{
    if(!element||element.dataset.liquidGlassReady)return;
    const rect=element.getBoundingClientRect();
    if(!rect.width||!rect.height)return;
    const radiusValue=getComputedStyle(element).borderTopLeftRadius||"";
    const parsed=parseFloat(radiusValue);
    const rawRadius=Number.isFinite(parsed)?(radiusValue.includes("%")?Math.min(rect.width,rect.height)*parsed/100:parsed):Math.min(rect.width,rect.height)/2;
    const radius=Math.max(0,Math.min(rawRadius,rect.width/2,rect.height/2));
    const navControl=element.matches(".nav-link,.nav-home-logo");
    const glassSurface=navControl||element.matches(".back-top");
    const glass=createGlass(element,{fit:true,radius,refraction:navControl?8:element.matches(".back-top")?5:3,bezel:glassSurface?0.55:0.24,curvature:4,chroma:0,specular:glassSurface?0.3:0.16,specularWidth:1,...(glassSurface?{mode:"backdrop",fallback:"blur(12px) saturate(1.35)"}:{}),...options});
    element.dataset.liquidGlassReady="true";
    return glass;
  };
  const selector=".nav-home-logo";
  $$(selector).forEach(element=>{
    try{
      window.PPBDGlassElement(element);
    }catch(error){console.warn("Liquid Glass tidak dapat dipasang pada elemen:",element,error);}
  });
}
function setupPageScrollThumb(){
  const thumb=document.createElement("div");
  thumb.className="page-scroll-thumb";
  thumb.setAttribute("role","scrollbar");
  thumb.setAttribute("aria-label","Gulir halaman");
  thumb.setAttribute("aria-controls","main-content");
  thumb.setAttribute("aria-orientation","vertical");
  thumb.tabIndex=0;
  document.body.append(thumb);
  let dragging=false,pointerStart=0,scrollStart=0,frame=0;
  const metrics=()=>{
    const viewport=window.innerHeight;
    const total=Math.max(document.documentElement.scrollHeight,document.body.scrollHeight);
    const maxScroll=Math.max(0,total-viewport);
    const thumbHeight=maxScroll?Math.min(viewport,Math.max(28,viewport*viewport/total*.55)):viewport;
    return {viewport,total,maxScroll,thumbHeight,travel:Math.max(0,viewport-thumbHeight)};
  };
  const update=()=>{
    frame=0;
    const m=metrics();
    const top=m.maxScroll?(window.scrollY/m.maxScroll)*m.travel:0;
    thumb.style.height=`${m.thumbHeight}px`;
    thumb.style.transform=`translate3d(0,${top}px,0)`;
    thumb.hidden=m.maxScroll<=0;
    thumb.setAttribute("aria-valuemin","0");
    thumb.setAttribute("aria-valuemax",String(Math.round(m.maxScroll)));
    thumb.setAttribute("aria-valuenow",String(Math.round(window.scrollY)));
  };
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(update)};
  window.addEventListener("scroll",schedule,{passive:true});
  window.addEventListener("resize",schedule,{passive:true});
  new ResizeObserver(schedule).observe(document.body);
  thumb.addEventListener("pointerdown",event=>{
    if(thumb.hidden)return;
    dragging=true;pointerStart=event.clientY;scrollStart=window.scrollY;
    thumb.setPointerCapture(event.pointerId);event.preventDefault();
  });
  thumb.addEventListener("pointermove",event=>{
    if(!dragging)return;
    const m=metrics();
    window.scrollTo(0,scrollStart+(event.clientY-pointerStart)*m.maxScroll/Math.max(1,m.travel));
  });
  thumb.addEventListener("pointerup",()=>{dragging=false});
  thumb.addEventListener("pointercancel",()=>{dragging=false});
  thumb.addEventListener("keydown",event=>{
    const m=metrics();let target=window.scrollY;
    if(event.key==="ArrowDown")target+=40;
    else if(event.key==="ArrowUp")target-=40;
    else if(event.key==="PageDown")target+=m.viewport*.9;
    else if(event.key==="PageUp")target-=m.viewport*.9;
    else if(event.key==="Home")target=0;
    else if(event.key==="End")target=m.maxScroll;
    else return;
    event.preventDefault();window.scrollTo(0,target);
  });
  update();
}
async function init(){
  setupPageScrollThumb();
  try{
    const site=await loadJSON("site.json");
    const pageKey=({beranda:"home",tentang:"about",organisasi:"organization",program:"programs",dhamma:"dhamma",media:"media",kontak:"contact"})[PAGE]||"home";
    const {loader,motion}=applyShared(site,pageKey);
    const toggle=$(".nav-toggle"),nav=$("[data-site-nav]");
    if(toggle&&nav) toggle.addEventListener("click",()=>{const open=nav.classList.toggle("open");toggle.setAttribute("aria-expanded",String(open));$(".lg-button__el",toggle)?.setAttribute("aria-expanded",String(open));});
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
    await setupLiquidGlass();
    const scrollThumb=$(".page-scroll-thumb");
    if(scrollThumb&&window.PPBDGlassElement){
      try{
        window.PPBDGlassElement(scrollThumb,{refraction:6,bezel:.9,curvature:3,chroma:.12,specular:.7,specularWidth:1.5,mode:"backdrop",fallback:"blur(8px) saturate(1.35)"});
      }catch(error){console.warn("Liquid Glass scrollbar thumb could not be initialized:",error);}
    }
    setupIcons();setupMotion();setupParallax();setupHeroParallax(motion);setupLoader(loader);setupIdleClock(site.idleScreen,site,loadJSON(PAGE_FILES.dhamma).catch(()=>null));
  }catch(error){
    console.error("PPBD website data error:",error);
    $(".page-loader")?.remove();
    document.body.classList.remove("is-loading");
    document.body.classList.add("data-error");
    const notice=document.createElement("div");
    notice.className="data-error-notice";
    const isFile=location.protocol==="file:";
    notice.innerHTML=isFile
      ? `<strong>Website belum dijalankan melalui server lokal.</strong><p>Browser memblokir pembacaan file JSON saat halaman dibuka langsung dari File Explorer.</p><p>Jalankan <code>START-WEBSITE.bat</code> dari folder utama project, lalu buka <a href="http://localhost:8000/">http://localhost:8000/</a>.</p>`
      : `<strong>Data website gagal dimuat.</strong><p>${safe(error.message||"Periksa file JSON dan jalur folder project.")}</p><p>Pastikan folder <code>data</code> berada sejajar dengan folder <code>home</code>, <code>about</code>, dan <code>assets</code>.</p>`;
    document.body.append(notice);
  }
}
init();
