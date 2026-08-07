import { useEffect, useRef } from 'react';

interface Node {
  x: number;
  y: number;
  connections: number[];
}

interface Pulse {
  from: number;
  to: number;
  progress: number;
  speed: number;
  color: string;
}

export default function CircuitPathways() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    const nodes: Node[] = [];
    const pulses: Pulse[] = [];
    const gridSize = 100;
    const cols = Math.ceil(canvas.width / gridSize);
    const rows = Math.ceil(canvas.height / gridSize);

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const nodeIndex = nodes.length;
        nodes.push({
          x: x * gridSize + gridSize / 2,
          y: y * gridSize + gridSize / 2,
          connections: [],
        });

        if (x > 0 && Math.random() > 0.3) {
          nodes[nodeIndex].connections.push(nodeIndex - 1);
          nodes[nodeIndex - 1].connections.push(nodeIndex);
        }

        if (y > 0 && Math.random() > 0.3) {
          nodes[nodeIndex].connections.push(nodeIndex - cols);
          nodes[nodeIndex - cols].connections.push(nodeIndex);
        }
      }
    }

    const createPulse = () => {
      if (pulses.length < 8) {
        const nodeIndex = Math.floor(Math.random() * nodes.length);
        const node = nodes[nodeIndex];
        if (node.connections.length > 0) {
          const targetIndex = node.connections[Math.floor(Math.random() * node.connections.length)];
          pulses.push({
            from: nodeIndex,
            to: targetIndex,
            progress: 0,
            speed: 0.01 + Math.random() * 0.015,
            color: Math.random() > 0.5 ? 'rgba(0, 255, 255, 0.8)' : 'rgba(168, 85, 247, 0.8)',
          });
        }
      }
    };

    let animationId: number;
    let lastPulseTime = 0;
    let lastFrameTime = 0;
    const frameDelay = 1000 / 25;
    
    const animate = (timestamp: number) => {
      if (timestamp - lastFrameTime < frameDelay) {
        animationId = requestAnimationFrame(animate);
        return;
      }
      lastFrameTime = timestamp;

      ctx.fillStyle = 'rgba(20, 21, 22, 0.1)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.strokeStyle = 'rgba(100, 116, 139, 0.15)';
      ctx.lineWidth = 1;
      nodes.forEach(node => {
        node.connections.forEach(targetIndex => {
          const target = nodes[targetIndex];
          ctx.beginPath();
          ctx.moveTo(node.x, node.y);
          ctx.lineTo(target.x, target.y);
          ctx.stroke();
        });
      });

      ctx.fillStyle = 'rgba(100, 116, 139, 0.3)';
      nodes.forEach(node => {
        ctx.beginPath();
        ctx.arc(node.x, node.y, 2, 0, Math.PI * 2);
        ctx.fill();
      });

      pulses.forEach((pulse, index) => {
        pulse.progress += pulse.speed;

        if (pulse.progress >= 1) {
          pulses.splice(index, 1);
          return;
        }

        const from = nodes[pulse.from];
        const to = nodes[pulse.to];
        const x = from.x + (to.x - from.x) * pulse.progress;
        const y = from.y + (to.y - from.y) * pulse.progress;

        ctx.shadowBlur = 10;
        ctx.shadowColor = pulse.color;
        
        ctx.beginPath();
        ctx.arc(x, y, 3, 0, Math.PI * 2);
        ctx.fillStyle = pulse.color;
        ctx.fill();

        ctx.shadowBlur = 0;
      });

      if (timestamp - lastPulseTime > 500) {
        createPulse();
        lastPulseTime = timestamp;
      }

      animationId = requestAnimationFrame(animate);
    };

    animate(0);

    const handleResize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none opacity-30"
      style={{ width: '100%', height: '100%' }}
    />
  );
}
