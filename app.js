const POKE_API = 'https://pokeapi.co/api/v2';
const STORAGE_KEYS = {
  captured: 'pokemon-spa-captured',
  theme: 'pokemon-spa-theme',
};

const TYPE_STYLES = {
  normal: { gradient: 'from-stone-400 to-stone-300', badge: 'bg-stone-200 text-stone-800 dark:bg-stone-700 dark:text-stone-100', border: 'border-stone-400', hp: 'bg-stone-400' },
  fire: { gradient: 'from-red-500 to-orange-500', badge: 'bg-red-100 text-red-900 dark:bg-red-900/70 dark:text-red-100', border: 'border-red-500', hp: 'bg-red-500' },
  water: { gradient: 'from-blue-500 to-cyan-400', badge: 'bg-blue-100 text-blue-900 dark:bg-blue-900/70 dark:text-blue-100', border: 'border-blue-500', hp: 'bg-cyan-500' },
  grass: { gradient: 'from-green-500 to-emerald-400', badge: 'bg-green-100 text-green-900 dark:bg-green-900/70 dark:text-green-100', border: 'border-green-500', hp: 'bg-emerald-500' },
  electric: { gradient: 'from-yellow-400 to-amber-300', badge: 'bg-yellow-100 text-yellow-900 dark:bg-yellow-900/70 dark:text-yellow-100', border: 'border-yellow-400', hp: 'bg-yellow-400' },
  ice: { gradient: 'from-cyan-300 to-sky-200', badge: 'bg-cyan-100 text-cyan-900 dark:bg-cyan-900/60 dark:text-cyan-100', border: 'border-cyan-400', hp: 'bg-cyan-400' },
  fighting: { gradient: 'from-orange-700 to-red-600', badge: 'bg-orange-100 text-orange-900 dark:bg-orange-900/70 dark:text-orange-100', border: 'border-orange-600', hp: 'bg-orange-600' },
  poison: { gradient: 'from-purple-500 to-fuchsia-500', badge: 'bg-purple-100 text-purple-900 dark:bg-purple-900/70 dark:text-purple-100', border: 'border-purple-500', hp: 'bg-purple-500' },
  ground: { gradient: 'from-amber-600 to-yellow-500', badge: 'bg-amber-100 text-amber-900 dark:bg-amber-900/70 dark:text-amber-100', border: 'border-amber-500', hp: 'bg-amber-500' },
  flying: { gradient: 'from-indigo-400 to-sky-300', badge: 'bg-indigo-100 text-indigo-900 dark:bg-indigo-900/70 dark:text-indigo-100', border: 'border-indigo-400', hp: 'bg-indigo-400' },
  psychic: { gradient: 'from-pink-500 to-rose-400', badge: 'bg-pink-100 text-pink-900 dark:bg-pink-900/70 dark:text-pink-100', border: 'border-pink-500', hp: 'bg-pink-500' },
  bug: { gradient: 'from-lime-500 to-green-400', badge: 'bg-lime-100 text-lime-900 dark:bg-lime-900/70 dark:text-lime-100', border: 'border-lime-500', hp: 'bg-lime-500' },
  rock: { gradient: 'from-yellow-700 to-stone-600', badge: 'bg-yellow-100 text-yellow-900 dark:bg-yellow-900/70 dark:text-yellow-100', border: 'border-yellow-700', hp: 'bg-yellow-700' },
  ghost: { gradient: 'from-violet-600 to-purple-700', badge: 'bg-violet-100 text-violet-900 dark:bg-violet-900/70 dark:text-violet-100', border: 'border-violet-500', hp: 'bg-violet-500' },
  dragon: { gradient: 'from-indigo-600 to-purple-600', badge: 'bg-indigo-100 text-indigo-900 dark:bg-indigo-900/70 dark:text-indigo-100', border: 'border-indigo-600', hp: 'bg-indigo-600' },
  dark: { gradient: 'from-slate-700 to-zinc-700', badge: 'bg-slate-200 text-slate-900 dark:bg-slate-700 dark:text-slate-100', border: 'border-slate-700', hp: 'bg-slate-700' },
  steel: { gradient: 'from-slate-400 to-zinc-400', badge: 'bg-slate-100 text-slate-900 dark:bg-slate-700 dark:text-slate-100', border: 'border-slate-400', hp: 'bg-slate-500' },
  fairy: { gradient: 'from-pink-300 to-rose-300', badge: 'bg-pink-100 text-pink-900 dark:bg-pink-900/70 dark:text-pink-100', border: 'border-pink-300', hp: 'bg-pink-400' },
};

const TYPE_OPTIONS = ['all', ...Object.keys(TYPE_STYLES)];
const pokemonCache = new Map();

