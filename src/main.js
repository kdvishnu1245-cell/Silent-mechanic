window.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('gameCanvas');
  const renderer = new Renderer(canvas);
  const input = new InputManager(canvas);
  const game = new Game(canvas, renderer, input);
  game.start();
});
