document.documentElement.classList.add('js');

document.addEventListener('DOMContentLoaded', function () {
  var header = document.querySelector('.site-header');
  var toggle = document.querySelector('.menu-toggle');

  // Solid header once the hero is scrolled past
  function onScroll() { header.classList.toggle('solid', window.scrollY > 40); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile menu
  function setNav(open) {
    header.classList.toggle('nav-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  toggle.addEventListener('click', function () { setNav(!header.classList.contains('nav-open')); });
  document.querySelectorAll('.site-nav a').forEach(function (a) {
    a.addEventListener('click', function () { setNav(false); });
  });

  // Menu filter tabs
  var tabs = document.querySelectorAll('.tabs [role="tab"]');
  var dishes = document.querySelectorAll('.dish');
  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      var f = tab.dataset.filter;
      tabs.forEach(function (t) { t.setAttribute('aria-selected', String(t === tab)); });
      dishes.forEach(function (d) { d.hidden = !(f === 'all' || d.dataset.cat === f); });
    });
  });

  // Reveal on scroll
  var revealables = document.querySelectorAll('.section-head, .about-grid > *, .dish, .visit-grid > *, .reserve-grid > *');
  revealables.forEach(function (el) { el.classList.add('reveal'); });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.1 });
    revealables.forEach(function (el, i) { el.style.transitionDelay = (i % 3) * 80 + 'ms'; io.observe(el); });
  } else {
    revealables.forEach(function (el) { el.classList.add('in'); });
  }

  // Reservation form
  var form = document.getElementById('reservation-form');
  var status = form.querySelector('.form-status');
  var date = form.querySelector('#date');
  var today = new Date();
  date.min = today.toISOString().slice(0, 10);

  function check(input) {
    var field = input.closest('.field');
    var msg = '';
    if (input.validity.valueMissing) msg = 'Please fill this in.';
    else if (input.validity.typeMismatch) msg = 'Please enter a valid email address.';
    else if (input.validity.rangeUnderflow) msg = 'Please choose today or a later date.';
    else if (input.id === 'date' && new Date(input.value + 'T00:00').getDay() === 1) msg = "We're closed on Mondays.";
    field.classList.toggle('invalid', !!msg);
    var err = field.querySelector('.error');
    if (err) err.textContent = msg;
    return !msg;
  }

  form.querySelectorAll('input, select').forEach(function (el) {
    el.addEventListener('blur', function () { if (el.value) check(el); });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var ok = true;
    form.querySelectorAll('input[required], select[required]').forEach(function (el) { ok = check(el) && ok; });
    if (!ok) { status.textContent = ''; form.querySelector('.invalid input, .invalid select').focus(); return; }
    var d = new Date(date.value + 'T00:00').toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' });
    var g = form.guests.value;
    status.textContent = 'Thanks, ' + form.name.value.split(' ')[0] + '. We have your request for ' + g + (g === '1' ? ' guest' : ' guests') + ' on ' + d + ' at ' + form.time.value + '.';
    form.reset();
  });

  document.getElementById('year').textContent = today.getFullYear();
});
