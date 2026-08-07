import GlitchText from './GlitchText';
import NeuralBackground from './NeuralBackground';
import { Button } from '@/components/ui/button';
import { ArrowDown } from 'lucide-react';
import logoPath from '@assets/dejliglamalogo-head_400x400_1759753381558.png';

export default function HeroSection() {
  const scrollToContent = () => {
    const nextSection = document.getElementById('timeline');
    nextSection?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      <NeuralBackground />
      
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/50 to-background pointer-events-none" />
      
      <div className="absolute inset-0 opacity-10 pointer-events-none">
        <div className="absolute inset-0" style={{
          backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,255,255,0.03) 2px, rgba(0,255,255,0.03) 4px)',
        }} />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-6 text-center">
        <div className="mb-6">
          <img 
            src={logoPath} 
            alt="DejligLama Logo" 
            className="w-24 h-24 mx-auto mb-8 opacity-90 hover:opacity-100 transition-opacity"
            data-testid="img-logo"
          />
        </div>
        
        <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold mb-6 tracking-tight">
          <GlitchText text="Kåre Mulvad Steffensen" glitchOnHover />
        </h1>
        
        <div className="font-mono text-lg md:text-xl text-cyan mb-4 tracking-wider">
          <span className="opacity-60">{'> '}</span>
          <span className="animate-pulse">25+ Years Pioneering Digital Platforms</span>
          <span className="animate-pulse">_</span>
        </div>
        
        <p className="text-muted-foreground text-lg md:text-xl max-w-3xl mx-auto mb-12">
          Digital Strategy and product development
        </p>

        <div className="flex flex-wrap gap-4 justify-center mb-16">
          <Button 
            size="lg"
            data-testid="button-contact"
            onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}
          >
            Get in Touch
          </Button>
          <Button 
            size="lg" 
            variant="outline"
            data-testid="button-work"
            onClick={() => document.getElementById('work')?.scrollIntoView({ behavior: 'smooth' })}
            className="backdrop-blur-sm"
          >
            View Work
          </Button>
        </div>

        <button 
          onClick={scrollToContent}
          className="absolute bottom-6 left-1/2 -translate-x-1/2 text-muted-foreground hover:text-cyan transition-colors animate-bounce"
          data-testid="button-scroll-down"
          aria-label="Scroll down"
        >
          <ArrowDown className="w-6 h-6" />
        </button>
      </div>
    </section>
  );
}
