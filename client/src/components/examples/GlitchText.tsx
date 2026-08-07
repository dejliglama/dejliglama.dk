import GlitchText from '../GlitchText';

export default function GlitchTextExample() {
  return (
    <div className="p-8 bg-background">
      <GlitchText 
        text="Kåre Mulvad Steffensen" 
        className="text-4xl font-bold"
        glitchOnHover={true}
      />
    </div>
  );
}
