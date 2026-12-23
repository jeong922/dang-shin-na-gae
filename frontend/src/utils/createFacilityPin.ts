export default function createFacilityPin(icon?: CanvasImageSource) {
  const canvas = document.createElement('canvas');
  canvas.width = 72;
  canvas.height = 92;

  const context = canvas.getContext('2d');

  if (!context) {
    return;
  }

  context.scale(2, 2);
  context.beginPath();
  context.moveTo(18, 44);
  context.bezierCurveTo(14, 39, 1, 29, 1, 18);
  context.arc(18, 18, 17, Math.PI, 0);
  context.bezierCurveTo(35, 29, 22, 39, 18, 44);
  context.fillStyle = '#52677d';
  context.fill();
  context.lineWidth = 2;
  context.strokeStyle = '#fff';
  context.stroke();

  if (icon) {
    context.drawImage(icon, 4, 4, 28, 28);
  }

  return context.getImageData(0, 0, canvas.width, canvas.height);
}
