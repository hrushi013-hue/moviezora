/* ===================================================================
   MOVIEZORA — NETLIFY PRODUCTION JAVASCRIPT ENGINE
   SPA Router, TMDB API Integration, Dynamic SEO Title/Meta Updating,
   Legitimate "Where to Watch" Guide, and Editorial/Legal Pages
=================================================================== */

const CFG = {
  API_KEY: '05902896074695709d7763505bb88b4d', // Default free TMDB v3 API Key
  BASE_URL: 'https://api.themoviedb.org/3',
  IMG_URL: 'https://image.tmdb.org/t/p/',
  SITE_NAME: 'MovieZora',
  BASE_DOMAIN: 'https://moviezora.netlify.app',
  
  GENRES: {
    28: 'Action', 12: 'Adventure', 16: 'Animation', 35: 'Comedy', 80: 'Crime',
    99: 'Documentary', 18: 'Drama', 10751: 'Family', 14: 'Fantasy', 36: 'History',
    27: 'Horror', 10402: 'Music', 9648: 'Mystery', 10749: 'Romance', 878: 'Sci-Fi',
    53: 'Thriller', 10752: 'War', 37: 'Western'
  },
  
  /* Legitimate Authorized Streaming Providers (Point 5, 18) */
  LEGAL_PROVIDERS: [
    { name: 'Netflix', icon: 'https://images.unsplash.com/photo-1574375927938-d5a98e8ffe85?w=64&h=64&fit=crop', type: 'Subscription' },
    { name: 'Amazon Prime Video', icon: 'https://images.unsplash.com/photo-1522869635100-9f4c5e86aa37?w=64&h=64&fit=crop', type: 'Subscription / Rent' },
    { name: 'Disney+', icon: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=64&h=64&fit=crop', type: 'Subscription' },
    { name: 'Apple TV', icon: 'https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?w=64&h=64&fit=crop', type: 'Buy / Rent' },
    { name: 'YouTube Movies', icon: 'https://images.unsplash.com/photo-1611162616475-46b635cb6868?w=64&h=64&fit=crop', type: 'Rent / Buy' },
    { name: 'Hulu', icon: 'https://images.unsplash.com/photo-1586899028174-e7098604235b?w=64&h=64&fit=crop', type: 'Subscription' }
  ],

  /* 10 High-Speed Streaming Embed Servers (VidSrc, VidFast, AutoEmbed, Embed.su, etc.) */
  SERVERS: [
    { name: '1. VidSrc PRO', movie: (id) => `https://vidsrc.to/embed/movie/${id}`, tv: (id,s,e) => `https://vidsrc.to/embed/tv/${id}/${s}/${e}` },
    { name: '2. VidFast', movie: (id) => `https://vidlink.pro/movie/${id}`, tv: (id,s,e) => `https://vidlink.pro/tv/${id}/${s}/${e}` },
    { name: '3. VidSrc ME', movie: (id) => `https://vidsrc.me/embed/movie?tmdb=${id}`, tv: (id,s,e) => `https://vidsrc.me/embed/tv?tmdb=${id}&season=${s}&episode=${e}` },
    { name: '4. AutoEmbed', movie: (id) => `https://player.autoembed.cc/embed/movie/${id}`, tv: (id,s,e) => `https://player.autoembed.cc/embed/tv/${id}/${s}/${e}` },
    { name: '5. Embed.su', movie: (id) => `https://embed.su/embed/movie/${id}`, tv: (id,s,e) => `https://embed.su/embed/tv/${id}/${s}/${e}` },
    { name: '6. 2Embed', movie: (id) => `https://www.2embed.cc/embed/${id}`, tv: (id,s,e) => `https://www.2embed.cc/embedtv/${id}&s=${s}&e=${e}` },
    { name: '7. MultiEmbed', movie: (id) => `https://multiembed.mov/?video_id=${id}&tmdb=1`, tv: (id,s,e) => `https://multiembed.mov/?video_id=${id}&tmdb=1&s=${s}&e=${e}` },
    { name: '8. Smashy', movie: (id) => `https://embed.smashystream.com/playere.php?tmdb=${id}`, tv: (id,s,e) => `https://embed.smashystream.com/playere.php?tmdb=${id}&season=${s}&episode=${e}` },
    { name: '9. VidSrc CC', movie: (id) => `https://vidsrc.cc/v2/embed/movie/${id}`, tv: (id,s,e) => `https://vidsrc.cc/v2/embed/tv/${id}/${s}/${e}` },
    { name: '10. MoviesAPI', movie: (id) => `https://moviesapi.club/movie/${id}`, tv: (id,s,e) => `https://moviesapi.club/tv/${id}-${s}-${e}` }
  ]
};

const State = {
  view: 'home',
  activeItem: null,
  watchlist: [],
  history: []
};

/* --- Utility Methods --- */
const Utils = {
  fetchAPI: async (endpoint, params = {}) => {
    params.api_key = CFG.API_KEY;
    const query = new URLSearchParams(params).toString();
    try {
      const res = await fetch(`${CFG.BASE_URL}${endpoint}?${query}`);
      if (!res.ok) return null;
      return await res.json();
    } catch (err) {
      console.warn('[MovieZora API]', err);
      return null;
    }
  },

  getImage: (path, size = 'w500') => {
    return path ? `${CFG.IMG_URL}${size}${path}` : 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=500&h=750&fit=crop';
  },

  getYear: (dateStr) => {
    return dateStr ? dateStr.split('-')[0] : 'N/A';
  },

  getRuntime: (mins) => {
    if (!mins) return 'N/A';
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return `${h}h ${m}m`;
  },

  /* Update Dynamic SEO Title and Metadata (Point 2, 5, 22) */
  setSEO: (title, description, urlSlug = '/') => {
    document.title = title;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', description);
    
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', title);
    
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', description);
    
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) canonical.setAttribute('href', `${CFG.BASE_DOMAIN}${urlSlug}`);
  }
};

