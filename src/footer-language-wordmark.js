(() => {
  const wordmark = document.querySelector(".footer-language-wordmark");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  if (!wordmark) return;

  const phrases = [...wordmark.querySelectorAll("text")];
  const englishHold = 1500;
  const phraseHold = 1000 / 3;
  const visibleThreshold = 0.6;
  let active = 0;
  let inView = false;
  let fontsLoaded = false;
  let timer = null;

  function showPhrase(index) {
    if (index === active) return;
    phrases[active].classList.remove("is-active");
    phrases[index].classList.add("is-active");
    active = index;
  }

  Promise.allSettled(phrases.map((phrase) => {
    const { fontFamily, fontWeight } = getComputedStyle(phrase);
    return document.fonts.load(`${fontWeight} 24px ${fontFamily}`, phrase.textContent);
  })).then(() => {
    fontsLoaded = true;
    updatePlayback();
  });

  function queueNextPhrase() {
    timer = setTimeout(() => {
      showPhrase((active + 1) % phrases.length);
      queueNextPhrase();
    }, active === 0 ? englishHold : phraseHold);
  }

  function updatePlayback() {
    if (!fontsLoaded || !inView || document.hidden || reducedMotion.matches) {
      clearTimeout(timer);
      timer = null;
      showPhrase(0);
    } else if (timer === null) {
      queueNextPhrase();
    }
  }

  const observer = new IntersectionObserver((entries) => {
    const entry = entries[entries.length - 1];
    inView = entry.isIntersecting && entry.intersectionRatio >= visibleThreshold;
    updatePlayback();
  }, { threshold: visibleThreshold });
  observer.observe(wordmark);
  document.addEventListener("visibilitychange", updatePlayback);
  reducedMotion.addEventListener("change", updatePlayback);
})();
