import { Linkedin, ChevronDown, ChevronUp } from 'lucide-react';
import { useEffect, useState, useRef } from 'react';
import { Button } from '@/components/ui/button';

export default function LinkedInSection() {
  const [isExpanded, setIsExpanded] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://widgets.sociablekit.com/linkedin-profile-posts/widget.js';
    script.defer = true;
    document.body.appendChild(script);

    return () => {
      if (document.body.contains(script)) {
        document.body.removeChild(script);
      }
    };
  }, []);

  return (
    <section className="py-24 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center gap-3 mb-4">
          <Linkedin className="w-8 h-8 text-cyan" />
          <h2 className="text-4xl md:text-5xl font-bold">
            <span className="text-foreground">Latest from</span>{' '}
            <span className="text-cyan">LinkedIn</span>
          </h2>
        </div>
        <p className="text-muted-foreground mb-12 max-w-2xl">
          Insights, thoughts, and updates from my professional network
        </p>

        <div className="relative">
          <div 
            className={`transition-all duration-300 ease-in-out ${
              isExpanded ? 'max-h-none' : 'max-h-[600px] overflow-hidden'
            }`}
          >
            <div 
              className="sk-ww-linkedin-profile-post" 
              data-embed-id="25607082"
              data-testid="linkedin-widget"
            />
          </div>
          
          {!isExpanded && (
            <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent pointer-events-none" />
          )}
        </div>

        <div className="flex justify-center mt-8">
          <Button
            ref={buttonRef}
            variant="outline"
            size="default"
            onClick={() => {
              if (isExpanded) {
                setIsExpanded(false);
                setTimeout(() => {
                  buttonRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }, 100);
              } else {
                setIsExpanded(true);
              }
            }}
            data-testid="button-toggle-linkedin"
            className="gap-2"
          >
            {isExpanded ? (
              <>
                Show Less
                <ChevronUp className="w-4 h-4" />
              </>
            ) : (
              <>
                Show More
                <ChevronDown className="w-4 h-4" />
              </>
            )}
          </Button>
        </div>
      </div>
    </section>
  );
}
