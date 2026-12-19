/* ═══════════════════════════════════════════════════════════════
   G.GOMES DAY 2026 — LANDING PAGE SCRIPTS
   ═══════════════════════════════════════════════════════════════ */

/**
 * ═══════════════════════════════════════════════════════════════════════
 * CONFIGURAÇÃO SUPABASE
 * ═══════════════════════════════════════════════════════════════════════ */
const SUPABASE_URL = "https://mpxqdabkmhlzdwweuikk.supabase.co";
const SUPABASE_KEY = "sb_publishable_Qp8JrbQYrylukDb6UuFRIQ_IyKorZNV";
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
const MAX_INSCRICOES = 110;
const INSCRICOES_ENCERRADAS = true;

document.addEventListener("DOMContentLoaded", () => {

  // ── 1. Scroll Animation Observer ──
  function initScrollAnimations() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("animate");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -5% 0px" });

    document.querySelectorAll(".animate-on-scroll").forEach((el) => {
      observer.observe(el);
    });
  }


  // ── 2. Smooth Scroll for Anchor Links ──
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener("click", function (e) {
        e.preventDefault();
        const targetId = this.getAttribute("href");
        const target = document.querySelector(targetId);
        if (target) {
          const navHeight = 80;
          const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - navHeight;
          window.scrollTo({
            top: targetPosition,
            behavior: "smooth"
          });
        }
        // Close mobile menu if open
        const mobileMenu = document.getElementById("mobile-menu");
        if (mobileMenu && !mobileMenu.classList.contains("hidden")) {
          mobileMenu.classList.add("hidden");
        }
      });
    });
  }


  // ── 3. Navbar Scroll Effect ──
  function initNavbarScroll() {
    const navbar = document.getElementById("navbar");
    if (!navbar) return;

    let lastScrollY = 0;

    window.addEventListener("scroll", () => {
      const currentScrollY = window.scrollY;

      if (currentScrollY > 100) {
        navbar.style.background = "rgba(0, 0, 0, 0.8)";
        navbar.style.borderBottom = "1px solid rgba(255,255,255,0.08)";
      } else {
        navbar.style.background = "rgba(0, 0, 0, 0.5)";
        navbar.style.borderBottom = "1px solid rgba(255,255,255,0.05)";
      }

      lastScrollY = currentScrollY;
    }, { passive: true });
  }


  // ── 4. Mobile Menu Toggle ──
  function initMobileMenu() {
    const toggle = document.getElementById("mobile-toggle");
    const menu = document.getElementById("mobile-menu");
    if (!toggle || !menu) return;

    toggle.addEventListener("click", () => {
      menu.classList.toggle("hidden");
    });
  }


  // ── Bloqueio de Inscrições Encerradas ──
  function applyInscricoesEncerradas() {
    const formContent = document.getElementById("form-content");
    const formClosed = document.getElementById("form-closed");
    const signupSubtitle = document.getElementById("signup-subtitle");
    const signupTitle = document.querySelector("#signup h2");

    if (signupTitle) {
      signupTitle.innerHTML = 'Inscrições <span class="text-[#f59e0b]">Encerradas</span>';
    }

    if (formContent) {
      formContent.style.display = "none";
    }
    if (formClosed) {
      formClosed.classList.add("show");
    }
    if (signupSubtitle) {
      signupSubtitle.textContent = "As inscrições para o G.Gomes Day 2026 foram oficialmente encerradas.";
      signupSubtitle.style.color = "#f59e0b";
    }

    // Atualizar botões de CTA da página e remover setas
    document.querySelectorAll('a[href="#signup"]').forEach((btn) => {
      const span = btn.querySelector("span");
      if (span) {
        span.textContent = "Inscrições Encerradas";
      }
      const svg = btn.querySelector("svg");
      if (svg) {
        svg.remove();
      }
      btn.classList.add("opacity-90");
    });

    // Desabilitar todos os campos e botão do formulário
    const form = document.getElementById("signup-form");
    if (form) {
      form.querySelectorAll("input, button").forEach((el) => {
        el.disabled = true;
      });
      const submitSvg = form.querySelector('button[type="submit"] svg');
      if (submitSvg) {
        submitSvg.remove();
      }
    }
  }

  // ── Verificação de Limite de Inscrições (110 Vagas) ──
  async function checkInscricoesLimit() {
    if (INSCRICOES_ENCERRADAS) {
      applyInscricoesEncerradas();
      return true;
    }

    try {
      const { count, error } = await supabaseClient
        .from('leads')
        .select('*', { count: 'exact', head: true });

      if (error) {
        console.warn("Aviso ao consultar total de inscritos:", error);
        return false;
      }

      if (typeof count === 'number' && count >= MAX_INSCRICOES) {
        applyLimitReachedState(count);
        return true;
      }
      return false;
    } catch (err) {
      console.warn("Erro ao checar limite de vagas:", err);
      return false;
    }
  }

  function applyLimitReachedState(currentCount) {
    const formContent = document.getElementById("form-content");
    const formClosed = document.getElementById("form-closed");
    const signupSubtitle = document.getElementById("signup-subtitle");

    if (formContent) {
      formContent.style.display = "none";
    }
    if (formClosed) {
      formClosed.classList.add("show");
    }
    if (signupSubtitle) {
      signupSubtitle.textContent = "Limite de 110 vagas atingido. Inscrições pelo site encerradas.";
      signupSubtitle.style.color = "#f59e0b";
    }

    // Atualizar botões de CTA da página
    document.querySelectorAll('a[href="#signup"]').forEach((btn) => {
      const span = btn.querySelector("span");
      if (span && (span.textContent.toLowerCase().includes("vaga") || span.textContent.toLowerCase().includes("participar"))) {
        span.textContent = "Vagas Esgotadas";
      }
    });
  }

  // ── 5. Form Handling ──
  function initForm() {
    const form = document.getElementById("signup-form");
    const formContent = document.getElementById("form-content");
    const formSuccess = document.getElementById("form-success");

    // Aplicar estado de bloqueio imediatamente se ativo
    if (INSCRICOES_ENCERRADAS) {
      applyInscricoesEncerradas();
    }

    if (!form) return;

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      e.stopImmediatePropagation();

      // Bloqueio rigoroso: se as inscrições estiverem encerradas, avisa e interrompe
      if (INSCRICOES_ENCERRADAS) {
        applyInscricoesEncerradas();
        alert("Atenção: As inscrições para o G.Gomes Day 2026 foram encerradas! Caso deseje informações sobre lista de espera ou novas vagas, por favor procure o realizador do evento (G.Gomes Contabilidade).");
        return;
      }

      const nameInput = document.getElementById("input-name");
      const emailInput = document.getElementById("input-email");
      const phoneInput = document.getElementById("input-phone");
      const companyInput = document.getElementById("input-company");
      const submitBtn = form.querySelector('button[type="submit"]');

      const name = nameInput.value.trim();
      const email = emailInput.value.trim();
      const phone = phoneInput ? phoneInput.value.trim() : "";
      const company = companyInput ? companyInput.value.trim() : "";

      if (!name || !email) return;

      // Simple email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        emailInput.style.borderColor = "#ef4444";
        setTimeout(() => { emailInput.style.borderColor = ""; }, 2000);
        return;
      }

      // Disable button during submission
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.style.opacity = "0.7";
        submitBtn.innerHTML = '<span>Enviando...</span>';
      }

      try {
        // 1. Verificação preventiva: Checar se o limite de 110 inscritos foi atingido
        try {
          const { count, error: countErr } = await supabaseClient
            .from('leads')
            .select('*', { count: 'exact', head: true });

          if (!countErr && typeof count === 'number' && count >= MAX_INSCRICOES) {
            applyLimitReachedState(count);
            alert("Atenção: A capacidade máxima de 110 inscrições acabou de ser atingida! Por favor, procure o realizador do evento.");
            return;
          }
        } catch (limitErr) {
          console.warn("Aviso ao checar limite no envio:", limitErr);
        }

        // 2. Enviar para o Supabase
        const { error } = await supabaseClient
          .from('leads')
          .insert([
            { 
              name: name, 
              email: email,
              phone: phone,
              company: company,
              source: 'G.Gomes Day 2026',
              created_at: new Date().toISOString()
            }
          ]);

        if (error) throw error;

        // Show success state
        if (formContent && formSuccess) {
          formContent.style.display = "none";
          formSuccess.classList.add("show");
        }

        // Reset form
        form.reset();

      } catch (err) {
        console.error("Erro ao enviar para o Supabase:", err);
        alert("Houve um erro ao processar sua inscrição. Por favor, tente novamente.");
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.style.opacity = "1";
          submitBtn.innerHTML = `
            <span>Quero Participar</span>
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24"><path d="M5 12h14"></path><path d="m12 5 7 7-7 7"></path></svg>
          `;
        }
      }
    });

    // Input focus effects
    const inputs = form.querySelectorAll(".form-input");
    inputs.forEach((input) => {
      input.addEventListener("focus", () => {
        input.parentElement.classList.add("focused");
      });
      input.addEventListener("blur", () => {
        input.parentElement.classList.remove("focused");
      });
    });
  }


  // ── 6. Parallax Glow Effect on Hero ──
  function initParallaxGlow() {
    const hero = document.getElementById("hero");
    const glow = document.getElementById("hero-glow");

    if (!hero || !glow) return;

    hero.addEventListener("mousemove", (e) => {
      const rect = hero.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;

      glow.style.left = `${x - 20}%`;
      glow.style.top = `${y - 20}%`;
    });
  }


  // ── 7. Active Nav Link Highlighting ──
  function initActiveNavHighlight() {
    const sections = document.querySelectorAll("section[id]");
    const navLinks = document.querySelectorAll(".nav-link");

    if (!sections.length || !navLinks.length) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute("id");
          navLinks.forEach((link) => {
            link.classList.remove("text-white");
            link.classList.add("text-neutral-400");
            if (link.getAttribute("href") === `#${id}`) {
              link.classList.add("text-white");
              link.classList.remove("text-neutral-400");
            }
          });
        }
      });
    }, { threshold: 0.3 });

    sections.forEach((section) => observer.observe(section));
  }


  // ── 8. Venue Video Modal (Pop-up do Vídeo do Local) ──
  function initVenueVideoModal() {
    const modal = document.getElementById("venue-video-modal");
    const iframe = document.getElementById("venue-video-iframe");
    const closeBtn = document.getElementById("venue-modal-close");
    const openBtns = document.querySelectorAll("[data-open-venue-video]");

    if (!modal || !iframe) return;

    const embedUrl = iframe.getAttribute("data-src") || "https://www.youtube.com/embed/R4zN95lIQqs?autoplay=1&playsinline=1&rel=0&modestbranding=1";

    function openModal() {
      // Atribui URL com autoplay ao abrir
      iframe.src = embedUrl;
      modal.classList.add("is-open");
      modal.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";

      // Foco para acessibilidade
      if (closeBtn) {
        setTimeout(() => closeBtn.focus(), 100);
      }
    }

    function closeModal() {
      modal.classList.remove("is-open");
      modal.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";

      // Remove src para cessar imediatamente o áudio/vídeo em execução
      iframe.src = "";
    }

    // Gatilhos de abertura
    openBtns.forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        openModal();
      });
    });

    // Botão Fechar
    if (closeBtn) {
      closeBtn.addEventListener("click", (e) => {
        e.preventDefault();
        closeModal();
      });
    }

    // Fechar ao clicar fora (no backdrop)
    modal.addEventListener("click", (e) => {
      if (e.target === modal) {
        closeModal();
      }
    });

    // Fechar com a tecla ESC
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modal.classList.contains("is-open")) {
        closeModal();
      }
    });
  }


  // ── 9. Galeria de Fotos e Vídeos do Evento (Abas, Carrossel & Lightbox) ──
  // Estrutura modular: para adicionar novas fotos, vídeos ou anos futuros (ex: "fotos-2027"),
  // basta acrescentar novos objetos no array GALLERY_ALBUMS abaixo.
  function createGalleryPlaceholderSvg(badge, title, subtitle) {
    const esc = (s) => String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#071108"/>
          <stop offset="50%" stop-color="#0b1f0d"/>
          <stop offset="100%" stop-color="#040604"/>
        </linearGradient>
        <radialGradient id="glow" cx="50%" cy="42%" r="55%">
          <stop offset="0%" stop-color="#0df06d" stop-opacity="0.22"/>
          <stop offset="100%" stop-color="#0df06d" stop-opacity="0"/>
        </radialGradient>
        <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse">
          <path d="M 48 0 L 0 0 0 48" fill="none" stroke="rgba(13,240,109,0.08)" stroke-width="1"/>
        </pattern>
      </defs>
      <rect width="1200" height="900" fill="url(#bg)"/>
      <rect width="1200" height="900" fill="url(#grid)"/>
      <rect width="1200" height="900" fill="url(#glow)"/>
      <rect x="36" y="36" width="1128" height="828" rx="28" fill="none" stroke="rgba(13,240,109,0.22)" stroke-width="2"/>
      <g transform="translate(600, 360)">
        <circle r="78" fill="rgba(13,240,109,0.1)" stroke="rgba(13,240,109,0.45)" stroke-width="2"/>
        <rect x="-32" y="-24" width="64" height="48" rx="8" fill="none" stroke="#0df06d" stroke-width="3"/>
        <circle cx="-13" cy="-8" r="6" fill="#0df06d"/>
        <polyline points="-26,18 -6,-2 8,10 18,1 28,18" fill="none" stroke="#0df06d" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
      <rect x="470" y="480" width="260" height="38" rx="19" fill="rgba(13,240,109,0.14)" stroke="rgba(13,240,109,0.45)" stroke-width="1.5"/>
      <text x="600" y="505" text-anchor="middle" fill="#0df06d" font-family="Arial, sans-serif" font-size="18" font-weight="700" letter-spacing="2">${esc(badge)}</text>
      <text x="600" y="568" text-anchor="middle" fill="#ffffff" font-family="Arial, sans-serif" font-size="34" font-weight="700">${esc(title)}</text>
      <text x="600" y="610" text-anchor="middle" fill="#a3a3a3" font-family="Arial, sans-serif" font-size="21">${esc(subtitle)}</text>
    </svg>`;
    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
  }

  const GALLERY_ALBUMS = [
    {
      id: "fotos-2025",
      label: "Fotos 2025",
      type: "photos",
      year: "2025",
      description: "Cobertura fotográfica oficial da edição 2025 do G.Gomes Day.",
      items: [
        {
          src: "galeria/2025/foto-2025-01.jpg",
          title: "Palestra & Auditório — G.Gomes Day 2025",
          objectPosition: "center center"
        },
        {
          src: "galeria/2025/foto-2025-02.jpg",
          title: "Equipe Organizadora & Mascotes — G.Gomes Day 2025",
          objectPosition: "center 22%"
        },
        {
          src: "galeria/2025/foto-2025-03.jpg",
          title: "Som & Recepção ao Vivo — G.Gomes Day 2025",
          objectPosition: "center 20%"
        },
        {
          src: "galeria/2025/foto-2025-04.jpg",
          title: "Apresentação Oficial — G.Gomes Day 2025",
          objectPosition: "center 18%"
        },
        {
          src: "galeria/2025/foto-2025-05.jpg",
          title: "Palco Principal & Público — G.Gomes Day 2025",
          objectPosition: "center 30%"
        },
        {
          src: "galeria/2025/foto-2025-06.jpg",
          title: "Abertura G.Gomes Day 2025",
          objectPosition: "center 25%"
        },
        {
          src: "galeria/2025/foto-2025-07.jpg",
          title: "Novo Ciclo Econômico — Palestra 2025",
          objectPosition: "center 20%"
        },
        {
          src: "galeria/2025/foto-2025-08.jpg",
          title: "Conteúdo Prático & Estratégia — Edição 2025",
          objectPosition: "center 20%"
        },
        {
          src: "galeria/2025/foto-2025-09.jpg",
          title: "Imersão com a Plateia — G.Gomes Day 2025",
          objectPosition: "center 20%"
        },
        {
          src: "galeria/2025/foto-2025-10.jpg",
          title: "Cases & Insights — G.Gomes Day 2025",
          objectPosition: "center 30%"
        },
        {
          src: "galeria/2025/foto-2025-11.jpg",
          title: "Estrutura & Palco — G.Gomes Day 2025",
          objectPosition: "center center"
        },
        {
          src: "galeria/2025/foto-2025-12.jpg",
          title: "Visão Empresarial — G.Gomes Day 2025",
          objectPosition: "center 30%"
        },
        {
          src: "galeria/2025/foto-2025-13.jpg",
          title: "Interação no Palco — G.Gomes Day 2025",
          objectPosition: "center 22%"
        },
        {
          src: "galeria/2025/foto-2025-14.jpg",
          title: "Painel & Bate-Papo — G.Gomes Day 2025",
          objectPosition: "center 18%"
        },
        {
          src: "galeria/2025/foto-2025-15.jpg",
          title: "Momento de Premiação — G.Gomes Day 2025",
          objectPosition: "center 20%"
        },
        {
          src: "galeria/2025/foto-2025-16.jpg",
          title: "Painel & Bate-Papo Descontraído — G.Gomes Day 2025",
          objectPosition: "center 18%"
        },
        {
          src: "galeria/2025/foto-2025-17.jpg",
          title: "Debate & Troca de Experiências — G.Gomes Day 2025",
          objectPosition: "center 20%"
        },
        {
          src: "galeria/2025/foto-2025-18.jpg",
          title: "Painel Completo & Auditório — G.Gomes Day 2025",
          objectPosition: "center 25%"
        },
        {
          src: "galeria/2025/foto-2025-19.jpg",
          title: "Equipe G.Gomes no Palco — G.Gomes Day 2025",
          objectPosition: "center 20%"
        },
        {
          src: "galeria/2025/foto-2025-20.jpg",
          title: "Networking & Confraternização — G.Gomes Day 2025",
          objectPosition: "center 20%"
        },
        {
          src: "galeria/2025/foto-2025-21.jpg",
          title: "Gastronomia & Coffee Break — G.Gomes Day 2025",
          objectPosition: "center center"
        },
        {
          src: "galeria/2025/foto-2025-22.jpg",
          title: "Robô de LED & Atração Futurista — G.Gomes Day 2025",
          objectPosition: "center 18%"
        },
        {
          src: "galeria/2025/foto-2025-23.jpg",
          title: "Show do Robô & Interação com o Público — G.Gomes Day 2025",
          objectPosition: "center 18%"
        }
      ]
    },
    {
      id: "fotos-2026",
      label: "Fotos 2026",
      type: "photos",
      year: "2026",
      description: "Cobertura fotográfica oficial do G.Gomes Day 2026.",
      items: [
        {
          src: "galeria/2026/foto-2026-01.jpg",
          title: "Recepção Interativa — G.Gomes Day 2026",
          objectPosition: "center 18%"
        },
        {
          src: "galeria/2026/foto-2026-02.jpg",
          title: "Equipe Realizadora no Palco — G.Gomes Day 2026",
          objectPosition: "center 28%"
        },
        {
          src: "galeria/2026/foto-2026-03.jpg",
          title: "Abertura & Auditório — G.Gomes Day 2026",
          objectPosition: "center center"
        },
        {
          src: "galeria/2026/foto-2026-04.jpg",
          title: "Gastronomia & Parceiros — Hakone Sushi",
          objectPosition: "center 60%"
        },
        {
          src: "galeria/2026/foto-2026-05.jpg",
          title: "Palestra no Palco — G.Gomes Day 2026",
          objectPosition: "center 18%"
        },
        {
          src: "galeria/2026/foto-2026-06.jpg",
          title: "Apresentação & Conteúdo — G.Gomes Day 2026",
          objectPosition: "center 18%"
        },
        {
          src: "galeria/2026/foto-2026-07.jpg",
          title: "Dinâmica e Interação no Palco — G.Gomes Day 2026",
          objectPosition: "center 18%"
        },
        {
          src: "galeria/2026/foto-2026-08.jpg",
          title: "Troféus Oficiais — G.Gomes Day 2026",
          objectPosition: "center 55%"
        },
        {
          src: "galeria/2026/foto-2026-09.jpg",
          title: "Atração Espelhada & Boas-Vindas — G.Gomes Day 2026",
          objectPosition: "center 22%"
        },
        {
          src: "galeria/2026/foto-2026-10.jpg",
          title: "Condução & Abertura — G.Gomes Day 2026",
          objectPosition: "center 18%"
        },
        {
          src: "galeria/2026/foto-2026-11.jpg",
          title: "Palestra sobre IA na Prática — G.Gomes Day 2026",
          objectPosition: "center 22%"
        },
        {
          src: "galeria/2026/foto-2026-12.jpg",
          title: "Participantes & Plateia — G.Gomes Day 2026",
          objectPosition: "center 38%"
        },
        {
          src: "galeria/2026/foto-2026-13.jpg",
          title: "Apresentação Oficial — G.Gomes Day 2026",
          objectPosition: "center 18%"
        },
        {
          src: "galeria/2026/foto-2026-14.jpg",
          title: "Público & Conexões — G.Gomes Day 2026",
          objectPosition: "center 35%"
        },
        {
          src: "galeria/2026/foto-2026-15.jpg",
          title: "Imersão no Evento — G.Gomes Day 2026",
          objectPosition: "center 25%"
        },
        {
          src: "galeria/2026/foto-2026-16.jpg",
          title: "Participantes no Ville des Plantes — 2026",
          objectPosition: "center 25%"
        },
        {
          src: "galeria/2026/foto-2026-17.jpg",
          title: "Networking & Plateia — G.Gomes Day 2026",
          objectPosition: "center 30%"
        },
        {
          src: "galeria/2026/foto-2026-18.jpg",
          title: "Convidados Especiais na Plateia — 2026",
          objectPosition: "center 40%"
        },
        {
          src: "galeria/2026/foto-2026-19.jpg",
          title: "Livro Tiktokizando & Homenagem — G.Gomes Day 2026",
          objectPosition: "center 20%"
        },
        {
          src: "galeria/2026/foto-2026-20.jpg",
          title: "Energia & Celebração com a Plateia — G.Gomes Day 2026",
          objectPosition: "center 22%"
        },
        {
          src: "galeria/2026/foto-2026-21.jpg",
          title: "Liderança & Visão no Palco — G.Gomes Day 2026",
          objectPosition: "center 22%"
        },
        {
          src: "galeria/2026/foto-2026-22.jpg",
          title: "Conexões & Parcerias Reais — G.Gomes Day 2026",
          objectPosition: "center 25%"
        },
        {
          src: "galeria/2026/foto-2026-23.jpg",
          title: "Insights & Estratégias Empresariais — G.Gomes Day 2026",
          objectPosition: "center 20%"
        },
        {
          src: "galeria/2026/foto-2026-24.jpg",
          title: "Bastidores & Apresentação — G.Gomes Day 2026",
          objectPosition: "center 18%"
        }
      ]
    },
    {
      id: "videos",
      label: "Vídeos",
      type: "videos",
      year: "2025–2026",
      description: "Assista aos vídeos, bastidores e tours oficiais do evento.",
      items: [
        {
          youtubeId: "R4zN95lIQqs",
          isVertical: true,
          thumb: "ville-des-plantes-photo.jpg",
          badge: "Local Oficial 2026",
          duration: "Shorts",
          title: "Tour Ville des Plantes — Local do Evento 2026",
          description: "Conheça o espaço ao ar livre que recebe a edição 2026 em João Pessoa - PB."
        },
        {
          youtubeId: "MxDbgj_1gEQ",
          isVertical: false,
          thumb: "https://i.ytimg.com/vi/MxDbgj_1gEQ/hqdefault.jpg",
          badge: "Edição 2026",
          duration: "Vídeo",
          title: "G.Gomes Day 2026 — Destaques do Evento",
          description: "Confira os momentos especiais, palestras e conexões do G.Gomes Day 2026."
        },
        {
          youtubeId: "OESYOJBW4Ho",
          isVertical: true,
          thumb: "https://i.ytimg.com/vi/OESYOJBW4Ho/hq2.jpg",
          badge: "Edição 2026",
          duration: "Shorts",
          title: "G.Gomes Day 2026 — Cobertura & Energia",
          description: "Bastidores e registros marcantes da edição 2026 do G.Gomes Day."
        }
      ]
    }
  ];

  function initEventGallery() {
    const tabsBar = document.getElementById("gallery-tabs");
    const stage = document.getElementById("gallery-stage");
    const lightbox = document.getElementById("gallery-lightbox");
    const lightboxMedia = document.getElementById("gallery-lightbox-media");
    const lightboxTitle = document.getElementById("gallery-lightbox-title");
    const lightboxBadge = document.getElementById("gallery-lightbox-badge");
    const lightboxCounter = document.getElementById("gallery-lightbox-counter");
    const lightboxClose = document.getElementById("gallery-lightbox-close");
    const lightboxPrev = document.getElementById("gallery-lightbox-prev");
    const lightboxNext = document.getElementById("gallery-lightbox-next");

    if (!tabsBar || !stage || !GALLERY_ALBUMS.length) return;

    const DEFAULT_GALLERY_ALBUM_ID = "fotos-2026";
    let activeAlbumId = GALLERY_ALBUMS.some((a) => a.id === DEFAULT_GALLERY_ALBUM_ID)
      ? DEFAULT_GALLERY_ALBUM_ID
      : GALLERY_ALBUMS[0].id;
    let lightboxState = { mode: null, albumId: null, index: 0 };
    let activePanelCleanup = null;

    function escapeHtml(str) {
      return String(str || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    }

    function renderTabs() {
      tabsBar.innerHTML = GALLERY_ALBUMS.map((album) => {
        const isActive = album.id === activeAlbumId;
        return `
          <button
            type="button"
            class="gallery-tab-btn ${isActive ? "is-active" : ""}"
            role="tab"
            aria-selected="${isActive ? "true" : "false"}"
            data-gallery-tab="${escapeHtml(album.id)}">
            <span>${escapeHtml(album.label)}</span>
            <span class="gallery-tab-count">${album.items.length}</span>
          </button>
        `;
      }).join("");

      tabsBar.querySelectorAll("[data-gallery-tab]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const nextId = btn.getAttribute("data-gallery-tab");
          if (nextId && nextId !== activeAlbumId) {
            activeAlbumId = nextId;
            renderTabs();
            renderStage();
          }
        });
      });
    }

    function getStepSize(track) {
      const card = track.querySelector(".gallery-photo-card");
      if (!card) return track.clientWidth;
      const gap = parseFloat(getComputedStyle(track).columnGap || getComputedStyle(track).gap || "24") || 24;
      const cardWidth = card.getBoundingClientRect().width + gap;
      const visibleCards = Math.max(1, Math.floor((track.clientWidth + gap) / cardWidth));
      return cardWidth * visibleCards;
    }

    function renderPhotosPanel(album) {
      const slidesHtml = album.items.map((item, idx) => {
        const objPosStyle = item.objectPosition ? `style="object-position: ${escapeHtml(item.objectPosition)};"` : "";
        return `
        <article class="gallery-photo-card group" data-photo-index="${idx}" tabindex="0" role="button" aria-label="Ampliar ${escapeHtml(item.title)}">
          <div class="gallery-photo-thumb-wrap">
            <img src="${escapeHtml(item.src)}" alt="${escapeHtml(item.title)}" class="gallery-photo-img" ${objPosStyle} loading="lazy" draggable="false" />
            <div class="gallery-photo-overlay">
              <span class="gallery-photo-zoom-pill">
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg>
                <span>Ampliar</span>
              </span>
              <div>
                <p class="text-xs uppercase tracking-wider text-[#0df06d] font-semibold mb-0.5">${escapeHtml(album.label)}</p>
                <h3 class="text-sm font-medium text-white line-clamp-1">${escapeHtml(item.title)}</h3>
              </div>
            </div>
          </div>
        </article>
      `;
      }).join("");

      stage.innerHTML = `
        <div class="gallery-panel" role="tabpanel">
          <div class="gallery-panel-meta">
            <p class="text-sm text-neutral-400">${escapeHtml(album.description)} <span class="text-neutral-500">· Clique em uma foto para ampliar ou arraste para navegar.</span></p>
            <div class="gallery-controls">
              <button type="button" class="gallery-nav-btn" id="gallery-carousel-prev" aria-label="Slide anterior">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24"><polyline points="15 18 9 12 15 6"></polyline></svg>
              </button>
              <button type="button" class="gallery-nav-btn" id="gallery-carousel-next" aria-label="Próximo slide">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24"><polyline points="9 18 15 12 9 6"></polyline></svg>
              </button>
            </div>
          </div>

          <div class="gallery-carousel-wrapper">
            <div class="gallery-carousel-track" id="gallery-carousel-track">
              ${slidesHtml}
            </div>
          </div>

          <div class="gallery-dots" id="gallery-dots" aria-label="Navegação por páginas do carrossel"></div>
        </div>
      `;

      const track = document.getElementById("gallery-carousel-track");
      const prevBtn = document.getElementById("gallery-carousel-prev");
      const nextBtn = document.getElementById("gallery-carousel-next");
      const dotsWrap = document.getElementById("gallery-dots");

      if (!track) return;

      let totalPages = 1;
      let isMouseDown = false;
      let startX = 0;
      let startScrollLeft = 0;
      let hasDragged = false;

      function updatePaginationAndArrows() {
        const step = getStepSize(track);
        const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
        totalPages = step > 0 ? Math.max(1, Math.ceil(maxScroll / step) + 1) : 1;
        const currentPage = maxScroll <= 2 ? 0 : Math.min(totalPages - 1, Math.round(track.scrollLeft / step));

        if (prevBtn) prevBtn.disabled = track.scrollLeft <= 4;
        if (nextBtn) nextBtn.disabled = track.scrollLeft >= maxScroll - 4;

        if (dotsWrap) {
          if (dotsWrap.childElementCount !== totalPages) {
            dotsWrap.innerHTML = Array.from({ length: totalPages }, (_, i) => `
              <button type="button" class="gallery-dot ${i === currentPage ? "is-active" : ""}" data-gallery-page="${i}" aria-label="Ir para grupo ${i + 1}"></button>
            `).join("");
            dotsWrap.querySelectorAll(".gallery-dot").forEach((dot) => {
              dot.addEventListener("click", () => {
                const pageIdx = Number(dot.getAttribute("data-gallery-page") || 0);
                track.scrollTo({ left: Math.min(maxScroll, pageIdx * step), behavior: "smooth" });
              });
            });
          } else {
            dotsWrap.querySelectorAll(".gallery-dot").forEach((dot, i) => {
              dot.classList.toggle("is-active", i === currentPage);
            });
          }
        }
      }

      if (prevBtn) {
        prevBtn.addEventListener("click", () => {
          track.scrollBy({ left: -getStepSize(track), behavior: "smooth" });
        });
      }

      if (nextBtn) {
        nextBtn.addEventListener("click", () => {
          track.scrollBy({ left: getStepSize(track), behavior: "smooth" });
        });
      }

      // Arraste com mouse no desktop (no celular o scroll-snap touch já é nativo)
      const onMouseDown = (e) => {
        isMouseDown = true;
        hasDragged = false;
        startX = e.pageX;
        startScrollLeft = track.scrollLeft;
        track.classList.add("is-dragging");
      };

      const onMouseMove = (e) => {
        if (!isMouseDown) return;
        const dx = e.pageX - startX;
        if (Math.abs(dx) > 6) hasDragged = true;
        track.scrollLeft = startScrollLeft - dx;
      };

      const onMouseUp = () => {
        if (!isMouseDown) return;
        isMouseDown = false;
        track.classList.remove("is-dragging");
        setTimeout(() => { hasDragged = false; }, 60);
      };

      track.addEventListener("mousedown", onMouseDown);
      window.addEventListener("mousemove", onMouseMove);
      window.addEventListener("mouseup", onMouseUp);

      // Detectar swipe no touch para não abrir lightbox durante arraste
      let touchStartX = 0;
      track.addEventListener("touchstart", (e) => {
        touchStartX = e.touches[0].clientX;
        hasDragged = false;
      }, { passive: true });
      track.addEventListener("touchmove", (e) => {
        if (Math.abs(e.touches[0].clientX - touchStartX) > 10) {
          hasDragged = true;
        }
      }, { passive: true });

      track.querySelectorAll(".gallery-photo-card").forEach((card) => {
        card.addEventListener("click", () => {
          if (hasDragged) return;
          const idx = Number(card.getAttribute("data-photo-index") || 0);
          openPhotoLightbox(album.id, idx);
        });
        card.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            const idx = Number(card.getAttribute("data-photo-index") || 0);
            openPhotoLightbox(album.id, idx);
          }
        });
      });

      let scrollRaf = null;
      track.addEventListener("scroll", () => {
        if (scrollRaf) cancelAnimationFrame(scrollRaf);
        scrollRaf = requestAnimationFrame(updatePaginationAndArrows);
      }, { passive: true });

      window.addEventListener("resize", updatePaginationAndArrows, { passive: true });
      activePanelCleanup = () => {
        window.removeEventListener("mousemove", onMouseMove);
        window.removeEventListener("mouseup", onMouseUp);
        window.removeEventListener("resize", updatePaginationAndArrows);
        if (scrollRaf) cancelAnimationFrame(scrollRaf);
      };
      requestAnimationFrame(updatePaginationAndArrows);
    }

    function renderVideosPanel(album) {
      const cardsHtml = album.items.map((video, idx) => {
        const thumbUrl = video.thumb || (video.youtubeId ? `https://img.youtube.com/vi/${video.youtubeId}/hqdefault.jpg` : "");
        return `
          <article class="gallery-video-card group" data-video-index="${idx}" tabindex="0" role="button" aria-label="Reproduzir ${escapeHtml(video.title)}">
            <div class="gallery-video-thumb-wrap">
              <img src="${escapeHtml(thumbUrl)}" alt="${escapeHtml(video.title)}" class="gallery-video-thumb" loading="lazy" />
              <div class="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent pointer-events-none"></div>
              ${video.badge ? `<span class="gallery-video-badge">${escapeHtml(video.badge)}</span>` : ""}
              ${video.duration ? `<span class="gallery-video-duration">${escapeHtml(video.duration)}</span>` : ""}
              <span class="gallery-video-play-btn" aria-hidden="true">
                <svg class="w-6 h-6 fill-current translate-x-0.5" viewBox="0 0 24 24"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
              </span>
            </div>
            <div class="gallery-video-body">
              <h3 class="text-base font-semibold text-white group-hover:text-[#0df06d] transition-colors">${escapeHtml(video.title)}</h3>
              <p class="text-xs md:text-sm text-neutral-400 leading-relaxed">${escapeHtml(video.description || "")}</p>
            </div>
          </article>
        `;
      }).join("");

      stage.innerHTML = `
        <div class="gallery-panel" role="tabpanel">
          <div class="gallery-panel-meta">
            <p class="text-sm text-neutral-400">${escapeHtml(album.description)} <span class="text-neutral-500">· Clique em qualquer vídeo para reproduzir.</span></p>
          </div>
          <div class="gallery-videos-grid">
            ${cardsHtml}
          </div>
        </div>
      `;

      stage.querySelectorAll(".gallery-video-card").forEach((card) => {
        const triggerPlay = () => {
          const idx = Number(card.getAttribute("data-video-index") || 0);
          openVideoLightbox(album.id, idx);
        };
        card.addEventListener("click", triggerPlay);
        card.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            triggerPlay();
          }
        });
      });
    }

    function renderStage() {
      if (typeof activePanelCleanup === "function") {
        activePanelCleanup();
        activePanelCleanup = null;
      }
      const album = GALLERY_ALBUMS.find((a) => a.id === activeAlbumId) || GALLERY_ALBUMS[0];
      if (!album) return;
      if (album.type === "videos") {
        renderVideosPanel(album);
      } else {
        renderPhotosPanel(album);
      }
    }

    function renderLightboxContent() {
      const album = GALLERY_ALBUMS.find((a) => a.id === lightboxState.albumId);
      if (!album || !lightboxMedia) return;

      const total = album.items.length;
      const idx = ((lightboxState.index % total) + total) % total;
      lightboxState.index = idx;
      const item = album.items[idx];

      if (lightboxBadge) lightboxBadge.textContent = album.label;
      if (lightboxTitle) lightboxTitle.textContent = item.title || "";
      if (lightboxCounter) lightboxCounter.textContent = `${idx + 1} / ${total}`;

      const showNav = total > 1;
      if (lightboxPrev) lightboxPrev.style.display = showNav ? "flex" : "none";
      if (lightboxNext) lightboxNext.style.display = showNav ? "flex" : "none";

      if (lightboxState.mode === "videos") {
        const verticalClass = item.isVertical ? "is-vertical" : "";
        if (item.youtubeId) {
          lightboxMedia.innerHTML = `
            <div class="gallery-lightbox-video-wrap ${verticalClass}">
              <iframe
                src="https://www.youtube.com/embed/${escapeHtml(item.youtubeId)}?autoplay=1&playsinline=1&rel=0&modestbranding=1"
                title="${escapeHtml(item.title)}"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowfullscreen>
              </iframe>
            </div>
          `;
        } else if (item.videoSrc) {
          lightboxMedia.innerHTML = `
            <div class="gallery-lightbox-video-wrap ${verticalClass}">
              <video src="${escapeHtml(item.videoSrc)}" controls autoplay playsinline></video>
            </div>
          `;
        } else {
          lightboxMedia.innerHTML = `
            <div class="gallery-lightbox-video-wrap flex flex-col items-center justify-center p-8 text-center">
              <div class="w-16 h-16 rounded-full bg-[#196420]/20 border border-[#0df06d]/40 flex items-center justify-center text-[#0df06d] mb-4">
                <svg class="w-7 h-7" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><polygon points="5 3 19 12 5 21 5 3"/></svg>
              </div>
              <h4 class="text-lg font-semibold text-white mb-2">${escapeHtml(item.title)}</h4>
              <p class="text-sm text-neutral-400 max-w-md">Vídeo em edição/preparação. Assim que publicado, o player será reproduzido diretamente aqui.</p>
            </div>
          `;
        }
      } else {
        lightboxMedia.innerHTML = `<img src="${escapeHtml(item.src)}" alt="${escapeHtml(item.title)}" />`;
      }
    }

    function openPhotoLightbox(albumId, index) {
      if (!lightbox) return;
      lightboxState = { mode: "photos", albumId, index };
      renderLightboxContent();
      lightbox.classList.add("is-open");
      lightbox.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      if (lightboxClose) setTimeout(() => lightboxClose.focus(), 60);
    }

    function openVideoLightbox(albumId, index) {
      if (!lightbox) return;
      lightboxState = { mode: "videos", albumId, index };
      renderLightboxContent();
      lightbox.classList.add("is-open");
      lightbox.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      if (lightboxClose) setTimeout(() => lightboxClose.focus(), 60);
    }

    function closeLightbox() {
      if (!lightbox || !lightbox.classList.contains("is-open")) return;
      lightbox.classList.remove("is-open");
      lightbox.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
      if (lightboxMedia) lightboxMedia.innerHTML = "";
    }

    function stepLightbox(delta) {
      if (!lightbox || !lightbox.classList.contains("is-open")) return;
      lightboxState.index += delta;
      renderLightboxContent();
    }

    if (lightboxClose) {
      lightboxClose.addEventListener("click", closeLightbox);
    }
    if (lightboxPrev) {
      lightboxPrev.addEventListener("click", (e) => {
        e.stopPropagation();
        stepLightbox(-1);
      });
    }
    if (lightboxNext) {
      lightboxNext.addEventListener("click", (e) => {
        e.stopPropagation();
        stepLightbox(1);
      });
    }

    // Fechar ao clicar fora da imagem/vídeo (no backdrop escuro)
    if (lightbox) {
      lightbox.addEventListener("click", (e) => {
        if (e.target === lightbox) {
          closeLightbox();
        }
      });

      // Suporte a swipe dentro do lightbox no celular
      let lbTouchX = 0;
      lightbox.addEventListener("touchstart", (e) => {
        lbTouchX = e.touches[0].clientX;
      }, { passive: true });
      lightbox.addEventListener("touchend", (e) => {
        const dx = e.changedTouches[0].clientX - lbTouchX;
        if (Math.abs(dx) > 45) {
          stepLightbox(dx < 0 ? 1 : -1);
        }
      }, { passive: true });
    }

    document.addEventListener("keydown", (e) => {
      if (!lightbox || !lightbox.classList.contains("is-open")) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") stepLightbox(-1);
      if (e.key === "ArrowRight") stepLightbox(1);
    });

    renderTabs();
    renderStage();
  }


  // ── Initialize All ──
  checkInscricoesLimit();
  initScrollAnimations();
  initSmoothScroll();
  initNavbarScroll();
  initMobileMenu();
  initForm();
  initParallaxGlow();
  initActiveNavHighlight();
  initVenueVideoModal();
  initEventGallery();

});

