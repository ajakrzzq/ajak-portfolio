/* Shared navigation and the existing client-side WhatsApp enquiry. */
document.addEventListener("DOMContentLoaded", function () {
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Mobile menu ---------- */
  var toggle = document.querySelector(".nav__toggle");
  var mobileMenu = document.querySelector(".mobile-menu");
  if (toggle && mobileMenu) {
    var mainRegion = document.getElementById("main");
    var footerRegion = document.querySelector(".site-footer");
    // The overlay covers <main>/<footer> completely but sits below the
    // header (so the toggle stays reachable to close it) -- inert keeps
    // screen-reader "browse mode" from reaching content hidden behind
    // the menu, since the Tab-cycle below only covers linear keyboard use.
    var setBackgroundInert = function (isInert) {
      if (mainRegion) mainRegion.inert = isInert;
      if (footerRegion) footerRegion.inert = isInert;
    };
    var closeMenu = function (returnFocus) {
      mobileMenu.inert = true;
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open menu");
      mobileMenu.classList.remove("is-open");
      document.body.style.overflow = "";
      setBackgroundInert(false);
      if (returnFocus) toggle.focus();
    };
    var openMenu = function () {
      mobileMenu.inert = false;
      toggle.setAttribute("aria-expanded", "true");
      toggle.setAttribute("aria-label", "Close menu");
      mobileMenu.classList.add("is-open");
      document.body.style.overflow = "hidden";
      setBackgroundInert(true);
      mobileMenu.scrollTop = 0;
      var firstLink = mobileMenu.querySelector("a");
      if (firstLink) firstLink.focus();
    };
    toggle.addEventListener("click", function () {
      var isOpen = toggle.getAttribute("aria-expanded") === "true";
      isOpen ? closeMenu(true) : openMenu();
    });
    window.matchMedia("(min-width: 56.25em)").addEventListener("change", function (event) {
      if (event.matches) closeMenu(false);
    });
    mobileMenu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () { closeMenu(link.target === "_blank"); });
    });
    window.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && mobileMenu.classList.contains("is-open")) {
        closeMenu(true);
        return;
      }
      if (e.key === "Tab" && mobileMenu.classList.contains("is-open")) {
        var focusables = [toggle].concat(
          Array.prototype.slice.call(mobileMenu.querySelectorAll("a, button"))
        );
        var first = focusables[0];
        var last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  }

  /* ---------- Contact form -> sends enquiry via WhatsApp ----------
     No backend is connected yet, so instead of silently doing
     nothing, the form builds a pre-filled WhatsApp message from
     what was typed and opens it in WhatsApp. Swap the WHATSAPP_NUMBER
     constant if the number ever changes. */
  var enquiryForm = document.getElementById("enquiry-form");
  if (enquiryForm) {
    var enquirySubmit = enquiryForm.querySelector('[data-enquiry-submit]');
    if (enquirySubmit) enquirySubmit.disabled = false;
    var WHATSAPP_NUMBER = "60176146502";
    var statusEl = document.getElementById("form-status");

    enquiryForm.addEventListener("input", function () {
      // Never offer a stale retry URL after the visitor changes a field.
      statusEl.textContent = "";
      statusEl.className = "form-status";
    });
    enquiryForm.addEventListener("submit", function (e) {
      e.preventDefault();

      var data = new FormData(enquiryForm);
      var name = (data.get("name") || "").toString().trim();
      var business = (data.get("business") || "").toString().trim();
      var email = (data.get("email") || "").toString().trim();
      var phone = (data.get("phone") || "").toString().trim();
      var websiteType = (data.get("websiteType") || "").toString().trim();
      var message = (data.get("message") || "").toString().trim();

      if (!name || !email || !message) {
        statusEl.textContent = "Please fill in your name, email and a short message before sending.";
        statusEl.className = "form-status is-visible is-error";
        return;
      }

      var lines = [
        "Hi ajak.Web, I'd like to enquire about a website.",
        "",
        "Name: " + name,
        business ? "Business: " + business : null,
        "Email: " + email,
        phone ? "WhatsApp/Phone: " + phone : null,
        websiteType ? "Website type: " + websiteType : null,
        "",
        "Message: " + message
      ].filter(Boolean).join("\n");

      var url = "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(lines);

      statusEl.textContent = "Review your enquiry in WhatsApp and tap Send when you’re ready.";
      statusEl.className = "form-status is-visible is-success";

      window.open(url, "_blank", "noopener");
      // A second, explicit tap works even when a popup blocker stopped window.open.
      if (statusEl.append) {
        var retry = document.createElement("a");
        retry.href = url;
        retry.textContent = "Open WhatsApp again";
        retry.target = "_blank";
        retry.rel = "noopener noreferrer";
        statusEl.append(" ", retry);
      }
      // Keep the entered details so visitors can retry if WhatsApp is blocked.
    });
  }
});
