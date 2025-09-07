document.addEventListener('mousemove', e => {
  const note = document.createElement('div');
  note.className = 'music-note';
  note.textContent = '♪'; // or "♫" / inline SVG

  // Append first so we can measure computed size
  document.body.appendChild(note);

  const sizePx = parseFloat(getComputedStyle(note).fontSize) || 24;
  const offset = sizePx / 2; // center the glyph on cursor

  // Use viewport coordinates with position: fixed to avoid scroll offset
  const x = e.clientX - offset;
  const y = e.clientY - offset;
  note.style.left = `${x}px`;
  note.style.top  = `${y}px`;

  // Ensure cleanup with multiple fallbacks
  note.addEventListener('animationend', () => {
    if (note.parentNode) note.remove();
  });

  // Fallback cleanup after animation duration
  setTimeout(() => {
    if (note.parentNode) note.remove();
  }, 600); // Slightly longer than the 0.5s animation
});
  