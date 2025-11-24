import React from 'react';
import { ArrowRight, Sparkles, Shirt, Camera, Layers, Wand2 } from 'lucide-react';

interface LandingPageProps {
  onGetStarted: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onGetStarted }) => {
  return (
    <div className="flex flex-col animate-fade-in">
      
      {/* HERO SECTION */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden bg-stone-50">
        <div className="absolute inset-0 z-0 opacity-10 pointer-events-none">
           <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(#d4af37_1px,transparent_1px)] [background-size:20px_20px]"></div>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 z-10 grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-8 text-center lg:text-left pt-20 lg:pt-0">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-vogue-black/5 border border-vogue-black/10 text-xs font-bold tracking-widest uppercase">
              <Sparkles size={12} className="text-vogue-gold" />
              <span>Powered by Gemini 3 Pro</span>
            </div>
            
            <h1 className="font-serif text-5xl md:text-7xl leading-[1.1] text-vogue-black">
              The Personal Stylist <br/>
              <span className="italic text-gray-400">Everyone Needs.</span>
            </h1>
            
            <p className="text-xl text-gray-600 font-light max-w-xl mx-auto lg:mx-0 leading-relaxed">
              Upload a single item from your closet. Our AI analyzes fabric, cut, and color theory to curate complete runway-ready outfits—visualized on you instantly.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <button 
                onClick={onGetStarted}
                className="px-8 py-4 bg-vogue-black text-white rounded-full font-medium text-lg hover:bg-gray-800 transition-all shadow-xl hover:shadow-2xl flex items-center justify-center gap-2 group"
              >
                Start Styling Now
                <ArrowRight className="group-hover:translate-x-1 transition-transform" />
              </button>
              <button className="px-8 py-4 bg-white text-vogue-black border border-gray-200 rounded-full font-medium text-lg hover:bg-gray-50 transition-all flex items-center justify-center gap-2">
                View Gallery
              </button>
            </div>
          </div>

          <div className="relative h-[600px] w-full hidden lg:block">
             <div className="absolute top-10 right-10 w-80 h-[450px] bg-white p-4 shadow-2xl rounded-lg transform rotate-3 transition-transform hover:rotate-0 duration-500 z-20">
                <img src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80" className="w-full h-full object-cover rounded" alt="Model Result" />
                <div className="absolute bottom-8 left-8 bg-white/90 backdrop-blur px-4 py-2 rounded shadow-sm">
                   <p className="font-serif text-sm font-bold">Business Chic</p>
                </div>
             </div>
             <div className="absolute top-20 left-10 w-72 h-[400px] bg-white p-3 shadow-xl rounded-lg transform -rotate-6 transition-transform hover:-rotate-2 duration-500 z-10">
                <img src="https://images.unsplash.com/photo-1550614000-4b9519e02a48?auto=format&fit=crop&w=800&q=80" className="w-full h-full object-cover rounded" alt="Flatlay Result" />
             </div>
             <div className="absolute bottom-20 left-32 w-48 h-48 bg-white p-2 shadow-lg rounded-lg transform rotate-12 z-30">
                <img src="https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=800&q=80" className="w-full h-full object-cover rounded" alt="Input Item" />
                <div className="absolute -top-3 -right-3 w-8 h-8 bg-vogue-black text-white rounded-full flex items-center justify-center text-xs font-bold">
                    1
                </div>
             </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4">
           <div className="text-center mb-16 space-y-4">
              <h2 className="font-serif text-4xl font-bold">From Chaos to Curation</h2>
              <p className="text-gray-500 max-w-2xl mx-auto">Stop staring at your wardrobe wondering "what goes with this?" Let Vogue.ai handle the creative direction.</p>
           </div>

           <div className="grid md:grid-cols-3 gap-12">
              <div className="text-center space-y-4 group">
                 <div className="w-20 h-20 mx-auto bg-gray-50 rounded-full flex items-center justify-center group-hover:bg-vogue-black transition-colors duration-300">
                    <Camera className="w-8 h-8 text-gray-400 group-hover:text-vogue-gold" />
                 </div>
                 <h3 className="font-serif text-xl font-bold">1. Upload Item</h3>
                 <p className="text-sm text-gray-500 leading-relaxed px-6">Snap a photo of that tricky skirt or jacket you never wear. Our vision model identifies cut, fabric, and style.</p>
              </div>

              <div className="text-center space-y-4 group">
                 <div className="w-20 h-20 mx-auto bg-gray-50 rounded-full flex items-center justify-center group-hover:bg-vogue-black transition-colors duration-300">
                    <Wand2 className="w-8 h-8 text-gray-400 group-hover:text-vogue-gold" />
                 </div>
                 <h3 className="font-serif text-xl font-bold">2. AI Styling</h3>
                 <p className="text-sm text-gray-500 leading-relaxed px-6">Gemini 3 Pro thinks like a fashion editor, generating 3 distinct looks (Casual, Business, Night Out) based on color theory.</p>
              </div>

              <div className="text-center space-y-4 group">
                 <div className="w-20 h-20 mx-auto bg-gray-50 rounded-full flex items-center justify-center group-hover:bg-vogue-black transition-colors duration-300">
                    <Layers className="w-8 h-8 text-gray-400 group-hover:text-vogue-gold" />
                 </div>
                 <h3 className="font-serif text-xl font-bold">3. Visual Try-On</h3>
                 <p className="text-sm text-gray-500 leading-relaxed px-6">See exactly how the outfit looks on YOU. Upload your photo and watch the virtual fitting room work its magic.</p>
              </div>
           </div>
        </div>
      </section>

      {/* SHOWCASE SECTION */}
      <section className="py-24 bg-vogue-black text-white overflow-hidden">
         <div className="max-w-7xl mx-auto px-4">
            <div className="grid lg:grid-cols-2 gap-16 items-center">
               <div className="space-y-8">
                  <h2 className="font-serif text-4xl md:text-5xl leading-tight">
                     See the <span className="text-vogue-gold italic">Transformation</span>
                  </h2>
                  <p className="text-gray-400 font-light text-lg">
                     Users are discovering outfits they already owned but never pieced together.
                  </p>
                  
                  <div className="space-y-6">
                     <div className="flex items-start gap-4 p-4 border border-white/10 rounded-lg hover:bg-white/5 transition-colors">
                        <div className="mt-1"><Shirt className="text-vogue-gold" /></div>
                        <div>
                           <h4 className="font-bold mb-1">Input: Vintage Denim Jacket</h4>
                           <p className="text-sm text-gray-400">"I've had this for years but only wore it with black jeans. The AI suggested a silk slip dress contrast look I never thought of."</p>
                        </div>
                     </div>
                     <div className="flex items-start gap-4 p-4 border border-white/10 rounded-lg hover:bg-white/5 transition-colors">
                        <div className="mt-1"><Sparkles className="text-vogue-gold" /></div>
                        <div>
                           <h4 className="font-bold mb-1">Result: 'Parisian Weekend'</h4>
                           <p className="text-sm text-gray-400">Complete outfit generated with visual prompt, reasoning, and a virtual try-on that convinced me to wear it out immediately.</p>
                        </div>
                     </div>
                  </div>

                  <button onClick={onGetStarted} className="mt-8 text-vogue-gold border-b border-vogue-gold pb-1 hover:text-white hover:border-white transition-all">
                     Try it with your wardrobe &rarr;
                  </button>
               </div>

               <div className="relative">
                  {/* Mockup of UI Card */}
                  <div className="bg-white text-black rounded-xl p-6 shadow-2xl max-w-md mx-auto transform rotate-2 hover:rotate-0 transition-transform duration-500">
                     <div className="flex items-center justify-between mb-4 border-b border-gray-100 pb-4">
                        <div className="flex items-center gap-2">
                           <div className="w-8 h-8 rounded-full bg-gray-200">
                              <img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=100&q=80" className="w-full h-full rounded-full object-cover" />
                           </div>
                           <span className="font-bold text-sm">Sarah's Look</span>
                        </div>
                        <span className="text-xs bg-gray-100 px-2 py-1 rounded">CASUAL</span>
                     </div>
                     
                     <div className="aspect-[3/4] bg-gray-100 rounded-lg mb-4 overflow-hidden relative">
                        <img src="https://images.unsplash.com/photo-1550614000-4b9519e02a48?auto=format&fit=crop&w=600&q=80" className="w-full h-full object-cover" />
                        <div className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-black/60 to-transparent p-4">
                           <p className="text-white font-serif text-lg">Sunday Brunch</p>
                        </div>
                     </div>

                     <div className="space-y-2">
                        <div className="h-2 w-full bg-gray-100 rounded"></div>
                        <div className="h-2 w-2/3 bg-gray-100 rounded"></div>
                     </div>
                  </div>
               </div>
            </div>
         </div>
      </section>

      {/* CTA Footer */}
      <section className="py-24 bg-stone-50 text-center">
         <div className="max-w-3xl mx-auto px-4 space-y-8">
            <h2 className="font-serif text-4xl font-bold">Ready to redefine your style?</h2>
            <button 
              onClick={onGetStarted}
              className="px-12 py-5 bg-vogue-black text-white rounded-full font-bold text-xl shadow-xl hover:scale-105 transition-transform"
            >
               Open Your Virtual Closet
            </button>
         </div>
      </section>

    </div>
  );
};