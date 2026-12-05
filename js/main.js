(() => {
  "use strict";

  const body = document.body;
  const burger = document.querySelector(".burger");
  const menu = document.querySelector("#menu");
  const progress = document.querySelector("#progress");
  const langButtons = [...document.querySelectorAll("[data-set-lang]")];

  // Language switcher (UZ / EN / UZ+ENG)
  function applyLanguage(selectedLang) {
    const lang = ["uz", "en", "both"].includes(selectedLang) ? selectedLang : "uz";
    body.dataset.lang = lang;
    document.documentElement.lang = lang === "en" ? "en" : "uz";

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

  const savedLang = (() => {
    try {
      return localStorage.getItem("cybersafe_lang");
    } catch {
      return null;
    }
  })();

  applyLanguage(savedLang || body.dataset.lang || "uz");

  // Mobile navigation
  if (burger && menu) {
    burger.addEventListener("click", () => {
      const opened = burger.getAttribute("aria-expanded") === "true";
      burger.setAttribute("aria-expanded", String(!opened));
      burger.setAttribute(
        "aria-label",
        opened ? "Menyuni ochish" : "Menyuni yopish"
      );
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

  // Speech synthesis for poster speech list
  const speakBtn = document.querySelector("[data-speak]");
  const speechItems = [...document.querySelectorAll(".speech li")];
  const supportsSpeech =
    "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;

  let isSpeaking = false;

  function stopSpeaking() {
    isSpeaking = false;
    if (supportsSpeech) {
      window.speechSynthesis.cancel();
    }
    speechItems.forEach((item) => item.classList.remove("is-playing"));
    speakBtn?.classList.remove("is-playing");
  }

  function getItemText(li) {
    const activeLang = body.dataset.lang;
    if (activeLang === "en") {
      return (
        li.querySelector(".t-en")?.textContent?.trim() ||
        li.textContent?.trim() ||
        ""
      );
    }
    return (
      li.querySelector(".t-uz")?.textContent?.trim() ||
      li.textContent?.trim() ||
      ""
    );
  }

  if (speakBtn && speechItems.length) {
    speakBtn.addEventListener("click", () => {
      if (!supportsSpeech) return;

      if (isSpeaking) {
        stopSpeaking();
        return;
      }

      stopSpeaking();
      isSpeaking = true;
      speakBtn.classList.add("is-playing");

      let index = 0;
      const playNext = () => {
        if (!isSpeaking || index >= speechItems.length) {
          stopSpeaking();
          return;
        }

        const item = speechItems[index++];
        const text = getItemText(item);
        if (!text) {
          playNext();
          return;
        }

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = body.dataset.lang === "en" ? "en-US" : "uz-UZ";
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