const state = {
  search: '',
  type: 'all',
  page: 0,
  perPage: 20,
  totalCount: 0,
  currentRoute: '#/',
  captured: loadCaptured(),
  battle: {
    player: null,
    rival: null,
    playerHp: 0,
    rivalHp: 0,
    busy: false,
    finished: false,
  },
};

function loadCaptured() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEYS.captured) || '[]');
    return Array.isArray(parsed) ? [...new Set(parsed.map((id) => Number(id)).filter(Boolean))] : [];
  } catch {
    return [];
  }
}

function saveCaptured() {
  localStorage.setItem(STORAGE_KEYS.captured, JSON.stringify(state.captured));
}

function isCaptured(id) {
  return state.captured.includes(Number(id));
}

function toggleCapture(id) {
  const numericId = Number(id);
  if (isCaptured(numericId)) {
    state.captured = state.captured.filter((pokeId) => pokeId !== numericId);
  } else {
    state.captured.push(numericId);
  }
  saveCaptured();
}

function applyTheme(theme) {
  const selected = theme === 'dark' ? 'dark' : 'light';
  document.documentElement.classList.toggle('dark', selected === 'dark');
  localStorage.setItem(STORAGE_KEYS.theme, selected);
  const icon = document.getElementById('themeIcon');
  if (icon) {
    icon.className = selected === 'dark' ? 'fa-solid fa-sun text-amber-300 transition-transform duration-300' : 'fa-solid fa-moon text-slate-700 transition-transform duration-300';
  }
}

function getTypeStyle(primaryType = 'normal') {
  return TYPE_STYLES[primaryType] || TYPE_STYLES.normal;
}

function formatId(id) {
  return `#${String(id).padStart(3, '0')}`;
}

