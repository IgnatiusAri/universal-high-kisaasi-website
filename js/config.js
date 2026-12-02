/* ============================================================
   SITE SETTINGS: Universal High School Kisaasi
   ------------------------------------------------------------
   This is the ONE file to edit when the school's contact details
   change. Every page loads it, and js/main.js uses these values
   for the inquiry forms, the WhatsApp / call / email links and
   the floating "Inquire / Apply" button.

   After changing SITE_URL or SCHOOL_EMAIL, also run
       node scripts/apply-config.mjs
   to copy them into the HTML <head> tags, sitemap.xml and
   robots.txt (search engines and WhatsApp previews read those
   files directly and do not run JavaScript). See README.md.
   ============================================================ */

/* 1. School email: inquiries from the website forms are sent here.
      Use a real inbox the office checks every day. */
const SCHOOL_EMAIL = "REPLACE_WITH_SCHOOL_EMAIL@gmail.com";

/* 2. Main school number on WhatsApp, international format, digits
      only: no +, no spaces, no leading 0 (0779 638 544 -> 256779638544). */
const SCHOOL_WHATSAPP = "256779638544";

/* 3. Main school number for the "Call" buttons, with + and country code. */
const SCHOOL_PHONE = "+256779638544";

/* 3b. Admin number (calls and WhatsApp), digits only like line 2. */
const SCHOOL_ADMIN_NUMBER = "256706136528";

/* 4. Email form handler (free). FormSubmit.co sends every form
      submission to SCHOOL_EMAIL. The first submission triggers an
      activation email: open it and click "Activate Form" once.
      After activation, FormSubmit gives you a random string; you may
      paste "https://formsubmit.co/THAT_STRING" here instead so the
      email address is not visible in the page source. */
const FORMSUBMIT_ENDPOINT = "https://formsubmit.co/" + SCHOOL_EMAIL;

/* 4b. Optional alternative: Web3Forms (https://web3forms.com).
       Paste an access key here to use Web3Forms instead of FormSubmit.
       Leave it empty ("") to keep using FormSubmit. */
const WEB3FORMS_ACCESS_KEY = "";

/* 5. Live address of the website (GitHub Pages), no slash at the end.
      If the site moves to its own domain or to Netlify, change it here.
      Example: "https://universalhighkisaasi.netlify.app" */
const SITE_URL = "https://ignatiusari.github.io/universal-high-kisaasi-website";

/* 6. Instant WhatsApp alerts (free, via CallMeBot). Every inquiry sent
      from the website form is also delivered as a WhatsApp message to
      these phones. Each phone gets its own free key, once:
        1. Open https://www.callmebot.com/blog/free-api-whatsapp-messages/
           and save the CallMeBot number shown there in the phone's contacts
        2. From that phone, send it on WhatsApp:
           I allow callmebot to send me messages
        3. Paste the API key it replies with between the quotes below.
      A phone with an empty key ("") is skipped. */
const WHATSAPP_ALERTS = [
  { phone: "256779638544", apikey: "" },   // main office 0779 638 544
  { phone: "256706136528", apikey: "" }    // admin 0706 136 528
];

/* 7. Visitor statistics (free, via GoatCounter): anonymous counts of
      visits, pages, sources and button taps; no cookies, no personal
      data. Sign up at https://www.goatcounter.com and paste the code
      you chose (the "xxx" in xxx.goatcounter.com). Leave "" to turn off. */
const GOATCOUNTER_CODE = "";

/* Do not edit below this line: bundles the settings for js/main.js */
window.UHSK_CONFIG = Object.freeze({
  SCHOOL_EMAIL,
  SCHOOL_WHATSAPP,
  SCHOOL_PHONE,
  SCHOOL_ADMIN_NUMBER,
  FORMSUBMIT_ENDPOINT,
  WEB3FORMS_ACCESS_KEY,
  SITE_URL,
  WHATSAPP_ALERTS,
  GOATCOUNTER_CODE
});
