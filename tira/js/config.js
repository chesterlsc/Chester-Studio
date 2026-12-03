/* TIRA — store settings. Edit this file only; no code changes needed. */
window.TIRA_CONFIG = {
  // Kits. price in pesos, stock = units on hand (the page counts these down).
  kits: [
    { id: 'solo', name: 'SOLO', price: 1299, stock: 5, img: 'media/kit-solo.jpg', tubes: 1, balls: 100, bands: 1, badge: '' },
    { id: 'duo',  name: 'DUO',  price: 1699, stock: 3, img: 'media/kit-duo.jpg',  tubes: 2, balls: 200, bands: 2, badge: 'MOST PICKED' },
    { id: 'pro',  name: 'PRO',  price: 2099, stock: 2, img: 'media/kit-pro.jpg',  tubes: 3, balls: 300, bands: 3, badge: 'BEST VALUE' }
  ],
  defaultKit: 'duo',
  batchTotal: 10,

  // Where orders go. Paste your Google Apps Script web-app URL (see order-endpoint/README.md).
  // Left empty, orders open Messenger with the order typed out instead.
  orderEndpoint: '',

  // Your Facebook Page username, e.g. 'tira.ph' → m.me/tira.ph
  messengerPage: '',

  // Optional ad tracking. Paste IDs to switch on.
  metaPixelId: '',
  tiktokPixelId: '',

  // Drop your ad video at this path and the "watch it fire" section appears.
  heroVideo: 'media/hero.mp4'
};
