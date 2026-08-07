import { useState } from 'react';
import MatrixGrid from './MatrixGrid';

interface TimelineEvent {
  year: string;
  title: string;
  company: string;
  description: string;
  highlight?: boolean;
}

const timelineEvents: TimelineEvent[] = [
  { year: '1997', title: 'Started Digital Journey', company: 'Aarhus Business College', description: 'Datamatikker degree - Beginning of professional web development' },
  { year: '2000', title: 'Senior Developer', company: 'dba.dk', description: 'Built Danish free ads platform, CMS architecture, Swedish subsidiary annonsdirekt.se', highlight: true },
  { year: '2007', title: 'Product Manager', company: 'Visiolink.com', description: 'Online video and chat communications products, PDF flip-page viewer' },
  { year: '2009', title: 'Founded DejligLama', company: 'DejligLama', description: 'WordPress specialized company for 8+ years', highlight: true },
  { year: '2018', title: 'WordPress Core GDPR', company: 'WordPress.org', description: 'Core-privacy component maintainer, implemented GDPR functionality ahead of May 25th deadline', highlight: true },
  { year: '2022', title: 'WordPress Evangelist', company: 'one.com', description: 'Community strategy, sponsored WordCamp Europe in Porto' },
  { year: '2023', title: 'Digital Hospitality & Partnerships', company: 'Kulturværftet', description: 'Audience development, digital strategy, developed Liveforbundet concert subscription platform', highlight: true },
  { year: '2025', title: 'PS I Love You', company: 'AI powered Death Tech platform', description: 'Co-founder', highlight: true },
];

export default function TimelineSection() {
  const [activeYear, setActiveYear] = useState<string | null>(null);

  return (
    <section id="timeline" className="py-24 px-6 relative overflow-hidden">
      <MatrixGrid />
      <div className="max-w-7xl mx-auto relative z-10">
        <h2 className="text-4xl md:text-5xl font-bold mb-4">
          <span className="text-foreground">Journey Through</span>{' '}
          <span className="text-cyan">Digital Evolution</span>
        </h2>
        <p className="text-muted-foreground font-mono text-sm mb-16">
          1997 - 2025
        </p>

        <div className="relative">
          <div className="hidden md:block absolute left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-cyan/50 via-purple/50 to-cyan/50" />
          
          <div className="space-y-12">
            {timelineEvents.map((event, index) => (
              <div 
                key={event.year}
                className={`relative flex items-center ${
                  index % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'
                }`}
                onMouseEnter={() => setActiveYear(event.year)}
                onMouseLeave={() => setActiveYear(null)}
                data-testid={`timeline-event-${event.year}`}
              >
                <div className={`w-full md:w-5/12 ${index % 2 === 0 ? 'md:text-right md:pr-12' : 'md:pl-12'}`}>
                  <div className={`inline-block p-6 rounded-lg border transition-all duration-300 ${
                    event.highlight 
                      ? 'border-cyan/50 bg-card/50 backdrop-blur-sm' 
                      : 'border-border bg-card/30'
                  } ${activeYear === event.year ? 'scale-105 shadow-lg shadow-cyan/20' : ''}`}>
                    <div className="font-mono text-sm text-cyan mb-2">{event.year}</div>
                    <h3 className="text-xl font-semibold mb-1">{event.title}</h3>
                    <div className="text-muted-foreground font-medium mb-2">{event.company}</div>
                    <p className="text-sm text-muted-foreground">{event.description}</p>
                  </div>
                </div>

                <div className="hidden md:flex absolute left-1/2 -translate-x-1/2 items-center justify-center w-8 h-8 rounded-full border-2 border-cyan bg-background z-10">
                  {event.highlight && (
                    <div className="w-3 h-3 rounded-full bg-cyan animate-pulse" />
                  )}
                </div>

                <div className="hidden md:block w-5/12" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