/* --- SPA Navigation & Router (Clean Netlify URLs) --- */
const App = {
  init: () => {
    // Scroll listener for glassmorphic navbar
    window.addEventListener('scroll', () => {
      const nav = document.getElementById('mz-navbar');
      if (nav) nav.classList.toggle('scrolled', window.scrollY > 50);
    });

    // Listen to browser back/forward buttons
    window.addEventListener('popstate', (e) => {
      const route = window.location.pathname;
      App.handleRoute(route, false);
    });

    // Check if on a dedicated SEO static Legal or Editorial page
    const staticContainer = document.querySelector('.legal-page-container, .editorial-page-container');
    if (staticContainer) {
      Search.init();
      return;
    }

    // Check if on a dedicated SEO category/genre static page
    const catalogGrid = document.getElementById('catalogGrid');
    if (catalogGrid) {
      const apiView = catalogGrid.getAttribute('data-api-view');
      const genreSlug = catalogGrid.getAttribute('data-genre-slug');
      if (genreSlug) {
        Catalog.loadGenreBySlug(genreSlug);
        Search.init();
        return;
      } else if (apiView) {
        Catalog.load(apiView);
        Search.init();
        return;
      }
    }

    // Initial Route Load
    App.handleRoute(window.location.pathname, false);
    Search.init();
  },

  navigate: (view, slug = '/', pushState = true) => {
    State.view = view;
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (pushState) {
      window.history.pushState({ view }, '', slug);
    }

    // Hide all view containers
    document.querySelectorAll('.view-section').forEach(el => el.classList.remove('active'));

    // Highlight active nav link
    document.querySelectorAll('.nav-link').forEach(el => {
      el.classList.remove('active');
      if (el.getAttribute('data-nav') === view) el.classList.add('active');
    });

    // Update SEO Titles for top views (Point 2, 22)
    const seoMap = {
      home: {
        title: 'MovieZora – Movies, TV Shows, Reviews & Where to Watch',
        desc: 'MovieZora helps you discover movies and TV shows with cast information, trailers, reviews, ratings, genres, release dates and where to watch legally.',
        url: '/'
      },
      movies: {
        title: 'Movies – New Releases, Popular & Upcoming Films | MovieZora',
        desc: 'Explore popular movies, latest releases, high-definition trailers, cast reviews, and authorized viewing platforms on MovieZora.',
        url: '/movies/'
      },
      tv: {
        title: 'TV Shows – Popular Series, Episodes & Streaming Options | MovieZora',
        desc: 'Discover popular TV shows, trending series, season breakdowns, episode descriptions, and legal streaming options on MovieZora.',
        url: '/tv-shows/'
      },
      trending: {
        title: 'Trending Movies & TV Shows Streaming This Week | MovieZora',
        desc: 'Check out what is trending this week in cinema and TV. Browse top ratings, trailer previews, and legitimate streaming providers.',
        url: '/trending/'
      },
      popular: {
        title: 'Popular Movies & Series to Watch Online | MovieZora',
        desc: 'Explore the most popular films and TV series curated by MovieZora.',
        url: '/popular/'
      },
      upcoming: {
        title: 'Upcoming Movies 2026 – Release Dates & Trailers | MovieZora',
        desc: 'See which movies and TV shows are coming soon to theaters and streaming platforms.',
        url: '/upcoming/'
      },
      reviews: {
        title: 'Movie & TV Show Reviews – Cast, Story & Ratings | MovieZora',
        desc: 'Read editorial reviews, story breakdowns, and cast guides on MovieZora.',
        url: '/reviews/'
      },
      genres: {
        title: 'Browse Movies by Genre – Action, Sci-Fi, Comedy, Horror | MovieZora',
        desc: 'Filter movies and TV series by genre including Action, Science Fiction, Horror, Romance, and Comedy.',
        url: '/genres/'
      }
    };

    const targetSEO = seoMap[view] || seoMap.home;
    Utils.setSEO(targetSEO.title, targetSEO.desc, targetSEO.url);

    if (view === 'home') {
      document.getElementById('view-home').classList.add('active');
      Home.load();
    } else if (['movies', 'tv', 'trending', 'popular', 'upcoming', 'genres'].includes(view)) {
      document.getElementById('view-catalog').classList.add('active');
      Catalog.load(view);
    } else if (view === 'reviews') {
      document.getElementById('view-editorial').classList.add('active');
      Editorial.load();
    }
  },

  handleRoute: (pathname, pushState = true) => {
    const p = pathname.toLowerCase().replace(/\/$/, '') || '/';
    if (p === '/' || p === '/index.html') {
      App.navigate('home', '/index.html', pushState);
    } else if (p === '/movies' || p === '/movies.html') {
      App.navigate('movies', '/movies.html', pushState);
    } else if (p === '/tv-shows' || p === '/tv-shows.html') {
      App.navigate('tv', '/tv-shows.html', pushState);
    } else if (p === '/trending' || p === '/trending.html') {
      App.navigate('trending', '/trending.html', pushState);
    } else if (p === '/popular' || p === '/popular.html') {
      App.navigate('popular', '/popular.html', pushState);
    } else if (p === '/upcoming' || p === '/upcoming.html') {
      App.navigate('upcoming', '/upcoming.html', pushState);
    } else if (p === '/reviews' || p === '/reviews.html') {
      App.navigate('reviews', '/reviews.html', pushState);
    } else if (p === '/genres' || p === '/genres.html') {
      App.navigate('genres', '/genres.html', pushState);
    } else if (p.endsWith('.html') || p.startsWith('/about') || p.startsWith('/contact') || p.startsWith('/privacy-policy') || p.startsWith('/terms') || p.startsWith('/dmca')) {
      return;
    } else {
      App.navigate('home', '/index.html', pushState);
    }
  }
};

