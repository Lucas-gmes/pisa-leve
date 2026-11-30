(() => {
  const header = document.querySelector('.site-header');
  const menuToggle = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');
  const toast = document.getElementById('toast');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const updateHeader = () => header.classList.toggle('scrolled', window.scrollY > 12);
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  function closeMenu() {
    menuToggle.classList.remove('active');
    navLinks.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Abrir menu');
  }
  menuToggle.addEventListener('click', () => {
    const open = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.classList.toggle('active', !open);
    navLinks.classList.toggle('open', !open);
    menuToggle.setAttribute('aria-expanded', String(!open));
    menuToggle.setAttribute('aria-label', open ? 'Abrir menu' : 'Fechar menu');
  });
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', event => {
      closeMenu();
      if (typeof closeCatalogModal === 'function' && catalogModal && !catalogModal.hidden) {
        closeCatalogModal();
      }
      if (link.hasAttribute('data-scroll-top') || link.getAttribute('href') === '#home' || link.getAttribute('href') === '#top') {
        event.preventDefault();
        window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
        history.replaceState(null, '', '#home');
      }
    });
  });

  document.querySelectorAll('[data-scroll-top]').forEach(el => {
    el.addEventListener('click', event => {
      event.preventDefault();
      closeMenu();
      if (typeof closeCatalogModal === 'function' && catalogModal && !catalogModal.hidden) {
        closeCatalogModal();
      }
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
      history.replaceState(null, '', '#home');
    });
  });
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

  // Galeria ao lado do bloco vermelho de contato: todas as fotos + botão "Ver todos"
  const contactGallery = document.getElementById('contactGallery');
  if (contactGallery) {
    CATALOGO_CHINELOS.forEach((item, index) => {
      const tile = document.createElement('button');
      tile.type = 'button';
      tile.className = 'contact-tile';
      tile.setAttribute('aria-label', `Ver detalhes: ${item.titulo}`);
      tile.innerHTML = `<img src="${item.imagem}" alt="${item.titulo}" loading="lazy">`;
      tile.addEventListener('click', () => {
        openCatalogModal();
        openItemDetail(index);
      });
      contactGallery.appendChild(tile);
    });

    const all = document.createElement('button');
    all.type = 'button';
    all.className = 'contact-tile contact-tile-all';
    all.innerHTML = `<strong>Ver todos</strong><span>${CATALOGO_CHINELOS.length} modelos ↗</span>`;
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

  function initAnimations() {
    if (reduceMotion || !window.gsap || !window.ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);
    gsap.from('.hero-visual', { opacity: 0, y: 28, duration: 1, ease: 'power3.out' });
    gsap.from('.hero-copy > *', { opacity: 0, y: 22, duration: .8, stagger: .12, delay: .2, ease: 'power3.out' });

    gsap.utils.toArray('.product-card, .manifesto-grid, .detail-card, .contact-panel').forEach(element => {
      gsap.from(element, {
        opacity: 0, y: 38, duration: .8, ease: 'power2.out',
        scrollTrigger: { trigger: element, start: 'top 88%', once: true }
      });
    });

    gsap.from('.product-media', {
      scale: .96, stagger: .12, duration: .8, ease: 'power2.out',
      scrollTrigger: { trigger: '.product-grid', start: 'top 80%', once: true }
    });
  }

  if (document.readyState === 'complete') initAnimations();
  else window.addEventListener('load', initAnimations, { once: true });
})();