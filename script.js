const header = document.querySelector(".site-header");
const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelectorAll(".site-nav a");
const revealItems = document.querySelectorAll("[data-reveal]");
const faqButtons = document.querySelectorAll(".faq-question");
const contactForm = document.querySelector("#contact-form");
const formNote = document.querySelector("#form-note");
const year = document.querySelector("#year");

if (menuToggle && header) {
  menuToggle.addEventListener("click", () => {
    const isOpen = header.classList.toggle("is-open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });
}

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    header?.classList.remove("is-open");
    menuToggle?.setAttribute("aria-expanded", "false");
  });
});

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.18,
      rootMargin: "0px 0px -40px 0px",
    }
  );

  revealItems.forEach((item) => observer.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

faqButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const item = button.closest(".faq-item");
    const isOpen = button.getAttribute("aria-expanded") === "true";

    faqButtons.forEach((otherButton) => {
      otherButton.setAttribute("aria-expanded", "false");
      otherButton.closest(".faq-item")?.classList.remove("is-open");
    });

    if (!isOpen) {
      button.setAttribute("aria-expanded", "true");
      item?.classList.add("is-open");
    }
  });
});

if (contactForm) {
  const submitButton = contactForm.querySelector('button[type="submit"]');
  const submitButtonLabel = submitButton?.textContent || "Claim Your Pioneer Status";
  const turnstileWidget = contactForm.querySelector(".cf-turnstile");

  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const formData = new FormData(contactForm);
    const accessKey = formData.get("access_key")?.toString().trim() || "";
    const email = formData.get("email")?.toString().trim() || "";
    const turnstileSiteKey = turnstileWidget?.getAttribute("data-sitekey")?.trim() || "";
    const turnstileToken = formData.get("cf-turnstile-response")?.toString().trim() || "";

    if (!accessKey || accessKey === "YOUR_WEB3FORMS_ACCESS_KEY") {
      if (formNote) {
        formNote.textContent = "Add your real Web3Forms access key to the hidden access_key field before using the form.";
        formNote.classList.remove("is-success");
        formNote.classList.add("is-error");
      }
      return;
    }

    if (!turnstileSiteKey || turnstileSiteKey === "YOUR_TURNSTILE_SITE_KEY") {
      if (formNote) {
        formNote.textContent = "Add your real Cloudflare Turnstile site key before using the protected form.";
        formNote.classList.remove("is-success");
        formNote.classList.add("is-error");
      }
      return;
    }

    if (!turnstileToken) {
      if (formNote) {
        formNote.textContent = "Please complete the Turnstile verification before sending your assessment request.";
        formNote.classList.remove("is-success");
        formNote.classList.add("is-error");
      }
      return;
    }

    formData.set("replyto", email);

    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = "Sending Assessment...";
    }

    try {
      const response = await fetch(contactForm.action, {
        method: "POST",
        body: formData,
        headers: {
          Accept: "application/json",
        },
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to send your request right now.");
      }

      contactForm.reset();

      if (formNote) {
        formNote.textContent = "Your assessment request was sent successfully. AppsAim will reach out soon.";
        formNote.classList.remove("is-error");
        formNote.classList.add("is-success");
      }
    } catch (error) {
      if (formNote) {
        formNote.textContent = error instanceof Error ? error.message : "Something went wrong while sending your request.";
        formNote.classList.remove("is-success");
        formNote.classList.add("is-error");
      }
    } finally {
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = submitButtonLabel;
      }
    }
  });
}

if (year) {
  year.textContent = String(new Date().getFullYear());
}