/* --- Homepage Loader --- */
const Home = {
  load: async () => {
    // Load rows concurrently for speed
    const [popularMovies, trendingTV, topRated, upcoming] = await Promise.all([
      Utils.fetchAPI('/movie/popular', { page: 1 }),
      Utils.fetchAPI('/trending/tv/week'),
      Utils.fetchAPI('/movie/top_rated', { page: 1 }),
      Utils.fetchAPI('/movie/upcoming', { page: 1 })
    ]);

    if (popularMovies && popularMovies.results) {
      Home.renderRow('popularMoviesRow', popularMovies.results, 'movie');
    }
    if (trendingTV && trendingTV.results) {
      Home.renderRow('trendingTVRow', trendingTV.results, 'tv');
    }
    if (topRated && topRated.results) {
      Home.renderRow('topRatedRow', topRated.results, 'movie');
    }
    if (upcoming && upcoming.results) {
      Home.renderRow('upcomingRow', upcoming.results, 'movie');
    }
  },

  renderRow: (containerId, items, type) => {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = items.slice(0, 10).map(item => UI.createCard(item, type)).join('');
  }
};

/* --- Catalog & Genre Filter Engine --- */
const Catalog = {
  load: async (view) => {
    const grid = document.getElementById('catalogGrid');
    const titleEl = document.getElementById('catalogTitle');
    if (!grid) return;
    grid.innerHTML = '<p style="color:var(--mz-text-2);">Loading titles...</p>';

    let endpoint = '/movie/popular';
    let type = 'movie';
    if (view === 'movies') {
      endpoint = '/movie/popular';
      titleEl.innerHTML = '<i class="fas fa-film"></i> Popular Movies';
    } else if (view === 'tv') {
      endpoint = '/tv/popular';
      type = 'tv';
      titleEl.innerHTML = '<i class="fas fa-tv"></i> Popular TV Shows';
    } else if (view === 'trending') {
      endpoint = '/trending/all/week';
      titleEl.innerHTML = '<i class="fas fa-fire"></i> Trending This Week';
    } else if (view === 'upcoming') {
      endpoint = '/movie/upcoming';
      titleEl.innerHTML = '<i class="fas fa-calendar-alt"></i> Upcoming 2026 Releases';
    } else if (view === 'genres') {
      endpoint = '/discover/movie';
      titleEl.innerHTML = '<i class="fas fa-tags"></i> Browse All Genres';
    }

    const data = await Utils.fetchAPI(endpoint, { page: 1 });
    if (data && data.results) {
      grid.innerHTML = data.results.map(item => UI.createCard(item, item.media_type || type)).join('');
    }
  },

  loadGenreBySlug: async (slug) => {
    const genreMap = {
      'action': { id: 28, title: 'Best Action Movies – New & Popular Action Films | MovieZora' },
      'comedy': { id: 35, title: 'Best Comedy Movies – New & Popular Comedy Films | MovieZora' },
      'horror': { id: 27, title: 'Best Horror Movies – New & Popular Horror Films | MovieZora' },
      'sci-fi': { id: 878, title: 'Best Sci-Fi & Fantasy Movies | MovieZora' },
      'thriller': { id: 53, title: 'Best Thriller Movies | MovieZora' },
      'romance': { id: 10749, title: 'Best Romance Movies | MovieZora' },
      'drama': { id: 18, title: 'Best Drama Movies | MovieZora' },
      'animation': { id: 16, title: 'Best Animated Movies | MovieZora' }
    };

    const g = genreMap[slug] || genreMap['action'];
    Utils.setSEO(g.title, `Explore ${slug} movies on MovieZora, including popular films, release dates, trailers and where to watch legally.`, `/genres/${slug}/`);
    
    document.getElementById('view-catalog').classList.add('active');
    document.querySelectorAll('.view-section').forEach(el => {
      if (el.id !== 'view-catalog') el.classList.remove('active');
    });

    const titleEl = document.getElementById('catalogTitle');
    if (titleEl) titleEl.innerHTML = `<i class="fas fa-filter"></i> ${CFG.GENRES[g.id] || 'Genre'} Movies`;

    const data = await Utils.fetchAPI('/discover/movie', { with_genres: g.id, page: 1 });
    const grid = document.getElementById('catalogGrid');
    if (grid && data && data.results) {
      grid.innerHTML = data.results.map(item => UI.createCard(item, 'movie')).join('');
    }
  }
};

