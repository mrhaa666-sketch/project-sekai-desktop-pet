'use strict';

exports.activate = (api) => {
  let strong = api.storage.get('strong', false) === true;

  function publish(visible = api.pet.isVisible()) {
    api.renderer.send({ type: 'settings', strong, visible });
  }

  api.menu.add({
    label: '加强省电',
    type: 'checkbox',
    checked: strong,
    click({ checked }) {
      strong = checked === true;
      api.storage.set('strong', strong);
      publish();
    },
  });

  api.events.on('pet:visibility', ({ visible }) => publish(visible));
  api.events.on('pet:loaded', () => publish());
  api.renderer.onMessage((message) => { if (message?.type === 'ready') publish(); });
};
