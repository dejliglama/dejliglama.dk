import NeuralBackground from '../NeuralBackground';

export default function NeuralBackgroundExample() {
  return (
    <div className="relative h-96 bg-background">
      <NeuralBackground />
      <div className="relative z-10 flex items-center justify-center h-full">
        <p className="text-foreground">Neural Network Animation</p>
      </div>
    </div>
  );
}
