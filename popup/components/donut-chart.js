export function renderDonut(canvas, stats) {
  const ctx = canvas.getContext('2d');
  const total = stats.autoLikes + stats.manualLikes + stats.ignored;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const values = [stats.autoLikes, stats.manualLikes, stats.ignored];
  const colors = ['#4CAF50', '#2196F3', '#FF9800'];
  let start = -Math.PI / 2;
  values.forEach((value, idx) => {
    const angle = total ? (value / total) * Math.PI * 2 : 0;
    ctx.beginPath();
    ctx.strokeStyle = colors[idx];
    ctx.lineWidth = 20;
    ctx.arc(90, 90, 60, start, start + angle);
    ctx.stroke();
    start += angle;
  });
  ctx.fillStyle = '#111';
  ctx.font = 'bold 16px Arial';
  ctx.textAlign = 'center';
  ctx.fillText(String(stats.totalLikes), 90, 95);
}