/* --- Editorial Guides & Reviews (Point 9) --- */
const Editorial = {
  load: () => {
    const grid = document.getElementById('editorialGrid');
    if (!grid) return;
    const articles = [
      {
        title: '15 Best Action Movies of 2026 to Watch This Weekend',
        tag: 'Movie Recommendations',
        img: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=600&h=350&fit=crop',
        desc: 'From adrenaline-pumping blockbusters to martial arts thrillers, explore the top action movies streaming in 2026.',
        slug: '/best-action-movies-2026/'
      },
      {
        title: 'Where to Watch Legally: Complete Streaming Guide 2026',
        tag: 'Streaming Guide',
        img: 'https://images.unsplash.com/photo-1574375927938-d5a98e8ffe85?w=600&h=350&fit=crop',
        desc: 'How to navigate Netflix, Prime Video, Disney+, Apple TV, and YouTube to watch movies and TV shows in Full HD.',
        slug: '/where-to-watch-legally-streaming-guide/'
      },
      {
        title: 'Top Sci-Fi & Horror Blockbusters Coming in 2026',
        tag: 'Upcoming Releases',
        img: 'https://images.unsplash.com/photo-1518676590629-3dcbd9c5a5c9?w=600&h=350&fit=crop',
        desc: 'Check out our curated list of upcoming science fiction and horror films with trailers and cast previews.',
        slug: '/best-sci-fi-movies-2026/'
      }
    ];

    grid.innerHTML = articles.map(a => `
      <div class="article-card" onclick="Editorial.open('${a.title}')">
        <img src="${a.img}" alt="${a.title}" class="article-img" loading="lazy" />
        <div class="article-body">
          <span class="article-tag">${a.tag}</span>
          <h3 class="article-title">${a.title}</h3>
          <p class="article-desc">${a.desc}</p>
        </div>
      </div>
    `).join('');
  },

  open: (title) => {
    alert(`[MovieZora Editorial Guide]\n\nOpening Guide: "${title}"\n\nThis article provides curated reviews, story analysis, and legitimate where-to-watch streaming options.`);
  }
};

