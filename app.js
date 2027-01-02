const search = document.querySelector('input');
const sort = document.querySelector('select');
const grid = document.querySelector('.grid');
const nav = document.querySelector('nav');
const empty = document.querySelector('.empty');
const statusText = document.querySelector('[role=status]');
// Only link the current Manmul uploads. Keep the full product archive in products.js.
const shorts = new Map([
  [108, {id: '-USkUq3Lbsg'}],
  [107, {id: 'gXMu5mKAR0w'}],
  [106, {id: 'fit5Hc42cJ4'}],
  [105, {id: 'DDABBhE-zQM'}],
  [102, {id: 'xathw9Hb80A'}],
  [89, {id: 'tTIUex5roeg'}],
  [74, {id: 'qgB_S93Eht4'}],
  [47, {id: '1DbazE8ZKhc'}],
  [63, {id: 'gD_6Q-DQQZw'}],
  [52, {id: 'YHyjLP3Hhb4'}],
  [39, {id: 'hfzEgY-RgU4'}],
  [35, {id: '6dtjuSUapBI'}],
  [30, {id: 'DDQrwuu0_Os'}],
  [28, {id: 'MJtjeYFfDRg'}],
  [10, {id: 'mxionStP4eE'}],
  [6, {id: '4VJIidVizhM'}],
  [5, {id: 'FI3YnyRSbyg'}],
  [1, {id: 'kl6Xvw8QJJk'}],
  [72, {id: 'Fe8LjkTIHY0'}],
  [69, {id: 'kuvLrUrcDXo'}],
  [70, {id: 'QSXyY03pmPU'}]
]);
const listed = products.filter(item => shorts.has(item.number));
const categories = ['전체', ...new Set(listed.map(item => item.category))];
let selected = '전체';

function normalize(value) {
  return value.toLowerCase().replace(/\s+/g, '');
}

function card(item) {
  const link = document.createElement('a');
  link.href = item.url;
  link.target = '_blank';
  link.rel = 'noopener sponsored';
  link.innerHTML = '<div class="photo"><img alt="" loading="lazy"><span></span></div><h2></h2><small>쿠팡에서 보기 (새 탭) ↗</small>';
  link.querySelector('span').textContent = String(item.number).padStart(4, '0');
  link.querySelector('h2').textContent = item.title;
  const image = link.querySelector('img');
  image.addEventListener('error', () => {
    const fallback = document.createElement('b');
    fallback.textContent = item.category;
    image.replaceWith(fallback);
  });
  image.alt = item.title;
  image.src = item.number === 70 ? '/thumbnails/0070.jpg' : item.image;
  return link;
}

function render() {
  const term = normalize(search.value).replace(/^#/, '');
  const matches = listed.filter(item => {
    if (selected !== '전체' && item.category !== selected) return false;
    if (/^\d+번?$/.test(term)) return item.number === parseInt(term, 10);
    return normalize(item.title + item.category).includes(term);
  });
  if (sort.value === 'number') matches.sort((a,b) => a.number - b.number);
  if (sort.value === 'number-desc') matches.sort((a,b) => b.number - a.number);
  if (sort.value === 'title') matches.sort((a,b) => a.title.localeCompare(b.title, 'ko'));
  for (const button of nav.children) {
    button.setAttribute('aria-pressed', String(selected === button.textContent));
  }
  statusText.textContent = selected + ' ' + matches.length + '개';
  grid.replaceChildren(...matches.map(card));
  empty.hidden = matches.length !== 0;
}

for (const category of categories) {
  const button = document.createElement('button');
  button.textContent = category;
  button.onclick = () => {
    selected = category;
    render();
  };
  nav.append(button);
}
empty.querySelector('button').onclick = () => {
  selected = '전체';
  search.value = '';
  render();
};
search.addEventListener('input', render);
sort.addEventListener('change', render);
render();

const modal = document.querySelector('dialog');
const direct = modal.querySelector('.direct');
const homeTitle = document.title;
function productPath(item) {
  return '/product/' + String(item.number).padStart(4, '0');
}
function showProduct(item) {
  const path = productPath(item);
  document.title = item.title + ' · ' + homeTitle;
  modal.querySelector('b').textContent = path.slice(-4) + '  ·  ' + item.category;
  modal.querySelector('h2').textContent = item.title;
  modal.querySelector('.notice').textContent = document.querySelector('header p').textContent;
  const photo = card(item).querySelector('.photo');
  photo.querySelector('img').loading = 'eager';
  modal.querySelector('.preview').replaceChildren(photo);
  direct.href = item.url;
  const video = shorts.get(item.number);
  const watch = modal.querySelector('.short');
  const availability = modal.querySelector('.availability');
  if (video) {
    watch.href = 'https://www.youtube.com/shorts/' + video.id;
    watch.removeAttribute('aria-disabled');
    availability.textContent = '';
  } else {
    watch.removeAttribute('href');
    watch.setAttribute('aria-disabled', 'true');
    availability.textContent = '이 상품의 쇼츠는 준비 중이에요.';
  }
  modal.showModal();
}
function syncRoute() {
  const item = listed.find(p => productPath(p) === location.pathname.replace(/\/$/, ''));
  if (item) {
    showProduct(item);
  } else {
    modal.close();
    document.title = homeTitle;
  }
}
function dismiss() {
  history.replaceState(null, '', '/');
  syncRoute();
}
modal.querySelector('button').onclick = dismiss;
modal.oncancel = event => { event.preventDefault(); dismiss(); };
modal.onclick = event => { if (event.target === modal) dismiss(); };
window.addEventListener('popstate', syncRoute);
syncRoute();
