const filters = document.querySelector('.filters');
if (filters) {
  const works = [...document.querySelectorAll('article')];
  const groups = document.querySelector('#collections');
  function select(bar, selected) {
    for (const button of bar.children) button.setAttribute('aria-pressed',button === selected);
  }
  filters.hidden = false;
  filters.onclick = e => {
    if (!e.target.matches('button')) return;
    select(filters,e.target);
    const category = e.target.textContent;
    const matches = works.filter(w => category === 'All' || w.dataset.category === category);
    works.forEach(w => w.hidden = !matches.includes(w));
    const names = [...new Set(matches.map(w => w.dataset.collection))];
    groups.replaceChildren();
    groups.hidden = category === 'All' || names.length < 2;
    for (const name of ['All collections',...names]) {
      const button = document.createElement('button');
      button.textContent = name;
      button.onclick = () => {
        select(groups,button);
        matches.forEach(w => w.hidden = button !== groups.firstChild && w.dataset.collection !== name);
      };
      groups.append(button);
    }
    select(groups,groups.firstChild);
  };
}
document.querySelectorAll('.art img').forEach(img => {
  img.onerror = () => img.remove();
  if (img.complete && !img.naturalWidth) img.remove();
});
const video = document.querySelector('.hero video');
if (video) {
  const motion = document.querySelector('#motion');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const play = () => video.play().catch(() => motion.textContent = 'Play background');
  video.muted = true;
  video.preload = 'none';
  video.onerror = () => motion.hidden = video.hidden = true;
  video.src = (matchMedia('(orientation:portrait)').matches && video.dataset.portrait) || video.dataset.loop;
  motion.hidden = false;
  motion.onclick = () => video.paused ? play() : video.pause();
  video.onplaying = () => {
    video.hidden = false;
    motion.textContent = 'Pause background';
  };
  video.onpause = () => motion.textContent = 'Play background';
  reduced.onchange = () => { if (reduced.matches) video.pause(); };
  if (!reduced.matches && !navigator.connection?.saveData) play();
}
