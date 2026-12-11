// Portfolio interactions and small UI enhancements.

const root = document.documentElement;
const navbar = document.getElementById("navbar");
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");
const themeToggle = document.getElementById("themeToggle");
const copyEmailButton = document.getElementById("copyEmail");
const toast = document.getElementById("toast");

// Apply the user's saved theme, or default to dark mode.
const savedTheme = localStorage.getItem("portfolio-theme") || "dark";
root.setAttribute("data-theme", savedTheme);
updateThemeIcon(savedTheme);

function updateThemeIcon(theme) {
  const icon = themeToggle.querySelector("i");
  icon.className = theme === "dark" ? "fa-solid fa-moon" : "fa-solid fa-sun";
  themeToggle.setAttribute("aria-label", theme === "dark" ? "Switch to light theme" : "Switch to dark theme");
}

themeToggle.addEventListener("click", () => {
  const nextTheme = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
  root.setAttribute("data-theme", nextTheme);
  localStorage.setItem("portfolio-theme", nextTheme);
  updateThemeIcon(nextTheme);
});

// Mobile navigation: open, close, and reset after a link is selected.
menuToggle.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  menuToggle.classList.toggle("active", isOpen);
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
});

navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    menuToggle.classList.remove("active");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

// Add a compact navbar style after scrolling.
window.addEventListener("scroll", () => {
  navbar.classList.toggle("scrolled", window.scrollY > 24);
});

// Reveal elements and animate progress bars when they enter the viewport.
const revealObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;

    entry.target.classList.add("visible");

    if (entry.target.classList.contains("skill-card")) {
      const progress = entry.target.dataset.progress;
      const bar = entry.target.querySelector(".progress-bar");
      window.setTimeout(() => {
        bar.style.width = `${progress}%`;
      }, 180);
    }

    observer.unobserve(entry.target);
  });
}, { threshold: 0.14 });

document.querySelectorAll(".reveal, .skill-card").forEach((element) => {
  revealObserver.observe(element);
});

// Highlight the navigation link for the section currently in view.
const sections = document.querySelectorAll("main section[id]");
const navObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    navLinks.querySelectorAll("a").forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
    });
  });
}, { rootMargin: "-35% 0px -55% 0px", threshold: 0 });
sections.forEach((section) => navObserver.observe(section));

// Copy email using the modern Clipboard API with a simple fallback.
copyEmailButton.addEventListener("click", async () => {
  const email = "mahalakshmiselvam582@gmail.in";

  try {
    await navigator.clipboard.writeText(email);
  } catch (error) {
    const textArea = document.createElement("textarea");
    textArea.value = email;
    textArea.style.position = "fixed";
    textArea.style.opacity = "0";
    document.body.appendChild(textArea);
    textArea.select();
    document.execCommand("copy");
    textArea.remove();
  }

  toast.classList.add("visible");
  window.setTimeout(() => toast.classList.remove("visible"), 2200);
});

// Front-end form validation and confirmation message.
const contactForm = document.getElementById("contactForm");
const formSuccess = document.getElementById("formSuccess");

function setFieldError(field, message) {
  const group = field.closest(".form-group");
  group.classList.toggle("invalid", Boolean(message));
  group.querySelector(".error-message").textContent = message;
}

function validateField(field) {
  const value = field.value.trim();

  if (!value) {
    setFieldError(field, `Please enter ${field.name === "message" ? "a message" : `your ${field.name}`}.`);
    return false;
  }

  if (field.type === "email") {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(value)) {
      setFieldError(field, "Please enter a valid email address.");
      return false;
    }
  }

  setFieldError(field, "");
  return true;
}

contactForm.querySelectorAll("input, textarea").forEach((field) => {
  field.addEventListener("blur", () => validateField(field));
  field.addEventListener("input", () => {
    if (field.closest(".form-group").classList.contains("invalid")) validateField(field);
  });
});

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const fields = [...contactForm.querySelectorAll("input, textarea")];
  const isValid = fields.every(validateField);

  if (!isValid) {
    formSuccess.classList.remove("visible");
    contactForm.querySelector(".invalid input, .invalid textarea")?.focus();
    return;
  }

  formSuccess.classList.add("visible");
  contactForm.reset();
  fields.forEach((field) => setFieldError(field, ""));
});

// Print-friendly resume view. Users can save it as PDF from the print dialog.
document.getElementById("resumeButton").addEventListener("click", () => {
  window.print();
});

// Keep the footer copyright year current.
document.getElementById("year").textContent = new Date().getFullYear();

// A subtle cursor glow on capable pointer devices.
const cursorGlow = document.querySelector(".cursor-glow");
if (window.matchMedia("(pointer: fine)").matches) {
  document.addEventListener("mousemove", (event) => {
    cursorGlow.style.left = `${event.clientX}px`;
    cursorGlow.style.top = `${event.clientY}px`;
    cursorGlow.style.opacity = "1";
  });
  document.addEventListener("mouseleave", () => {
    cursorGlow.style.opacity = "0";
  });
}
