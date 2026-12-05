
(() => {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {
    const body = document.body;

    /* =====================================
       LANGUAGE SWITCHER
    ===================================== */

    const langButtons = [
      ...document.querySelectorAll("[data-set-lang]")
    ];

    function applyLanguage(selectedLang) {
      const allowedLanguages = ["uz", "en", "both"];

      const lang = allowedLanguages.includes(selectedLang)
        ? selectedLang
        : "uz";

      body.dataset.lang = lang;

      langButtons.forEach((button) => {
        const isActive = button.dataset.setLang === lang;

        button.setAttribute("aria-pressed", String(isActive));
      });

      try {
        localStorage.setItem("cybersafe_lang", lang);
      } catch (error) {
        console.warn("Til sozlamasini saqlab bo‘lmadi:", error);
      }

      // Til o'zgarganda ovozli o'qishni to'xtatish
      stopSpeech();
    }

    langButtons.forEach((button) => {
      button.addEventListener("click", () => {
        applyLanguage(button.dataset.setLang);
      });
    });

    try {
      const savedLang = localStorage.getItem("cybersafe_lang");

      if (savedLang) {
        applyLanguage(savedLang);
      } else {
        applyLanguage(body.dataset.lang || "uz");
      }
    } catch (error) {
      applyLanguage("uz");
    }


    /* =====================================
       MOBILE NAVIGATION
    ===================================== */

    const burger = document.querySelector(".burger");
    const menu = document.querySelector("#menu");

    function closeMenu() {
      if (!burger || !menu) return;

      burger.setAttribute("aria-expanded", "false");
      burger.setAttribute("aria-label", "Menyuni ochish");

      menu.classList.remove("is-open");
    }

    function openMenu() {
      if (!burger || !menu) return;

      burger.setAttribute("aria-expanded", "true");
      burger.setAttribute("aria-label", "Menyuni yopish");

      menu.classList.add("is-open");
    }

    if (burger && menu) {
      burger.addEventListener("click", () => {
        const isOpen =
          burger.getAttribute("aria-expanded") === "true";

        if (isOpen) {
          closeMenu();
        } else {
          openMenu();
        }
      });

      // Menyudagi link bosilganda menyuni yopish
      menu.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", closeMenu);
      });

      // Menyudan tashqariga bosilganda yopish
      document.addEventListener("click", (event) => {
        const clickedInsideMenu = menu.contains(event.target);
        const clickedBurger = burger.contains(event.target);

        if (!clickedInsideMenu && !clickedBurger) {
          closeMenu();
        }
      });

      // Escape tugmasi bilan menyuni yopish
      document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
          closeMenu();
        }
      });

      // Ekran kattalashganda mobil menyuni yopish
      window.addEventListener("resize", () => {
        if (window.innerWidth > 800) {
          closeMenu();
        }
      });
    }


    /* =====================================
       SCROLL PROGRESS
    ===================================== */

    const progress = document.querySelector("#progress");

    function updateProgress() {
      if (!progress) return;

      const scrollTop = window.scrollY;

      const documentHeight =
        document.documentElement.scrollHeight;

      const windowHeight = window.innerHeight;

      const maxScroll = documentHeight - windowHeight;

      const percentage = maxScroll > 0
        ? (scrollTop / maxScroll) * 100
        : 0;

      progress.style.width =
        `${Math.min(100, Math.max(0, percentage))}%`;
    }

    window.addEventListener("scroll", updateProgress, {
      passive: true
    });

    window.addEventListener("resize", updateProgress);

    updateProgress();


    /* =====================================
       CHECKLIST PROGRESS
    ===================================== */

    const checks = [
      ...document.querySelectorAll(
        ".check input[type='checkbox']"
      )
    ];

    const meterFill = document.querySelector("#meter-fill");
    const meterText = document.querySelector("#meter-text");

    function updateMeter() {
      const total = checks.length;

      const completed = checks.filter(
        (checkbox) => checkbox.checked
      ).length;

      const percentage = total > 0
        ? (completed / total) * 100
        : 0;

      if (meterFill) {
        meterFill.style.width = `${percentage}%`;
      }

      if (meterText) {
        if (body.dataset.lang === "en") {
          meterText.textContent =
            `${completed} / ${total} completed`;
        } else if (body.dataset.lang === "both") {
          meterText.textContent =
            `${completed} / ${total} bajarildi — completed`;
        } else {
          meterText.textContent =
            `${completed} / ${total} bajarildi`;
        }
      }
    }

    checks.forEach((checkbox) => {
      checkbox.addEventListener("change", updateMeter);
    });

    // Til o'zgarganda hisoblagich matnini yangilash
    langButtons.forEach((button) => {
      button.addEventListener("click", updateMeter);
    });

    updateMeter();


    /* =====================================
       TEXT TO SPEECH
    ===================================== */

    const speakButton = document.querySelector("[data-speak]");

    const speechItems = [
      ...document.querySelectorAll(".speech li")
    ];

    const supportsSpeech =
      "speechSynthesis" in window &&
      "SpeechSynthesisUtterance" in window;

    let currentIndex = 0;
    let currentLanguage = "uz";
    let isSpeaking = false;
    let speechQueue = [];

    function getSpeechText(item, language) {
      const element = item.querySelector(
        language === "en" ? ".t-en" : ".t-uz"
      );

      return element
        ? element.textContent.trim()
        : item.textContent.trim();
    }

    function updateSpeakButton() {
      if (!speakButton) return;

      speakButton.classList.toggle(
        "is-speaking",
        isSpeaking
      );

      speakButton.setAttribute(
        "aria-pressed",
        String(isSpeaking)
      );

      const uzText = speakButton.querySelector(".t-uz");
      const enText = speakButton.querySelector(".t-en");

      if (uzText) {
        uzText.textContent = isSpeaking
          ? "To‘xtatish ■"
          : "Matnni eshittirish ▶";
      }

      if (enText) {
        enText.textContent = isSpeaking
          ? "Stop ■"
          : "Play Speech ▶";
      }
    }

    function clearPlayingItems() {
      speechItems.forEach((item) => {
        item.classList.remove("is-playing");
      });
    }

    function stopSpeech() {
      if (supportsSpeech) {
        window.speechSynthesis.cancel();
      }

      isSpeaking = false;
      currentIndex = 0;
      speechQueue = [];

      clearPlayingItems();
      updateSpeakButton();
    }

    function buildSpeechQueue() {
      const selectedLang = body.dataset.lang || "uz";

      if (selectedLang === "both") {
        speechQueue = ["uz", "en"];
      } else {
        speechQueue = [
          selectedLang === "en" ? "en" : "uz"
        ];
      }

      currentLanguage = speechQueue[0];
    }

    function playNext() {
      if (!isSpeaking) return;

      // Barcha gaplar tugasa
      if (currentIndex >= speechItems.length) {
        const currentQueueIndex =
          speechQueue.indexOf(currentLanguage);

        const nextLanguage =
          speechQueue[currentQueueIndex + 1];

        // Ikkinchi tilni boshlash
        if (nextLanguage) {
          currentLanguage = nextLanguage;
          currentIndex = 0;
          playNext();
          return;
        }

        stopSpeech();
        return;
      }

      const item = speechItems[currentIndex];

      const text = getSpeechText(
        item,
        currentLanguage
      );

      currentIndex++;

      const utterance =
        new SpeechSynthesisUtterance(text);

      utterance.lang =
        currentLanguage === "en" ? "en-US" : "uz-UZ";

      utterance.rate = 0.95;
      utterance.pitch = 1;
      utterance.volume = 1;

      clearPlayingItems();

      item.classList.add("is-playing");

      utterance.onend = () => {
        item.classList.remove("is-playing");

        if (isSpeaking) {
          playNext();
        }
      };

      utterance.onerror = () => {
        item.classList.remove("is-playing");

        if (isSpeaking) {
          playNext();
        }
      };

      window.speechSynthesis.speak(utterance);
    }

    if (speakButton && speechItems.length && supportsSpeech) {
      speakButton.addEventListener("click", () => {
        // Agar ovozli o'qish davom etayotgan bo'lsa, to'xtatish
        if (isSpeaking) {
          stopSpeech();
          return;
        }

        window.speechSynthesis.cancel();

        currentIndex = 0;
        isSpeaking = true;

        buildSpeechQueue();
        updateSpeakButton();

        playNext();
      });
    }

    // Brauzerda ovozli o'qish mavjud bo'lmasa
    if (speakButton && !supportsSpeech) {
      speakButton.disabled = true;
      speakButton.title =
        "Brauzeringiz ovozli o‘qishni qo‘llab-quvvatlamaydi";
    }

    // Sahifa yopilayotganda nutqni to'xtatish
    window.addEventListener("beforeunload", () => {
      if (supportsSpeech) {
        window.speechSynthesis.cancel();
      }
    });

  });
})();
