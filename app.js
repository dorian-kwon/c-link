const search = document.querySelector('input');
const sort = document.querySelector('select');
const grid = document.querySelector('.grid');
const nav = document.querySelector('nav');
const empty = document.querySelector('.empty');
const statusText = document.querySelector('[role=status]');
const categories = ['전체', ...new Set(products.map(item => item.category))];
let selected = '전체';

function normalize(value) {
  return value.toLowerCase().replace(/\s+/g, '');
}

function card(item) {
  const link = document.createElement('a');
  link.href = productPath(item);
  link.onclick = event => {
    if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    history.pushState({fromList:true}, '', link.href + '/');
    showProduct(item);
  };
  link.innerHTML = '<div class="photo"><img alt="" loading="lazy"><span></span></div><h2></h2><small>쿠팡으로 이동 ↗</small>';
  link.querySelector('span').textContent = String(item.number).padStart(4, '0');
  link.querySelector('h2').textContent = item.title;
  const image = link.querySelector('img');
  image.addEventListener('error', () => {
    const fallback = document.createElement('b');
    fallback.textContent = item.category;
    image.replaceWith(fallback);
  });
  image.src = item.image;
  if (item.related) {
    const badge = document.createElement('em');
    badge.textContent = '유사 상품';
    link.querySelector('.photo').append(badge);
  }
  return link;
}

function render() {
  const term = normalize(search.value).replace(/^#/, '');
  const matches = products.filter(item => {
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
const message = modal.querySelector('.transfer');
const homeTitle = document.title;
let pending;
function productPath(item) {
  return '/product/' + String(item.number).padStart(4, '0');
}
function stopTransfer() {
  clearTimeout(pending);
  message.textContent = '아래에서 쿠팡 상품을 확인할 수 있어요.';
}
function showProduct(item, auto = true) {
  stopTransfer();
  const path = productPath(item);
  document.title = item.title + ' · ' + homeTitle;
  modal.querySelector('b').textContent = path.slice(-4) + '  ·  ' + item.category;
  modal.querySelector('h2').textContent = item.title;
  modal.querySelector('.notice').textContent = document.querySelector('header p').textContent;
  const photo = card(item).querySelector('.photo');
  photo.querySelector('img').loading = 'eager';
  modal.querySelector('.preview').replaceChildren(photo);
  direct.href = item.url;
  modal.showModal();
  if (!auto) return;
  message.textContent = '쿠팡 상품 페이지로 이동합니다…';
  // Mark this history entry before leaving, including on browsers without bfcache.
  history.replaceState({...history.state, visited:true}, '', location.href);
  pending = setTimeout(() => {
    if (modal.open && location.pathname.replace(/\/$/, "") === path) {
      stopTransfer();
      location.assign(item.url);
    }
  }, 350);
}
function syncRoute() {
  stopTransfer();
  const item = products.find(p => productPath(p) === location.pathname.replace(/\/$/, ''));
  if (item) {
    const back = performance.getEntriesByType('navigation')[0]?.type === 'back_forward';
    showProduct(item, !back && !history.state?.visited);
  } else {
    modal.close();
    document.title = homeTitle;
  }
}
function dismiss() {
  stopTransfer();
  if (history.state?.fromList) history.back();
  else {
    history.replaceState(null, '', '/');
    syncRoute();
  }
}
modal.querySelector('button').onclick = dismiss;
modal.oncancel = event => { event.preventDefault(); dismiss(); };
modal.onclick = event => { if (event.target === modal) dismiss(); };
direct.onclick = stopTransfer;
window.addEventListener('popstate', syncRoute);
window.addEventListener('pagehide', stopTransfer);
syncRoute();
