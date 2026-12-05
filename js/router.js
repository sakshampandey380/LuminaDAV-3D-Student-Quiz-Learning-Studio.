/**
 * Client-Side Hash Router Supporting All 15 Application Pages
 * Resilient on both direct local file:// opening and Vercel https:// hosting.
 */
(function (Lumina) {
  'use strict';

  const PUBLIC_ROUTES = new Set(['welcome', 'signup', 'login', 'demo', 'contact']);

  const ROUTE_TITLES = {
    welcome: 'Welcome • Qwise 3D Learning Studio',
    signup: 'Create Student ID • Qwise 3D',
    login: 'Student Login • Qwise 3D',
    demo: 'Instant Demo • Qwise 3D',
    dashboard: 'Student Dashboard • Qwise 3D',
    classes: 'Select Class (2–12) • Qwise 3D',
    subjects: 'Select Subject • Qwise 3D',
    challenge: '15-Question Mixed Subject Challenge • Qwise 3D',
    chapters: 'Select Chapter • Qwise 3D',
    instructions: 'Quiz Setup • Qwise 3D',
    quiz: 'Live 3D Quiz • Qwise 3D',
    results: 'Quiz Results & Certificate • Qwise 3D',
    review: 'Answer Review • Qwise 3D',
    history: 'Quiz History & Progress • Qwise 3D',
    certificates: 'My Certificates • Qwise 3D',
    achievements: 'Achievements & XP • Qwise 3D',
    feedback: 'Feedback & Achievements • Qwise 3D',
    profile: '3D Student ID & Profile • Qwise 3D',
    contact: 'Contact Us • Qwise 3D',
    settings: 'Settings & Visual Themes • Qwise 3D'
  };

  class Router {
    constructor({ onRoute }) {
      this.onRoute = onRoute;
      this.currentRoute = 'welcome';
      this.currentParams = {};

      window.addEventListener('hashchange', () => this.handleHashChange());
    }

    parseHash() {
      const raw = window.location.hash.replace(/^#\/?/, '');
      if (!raw) return { route: 'welcome', params: {} };

      const [routePart, queryString] = raw.split('?');
      const route = ROUTE_TITLES[routePart] ? routePart : 'welcome';
      const params = {};
      if (queryString) {
        const sp = new URLSearchParams(queryString);
        for (const [k, v] of sp.entries()) {
          params[k] = v;
        }
      }
      return { route, params };
    }

    navigate(route, params = {}, replace = false) {
      const targetRoute = ROUTE_TITLES[route] ? route : 'welcome';
      const sp = new URLSearchParams();
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '') {
          sp.set(k, String(v));
        }
      });
      const qs = sp.toString();
      const nextHash = `#${targetRoute}${qs ? `?${qs}` : ''}`;

      if (window.location.hash === nextHash) {
        this.handleHashChange();
        return;
      }

      if (replace) {
        try {
          window.history.replaceState(null, '', nextHash);
          this.handleHashChange();
        } catch {
          window.location.hash = nextHash;
        }
      } else {
        window.location.hash = nextHash;
      }
    }

    handleHashChange() {
      const { route, params } = this.parseHash();
      this.currentRoute = route;
      this.currentParams = params;
      document.title = ROUTE_TITLES[route] || 'Qwise 3D Quiz Studio';
      window.scrollTo({ top: 0, behavior: 'auto' });
      this.onRoute(route, params);
    }

    start() {
      this.handleHashChange();
    }
  }

  Object.assign(Lumina, {
    PUBLIC_ROUTES,
    ROUTE_TITLES,
    Router
  });
})((window.Lumina = window.Lumina || {}));
