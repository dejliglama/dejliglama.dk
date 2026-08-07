import speakingPath from '@assets/im-actually-happy-but-talking-passionated-about-gutenberg_1759753381558.png';
import profile1Path from '@assets/046_400x400_1759753381558.jpg';
import profile2Path from '@assets/kaare_1759753381558.png';

export default function AboutSection() {
  return (
    <section className="py-24 px-6 bg-card/20">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              <span className="text-foreground">About</span>{' '}
              <span className="text-purple">Kåre</span>
            </h2>
            
            <div className="space-y-4 text-muted-foreground leading-relaxed">
              <p>
                Having worked with websites professionally since 1999, I've built and consulted on numerous websites and online services over the years.
              </p>
              
              <p>
                With a programmer's background, I helped build the Danish free ads platform <span className="text-foreground font-semibold">dba.dk</span>, managed a Swedish subsidiary, and shaped PDF flip-page viewers as a product owner.
              </p>
              
              <p>
                After running <span className="text-foreground font-semibold">DejligLama</span> for 8 years - a WordPress specialized company with remote collaborations across Scandinavia - I threw significant hours into e-Privacy and GDPR during 2018.
              </p>
              
              <p className="text-foreground font-medium">
                The outcome: helped implement GDPR functionality into WordPress core, from sketches on paper to the first implementation well ahead of the May 25th deadline, as WordPress core-privacy component maintainer.
              </p>
              
              <p>
                I'm an entrepreneurial minded person with a keen digital sense and an ability to link the business side with the technology side - excelling in understanding business needs and developing concepts and digital strategies to support growth.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <img 
                src={speakingPath} 
                alt="Speaking at WordCamp Europe 2019"
                className="w-full h-64 object-cover rounded-lg border border-purple/30"
                data-testid="img-speaking"
              />
              <p className="text-sm text-muted-foreground mt-2 font-mono">
                WordCamp Europe 2019 - Gutenberg Presentation
              </p>
            </div>
            <div>
              <img 
                src={profile1Path} 
                alt="Kåre Mulvad Steffensen"
                className="w-full h-64 object-cover rounded-lg border border-border"
                data-testid="img-profile-1"
              />
            </div>
            <div>
              <img 
                src={profile2Path} 
                alt="Kåre Mulvad Steffensen contemplative"
                className="w-full h-64 object-cover rounded-lg border border-border"
                data-testid="img-profile-2"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
