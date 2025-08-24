// LexNova front-end logic (mock client-side only)
// Simple localStorage-based auth & dynamic rendering; social logins are simulated.

(function(){
  const PAGE = document.body.dataset.page;
  const yearEl = document.getElementById('year');
  if(yearEl) yearEl.textContent = new Date().getFullYear();

  // Navigation toggle
  const navToggle = document.getElementById('navToggle');
  const mainNav = document.getElementById('mainNav');
  if(navToggle && mainNav) {
    navToggle.addEventListener('click', () => {
      mainNav.classList.toggle('open');
    });
    // close on link
    mainNav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=> mainNav.classList.remove('open')));
  }

  // Header scroll state
  const header = document.querySelector('.site-header');
  if(header) {
    const setScrollState = () => header.classList.toggle('scrolled', window.scrollY > 8);
    window.addEventListener('scroll', setScrollState); setScrollState();
  }

  // Floating hero canvas subtle particles
  if(PAGE === 'home') initHeroCanvas();

  function initHeroCanvas(){
    const canvas = document.getElementById('heroCanvas');
    if(!canvas) return; const ctx = canvas.getContext('2d');
    let w,h; const DPR = window.devicePixelRatio||1;
    const particles = [];
    function resize(){ w = canvas.clientWidth = canvas.offsetWidth; h = canvas.clientHeight = canvas.offsetHeight; canvas.width = w * DPR; canvas.height = h * DPR; ctx.scale(DPR,DPR);} resize();
    window.addEventListener('resize', resize);
    for(let i=0;i<70;i++) particles.push(makeParticle());
    function makeParticle(){ return { x: Math.random()*w, y: Math.random()*h, r: Math.random()*2+0.5, vx:(Math.random()-.5)*0.15, vy:(Math.random()-.5)*0.15, o: Math.random()*0.5+0.2 }; }
    function step(){ ctx.clearRect(0,0,w,h); particles.forEach(p=>{ p.x+=p.vx; p.y+=p.vy; if(p.x<0)p.x=w; if(p.x>w)p.x=0; if(p.y<0)p.y=h; if(p.y>h)p.y=0; ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,Math.PI*2); ctx.fillStyle='rgba(212,162,76,'+p.o+')'; ctx.fill(); }); requestAnimationFrame(step);} step();
  }

  // Mock auth store
  const AUTH_KEY = 'lexnova_users';
  const SESSION_KEY = 'lexnova_session';
  if(!localStorage.getItem(AUTH_KEY)) {
    // Pre-seeded demo users
    localStorage.setItem(AUTH_KEY, JSON.stringify([
      { email:'cliente@demo.test', password:'Demo1234', name:'Cliente Demo', role:'cliente' },
      { email:'abogado@demo.test', password:'Demo1234', name:'Abogada Senior', role:'abogado' }
    ]));
  }

  function loadUsers(){ try { return JSON.parse(localStorage.getItem(AUTH_KEY)||'[]'); } catch(e){ return []; } }
  function saveUsers(users){ localStorage.setItem(AUTH_KEY, JSON.stringify(users)); }
  function setSession(email){ localStorage.setItem(SESSION_KEY,email); }
  function getSession(){ return localStorage.getItem(SESSION_KEY); }
  function clearSession(){ localStorage.removeItem(SESSION_KEY); }
  function currentUser(){ const email = getSession(); return loadUsers().find(u=>u.email===email) || null; }

  // Auth forms
  const loginForm = document.getElementById('loginForm');
  if(loginForm){
    loginForm.addEventListener('submit', e => {
      e.preventDefault();
      const email = loginForm.email.value.trim().toLowerCase();
      const password = loginForm.password.value;
      const users = loadUsers();
      const user = users.find(u=>u.email===email && u.password===password);
      if(!user){ showFieldError('email','Credenciales inválidas'); showFieldError('password',' '); return; }
      setSession(email);
      loginForm.reset();
      alert('Bienvenido '+user.name+' (rol: '+user.role+')');
      window.location.href = '../index.html';
    });
  }

  const registerForm = document.getElementById('registerForm');
  if(registerForm){
    registerForm.addEventListener('submit', e => {
      e.preventDefault();
      const name = registerForm.name.value.trim();
      const email = registerForm.email.value.trim().toLowerCase();
      const password = registerForm.password.value;
      const confirm = registerForm.confirmPassword.value;
      const role = registerForm.role.value;
      let valid = true;
      if(!name){ showFieldError('name','Requerido'); valid=false; }
      if(!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){ showFieldError('email','Correo inválido'); valid=false; }
      if(password.length < 6){ showFieldError('password','Mínimo 6 caracteres'); valid=false; }
      if(password !== confirm){ showFieldError('confirmPassword','No coincide'); valid=false; }
      if(!role){ showFieldError('role','Selecciona un rol'); valid=false; }
      if(!registerForm.terms.checked){ showFieldError('terms','Requerido'); valid=false; }
      if(!valid) return;
      const users = loadUsers();
      if(users.some(u=>u.email===email)){ showFieldError('email','Ya existe'); return; }
      users.push({ email,password,name,role }); saveUsers(users); setSession(email);
      alert('Cuenta creada, bienvenido '+name);
      window.location.href = '../index.html';
    });
  }

  // Social login simulation
  document.querySelectorAll('.social-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const provider = btn.dataset.provider;
      // Simulate redirect & callback
      setTimeout(()=>{
        const fakeEmail = provider+'User@social.test';
        const users = loadUsers();
        if(!users.some(u=>u.email===fakeEmail)) { users.push({ email:fakeEmail, password:'social', name: provider.charAt(0).toUpperCase()+provider.slice(1)+' User', role:'cliente'}); saveUsers(users);} 
        setSession(fakeEmail);
        alert('Autenticado vía '+provider);
        window.location.href = '../index.html';
      },700);
    });
  });

  // Field error helper
  function showFieldError(field, msg){
    const el = document.querySelector(`[data-error-for="${field}"]`);
    if(el) el.textContent = msg;
  }
  // Clear errors on input
  document.querySelectorAll('input,select,textarea').forEach(i=>{
    i.addEventListener('input', ()=> showFieldError(i.name||i.id,'') );
  });

  // SERVICES dynamic data
  if(PAGE === 'servicios'){
    const servicesData = [
      {
        id:'sociedades',
        title:'Constitución de Sociedades', cat:'corporativo',
        desc:'Diseño y constitución de estructuras societarias seguras y eficientes.',
        lead:'Estructuramos tu entidad con visión de escalabilidad, gobierno corporativo y blindaje patrimonial.',
        content:`Analizamos objetivos de negocio, mapa de riesgos y necesidades regulatorias para recomendar la figura societaria óptima. Redactamos estatutos inteligentes con cláusulas de protección (drag along, tag along, vesting, deadlock) y configuramos protocolos de junta y gobierno interno. Incluimos matrices de capitalización proyectada y escenarios de entrada de inversores.`,
        highlights:[ 'Gobierno corporativo robusto','Cláusulas anti-conflictos','Optimización tributaria inicial','Protocolos de capitalización','Protección de socios minoritarios' ]
      },
      {
        id:'due-diligence', title:'Due Diligence', cat:'corporativo', desc:'Investigación integral previa a fusiones, adquisiciones o inversión.',
        lead:'Detectamos contingencias ocultas y maximizamos el valor negociado antes de cerrar.',
        content:`Aplicamos una matriz forense legal-financiera que evalúa contratos críticos, propiedad intelectual, cumplimiento normativo, laboral, privacidad y litigios activos. Entrega ejecutiva con scoring de riesgo, plan de mitigación y ajustes de precio sugeridos para mejorar tu posicionamiento en la negociación.`,
        highlights:[ 'Matriz de riesgo cuantificada','Reporte ejecutivo claro','Recomendaciones accionables','Priorización financiera','Integración post-deal' ]
      },
      { id:'contratos', title:'Contratos Comerciales', cat:'corporativo', desc:'Redacción, revisión y negociación estratégica de contratos clave.', lead:'Convertimos tus contratos en herramientas estratégicas que protegen flujo de caja y propiedad intelectual.', content:`Diseñamos contratos modulares aprovechando precedentes y estándares internacionales. Implementamos lenguaje claro alineado a objetivos comerciales reduciendo ambigüedades litigiosas. Incorporamos KPI legales para monitorear desempeño de proveedores y cumplimiento.` , highlights:[ 'Mitigación de disputas','Equilibrio riesgo/beneficio','Cláusulas escalables','Protección IP','Lenguaje claro' ] },
      { id:'resp-civil', title:'Responsabilidad Civil', cat:'civil', desc:'Gestión de reclamaciones y defensa ante daños y perjuicios.', lead:'Defensa estratégica soportada en jurisprudencia y evidencia trazable.', content:`Auditamos hechos, construimos línea de tiempo probatoria y preparamos dictámenes técnicos aliados. Negociamos acuerdos eficientes antes de judicializar y, si litigamos, trazamos narrativa procesal precisa.`, highlights:[ 'Mapeo probatorio','Jurisprudencia actualizada','Prevención reputacional','Estrategia de negociación','Análisis pericial' ] },
      { id:'sucesiones', title:'Sucesiones y Herencias', cat:'civil', desc:'Planificación hereditaria y tramitación de testamentarías.', lead:'Protegemos tu legado con estructuras ordenadas y fiscalmente eficientes.', content:`Elaboramos testamentos, acuerdos familiares y estructuras fiduciarias cuando aplicable. Calculamos impactos fiscales y diseñamos cronograma de ejecución minimizando conflicto entre herederos.`, highlights:[ 'Prevención de disputas','Optimización fiscal','Planificación patrimonial','Cláusulas de control','Ejecución ágil' ] },
      { id:'litigacion-penal', title:'Litigación Penal', cat:'penal', desc:'Defensa técnica con enfoque estratégico y protección de garantías.', lead:'Defensa penal proactiva enfocada en desmontar riesgos tempranamente.', content:`Intervenimos desde fase de indagación asegurando control de cadena de custodia y contradicción probatoria. Elaboramos teoría del caso flexible con escenarios alternos de salida negociada.`, highlights:[ 'Intervención temprana','Cadena de custodia','Narrativa defensiva sólida','Análisis jurisprudencial','Escenarios de salida' ] },
      { id:'compliance-penal', title:'Compliance Penal', cat:'penal', desc:'Prevención de riesgos corporativos y programas de cumplimiento.', lead:'Diseñamos modelos de prevención que reducen sanciones y fortalecen reputación.', content:`Implementamos matrices de riesgo penal sectorizadas, protocolos de investigación interna y canales éticos trazables. Entrenamos mandos medios con microlearning y dashboards de cumplimiento.`, highlights:[ 'Reducción de sanciones','Canal ético robusto','Capacitación continua','Monitoreo dinámico','Reporte ejecutivo' ] },
      { id:'laboral-individual', title:'Derecho Laboral Individual', cat:'laboral', desc:'Contratos, sanciones, despidos y reclamaciones de derechos.', lead:'Minimizamos contingencias laborales manteniendo clima y productividad.', content:`Estandarizamos contratos y anexos, soportamos procesos disciplinarios documentados y negociamos salidas costo-eficientes. Auditamos nómina y beneficios para prevenir reclamaciones.`, highlights:[ 'Documentación impecable','Reducción de litigios','Protocolos claros','Optimización de costos','Compliance laboral' ] },
      { id:'negociacion-colectiva', title:'Negociación Colectiva', cat:'laboral', desc:'Diseño de estrategias sindicales y acuerdos laborales.', lead:'Estrategia colectiva que equilibra sostenibilidad y clima organizacional.', content:`Mapeamos intereses reales, simulamos escenarios económicos y redactamos cláusulas escalables. Gestionamos comunicación interna para reducir tensión y acelerar cierre.`, highlights:[ 'Escenarios cuantificados','Reducción de conflictos','Cláusulas escalables','Trazabilidad documental','Gestión reputacional' ] },
      { id:'registro-marcas', title:'Registro de Marcas', cat:'ip', desc:'Protección y vigilancia de activos intangibles.', lead:'Blindamos tu marca con estrategia de clase y vigilancia temprana.', content:`Búsqueda fonética y figurativa, estrategia multiclase y watch service con alertas tempranas. Oposición y defensa administrativa ágil.`, highlights:[ 'Búsqueda exhaustiva','Vigilancia continua','Respuesta ágil','Cobertura estratégica','Protección internacional' ] },
      { id:'licenciamiento', title:'Licenciamiento Tecnológico', cat:'ip', desc:'Estructuración de acuerdos de explotación e IP colaborativa.', lead:'Maximizamos monetización protegiendo know-how y escalabilidad.', content:`Cláusulas de alcance, métricas de royalties auditables y protección de secretos comerciales. Mecanismos de terminación ordenada y reversión tecnológica.`, highlights:[ 'Monetización clara','Protección know-how','Royalties auditables','Escalabilidad contractual','Reversión segura' ] },
      { id:'mediacion-comercial', title:'Mediación Comercial', cat:'adr', desc:'Resolución eficiente de disputas evitando escalamiento judicial.', lead:'Soluciones centradas en valor que preservan relaciones y liquidez.', content:`Facilitamos sesiones estructuradas, generamos opciones expandiendo la zona de acuerdo y documentamos compromisos verificables.`, highlights:[ 'Ahorro de costos','Rapidez de cierre','Confidencialidad','Relación preservada','Compromisos medibles' ] },
      { id:'arbitraje-internacional', title:'Arbitraje Internacional', cat:'adr', desc:'Representación en controversias multi jurisdiccionales.', lead:'Representación técnica multilingüe con control de costos y tiempos.', content:`Gestión de cronogramas procesales, argumentación alineada a estándares internacionales y coordinación de expertos periciales transfronterizos.`, highlights:[ 'Estrategia procesal','Control de costos','Expertos coordinados','Documentación sólida','Gestión multijurisdicción' ] }
    ];
    const grid = document.getElementById('servicesGrid'); const filterBtns = document.querySelectorAll('.filter-btn');
    function render(filter){
      grid.innerHTML='';
      const list = servicesData.filter(s=> filter==='all'|| s.cat===filter);
      list.forEach(s=>{ const card = document.createElement('div'); card.className='service-card fade-in'; card.tabIndex=0; card.setAttribute('role','button'); card.dataset.serviceId = s.id; card.innerHTML = `<span class=\"tag\">${s.cat}</span><h3>${s.title}</h3><p>${s.desc}</p><button class=\"more\" data-service-id=\"${s.id}\" aria-label=\"Abrir detalles de ${s.title}\">Más detalles →</button>`; grid.appendChild(card); });
      attachCardHandlers();
      return list;
    }
    const initialList = render('all');
    const hashParams = new URLSearchParams(location.hash.replace('#',''));
    const deepCat = hashParams.get('cat');
    if(deepCat){
      const btn = Array.from(filterBtns).find(b=> b.dataset.filter===deepCat);
      if(btn){ filterBtns.forEach(x=>x.classList.remove('active')); btn.classList.add('active'); render(deepCat); }
    }
    const deepId = hashParams.get('service');
    if(deepId && servicesData.some(s=>s.id===deepId)) setTimeout(()=> openService(deepId), 200);
    filterBtns.forEach(b=> b.addEventListener('click',()=>{ 
      filterBtns.forEach(x=>x.classList.remove('active')); b.classList.add('active');
      const filtered = render(b.dataset.filter);
      if(filtered.length) setTimeout(()=> openService(filtered[0].id), 120);
      const h = new URLSearchParams(location.hash.replace('#',''));
      if(b.dataset.filter && b.dataset.filter!=='all') h.set('cat', b.dataset.filter); else h.delete('cat');
      h.delete('service');
      history.replaceState(null,'','#'+h.toString());
    }));

    // Modal logic
    const modal = document.getElementById('serviceModal');
    const modalTitle = document.getElementById('serviceModalTitle');
    const modalTag = document.getElementById('serviceModalTag');
    const modalLead = document.getElementById('serviceModalLead');
    const modalContent = document.getElementById('serviceModalContent');
    const modalHighlights = document.getElementById('serviceModalHighlights');
    function openService(id){
      const svc = servicesData.find(s=>s.id===id); if(!svc) return;
      modalTitle.textContent = svc.title;
      modalTag.textContent = svc.cat;
      modalLead.textContent = svc.lead;
      modalContent.innerHTML = `<p>${svc.content}</p>`;
      modalHighlights.innerHTML = '';
      svc.highlights.forEach(h=> { const li=document.createElement('li'); li.textContent=h; modalHighlights.appendChild(li); });
      modal.classList.remove('hidden');
      document.body.style.overflow='hidden';
      const h = new URLSearchParams(location.hash.replace('#',''));
      h.set('service', id);
      history.replaceState(null,'','#'+h.toString());
    }
    function closeModal(){ modal.classList.add('hidden'); document.body.style.overflow=''; const h = new URLSearchParams(location.hash.replace('#','')); h.delete('service'); history.replaceState(null,'', h.toString() ? '#'+h.toString() : location.pathname); }
    function attachCardHandlers(){
      grid.querySelectorAll('button.more').forEach(btn=> btn.addEventListener('click', e=>{ e.stopPropagation(); openService(btn.dataset.serviceId); }));
      grid.querySelectorAll('.service-card').forEach(card=> { card.addEventListener('click', ()=> openService(card.dataset.serviceId)); card.addEventListener('keydown', e=> { if(e.key==='Enter' || e.key===' ') { e.preventDefault(); openService(card.dataset.serviceId);} }); });
    }
    attachCardHandlers();
    modal?.addEventListener('click', e=>{ if(e.target.matches('[data-close-modal]') || e.target.classList.contains('modal-backdrop')) closeModal(); });
    document.addEventListener('keydown', e=>{ if(e.key==='Escape' && !modal.classList.contains('hidden')) closeModal(); });
  }

  // TEAM dynamic
  if(PAGE === 'equipo'){
    const teamData = [
  { name:'Jose Valencia', role:'Fundador', bio:'Abogado egresado de la Corporación Universitaria América (Medellín), estrategia preventiva y soluciones integrales.', initials:'JV' },
      { name:'Dra. Laura Méndez', role:'Socio Directora', bio:'Especialista en derecho corporativo y reestructuraciones complejas.', initials:'LM' },
      { name:'Dr. Javier Ortega', role:'Litigación Penal', bio:'Defensa penal estratégica y justicia restaurativa.', initials:'JO' },
      { name:'Dra. Carla Ruiz', role:'Propiedad Intelectual', bio:'Gestión de portafolios de marcas y licencias tecnológicas.', initials:'CR' },
      { name:'Dr. Andrés Vidal', role:'Laboral & Compliance', bio:'Diseño de políticas internas y negociación colectiva.', initials:'AV' },
      { name:'Dra. Elena Santos', role:'Arbitraje', bio:'Experta en arbitraje comercial nacional e internacional.', initials:'ES' },
      { name:'Dr. Martín Funes', role:'Civil & Sucesiones', bio:'Soluciones estructuradas en patrimonios y herencias.', initials:'MF' }
    ];
    const grid = document.getElementById('teamGrid');
    if(grid){
      teamData.forEach(m => { const card = document.createElement('div'); card.className='team-card fade-in'; card.innerHTML = `<div class="avatar">${m.initials}</div><span class="role">${m.role}</span><h3>${m.name}</h3><p>${m.bio}</p><div class="links"><a href="#" title="LinkedIn">in</a><a href="#" title="Correo">@</a><a href="#" title="Perfil">●</a></div>`; grid.appendChild(card); });
    }
  }

  // CONTACT dynamic (FAQ + form handling)
  if(PAGE === 'contacto'){
    const faqs = [
      { q:'¿Cómo solicito una evaluación inicial?', a:'Puedes usar el formulario de contacto especificando el área de tu consulta; nuestro equipo te responderá en menos de 24 horas hábiles.'},
      { q:'¿Trabajan con honorarios fijos o variables?', a:'Dependiendo del asunto podemos estructurar honorarios fijos, por horas, mixtos o basados en éxito parcial.'},
      { q:'¿Puedo acceder a mis documentos en línea?', a:'Sí, si eres cliente registrado tendrás un panel con documentación e hitos de tu caso.'},
      { q:'¿Ofrecen mediación antes de litigar?', a:'Priorizamos soluciones colaborativas cuando son viables para reducir tiempos y costos.'}
    ];
    const faqContainer = document.getElementById('faq');
    if(faqContainer){
      faqs.forEach(item => { const el = document.createElement('div'); el.className='faq-item'; el.innerHTML = `<h3>${item.q}</h3><p>${item.a}</p>`; el.addEventListener('click',()=>{ el.classList.toggle('open'); }); faqContainer.appendChild(el); });
    }
    const cForm = document.getElementById('contactForm');
    if(cForm){ cForm.addEventListener('submit', e=>{ e.preventDefault(); alert('Mensaje enviado. Responderemos pronto.'); cForm.reset(); }); }
  }

})();
