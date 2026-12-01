(() => {
  const header = document.querySelector('.site-header');
  const menuToggle = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');
  const menuBackdrop = document.getElementById('menuBackdrop');
  const toast = document.getElementById('toast');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pageFX = { go: null };

  const updateHeader = () => header.classList.toggle('scrolled', window.scrollY > 12);
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  function closeMenu() {
    menuToggle.classList.remove('active');
    navLinks.classList.remove('open');
    header.classList.remove('menu-open');
    document.body.classList.remove('menu-locked');
    if (menuBackdrop) menuBackdrop.classList.remove('show');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Abrir menu');
  }
  menuToggle.addEventListener('click', () => {
    const open = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.classList.toggle('active', !open);
    navLinks.classList.toggle('open', !open);
    header.classList.toggle('menu-open', !open);
    document.body.classList.toggle('menu-locked', !open);
    if (menuBackdrop) menuBackdrop.classList.toggle('show', !open);
    menuToggle.setAttribute('aria-expanded', String(!open));
    menuToggle.setAttribute('aria-label', open ? 'Abrir menu' : 'Fechar menu');
  });
  // ---- Navegação entre seções (com transição de página quando disponível) ----
  const SECTION_LABELS = { home: 'Início', sobre: 'Sobre', colecao: 'Serviços', contato: 'Contato' };

  function getTargetY(id) {
    if (id === 'home' || id === 'top') return 0;
    const el = document.getElementById(id);
    if (!el) return null;
    return Math.max(0, el.getBoundingClientRect().top + window.scrollY - header.offsetHeight);
  }

  function jumpInstant(y) {
    const root = document.documentElement;
    root.style.scrollBehavior = 'auto';
    window.scrollTo(0, y);
    root.style.scrollBehavior = '';
  }

  function navigateTo(id) {
    const y = getTargetY(id);
    if (y === null) return;
    history.replaceState(null, '', '#' + (id === 'top' ? 'home' : id));
    if (Math.abs(window.scrollY - y) < 8) return;
    if (pageFX.go) pageFX.go(id === 'top' ? 'home' : id, y);
    else window.scrollTo({ top: y, behavior: reduceMotion ? 'auto' : 'smooth' });
  }

  document.querySelectorAll('a[href^="#"]').forEach(link => {
    const href = link.getAttribute('href');
    if (!href || href.length < 2) return; // "#" dos cards de produto
    const id = href.slice(1);
    if (id !== 'top' && !document.getElementById(id)) return;
    link.addEventListener('click', event => {
      event.preventDefault();
      closeMenu();
      if (typeof closeCatalogModal === 'function' && catalogModal && !catalogModal.hidden) {
        closeCatalogModal();
      }
      navigateTo(id);
    });
  });

  // Link ativo no menu conforme a seção visível (funciona mesmo sem GSAP)
  const navAnchors = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
  const trackedIds = ['home', 'sobre', 'colecao', 'contato'];
  let currentSection = null;
  function syncActive() {
    const line = window.innerHeight * 0.55;
    let cur = 'home';
    trackedIds.forEach(id => {
      const el = document.getElementById(id);
      if (el && el.getBoundingClientRect().top <= line) cur = id;
    });
    if (cur === currentSection) return;
    currentSection = cur;
    navAnchors.forEach(a => {
      const on = a.getAttribute('href') === '#' + cur;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll', syncActive, { passive: true });
  syncActive();

  if (menuBackdrop) menuBackdrop.addEventListener('click', closeMenu);
  document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });
  window.addEventListener('resize', () => { if (window.innerWidth > 680) closeMenu(); });

  // Carrossel automático de imagens no Hero (a cada 4 segundos)
  const slides = Array.from(document.querySelectorAll('.hero-slide'));
  const dotsContainer = document.getElementById('heroDots');
  const slideCounter = document.getElementById('heroSlideCounter');

  if (slides.length > 0) {
    let currentSlide = 0;
    let slideTimer = null;

    const dots = slides.map((_, idx) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'hero-dot' + (idx === 0 ? ' active' : '');
      dot.setAttribute('aria-label', `Ver imagem ${idx + 1} de ${slides.length}`);
      dot.addEventListener('click', () => {
        goToSlide(idx);
        restartSlideshow();
      });
      if (dotsContainer) dotsContainer.appendChild(dot);
      return dot;
    });

    function goToSlide(index) {
      slides[currentSlide].classList.remove('active');
      if (dots[currentSlide]) dots[currentSlide].classList.remove('active');
      currentSlide = (index + slides.length) % slides.length;
      slides[currentSlide].classList.add('active');
      if (dots[currentSlide]) dots[currentSlide].classList.add('active');
      if (slideCounter) {
        slideCounter.textContent = `${String(currentSlide + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
      }
    }

    function startSlideshow() {
      if (reduceMotion) return;
      slideTimer = setInterval(() => goToSlide(currentSlide + 1), 4000);
    }

    function restartSlideshow() {
      clearInterval(slideTimer);
      startSlideshow();
    }

    startSlideshow();
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => toast.classList.remove('show'), 3200);
  }

  const newsletter = document.getElementById('newsletterForm');
  newsletter.addEventListener('submit', event => {
    event.preventDefault();
    if (!newsletter.reportValidity()) return;
    showToast('Obrigado! Seu e-mail foi registrado nesta demonstração.');
    newsletter.reset();
  });


  // ==========================================================================
  // WHATSAPP: mensagem com a imagem do chinelo escolhido
  // O WhatsApp não permite anexar arquivo por link; por isso a mensagem leva o
  // endereço da foto, e o WhatsApp mostra a imagem na conversa.
  // Se o site estiver hospedado, o endereço é detectado sozinho. Se quiser fixar
  // o domínio, preencha SITE_URL (ex.: 'https://www.pisaleve.com.br').
  // ==========================================================================
  const WHATSAPP_NUMERO = '5511987212880';
  const SITE_URL = '';

  function urlAbsolutaImagem(caminho) {
    let base = SITE_URL.replace(/\/$/, '');
    if (!base && /^https?:$/.test(window.location.protocol)) {
      base = window.location.origin + window.location.pathname.replace(/[^/]*$/, '').replace(/\/$/, '');
    }
    return base ? `${base}/${caminho}` : '';
  }

  function linkWhatsappChinelo(titulo, caminhoImagem) {
    const imagem = urlAbsolutaImagem(caminhoImagem);
    let texto = `Olá! Gostaria de saber mais detalhes sobre o chinelo "${titulo}".`;
    if (imagem) texto += `\n\nFoto do modelo: ${imagem}`;
    return `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(texto)}`;
  }

  // Cards da coleção: hover no computador, toque no celular
  document.querySelectorAll('.product-card').forEach(card => {
    const link = card.querySelector('[data-wa-produto]');
    if (link) {
      link.href = linkWhatsappChinelo(card.dataset.titulo, card.dataset.img);
      link.addEventListener('click', event => event.stopPropagation());
    }

    const toggle = () => {
      const open = !card.classList.contains('is-open');
      document.querySelectorAll('.product-card.is-open').forEach(other => {
        other.classList.remove('is-open');
        other.setAttribute('aria-expanded', 'false');
      });
      card.classList.toggle('is-open', open);
      card.setAttribute('aria-expanded', String(open));
    };

    card.addEventListener('click', toggle);
    card.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        toggle();
      }
    });
  });

  document.addEventListener('click', event => {
    if (!event.target.closest('.product-card')) {
      document.querySelectorAll('.product-card.is-open').forEach(card => {
        card.classList.remove('is-open');
        card.setAttribute('aria-expanded', 'false');
      });
    }
  });

  // ==========================================================================
  // CATÁLOGO DETALHADO DE CHINELOS (ADICIONE NOVOS MODELOS AQUI FACILMENTE)
  // ==========================================================================
  const CATALOGO_CHINELOS = [
    {
      imagem: 'chinelo-01.jpg',
      titulo: 'Conchas & Pérolas',
      resumo: 'Branco com aplicações de conchas e pérolas',
      descricao: 'Chinelo branco delicado com tiras revestidas em fio acetinado, mini conchas peroladas, pérolas e entremeios dourados.',
      detalhes: ['Base branca tradicional confortável', 'Tiras bordadas à mão com conchas e pérolas', 'Acabamento dourado resistente']
    },
    {
      imagem: 'chinelo-02.jpg',
      titulo: 'Rosas & Cristal',
      resumo: 'Rosa com flores roxas e strass furta-cor',
      descricao: 'Modelo rosa suave com tiras trabalhadas em fio acetinado rosa claro, flores esmaltadas em roxo com dourado e pedrarias de strass.',
      detalhes: ['Solado rosa clássico', 'Aplicações de rosas roxas e flores de strass', 'Brilho intenso com costura reforçada']
    },
    {
      imagem: 'chinelo-03.jpg',
      titulo: 'Verde Esmeralda',
      resumo: 'Verde musgo com strass e pérolas douradas',
      descricao: 'Chinelo verde com tiras revestidas em fio verde escuro, combinando fileira dupla de strass cristal e conchas douradas com pérolas.',
      detalhes: ['Base verde com tiras revestidas', 'Combinação assimétrica de strass e pérolas', 'Ideal para looks casuais e sofisticados']
    },
    {
      imagem: 'chinelo-04.jpg',
      titulo: 'Noite de Gala',
      resumo: 'Preto com contas escuras e pontos de luz',
      descricao: 'Clássico preto totalmente customizado com trama de contas pretas brilhantes intercaladas por chatons quadrados de cristal.',
      detalhes: ['Base preta versátil', 'Trama artesanal de contas e cristais', 'Elegância discreta para qualquer ocasião']
    },
    {
      imagem: 'chinelo-05.jpg',
      titulo: 'Onça Dourada',
      resumo: 'Estampa animal print com manta de strass',
      descricao: 'Modelo marrom com detalhes em estampa de onça, tiras com manta de strass dourado e pingente central de pantera cravejada.',
      detalhes: ['Estampa animal print exclusiva', 'Manta de strass dourado de alto brilho', 'Pingente central metalizado']
    },
    {
      imagem: 'chinelo-06.jpg',
      titulo: 'Jardim Lilás',
      resumo: 'Branco com laços e flores em tule lilás',
      descricao: 'Chinelo branco com tiras trançadas em dois tons de lilás, fileira central de strass e apliques volumosos de flores e laços.',
      detalhes: ['Base branca leve', 'Tiras trançadas em roxo e lilás com strass', 'Flores artesanais com pingente de pérola']
    },
    {
      imagem: 'chinelo-07.jpg',
      titulo: 'Pérolas & Flores',
      resumo: 'Rosa com flores de pérolas e strass',
      descricao: 'Modelo rosa com tiras revestidas, fileira de strass cristal de um lado e flores montadas com pérolas e miolo brilhante do outro.',
      detalhes: ['Solado rosa delicado', 'Flores de pérolas feitas manualmente', 'Acabamento macio que não machuca os pés']
    },
    {
      imagem: 'chinelo-08.jpg',
      titulo: 'Sereia & Amarração',
      resumo: 'Branco com cordão verde-água e concha',
      descricao: 'Chinelo branco estilo gladiadora com cordão acetinado verde-água para amarração no tornozelo, pontos dourados e pingente de concha.',
      detalhes: ['Amarração ajustável verde-água', 'Pingente grande de concha com pérola', 'Perfeito para praia, piscina e verão']
    },
    {
      imagem: 'chinelo-09.jpg',
      titulo: 'Pet Lover Preto',
      resumo: 'Preto com pingentes de patinha e ossinho',
      descricao: 'Chinelo preto personalizado com strass cristal e pingentes delicados de patinhas e ossinho dourado para quem ama pets.',
      detalhes: ['Base preta com tiras revestidas', 'Pingentes temáticos de patinha e osso', 'Personalizável em outras cores sob encomenda']
    },
    {
      imagem: 'chinelo-10.jpg',
      titulo: 'Rosa Cristal',
      resumo: 'Rosa com tiras de strass e pedrarias',
      descricao: 'Chinelo rosa com tiras revestidas em fio dourado, strass cristal e pequenas pedrarias coloridas aplicadas em V.',
      detalhes: ['Base rosa clássica', 'Tiras trabalhadas com strass e pedrarias', 'Acabamento delicado e brilhante']
    },
    {
      imagem: 'chinelo-11.jpg',
      titulo: 'Azul Turquesa',
      resumo: 'Branco com amarração azul e pedras turquesa',
      descricao: 'Chinelo branco estilo gladiadora com amarração azul no tornozelo e peça central de pedras azul-turquesa com detalhes dourados.',
      detalhes: ['Amarração ajustável azul', 'Pedras em tons de turquesa', 'Perfeito para praia, piscina e verão']
    },
    {
      imagem: 'chinelo-12.jpg',
      titulo: 'Folhas de Cristal',
      resumo: 'Preto com folhas de cristal e correntes',
      descricao: 'Chinelo preto com folhas de cristal translúcido, gotas de pedra e correntes douradas delicadas caindo sobre o pé.',
      detalhes: ['Base preta versátil', 'Folhas e gotas de cristal aplicadas à mão', 'Elegância para looks do dia à noite']
    },
    {
      imagem: 'chinelo-13.jpg',
      titulo: 'Borboletas Rosé',
      resumo: 'Rosa claro com borboletas e tiras rosé',
      descricao: 'Chinelo rosa claro com tiras trançadas em tom rosé e borboletas esmaltadas aplicadas nas laterais.',
      detalhes: ['Solado rosa claro suave', 'Borboletas aplicadas dos dois lados', 'Tiras trançadas com acabamento macio']
    },
    {
      imagem: 'chinelo-14.jpg',
      titulo: 'Terra & Ouro',
      resumo: 'Marrom com amarração e pedras escuras',
      descricao: 'Chinelo marrom com amarração em cordão, peça central de pedras escuras e molduras douradas.',
      detalhes: ['Amarração ajustável em tom marrom', 'Pedras escuras com detalhes dourados', 'Visual sofisticado e atemporal']
    },
    {
      imagem: 'chinelo-15.jpg',
      titulo: 'Verde Pérola',
      resumo: 'Verde com tiras de pérolas e strass',
      descricao: 'Chinelo verde com tiras revestidas em fio verde, pérolas e strass cristal alternados ao longo de toda a tira.',
      detalhes: ['Base verde suave', 'Fileira de pérolas e strass', 'Combina com looks casuais e elegantes']
    },
    {
      imagem: 'chinelo-16.jpg',
      titulo: 'Bege & Pérolas',
      resumo: 'Bege com amarração e pedras cor de pérola',
      descricao: 'Chinelo bege estilo gladiadora com amarração no tornozelo e peças centrais de pedras cor de pérola com molduras douradas.',
      detalhes: ['Amarração ajustável em tom bege', 'Pedras cor de pérola com detalhes dourados', 'Visual leve e sofisticado para o verão']
    },
    {
      imagem: 'produto-essencial.jpg',
      titulo: 'Essencial',
      resumo: 'Minimalista e versátil',
      descricao: 'Base preta com tiras revestidas de pérolas e listras brancas. Um clássico minimalista que combina com tudo, do dia a dia ao look mais elegante.',
      detalhes: ['Base preta versátil', 'Tiras com pérolas e listras brancas', 'Combina com qualquer ocasião']
    },
    {
      imagem: 'produto-color-pop.jpg',
      titulo: 'Color Pop',
      resumo: 'Cor para sair do comum',
      descricao: 'Base azul vibrante com tiras amarelas e detalhes coloridos. Para quem quer alegria e cor em cada passo.',
      detalhes: ['Base azul vibrante', 'Tiras amarelas com detalhes coloridos', 'Para quem ama cor']
    },
    {
      imagem: 'produto-autoral.jpg',
      titulo: 'Autoral',
      resumo: 'Detalhes que contam histórias',
      descricao: 'Base preta com tiras de strass e um pingente de pantera dourada. Um detalhe marcante, com identidade própria.',
      detalhes: ['Base preta com tiras de strass', 'Pingente de pantera dourada', 'Peça com identidade própria']
    },
    {
      imagem: 'chinelo-17.jpg',
      titulo: 'Renda & Pérolas',
      resumo: 'Branco com pérolas, strass e renda',
      descricao: 'Chinelo branco com tiras revestidas em fio acetinado, pérolas com strass e laços de renda para amarrar ao tornozelo.',
      detalhes: ['Base branca clássica', 'Pérolas com strass aplicados à mão', 'Renda delicada para amarração']
    },
    {
      imagem: 'chinelo-18.jpg',
      titulo: 'Coral Corações',
      resumo: 'Coral com corações e flores de strass',
      descricao: 'Chinelo coral com tiras em fita vermelha, corações de cristal, flores de strass e fileira brilhante ao longo da tira.',
      detalhes: ['Base coral vibrante', 'Corações e flores de strass', 'Tira acetinada vermelha']
    },
    {
      imagem: 'chinelo-19.jpg',
      titulo: 'Rosa Flor de Cristal',
      resumo: 'Rosa com flores e navetes de cristal',
      descricao: 'Chinelo rosa com flores de strass douradas, navetes de cristal e fileira de strass ao longo da tira.',
      detalhes: ['Base rosa intensa', 'Flores e navetes de cristal', 'Acabamento brilhante']
    },
    {
      imagem: 'chinelo-20.jpg',
      titulo: 'Noiva Organza',
      resumo: 'Branco com organza, pérolas e cristais',
      descricao: 'Chinelo branco com flores de organza, microperolas e cristais, com fitas longas para amarração. Ideal para noivas.',
      detalhes: ['Base branca', 'Organza com bordas de pérolas', 'Cristais e fitas de amarração']
    },
    {
      imagem: 'chinelo-21.jpg',
      titulo: 'Folhas Douradas',
      resumo: 'Branco com folhas e esferas douradas',
      descricao: 'Chinelo branco com tiras trabalhadas em folhas douradas, esferas e pedras, num visual sofisticado e marcante.',
      detalhes: ['Base branca', 'Folhas e esferas douradas', 'Detalhes em pedras iridescentes']
    },
    {
      imagem: 'chinelo-22.jpg',
      titulo: 'Noiva Flores & Pérolas',
      resumo: 'Branco com pérolas, flores e folhas',
      descricao: 'Chinelo branco com tira de pérolas, flores delicadas com miolo dourado e folhas metalizadas.',
      detalhes: ['Base branca', 'Pérolas grandes na tira', 'Flores e folhas douradas']
    },
    {
      imagem: 'chinelo-23.jpg',
      titulo: 'Cristal Navete',
      resumo: 'Branco com pedras de cristal navete',
      descricao: 'Chinelo branco com tira revestida e pedras de cristal em formato navete, num acabamento clean e elegante.',
      detalhes: ['Base branca', 'Cristais navete aplicados à mão', 'Visual leve e sofisticado']
    },
    {
      imagem: 'chinelo-24.jpg',
      titulo: 'Dourado & Cristal',
      resumo: 'Branco com cristais, dourado e correntinha',
      descricao: 'Chinelo branco com tiras revestidas em strass dourado, pedras gota de cristal e correntinha com pingentes.',
      detalhes: ['Base branca', 'Pedras gota e folhas de strass', 'Correntinha com pingentes']
    },
    {
      imagem: 'chinelo-25.jpg',
      titulo: 'Princesas Brilho',
      resumo: 'Estampado com strass e corações',
      descricao: 'Chinelo com base estampada para o público infantil, tiras rosé com strass dourado e corações vermelhos.',
      detalhes: ['Base estampada com brilho', 'Tiras com strass dourado', 'Corações vermelhos aplicados']
    },
    {
      imagem: 'chinelo-26.jpg',
      titulo: 'Coruja Vermelho',
      resumo: 'Vermelho com corujas de strass',
      descricao: 'Chinelo vermelho com tiras revestidas em strass e aplicação de corujinhas com pedra leitosa e detalhes dourados.',
      detalhes: ['Base vermelha', 'Corujas com strass e pedra leitosa', 'Tiras brilhantes']
    },
    {
      imagem: 'chinelo-27.jpg',
      titulo: 'Amarelo Brasil',
      resumo: 'Amarelo com bandeirinhas e pedras azuis',
      descricao: 'Chinelo amarelo com tiras em fita, mini bandeiras do Brasil, pedras azuis e detalhes dourados.',
      detalhes: ['Base amarela', 'Bandeirinhas e pedras azuis', 'Perfeito para torcer e festejar']
    },
    {
      imagem: 'chinelo-28.jpg',
      titulo: 'Pantera Dourada',
      resumo: 'Preto com pantera e fileiras de strass',
      descricao: 'Chinelo preto com quatro fileiras de strass e pingente de pantera dourada com cristais.',
      detalhes: ['Base preta', 'Fileiras de strass', 'Pingente de pantera']
    },
    {
      imagem: 'chinelo-29.jpg',
      titulo: 'Laços Dourados',
      resumo: 'Preto com laços dourados e strass',
      descricao: 'Chinelo preto com fileiras de strass e laços metalizados dourados nas laterais.',
      detalhes: ['Base preta', 'Fileiras de strass', 'Laços dourados metalizados']
    }
  ];

  const openCatalogBtn = document.getElementById('openCatalogBtn');
  const catalogModal = document.getElementById('catalogModal');
  const closeCatalogBtn = document.getElementById('closeCatalogBtn');
  const closeCatalogBackdrop = document.getElementById('closeCatalogBackdrop');
  const catalogGrid = document.getElementById('catalogGrid');
  const catalogDetail = document.getElementById('catalogDetail');
  const catalogBackBtn = document.getElementById('catalogBackBtn');
  const detailImg = document.getElementById('detailImg');
  const detailCode = document.getElementById('detailCode');
  const detailTitle = document.getElementById('detailTitle');
  const detailDesc = document.getElementById('detailDesc');
  const detailSpecs = document.getElementById('detailSpecs');
  const detailWhatsappBtn = document.getElementById('detailWhatsappBtn');
  const detailPrevBtn = document.getElementById('detailPrevBtn');
  const detailNextBtn = document.getElementById('detailNextBtn');

  let activeDetailIndex = 0;

  function renderCatalogGrid() {
    if (!catalogGrid) return;
    catalogGrid.innerHTML = '';
    CATALOGO_CHINELOS.forEach((item, index) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'catalog-card';
      card.innerHTML = `
        <div class="catalog-card-img">
          <img src="${item.imagem}" alt="${item.titulo}" loading="lazy">
          <span class="catalog-card-badge">${String(index + 1).padStart(2, '0')} / ${String(CATALOGO_CHINELOS.length).padStart(2, '0')}</span>
        </div>
        <div class="catalog-card-body">
          <div>
            <h3>${item.titulo}</h3>
            <p>${item.resumo}</p>
          </div>
          <span class="catalog-card-cta">Ver detalhes ↗</span>
        </div>
      `;
      card.addEventListener('click', () => openItemDetail(index));
      catalogGrid.appendChild(card);
    });
  }

  function openItemDetail(index) {
    activeDetailIndex = (index + CATALOGO_CHINELOS.length) % CATALOGO_CHINELOS.length;
    const item = CATALOGO_CHINELOS[activeDetailIndex];
    detailImg.src = item.imagem;
    detailImg.alt = item.titulo;
    detailCode.textContent = `${String(activeDetailIndex + 1).padStart(2, '0')} / ${String(CATALOGO_CHINELOS.length).padStart(2, '0')} — MODELO EXCLUSIVO`;
    detailTitle.textContent = item.titulo;
    detailDesc.textContent = item.descricao;
    detailSpecs.innerHTML = item.detalhes.map(d => `<li>${d}</li>`).join('');
    detailWhatsappBtn.href = linkWhatsappChinelo(item.titulo, item.imagem);

    catalogGrid.hidden = true;
    catalogDetail.hidden = false;
  }

  function showCatalogGrid() {
    catalogDetail.hidden = true;
    catalogGrid.hidden = false;
  }

  function openCatalogModal() {
    if (!catalogModal) return;
    renderCatalogGrid();
    showCatalogGrid();
    catalogModal.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeCatalogModal() {
    if (!catalogModal) return;
    catalogModal.hidden = true;
    document.body.style.overflow = '';
  }

  if (openCatalogBtn) openCatalogBtn.addEventListener('click', openCatalogModal);

  // Galeria ao lado do bloco vermelho de contato: colunas de fotos que rolam sozinhas
  const contactGallery = document.getElementById('contactGallery');
  if (contactGallery) {
    const cols = document.createElement('div');
    cols.className = 'cg-cols';
    const NUM_COLS = 3;
    const durations = [90, 110, 80];

    for (let c = 0; c < NUM_COLS; c++) {
      const col = document.createElement('div');
      col.className = 'cg-col';
      const track = document.createElement('div');
      track.className = 'cg-track';
      track.style.animationDuration = `${durations[c]}s`;
      if (c === 1) track.style.animationDirection = 'reverse';

      // a lista é repetida duas vezes para o movimento ficar contínuo
      [false, true].forEach(isCopy => {
        CATALOGO_CHINELOS.forEach((item, index) => {
          if (index % NUM_COLS !== c) return;
          const tile = document.createElement('button');
          tile.type = 'button';
          tile.className = 'contact-tile' + (isCopy ? ' is-copy' : '');
          tile.setAttribute('aria-label', `Ver detalhes: ${item.titulo}`);
          if (isCopy) {
            tile.setAttribute('aria-hidden', 'true');
            tile.tabIndex = -1;
          }
          tile.innerHTML = `<img src="${item.imagem}" alt="${isCopy ? '' : item.titulo}" loading="lazy">`;
          tile.addEventListener('click', () => {
            openCatalogModal();
            openItemDetail(index);
          });
          track.appendChild(tile);
        });
      });

      col.appendChild(track);
      cols.appendChild(col);
    }
    contactGallery.appendChild(cols);

    const all = document.createElement('button');
    all.type = 'button';
    all.className = 'contact-all-btn';
    all.innerHTML = `Ver todos <small>${CATALOGO_CHINELOS.length} modelos</small> <span aria-hidden="true">↗</span>`;
    all.addEventListener('click', openCatalogModal);
    contactGallery.appendChild(all);
  }
  if (closeCatalogBtn) closeCatalogBtn.addEventListener('click', closeCatalogModal);
  if (closeCatalogBackdrop) closeCatalogBackdrop.addEventListener('click', closeCatalogModal);
  if (catalogBackBtn) catalogBackBtn.addEventListener('click', showCatalogGrid);
  if (detailPrevBtn) detailPrevBtn.addEventListener('click', () => openItemDetail(activeDetailIndex - 1));
  if (detailNextBtn) detailNextBtn.addEventListener('click', () => openItemDetail(activeDetailIndex + 1));

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && catalogModal && !catalogModal.hidden) {
      closeCatalogModal();
    }
  });

  // ==========================================================================
  // TRANSIÇÕES DE PÁGINA + GSAP SCROLLTRIGGER
  // ==========================================================================
  const overlay = document.getElementById('pageTransition');
  const ptPanel = document.getElementById('ptPanel');
  const ptIntro = overlay && overlay.querySelector('.pt-intro');
  const ptLabel = document.getElementById('ptLabel');
  const fxOK = !reduceMotion && window.gsap && window.ScrollTrigger && overlay && ptPanel;

  if (overlay) overlay.style.animation = 'none'; // o JS assumiu o controle da cortina

  function closeOverlay() {
    if (!overlay) return;
    overlay.classList.remove('is-active');
    if (window.gsap && ptPanel) gsap.set(ptPanel, { yPercent: 100 });
  }

  if (!fxOK) {
    closeOverlay();
  } else {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });

    const q = (sel, root = document) => root.querySelector(sel);
    const qa = (sel, root = document) => Array.from(root.querySelectorAll(sel));
    const isMobile = window.matchMedia('(max-width: 680px)').matches;
    const CLEAR = 'opacity,visibility,transform,filter,clipPath';
    const reveals = [];

    // Ao terminar, devolve o controle do estilo ao CSS (hover, transições etc.)
    function finalize(tl) {
      tl.eventCallback('onComplete', () => {
        tl.getChildren(true, true, false).forEach(t => gsap.set(t.targets(), { clearProps: CLEAR }));
      });
      return tl;
    }

    // Entrada de conteúdo quando a seção aparece na tela
    function addReveal(trigger, start, build) {
      const el = typeof trigger === 'string' ? q(trigger) : trigger;
      if (!el) return null;
      const tl = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } });
      build(tl);
      finalize(tl);
      ScrollTrigger.create({ trigger: el, start, once: true, onEnter: () => tl.play() });
      reveals.push({ tl, trigger: el });
      return tl;
    }

    // Depois de uma troca de seção pela cortina, refaz a entrada do que está visível
    function replayVisible() {
      reveals.forEach(({ tl, trigger }) => {
        if (ScrollTrigger.isInViewport(trigger, 0.05)) tl.restart();
      });
    }

    // ---- Hero (entrada da página) ----
    const heroIn = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } });
    heroIn
      .fromTo('.hero-visual', { autoAlpha: 0, y: 46, scale: 1.04 }, { autoAlpha: 1, y: 0, scale: 1, duration: 1.2 }, 0)
      .fromTo('.hero-copy > *', { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.12 }, 0.25)
      .fromTo('.hero-bottom > *', { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.1 }, 0.75);
    finalize(heroIn);
    reveals.push({ tl: heroIn, trigger: q('.hero') });

    // ---- Sobre ----
    addReveal('.manifesto', 'top 70%', tl => {
      tl.from('.manifesto .eyebrow', { autoAlpha: 0, y: 20, duration: 0.7 }, 0)
        .fromTo('.manifesto-photo',
          { clipPath: 'inset(100% 0% 0% 0% round 6px)' },
          { clipPath: 'inset(0% 0% 0% 0% round 6px)', duration: 1.2, ease: 'power4.inOut' }, 0.1)
        .from('.manifesto-photo img', { scale: 1.35, duration: 1.5 }, 0.1)
        .from('.manifesto-photo figcaption', { autoAlpha: 0, y: -18, duration: 0.8 }, 0.8)
        .from('.manifesto h2', { autoAlpha: 0, y: 46, filter: 'blur(8px)', duration: 1 }, 0.25)
        .from('.manifesto-copy > p', { autoAlpha: 0, y: 24, duration: 0.8 }, 0.7);
    });

    // ---- Detalhes ----
    addReveal('.details', 'top 72%', tl => {
      tl.from('.details-heading .eyebrow', { autoAlpha: 0, y: 18, duration: 0.6 }, 0)
        .from('.details-heading h2', { autoAlpha: 0, y: 40, filter: 'blur(6px)', duration: 0.9 }, 0.1)
        .from('.detail-card', { autoAlpha: 0, y: 50, scale: 0.97, duration: 0.9, stagger: 0.14 }, 0.35);
    });

    // ---- Coleção ----
    addReveal('.section-heading', 'top 85%', tl => {
      tl.from('.section-heading .eyebrow', { autoAlpha: 0, y: 18, duration: 0.6 }, 0)
        .from('.section-heading h2', { autoAlpha: 0, y: 40, filter: 'blur(6px)', duration: 0.9 }, 0.1)
        .from('.heading-note', { autoAlpha: 0, y: 20, duration: 0.8 }, 0.35);
    });
    qa('.product-card').forEach(card => {
      addReveal(card, 'top 88%', tl => {
        tl.fromTo(q('.product-media', card),
          { clipPath: 'inset(100% 0% 0% 0% round 7px)' },
          { clipPath: 'inset(0% 0% 0% 0% round 7px)', duration: 1.1, ease: 'power4.inOut' }, 0)
          .from(q('.product-info', card), { autoAlpha: 0, y: 20, duration: 0.8 }, 0.45);
      });
    });
    addReveal('.collection-bottom', 'top 95%', tl => {
      tl.from('.collection-bottom', { autoAlpha: 0, y: 14, duration: 0.7 }, 0);
    });

    // ---- Contato ----
    addReveal('.contact-panel', 'top 80%', tl => {
      tl.from('.contact-panel', { autoAlpha: 0, y: 70, scale: 0.97, duration: 1.1 }, 0)
        .from('.contact-copy > :not(.btn)', { autoAlpha: 0, y: 24, duration: 0.8, stagger: 0.1 }, 0.3)
        .from('.contact-copy .btn', { autoAlpha: 0, duration: 0.8, stagger: 0.1 }, 0.8)
        .from('.contact-gallery', { autoAlpha: 0, duration: 1 }, 0.4);
    });
    addReveal('.newsletter', 'top 92%', tl => {
      tl.from('.newsletter', { autoAlpha: 0, y: 30, duration: 0.9 }, 0);
    });

    // ---- Saída suave de cada seção enquanto a próxima chega (scrub) ----
    ['.hero', '.manifesto', '.details', '.collection'].forEach(sel => {
      const sec = q(sel);
      const box = sec && sec.querySelector(':scope > .container');
      if (!box) return;
      gsap.to(box, {
        y: isMobile ? -24 : -50,
        opacity: isMobile ? 0.45 : 0.2,
        ease: 'none',
        scrollTrigger: { trigger: sec, start: 'bottom 55%', end: 'bottom 12%', scrub: true }
      });
    });

    // ---- Painel bege da seção "detalhes" se expande até ocupar a tela toda ----
    const inset = isMobile ? '4% 3% 0% 3%' : '7% 5% 0% 5%';
    gsap.fromTo('.details',
      { clipPath: `inset(${inset} round 40px 40px 0px 0px)` },
      {
        clipPath: 'inset(0% 0% 0% 0% round 0px 0px 0px 0px)',
        ease: 'none',
        scrollTrigger: { trigger: '.details', start: 'top 95%', end: 'top 35%', scrub: true }
      });

    // ---- Logo gigante do rodapé aparece conforme chega ao fim da página ----
    gsap.fromTo('.footer-logo', { y: 50, autoAlpha: 0 }, {
      y: 0, autoAlpha: 1, ease: 'none',
      scrollTrigger: { trigger: '.footer', start: 'top 98%', end: 'bottom bottom', scrub: 0.6 }
    });

    // ---- Barra de progresso ----
    gsap.to('#scrollProgress', {
      scaleX: 1, ease: 'none',
      scrollTrigger: { trigger: document.documentElement, start: 0, end: 'max', scrub: 0.3 }
    });

    // ---- Transição de página ao navegar entre seções ----
    let busy = false;
    if (overlay) {
      ['wheel', 'touchmove'].forEach(type =>
        overlay.addEventListener(type, ev => ev.preventDefault(), { passive: false }));
    }

    pageFX.go = (id, y) => {
      if (busy) return;
      busy = true;
      ptLabel.textContent = SECTION_LABELS[id] || '';
      gsap.set(ptIntro, { display: 'none' });
      gsap.set(ptLabel, { display: 'block', autoAlpha: 0, y: 22 });
      gsap.set(ptPanel, { yPercent: 100 });
      overlay.classList.add('is-active');

      const tl = gsap.timeline({
        onComplete: () => { closeOverlay(); busy = false; }
      });
      tl.to(ptPanel, { yPercent: 0, duration: 0.6, ease: 'power3.inOut' })
        .to(ptLabel, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power2.out' }, '-=0.3')
        .add(() => { jumpInstant(y); ScrollTrigger.update(); })
        .to({}, { duration: 0.2 })
        .to(ptLabel, { autoAlpha: 0, y: -18, duration: 0.28, ease: 'power2.in' })
        .to(ptPanel, { yPercent: -100, duration: 0.8, ease: 'power3.inOut' }, '<0.05')
        .add(replayVisible, '<0.2');
    };

    // ---- Abertura do site: logo na cortina, que sobe revelando a Home ----
    function playIntro() {
      const headerItems = qa('.site-header .logo, .nav-links a, .menu-toggle');
      const tl = gsap.timeline({
        onComplete: () => { closeOverlay(); gsap.set(ptIntro, { display: 'none' }); }
      });
      tl.to(ptPanel, { yPercent: -100, duration: 1.05, ease: 'power4.inOut' }, 0)
        .add(() => heroIn.restart(), 0.45)
        .fromTo(headerItems, { opacity: 0, y: -14 },
          { opacity: 1, y: 0, duration: 0.8, stagger: 0.07, ease: 'power3.out', clearProps: 'opacity,transform' }, 0.65);
    }

    function start() {
      try { playIntro(); } catch (err) { console.error(err); closeOverlay(); }
    }

    // Espera o carregamento (com limite) para a cortina abrir sobre a página pronta
    const waitLoad = new Promise(res => {
      if (document.readyState === 'complete') res();
      else window.addEventListener('load', res, { once: true });
    });
    const waitFonts = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    const minHold = new Promise(res => setTimeout(res, 900));
    const cap = new Promise(res => setTimeout(res, 3500));
    Promise.race([Promise.all([waitLoad, waitFonts, minHold]), cap]).then(start);
    window.addEventListener('load', () => ScrollTrigger.refresh());
  }
})();
