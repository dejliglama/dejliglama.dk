import { useEffect, useRef } from 'react';

interface Point3D {
  x: number;
  y: number;
  z: number;
}

interface Shape {
  vertices: Point3D[];
  edges: [number, number][];
  rotation: { x: number; y: number; z: number };
  position: { x: number; y: number };
  rotationSpeed: { x: number; y: number; z: number };
}

export default function GeometricWireframes() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    const createCube = (): Point3D[] => [
      { x: -1, y: -1, z: -1 },
      { x: 1, y: -1, z: -1 },
      { x: 1, y: 1, z: -1 },
      { x: -1, y: 1, z: -1 },
      { x: -1, y: -1, z: 1 },
      { x: 1, y: -1, z: 1 },
      { x: 1, y: 1, z: 1 },
      { x: -1, y: 1, z: 1 },
    ];

    const createOctahedron = (): Point3D[] => [
      { x: 0, y: 1.5, z: 0 },
      { x: 1, y: 0, z: 0 },
      { x: 0, y: 0, z: 1 },
      { x: -1, y: 0, z: 0 },
      { x: 0, y: 0, z: -1 },
      { x: 0, y: -1.5, z: 0 },
    ];

    const cubeEdges: [number, number][] = [
      [0, 1], [1, 2], [2, 3], [3, 0],
      [4, 5], [5, 6], [6, 7], [7, 4],
      [0, 4], [1, 5], [2, 6], [3, 7],
    ];

    const octahedronEdges: [number, number][] = [
      [0, 1], [0, 2], [0, 3], [0, 4],
      [5, 1], [5, 2], [5, 3], [5, 4],
      [1, 2], [2, 3], [3, 4], [4, 1],
    ];

    const shapes: Shape[] = [
      {
        vertices: createCube(),
        edges: cubeEdges,
        rotation: { x: 0, y: 0, z: 0 },
        position: { x: canvas.width * 0.3, y: canvas.height * 0.4 },
        rotationSpeed: { x: 0.005, y: 0.007, z: 0.003 },
      },
      {
        vertices: createOctahedron(),
        edges: octahedronEdges,
        rotation: { x: 0, y: 0, z: 0 },
        position: { x: canvas.width * 0.7, y: canvas.height * 0.6 },
        rotationSpeed: { x: 0.007, y: 0.005, z: 0.004 },
      },
    ];

    const resizeCanvas = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
      
      shapes[0].position = { x: canvas.width * 0.3, y: canvas.height * 0.4 };
      shapes[1].position = { x: canvas.width * 0.7, y: canvas.height * 0.6 };
    };

    const rotateX = (point: Point3D, angle: number): Point3D => {
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      return {
        x: point.x,
        y: point.y * cos - point.z * sin,
        z: point.y * sin + point.z * cos,
      };
    };

    const rotateY = (point: Point3D, angle: number): Point3D => {
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      return {
        x: point.x * cos + point.z * sin,
        y: point.y,
        z: -point.x * sin + point.z * cos,
      };
    };

    const rotateZ = (point: Point3D, angle: number): Point3D => {
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      return {
        x: point.x * cos - point.y * sin,
        y: point.x * sin + point.y * cos,
        z: point.z,
      };
    };

    const project = (point: Point3D, scale: number): { x: number; y: number } => {
      const distance = 5;
      const z = point.z + distance;
      const scale2d = (distance / z) * scale;
      return {
        x: point.x * scale2d,
        y: point.y * scale2d,
      };
    };

    let animationId: number;
    let lastFrameTime = 0;
    const frameDelay = 1000 / 30;
    
    const animate = (timestamp: number) => {
      if (timestamp - lastFrameTime < frameDelay) {
        animationId = requestAnimationFrame(animate);
        return;
      }
      lastFrameTime = timestamp;

      ctx.fillStyle = 'rgba(20, 21, 22, 1)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      shapes.forEach((shape, index) => {
        shape.rotation.x += shape.rotationSpeed.x;
        shape.rotation.y += shape.rotationSpeed.y;
        shape.rotation.z += shape.rotationSpeed.z;

        const scale = 50;
        const color = index === 0 ? 'rgba(0, 255, 255, 0.4)' : 'rgba(168, 85, 247, 0.4)';

        const rotated = shape.vertices.map(v => {
          let p = rotateX(v, shape.rotation.x);
          p = rotateY(p, shape.rotation.y);
          p = rotateZ(p, shape.rotation.z);
          return p;
        });

        const projected = rotated.map(p => project(p, scale));

        ctx.strokeStyle = color;
        ctx.lineWidth = 1.5;

        shape.edges.forEach(([start, end]) => {
          const p1 = projected[start];
          const p2 = projected[end];
          
          ctx.beginPath();
          ctx.moveTo(shape.position.x + p1.x, shape.position.y + p1.y);
          ctx.lineTo(shape.position.x + p2.x, shape.position.y + p2.y);
          ctx.stroke();
        });

        rotated.forEach((_, i) => {
          const p = projected[i];
          ctx.beginPath();
          ctx.arc(shape.position.x + p.x, shape.position.y + p.y, 3, 0, Math.PI * 2);
          ctx.fillStyle = color;
          ctx.fill();
        });
      });

      animationId = requestAnimationFrame(animate);
    };

    animate(0);

    window.addEventListener('resize', resizeCanvas);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none opacity-25"
      style={{ width: '100%', height: '100%' }}
    />
  );
}
