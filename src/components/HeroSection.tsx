import { Button } from "@/components/ui/button";
import { Heart, ArrowRight } from "lucide-react";
import heroIllustration from "@/assets/hero-illustration.png";

import { Link } from "react-router-dom";

const HeroSection = () => {
  return (
    <section className="relative min-h-screen hero-gradient overflow-hidden pt-20">
      {/* Background decorative elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 left-10 opacity-10">
          <Heart className="h-32 w-32 text-card fill-card" />
        </div>
        <div className="absolute bottom-40 right-20 opacity-10">
          <Heart className="h-48 w-48 text-card fill-card" />
        </div>
        <div className="absolute top-1/2 left-1/4 opacity-5">
          <Heart className="h-64 w-64 text-card fill-card" />
        </div>
      </div>

      <div className="container mx-auto px-4 lg:px-8 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-8 items-center min-h-[calc(100vh-5rem)]">
          {/* Left Content */}
          <div className="text-card space-y-8 animate-fade-in-left">
            <div className="inline-flex items-center gap-2 bg-card/10 backdrop-blur-sm rounded-full px-4 py-2 text-sm">
              <Heart className="h-4 w-4 fill-card animate-heartbeat" />
              <span>Save Lives Today</span>
            </div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold leading-tight">
              Blood & Organ
              <br />
              <span className="relative">
                Donation
                <svg
                  className="absolute -bottom-2 left-0 w-full"
                  viewBox="0 0 300 12"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M2 10C50 2 150 2 298 10"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                    className="opacity-40"
                  />
                </svg>
              </span>
            </h1>

            <p className="text-lg lg:text-xl text-card/90 max-w-lg leading-relaxed">
              Your donation can save up to 8 lives. Join thousands of heroes who
              give the gift of life every day. Every drop counts, every organ
              matters.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link to="/dashboard">
                <Button variant="hero" size="xl" className="group">
                  Get Started
                  <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
              <a href="#education-hub">
                <Button variant="hero-outline" size="xl">
                  Learn More
                </Button>
              </a>
            </div>

            {/* Stats */}

          </div>

          {/* Right Illustration */}
          <div className="relative animate-fade-in-right">
            <div className="relative z-10">
              <img
                src={heroIllustration}
                alt="Blood donation illustration showing a nurse assisting a patient"
                className="w-full max-w-lg mx-auto lg:max-w-none rounded-3xl shadow-2xl animate-float"
              />
            </div>
            {/* Decorative circle behind illustration */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-card/5 rounded-full blur-3xl" />
          </div>
        </div>
      </div>

      {/* Wave separator */}
      <div className="absolute bottom-0 left-0 right-0">
        <svg
          viewBox="0 0 1440 120"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full"
        >
          <path
            d="M0 120V60C240 20 480 0 720 0C960 0 1200 20 1440 60V120H0Z"
            fill="hsl(var(--background))"
          />
        </svg>
      </div>
    </section>
  );
};

export default HeroSection;