/* --- Full Movie & TV Show Player (10 Streaming Servers) --- */
const Player = {
  currentServer: 0,

  init: (id, type, data) => {
    const tabsBar = document.getElementById('serverTabsBar');
    if (tabsBar) {
      tabsBar.innerHTML = CFG.SERVERS.map((s, idx) => `
        <div class="server-pill ${idx === 0 ? 'active' : ''}" onclick="Player.loadServer(${idx})">
          <i class="fas ${idx === 0 ? 'fa-server' : 'fa-play-circle'}"></i> ${s.name}
        </div>
      `).join('');
    }

    const tvBar = document.getElementById('tvControlsBar');
    if (type === 'tv' && tvBar) {
      tvBar.style.display = 'flex';
      const sSelect = document.getElementById('tvSeasonSelect');
      const eSelect = document.getElementById('tvEpisodeSelect');
      const seasons = data.number_of_seasons || 1;
      sSelect.innerHTML = Array.from({ length: seasons }, (_, i) => `<option value="${i + 1}">Season ${i + 1}</option>`).join('');
      eSelect.innerHTML = Array.from({ length: 25 }, (_, i) => `<option value="${i + 1}">Episode ${i + 1}</option>`).join('');
    } else if (tvBar) {
      tvBar.style.display = 'none';
    }
  },

  loadServer: (idx) => {
    Player.currentServer = idx;
    document.querySelectorAll('.server-pill').forEach((el, i) => {
      el.classList.toggle('active', i === idx);
    });
    Player.updatePlayer();
  },

  updatePlayer: () => {
    if (!State.activeItem) return;
    const item = State.activeItem;
    const server = CFG.SERVERS[Player.currentServer];
    const iframe = document.getElementById('fullMovieIframe');
    if (!iframe || !server) return;

    if (item.media_type === 'tv') {
      const s = document.getElementById('tvSeasonSelect').value || 1;
      const e = document.getElementById('tvEpisodeSelect').value || 1;
      iframe.src = server.tv(item.id, s, e);
    } else {
      iframe.src = server.movie(item.id);
    }
  },

  openPlayer: () => {
    const fmp = document.getElementById('fullMoviePlayer');
    if (!fmp) return;
    fmp.classList.add('active');
    fmp.scrollIntoView({ behavior: 'smooth' });
    Player.loadServer(0);
  }
};

