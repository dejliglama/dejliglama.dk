import { useState, useEffect } from 'react';

interface GlitchTextProps {
  text: string;
  className?: string;
  glitchOnHover?: boolean;
}

export default function GlitchText({ text, className = '', glitchOnHover = false }: GlitchTextProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [displayText, setDisplayText] = useState(text);
  const [showCursor, setShowCursor] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [staticNoise, setStaticNoise] = useState('');

  useEffect(() => {
    if (isHovered && !isAnimating && glitchOnHover) {
      setIsAnimating(true);
      setShowCursor(true);
      
      const words = text.split(' ');
      let currentText = text;
      
      const deleteWords = async () => {
        for (let i = words.length - 1; i >= 0; i--) {
          await new Promise(resolve => setTimeout(resolve, 600));
          const remainingWords = words.slice(0, i).join(' ');
          currentText = remainingWords;
          setDisplayText(remainingWords);
        }
        
        await new Promise(resolve => setTimeout(resolve, 400));
        
        const newText = 'DejligLama';
        for (let i = 0; i <= newText.length; i++) {
          await new Promise(resolve => setTimeout(resolve, 150));
          setDisplayText(newText.slice(0, i));
        }
        
        await new Promise(resolve => setTimeout(resolve, 800));
        
        for (let i = newText.length; i >= 0; i--) {
          await new Promise(resolve => setTimeout(resolve, 80));
          setDisplayText(newText.slice(0, i));
        }
        
        await new Promise(resolve => setTimeout(resolve, 400));
        
        for (let i = 0; i <= text.length; i++) {
          await new Promise(resolve => setTimeout(resolve, 80));
          setDisplayText(text.slice(0, i));
        }
        
        await new Promise(resolve => setTimeout(resolve, 500));
        setShowCursor(false);
        setIsAnimating(false);
      };
      
      deleteWords();
    } else if (!isHovered && !isAnimating) {
      setDisplayText(text);
      setShowCursor(false);
    }
  }, [isHovered, text, glitchOnHover, isAnimating]);

  useEffect(() => {
    if (isHovered && glitchOnHover) {
      const interval = setInterval(() => {
        const chars = '!<>-_\\/[]{}—=+*^?#________';
        const noise = Array.from({ length: Math.floor(Math.random() * 3) + 1 })
          .map(() => chars[Math.floor(Math.random() * chars.length)])
          .join('');
        setStaticNoise(noise);
      }, 50);
      
      return () => clearInterval(interval);
    } else {
      setStaticNoise('');
    }
  }, [isHovered, glitchOnHover]);

  return (
    <span 
      className={`relative inline-block ${className}`}
      onMouseEnter={() => glitchOnHover && setIsHovered(true)}
      onMouseLeave={() => {
        if (glitchOnHover && !isAnimating) {
          setIsHovered(false);
        }
      }}
    >
      <span className="relative z-10">
        {displayText}
        {showCursor && <span className="animate-pulse">_</span>}
      </span>
      {isHovered && staticNoise && (
        <>
          <span 
            className="absolute top-0 left-0 text-cyan/60 z-0 pointer-events-none"
            style={{ 
              transform: `translate(${Math.random() * 4 - 2}px, ${Math.random() * 4 - 2}px)`,
            }}
          >
            {staticNoise}
          </span>
          <span 
            className="absolute top-0 right-0 text-purple/60 z-0 pointer-events-none"
            style={{ 
              transform: `translate(${Math.random() * 4 - 2}px, ${Math.random() * 4 - 2}px)`,
            }}
          >
            {staticNoise}
          </span>
        </>
      )}
    </span>
  );
}
