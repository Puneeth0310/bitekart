import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { FiChevronRight, FiCheckCircle, FiClock, FiMapPin, FiSmile } from 'react-icons/fi';

export default function Welcome() {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const [showSplash, setShowSplash] = useState(true);

  // Auto-redirect if already logged in
  useEffect(() => {
    if (!showSplash && isAuthenticated && user) {
      if (user.role === 'CUSTOMER') navigate('/dashboard');
      else if (user.role === 'RESTAURANT_OWNER') navigate('/owner/dashboard');
      else if (user.role === 'DELIVERY_PARTNER') navigate('/delivery/dashboard');
      else if (user.role === 'ADMIN') navigate('/admin/dashboard');
    }
  }, [showSplash, isAuthenticated, user, navigate]);

  // Hide splash animation after 2.8 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 2800);
    return () => clearTimeout(timer);
  }, []);

  const foodCuisines = [
    { name: 'Biryani', img: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400', desc: 'Rich and aromatic royal long-grain rice' },
    { name: 'Pizzas', img: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400', desc: 'Cheesy, hot, stone-baked crust slice' },
    { name: 'Burgers', img: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400', desc: 'Flame-grilled patty loaded with toppings' },
    { name: 'Desserts', img: 'https://images.unsplash.com/photo-1551024601-bec78aea704b?w=400', desc: 'Sweet treats and decadent confections' }
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-orange-500 selection:text-white relative overflow-hidden">
      
      {/* Animated Splash Screen */}
      <AnimatePresence>
        {showSplash && (
          <motion.div
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.5 }}
            className="fixed inset-0 z-50 bg-slate-950 flex flex-col items-center justify-center overflow-hidden"
          >
            {/* Background glowing rings */}
            <div className="absolute h-96 w-96 rounded-full bg-orange-500/10 blur-3xl -top-20 -left-20"></div>
            <div className="absolute h-96 w-96 rounded-full bg-rose-500/10 blur-3xl -bottom-20 -right-20"></div>

            {/* Scooter Animation: Left to Right slider */}
            <motion.div
              initial={{ x: '-120%' }}
              animate={{ x: '120vw' }}
              transition={{ duration: 2.2, ease: 'easeInOut' }}
              className="absolute flex flex-col items-center gap-1.5"
            >
              {/* Custom Delivery Bike SVG Icon */}
              <svg className="h-20 w-20 text-orange-500 drop-shadow-[0_0_15px_rgba(249,115,22,0.6)]" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19.5 9.5c.28 0 .5-.22.5-.5V8c0-.55-.45-1-1-1h-2.5c-.28 0-.5.22-.5.5v1c0 .28.22.5.5.5h3zm-4.32-3H13c-.55 0-1 .45-1 1v1.5c0 .28.22.5.5.5h2.68c.28 0 .5-.22.5-.5v-2c0-.28-.22-.5-.5-.5zM5 13c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3zm0 4.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm14-4.5c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3zm0 4.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM17 10h-2V7h-3v3H9V7H6v3H4c-1.1 0-2 .9-2 2v2h20v-2c0-1.1-.9-2-2-2h-3z" />
              </svg>
              {/* Trail sparkles */}
              <div className="flex gap-1">
                <span className="h-1 w-1.5 bg-orange-400 rounded-full animate-ping"></span>
                <span className="h-1 w-1 bg-orange-500 rounded-full"></span>
                <span className="h-1 w-1.5 bg-rose-500 rounded-full"></span>
              </div>
            </motion.div>

            {/* Glowing Brand Title */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8, duration: 0.6 }}
              className="text-center space-y-3 z-10"
            >
              <h1 className="text-4xl md:text-5xl font-black tracking-wider bg-clip-text text-transparent bg-gradient-to-r from-orange-400 via-rose-500 to-orange-400 animate-pulse">
                BiteKart
              </h1>
              <p className="text-slate-400 text-xs font-semibold tracking-widest uppercase">
                Loading Delivery Engines...
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header Navigation */}
      <header className="relative z-10 px-6 py-5 max-w-7xl w-full mx-auto flex items-center justify-between border-b border-slate-900/60 shrink-0">
        <div className="flex items-center gap-2.5">
          <img
            src="/food_delivery_logo.png"
            alt="BiteKart Logo"
            className="h-10 w-10 object-contain rounded-xl border border-orange-500/20 shadow-md shadow-orange-500/5"
          />
          <span className="text-xl font-black bg-clip-text text-transparent bg-gradient-to-r from-orange-400 to-rose-500">
            BiteKart
          </span>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/login')}
            className="hidden sm:inline-block text-xs font-bold text-slate-400 hover:text-white transition"
          >
            Log In
          </button>
          <button
            onClick={() => navigate('/register')}
            className="bg-orange-500 hover:bg-orange-600 text-xs font-bold text-white px-4 py-2.5 rounded-xl transition shadow-md shadow-orange-500/10"
          >
            Sign Up
          </button>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-12 md:py-20 flex flex-col gap-16 md:gap-24 relative z-10">
        
        {/* Hero Section */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center text-left">
          <div className="space-y-6 max-w-xl">
            <span className="bg-orange-500/10 text-orange-400 border border-orange-500/20 text-xs px-3.5 py-1.5 rounded-full font-bold uppercase tracking-wider inline-block">
              Premium Food On-Demand 🛵
            </span>
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-black text-white leading-tight">
              Order delicious food, <span className="bg-clip-text text-transparent bg-gradient-to-r from-orange-400 via-rose-500 to-orange-400">delivered hot</span> to your door.
            </h1>
            <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
              Experience BiteKart's lightning-fast delivery pipeline. Partnered with the finest local restaurants to bring premium taste straight to your home or office.
            </p>
            
            <div className="flex flex-wrap gap-4 pt-2">
              <button
                onClick={() => navigate('/login')}
                className="bg-gradient-to-r from-orange-500 to-rose-500 text-sm font-bold text-white py-3.5 px-8 rounded-xl hover:shadow-lg hover:shadow-orange-500/10 transition active:scale-[0.99] flex items-center gap-2"
              >
                Get Started <FiChevronRight className="h-4 w-4" />
              </button>
              <button
                onClick={() => navigate('/register')}
                className="bg-slate-900 border border-slate-800 hover:border-slate-700 text-sm font-bold text-slate-300 py-3.5 px-8 rounded-xl transition"
              >
                Partner Registration
              </button>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-slate-900">
              <div>
                <p className="text-2xl font-black text-white">50+</p>
                <p className="text-[10px] text-slate-550 font-bold uppercase tracking-wider mt-1">Gourmet Partners</p>
              </div>
              <div>
                <p className="text-2xl font-black text-white">25m</p>
                <p className="text-[10px] text-slate-550 font-bold uppercase tracking-wider mt-1">Average Delivery</p>
              </div>
              <div>
                <p className="text-2xl font-black text-white">₹199+</p>
                <p className="text-[10px] text-slate-550 font-bold uppercase tracking-wider mt-1">Free Delivery Min</p>
              </div>
            </div>
          </div>

          {/* Hero Illustration / Generated Logo Image View */}
          <div className="flex justify-center relative">
            <div className="absolute h-96 w-96 rounded-full bg-rose-500/5 blur-3xl top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"></div>
            <div className="relative rounded-3xl p-4 bg-slate-900/40 border border-slate-800 backdrop-blur-sm overflow-hidden w-full max-w-md hover:shadow-2xl hover:shadow-orange-500/5 transition duration-500">
              <img
                src="/food_delivery_logo.png"
                alt="BiteKart Delivery Scooter"
                className="w-full h-80 object-contain rounded-2xl"
              />
              <div className="absolute bottom-6 left-6 right-6 bg-slate-950/90 border border-slate-850 p-4 rounded-xl text-left">
                <p className="text-xs font-bold text-slate-200">BiteKart Premium Logistics</p>
                <p className="text-[10px] text-slate-500 mt-1">Fastest routes dynamically updated using real-time dispatch systems.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Feature Cards Grid */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
          <div className="bg-slate-900/40 border border-slate-850 p-6 rounded-2xl space-y-3">
            <div className="h-10 w-10 rounded-xl bg-orange-500/10 border border-orange-500/20 text-orange-400 flex items-center justify-center">
              <FiClock className="h-5 w-5" />
            </div>
            <h3 className="font-bold text-slate-200">Lightning-Fast Delivery</h3>
            <p className="text-xs text-slate-455 leading-relaxed">
              We coordinate driver dispatching parallel to kitchen food preparation, trimming wait times.
            </p>
          </div>

          <div className="bg-slate-900/40 border border-slate-850 p-6 rounded-2xl space-y-3">
            <div className="h-10 w-10 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center">
              <FiMapPin className="h-5 w-5" />
            </div>
            <h3 className="font-bold text-slate-200">Live Order Timelines</h3>
            <p className="text-xs text-slate-455 leading-relaxed">
              Track your meal timeline dynamically with real-time WebSocket status updates.
            </p>
          </div>

          <div className="bg-slate-900/40 border border-slate-850 p-6 rounded-2xl space-y-3">
            <div className="h-10 w-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <FiSmile className="h-5 w-5" />
            </div>
            <h3 className="font-bold text-slate-200">100% Safety and Hygiene</h3>
            <p className="text-xs text-slate-455 leading-relaxed">
              Eco-friendly packing and temperature control guarantees restaurant-quality food at your doorstep.
            </p>
          </div>
        </section>

        {/* Categories / Showcase Section */}
        <section className="space-y-6 text-left">
          <div>
            <h2 className="text-2xl font-black text-slate-200">Explore Culinary Variety</h2>
            <p className="text-xs text-slate-500 mt-1">Get custom prepared meals from top local merchant partners</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {foodCuisines.map((item, idx) => (
              <div
                key={idx}
                onClick={() => navigate('/login')}
                className="bg-slate-900/30 border border-slate-800/80 rounded-2xl overflow-hidden hover:border-orange-500/30 cursor-pointer group transition duration-300 flex flex-col justify-between"
              >
                <div className="h-44 overflow-hidden relative">
                  <img
                    src={item.img}
                    alt={item.name}
                    className="w-full h-full object-cover transition duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 to-transparent"></div>
                </div>
                <div className="p-5 text-left">
                  <h4 className="font-bold text-slate-200 group-hover:text-orange-400 transition">{item.name}</h4>
                  <p className="text-[10px] text-slate-550 mt-1.5 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 py-8 px-6 text-center text-xs text-slate-600 mt-auto">
        <p>© {new Date().getFullYear()} BiteKart Food Delivery. All Rights Reserved. Built with Premium HSL design systems.</p>
      </footer>
    </div>
  );
}