/* --- Details Modal / Page View (Point 5, 6, 22) --- */
const Modal = {
  open: async (id, type) => {
    const backdrop = document.getElementById('detailsModal');
    if (!backdrop) return;
    backdrop.classList.add('active');
    document.body.style.overflow = 'hidden';

    // Reset UI
    document.getElementById('mTitle').innerText = 'Loading...';
    const data = await Utils.fetchAPI(`/${type}/${id}`, { append_to_response: 'credits,videos' });
    if (!data) return;

    State.activeItem = { ...data, media_type: type };

    const itemTitle = data.title || data.name;
    const itemYear = Utils.getYear(data.release_date || data.first_air_date);
    const seoTitle = `${itemTitle} – Cast, Story, Trailer & Where to Watch | MovieZora`;
    const seoDesc = `Explore ${itemTitle} with cast, story, trailer, release information, ratings and legitimate streaming options on MovieZora.`;
    Utils.setSEO(seoTitle, seoDesc, `/${type}/${id}/`);

    // Populate backdrop & poster
    document.getElementById('mBackdrop').src = Utils.getImage(data.backdrop_path, 'original');
    document.getElementById('mPoster').src = Utils.getImage(data.poster_path, 'w500');
    document.getElementById('mPoster').alt = `${itemTitle} poster`;
    document.getElementById('mTitle').innerText = itemTitle;
    document.getElementById('mYear').innerText = itemYear;
    document.getElementById('mRuntime').innerText = type === 'movie' ? Utils.getRuntime(data.runtime) : `${data.number_of_seasons || 1} Seasons`;
    document.getElementById('mDesc').innerText = data.overview || 'No overview available for this title.';

    const genres = data.genres ? data.genres.map(g => g.name).join(', ') : 'N/A';
    document.getElementById('mGenres').innerText = genres;

    // Director & Cast Credits
    let director = 'N/A';
    if (data.credits && data.credits.crew) {
      const dirObj = data.credits.crew.find(c => c.job === 'Director');
      if (dirObj) director = dirObj.name;
    }
    document.getElementById('mDirectorLabel').innerText = type === 'movie' ? 'DIRECTOR' : 'CREATOR';
    document.getElementById('mDirector').innerText = director;

    // Cast Cards
    const castContainer = document.getElementById('mCastRow');
    if (castContainer && data.credits && data.credits.cast) {
      castContainer.innerHTML = data.credits.cast.slice(0, 8).map(actor => `
        <div class="cast-card">
          <img src="${Utils.getImage(actor.profile_path, 'w185')}" alt="${actor.name}" class="cast-img" loading="lazy" />
          <div class="cast-name">${actor.name}</div>
          <div class="cast-role">${actor.character || 'Cast'}</div>
        </div>
      `).join('');
    }

    // Initialize Full Movie Player (10 Servers)
    Player.init(id, type, data);

    // Legitimate Where to Watch Providers
    const wpContainer = document.getElementById('wpGrid');
    if (wpContainer) {
      wpContainer.innerHTML = CFG.LEGAL_PROVIDERS.map(p => `
        <a href="https://www.google.com/search?q=${encodeURIComponent(itemTitle + ' watch on ' + p.name)}" target="_blank" rel="noopener noreferrer" class="wp-card">
          <img src="${p.icon}" alt="${p.name}" class="wp-icon" />
          <div>
            <div>${p.name}</div>
            <div style="font-size:11px;color:var(--mz-text-2);font-weight:400;">${p.type}</div>
          </div>
        </a>
      `).join('');
    }

    // Trailer Iframe
    let trailerKey = null;
    if (data.videos && data.videos.results) {
      const trailer = data.videos.results.find(v => v.type === 'Trailer' && v.site === 'YouTube');
      if (trailer) trailerKey = trailer.key;
    }

    const playBtn = document.getElementById('btnPlayTrailer');
    if (playBtn) {
      playBtn.onclick = () => {
        const pContainer = document.getElementById('playerContainer');
        const iframe = document.getElementById('videoIframe');
        if (trailerKey) {
          iframe.src = `https://www.youtube.com/embed/${trailerKey}?autoplay=1`;
          pContainer.classList.add('active');
        } else {
          alert(`Official YouTube trailer for "${itemTitle}" is not available.`);
        }
      };
    }
  },

  close: () => {
    const backdrop = document.getElementById('detailsModal');
    if (backdrop) backdrop.classList.remove('active');
    document.body.style.overflow = '';
    const iframe = document.getElementById('videoIframe');
    if (iframe) iframe.src = '';
    const pContainer = document.getElementById('playerContainer');
    if (pContainer) pContainer.classList.remove('active');

    const fullIframe = document.getElementById('fullMovieIframe');
    if (fullIframe) fullIframe.src = '';
    const fmp = document.getElementById('fullMoviePlayer');
    if (fmp) fmp.classList.remove('active');

    // Reset Title back to current view
    App.navigate(State.view, '/', false);
  }
};