function capitalize(text = '') {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function parseRoute() {
  const hash = window.location.hash || '#/';
  const [path] = hash.split('?');
  return path;
}

function setActiveNav(path) {
  const keys = ['home', 'pokedex', 'battle'];
  keys.forEach((key) => {
    document.querySelectorAll(`[data-nav="${key}"]`).forEach((node) => {
      node.classList.remove('text-indigo-600', 'dark:text-indigo-300', 'bg-indigo-100', 'dark:bg-indigo-900/40');
    });
  });

  const activeKey = path.startsWith('#/pokedex') ? 'pokedex' : path.startsWith('#/battle') ? 'battle' : 'home';
  document.querySelectorAll(`[data-nav="${activeKey}"]`).forEach((node) => {
    node.classList.add('text-indigo-600', 'dark:text-indigo-300', 'bg-indigo-100', 'dark:bg-indigo-900/40');
  });
}

function createLayout() {
  const app = document.getElementById('app');
  app.innerHTML = `
    <header class="sticky top-0 z-50 border-b border-slate-200/90 bg-white/85 backdrop-blur transition-colors duration-300 dark:border-slate-700 dark:bg-slate-900/90">
      <nav class="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 sm:px-6">
        <a href="#/" class="font-retro text-xs text-indigo-600 dark:text-indigo-300">Pokémon SPA Game</a>
        <div class="ml-4 hidden items-center gap-1 md:flex">
          <a href="#/" data-nav="home" class="rounded-xl px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:text-slate-100 dark:hover:bg-slate-800">Inicio</a>
          <a href="#/pokedex" data-nav="pokedex" class="rounded-xl px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:text-slate-100 dark:hover:bg-slate-800">Pokédex</a>
          <a href="#/battle" data-nav="battle" class="rounded-xl px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:text-slate-100 dark:hover:bg-slate-800">Batalla</a>
        </div>
        <div class="ml-auto flex min-w-0 items-center gap-2">
          <label for="globalSearch" class="relative hidden sm:block">
            <i class="fa-solid fa-magnifying-glass pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-400"></i>
            <input id="globalSearch" type="search" autocomplete="off" placeholder="Buscar por nombre o ID" class="w-44 rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm outline-none transition focus:ring-2 focus:ring-indigo-400 dark:border-slate-600 dark:bg-slate-800" />
          </label>
          <button id="themeToggle" class="rounded-xl border border-slate-300 px-3 py-2 text-sm transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-400 dark:border-slate-600 dark:hover:bg-slate-800" aria-label="Cambiar tema">
            <i id="themeIcon" class="fa-solid fa-moon"></i>
          </button>
        </div>
      </nav>
    </header>

    <main id="view" class="mx-auto max-w-6xl px-4 pb-24 pt-6 sm:px-6"></main>

    <nav class="fixed bottom-0 left-0 right-0 z-50 border-t border-slate-200 bg-white/95 p-2 backdrop-blur md:hidden dark:border-slate-700 dark:bg-slate-900/95" aria-label="Navegación móvil">
      <div class="mx-auto grid max-w-md grid-cols-3 gap-2">
        <a href="#/" data-nav="home" class="rounded-xl px-3 py-2 text-center text-xs font-semibold text-slate-700 dark:text-slate-200"><i class="fa-solid fa-house mb-1 block"></i>Inicio</a>
        <a href="#/pokedex" data-nav="pokedex" class="rounded-xl px-3 py-2 text-center text-xs font-semibold text-slate-700 dark:text-slate-200"><i class="fa-solid fa-box-archive mb-1 block"></i>Pokédex</a>
        <a href="#/battle" data-nav="battle" class="rounded-xl px-3 py-2 text-center text-xs font-semibold text-slate-700 dark:text-slate-200"><i class="fa-solid fa-gamepad mb-1 block"></i>Batalla</a>
      </div>
    </nav>
  `;

  document.getElementById('themeToggle').addEventListener('click', () => {
    const next = document.documentElement.classList.contains('dark') ? 'light' : 'dark';
    applyTheme(next);
  });

  document.getElementById('globalSearch').addEventListener('input', (event) => {
    state.search = event.target.value.trim().toLowerCase();
    state.page = 0;
    if (!state.currentRoute.startsWith('#/pokemon/') && !state.currentRoute.startsWith('#/battle')) {
      navigate();
    }
  });

  applyTheme(localStorage.getItem(STORAGE_KEYS.theme));
}

function skeletonCards(count = 8) {
  return Array.from({ length: count })
    .map(
      () => `
      <article class="overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800">
        <div class="mb-3 h-4 w-16 animate-pulse rounded bg-slate-200 dark:bg-slate-600"></div>
        <div class="mx-auto mb-4 h-28 w-28 animate-pulse rounded-full bg-slate-200 dark:bg-slate-600"></div>
        <div class="mb-2 h-5 w-3/4 animate-pulse rounded bg-slate-200 dark:bg-slate-600"></div>
        <div class="h-4 w-1/2 animate-pulse rounded bg-slate-200 dark:bg-slate-600"></div>
      </article>
    `,
    )
    .join('');
}

async function fetchJSON(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Error ${response.status}`);
  }
  return response.json();
}

async function fetchPokemon(identifier) {
  const key = String(identifier).toLowerCase();
  if (pokemonCache.has(key)) return pokemonCache.get(key);

  const data = await fetchJSON(`${POKE_API}/pokemon/${key}`);
  const pokemon = {
    id: data.id,
    name: data.name,
    image: data.sprites.other['official-artwork'].front_default || data.sprites.front_default,
    types: data.types.map((item) => item.type.name),
    stats: data.stats.map((s) => ({ name: s.stat.name, value: s.base_stat })),
    abilities: data.abilities.map((a) => a.ability.name),
    height: data.height,
    weight: data.weight,
    hp: data.stats.find((s) => s.stat.name === 'hp')?.base_stat || 50,
  };

  pokemonCache.set(String(pokemon.id), pokemon);
  pokemonCache.set(pokemon.name, pokemon);
  return pokemon;
}

async function fetchHomePokemon() {
  if (state.search) {
    const pokemon = await fetchPokemon(state.search);
    if (state.type === 'all' || pokemon.types.includes(state.type)) {
      return { list: [pokemon], total: 1 };
    }
    return { list: [], total: 0 };
  }

  if (state.type !== 'all') {
    const typeData = await fetchJSON(`${POKE_API}/type/${state.type}`);
    const filtered = typeData.pokemon.map((entry) => entry.pokemon.name);
    const start = state.page * state.perPage;
    const names = filtered.slice(start, start + state.perPage);
    const list = await Promise.all(names.map((name) => fetchPokemon(name)));
    return { list, total: filtered.length };
  }

  const offset = state.page * state.perPage;
  const baseList = await fetchJSON(`${POKE_API}/pokemon?offset=${offset}&limit=${state.perPage}`);
  const list = await Promise.all(baseList.results.map((entry) => fetchPokemon(entry.name)));
  return { list, total: baseList.count };
}

function pokemonCardTemplate(pokemon, { showCapturedBadge = false, showReleaseButton = false } = {}) {
  const primaryType = pokemon.types[0];
  const style = getTypeStyle(primaryType);

  return `
    <article class="card-shimmer group relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-slate-700 dark:bg-slate-800 ${style.border} border-t-4">
      <div class="absolute inset-x-0 top-0 h-20 bg-gradient-to-r ${style.gradient} opacity-30"></div>
      <div class="relative p-4">
        <div class="mb-3 flex items-center justify-between">
          <span class="rounded-lg bg-slate-900 px-2 py-1 font-mono text-xs text-slate-100 dark:bg-slate-100 dark:text-slate-900">${formatId(pokemon.id)}</span>
          ${showCapturedBadge ? '<span class="rounded-full bg-emerald-100 px-2 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-200">Capturado ✓</span>' : ''}
        </div>
        <a href="#/pokemon/${pokemon.id}" class="block text-center focus:outline-none focus:ring-2 focus:ring-indigo-400 rounded-xl">
          <img src="${pokemon.image}" alt="${capitalize(pokemon.name)}" class="mx-auto h-32 w-32 drop-shadow-md transition group-hover:scale-105" loading="lazy" />
          <h3 class="mt-2 text-lg font-bold capitalize text-slate-800 dark:text-slate-100">${pokemon.name}</h3>
        </a>
        <div class="mt-3 flex flex-wrap gap-2">
          ${pokemon.types
            .map((type) => `<span class="rounded-full px-2 py-1 text-xs font-semibold capitalize ${getTypeStyle(type).badge}">${type}</span>`)
            .join('')}
        </div>
        ${
          showReleaseButton
            ? `<button data-release="${pokemon.id}" class="mt-4 w-full rounded-xl border border-rose-500 px-3 py-2 text-sm font-semibold text-rose-600 transition hover:bg-rose-50 focus:outline-none focus:ring-2 focus:ring-rose-400 dark:hover:bg-rose-900/20"><i class="fa-solid fa-unlock mr-2"></i>Liberar</button>`
            : ''
        }
      </div>
    </article>
  `;
}

function renderPaginator(total) {
  const totalPages = Math.max(1, Math.ceil(total / state.perPage));
  return `
    <div class="mt-6 flex items-center justify-center gap-3">
      <button data-page="prev" ${state.page === 0 ? 'disabled' : ''} class="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-600 dark:hover:bg-slate-800">Anterior</button>
      <span class="text-sm font-medium text-slate-600 dark:text-slate-300">Página ${state.page + 1} de ${totalPages}</span>
      <button data-page="next" ${state.page + 1 >= totalPages ? 'disabled' : ''} class="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-600 dark:hover:bg-slate-800">Siguiente</button>
    </div>
  `;
}

async function renderHomeView() {
  const view = document.getElementById('view');
  view.innerHTML = `
    <section class="animate-fadeInUp">
      <div class="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 class="font-retro text-xs text-indigo-600 dark:text-indigo-300">Inicio</h1>
          <p class="mt-2 text-sm text-slate-600 dark:text-slate-300">Explora Pokémon por nombre, ID o tipo.</p>
        </div>
        <label class="text-sm font-semibold text-slate-700 dark:text-slate-200">
          Tipo
          <select id="typeFilter" class="ml-2 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none transition focus:ring-2 focus:ring-indigo-400 dark:border-slate-600 dark:bg-slate-800">
            ${TYPE_OPTIONS.map((type) => `<option value="${type}" ${state.type === type ? 'selected' : ''}>${type === 'all' ? 'Todos' : capitalize(type)}</option>`).join('')}
          </select>
        </label>
      </div>
      <section id="homeGrid" class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">${skeletonCards(8)}</section>
      <div id="homePaginator"></div>
    </section>
  `;

  document.getElementById('typeFilter').addEventListener('change', (event) => {
    state.type = event.target.value;
    state.page = 0;
    navigate();
  });

  try {
    const { list, total } = await fetchHomePokemon();
    state.totalCount = total;

    const grid = document.getElementById('homeGrid');
    if (!list.length) {
      grid.innerHTML = '<p class="col-span-full rounded-2xl border border-dashed border-slate-300 p-6 text-center text-slate-500 dark:border-slate-700 dark:text-slate-300">No se encontraron Pokémon con ese criterio.</p>';
      document.getElementById('homePaginator').innerHTML = '';
      return;
    }

    grid.innerHTML = list.map((pokemon) => pokemonCardTemplate(pokemon)).join('');

    const paginator = document.getElementById('homePaginator');
    if (state.search) {
      paginator.innerHTML = '';
    } else {
      paginator.innerHTML = renderPaginator(total);
    }
  } catch (error) {
    document.getElementById('homeGrid').innerHTML = `<p class="col-span-full rounded-2xl border border-rose-300 bg-rose-50 p-5 text-center text-rose-700 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200">No se pudo cargar la lista (${error.message}). Intenta nuevamente.</p>`;
    document.getElementById('homePaginator').innerHTML = '';
  }
}

async function fetchEvolutionChain(id) {
  try {
    const species = await fetchJSON(`${POKE_API}/pokemon-species/${id}`);
    if (!species.evolution_chain?.url) return [];
    const chainData = await fetchJSON(species.evolution_chain.url);
    const evolutions = [];
    let current = chainData.chain;
    while (current) {
      evolutions.push(capitalize(current.species.name));
      current = current.evolves_to[0];
    }
    return evolutions;
  } catch {
    return [];
  }
}

function statBarColor(value) {
  if (value < 50) return 'bg-rose-500';
  if (value < 90) return 'bg-amber-400';
  return 'bg-emerald-500';
}

async function renderDetailView(id) {
  const view = document.getElementById('view');
  view.innerHTML = `<section class="grid gap-4 md:grid-cols-2">${skeletonCards(2)}</section>`;

  try {
    const pokemon = await fetchPokemon(id);
    const evolution = await fetchEvolutionChain(id);
    const style = getTypeStyle(pokemon.types[0]);

    view.innerHTML = `
      <section class="animate-fadeInUp rounded-3xl border border-slate-200 bg-gradient-to-br ${style.gradient} p-1 shadow-lg dark:border-slate-700">
        <div class="grid gap-6 rounded-[1.3rem] bg-white/90 p-5 backdrop-blur dark:bg-slate-900/90 md:grid-cols-2">
          <article>
            <p class="mb-2 font-mono text-sm text-slate-600 dark:text-slate-300">${formatId(pokemon.id)}</p>
            <h1 class="text-3xl font-bold capitalize text-slate-800 dark:text-slate-100">${pokemon.name}</h1>
            <img src="${pokemon.image}" alt="${capitalize(pokemon.name)}" class="mx-auto mt-4 h-64 w-64 animate-float drop-shadow-xl" />
            <div class="mt-3 flex flex-wrap gap-2">
              ${pokemon.types.map((type) => `<span class="rounded-full px-3 py-1 text-xs font-semibold capitalize ${getTypeStyle(type).badge}">${type}</span>`).join('')}
            </div>
            <div class="mt-4 grid grid-cols-2 gap-3 text-sm">
              <div class="rounded-xl bg-slate-100 p-3 dark:bg-slate-800"><p class="text-slate-500 dark:text-slate-300">Peso</p><p class="font-semibold">${pokemon.weight / 10} kg</p></div>
              <div class="rounded-xl bg-slate-100 p-3 dark:bg-slate-800"><p class="text-slate-500 dark:text-slate-300">Altura</p><p class="font-semibold">${pokemon.height / 10} m</p></div>
            </div>
            <button data-capture-toggle="${pokemon.id}" class="mt-5 w-full rounded-2xl px-4 py-3 text-sm font-bold text-white shadow transition active:scale-95 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-400 ${
              isCaptured(pokemon.id)
                ? 'border border-rose-500 bg-white text-rose-600 dark:bg-transparent'
                : 'bg-gradient-to-r from-violet-600 to-indigo-500'
            }">
              <i class="fa-solid ${isCaptured(pokemon.id) ? 'fa-unlock' : 'fa-baseball'} mr-2"></i>
              ${isCaptured(pokemon.id) ? 'Liberar' : '¡Capturar!'}
            </button>
          </article>

          <article>
            <h2 class="font-retro text-xs text-slate-700 dark:text-slate-200">Stats Base</h2>
            <div class="mt-4 space-y-3">
              ${pokemon.stats
                .map(
                  (stat) => `
                  <div>
                    <div class="mb-1 flex items-center justify-between text-xs">
                      <span class="capitalize text-slate-600 dark:text-slate-300">${stat.name.replace('-', ' ')}</span>
                      <span class="font-semibold text-slate-700 dark:text-slate-200">${stat.value}</span>
                    </div>
                    <div class="h-3 rounded-full bg-slate-200 dark:bg-slate-700">
                      <div data-stat="${stat.value}" class="h-3 w-0 rounded-full transition-all duration-1000 ${statBarColor(stat.value)}"></div>
                    </div>
                  </div>
                `,
                )
                .join('')}
            </div>

            <h2 class="mt-6 font-retro text-xs text-slate-700 dark:text-slate-200">Habilidades</h2>
            <div class="mt-3 flex flex-wrap gap-2">
              ${pokemon.abilities.map((ability) => `<span class="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium capitalize dark:bg-slate-800">${ability.replace('-', ' ')}</span>`).join('')}
            </div>

            <h2 class="mt-6 font-retro text-xs text-slate-700 dark:text-slate-200">Evolución</h2>
            <p class="mt-2 text-sm text-slate-600 dark:text-slate-300">${evolution.length ? evolution.join(' → ') : 'No disponible.'}</p>
          </article>
        </div>
      </section>
    `;

    requestAnimationFrame(() => {
      document.querySelectorAll('[data-stat]').forEach((bar) => {
        const value = Number(bar.getAttribute('data-stat'));
        bar.style.width = `${Math.min(100, (value / 180) * 100)}%`;
      });
    });
  } catch (error) {
    view.innerHTML = '<p id="detailError" class="rounded-2xl border border-rose-300 bg-rose-50 p-6 text-center text-rose-700 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200"></p>';
    document.getElementById('detailError').textContent = `No se pudo cargar el Pokémon (${error.message}).`;
  }
}

async function renderPokedexView() {
  const view = document.getElementById('view');
  view.innerHTML = `
    <section class="animate-fadeInUp">
      <h1 class="font-retro text-xs text-indigo-600 dark:text-indigo-300">Pokédex personal</h1>
      <p class="mt-3 text-sm text-slate-600 dark:text-slate-300">Tus Pokémon capturados se guardan en localStorage.</p>
      <div id="pokedexGrid" class="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">${skeletonCards(4)}</div>
    </section>
  `;

  const grid = document.getElementById('pokedexGrid');

  if (!state.captured.length) {
    grid.innerHTML = `
      <article class="col-span-full rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-800">
        <i class="fa-solid fa-dragon text-5xl text-indigo-400"></i>
        <h2 class="mt-4 text-xl font-bold">Tu Pokédex está vacía</h2>
        <p class="mt-2 text-slate-600 dark:text-slate-300">Captura Pokémon desde la vista de detalle para verlos aquí.</p>
        <a href="#/" class="mt-5 inline-flex items-center rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-400">Ir a capturar</a>
      </article>
    `;
    return;
  }

  try {
    const list = await Promise.all(state.captured.map((id) => fetchPokemon(id)));
    const filtered = state.search
      ? list.filter((pokemon) => pokemon.name.includes(state.search) || String(pokemon.id) === state.search)
      : list;

    if (!filtered.length) {
      grid.innerHTML = '<p class="col-span-full rounded-2xl border border-dashed border-slate-300 p-6 text-center text-slate-500 dark:border-slate-700 dark:text-slate-300">No hay capturas que coincidan con la búsqueda.</p>';
      return;
    }

    grid.innerHTML = filtered.map((pokemon) => pokemonCardTemplate(pokemon, { showCapturedBadge: true, showReleaseButton: true })).join('');
  } catch (error) {
    grid.innerHTML = `<p class="col-span-full rounded-2xl border border-rose-300 bg-rose-50 p-6 text-center text-rose-700 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200">Error cargando tu Pokédex (${error.message}).</p>`;
  }
}

function hpColor(percent) {
  if (percent <= 25) return 'bg-rose-500';
  if (percent <= 55) return 'bg-amber-400';
  return 'bg-emerald-500';
}

function playTone(frequency = 440, duration = 0.12, type = 'square') {
  if (!window.AudioContext && !window.webkitAudioContext) return;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  const ctx = new Ctx();
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.value = frequency;
  oscillator.connect(gain);
  gain.connect(ctx.destination);
  gain.gain.setValueAtTime(0.08, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
  oscillator.start();
  oscillator.stop(ctx.currentTime + duration);
}

function typewriter(target, message) {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion) {
    target.textContent = message;
    return Promise.resolve();
  }

  target.textContent = '';
  return new Promise((resolve) => {
    let index = 0;
    const interval = setInterval(() => {
      target.textContent += message[index] || '';
      index += 1;
      if (index >= message.length) {
        clearInterval(interval);
        resolve();
      }
    }, 22);
  });
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function battlePanelTemplate() {
  const playerPercent = Math.max(0, Math.round((state.battle.playerHp / state.battle.player.hp) * 100));
  const rivalPercent = Math.max(0, Math.round((state.battle.rivalHp / state.battle.rival.hp) * 100));
  const playerTypeStyle = getTypeStyle(state.battle.player.types[0]);
  const rivalTypeStyle = getTypeStyle(state.battle.rival.types[0]);

  return `
    <section class="scanlines relative overflow-hidden rounded-3xl border-4 border-slate-800 bg-emerald-50 p-4 shadow-2xl dark:border-slate-500 dark:bg-emerald-950/40">
      <div class="grid gap-6 md:grid-cols-2">
        <article class="md:order-2">
          <div class="rounded-2xl border-2 border-slate-700 bg-white p-3 shadow dark:border-slate-600 dark:bg-slate-900">
            <div class="flex items-center justify-between text-xs font-retro">
              <span class="capitalize">${state.battle.rival.name}</span>
              <span>${formatId(state.battle.rival.id)}</span>
            </div>
            <div class="mt-2 h-3 rounded-full bg-slate-200 dark:bg-slate-700">
              <div class="h-3 rounded-full transition-all duration-500 ${hpColor(rivalPercent)} ${rivalTypeStyle.hp}" style="width:${rivalPercent}%"></div>
            </div>
            <p class="mt-1 text-right text-[11px] font-semibold">HP: ${state.battle.rivalHp}/${state.battle.rival.hp}</p>
          </div>
          <div class="relative mt-8 flex h-40 items-end justify-end">
            <div class="absolute bottom-3 right-8 h-6 w-28 rounded-[50%] bg-slate-900/25"></div>
            <img id="rivalSprite" src="${state.battle.rival.image}" alt="${capitalize(state.battle.rival.name)}" class="relative h-36 w-36 animate-float drop-shadow-lg" />
          </div>
        </article>

        <article>
          <div class="relative mt-10 flex h-40 items-end justify-start md:mt-20">
            <div class="absolute bottom-3 left-8 h-6 w-28 rounded-[50%] bg-slate-900/25"></div>
            <img id="playerSprite" src="${state.battle.player.image}" alt="${capitalize(state.battle.player.name)}" class="relative h-36 w-36 animate-float drop-shadow-lg" />
          </div>
          <div class="rounded-2xl border-2 border-slate-700 bg-white p-3 shadow dark:border-slate-600 dark:bg-slate-900">
            <div class="flex items-center justify-between text-xs font-retro">
              <span class="capitalize">${state.battle.player.name}</span>
              <span>${formatId(state.battle.player.id)}</span>
            </div>
            <div class="mt-2 h-3 rounded-full bg-slate-200 dark:bg-slate-700">
              <div class="h-3 rounded-full transition-all duration-500 ${hpColor(playerPercent)} ${playerTypeStyle.hp}" style="width:${playerPercent}%"></div>
            </div>
            <p class="mt-1 text-right text-[11px] font-semibold">HP: ${state.battle.playerHp}/${state.battle.player.hp}</p>
          </div>
        </article>
      </div>

      <article class="mt-5 rounded-2xl border-4 border-slate-800 bg-slate-100 p-4 dark:border-slate-600 dark:bg-slate-900">
        <p class="font-retro text-[11px] text-slate-800 dark:text-slate-100" id="battleLog">¡Prepárate para el combate!</p>
        <div class="mt-4 flex flex-wrap gap-2">
          <button data-battle-action="attack" ${state.battle.busy || state.battle.finished ? 'disabled' : ''} class="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60">Atacar</button>
          <button data-battle-action="reset" class="rounded-xl border border-slate-400 px-4 py-2 text-sm font-semibold transition hover:bg-slate-200 dark:border-slate-600 dark:hover:bg-slate-800">Reiniciar</button>
        </div>
      </article>
    </section>
  `;
}

function victoryModalTemplate(victory) {
  return `
    <div id="battleModal" class="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
      <div class="w-full max-w-sm scale-100 animate-fadeInUp rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-2xl dark:border-slate-700 dark:bg-slate-900">
        <h3 class="font-retro text-xs ${victory ? 'text-emerald-500' : 'text-rose-500'}">${victory ? '¡Victoria!' : 'Derrota'}</h3>
        <p class="mt-4 text-sm text-slate-700 dark:text-slate-200">
          ${victory ? `¡${capitalize(state.battle.player.name)} ganó el combate! Recompensa: gloria eterna.` : `¡${capitalize(state.battle.rival.name)} te venció esta vez!`}
        </p>
        <button data-close-modal="true" class="mt-6 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500">Cerrar</button>
      </div>
    </div>
  `;
}

async function startBattle(playerId) {
  const player = await fetchPokemon(playerId);
  const rival = await fetchPokemon(randomInt(1, 151));
  state.battle.player = player;
  state.battle.rival = rival;
  state.battle.playerHp = player.hp;
  state.battle.rivalHp = rival.hp;
  state.battle.busy = false;
  state.battle.finished = false;
}

async function renderBattleView() {
  const view = document.getElementById('view');

  if (!state.captured.length) {
    view.innerHTML = `
      <section class="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-800">
        <i class="fa-solid fa-gamepad text-5xl text-indigo-400"></i>
        <h1 class="mt-4 font-retro text-xs text-indigo-600 dark:text-indigo-300">Modo batalla</h1>
        <p class="mt-3 text-slate-600 dark:text-slate-300">Captura al menos un Pokémon para empezar una batalla.</p>
        <a href="#/" class="mt-5 inline-flex rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white">Ir a capturar</a>
      </section>
    `;
    return;
  }

  if (!state.battle.player) {
    const options = await Promise.all(state.captured.map((id) => fetchPokemon(id)));
    view.innerHTML = `
      <section class="animate-fadeInUp rounded-3xl border border-slate-200 bg-white p-6 shadow dark:border-slate-700 dark:bg-slate-800">
        <h1 class="font-retro text-xs text-indigo-600 dark:text-indigo-300">Modo batalla</h1>
        <p class="mt-3 text-sm text-slate-600 dark:text-slate-300">Elige tu Pokémon y lucha contra un rival aleatorio.</p>
        <div class="mt-4 flex flex-col gap-3 sm:flex-row">
          <select id="battlePick" class="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-900">
            ${options.map((pokemon) => `<option value="${pokemon.id}">${capitalize(pokemon.name)} (${formatId(pokemon.id)})</option>`).join('')}
          </select>
          <button id="battleStart" class="rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90">Iniciar batalla</button>
        </div>
      </section>
    `;

    document.getElementById('battleStart').addEventListener('click', async () => {
      const selected = Number(document.getElementById('battlePick').value);
      try {
        await startBattle(selected);
        renderBattleView();
      } catch {
        view.innerHTML += '<p class="mt-4 rounded-xl border border-rose-300 bg-rose-50 p-3 text-sm text-rose-700">No se pudo iniciar la batalla. Intenta otra vez.</p>';
      }
    });
    return;
  }

  view.innerHTML = `<section class="animate-fadeInUp">${battlePanelTemplate()}</section>`;
}

function shakeSprite(id) {
  const sprite = document.getElementById(id);
  if (!sprite) return;
  sprite.classList.add('animate-shake');
  setTimeout(() => sprite.classList.remove('animate-shake'), 350);
}

async function battleTurn() {
  if (state.battle.busy || state.battle.finished) return;
  state.battle.busy = true;
  renderBattleView();

  const log = document.getElementById('battleLog');
  const playerDamage = randomInt(10, 24);
  state.battle.rivalHp = Math.max(0, state.battle.rivalHp - playerDamage);
  playTone(700, 0.11, 'square');
  shakeSprite('rivalSprite');
  await typewriter(log, `¡${capitalize(state.battle.player.name)} atacó y causó ${playerDamage} de daño!`);

  if (state.battle.rivalHp <= 0) {
    state.battle.finished = true;
    renderBattleView();
    document.body.insertAdjacentHTML('beforeend', victoryModalTemplate(true));
    state.battle.busy = false;
    return;
  }

  await new Promise((resolve) => setTimeout(resolve, 450));
  const rivalDamage = randomInt(8, 21);
  state.battle.playerHp = Math.max(0, state.battle.playerHp - rivalDamage);
  playTone(320, 0.15, 'triangle');
  shakeSprite('playerSprite');
  renderBattleView();
  await typewriter(document.getElementById('battleLog'), `¡${capitalize(state.battle.rival.name)} respondió con ${rivalDamage} de daño!`);

  if (state.battle.playerHp <= 0) {
    state.battle.finished = true;
    renderBattleView();
    document.body.insertAdjacentHTML('beforeend', victoryModalTemplate(false));
    state.battle.busy = false;
    return;
  }

  state.battle.busy = false;
  renderBattleView();
}

function resetBattle() {
  state.battle = {
    player: null,
    rival: null,
    playerHp: 0,
    rivalHp: 0,
    busy: false,
    finished: false,
  };
  navigate();
}

function attachGlobalEvents() {
  document.addEventListener('click', async (event) => {
    const releaseButton = event.target.closest('[data-release]');
    if (releaseButton) {
      toggleCapture(Number(releaseButton.dataset.release));
      navigate();
      return;
    }

    const captureToggle = event.target.closest('[data-capture-toggle]');
    if (captureToggle) {
      toggleCapture(Number(captureToggle.dataset.captureToggle));
      navigate();
      return;
    }

    const pagination = event.target.closest('[data-page]');
    if (pagination) {
      if (pagination.dataset.page === 'prev') state.page = Math.max(0, state.page - 1);
      if (pagination.dataset.page === 'next') state.page += 1;
      navigate();
      return;
    }

    const battleAction = event.target.closest('[data-battle-action]');
    if (battleAction) {
      if (battleAction.dataset.battleAction === 'attack') await battleTurn();
      if (battleAction.dataset.battleAction === 'reset') resetBattle();
      return;
    }

    const closeModal = event.target.closest('[data-close-modal]');
    if (closeModal) {
      document.getElementById('battleModal')?.remove();
      resetBattle();
    }
  });
}

async function navigate() {
  const route = parseRoute();
  state.currentRoute = route;
  setActiveNav(route);

  const searchInput = document.getElementById('globalSearch');
  if (searchInput && searchInput.value !== state.search) {
    searchInput.value = state.search;
  }

  const view = document.getElementById('view');
  view.classList.add('opacity-0', 'translate-y-1');
  await new Promise((resolve) => setTimeout(resolve, 80));
  view.classList.remove('opacity-0', 'translate-y-1');

  if (route === '#/' || route === '#') {
    await renderHomeView();
    return;
  }

  if (route.startsWith('#/pokemon/')) {
    const id = route.split('/')[2];
    await renderDetailView(id);
    return;
  }

  if (route === '#/pokedex') {
    await renderPokedexView();
    return;
  }

  if (route === '#/battle') {
    await renderBattleView();
    return;
  }

  view.innerHTML = '<p class="rounded-2xl border border-slate-300 bg-white p-6 text-center dark:border-slate-700 dark:bg-slate-800">Ruta no encontrada. <a href="#/" class="font-semibold text-indigo-600">Volver al inicio</a></p>';
}

function init() {
  createLayout();
  attachGlobalEvents();
  window.addEventListener('hashchange', navigate);
  navigate();
}

init();
