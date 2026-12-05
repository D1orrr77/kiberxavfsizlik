(() => {
  "use strict";

  const body = document.body;
  const burger = document.querySelector(".burger");
  const menu = document.querySelector("#menu");
  const progress = document.querySelector("#progress");
  const langButtons = [...document.querySelectorAll("[data-set-lang]")];

  // Language switcher
  function applyLanguage(selectedLang) {
    const lang = ["uz", "en", "both"].includes(selectedLang) ? selectedLang : "uz";
    body.dataset.lang = lang;
    langButtons.forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.setLang === lang));
    });
    try {
      localStorage.setItem("cybersafe_lang", lang);
    } catch {}
  }

  langButtons.forEach((button) => {
    button.addEventListener("click", () => {
      applyLanguage(button.dataset.setLang);
    });
  });

  try {
    const savedLang = localStorage.getItem("cybersafe_lang");
    if (savedLang) applyLanguage(savedLang);
  } catch {}

  // Mobile navigation
  if (burger && menu) {
    burger.addEventListener("click", () => {
      const opened = burger.getAttribute("aria-expanded") === "true";
      burger.setAttribute("aria-expanded", String(!opened));
      burger.setAttribute("aria-label", opened ? "Menyuni ochish" : "Menyuni yopish");
      menu.classList.toggle("is-open", !opened);
    });

    menu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        burger.setAttribute("aria-expanded", "false");
        burger.setAttribute("aria-label", "Menyuni ochish");
        menu.classList.remove("is-open");
      });
    });
  }

  // Reading progress
  const updateProgress = () => {
    if (!progress) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const value = max > 0 ? (window.scrollY / max) * 100 : 0;
    progress.style.width = `${Math.min(100, Math.max(0, value))}%`;
  };
  window.addEventListener("scroll", updateProgress, { passive: true });
  updateProgress();

  // Checklist meter
  const checks = [...document.querySelectorAll(".check input[type='checkbox']")];
  const meterFill = document.querySelector("#meter-fill");
  const meterText = document.querySelector("#meter-text");

  function updateMeter() {
    const count = checks.filter((input) => input.checked).length;
    if (meterFill) {
      meterFill.style.width = `${checks.length ? (count / checks.length) * 100 : 0}%`;
    }
    if (meterText) {
      meterText.textContent = `${count} / ${checks.length} bajarildi`;
    }
  }

  checks.forEach((input) => input.addEventListener("change", updateMeter));
  updateMeter();

  // Speech button on poster page
  const speakBtn = document.querySelector("[data-speak]");
  const speechItems = [...document.querySelectorAll(".speech li")];
  const supportsSpeech = "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;

  if (speakBtn && speechItems.length && supportsSpeech) {
    speakBtn.addEventListener("click", () => {
      window.speechSynthesis.cancel();
      speechItems.forEach((item) => item.classList.remove("is-playing"));

      let index = 0;
      const playNext = () => {
        if (index >= speechItems.length) return;
        const item = speechItems[index++];
        const activeLang = body.dataset.lang;
        const text =
          (activeLang === "en"
            ? item.querySelector(".t-en")?.textContent
            : item.querySelector(".t-uz")?.textContent) ||
          item.textContent ||
          "";

        const utterance = new SpeechSynthesisUtterance(text.trim());
        utterance.lang = activeLang === "en" ? "en-US" : "uz-UZ";
        utterance.rate = 0.95;
        item.classList.add("is-playing");

        utterance.onend = () => {
          item.classList.remove("is-playing");
          playNext();
        };
        utterance.onerror = () => {
          item.classList.remove("is-playing");
          playNext();
        };

        window.speechSynthesis.speak(utterance);
      };

      playNext();
    });
  }
})();
