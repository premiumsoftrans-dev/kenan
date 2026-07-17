document.addEventListener('click', (e) => {
  const sidebar = document.getElementById('sidebar');
  if (!sidebar || !sidebar.classList.contains('open')) return;
  if (e.target.closest('#sidebar') || e.target.closest('.menu-btn')) return;
  sidebar.classList.remove('open');
});

async function postJson(url, data) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return res.json();
}

function confirmAction(message) {
  return window.confirm(message);
}
