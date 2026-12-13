async function loadNav() {
    const response = await fetch('nav.html');
    const html = await response.text();
    document.body.insertAdjacentHTML('afterbegin', html);

    const header = document.getElementById('header');
    const navToggle = document.getElementById('navToggle');
    const nav = document.getElementById('nav');

    const syncHeaderBlur = () => {
      if (!header) return;
      const navOpen = nav?.classList.contains('open');
      header.classList.toggle('scrolled', navOpen || window.scrollY > 50);
    };

    if (header) {
      window.addEventListener('scroll', syncHeaderBlur);
    }

    if (navToggle && nav) {
      navToggle.addEventListener('click', () => {
        nav.classList.toggle('open');
        syncHeaderBlur();
      });

      nav.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
          nav.classList.remove('open');
          syncHeaderBlur();
        });
      });
    }
  }
