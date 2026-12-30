    const canvas = document.getElementById("drawingCanvas");
    const ctx = canvas.getContext("2d");
    const undoButton = document.getElementById("undoButton");
    drawGrid();

    // Keep the clicks so we can redraw the canvas after an undo.
    const dots = [];
let dotColor = "#ff0000";

    function redraw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      drawGrid();

      for (const dot of dots) {
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, 8, 0, Math.PI * 2);
        ctx.fillStyle = dot.color;
        ctx.fill();
      }

      undoButton.disabled = dots.length === 0;
    }

function drawGrid() {
    const spacing = 32;

    ctx.beginPath();
    ctx.strokeStyle = "rgba(0, 0, 0, 0.6)";
    ctx.lineWidth = 0.5;

    for (let x = 0; x <= canvas.width; x += spacing) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
    }

    for (let y = 0; y <= canvas.height; y += spacing) {
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
    }

    ctx.stroke();
}

    function undo() {
      dots.pop();
      redraw();
    }

document.querySelectorAll('input[name="paintColor"]').forEach(radio => {
    radio.addEventListener("change", () => {
        dotColor = radio.value;
    });
});

    canvas.addEventListener("click", (event) => {
      const bounds = canvas.getBoundingClientRect();

      const x = (event.clientX - bounds.left) * (canvas.width / bounds.width);
      const y = (event.clientY - bounds.top) * (canvas.height / bounds.height);

      dots.push({ x, y, color: dotColor });
      redraw();
    });

    undoButton.addEventListener("click", undo);

    // Ctrl+Z (or Cmd+Z on a Mac) also undoes the last dot.
    document.addEventListener("keydown", (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "z") {
        event.preventDefault();
        undo();
      }
    });
