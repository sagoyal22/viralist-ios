
import React, { useEffect, useRef, useState } from "react";
import { Button } from '@/components/ui/button';
import { ArrowRight, Star, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from "@/lib/utils";
import heroImage from '@/assets/hero-influencers.jpg';
import LottieAnimation from './LottieAnimation';

const Hero = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const [lottieData, setLottieData] = useState<any>(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    // Check if mobile on mount and when window resizes
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    // Load .lottie file (dotLottie format) - optional animation
    fetch('/viralist-hero.lottie')
      .then(response => response.arrayBuffer())
      .then(buffer => {
        setLottieData('/viralist-hero.lottie');
      })
      .catch(error => {
        console.log("No Lottie animation found, using static image");
        setLottieData(null);
      });
  }, []);

  useEffect(() => {
    // Skip 3D effect on mobile
    if (isMobile) return;
    
    const handleMouseMove = (e: MouseEvent) => {
      if (!containerRef.current || !imageRef.current) return;
      
      const {
        left,
        top,
        width,
        height
      } = containerRef.current.getBoundingClientRect();
      const x = (e.clientX - left) / width - 0.5;
      const y = (e.clientY - top) / height - 0.5;

      imageRef.current.style.transform = `perspective(1000px) rotateY(${x * 5}deg) rotateX(${-y * 5}deg) scale3d(1.05, 1.05, 1.05)`;
    };
    
    const handleMouseLeave = () => {
      if (!imageRef.current) return;
      imageRef.current.style.transform = `perspective(1000px) rotateY(0deg) rotateX(0deg) scale3d(1, 1, 1)`;
    };
    
    const container = containerRef.current;
    if (container) {
      container.addEventListener("mousemove", handleMouseMove);
      container.addEventListener("mouseleave", handleMouseLeave);
    }
    
    return () => {
      if (container) {
        container.removeEventListener("mousemove", handleMouseMove);
        container.removeEventListener("mouseleave", handleMouseLeave);
      }
    };
  }, [isMobile]);
  
  useEffect(() => {
    // Skip parallax on mobile
    if (isMobile) return;
    
    const handleScroll = () => {
      const scrollY = window.scrollY;
      const elements = document.querySelectorAll('.parallax');
      elements.forEach(el => {
        const element = el as HTMLElement;
        const speed = parseFloat(element.dataset.speed || '0.1');
        const yPos = -scrollY * speed;
        element.style.transform = `translateY(${yPos}px)`;
      });
    };
    
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isMobile]);

  return (
    <section className="relative min-h-screen flex items-center px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-pink-50/80 via-white to-pink-50/60 overflow-hidden">
      {/* Enhanced floating elements with parallax */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 animate-bounce parallax" data-speed="0.2">
          <Star className="w-6 h-6 text-pink-400 opacity-60" />
        </div>
        <div className="absolute top-40 right-20 animate-pulse parallax" data-speed="0.15" style={{ animationDelay: '1s' }}>
          <Sparkles className="w-8 h-8 text-purple-400 opacity-50" />
        </div>
        <div className="absolute bottom-40 left-20 animate-bounce parallax" data-speed="0.25" style={{ animationDelay: '2s' }}>
          <Star className="w-4 h-4 text-pink-300 opacity-70" />
        </div>
        <div className="absolute top-60 left-1/3 animate-pulse parallax" data-speed="0.1" style={{ animationDelay: '0.5s' }}>
          <Sparkles className="w-5 h-5 text-purple-300 opacity-40" />
        </div>
        
        {/* Large background gradients */}
        <div className="absolute -top-[10%] -right-[5%] w-1/2 h-[70%] bg-gradient-to-br from-pink-200/30 to-purple-200/30 opacity-20 blur-3xl rounded-full parallax" data-speed="0.05"></div>
        <div className="absolute bottom-0 left-1/4 w-64 h-64 bg-gradient-to-br from-purple-100/30 to-pink-100/30 rounded-full blur-3xl parallax" data-speed="0.08"></div>
      </div>
      
      <div className="max-w-7xl mx-auto relative z-10" ref={containerRef}>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center max-w-5xl mx-auto">
          {/* Left content */}
          <div className="text-left animate-fade-in">
            <div className="inline-flex items-center px-4 py-2 bg-pink-100 text-pink-700 rounded-full text-base font-medium mb-6 hover-scale transition-all duration-300">
              <span className="mr-2 inline-flex items-center justify-center w-5 h-5 rounded-full bg-pink-500 text-white text-sm">01</span>
              Purpose
            </div>
            
            <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight text-gray-900 animate-fade-in" style={{ animationDelay: '0.2s' }}>
              Viralist: Where 
              <span className="text-gradient block animate-fade-in" style={{ animationDelay: '0.4s' }}> Influence Meets </span>
              <span className="animate-fade-in" style={{ animationDelay: '0.6s' }}>Local Business</span>
            </h1>
            
            <p className="text-xl text-gray-600 mb-8 max-w-xl leading-relaxed animate-fade-in font-normal" style={{ animationDelay: '0.8s' }}>
              With Viralist, you get to experience and enjoy your favorite local brands while helping them grow.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 animate-fade-in" style={{ animationDelay: '1s' }}>
              <Button 
                asChild
                size="lg" 
                className="gradient-black-to-pink text-white font-medium px-12 py-6 text-xl rounded-full transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105 group border border-white/20"
              >
                <Link 
                  to="/auth?type=influencer" 
                  className="no-underline flex items-center justify-center"
                >
                  Start Now
                  <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform duration-300" />
                </Link>
              </Button>
            </div>
          </div>

          {/* Right image/animation */}
          <div className="relative lg:flex justify-center items-center -mt-8 animate-fade-in" style={{ animationDelay: '0.5s' }}>
            {lottieData ? (
              <div className="relative z-10 animate-fade-in" style={{ animationDelay: "0.9s" }}>
                <LottieAnimation 
                  animationPath={lottieData} 
                  className="w-full h-auto max-w-lg mx-auto"
                  loop={true}
                  autoplay={true}
                />
              </div>
            ) : (
              <div className="relative overflow-hidden rounded-3xl shadow-lg hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 border border-pink-100 group">
                {/* Animated background glow */}
                <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-pink-100 to-purple-100 opacity-0 group-hover:opacity-50 transition-opacity duration-500"></div>
                
                {/* Floating particles */}
                <div className="absolute inset-0 overflow-hidden rounded-3xl pointer-events-none">
                  <div className="absolute top-4 right-4 w-2 h-2 bg-pink-400 rounded-full animate-pulse opacity-60"></div>
                  <div className="absolute bottom-8 left-8 w-3 h-3 bg-purple-400 rounded-full animate-bounce opacity-50" style={{ animationDelay: '1s' }}></div>
                  <div className="absolute top-1/3 left-4 w-1.5 h-1.5 bg-pink-300 rounded-full animate-pulse opacity-70" style={{ animationDelay: '2s' }}></div>
                </div>
                
                <img 
                  ref={imageRef}
                  src={heroImage}
                  alt="Diverse group of influencers collaborating with local businesses"
                  className="relative z-10 w-full h-auto max-w-2xl lg:max-w-none object-cover rounded-3xl mx-auto transition-transform duration-500 ease-out"
                  style={{ transformStyle: 'preserve-3d' }}
                />
                
                {/* Hover indicator */}
                <div className="absolute bottom-0 left-1/2 w-0 h-1 bg-gradient-to-r from-purple-500 to-pink-500 group-hover:w-full group-hover:left-0 transition-all duration-500 rounded-t-full"></div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
