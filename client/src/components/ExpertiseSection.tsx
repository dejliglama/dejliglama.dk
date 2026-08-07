import { useState, useEffect } from 'react';
import GeometricWireframes from './GeometricWireframes';

const expertiseCategories = [
  {
    category: 'WordPress Core',
    skills: ['Core Contributor', 'GDPR Privacy', 'Gutenberg', 'Plugin Development'],
  },
  {
    category: 'Digital Strategy',
    skills: ['Platform Architecture', 'Product Management', 'Digital Consulting', 'Business Growth'],
  },
  {
    category: 'Development',
    skills: ['Full-Stack', 'CMS Development', 'API Integration', 'Database Design'],
  },
  {
    category: 'Leadership',
    skills: ['Team Management', 'Remote Teams', 'Community Building', 'Public Speaking'],
  },
];

export default function ExpertiseSection() {
  const [activeCategory, setActiveCategory] = useState(0);
  const [matrixEffect, setMatrixEffect] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setMatrixEffect(true);
      setTimeout(() => {
        setActiveCategory((prev) => (prev + 1) % expertiseCategories.length);
        setMatrixEffect(false);
      }, 200);
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  return (
    <section className="py-24 px-6 relative overflow-hidden">
      <GeometricWireframes />
      <div className="max-w-7xl mx-auto relative z-10">
        <h2 className="text-4xl md:text-5xl font-bold mb-4">
          <span className="text-foreground">Expertise</span>{' '}
          <span className="text-cyan">Matrix</span>
        </h2>
        <p className="text-muted-foreground mb-16 max-w-2xl">
          Core competencies developed over 25+ years at the forefront of digital innovation.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {expertiseCategories.map((cat, index) => (
            <div
              key={cat.category}
              className={`p-6 rounded-lg border transition-all duration-300 cursor-pointer ${
                activeCategory === index
                  ? 'border-cyan bg-card/50 backdrop-blur-sm scale-105'
                  : 'border-border bg-card/20 hover-elevate'
              }`}
              onClick={() => setActiveCategory(index)}
              data-testid={`expertise-category-${index}`}
            >
              <h3 className="font-mono text-lg font-semibold mb-4 text-cyan">
                {'> '}{cat.category}
              </h3>
              <ul className="space-y-2">
                {cat.skills.map((skill, skillIndex) => (
                  <li
                    key={skillIndex}
                    className={`text-sm transition-all duration-200 ${
                      matrixEffect && activeCategory === index
                        ? 'opacity-0 translate-x-2'
                        : 'opacity-100 translate-x-0'
                    } ${
                      activeCategory === index
                        ? 'text-foreground'
                        : 'text-muted-foreground'
                    }`}
                    style={{ transitionDelay: `${skillIndex * 50}ms` }}
                  >
                    <span className="text-cyan/50 mr-2">▹</span>
                    {skill}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
