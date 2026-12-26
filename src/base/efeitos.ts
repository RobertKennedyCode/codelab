/** Efeitos comuns. Quem pede "menos movimento" no aparelho vê o resultado direto. */
export const semMovimento = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Chuva de confete para comemorar. */
export function confete() {
  if (semMovimento()) return;
  const onde = document.querySelector('.moldura') ?? document.body;
  const cores = ['#2b3fb8', '#e11d48', '#f59e0b', '#16a34a', '#9333ea'];
  for (let i = 0; i < 60; i++) {
    const papel = document.createElement('span');
    papel.className = 'confete';
    papel.style.left = `${Math.random() * 100}vw`;
    papel.style.background = cores[i % cores.length];
    onde.append(papel);
    papel.animate(
      [
        { transform: 'translateY(0) rotate(0deg)' },
        { transform: `translateY(105vh) translateX(${Math.random() * 120 - 60}px) rotate(${Math.random() * 900}deg)` },
      ],
      { duration: 1400 + Math.random() * 1200, delay: Math.random() * 300, easing: 'ease-in', fill: 'forwards' },
    ).onfinish = () => papel.remove();
  }
}
