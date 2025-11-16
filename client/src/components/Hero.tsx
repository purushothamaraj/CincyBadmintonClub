import { Button } from "@/components/ui/button";
import { Calendar } from "lucide-react";
import heroImage from '@assets/generated_images/Badminton_court_hero_image_83667814.png'

interface HeroProps {
  onGetStarted?: () => void;
}

export function Hero({ onGetStarted }: HeroProps) {
  return (
    <div className="relative h-96 w-full overflow-hidden rounded-lg">
      <img 
        src={heroImage} 
        alt="Badminton court" 
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/50 to-black/70" />
      <div className="relative h-full flex flex-col items-center justify-center text-center px-4">
        <h1 className="text-5xl font-bold text-white mb-4">
          Cincy Badminton Club
        </h1>
        <p className="text-xl text-white/90 mb-8 max-w-2xl">
          Join our vibrant community for exciting badminton sessions every week
        </p>
        <Button 
          size="lg" 
          variant="default"
          className="backdrop-blur-sm"
          onClick={onGetStarted}
          data-testid="button-get-started"
        >
          <Calendar className="mr-2 h-5 w-5" />
          View Schedule
        </Button>
      </div>
    </div>
  );
}
