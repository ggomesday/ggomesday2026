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

    // Atualizar botões de CTA da página
    document.querySelectorAll('a[href="#signup"]').forEach((btn) => {
      const span = btn.querySelector("span");
      if (span) {
        span.textContent = "Inscrições Encerradas";
      }
      btn.classList.add("opacity-90");
    });

    // Desabilitar todos os campos e botão do formulário
    const form = document.getElementById("signup-form");
    if (form) {
      form.querySelectorAll("input, button").forEach((el) => {
        el.disabled = true;
      });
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

});

