import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ExternalLink } from 'lucide-react';
import gdprSketchPath from '@assets/gdpr-wordpress-first-draw_1759753381558.webp';
import speakingPath from '@assets/im-actually-happy-but-talking-passionated-about-gutenberg_1759753381558.png';

interface Project {
  title: string;
  role: string;
  description: string;
  tags: string[];
  image?: string;
  link?: string;
  featured?: boolean;
}

const projects: Project[] = [
  {
    title: 'WordPress GDPR Core Implementation',
    role: 'Core Privacy Component Maintainer',
    description: 'Led implementation of GDPR functionality into WordPress core, from initial sketches to production release ahead of May 25th deadline. Helped 19.5 million websites achieve GDPR compliance.',
    tags: ['WordPress', 'GDPR', 'Privacy', 'Open Source'],
    image: gdprSketchPath,
    featured: true,
  },
  {
    title: 'dba.dk - Danish Free Ads Platform',
    role: 'Senior Developer',
    description: 'Built and scaled one of Denmark\'s largest free ads platforms. Developed CMS architecture, managed Swedish subsidiary annonsdirekt.se.',
    tags: ['Platform Development', 'CMS', 'Architecture'],
    featured: true,
  },
  {
    title: 'Kulturværftet',
    role: 'Webmaster',
    description: 'Managing digital presence and web solutions for cultural center in Helsingør since 2019.',
    tags: ['WordPress', 'Web Management'],
  },
  {
    title: 'WordCamp Europe 2019',
    role: 'Speaker & Community Leader',
    description: 'Presented on Gutenberg at WordCamp Europe. Led one.com\'s sponsorship efforts for WordCamp Europe in Porto.',
    tags: ['Community', 'Speaking', 'WordPress'],
    image: speakingPath,
  },
];

export default function FeaturedWorkSection() {
  return (
    <section id="work" className="py-24 px-6 bg-card/20">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-4xl md:text-5xl font-bold mb-4">
          <span className="text-foreground">Featured</span>{' '}
          <span className="text-purple">Projects</span>
        </h2>
        <p className="text-muted-foreground mb-16 max-w-2xl">
          Highlights from 25+ years of building digital platforms, contributing to open source, and shaping the web.
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {projects.map((project, index) => (
            <Card 
              key={index}
              className={`p-6 border hover-elevate transition-all duration-300 ${
                project.featured ? 'lg:col-span-2 border-purple/30' : 'border-border'
              }`}
              data-testid={`project-card-${index}`}
            >
              <div className={`flex flex-col ${project.featured && project.image ? 'md:flex-row gap-6' : ''}`}>
                {project.image && (
                  <div className={`${project.featured ? 'md:w-1/3' : 'mb-4'} rounded-lg overflow-hidden`}>
                    <img 
                      src={project.image} 
                      alt={project.title}
                      className="w-full h-48 object-cover"
                      data-testid={`img-project-${index}`}
                    />
                  </div>
                )}
                
                <div className={project.featured && project.image ? 'md:w-2/3' : ''}>
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="text-2xl font-semibold mb-1">{project.title}</h3>
                      <p className="text-cyan font-mono text-sm">{project.role}</p>
                    </div>
                    {project.link && (
                      <a 
                        href={project.link} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-muted-foreground hover:text-cyan transition-colors"
                        data-testid={`link-project-${index}`}
                      >
                        <ExternalLink className="w-5 h-5" />
                      </a>
                    )}
                  </div>
                  
                  <p className="text-muted-foreground mb-4">{project.description}</p>
                  
                  <div className="flex flex-wrap gap-2">
                    {project.tags.map((tag, tagIndex) => (
                      <Badge key={tagIndex} variant="secondary" className="font-mono text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
