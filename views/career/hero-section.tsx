import { ImageBackground } from "@/components/image-background";
import Navbar from "@/components/navbar/navbar";

type Props = {
  headingAsP?: boolean;
};

const HeroSection = ({ headingAsP }: Props = {}) => {
  return (
    <div>
      <ImageBackground
        src="/assets/hero-banners/careers-hero.webp"
        overlayOpacity={0.6}
        alt="landing-hero"
        width={1000}
        height={1000}
      >
        <div className="w-screen h-[500px] flex items-center justify-between flex-col text-white px-4 sm:px-6">
          <Navbar />
          {headingAsP ? (
            <p className="text-center justify-start text-white text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-light">
              Career
            </p>
          ) : (
            <h1 className="text-center justify-start text-white text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-light">
              Career
            </h1>
          )}
          <div className="h-16" />
        </div>
      </ImageBackground>
    </div>
  );
};

export default HeroSection;
