const slides = document.querySelectorAll(".slider .slide");
const slider = document.querySelector(".slider");
const position = slider.querySelector(".slider_position");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let slideIndex = 0;
let sliderStarted = false;
let slideTimer;

function showSlide() {
  position.textContent = (slideIndex + 1) + " / " + slides.length;
  slides.forEach((slide, i) => {
    const active = i === slideIndex;

    slide.classList.toggle("is_active", active);
    slide.inert = !active;
    slide.setAttribute("aria-hidden", String(!active));
  });
}

function moveSlide(direction) {
  slideIndex = (slideIndex + direction + slides.length) % slides.length;
  showSlide();
  scheduleSlide();
}

function scheduleSlide() {
  clearTimeout(slideTimer);
  if (sliderStarted && slides.length > 1 && !reducedMotion.matches &&
      !document.hidden && !slider.contains(document.activeElement)) {
    slideTimer = setTimeout(() => moveSlide(1), 6200);
  }
}

function startSlider() {
  sliderStarted = true;
  scheduleSlide();
}

slider.querySelector(".slider_prev").addEventListener("click", () => moveSlide(-1));
slider.querySelector(".slider_next").addEventListener("click", () => moveSlide(1));
slider.addEventListener("focusin", () => clearTimeout(slideTimer));
slider.addEventListener("focusout", () => queueMicrotask(scheduleSlide));
document.addEventListener("visibilitychange", scheduleSlide);
reducedMotion.addEventListener("change", scheduleSlide);

// 현재 슬라이드를 표시하고 나머지는 비활성화
showSlide();
