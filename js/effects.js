function lanzarConfetti() {
  const colores = ['#d4af37', '#4caf7a', '#b33939', '#e6c24a', '#fff'];
  for (let i = 0; i < 50; i++) {
    const confetti = document.createElement('div');
    confetti.className = 'confetti';
    confetti.style.left = Math.random() * 100 + 'vw';
    confetti.style.backgroundColor = colores[Math.floor(Math.random() * colores.length)];
    confetti.style.animationDuration = (Math.random() * 2 + 2) + 's';
    confetti.style.animationDelay = Math.random() * 0.5 + 's';
    document.body.appendChild(confetti);
    setTimeout(() => confetti.remove(), 4000); // Limpiar DOM
  }
}