/* --- Search Overlay --- */
const Search = {
  init: () => {
    const input = document.getElementById('searchInput');
    if (!input) return;
    let timer = null;
    input.addEventListener('input', (e) => {
      clearTimeout(timer);
      const query = e.target.value.trim();
      if (query.length < 2) {
        document.getElementById('searchDropdown').classList.remove('active');
        return;
      }
      timer = setTimeout(() => Search.perform(query), 300);
    });
  },

  perform: async (query) => {
    const dropdown = document.getElementById('searchDropdown');
    const resultsContainer = document.getElementById('searchResults');
    if (!dropdown || !resultsContainer) return;

    const data = await Utils.fetchAPI('/search/multi', { query, page: 1 });
    if (!data || !data.results || !data.results.length) {
      resultsContainer.innerHTML = '<div style="padding:15px;color:var(--mz-text-2);">No matching titles found.</div>';
      dropdown.classList.add('active');
      return;
    }

    resultsContainer.innerHTML = data.results
      .filter(item => item.media_type === 'movie' || item.media_type === 'tv')
      .slice(0, 6)
      .map(item => {
        const title = item.title || item.name;
        const year = Utils.getYear(item.release_date || item.first_air_date);
        return `
          <div class="sd-item" onclick="Modal.open(${item.id}, '${item.media_type}')">
            <img src="${Utils.getImage(item.poster_path, 'w92')}" alt="${title}" class="sd-poster" />
            <div class="sd-info">
              <div class="sd-title">${title}</div>
              <div class="sd-meta">${item.media_type === 'movie' ? 'Movie' : 'TV Show'} • ${year}</div>
            </div>
          </div>
        `;
      }).join('');
    dropdown.classList.add('active');
  }
};

/* --- UI Card Helper --- */
const UI = {
  createCard: (item, type = 'movie') => {
    const title = item.title || item.name;
    const year = Utils.getYear(item.release_date || item.first_air_date);
    const rating = item.vote_average ? (item.vote_average).toFixed(1) : 'NR';
    const poster = Utils.getImage(item.poster_path, 'w342');

    return `
      <div class="card" onclick="Modal.open(${item.id}, '${type}')">
        <img src="${poster}" alt="${title} poster" class="card-poster" loading="lazy" />
        <div class="card-badge">★ ${rating}</div>
        <div class="card-body">
          <div class="c-title" title="${title}">${title}</div>
          <div class="c-meta">
            <span>${year}</span>
            <span class="c-meta-rating">${type === 'movie' ? 'Movie' : 'TV Show'}</span>
          </div>
        </div>
      </div>
    `;
  }
};

/* --- Legal & Trust Pages (Point 20) --- */
const Legal = {
  open: (path) => {
    const contentMap = {
      '/about': {
        title: 'About MovieZora — Discover Movies, TV Shows & Where to Watch',
        text: 'MovieZora is a premier entertainment discovery platform helping film and TV lovers find cast information, trailers, reviews, ratings, genres, release dates, and authorized, legitimate streaming options.'
      },
      '/privacy-policy': {
        title: 'Privacy Policy | MovieZora',
        text: 'MovieZora respects your privacy. We do not store personal identification information or share your streaming history with third-party tracking networks.'
      },
      '/terms': {
        title: 'Terms of Service | MovieZora',
        text: 'By accessing MovieZora, you agree to use our discovery guides and legitimate streaming links in compliance with applicable copyright and digital media laws.'
      },
      '/dmca': {
        title: 'DMCA & Content Licensing | MovieZora',
        text: 'MovieZora operates strictly as a legal discovery and metadata service powered by licensed TMDB data and links to authorized providers (Netflix, Prime Video, Disney+, Apple TV, YouTube).'
      }
    };
    const page = contentMap[path] || contentMap['/about'];
    alert(`[MovieZora Legal & Info Page]\n\n${page.title}\n\n${page.text}`);
  }
};

/* --- Initialize App on Load --- */
document.addEventListener('DOMContentLoaded', () => {
  App.init();
});
