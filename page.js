// Small script for the inner pages: mobile menu + copyright year
document.addEventListener("DOMContentLoaded", () => {
  const toggle = document.getElementById("menuToggle");
  const menu = document.getElementById("navMenu");
  if (toggle && menu) {
    toggle.addEventListener("click", () => {
      const open = menu.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open);
    });
  }
  const y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();
});
