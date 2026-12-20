/**
 * The Jogfathers — Site Configuration & Modal Controls
 *
 * Drop your WhatsApp group invite link and contact email below when ready.
 */
const CONFIG = {
  // Example: "https://chat.whatsapp.com/YourInviteCodeHere"
  // Leave blank ("") to show the Join info modal instead of jumping directly to WhatsApp.
  whatsappInviteUrl: "",

  // Email for "Start a Syndicate" (Become a Don) and fallback invite requests.
  contactEmail: "jogfathersrunningclub@gmail.com",
};

(function () {
  const modals = new Map(
    Array.from(document.querySelectorAll(".modal-backdrop")).map((el) => [
      el.id.replace("modal-", ""),
      el,
    ])
  );

  let activeModal = null;
  let lastFocused = null;

  function openModal(name) {
    const modal = modals.get(name);
    if (!modal) return;

    if (activeModal && activeModal !== modal) {
      activeModal.classList.remove("is-open");
      activeModal.hidden = true;
    }

    lastFocused = document.activeElement;
    modal.hidden = false;
    // Trigger CSS transition on next frame
    requestAnimationFrame(() => {
      modal.classList.add("is-open");
    });

    activeModal = modal;
    const closeBtn = modal.querySelector("[data-modal-close]");
    if (closeBtn) closeBtn.focus();
  }

  function closeModal(modal = activeModal, restoreFocus = true) {
    if (!modal) return;
    modal.classList.remove("is-open");

    const onEnd = () => {
      modal.hidden = true;
      modal.removeEventListener("transitionend", onEnd);
    };
    modal.addEventListener("transitionend", onEnd);

    // Fallback in case reduced-motion skips transitionend
    setTimeout(() => {
      if (!modal.classList.contains("is-open")) {
        modal.hidden = true;
      }
    }, 260);

    if (activeModal === modal) {
      activeModal = null;
    }
    if (restoreFocus && lastFocused instanceof HTMLElement) {
      lastFocused.focus();
    }
  }

  // Wire up modal open triggers
  document.querySelectorAll("[data-modal-open]").forEach((trigger) => {
    trigger.addEventListener("click", (e) => {
      e.preventDefault();
      openModal(trigger.getAttribute("data-modal-open"));
    });
  });

  // Wire up modal close buttons and backdrop clicks
  modals.forEach((modal) => {
    modal.querySelectorAll("[data-modal-close]").forEach((btn) => {
      btn.addEventListener("click", () => closeModal(modal));
    });
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal(modal);
    });
  });

  // Escape key closes active modal
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && activeModal) {
      closeModal(activeModal);
    }
  });

  // Wire up Join triggers (direct WhatsApp link if configured, else Join modal)
  const joinTriggers = document.querySelectorAll("[data-join-trigger]");
  joinTriggers.forEach((el) => {
    if (CONFIG.whatsappInviteUrl) {
      el.setAttribute("href", CONFIG.whatsappInviteUrl);
      el.setAttribute("target", "_blank");
      el.setAttribute("rel", "noopener noreferrer");
    } else {
      el.addEventListener("click", (e) => {
        e.preventDefault();
        openModal("join");
      });
    }
  });

  // Apply configured email links
  const syndicateBtn = document.getElementById("syndicate-contact-btn");
  if (syndicateBtn && CONFIG.contactEmail) {
    syndicateBtn.href = `mailto:${CONFIG.contactEmail}?subject=${encodeURIComponent(
      "Start a Jogfathers Syndicate"
    )}`;
  }

  const joinFallbackBtn = document.getElementById("join-fallback-btn");
  if (joinFallbackBtn && CONFIG.contactEmail) {
    joinFallbackBtn.href = `mailto:${CONFIG.contactEmail}?subject=${encodeURIComponent(
      "Jogfathers WhatsApp Invite"
    )}`;
  }

  // Open modal automatically if visited via hash link (e.g., #about or #syndicate)
  const initialHash = window.location.hash.replace("#", "").toLowerCase();
  if (modals.has(initialHash)) {
    openModal(initialHash);
  }
})();
