// Opens WhatsApp from old links to this page. The target comes from the page's data-wa attribute.
(function () {
  var to = document.documentElement.getAttribute('data-wa');
  if (to && /^https:\/\/wa\.me\//.test(to)) setTimeout(function () { location.replace(to); }, 500);
})();
