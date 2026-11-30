'use strict';

(() => {
  if (!window.teamAPI) return;
  const size = 150, bottom = 14;
  const style = document.createElement('style');
  style.textContent = `
    #vbsAvatar { position: fixed; left: 50%; bottom: ${bottom}px; width: ${size}px; height: ${size}px;
      transform: translateX(-50%); border-radius: 50%; object-fit: cover; pointer-events: none;
      background: #dcecff; box-shadow: 0 0 0 3px #fffd, 0 4px 14px #07152260; }
  `;
  document.head.append(style);
  const avatar = document.createElement('img');
  avatar.id = 'vbsAvatar';
  avatar.alt = '';
  avatar.hidden = true;
  document.body.append(avatar);
  let active = false;
  async function refresh() {
    if (!active) return;
    const info = await teamAPI.avatar();
    if (active && info?.src) avatar.src = info.src;
  }
  function setMode(v) {
    active = !!v;
    avatar.hidden = !active;
    if (model) model.visible = !active;
    layout();
    if (active) refresh().catch(console.error);
  }
  const oldLayout = layout;
  layout = () => {
    oldLayout();
    if (active && window.__layout) {
      window.__layout.headTop = innerHeight - bottom - size;
      placeBubble();
    }
  };
  const oldHit = hitTest;
  hitTest = (x, y) => active && (x - innerWidth / 2) ** 2
      + (y - (innerHeight - bottom - size / 2)) ** 2 <= (size / 2) ** 2 || oldHit(x, y);
  const oldHead = isHead;
  isHead = (y) => active ? y < innerHeight - bottom - size / 2 : oldHead(y);
  petAPI.onSettings((s) => setMode(s.avatarMode));
  petAPI.getSettings().then((s) => setMode(s.avatarMode)).catch(console.error);
  teamAPI.onAvatarChanged(() => refresh().catch(console.error));
})();
