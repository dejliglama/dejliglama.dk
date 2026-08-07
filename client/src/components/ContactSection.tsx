import { Button } from '@/components/ui/button';
import { Mail, Linkedin, Globe } from 'lucide-react';
import CircuitPathways from './CircuitPathways';

export default function ContactSection() {
  return (
    <section id="contact" className="py-24 px-6 relative overflow-hidden">
      <CircuitPathways />
      <div className="absolute inset-0 bg-gradient-to-br from-cyan/5 via-transparent to-purple/5 pointer-events-none" />
      
      <div className="max-w-4xl mx-auto text-center relative z-10">
        <h2 className="text-4xl md:text-6xl font-bold mb-6">
          Let's Build Something
          <span className="block text-cyan mt-2">Extraordinary</span>
        </h2>
        
        <p className="text-muted-foreground text-lg mb-12 max-w-2xl mx-auto">
          Need help with your next digital project? Whether it's WordPress development, digital strategy, or AI Powered - let's talk.
        </p>

        <div className="flex flex-wrap gap-4 justify-center mb-12">
          <Button 
            size="lg"
            className="group"
            onClick={() => window.location.href = 'mailto:core@dejliglama.dk'}
            data-testid="button-email"
          >
            <Mail className="w-5 h-5 mr-2 group-hover:scale-110 transition-transform" />
            core@dejliglama.dk
          </Button>
          
          <Button 
            size="lg" 
            variant="outline"
            onClick={() => window.open('https://www.linkedin.com/in/mulvad', '_blank')}
            data-testid="button-linkedin"
            className="backdrop-blur-sm"
          >
            <Linkedin className="w-5 h-5 mr-2" />
            LinkedIn
          </Button>
        </div>

        <div className="flex flex-wrap gap-6 justify-center text-sm text-muted-foreground">
          <a 
            href="https://www.dejliglama.dk" 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-center gap-2 hover:text-cyan transition-colors"
            data-testid="link-dejliglama"
          >
            <Globe className="w-4 h-4" />
            dejliglama.dk
          </a>
        </div>

        <div className="mt-16 pt-8 border-t border-border">
          <p className="text-sm text-muted-foreground">
            <span className="font-mono text-cyan">Denmark</span> • 25+ Years of Digital Excellence
          </p>
        </div>
      </div>
    </section>
  );
}
