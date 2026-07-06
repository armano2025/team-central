/* ============================================================
   layout.js — הזרקת header/footer משותפים לכל דף
   שימוש בדף:
     <div data-layout="header" data-audience="student|teacher|admin"></div>
     ...תוכן הדף...
     <div data-layout="footer"></div>
   הקובץ מטפל גם במצב כהה (localStorage 'dark-mode') ובכפתור שיתוף.
   אין תלות חיצונית (אייקונים כ-SVG מוטמע, ללא feather/unpkg).
   ============================================================ */
(function () {
  'use strict';

  /* ---------- מצב כהה: החלה מוקדמת למניעת הבזק ---------- */
  if (localStorage.getItem('dark-mode') === '1') {
    document.documentElement.classList.add('dark-mode');
  }

  /* ---------- אייקוני SVG (תת-קבוצה של feather, מוטמע) ---------- */
  var ICONS = {
    moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
    sun: '<circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>',
    share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>',
    logo: '<path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>'
  };
  function icon(name) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[name] + '</svg>';
  }

  /* ---------- ניווט לפי קהל יעד ---------- */
  var NAV = {
    student: [
      { href: 'index.html', label: 'בית' },
      { href: 'ai-tools.html', label: 'כלי AI' },
      { href: 'zoom-invite.html', label: 'זימון זום' }
    ],
    teacher: [
      { href: 'index.html', label: 'בית' },
      { href: 'teachers.html', label: 'צוות הוראה' },
      { href: 'math.html', label: 'מתמטיקה' }
    ],
    admin: [
      { href: 'index.html', label: 'בית' },
      { href: 'admin.html', label: 'אדמין' },
      { href: 'houston-dashboard.html', label: 'יוסטון' },
      { href: 'tasks/tasks.html', label: 'משימות' }
    ]
  };

  /* דפים בתת-תיקייה (tasks/) צריכים קידומת נתיב יחסית */
  function pathPrefix() {
    var depth = location.pathname.split('/').filter(Boolean).length - 1;
    if (location.pathname.endsWith('/')) depth += 1;
    return depth > 0 ? new Array(depth + 1).join('../') : '';
  }

  function currentFile() {
    var parts = location.pathname.split('/').filter(Boolean);
    return parts.length ? parts[parts.length - 1] : 'index.html';
  }

  /* ---------- בניית Header ---------- */
  function buildHeader(host) {
    var audience = host.getAttribute('data-audience') || 'student';
    var links = NAV[audience] || NAV.student;
    var prefix = pathPrefix();
    var current = currentFile();

    var nav = links.map(function (l) {
      var isCurrent = l.href.split('/').pop() === current;
      return '<a href="' + prefix + l.href + '"' +
        (isCurrent ? ' aria-current="page"' : '') + '>' + l.label + '</a>';
    }).join('');

    host.outerHTML =
      '<header class="site-header">' +
        '<div class="site-header__inner">' +
          '<a class="site-header__brand" href="' + prefix + 'index.html">' +
            icon('logo') + '<span>צוות בראונשטיין</span>' +
          '</a>' +
          '<nav class="site-header__nav" aria-label="ניווט ראשי">' + nav + '</nav>' +
          '<div class="site-header__actions">' +
            '<button type="button" class="icon-btn" id="tc-share" aria-label="שיתוף הדף">' + icon('share') + '</button>' +
            '<button type="button" class="icon-btn" id="tc-dark" aria-label="החלפת מצב כהה" aria-pressed="' +
              (document.documentElement.classList.contains('dark-mode') ? 'true' : 'false') + '">' +
              icon(document.documentElement.classList.contains('dark-mode') ? 'sun' : 'moon') +
            '</button>' +
          '</div>' +
        '</div>' +
      '</header>';
  }

  /* ---------- בניית Footer ---------- */
  function buildFooter(host) {
    var year = new Date().getFullYear();
    host.outerHTML =
      '<footer class="site-footer">' +
        '<p>© ' + year + ' צוות בראונשטיין · מרכז למידה משמעותית</p>' +
      '</footer>';
  }

  /* ---------- חיווט פעולות ---------- */
  function wireActions() {
    var darkBtn = document.getElementById('tc-dark');
    if (darkBtn) {
      darkBtn.addEventListener('click', function () {
        var isDark = document.documentElement.classList.toggle('dark-mode');
        if (isDark) localStorage.setItem('dark-mode', '1');
        else localStorage.removeItem('dark-mode');
        darkBtn.setAttribute('aria-pressed', isDark ? 'true' : 'false');
        darkBtn.innerHTML = icon(isDark ? 'sun' : 'moon');
      });
    }

    var shareBtn = document.getElementById('tc-share');
    if (shareBtn) {
      shareBtn.addEventListener('click', function () {
        if (navigator.share) {
          navigator.share({
            title: document.title,
            url: location.href
          }).catch(function () {});
        } else if (navigator.clipboard) {
          navigator.clipboard.writeText(location.href).then(function () {
            alert('הקישור הועתק ללוח');
          });
        } else {
          alert('שיתוף אינו נתמך בדפדפן זה. ניתן להעתיק את הכתובת משורת הכתובת.');
        }
      });
    }
  }

  /* ---------- אתחול ---------- */
  function init() {
    var headerHost = document.querySelector('[data-layout="header"]');
    var footerHost = document.querySelector('[data-layout="footer"]');
    if (headerHost) buildHeader(headerHost);
    if (footerHost) buildFooter(footerHost);
    wireActions();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
