// Keeps what is typed and pressed until the app runs (EarlyInputService). A form must not send itself before that:
// its fields would end up in the address. index.html loads this file before the page is drawn. It is not written into
// the page, because every byte there counts in each of the prerendered pages.
(function () {
  var early = window.__faEarlyInput = { fields: [], press: null, live: [], stop: stop };
  function waits(node) { return !early.live.some(function (part) { return part.contains(node); }); }
  function keep(entry) {
    early.fields = early.fields.filter(function (kept) { return kept.field !== entry.field; });
    early.fields.push(entry);
  }
  function onInput(event) {
    var field = event.target;
    if (waits(field)) keep({ field: field, value: field.value, checked: field.checked });
  }
  function onClick(event) {
    var target = event.target;
    var control = waits(target) && !target.closest('a[href]') && target.closest('button,[role=button],[role=tab],summary');
    early.press = null;
    if (!control) return;
    // The browser opens and closes a section by itself, and hydration sets it back.
    if (control.tagName === 'SUMMARY') keep({ field: control.parentElement, open: !control.parentElement.open });
    else early.press = { target: target, at: Date.now() };
  }
  function onSubmit(event) { if (waits(event.target)) event.preventDefault(); }
  function stop() {
    document.removeEventListener('input', onInput, true);
    document.removeEventListener('click', onClick, true);
    document.removeEventListener('submit', onSubmit, true);
  }
  document.addEventListener('input', onInput, true);
  document.addEventListener('click', onClick, true);
  document.addEventListener('submit', onSubmit, true);
})();
