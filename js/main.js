/* Universal High School Kisaasi: site behaviour
   ------------------------------------------------------------
   Plain JavaScript, no libraries. Loaded with "defer" on every page
   after js/config.js, so the DOM is ready when this runs.
   Every feature checks that its markup exists before doing anything,
   so one file serves all pages.

   1. Contact links from js/config.js
   2. Mobile menu (disclosure button)
   3. Floating "Inquire / Apply" button
   4. Inquiry forms: email (FormSubmit / Web3Forms), WhatsApp,
      and instant WhatsApp alerts to the school (CallMeBot)
   Also: anonymous visitor statistics (GoatCounter)
   5. Gallery: photos added by staff (data/gallery.json)
   6. Gallery lightbox
   Author: Arinaitwe Ignatius */

(function () {
  "use strict";

  var cfg = window.UHSK_CONFIG || {};
  var isPlaceholder = function (value) {
    return !value || /REPLACE_WITH/.test(value);
  };
  var emailReady = !isPlaceholder(cfg.SCHOOL_EMAIL);
  var formReady = Boolean(cfg.WEB3FORMS_ACCESS_KEY) || !isPlaceholder(cfg.FORMSUBMIT_ENDPOINT);

  /* wa.me link with an optional pre-filled message */
  function whatsappUrl(text) {
    return "https://wa.me/" + cfg.SCHOOL_WHATSAPP +
      (text ? "?text=" + encodeURIComponent(text) : "");
  }

  /* ==========================================================
     Visitor statistics (GoatCounter, GOATCOUNTER_CODE in config.js)
     Anonymous page views plus "events" for the taps that matter:
     inquiries, WhatsApp, calls. No cookies, no personal data.
     ========================================================== */
  function initStats() {
    if (!cfg.GOATCOUNTER_CODE) return;
    var script = document.createElement("script");
    script.async = true;
    script.src = "https://gc.zgo.at/count.js";
    script.setAttribute("data-goatcounter",
      "https://" + encodeURIComponent(cfg.GOATCOUNTER_CODE) + ".goatcounter.com/count");
    document.head.append(script);

    document.addEventListener("click", function (event) {
      var link = event.target.closest("a[href]");
      if (!link) return;
      if (link.href.indexOf("https://wa.me/") === 0) track("tap-whatsapp");
      else if (link.href.indexOf("tel:") === 0) track("tap-call");
      else if (link.href.indexOf("mailto:") === 0) track("tap-email");
    });
  }

  function track(name) {
    if (window.goatcounter && window.goatcounter.count) {
      window.goatcounter.count({ path: name, title: name, event: true });
    }
  }

  /* "256779638544" -> "0779 638 544"; other countries -> "+<digits>" */
  function localNumber(value) {
    var digits = String(value || "").replace(/\D/g, "");
    if (/^256\d{9}$/.test(digits)) {
      var local = "0" + digits.slice(3);
      return local.slice(0, 4) + " " + local.slice(4, 7) + " " + local.slice(7);
    }
    return "+" + digits;
  }

  /* ==========================================================
     1. Contact links
     The HTML keeps working values as a fallback (no JavaScript,
     search engines). These lines make js/config.js the single
     source of truth.
     ========================================================== */
  function applyContactConfig() {
    /* Main number: WhatsApp links, and tel: links marked
       data-config="phone". Admin number: links marked
       data-number="admin" (WhatsApp) or data-config="admin-phone". */
    var admin = cfg.SCHOOL_ADMIN_NUMBER;
    document.querySelectorAll('a[href^="https://wa.me/"]').forEach(function (link) {
      var number = link.dataset.number === "admin" ? admin : cfg.SCHOOL_WHATSAPP;
      if (number) link.href = link.href.replace(/wa\.me\/\d*/, "wa.me/" + number);
    });

    if (cfg.SCHOOL_PHONE) {
      document.querySelectorAll('a[data-config="phone"]').forEach(function (link) {
        link.href = "tel:" + cfg.SCHOOL_PHONE.replace(/[^\d+]/g, "");
      });
    }

    if (admin) {
      document.querySelectorAll('a[data-config="admin-phone"]').forEach(function (link) {
        link.href = "tel:+" + admin;
      });
    }

    /* Visible numbers, shown in local format (0779 638 544) */
    var text = {
      "whatsapp-number": cfg.SCHOOL_WHATSAPP,
      "phone-number": cfg.SCHOOL_PHONE,
      "admin-number": admin
    };
    Object.keys(text).forEach(function (key) {
      if (!text[key]) return;
      document.querySelectorAll('[data-config="' + key + '"]').forEach(function (el) {
        el.textContent = localNumber(text[key]);
      });
    });

    /* Email links stay as "coming soon" text until a real address is set */
    if (emailReady) {
      document.querySelectorAll('a[data-config="email"]').forEach(function (link) {
        link.href = "mailto:" + cfg.SCHOOL_EMAIL;
        link.textContent = cfg.SCHOOL_EMAIL;
      });
      document.querySelectorAll('[data-config="email-item"]').forEach(function (el) {
        el.hidden = false;
      });
    }
  }

  /* ==========================================================
     2. Mobile menu
     Below 64em the nav is a drop-down panel opened by
     .menu-button (aria-expanded mirrors the state). Closes on
     Escape, on a click outside, on a link click and when the
     window grows to desktop width.
     ========================================================== */
  function initMenu() {
    var header = document.querySelector(".site-header");
    var button = document.querySelector(".menu-button");
    var nav = document.getElementById("main-nav");
    if (!header || !button || !nav) return;

    function setOpen(open) {
      header.classList.toggle("nav-open", open);
      button.setAttribute("aria-expanded", String(open));
    }

    button.addEventListener("click", function () {
      setOpen(button.getAttribute("aria-expanded") !== "true");
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && header.classList.contains("nav-open")) {
        setOpen(false);
        button.focus();
      }
    });

    document.addEventListener("click", function (event) {
      if (header.classList.contains("nav-open") && !header.contains(event.target)) {
        setOpen(false);
      }
    });

    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) setOpen(false);
    });

    window.matchMedia("(min-width: 64em)").addEventListener("change", function (mq) {
      if (mq.matches) setOpen(false);
    });
  }

  /* ==========================================================
     3. Floating "Inquire / Apply" button (every page)
     Goes to the form on this page if there is one, otherwise to
     the contact page form. Hidden while the form is on screen.
     ========================================================== */
  function initFloatingCta() {
    var form = document.getElementById("inquiry");
    var bar = document.createElement("div");
    bar.className = "floating-cta";

    var wa = document.createElement("a");
    wa.className = "floating-cta-whatsapp";
    wa.href = whatsappUrl("Hello, I would like to ask about admissions at Universal High School Kisaasi.");
    wa.setAttribute("aria-label", "Chat with the school on WhatsApp");
    wa.innerHTML = '<i class="fa-brands fa-whatsapp" aria-hidden="true"></i>';

    var apply = document.createElement("a");
    apply.className = "floating-cta-apply";
    apply.href = form ? "#inquiry" : "contact.html#inquiry";
    apply.innerHTML = '<i class="fa-solid fa-pen-to-square" aria-hidden="true"></i> Inquire / Apply now';

    bar.append(wa, apply);
    document.body.append(bar);
    document.body.classList.add("has-floating-cta");

    if (form && "IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        bar.classList.toggle("is-hidden", entries[0].isIntersecting);
      }, { threshold: 0.15 }).observe(form);
    }
  }

  /* ==========================================================
     4. Inquiry forms
     Native HTML validation runs first (required, pattern...).
     aria-invalid is set only after the visitor has interacted
     with a field, and drives both the red styling and the
     inline error text (linked through aria-describedby).
     ========================================================== */
  var FIELD = {
    parent: "Parent or guardian",
    student: "Student name",
    klass: "Class applying for",
    phone: "Phone or WhatsApp",
    message: "Message"
  };

  function validatePhone(input) {
    var digits = input.value.replace(/\D/g, "");
    input.setCustomValidity(
      input.value && (digits.length < 9 || digits.length > 15)
        ? "Enter a phone number with 9 to 15 digits, for example 07XX XXX XXX."
        : ""
    );
  }

  function syncInvalid(field) {
    var invalid = !field.validity.valid;
    field.setAttribute("aria-invalid", String(invalid));
    var errorId = field.dataset.error;
    if (!errorId) return;
    var ids = (field.getAttribute("aria-describedby") || "").split(/\s+/).filter(function (id) {
      return id && id !== errorId;
    });
    if (invalid) ids.push(errorId);
    if (ids.length) field.setAttribute("aria-describedby", ids.join(" "));
    else field.removeAttribute("aria-describedby");
  }

  function readForm(form) {
    var get = function (name) {
      var el = form.elements[name];
      return el ? el.value.trim() : "";
    };
    return {
      parent: get(FIELD.parent),
      student: get(FIELD.student),
      klass: get(FIELD.klass),
      phone: get(FIELD.phone),
      message: get(FIELD.message)
    };
  }

  function whatsappMessage(data) {
    var lines = [
      "Hello Universal High School Kisaasi, I would like to ask about admissions.",
      "",
      "Parent/Guardian: " + data.parent,
      "Student: " + data.student,
      "Class applying for: " + data.klass,
      "Phone/WhatsApp: " + data.phone
    ];
    if (data.message) lines.push("Message: " + data.message);
    lines.push("", "(Sent from the school website)");
    return lines.join("\n");
  }

  function setStatus(form, type, html) {
    var status = form.querySelector(".form-status");
    if (!status) return;
    status.className = "form-status form-status-" + type;
    status.innerHTML = html;
  }

  /* Instant WhatsApp alert to each school phone with a CallMeBot key
     (WHATSAPP_ALERTS in config.js). CallMeBot sends no CORS headers,
     so the request goes out in "no-cors" mode: it is delivered, but
     the page cannot read the answer. Returns true if any was sent. */
  var alerts = (cfg.WHATSAPP_ALERTS || []).filter(function (a) {
    return a && a.phone && a.apikey;
  });

  /* "0772 123 456" -> "256772123456", for a tap-to-reply wa.me link */
  function internationalDigits(phone) {
    var digits = String(phone).replace(/\D/g, "");
    return /^0\d{9}$/.test(digits) ? "256" + digits.slice(1) : digits;
  }

  function sendAlerts(data) {
    if (!alerts.length) return false;
    var text = [
      "New website inquiry",
      "Parent/Guardian: " + data.parent,
      "Student: " + data.student,
      "Class: " + data.klass,
      "Phone: " + data.phone,
      "Message: " + (data.message || "(none)"),
      "Page: " + document.title,
      "Reply on WhatsApp: https://wa.me/" + internationalDigits(data.phone)
    ].join("\n");

    alerts.forEach(function (alert) {
      var url = "https://api.callmebot.com/whatsapp.php?phone=%2B" +
        encodeURIComponent(String(alert.phone).replace(/\D/g, "")) +
        "&text=" + encodeURIComponent(text) +
        "&apikey=" + encodeURIComponent(alert.apikey);
      fetch(url, { mode: "no-cors", keepalive: true }).catch(function () {});
    });
    return true;
  }

  function sendEmail(form, data) {
    var payload = {};
    payload[FIELD.parent] = data.parent;
    payload[FIELD.student] = data.student;
    payload[FIELD.klass] = data.klass;
    payload[FIELD.phone] = data.phone;
    payload[FIELD.message] = data.message || "(none)";
    payload["Sent from page"] = document.title;

    var subject = "Website inquiry: " + data.student + " (" + data.klass + ")";
    var url;

    if (cfg.WEB3FORMS_ACCESS_KEY) {
      url = "https://api.web3forms.com/submit";
      payload.access_key = cfg.WEB3FORMS_ACCESS_KEY;
      payload.subject = subject;
      payload.from_name = "UHSK website";
    } else {
      /* The /ajax/ endpoint answers in JSON instead of redirecting */
      url = cfg.FORMSUBMIT_ENDPOINT.replace(/formsubmit\.co\/(ajax\/)?/, "formsubmit.co/ajax/");
      payload._subject = subject;
      payload._template = "table";
    }

    var controller = new AbortController();
    var timer = setTimeout(function () { controller.abort(); }, 15000);

    return fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload),
      signal: controller.signal
    })
      .then(function (response) { return response.json(); })
      .then(function (json) {
        /* FormSubmit returns success as the string "true" */
        if (json.success !== true && json.success !== "true") {
          throw new Error(json.message || "The message was not accepted.");
        }
      })
      .finally(function () { clearTimeout(timer); });
  }

  function initForm(form) {
    var fields = form.querySelectorAll("input:not([type=hidden]), select, textarea");
    var phone = form.elements[FIELD.phone];
    var submitButton = form.querySelector('[type="submit"]');
    var waButton = form.querySelector("[data-whatsapp-submit]");

    /* Without JavaScript the form still posts to FormSubmit directly */
    if (formReady && !cfg.WEB3FORMS_ACCESS_KEY) form.action = cfg.FORMSUBMIT_ENDPOINT;

    fields.forEach(function (field) {
      if (field.name === "_honey") return;
      field.setAttribute("aria-invalid", "false");
      field.addEventListener("blur", function () {
        if (field.value || field.dataset.touched) {
          field.dataset.touched = "true";
          syncInvalid(field);
        }
      });
      field.addEventListener("input", function () {
        if (field === phone) validatePhone(field);
        if (field.getAttribute("aria-invalid") === "true") syncInvalid(field);
      });
      field.addEventListener("change", function () {
        if (field.tagName === "SELECT") syncInvalid(field);
      });
      /* Fired by a submit attempt, including untouched fields */
      field.addEventListener("invalid", function () {
        field.dataset.touched = "true";
        syncInvalid(field);
      });
    });

    if (waButton) {
      waButton.addEventListener("click", function () {
        if (phone) validatePhone(phone);
        if (!form.reportValidity()) return;
        track("inquiry-whatsapp");
        window.open(whatsappUrl(whatsappMessage(readForm(form))), "_blank", "noopener");
      });
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (phone) validatePhone(phone);
      if (!form.reportValidity()) return;

      var data = readForm(form);
      var waLink = '<a class="btn btn-whatsapp" target="_blank" rel="noopener" href="' +
        whatsappUrl(whatsappMessage(data)).replace(/"/g, "&quot;") + '">' +
        '<i class="fa-brands fa-whatsapp" aria-hidden="true"></i> Send on WhatsApp</a>';

      /* Spam bots fill the hidden field: pretend it worked */
      if (form.elements._honey && form.elements._honey.value) {
        form.reset();
        setStatus(form, "success", "<strong>Thank you.</strong> Your inquiry has been sent.");
        return;
      }

      if (!formReady && !alerts.length) {
        setStatus(form, "error",
          "Online sending is not set up yet. Please send your details on WhatsApp instead. " + waLink);
        return;
      }

      submitButton.disabled = true;
      submitButton.dataset.label = submitButton.innerHTML;
      submitButton.textContent = "Sending...";
      setStatus(form, "info", "Sending your inquiry...");

      /* WhatsApp alerts go out at once; email is the confirmed channel.
         If only alerts are set up, or email fails after alerts went out,
         the school still has the inquiry, so it counts as sent. */
      var alerted = sendAlerts(data);
      var email = formReady ? sendEmail(form, data) : Promise.resolve();

      email
        .catch(function (error) {
          if (!alerted) throw error;
        })
        .then(function () {
          track("inquiry-sent");
          form.reset();
          fields.forEach(function (field) {
            delete field.dataset.touched;
            field.setAttribute("aria-invalid", "false");
          });
          setStatus(form, "success",
            "<strong>Thank you, " + escapeHtml(data.parent) + ".</strong> Your inquiry has reached " +
            "the school office, and they will contact you on " + escapeHtml(data.phone) + ". " +
            "For a faster reply, also send it on WhatsApp. " + waLink);
        })
        .catch(function () {
          setStatus(form, "error",
            "Sorry, your inquiry could not be sent. Please check your internet " +
            "connection and try again, or send it on WhatsApp. " + waLink);
        })
        .finally(function () {
          submitButton.disabled = false;
          submitButton.innerHTML = submitButton.dataset.label;
        });
    });
  }

  function escapeHtml(text) {
    var div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  }

  /* ==========================================================
     5. Gallery: photos uploaded by staff
     The school adds photos through the /admin page, which saves
     them in images/uploads/ and lists them in data/gallery.json:
       { "photos": [ { "image": "images/uploads/x.jpg",
                       "caption": "...", "alt": "...",
                       "section": "latest" } ] }
     "section" is the id of a gallery section on gallery.html
     (latest, campus, classrooms, activities).
     ========================================================== */
  function safeImagePath(path) {
    path = String(path || "").trim().replace(/^\/+/, "");
    return /^images\/[\w\-./ ]+\.(jpe?g|png|webp|gif|avif)$/i.test(path) && path.indexOf("..") === -1
      ? path
      : "";
  }

  function loadUploadedPhotos() {
    if (!document.querySelector(".gallery")) return Promise.resolve();

    return fetch("data/gallery.json", { cache: "no-cache" })
      .then(function (response) { return response.ok ? response.json() : { photos: [] }; })
      .then(function (data) {
        (data.photos || []).forEach(function (photo) {
          var src = safeImagePath(photo.image);
          if (!src) return;
          var section = document.getElementById(photo.section || "latest");
          var grid = section && section.querySelector(".gallery");
          if (!grid) {
            section = document.getElementById("latest");
            grid = section && section.querySelector(".gallery");
          }
          if (!grid) return;

          var figure = document.createElement("figure");
          figure.className = "gallery-item";
          var link = document.createElement("a");
          link.href = src;
          var img = document.createElement("img");
          img.src = src;
          img.alt = photo.alt || photo.caption || "Photo of Universal High School Kisaasi";
          img.loading = "lazy";
          img.decoding = "async";
          img.width = 1080;
          img.height = 720;
          var caption = document.createElement("figcaption");
          caption.textContent = photo.caption || "";

          link.append(img);
          figure.append(link);
          if (photo.caption) figure.append(caption);
          grid.append(figure);
          section.hidden = false;
        });
      })
      .catch(function () { /* No uploads, or opened from a file: keep the built-in photos */ });
  }

  /* ==========================================================
     6. Gallery lightbox
     A modal <dialog> showing the full photo with its caption.
     Previous / next by buttons, arrow keys or swipe. Closes with
     Escape, the close button or a tap on the dark backdrop.
     ========================================================== */
  function initLightbox() {
    if (!document.querySelector(".gallery")) return;

    var dialog = document.createElement("dialog");
    dialog.className = "lightbox";
    dialog.setAttribute("closedby", "any");
    dialog.setAttribute("aria-label", "Photo viewer");
    dialog.innerHTML =
      '<button type="button" class="lightbox-close" aria-label="Close photo viewer">' +
      '<i class="fa-solid fa-xmark" aria-hidden="true"></i></button>' +
      '<figure class="lightbox-figure"><img class="lightbox-image" alt="">' +
      '<figcaption class="lightbox-caption"></figcaption></figure>' +
      '<p class="lightbox-counter" aria-live="polite"></p>' +
      '<button type="button" class="lightbox-nav lightbox-prev" aria-label="Previous photo">' +
      '<i class="fa-solid fa-chevron-left" aria-hidden="true"></i></button>' +
      '<button type="button" class="lightbox-nav lightbox-next" aria-label="Next photo">' +
      '<i class="fa-solid fa-chevron-right" aria-hidden="true"></i></button>';
    document.body.append(dialog);

    var image = dialog.querySelector(".lightbox-image");
    var caption = dialog.querySelector(".lightbox-caption");
    var counter = dialog.querySelector(".lightbox-counter");
    var links = [];
    var index = 0;

    function show(i) {
      index = (i + links.length) % links.length;
      var link = links[index];
      var thumb = link.querySelector("img");
      var figcaption = link.closest("figure").querySelector("figcaption");
      image.src = link.getAttribute("href");
      image.alt = thumb ? thumb.alt : "";
      caption.textContent = figcaption ? figcaption.textContent : "";
      counter.textContent = "Photo " + (index + 1) + " of " + links.length;
    }

    document.addEventListener("click", function (event) {
      var link = event.target.closest(".gallery-item a");
      if (!link || event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      links = Array.prototype.slice.call(document.querySelectorAll(".gallery-item a"));
      show(links.indexOf(link));
      dialog.showModal();
      document.documentElement.classList.add("lightbox-open");
    });

    dialog.addEventListener("close", function () {
      document.documentElement.classList.remove("lightbox-open");
      image.removeAttribute("src");
    });

    dialog.querySelector(".lightbox-close").addEventListener("click", function () { dialog.close(); });
    dialog.querySelector(".lightbox-prev").addEventListener("click", function () { show(index - 1); });
    dialog.querySelector(".lightbox-next").addEventListener("click", function () { show(index + 1); });

    dialog.addEventListener("keydown", function (event) {
      if (event.key === "ArrowLeft") show(index - 1);
      if (event.key === "ArrowRight") show(index + 1);
    });

    /* The dialog fills the screen (see .lightbox in style.css), so a tap
       on its dark area outside the photo lands on the dialog itself.
       Covers browsers without closedby="any" (Safari). */
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) dialog.close();
    });

    /* Swipe left / right on touch screens */
    var startX = null;
    dialog.addEventListener("touchstart", function (event) {
      startX = event.touches[0].clientX;
    }, { passive: true });
    dialog.addEventListener("touchend", function (event) {
      if (startX === null) return;
      var dx = event.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 50) show(dx < 0 ? index + 1 : index - 1);
      startX = null;
    });
  }

  /* ---------- Start ---------- */
  applyContactConfig();
  initStats();
  initMenu();
  initFloatingCta();
  document.querySelectorAll("form[data-inquiry-form]").forEach(initForm);
  loadUploadedPhotos();
  initLightbox();
})();
