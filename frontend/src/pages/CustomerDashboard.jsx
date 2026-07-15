import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logoutUser } from '../store/authSlice';
import { setCart, addToCart, updateQuantity, removeFromCart, clearCart } from '../store/cartSlice';
import api from '../services/axiosConfig';
import {
  FiShoppingBag,
  FiSearch,
  FiMapPin,
  FiPlus,
  FiMinus,
  FiTrash2,
  FiCheckCircle,
  FiChevronRight,
  FiChevronLeft,
  FiX,
  FiLogOut,
  FiActivity,
  FiUser,
  FiHeart,
  FiClock,
  FiCreditCard,
  FiMap,
  FiCheck,
  FiStar,
  FiChevronDown,
  FiAlertTriangle,
  FiGrid,
  FiPercent
} from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';

export default function CustomerDashboard() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const cart = useSelector((state) => state.cart);

  const userRef = useRef(user);
  useEffect(() => {
    userRef.current = user;
  }, [user]);

  // Search parameters
  const [searchParams, setSearchParams] = useSearchParams();

  // Category and Notification States
  const [allMenuItems, setAllMenuItems] = useState([]);
  const [loadingCategoryItems, setLoadingCategoryItems] = useState(false);
  const [notifications, setNotifications] = useState([
    { id: 1, title: "Welcome to BiteKart", message: "Start exploring top restaurants and get hot meals delivered in minutes!", isRead: false, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
  ]);
  const [showNotifications, setShowNotifications] = useState(false);

  // General States
  const [restaurants, setRestaurants] = useState([]);
  const [loadingRestaurants, setLoadingRestaurants] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Search History & Auto-suggestions
  const [searchHistory, setSearchHistory] = useState(['Biryani', 'Pizza', 'Naan']);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [autoSuggestions, setAutoSuggestions] = useState([]);

  // Category list
  const categories = ['All', 'Burgers & American', 'Italian & Pizza', 'Indian & Curry'];

  // Detail View States
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [loadingMenu, setLoadingMenu] = useState(false);
  const [menuSearchTerm, setMenuSearchTerm] = useState('');
  const [selectedMenuCategory, setSelectedMenuCategory] = useState('All');

  // Tabs
  const [activeTab, setActiveTab] = useState('browse'); // 'browse' | 'orders' | 'profile'
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  // Cart & Order Form States
  const [showCart, setShowCart] = useState(false);
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('COD'); // COD, UPI, Razorpay
  const [placingOrder, setPlacingOrder] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);

  // Profile Specific States
  const [profileData, setProfileData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    phone: user?.phone || '',
    email: user?.email || '',
    dob: user?.dob || '1995-08-15',
    gender: user?.gender || 'Male',
    profilePictureUrl: user?.profilePictureUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80'
  });
  const [walletBalance, setWalletBalance] = useState(1500.00);
  const [addresses, setAddresses] = useState([
    { id: 1, label: 'Home', addressLine: '12, Park Street, Indiranagar', city: 'Bengaluru', state: 'Karnataka', zipCode: '560038', isDefault: true },
    { id: 2, label: 'Office', addressLine: 'Block C, Embassy Tech Village', city: 'Bengaluru', state: 'Karnataka', zipCode: '560103', isDefault: false }
  ]);
  const [newAddress, setNewAddress] = useState({ label: 'Home', addressLine: '', city: 'Bengaluru', state: 'Karnataka', zipCode: '' });
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [passwordForm, setPasswordForm] = useState({ oldPassword: '', newPassword: '' });
  const [profileSuccessMsg, setProfileSuccessMsg] = useState('');
  const [profileErrorMsg, setProfileErrorMsg] = useState('');

  // Wishlist & Recently Viewed
  const [wishlist, setWishlist] = useState([]);
  const [recentlyViewed, setRecentlyViewed] = useState([]);

  // Tracking Map Drawer
  const [trackingOrder, setTrackingOrder] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);
  
  const [addingToCartId, setAddingToCartId] = useState(null);
  const [highlightedMenuItemName, setHighlightedMenuItemName] = useState(null);

  // Auto-sliding banner states
  const [activeBanner, setActiveBanner] = useState(0);
  const [copiedCoupon, setCopiedCoupon] = useState('');

  const promoBanners = [
    {
      id: 1,
      title: '50% OFF on Biryani',
      desc: 'Taste the royal richness of authentic Hyderabadi Biryani!',
      img: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=800',
      code: 'BIRYANI50'
    },
    {
      id: 2,
      title: 'Buy 1 Get 1 Pizza',
      desc: 'Freshly baked cheese burst pizzas from top pizzerias.',
      img: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800',
      code: 'PIZZABOGO'
    },
    {
      id: 3,
      title: '₹100 OFF First Order',
      desc: 'Welcome to BiteKart! Claim flat ₹100 discount on checkout.',
      img: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800',
      code: 'WELCOME100'
    },
    {
      id: 4,
      title: 'Free Delivery Weekend',
      desc: 'No delivery charges on all orders above ₹199 today.',
      img: 'https://images.unsplash.com/photo-1526367790999-015078648c7e?w=800',
      code: 'FREEDEL'
    }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveBanner((prev) => (prev + 1) % promoBanners.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  const handleCopyCoupon = (code) => {
    navigator.clipboard.writeText(code);
    setCopiedCoupon(code);
    showToastNotification(`Coupon "${code}" copied to clipboard!`);
    setTimeout(() => setCopiedCoupon(''), 3000);
  };

  const fetchAllMenuItems = async () => {
    if (restaurants.length === 0) return;
    try {
      setLoadingCategoryItems(true);
      const menuPromises = restaurants.map(r => api.get(`/restaurants/${r.id}/menu`));
      const results = await Promise.all(menuPromises);
      let items = [];
      results.forEach((res, index) => {
        const restaurant = restaurants[index];
        res.data.forEach(item => {
          items.push({
            ...item,
            restaurantId: restaurant.id,
            restaurantName: restaurant.name
          });
        });
      });
      setAllMenuItems(items);
    } catch (err) {
      console.error('Error aggregating menu items for categories', err);
    } finally {
      setLoadingCategoryItems(false);
    }
  };

  const getCategoryFilteredItems = () => {
    const category = searchParams.get('category');
    if (!category) return [];
    const term = category.toLowerCase();
    return allMenuItems.filter(item => {
      const catMatch = item.category.toLowerCase().includes(term);
      const nameMatch = item.name.toLowerCase().includes(term);
      const descMatch = item.description.toLowerCase().includes(term);
      
      if (term.includes('pizza')) {
        return item.category.toLowerCase().includes('pizza') || nameMatch || catMatch;
      }
      if (term.includes('burger')) {
        return (item.category.toLowerCase().includes('burger') || item.category === 'Mains') && (nameMatch || item.description.toLowerCase().includes('burger'));
      }
      if (term.includes('biryani')) {
        return nameMatch || descMatch || item.category.toLowerCase().includes('biryani');
      }
      if (term.includes('chinese')) {
        return nameMatch || descMatch || item.category.toLowerCase().includes('chinese') || item.name.toLowerCase().includes('noodle') || item.name.toLowerCase().includes('chow');
      }
      if (term.includes('healthy')) {
        return item.isVeg === true && (item.category.toLowerCase().includes('healthy') || item.name.toLowerCase().includes('salad') || item.description.toLowerCase().includes('healthy'));
      }
      if (term.includes('south indian')) {
        return nameMatch || descMatch || item.description.toLowerCase().includes('dosa') || item.description.toLowerCase().includes('idli') || item.category.toLowerCase().includes('south indian');
      }
      if (term.includes('indian')) {
        return nameMatch || descMatch || item.description.toLowerCase().includes('naan') || item.category.toLowerCase().includes('curries') || item.category.toLowerCase().includes('indian');
      }
      if (term.includes('dessert')) {
        return item.category === 'Desserts' || nameMatch || descMatch;
      }
      if (term.includes('beverage') || term.includes('drink')) {
        return item.category === 'Drinks' || nameMatch || item.name.toLowerCase().includes('lassi') || item.name.toLowerCase().includes('shake');
      }
      return catMatch || nameMatch || descMatch;
    });
  };

  // URL Category query parameter listener
  useEffect(() => {
    if (searchParams.get('category') && restaurants.length > 0) {
      fetchAllMenuItems();
    }
  }, [searchParams, restaurants]);

  // 5-second Polling Fallback
  useEffect(() => {
    const interval = setInterval(() => {
      fetchOrders();
      fetchCart();
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // Fetch initial data
  useEffect(() => {
    fetchRestaurants();
    fetchOrders();
    fetchCart();
    // Pre-populate delivery address with default address
    const defaultAddr = addresses.find(a => a.isDefault) || addresses[0];
    if (defaultAddr) {
      setDeliveryAddress(`${defaultAddr.addressLine}, ${defaultAddr.city}, ${defaultAddr.state} - ${defaultAddr.zipCode}`);
    }
  }, []);

  // WebSocket for Real-Time Updates
  useEffect(() => {
    let ws;
    const connectWS = () => {
      ws = new WebSocket('ws://localhost:8080/ws');
      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.orderId && data.customerId === userRef.current?.id) {
            // Check if this belongs to our orders
            fetchOrders();
            const messageText = `Your order #${data.orderId} is now ${data.status.replace(/_/g, ' ')}`;
            showToastNotification(`${messageText}!`);
            
            setNotifications(prev => [
              {
                id: Date.now(),
                title: "Order Status Updated",
                message: messageText,
                isRead: false,
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
              },
              ...prev
            ]);

            setTrackingOrder((prev) => {
              if (prev && prev.id === data.orderId) {
                return { ...prev, status: data.status };
              }
              return prev;
            });
          }
        } catch (err) {
          console.error("WS parse error:", err);
        }
      };
      ws.onclose = () => {
        setTimeout(connectWS, 4000); // Reconnect
      };
    };

    connectWS();
    return () => {
      if (ws) ws.close();
    };
  }, []);

  const showToastNotification = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 6000);
  };

  const fetchRestaurants = async () => {
    try {
      setLoadingRestaurants(true);
      const res = await api.get('/restaurants');
      setRestaurants(res.data);
    } catch (err) {
      console.error('Error fetching restaurants', err);
    } finally {
      setLoadingRestaurants(false);
    }
  };

  const fetchOrders = async () => {
    try {
      setLoadingOrders(true);
      const res = await api.get('/orders/customer');
      setOrders(res.data.sort((a, b) => b.id - a.id));
    } catch (err) {
      console.error('Error fetching customer orders', err);
    } finally {
      setLoadingOrders(false);
    }
  };

  const fetchCart = async () => {
    try {
      const res = await api.get('/cart');
      dispatch(setCart(res.data));
    } catch (err) {
      console.error('Error fetching cart from database', err);
    }
  };

  // Fetch restaurant menu details
  useEffect(() => {
    if (selectedRestaurant) {
      const fetchMenu = async () => {
        try {
          setLoadingMenu(true);
          const res = await api.get(`/restaurants/${selectedRestaurant.id}/menu`);
          setMenuItems(res.data);
          // Add to recently viewed if not already there
          setRecentlyViewed(prev => {
            const exists = prev.find(r => r.id === selectedRestaurant.id);
            if (exists) return prev;
            return [selectedRestaurant, ...prev].slice(0, 4);
          });
        } catch (err) {
          console.error('Error fetching menu items', err);
        } finally {
          setLoadingMenu(false);
        }
      };
      fetchMenu();
    }
  }, [selectedRestaurant]);

  const handleFoodNavigation = (dishName, targetRestName) => {
    if (!targetRestName) {
      const mappings = {
        'Margherita Pizza': 'Pizza Palace',
        'Classic Cheeseburger': 'Burger Bistro',
        'Butter Chicken': 'Spice Route',
        'Paneer Tikka Grill': 'Spice Route',
        'Pepperoni Feast': 'Pizza Palace',
        'Spicy Chicken Burger': 'Burger Bistro',
        'Loaded Cheese Fries': 'Burger Bistro',
        'Butter Garlic Naan': 'Spice Route',
        'Mango Lassi': 'Spice Route'
      };
      targetRestName = mappings[dishName];
    }
    if (targetRestName) {
      const foundRest = restaurants.find(r => r.name.toLowerCase() === targetRestName.toLowerCase());
      if (foundRest) {
        setSelectedRestaurant(foundRest);
        setSelectedMenuCategory('All');
        setHighlightedMenuItemName(dishName);
        setTimeout(() => {
          const element = document.getElementById(`menu-item-${dishName}`);
          if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }, 500);
        setTimeout(() => {
          setHighlightedMenuItemName(prev => prev === dishName ? null : prev);
        }, 4000);
      }
    }
  };

  // Handle Search & Suggestions
  const handleSearchChange = (val) => {
    setSearchTerm(val);
    if (!val.trim()) {
      setAutoSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    const suggestions = [];
    const dishMappings = {
      'Margherita Pizza': 'Pizza Palace',
      'Pepperoni Feast': 'Pizza Palace',
      'Garlic Baguette': 'Pizza Palace',
      'Tiramisu': 'Pizza Palace',
      'Classic Cheeseburger': 'Burger Bistro',
      'Spicy Chicken Burger': 'Burger Bistro',
      'Loaded Cheese Fries': 'Burger Bistro',
      'Chocolate Fudge Milkshake': 'Burger Bistro',
      'Butter Chicken': 'Spice Route',
      'Paneer Tikka Grill': 'Spice Route',
      'Butter Garlic Naan': 'Spice Route',
      'Mango Lassi': 'Spice Route'
    };

    // Match restaurants
    restaurants.forEach(res => {
      if (res.name.toLowerCase().includes(val.toLowerCase())) {
        suggestions.push({ type: 'Restaurant', name: res.name, obj: res });
      }
      if (res.cuisineType.toLowerCase().includes(val.toLowerCase())) {
        suggestions.push({ type: 'Cuisine', name: res.cuisineType });
      }
    });

    // Match dishes
    Object.keys(dishMappings).forEach(dishName => {
      if (dishName.toLowerCase().includes(val.toLowerCase())) {
        suggestions.push({ type: 'Dish', name: dishName, restName: dishMappings[dishName] });
      }
    });

    setAutoSuggestions(suggestions.slice(0, 6));
    setShowSuggestions(true);
  };

  const selectSuggestion = (sug) => {
    if (sug.type === 'Restaurant') {
      setSelectedRestaurant(sug.obj);
      setSelectedMenuCategory('All');
    } else if (sug.type === 'Dish') {
      handleFoodNavigation(sug.name, sug.restName);
    } else {
      setSearchTerm(sug.name);
    }
    setShowSuggestions(false);
    // Add to history
    setSearchHistory(prev => [sug.name, ...prev.filter(h => h !== sug.name)].slice(0, 5));
  };

  // Filter restaurants
  const filteredRestaurants = restaurants.filter((res) => {
    const matchesSearch =
      res.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      res.cuisineType.toLowerCase().includes(searchTerm.toLowerCase()) ||
      res.address.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory =
      selectedCategory === 'All' || res.cuisineType.toLowerCase().includes(selectedCategory.split(' ')[0].toLowerCase());
    return matchesSearch && matchesCategory;
  });

  // Filter menu items
  const menuCategories = ['All', ...new Set(menuItems.map((item) => item.category))];
  const filteredMenuItems = menuItems.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(menuSearchTerm.toLowerCase()) ||
      item.description.toLowerCase().includes(menuSearchTerm.toLowerCase());
    const matchesCategory =
      selectedMenuCategory === 'All' || item.category === selectedMenuCategory;
    return matchesSearch && matchesCategory;
  });

  // Cart operations
  const handleAddToCart = async (item) => {
    try {
      setAddingToCartId(item.id);
      const res = await api.post(`/cart?menuItemId=${item.id}&quantity=1`);
      dispatch(setCart(res.data));
      showToastNotification(`Added ${item.name} to basket!`);
    } catch (err) {
      console.error('Error adding item to database cart', err);
      alert('Failed to add item to cart. Please try again.');
    } finally {
      setAddingToCartId(null);
    }
  };

  const handleUpdateCartQuantity = async (cartItemId, newQuantity, menuItemName) => {
    try {
      if (newQuantity <= 0) {
        const res = await api.delete(`/cart/items/${cartItemId}`);
        dispatch(setCart(res.data));
        showToastNotification(`Removed ${menuItemName} from basket`);
      } else {
        const res = await api.patch(`/cart/items/${cartItemId}?quantity=${newQuantity}`);
        dispatch(setCart(res.data));
      }
    } catch (err) {
      console.error('Error updating cart quantity', err);
    }
  };

  const handleRemoveFromCart = async (cartItemId, menuItemName) => {
    try {
      const res = await api.delete(`/cart/items/${cartItemId}`);
      dispatch(setCart(res.data));
      showToastNotification(`Removed ${menuItemName} from basket`);
    } catch (err) {
      console.error('Error removing item from cart', err);
    }
  };

  const handlePlaceOrder = async () => {
    if (cart.items.length === 0) return;
    if (!deliveryAddress.trim()) {
      alert('Please enter a delivery address');
      return;
    }

    try {
      setPlacingOrder(true);
      const items = cart.items.map((it) => ({
        menuItemId: it.menuItemId,
        quantity: it.quantity,
      }));

      const reqBody = {
        restaurantId: cart.restaurantId,
        deliveryAddress: deliveryAddress,
        items: items,
      };

      const response = await api.post('/orders', reqBody);
      await api.delete('/cart');
      
      setOrderSuccess(true);
      dispatch(clearCart());
      fetchOrders();
      setTimeout(() => {
        setOrderSuccess(false);
        setTrackingOrder(response.data);
        setActiveTab('track');
      }, 2500);
    } catch (err) {
      console.error('Error placing order', err);
      alert('Failed to place order. Please try again.');
    } finally {
      setPlacingOrder(false);
    }
  };

  // Profile operations
  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setProfileSuccessMsg('');
    setProfileErrorMsg('');
    try {
      const res = await api.put('/auth/profile', profileData);
      setProfileSuccessMsg('Profile updated successfully!');
    } catch (err) {
      setProfileErrorMsg('Failed to update profile.');
    }
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    setProfileSuccessMsg('');
    setProfileErrorMsg('');
    try {
      await api.put(`/auth/password?oldPassword=${passwordForm.oldPassword}&newPassword=${passwordForm.newPassword}`);
      setProfileSuccessMsg('Password updated successfully!');
      setPasswordForm({ oldPassword: '', newPassword: '' });
    } catch (err) {
      setProfileErrorMsg(err.response?.data?.message || 'Failed to update password.');
    }
  };

  const handleDeleteAccount = async () => {
    if (window.confirm("Are you absolutely sure you want to delete your account? This action is irreversible.")) {
      try {
        await api.delete('/auth/account');
        dispatch(logoutUser());
      } catch (err) {
        alert("Failed to delete account.");
      }
    }
  };

  const addAddress = (e) => {
    e.preventDefault();
    if (!newAddress.addressLine || !newAddress.zipCode) return;
    const item = {
      id: Date.now(),
      ...newAddress,
      isDefault: addresses.length === 0
    };
    setAddresses([...addresses, item]);
    setNewAddress({ label: 'Home', addressLine: '', city: 'Bengaluru', state: 'Karnataka', zipCode: '' });
    setShowAddressForm(false);
  };

  const deleteAddress = (id) => {
    setAddresses(addresses.filter(a => a.id !== id));
  };

  const setDefaultAddress = (id) => {
    setAddresses(addresses.map(a => ({
      ...a,
      isDefault: a.id === id
    })));
    const addr = addresses.find(a => a.id === id);
    if (addr) {
      setDeliveryAddress(`${addr.addressLine}, ${addr.city}, ${addr.state} - ${addr.zipCode}`);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'PLACED':
        return 'text-blue-400 border-blue-500/30 bg-blue-500/10';
      case 'CONFIRMED':
        return 'text-purple-400 border-purple-500/30 bg-purple-500/10';
      case 'PREPARING':
        return 'text-amber-400 border-amber-500/30 bg-amber-500/10';
      case 'OUT_FOR_DELIVERY':
        return 'text-sky-400 border-sky-500/30 bg-sky-500/10';
      case 'DELIVERED':
        return 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10';
      default:
        return 'text-slate-400 border-slate-500/30 bg-slate-500/10';
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-orange-500 selection:text-white">
      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            className="fixed top-24 left-1/2 -translate-x-1/2 z-50 bg-orange-600 border border-orange-500 px-6 py-3 rounded-full flex items-center gap-3 shadow-xl shadow-orange-950/40 text-sm font-bold"
          >
            <span className="h-2 w-2 rounded-full bg-white animate-ping"></span>
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Navigation Header */}
      <header className="sticky top-0 z-40 bg-slate-900/80 backdrop-blur-md border-b border-slate-800/80 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-8">
            <h1
              onClick={() => { setSelectedRestaurant(null); setActiveTab('browse'); }}
              className="text-2xl font-black tracking-tight text-white cursor-pointer bg-gradient-to-r from-orange-400 to-rose-500 bg-clip-text text-transparent flex items-center gap-2"
            >
              <span className="p-1.5 rounded-xl bg-orange-500 text-white shrink-0 shadow-lg shadow-orange-500/20">
                <FiShoppingBag className="h-5 w-5" />
              </span>
              BiteKart
            </h1>

            <nav className="hidden md:flex items-center gap-1 text-sm font-semibold">
              <button
                onClick={() => { setActiveTab('browse'); setSelectedRestaurant(null); }}
                className={`px-4 py-2 rounded-lg transition ${
                  activeTab === 'browse' ? 'bg-slate-800 text-orange-400' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Browse Menu
              </button>
              <button
                onClick={() => setActiveTab('orders')}
                className={`px-4 py-2 rounded-lg transition relative ${
                  activeTab === 'orders' ? 'bg-slate-800 text-orange-400' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                My Orders
                {orders.filter(o => o.status !== 'DELIVERED').length > 0 && (
                  <span className="absolute -top-1.5 -right-1 h-5 w-5 bg-rose-500 text-[10px] text-white flex items-center justify-center rounded-full font-extrabold border-2 border-slate-900">
                    {orders.filter(o => o.status !== 'DELIVERED').length}
                  </span>
                )}
              </button>
              <button
                onClick={() => setActiveTab('profile')}
                className={`px-4 py-2 rounded-lg transition ${
                  activeTab === 'profile' ? 'bg-slate-800 text-orange-400' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Profile & Settings
              </button>
              <button
                onClick={() => setActiveTab('track')}
                className={`px-4 py-2 rounded-lg transition ${
                  activeTab === 'track' ? 'bg-slate-800 text-orange-400' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Track Order
              </button>
            </nav>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => setShowCart(true)}
              className="relative rounded-xl border border-slate-800 bg-slate-900 p-2.5 hover:bg-slate-800 transition shadow-inner"
            >
              <FiShoppingBag className="h-5 w-5 text-orange-400" />
              {cart.totalQuantity > 0 && (
                <span className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-orange-500 text-[10px] font-black text-white shadow-md">
                  {cart.totalQuantity}
                </span>
              )}
            </button>

            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative rounded-xl border border-slate-800 bg-slate-900 p-2.5 hover:bg-slate-800 transition shadow-inner"
                title="Notifications"
              >
                <span className="text-sm">🔔</span>
                {notifications.filter(n => !n.isRead).length > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-rose-500 text-[8px] font-black text-white">
                    {notifications.filter(n => !n.isRead).length}
                  </span>
                )}
              </button>

              <AnimatePresence>
                {showNotifications && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute right-0 mt-3 w-80 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-4 z-50 text-left space-y-3"
                  >
                    <div className="flex justify-between items-center pb-2 border-b border-slate-850">
                      <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Alerts Board</h4>
                      <button
                        onClick={() => {
                          setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
                          setShowNotifications(false);
                        }}
                        className="text-[10px] text-orange-400 font-semibold hover:underline bg-transparent border-0 cursor-pointer"
                      >
                        Mark all read
                      </button>
                    </div>

                    <div className="max-h-60 overflow-y-auto space-y-2.5 pr-1 scrollbar-thin">
                      {notifications.length === 0 ? (
                        <p className="text-xs text-slate-500 text-center py-4">No notifications yet.</p>
                      ) : (
                        notifications.map((notif) => (
                          <div
                            key={notif.id}
                            className={`p-2.5 rounded-xl border transition ${
                              notif.isRead ? 'bg-slate-950/20 border-slate-900 text-slate-400' : 'bg-orange-500/5 border-orange-500/10 text-slate-200'
                            }`}
                          >
                            <div className="flex justify-between items-start gap-2">
                              <p className="text-xs font-bold">{notif.title}</p>
                              <span className="text-[8px] text-slate-550 shrink-0 font-medium">{notif.time}</span>
                            </div>
                            <p className="text-[10px] mt-1 leading-relaxed">{notif.message}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="flex items-center gap-3 border-l border-slate-800 pl-4">
              <img
                src={profileData.profilePictureUrl}
                alt="Avatar"
                className="h-9 w-9 rounded-full object-cover border border-slate-700 cursor-pointer"
                onClick={() => setActiveTab('profile')}
              />
              <div className="hidden lg:block text-left">
                <p className="text-xs text-slate-500">Welcome back,</p>
                <p className="text-sm font-bold text-slate-200">{profileData.firstName}</p>
              </div>
              <button
                onClick={() => dispatch(logoutUser())}
                className="rounded-lg p-2 text-slate-500 hover:text-rose-400 transition"
                title="Sign Out"
              >
                <FiLogOut className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8">
        
        {/* Tab 1: Browse Restaurants */}
        {activeTab === 'browse' && !selectedRestaurant && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="space-y-8"
          >
            {searchParams.get('category') ? (
              <div className="space-y-8">
                {/* Back button and Category title header */}
                <div className="flex items-center justify-between border-b border-slate-900 pb-4 mb-2">
                  <div className="text-left">
                    <button
                      onClick={() => setSearchParams({})}
                      className="text-xs font-bold text-slate-500 hover:text-orange-400 transition uppercase tracking-wider flex items-center gap-1 bg-transparent border-0 cursor-pointer"
                    >
                      ← Back to home
                    </button>
                    <h2 className="text-3xl font-black text-white mt-3 flex items-center gap-3">
                      <span className="p-2 bg-orange-500/10 text-orange-400 border border-orange-500/20 rounded-xl">
                        {(() => {
                          const catMap = {
                            'Pizza': '🍕',
                            'Burgers': '🍔',
                            'Biryani': '🥘',
                            'Chinese': '🍜',
                            'Healthy': '🥗',
                            'South Indian': '🥙',
                            'Desserts': '🍨',
                            'Beverages': '🥤'
                          };
                          return catMap[searchParams.get('category')] || '🍽️';
                        })()}
                      </span>
                      Trending {searchParams.get('category')} Near You
                    </h2>
                    <p className="text-slate-555 text-xs mt-1">Exquisite dishes selected from our premium local merchant kitchens</p>
                  </div>
                </div>

                {/* Category Pills/Selector Bar */}
                <div className="flex gap-2.5 overflow-x-auto pb-4 border-b border-slate-900 scrollbar-none justify-start">
                  {[
                    { name: 'Pizza', emoji: '🍕' },
                    { name: 'Burgers', emoji: '🍔' },
                    { name: 'Biryani', emoji: '🥘' },
                    { name: 'Chinese', emoji: '🍜' },
                    { name: 'Healthy', emoji: '🥗' },
                    { name: 'South Indian', emoji: '🥙' },
                    { name: 'Desserts', emoji: '🍨' },
                    { name: 'Beverages', emoji: '🥤' }
                  ].map((cat) => {
                    const isSelected = searchParams.get('category') === cat.name;
                    return (
                      <button
                        key={cat.name}
                        onClick={() => {
                          setSelectedRestaurant(null);
                          setActiveTab('browse');
                          setSearchParams({ category: cat.name });
                        }}
                        className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition whitespace-nowrap border ${
                          isSelected
                            ? 'bg-orange-500 border-orange-500 text-white shadow-md shadow-orange-500/10'
                            : 'bg-slate-900 border-slate-850 text-slate-400 hover:border-slate-700 hover:text-slate-200 cursor-pointer'
                        }`}
                      >
                        <span>{cat.emoji}</span>
                        <span>{cat.name}</span>
                      </button>
                    );
                  })}
                </div>

                {loadingCategoryItems ? (
                  <div className="flex flex-col h-64 items-center justify-center">
                    <div className="h-10 w-10 animate-spin rounded-full border-4 border-orange-500 border-t-transparent"></div>
                    <p className="mt-4 text-slate-500 text-xs">Assembling matching kitchen menus...</p>
                  </div>
                ) : getCategoryFilteredItems().length === 0 ? (
                  <div className="text-center py-16 border border-slate-900 rounded-2xl bg-slate-900/10">
                    <FiAlertTriangle className="mx-auto text-amber-500 h-10 w-10 mb-4 animate-pulse" />
                    <h3 className="text-sm font-bold text-slate-350">No Items Found</h3>
                    <p className="text-slate-555 text-xs mt-1 mb-6">No kitchen partners are serving {searchParams.get('category')} dishes right now.</p>
                    <button
                      onClick={() => setSearchParams({})}
                      className="rounded-xl bg-orange-500 hover:bg-orange-600 text-xs font-bold text-white px-5 py-2.5 transition"
                    >
                      Browse All Cuisines
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-left">
                    {getCategoryFilteredItems().map((item) => {
                      const cartItem = cart.items?.find((i) => i.menuItemId === item.id);
                      return (
                        <div
                          key={item.id}
                          className="bg-slate-900 border border-slate-850 p-5 rounded-2xl flex justify-between gap-4 hover:border-slate-700 transition"
                        >
                          <div className="flex-1 space-y-2">
                            <div className="flex items-center gap-1.5">
                              {item.isVeg ? (
                                <span className="h-3.5 w-3.5 border border-emerald-500 flex items-center justify-center rounded bg-emerald-500/10 shrink-0">
                                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
                                </span>
                              ) : (
                                <span className="h-3.5 w-3.5 border border-rose-500 flex items-center justify-center rounded bg-rose-500/10 shrink-0">
                                  <span className="h-1.5 w-1.5 rounded-full bg-rose-500"></span>
                                </span>
                              )}
                              <span className="text-[10px] text-slate-500 font-extrabold uppercase tracking-wider">{item.category}</span>
                            </div>

                            <div>
                              <h4 className="text-sm font-black text-slate-100">{item.name}</h4>
                              <button
                                onClick={() => {
                                  const rest = restaurants.find(r => r.id === item.restaurantId);
                                  if (rest) {
                                    setSelectedRestaurant(rest);
                                    setSelectedMenuCategory('All');
                                  }
                                }}
                                className="text-[10px] text-orange-400 font-semibold hover:underline bg-transparent border-0 cursor-pointer block mt-0.5"
                              >
                                By {item.restaurantName}
                              </button>
                            </div>

                            <p className="text-xs text-orange-400 font-black">₹{item.price.toFixed(2)}</p>
                            <p className="text-[10px] text-slate-450 leading-relaxed line-clamp-2">{item.description}</p>
                          </div>

                          <div className="w-28 shrink-0 flex flex-col items-center justify-center relative gap-3">
                            <div className="w-24 h-24 rounded-xl overflow-hidden bg-slate-950 border border-slate-850">
                              <img
                                src={item.imageUrl}
                                alt={item.name}
                                onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=300'; }}
                                className="w-full h-full object-cover"
                              />
                            </div>

                            {cartItem ? (
                              <div className="absolute -bottom-2 bg-slate-900 border border-slate-850 shadow-md rounded-lg flex items-center justify-between gap-2.5 px-2 py-1 select-none">
                                <button
                                  onClick={() => handleUpdateCartQuantity(cartItem.id, cartItem.quantity - 1, item.name)}
                                  className="text-xs text-orange-400 hover:text-white bg-transparent border-0 cursor-pointer"
                                >
                                  <FiMinus className="h-3 w-3" />
                                </button>
                                <span className="text-xs font-black text-slate-200 w-3 text-center">{cartItem.quantity}</span>
                                <button
                                  onClick={() => handleUpdateCartQuantity(cartItem.id, cartItem.quantity + 1, item.name)}
                                  className="text-xs text-orange-400 hover:text-white bg-transparent border-0 cursor-pointer"
                                >
                                  <FiPlus className="h-3 w-3" />
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={() => handleAddToCart(item)}
                                disabled={addingToCartId === item.id}
                                className="absolute -bottom-2 bg-orange-500 hover:bg-orange-600 disabled:bg-slate-800 text-[10px] font-black uppercase text-white shadow-md px-4 py-1.5 rounded-lg transition"
                              >
                                {addingToCartId === item.id ? 'Adding...' : 'ADD'}
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : (
              <>
                {/* Active Order Live Status Widget */}
            {(() => {
              const activeOrder = orders.find(o => o.status === 'PLACED' || o.status === 'CONFIRMED' || o.status === 'PREPARING' || o.status === 'OUT_FOR_DELIVERY');
              if (!activeOrder) return null;
              return (
                <div className="bg-gradient-to-r from-orange-500/20 via-rose-500/20 to-slate-900/40 border border-orange-500/30 p-4 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 text-left shadow-lg shadow-orange-500/5">
                  <div className="flex items-center gap-3">
                    <span className="p-2.5 bg-orange-500 rounded-xl text-white shrink-0 animate-bounce">
                      <FiActivity className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-slate-100 leading-tight">Your order from <span className="text-orange-400 font-extrabold">{activeOrder.restaurantName}</span> is {activeOrder.status.replace(/_/g, ' ')}</p>
                      <p className="text-[11px] text-slate-450 mt-1">Estimated delivery: 25-30 Mins • Standard delivery route active</p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setTrackingOrder(activeOrder);
                      setActiveTab('track');
                    }}
                    className="w-full sm:w-auto bg-orange-500 hover:bg-orange-600 text-xs font-bold text-white py-2 px-5 rounded-xl transition shrink-0"
                  >
                    Track Live Order
                  </button>
                </div>
              );
            })()}

            {/* Premium Autoplay & Manual Banner Carousel */}
            <div className="relative rounded-3xl overflow-hidden bg-slate-900 border border-slate-800/80 h-72 flex items-center group">
              {/* Slide Content */}
              <div className="absolute inset-0 w-full h-full">
                <img
                  src={promoBanners[activeBanner].img}
                  alt={promoBanners[activeBanner].title}
                  className="w-full h-full object-cover opacity-35"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/80 to-transparent"></div>
              </div>

              <div className="relative z-10 p-8 md:p-12 space-y-4 max-w-lg text-left">
                <span className="bg-orange-500/20 text-orange-400 border border-orange-500/30 text-[10px] px-3 py-1 rounded-full font-black uppercase tracking-wider inline-block">
                  Promo Code: {promoBanners[activeBanner].code}
                </span>
                <h2 className="text-3xl md:text-4xl font-black text-white leading-tight">
                  {promoBanners[activeBanner].title}
                </h2>
                <p className="text-slate-300 text-xs md:text-sm leading-relaxed">
                  {promoBanners[activeBanner].desc}
                </p>
                <div className="flex gap-3 pt-2">
                  <button
                    onClick={() => handleCopyCoupon(promoBanners[activeBanner].code)}
                    className="bg-orange-500 hover:bg-orange-600 text-xs font-bold text-white py-2.5 px-6 rounded-xl transition"
                  >
                    Order Now & Copy Coupon
                  </button>
                </div>
              </div>

              {/* Navigation Arrows */}
              <button
                onClick={() => setActiveBanner((prev) => (prev - 1 + promoBanners.length) % promoBanners.length)}
                className="absolute left-4 z-20 p-2 rounded-full bg-slate-950/80 border border-slate-800 text-slate-400 hover:text-white hover:bg-slate-950 transition opacity-0 group-hover:opacity-100"
              >
                <FiChevronLeft className="h-5 w-5" />
              </button>
              <button
                onClick={() => setActiveBanner((prev) => (prev + 1) % promoBanners.length)}
                className="absolute right-4 z-20 p-2 rounded-full bg-slate-950/80 border border-slate-800 text-slate-400 hover:text-white hover:bg-slate-950 transition opacity-0 group-hover:opacity-100"
              >
                <FiChevronRight className="h-5 w-5" />
              </button>

              {/* Dot Indicators */}
              <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-1.5 z-20">
                {promoBanners.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveBanner(i)}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      activeBanner === i ? 'w-6 bg-orange-500' : 'w-1.5 bg-slate-700'
                    }`}
                  ></button>
                ))}
              </div>
            </div>

            {/* Popular Searches & Suggestions */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              <div className="lg:col-span-3 space-y-4">
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none text-slate-500">
                    <FiSearch className="h-5 w-5" />
                  </div>
                  <input
                    type="text"
                    placeholder="Search for restaurants, cuisines, dishes (e.g. Biryani, Pizza)..."
                    value={searchTerm}
                    onChange={(e) => handleSearchChange(e.target.value)}
                    onFocus={() => setShowSuggestions(true)}
                    className="w-full rounded-2xl border border-slate-800 bg-slate-900/90 py-4 pl-12 pr-6 text-sm text-slate-100 placeholder-slate-500 outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
                  />
                  {showSuggestions && autoSuggestions.length > 0 && (
                    <div className="absolute top-full left-0 right-0 mt-2 z-30 bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-2xl">
                      {autoSuggestions.map((sug, i) => (
                        <div
                           key={i}
                           onClick={() => selectSuggestion(sug)}
                           className="px-4 py-3 hover:bg-slate-800 cursor-pointer flex justify-between items-center border-b border-slate-850"
                        >
                           <span className="text-sm font-semibold">{sug.name}</span>
                           <span className="text-xs text-orange-400 bg-orange-500/10 px-2 py-0.5 rounded">{sug.type}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">Popular Cuisines:</span>
                  {searchHistory.map((hist, i) => (
                    <button
                      key={i}
                      onClick={() => handleSearchChange(hist)}
                      className="text-xs bg-slate-900 border border-slate-800 hover:border-orange-500 px-3.5 py-1.5 rounded-full transition"
                    >
                      {hist}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quick Wallet Summary */}
              <div className="lg:col-span-1 bg-slate-900/50 border border-slate-800 p-5 rounded-2xl flex flex-col justify-between">
                <div className="flex items-center justify-between text-xs text-slate-400 font-semibold uppercase tracking-wider mb-2">
                  <span>BiteKart Wallet</span>
                  <FiCreditCard className="text-orange-400 h-4 w-4" />
                </div>
                <div className="text-2xl font-black text-white">₹{walletBalance.toFixed(2)}</div>
                <button
                  onClick={() => setWalletBalance(prev => prev + 500)}
                  className="mt-3 w-full bg-slate-800 hover:bg-slate-700 text-xs font-bold py-2 rounded-lg text-orange-400 transition"
                >
                  + Add ₹500 Mock Balance
                </button>
              </div>
            </div>

            {/* Featured Categories */}
            <div className="space-y-4">
              <h3 className="text-xl font-bold text-slate-200 text-left">What's on your mind?</h3>
              <div className="grid grid-cols-4 sm:grid-cols-8 gap-4">
                {[
                  { name: 'Pizza', emoji: '🍕', label: 'Italian & Pizza' },
                  { name: 'Burgers', emoji: '🍔', label: 'Burgers & American' },
                  { name: 'Biryani', emoji: '🥘', label: 'Indian & Curry' },
                  { name: 'Chinese', emoji: '🍜', label: 'Indian & Curry' },
                  { name: 'Healthy', emoji: '🥗', label: 'Indian & Curry' },
                  { name: 'South Indian', emoji: '🥙', label: 'Indian & Curry' },
                  { name: 'Desserts', emoji: '🍨', label: 'Desserts' },
                  { name: 'Beverages', emoji: '🥤', label: 'Beverages' }
                ].map((cat, i) => (
                  <div
                    key={i}
                    onClick={() => {
                      setSelectedRestaurant(null);
                      setActiveTab('browse');
                      setSearchParams({ category: cat.name });
                    }}
                    className="flex flex-col items-center gap-2 cursor-pointer group"
                  >
                    <div className="h-16 w-16 rounded-full bg-slate-950 border border-slate-850 hover:border-orange-500/50 flex items-center justify-center text-3xl transition duration-300 hover:scale-110 hover:shadow-lg hover:shadow-orange-500/10 shrink-0">
                      {cat.emoji}
                    </div>
                    <span className="text-xs text-slate-450 font-bold group-hover:text-slate-200 transition text-center truncate w-full">
                      {cat.name}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Pure Veg Specials Row */}
            <div className="space-y-4 text-left">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping"></span>
                <h3 className="text-xl font-bold text-slate-200">Pure Veg Specials</h3>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { name: 'Paneer Butter Masala', price: 299, img: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=300', desc: 'Cottage cheese in rich butter gravy' },
                  { name: 'Veg Biryani', price: 249, img: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=300', desc: 'Aromatic basmati rice cooked with fresh veggies' },
                  { name: 'Masala Dosa', price: 120, img: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=300', desc: 'Crispy rice crepe with potato masala stuffing' },
                  { name: 'Veg Fried Rice', price: 180, img: 'https://images.unsplash.com/photo-1603133872878-685f58882791?w=300', desc: 'Wok-tossed rice with colorful green veggies' }
                ].map((dish, i) => (
                  <div
                    key={i}
                    onClick={() => handleFoodNavigation(dish.name)}
                    className="bg-slate-900 border border-slate-800/80 p-4 rounded-xl flex flex-col justify-between cursor-pointer transition hover:border-emerald-500/40 hover:-translate-y-1 hover:shadow-lg hover:shadow-emerald-500/5 group"
                  >
                    <div className="overflow-hidden rounded-lg h-28 w-full relative">
                      <img src={dish.img} alt={dish.name} className="h-full w-full object-cover transition group-hover:scale-105" />
                      <div className="absolute top-2 left-2 bg-slate-950/90 p-1 rounded border border-emerald-500 flex items-center justify-center">
                        <span className="block h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
                      </div>
                    </div>
                    <div className="mt-3">
                      <h4 className="text-xs font-bold text-slate-200 truncate group-hover:text-emerald-450 transition">{dish.name}</h4>
                      <p className="text-[10px] text-slate-550 truncate mt-0.5">{dish.desc}</p>
                    </div>
                    <div className="flex items-center justify-between pt-2">
                      <span className="text-xs font-bold text-orange-400">₹{dish.price}</span>
                      <span className="text-[9px] text-emerald-400 font-bold bg-emerald-500/10 px-1.5 py-0.5 rounded">Veg</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Best Seller Section */}
            <div className="space-y-4 text-left">
              <h3 className="text-xl font-bold text-slate-200">🔥 Most Ordered Today</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { name: 'Margherita Pizza', price: 349, img: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=300', restName: 'Pizza Palace', rating: 4.8 },
                  { name: 'Classic Cheeseburger', price: 229, img: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=300', restName: 'Burger Bistro', rating: 4.7 },
                  { name: 'Butter Chicken', price: 389, img: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=300', restName: 'Spice Route', rating: 4.9 },
                  { name: 'Paneer Tikka Grill', price: 319, img: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=300', restName: 'Spice Route', rating: 4.6 }
                ].map((dish, i) => (
                  <div
                    key={i}
                    onClick={() => handleFoodNavigation(dish.name, dish.restName)}
                    className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex flex-col justify-between cursor-pointer transition hover:border-orange-500/40 hover:-translate-y-1 hover:shadow-lg hover:shadow-orange-500/5 group"
                  >
                    <div className="overflow-hidden rounded-lg h-28 w-full">
                      <img src={dish.img} alt={dish.name} className="h-full w-full object-cover transition group-hover:scale-105" />
                    </div>
                    <div className="mt-3">
                      <h4 className="text-xs font-bold text-slate-200 truncate group-hover:text-orange-400 transition">{dish.name}</h4>
                      <p className="text-[10px] text-slate-550 mt-0.5">{dish.restName}</p>
                    </div>
                    <div className="flex items-center justify-between pt-2">
                      <span className="text-xs font-bold text-orange-400">₹{dish.price}</span>
                      <span className="text-[9px] text-amber-400 font-bold bg-amber-500/10 px-1.5 py-0.5 rounded flex items-center gap-0.5">
                        ★ {dish.rating}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Coupons Section */}
            <div className="space-y-4 text-left">
              <h3 className="text-xl font-bold text-slate-200">Offers & Coupons For You</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { code: 'BIRYANI50', title: '50% OFF', desc: 'Up to ₹120 off on all Biryanis' },
                  { code: 'PIZZABOGO', title: 'Buy 1 Get 1', desc: 'Free classic pizza on selected items' },
                  { code: 'WELCOME100', title: 'Flat ₹100 OFF', desc: 'On orders above ₹399' },
                  { code: 'FREEDEL', title: 'Free Delivery', desc: 'On all orders above ₹199 today' }
                ].map((cp, i) => (
                  <div
                    key={i}
                    onClick={() => handleCopyCoupon(cp.code)}
                    className="bg-slate-950 border border-dashed border-orange-500/40 p-4 rounded-xl cursor-pointer hover:bg-orange-500/5 transition relative overflow-hidden group flex flex-col justify-between gap-2"
                  >
                    <div className="absolute -top-3 -right-3 h-10 w-10 rounded-full bg-orange-500/10 group-hover:bg-orange-500/20 transition flex items-center justify-center">
                      <FiPercent className="text-orange-400 h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-orange-400 tracking-wider">CODE: {cp.code}</p>
                      <p className="text-sm font-black text-slate-200 mt-1">{cp.title}</p>
                      <p className="text-[10px] text-slate-550 mt-0.5 leading-tight">{cp.desc}</p>
                    </div>
                    <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400 hover:text-orange-400 transition self-start mt-2">
                      Click to Copy
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Filter Cuisines */}
            <div className="border-t border-slate-900 pt-6">
              <div className="flex items-center justify-between gap-4 flex-wrap mb-6">
                <div>
                  <h3 className="text-xl font-bold text-slate-200">Explore Restaurants</h3>
                  <p className="text-xs text-slate-500 mt-1">Curated cuisines near your location</p>
                </div>

                <div className="flex gap-2 bg-slate-900/60 p-1.5 rounded-xl border border-slate-850 overflow-x-auto">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
                        selectedCategory === cat ? 'bg-orange-500 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Restaurants Grid */}
              {loadingRestaurants ? (
                <div className="flex flex-col h-64 items-center justify-center">
                  <div className="h-12 w-12 animate-spin rounded-full border-4 border-orange-500 border-t-transparent"></div>
                  <p className="mt-4 text-slate-500 text-sm">Locating restaurants near you...</p>
                </div>
              ) : filteredRestaurants.length === 0 ? (
                <div className="text-center py-16 border border-slate-900 rounded-2xl bg-slate-900/10">
                  <FiAlertTriangle className="mx-auto text-amber-500 h-10 w-10 mb-4" />
                  <p className="text-slate-400">No active restaurants match your selection.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredRestaurants.map((res) => (
                    <motion.div
                      key={res.id}
                      whileHover={{ y: -6 }}
                      onClick={() => {
                        setSelectedRestaurant(res);
                        setSelectedMenuCategory('All');
                      }}
                      className="group flex flex-col cursor-pointer overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/20 backdrop-blur-sm transition-all hover:border-slate-700 hover:shadow-lg hover:shadow-orange-500/5"
                    >
                      <div className="relative h-48 w-full overflow-hidden bg-slate-950">
                        <img
                          src={res.imageUrl}
                          alt={res.name}
                          onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop&q=80'; }}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />
                        <div className="absolute top-3 right-3 rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-1 text-xs font-bold text-orange-400 flex items-center gap-1">
                          <FiStar className="fill-orange-400 h-3 w-3" />
                          {res.rating || 4.5}
                        </div>
                      </div>
                      <div className="flex flex-col p-6 flex-1 text-left">
                        <div className="flex justify-between items-start">
                          <h3 className="text-lg font-bold text-slate-100 group-hover:text-orange-400 transition">
                            {res.name}
                          </h3>
                          <span className="text-xs text-slate-500 font-semibold">{res.cuisineType}</span>
                        </div>
                        <p className="mt-2 text-slate-400 text-xs line-clamp-2 leading-relaxed flex-1">
                          {res.description}
                        </p>
                        <div className="mt-4 pt-4 border-t border-slate-850 flex items-center justify-between text-xs font-medium text-slate-500">
                          <span className="flex items-center gap-1 text-[11px]">
                            <FiMapPin className="h-4 w-4 text-rose-500" />
                            {res.address.split(',')[0]}
                          </span>
                          <span className="flex items-center gap-1 font-semibold text-orange-400 hover:text-orange-300">
                            View Menu <FiChevronRight className="h-3.5 w-3.5" />
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
            </>
            )}
          </motion.div>
        )}

        {/* Selected Restaurant Menu Details view */}
        {activeTab === 'browse' && selectedRestaurant && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
            className="grid grid-cols-1 lg:grid-cols-4 gap-8"
          >
            {/* Sidebar / Left Column: Restaurant Info Card */}
            <div className="lg:col-span-1 text-left">
              <div className="sticky top-28 space-y-6">
                <button
                  onClick={() => setSelectedRestaurant(null)}
                  className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 hover:text-orange-400 transition"
                >
                  ← Back to restaurants
                </button>
                
                <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 backdrop-blur-sm space-y-4">
                  <div className="rounded-xl overflow-hidden h-36">
                    <img
                      src={selectedRestaurant.imageUrl}
                      alt={selectedRestaurant.name}
                      onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop&q=80'; }}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-slate-100">{selectedRestaurant.name}</h2>
                    <p className="mt-1 text-xs text-orange-400 font-semibold uppercase tracking-wider">
                      {selectedRestaurant.cuisineType}
                    </p>
                  </div>
                  <p className="text-slate-400 text-xs leading-relaxed">
                    {selectedRestaurant.description}
                  </p>

                  <div className="pt-4 border-t border-slate-800 space-y-3 text-xs text-slate-400">
                    <div className="flex items-center gap-2">
                      <FiMapPin className="text-rose-500 shrink-0 h-4 w-4" />
                      <span>{selectedRestaurant.address}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-slate-500 shrink-0 font-bold">Tel:</span>
                      <span>{selectedRestaurant.phone}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-slate-500 shrink-0 font-bold">Hours:</span>
                      <span>{selectedRestaurant.openingHours || "11:00 AM - 11:00 PM"}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-slate-500 shrink-0 font-bold">Radius:</span>
                      <span>{selectedRestaurant.deliveryRadius || 5} km</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Menu Items list */}
            <div className="lg:col-span-3 text-left">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-900 mb-6">
                <div className="flex gap-2 overflow-x-auto">
                  {menuCategories.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setSelectedMenuCategory(cat)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
                        selectedMenuCategory === cat ? 'bg-orange-500 text-white shadow' : 'bg-slate-900 border border-slate-800 text-slate-450 hover:text-slate-200'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div className="relative w-full sm:w-60">
                  <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-500">
                    <FiSearch className="h-4 w-4" />
                  </div>
                  <input
                    type="text"
                    placeholder="Search menu items..."
                    value={menuSearchTerm}
                    onChange={(e) => setMenuSearchTerm(e.target.value)}
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 py-2.5 pl-9 pr-3 text-xs text-slate-100 placeholder-slate-500 outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              {/* Menu Grid */}
              {loadingMenu ? (
                <div className="flex flex-col h-48 items-center justify-center">
                  <div className="h-10 w-10 animate-spin rounded-full border-4 border-orange-500 border-t-transparent"></div>
                  <p className="mt-4 text-slate-550 text-xs">Loading items...</p>
                </div>
              ) : filteredMenuItems.length === 0 ? (
                <div className="text-center py-12 border border-slate-900 rounded-xl">
                  <p className="text-slate-550 text-sm">No items found in this category.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredMenuItems.map((item) => (
                    <div
                      key={item.id}
                      id={`menu-item-${item.name}`}
                      className={`flex border rounded-xl p-4 transition duration-350 gap-4 ${
                        highlightedMenuItemName === item.name
                          ? 'ring-2 ring-orange-500 border-orange-500 bg-orange-500/10 shadow-lg shadow-orange-500/10'
                          : 'border-slate-800/80 bg-slate-900/20 hover:bg-slate-900/30'
                      }`}
                      onMouseEnter={() => {
                        if (highlightedMenuItemName === item.name) {
                          setHighlightedMenuItemName(null);
                        }
                      }}
                    >
                      <div className="flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center gap-2">
                            <span
                              className={`h-2.5 w-2.5 rounded-full shrink-0 ${
                                item.isVeg ? 'bg-emerald-500' : 'bg-red-500'
                              }`}
                              title={item.isVeg ? 'Vegetarian' : 'Non-Veg'}
                            ></span>
                            <h4 className="font-bold text-slate-100 text-sm sm:text-base leading-tight">
                              {item.name}
                            </h4>
                          </div>
                          <p className="mt-1.5 text-slate-400 text-xs leading-relaxed line-clamp-2">
                            {item.description}
                          </p>
                        </div>
                        <div className="mt-4 flex items-center justify-between">
                          <span className="text-base font-extrabold text-orange-400">
                            ₹{item.price.toFixed(2)}
                          </span>
                          
                          <button
                            onClick={() => handleAddToCart(item)}
                            disabled={addingToCartId === item.id}
                            className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider bg-orange-500/10 border border-orange-500/20 text-orange-400 px-3 py-1.5 rounded-lg hover:bg-orange-500 hover:text-white transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <FiPlus className="h-3.5 w-3.5" />
                            {addingToCartId === item.id ? 'Adding...' : 'Add'}
                          </button>
                        </div>
                      </div>

                      {item.imageUrl && (
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop&q=80'; }}
                          className="h-20 w-20 object-cover rounded-lg shrink-0 border border-slate-800"
                        />
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* Tab 2: Orders History */}
        {activeTab === 'orders' && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="max-w-3xl mx-auto text-left"
          >
            <h2 className="text-2xl font-bold mb-6 text-slate-200">Active & Historical Orders</h2>

            {loadingOrders ? (
              <div className="flex flex-col h-64 items-center justify-center">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-orange-500 border-t-transparent"></div>
                <p className="mt-4 text-slate-500 text-xs">Loading orders...</p>
              </div>
            ) : orders.length === 0 ? (
              <div className="text-center py-16 border border-slate-900 rounded-2xl bg-slate-900/10">
                <FiShoppingBag className="mx-auto h-12 w-12 text-slate-700 mb-4" />
                <p className="text-slate-500 text-sm mb-4">You haven't placed any orders yet.</p>
                <button
                  onClick={() => setActiveTab('browse')}
                  className="rounded-lg bg-orange-500 px-4 py-2 text-xs font-semibold text-white shadow-md hover:bg-orange-600 transition"
                >
                  Browse Restaurants
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                {orders.map((ord) => (
                  <div
                    key={ord.id}
                    className="rounded-2xl border border-slate-800 bg-slate-900/30 p-6 shadow-sm flex flex-col md:flex-row justify-between gap-6"
                  >
                    <div className="space-y-4 flex-1">
                      <div className="flex flex-wrap items-center gap-3">
                        <h3 className="text-lg font-bold text-slate-200">{ord.restaurantName}</h3>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${getStatusColor(
                            ord.status
                          )}`}
                        >
                          {ord.status}
                        </span>
                      </div>

                      {/* Items Details */}
                      <div className="space-y-1">
                        {ord.orderItems?.map((it) => (
                          <div key={it.id} className="flex justify-between text-xs text-slate-400">
                            <span>
                              {it.menuItemName} <span className="font-bold text-slate-500">x{it.quantity}</span>
                            </span>
                            <span>₹{(it.price * it.quantity).toFixed(2)}</span>
                          </div>
                        ))}
                      </div>

                      <div className="pt-3 border-t border-slate-850 flex items-center justify-between text-xs text-slate-500">
                        <span>Ordered on: {new Date(ord.createdAt).toLocaleDateString('en-GB')}</span>
                        <span>Delivery to: <span className="text-slate-400">{ord.deliveryAddress}</span></span>
                      </div>
                    </div>

                    <div className="flex flex-row md:flex-col justify-between md:justify-center md:items-end gap-2 border-t md:border-t-0 md:border-l border-slate-850 pt-4 md:pt-0 md:pl-6 shrink-0">
                      <div className="text-left md:text-right">
                        <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Total Amount</p>
                        <p className="text-xl font-black text-orange-400">₹{ord.totalPrice.toFixed(2)}</p>
                      </div>

                      {/* Track Delivery Button */}
                      <button
                        onClick={() => {
                          setTrackingOrder(ord);
                          setActiveTab('track');
                        }}
                        className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider bg-orange-500/20 text-orange-400 border border-orange-500/30 px-3.5 py-2 rounded-xl hover:bg-orange-500 hover:text-white transition duration-200"
                      >
                        <FiMap className="h-4 w-4" /> Track Order
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {/* Tab 3: Detailed Profile Management */}
        {activeTab === 'profile' && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 text-left"
          >
            {/* Left Column: Avatar and Quick Stats */}
            <div className="md:col-span-1 space-y-6">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-center space-y-4">
                <div className="relative inline-block">
                  <img
                    src={profileData.profilePictureUrl}
                    alt="Avatar"
                    className="h-28 w-28 rounded-full mx-auto object-cover border-4 border-slate-800 shadow-md"
                  />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-200">{profileData.firstName} {profileData.lastName}</h3>
                  <span className="text-xs text-orange-400 font-semibold bg-orange-500/10 px-3 py-1 rounded-full uppercase tracking-wider mt-1.5 inline-block">
                    Customer Account
                  </span>
                </div>
                <div className="pt-4 border-t border-slate-850 flex justify-around text-center">
                  <div>
                    <div className="text-lg font-bold text-white">{orders.length}</div>
                    <div className="text-[10px] text-slate-500 uppercase font-semibold">Total Orders</div>
                  </div>
                  <div>
                    <div className="text-lg font-bold text-white">₹{walletBalance.toFixed(0)}</div>
                    <div className="text-[10px] text-slate-500 uppercase font-semibold">Wallet Bal</div>
                  </div>
                </div>
              </div>

              {/* Saved Addresses Section */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-slate-200 text-sm">Saved Addresses</h4>
                  <button
                    onClick={() => setShowAddressForm(!showAddressForm)}
                    className="text-xs text-orange-400 font-semibold hover:underline"
                  >
                    {showAddressForm ? 'Cancel' : '+ Add'}
                  </button>
                </div>

                {showAddressForm && (
                  <form onSubmit={addAddress} className="space-y-3 bg-slate-950 p-4 border border-slate-800 rounded-xl">
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={newAddress.label}
                        onChange={(e) => setNewAddress({ ...newAddress, label: e.target.value })}
                        className="rounded bg-slate-900 border border-slate-800 py-1.5 px-2 text-xs"
                      >
                        <option>Home</option>
                        <option>Office</option>
                        <option>Other</option>
                      </select>
                      <input
                        type="text"
                        placeholder="Zip Code"
                        value={newAddress.zipCode}
                        onChange={(e) => setNewAddress({ ...newAddress, zipCode: e.target.value })}
                        className="rounded bg-slate-900 border border-slate-800 py-1.5 px-2 text-xs outline-none focus:border-orange-500"
                        required
                      />
                    </div>
                    <input
                      type="text"
                      placeholder="Address Line"
                      value={newAddress.addressLine}
                      onChange={(e) => setNewAddress({ ...newAddress, addressLine: e.target.value })}
                      className="w-full rounded bg-slate-900 border border-slate-800 py-1.5 px-2 text-xs outline-none focus:border-orange-500"
                      required
                    />
                    <button type="submit" className="w-full bg-orange-500 text-xs text-white font-bold py-1.5 rounded transition hover:bg-orange-600">
                      Save Address
                    </button>
                  </form>
                )}

                <div className="space-y-2.5">
                  {addresses.map((a) => (
                    <div key={a.id} className="border border-slate-850 p-3 rounded-xl flex justify-between gap-3 items-start">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold uppercase tracking-wider bg-slate-800 px-2 py-0.5 rounded text-orange-400">
                            {a.label}
                          </span>
                          {a.isDefault && <span className="text-[10px] text-emerald-400 font-semibold">(Default)</span>}
                        </div>
                        <p className="text-xs text-slate-400">{a.addressLine}, {a.city}, {a.state} - {a.zipCode}</p>
                      </div>
                      <div className="flex flex-col gap-1 items-end shrink-0">
                        <button onClick={() => deleteAddress(a.id)} className="text-[10px] text-rose-500 hover:underline">
                          Delete
                        </button>
                        {!a.isDefault && (
                          <button onClick={() => setDefaultAddress(a.id)} className="text-[10px] text-slate-500 hover:underline hover:text-slate-350">
                            Set Default
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Edit Profile & Password Form */}
            <div className="md:col-span-2 space-y-6">
              {profileSuccessMsg && <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 p-4 rounded-xl text-sm font-semibold">{profileSuccessMsg}</div>}
              {profileErrorMsg && <div className="bg-rose-500/10 border border-rose-500/30 text-rose-400 p-4 rounded-xl text-sm font-semibold">{profileErrorMsg}</div>}

              {/* Personal Details Form */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                <h3 className="text-lg font-bold text-slate-200 mb-4 pb-2 border-b border-slate-850">Personal Details</h3>
                <form onSubmit={handleUpdateProfile} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs text-slate-500 font-bold uppercase">First Name</label>
                    <input
                      type="text"
                      value={profileData.firstName}
                      onChange={(e) => setProfileData({ ...profileData, firstName: e.target.value })}
                      className="w-full rounded-lg bg-slate-950 border border-slate-800 py-2.5 px-3 text-sm outline-none focus:border-orange-500"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs text-slate-500 font-bold uppercase">Last Name</label>
                    <input
                      type="text"
                      value={profileData.lastName}
                      onChange={(e) => setProfileData({ ...profileData, lastName: e.target.value })}
                      className="w-full rounded-lg bg-slate-950 border border-slate-800 py-2.5 px-3 text-sm outline-none focus:border-orange-500"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs text-slate-500 font-bold uppercase">Mobile Number</label>
                    <input
                      type="text"
                      value={profileData.phone}
                      onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                      className="w-full rounded-lg bg-slate-950 border border-slate-800 py-2.5 px-3 text-sm outline-none focus:border-orange-500"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs text-slate-500 font-bold uppercase">Email Address</label>
                    <input
                      type="email"
                      value={profileData.email}
                      disabled
                      className="w-full rounded-lg bg-slate-950/50 border border-slate-850 py-2.5 px-3 text-sm text-slate-500 outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs text-slate-500 font-bold uppercase">Date of Birth</label>
                    <input
                      type="date"
                      value={profileData.dob}
                      onChange={(e) => setProfileData({ ...profileData, dob: e.target.value })}
                      className="w-full rounded-lg bg-slate-950 border border-slate-800 py-2.5 px-3 text-sm outline-none focus:border-orange-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs text-slate-500 font-bold uppercase">Gender</label>
                    <select
                      value={profileData.gender}
                      onChange={(e) => setProfileData({ ...profileData, gender: e.target.value })}
                      className="w-full rounded-lg bg-slate-950 border border-slate-800 py-2.5 px-3 text-sm outline-none focus:border-orange-500"
                    >
                      <option>Male</option>
                      <option>Female</option>
                      <option>Other</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2 pt-2">
                    <button type="submit" className="w-full sm:w-auto bg-orange-500 text-xs font-bold text-white py-3 px-6 rounded-lg hover:bg-orange-600 transition">
                      Save Profile Changes
                    </button>
                  </div>
                </form>
              </div>

              {/* Security & Password */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                <h3 className="text-lg font-bold text-slate-200 mb-4 pb-2 border-b border-slate-850">Account Security</h3>
                <form onSubmit={handleUpdatePassword} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs text-slate-500 font-bold uppercase">Current Password</label>
                    <input
                      type="password"
                      value={passwordForm.oldPassword}
                      onChange={(e) => setPasswordForm({ ...passwordForm, oldPassword: e.target.value })}
                      className="w-full rounded-lg bg-slate-950 border border-slate-800 py-2.5 px-3 text-sm outline-none focus:border-orange-500"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs text-slate-500 font-bold uppercase">New Password</label>
                    <input
                      type="password"
                      value={passwordForm.newPassword}
                      onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                      className="w-full rounded-lg bg-slate-950 border border-slate-800 py-2.5 px-3 text-sm outline-none focus:border-orange-500"
                      required
                    />
                  </div>
                  <div className="sm:col-span-2 pt-2 flex justify-between items-center gap-4">
                    <button type="submit" className="bg-slate-800 text-xs font-bold text-slate-200 py-2.5 px-5 rounded-lg border border-slate-750 hover:bg-slate-700 transition">
                      Change Password
                    </button>
                    <button
                      type="button"
                      onClick={handleDeleteAccount}
                      className="text-xs text-rose-500 font-semibold hover:underline bg-transparent border-0 cursor-pointer"
                    >
                      Delete Account
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </motion.div>
        )}

        {/* Tab 4: Track Order Timeline Screen */}
        {activeTab === 'track' && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="max-w-5xl mx-auto space-y-6 text-left"
          >
            <div className="flex items-center justify-between border-b border-slate-900 pb-4 mb-4">
              <div>
                <button
                  onClick={() => setActiveTab('browse')}
                  className="text-xs font-bold text-slate-500 hover:text-orange-400 transition uppercase tracking-wider flex items-center gap-1 bg-transparent border-0 cursor-pointer"
                >
                  ← Back to browse
                </button>
                <h2 className="text-2xl font-black text-white mt-3 flex items-center gap-2">
                  <FiActivity className="text-orange-500" /> Live Order Tracking
                </h2>
              </div>
              
              {trackingOrder && (
                <span className="text-xs font-bold bg-orange-500/10 text-orange-400 px-3.5 py-1.5 rounded-full uppercase tracking-wider">
                  Status: {trackingOrder.status.replace(/_/g, ' ')}
                </span>
              )}
            </div>

            {!trackingOrder ? (
              <div className="text-center py-16 border border-slate-900 rounded-2xl bg-slate-900/10">
                <FiShoppingBag className="mx-auto h-12 w-12 text-slate-700 mb-4 animate-bounce" />
                <h3 className="text-base font-bold text-slate-350">No Order Selected for Tracking</h3>
                <p className="text-slate-500 text-xs mt-2 mb-6">Select an active order from your history tab to view its progress.</p>
                <button
                  onClick={() => setActiveTab('orders')}
                  className="rounded-xl bg-orange-500 hover:bg-orange-600 text-xs font-bold text-white px-5 py-2.5 transition"
                >
                  Go to Orders Tab
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column: Tracking timeline, driver details */}
                <div className="lg:col-span-2 space-y-6">
                  {/* Driver Details block */}
                  <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-4">
                    <div className="flex justify-between items-start gap-4 flex-wrap">
                      <div>
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Your Delivery Hero</p>
                        <h3 className="text-lg font-bold text-slate-100 mt-1">Ramesh Patel</h3>
                        <p className="text-xs text-orange-400 font-semibold mt-0.5">Hero Splendor • KA03EX1234</p>
                      </div>
                      
                      <div className="flex items-center gap-3">
                        <img
                          src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120"
                          alt="Ramesh Patel"
                          className="h-12 w-12 rounded-xl object-cover border border-slate-800"
                        />
                        <div className="text-right">
                          <p className="text-[9px] text-slate-500 font-bold uppercase">Estimated Delivery</p>
                          <p className="text-sm font-black text-slate-200">25 - 30 Mins</p>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2 pt-2 border-t border-slate-850">
                      <a
                        href="tel:+919876543210"
                        className="flex-1 text-center py-2.5 text-xs font-bold bg-slate-950 border border-slate-850 hover:bg-slate-800 text-slate-200 rounded-xl transition"
                      >
                        📞 Call Delivery Partner
                      </a>
                      <button
                        onClick={() => showToastNotification("Support chat connected successfully!")}
                        className="flex-1 text-center py-2.5 text-xs font-bold bg-orange-500 hover:bg-orange-600 text-white rounded-xl transition"
                      >
                        💬 Chat with Support
                      </button>
                    </div>
                  </div>

                  {/* Vertical Progress Timeline */}
                  <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
                    <h4 className="font-bold text-slate-200 text-sm mb-6 uppercase tracking-wider">Tracking Timeline</h4>
                    
                    <div className="relative pl-6 space-y-8 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-[2px] before:bg-slate-800">
                      {/* Timeline Step 1: Placed */}
                      <div className="relative">
                        <div className={`absolute -left-[23px] top-0.5 h-3.5 w-3.5 rounded-full border-4 flex items-center justify-center ${
                          ['PLACED', 'CONFIRMED', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED'].includes(trackingOrder.status)
                            ? 'bg-emerald-500 border-emerald-950'
                            : 'bg-slate-900 border-slate-800'
                        }`}></div>
                        <div>
                          <h5 className={`text-xs font-bold ${
                            ['PLACED', 'CONFIRMED', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED'].includes(trackingOrder.status)
                              ? 'text-slate-100'
                              : 'text-slate-500'
                          }`}>Order Placed ✅</h5>
                          <p className="text-[10px] text-slate-500 mt-0.5">We have received your order successfully.</p>
                        </div>
                      </div>

                      {/* Timeline Step 2: Confirmed */}
                      <div className="relative">
                        <div className={`absolute -left-[23px] top-0.5 h-3.5 w-3.5 rounded-full border-4 flex items-center justify-center ${
                          ['CONFIRMED', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED'].includes(trackingOrder.status)
                            ? 'bg-emerald-500 border-emerald-950'
                            : 'bg-slate-900 border-slate-800'
                        }`}></div>
                        <div>
                          <h5 className={`text-xs font-bold ${
                            ['CONFIRMED', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED'].includes(trackingOrder.status)
                              ? 'text-slate-100'
                              : 'text-slate-500'
                          }`}>Restaurant Accepted ✅</h5>
                          <p className="text-[10px] text-slate-500 mt-0.5">The kitchen has approved and confirmed your order.</p>
                        </div>
                      </div>

                      {/* Timeline Step 3: Preparing */}
                      <div className="relative">
                        <div className={`absolute -left-[23px] top-0.5 h-3.5 w-3.5 rounded-full border-4 flex items-center justify-center ${
                          ['PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED'].includes(trackingOrder.status)
                            ? 'bg-emerald-500 border-emerald-950 animate-pulse'
                            : 'bg-slate-900 border-slate-800'
                        }`}></div>
                        <div>
                          <h5 className={`text-xs font-bold ${
                            ['PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED'].includes(trackingOrder.status)
                              ? 'text-orange-400'
                              : 'text-slate-500'
                          }`}>Preparing Food 👨🍳</h5>
                          <p className="text-[10px] text-slate-500 mt-0.5">The chef is preparing your delicious meal.</p>
                        </div>
                      </div>

                      {/* Timeline Step 4: Dispatched / Out for Delivery */}
                      <div className="relative">
                        <div className={`absolute -left-[23px] top-0.5 h-3.5 w-3.5 rounded-full border-4 flex items-center justify-center ${
                          ['OUT_FOR_DELIVERY', 'DELIVERED'].includes(trackingOrder.status)
                            ? 'bg-emerald-500 border-emerald-950'
                            : 'bg-slate-900 border-slate-800'
                        }`}></div>
                        <div>
                          <h5 className={`text-xs font-bold ${
                            ['OUT_FOR_DELIVERY', 'DELIVERED'].includes(trackingOrder.status)
                              ? 'text-orange-400'
                              : 'text-slate-500'
                          }`}>Out for Delivery 🛵</h5>
                          <p className="text-[10px] text-slate-500 mt-0.5">Driver is carrying your package to your doorstep.</p>
                        </div>
                      </div>

                      {/* Timeline Step 5: Delivered */}
                      <div className="relative">
                        <div className={`absolute -left-[23px] top-0.5 h-3.5 w-3.5 rounded-full border-4 flex items-center justify-center ${
                          trackingOrder.status === 'DELIVERED'
                            ? 'bg-emerald-500 border-emerald-950'
                            : 'bg-slate-900 border-slate-800'
                        }`}></div>
                        <div>
                          <h5 className={`text-xs font-bold ${
                            trackingOrder.status === 'DELIVERED'
                              ? 'text-emerald-400 font-extrabold'
                              : 'text-slate-500'
                          }`}>Delivered 🎉</h5>
                          <p className="text-[10px] text-slate-500 mt-0.5">Enjoy your fresh and hot meal!</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Column: Simulated Live GPS Map, address */}
                <div className="lg:col-span-1 space-y-6">
                  {/* Google Maps Animated Simulation */}
                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-4">
                    <h4 className="font-bold text-slate-200 text-xs uppercase tracking-wider">Live Delivery Path</h4>
                    
                    <div className="w-full h-60 bg-slate-950 rounded-xl relative border border-slate-850 overflow-hidden flex items-center justify-center">
                      <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
                        <line x1="30" y1="40" x2="280" y2="40" stroke="#1e293b" strokeWidth="4" strokeDasharray="4,4" />
                        <line x1="80" y1="15" x2="80" y2="210" stroke="#1e293b" strokeWidth="4" strokeDasharray="4,4" />
                        <line x1="30" y1="150" x2="280" y2="150" stroke="#1e293b" strokeWidth="4" strokeDasharray="4,4" />
                        
                        <path d="M 80 50 L 80 150 L 220 150" fill="none" stroke="#f97316" strokeWidth="3" strokeLinecap="round" />
                        
                        <circle cx="150" cy="150" r="7" fill="#f97316" className="animate-ping" />
                        <circle cx="150" cy="150" r="4.5" fill="#f97316" />
                      </svg>

                      <div className="absolute top-[30px] left-[55px] flex flex-col items-center">
                        <div className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-850 text-[8px] font-black text-orange-400 uppercase">Shop</div>
                      </div>

                      <div className="absolute top-[120px] left-[200px] flex flex-col items-center">
                        <div className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-850 text-[8px] font-black text-rose-500 uppercase">Home</div>
                      </div>

                      <div className="absolute bottom-3 right-3 bg-slate-900/90 px-2.5 py-1 rounded border border-slate-800 text-[8px] font-bold text-slate-455 uppercase tracking-wider">
                        GPS Active (Live Simulation)
                      </div>
                    </div>
                  </div>

                  {/* Destination & Order summary list */}
                  <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-4">
                    <div>
                      <p className="text-[10px] font-bold text-slate-500 uppercase">Restaurant Details</p>
                      <p className="text-xs font-bold text-slate-200 mt-1">{trackingOrder.restaurantName}</p>
                    </div>
                    
                    <div className="pt-3 border-t border-slate-850">
                      <p className="text-[10px] font-bold text-slate-500 uppercase">Delivery Destination</p>
                      <p className="text-xs text-slate-350 mt-1">{trackingOrder.deliveryAddress}</p>
                    </div>

                    <div className="pt-3 border-t border-slate-850">
                      <p className="text-[10px] font-bold text-slate-500 uppercase">Ordered Items</p>
                      <div className="mt-2 space-y-1.5">
                        {trackingOrder.orderItems?.map((it) => (
                          <div key={it.id} className="flex justify-between text-xs text-slate-455">
                            <span>{it.menuItemName} x{it.quantity}</span>
                            <span className="font-bold text-slate-300">₹{(it.price * it.quantity).toFixed(2)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </main>

      {/* Cart Sidebar / Drawer */}
      <AnimatePresence>
        {showCart && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowCart(false)}
              className="fixed inset-0 z-50 bg-black"
            ></motion.div>

            {/* Sidebar content */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.3 }}
              className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-md border-l border-slate-800 bg-slate-900/95 backdrop-blur-md p-6 flex flex-col shadow-2xl text-left"
            >
              <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-6">
                <div className="flex items-center gap-2">
                  <FiShoppingBag className="text-orange-500 h-5 w-5" />
                  <h3 className="text-lg font-bold text-slate-200 font-display">Your Basket</h3>
                </div>
                <button
                  onClick={() => setShowCart(false)}
                  className="rounded-lg p-1.5 hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition"
                >
                  <FiX className="h-5 w-5" />
                </button>
              </div>

              {cart.items.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center space-y-4">
                  <FiShoppingBag className="h-16 w-16 text-slate-700" />
                  <div>
                    <h4 className="text-base font-bold text-slate-350">Your basket is empty</h4>
                    <p className="text-xs text-slate-500 mt-1 max-w-[200px] mx-auto leading-relaxed">
                      Add delicious meals from local restaurants to get started!
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex-1 min-h-0 overflow-y-auto pr-1 scrollbar-thin space-y-6">
                  {/* Step 1: Cart Items (Show First) */}
                  <div className="space-y-4">
                    <div className="text-xs font-semibold bg-slate-850 px-3 py-2 rounded-lg text-slate-400">
                      Ordering from <span className="font-bold text-white">{cart.restaurantName}</span>
                    </div>

                    <div className="space-y-4">
                      {cart.items.map((it) => (
                        <div key={it.id} className="flex gap-4 border-b border-slate-800/60 pb-4 text-left">
                          {/* Column 1: Food Image */}
                          <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-slate-950 border border-slate-800 relative">
                            <img
                              src={it.imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=150'}
                              alt={it.name}
                              onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=150'; }}
                              className="h-full w-full object-cover"
                            />
                          </div>

                          {/* Column 2: Details */}
                          <div className="flex-1 flex flex-col justify-between min-w-0">
                            {/* Row 1: Food Name and Item Total */}
                            <div className="flex justify-between items-start gap-2">
                              <h4 className="font-bold text-sm text-slate-100 truncate pr-2 leading-tight">
                                {it.name}
                              </h4>
                              <span className="text-sm font-black text-orange-400 shrink-0">
                                ₹{(it.price * it.quantity).toFixed(2)}
                              </span>
                            </div>

                            {/* Row 2: Restaurant Name */}
                            <p className="text-[11px] text-slate-500 font-semibold truncate leading-none mt-1">
                              {cart.restaurantName}
                            </p>

                            {/* Row 3: Quantity & Remove Button */}
                            <div className="flex items-center justify-between mt-3 gap-2">
                              {/* Quantity Selector */}
                              <div className="flex items-center gap-2.5 bg-slate-950 border border-slate-800 px-2 py-0.5 rounded-lg">
                                <button
                                  onClick={() => handleUpdateCartQuantity(it.id, it.quantity - 1, it.name)}
                                  className="text-slate-400 hover:text-orange-400 p-1 transition"
                                >
                                  <FiMinus className="h-3 w-3" />
                                </button>
                                <span className="text-xs font-bold text-slate-200 min-w-[14px] text-center">
                                  {it.quantity}
                                </span>
                                <button
                                  onClick={() => handleUpdateCartQuantity(it.id, it.quantity + 1, it.name)}
                                  className="text-slate-400 hover:text-orange-400 p-1 transition"
                                >
                                  <FiPlus className="h-3 w-3" />
                                </button>
                              </div>

                              {/* Remove Button */}
                              <button
                                onClick={() => handleRemoveFromCart(it.id, it.name)}
                                className="text-[10px] uppercase font-bold tracking-wider text-rose-400 hover:text-rose-300 transition flex items-center gap-1 py-1 px-2 rounded hover:bg-rose-500/10 border border-rose-500/10"
                              >
                                <FiTrash2 className="h-3.5 w-3.5" /> Remove
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Step 2: Delivery Address Selection */}
                  <div className="border-t border-slate-800/80 pt-6 space-y-3">
                    <label className="text-[10px] font-bold uppercase text-slate-500 tracking-wider">Select Delivery Address</label>
                    <div className="space-y-2">
                      {addresses.map((addr) => {
                        const addrString = `${addr.addressLine}, ${addr.city}, ${addr.state} - ${addr.zipCode}`;
                        const isSelected = deliveryAddress === addrString;
                        return (
                          <div
                            key={addr.id}
                            onClick={() => setDeliveryAddress(addrString)}
                            className={`p-3 rounded-xl border text-xs cursor-pointer transition flex items-center justify-between ${
                              isSelected
                                ? 'bg-orange-500/10 border-orange-500 text-slate-100'
                                : 'bg-slate-950 border-slate-850 text-slate-400 hover:border-slate-700'
                            }`}
                          >
                            <div className="min-w-0 pr-2">
                              <div className="font-bold text-slate-200 flex items-center gap-1.5 mb-1">
                                <span className="px-1.5 py-0.5 rounded bg-slate-800 text-[10px] text-orange-400">{addr.label}</span>
                                {addr.isDefault && <span className="text-[9px] text-slate-500 font-medium">(Default)</span>}
                              </div>
                              <p className="truncate text-slate-350">{addrString}</p>
                            </div>
                            <div className={`h-4 w-4 rounded-full border flex items-center justify-center shrink-0 ${
                              isSelected ? 'border-orange-500 bg-orange-500' : 'border-slate-800'
                            }`}>
                              {isSelected && <div className="h-1.5 w-1.5 rounded-full bg-white"></div>}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    
                    <div>
                      <input
                        type="text"
                        placeholder="Or type a custom delivery address..."
                        value={deliveryAddress}
                        onChange={(e) => setDeliveryAddress(e.target.value)}
                        className="w-full rounded-lg bg-slate-950 border border-slate-800 py-2.5 px-3 text-xs outline-none focus:border-orange-500 text-slate-100 placeholder-slate-600"
                      />
                    </div>
                  </div>

                  {/* Step 3: Payment Method Options */}
                  <div className="border-t border-slate-800/80 pt-6 space-y-3">
                    <label className="text-[10px] font-bold uppercase text-slate-500 tracking-wider">Payment Method</label>
                    <div className="grid grid-cols-3 gap-2">
                      {['COD', 'UPI', 'Razorpay'].map((opt) => {
                        const isSelected = paymentMethod === opt;
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setPaymentMethod(opt)}
                            className={`py-3 px-2 text-[10px] font-bold tracking-wider rounded-xl uppercase transition flex flex-col items-center justify-center gap-1.5 border ${
                              isSelected
                                ? 'bg-orange-500/10 border-orange-500 text-orange-400'
                                : 'bg-slate-950 border-slate-850 text-slate-400 hover:border-slate-700'
                            }`}
                          >
                            <span className={`h-3 w-3 rounded-full border flex items-center justify-center ${
                              isSelected ? 'border-orange-500' : 'border-slate-700'
                            }`}>
                              {isSelected && <div className="h-1 w-1 rounded-full bg-orange-500"></div>}
                            </span>
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Step 4: Order Summary (Bill Details) */}
                  <div className="border-t border-slate-800/80 pt-6 space-y-3">
                    <label className="text-[10px] font-bold uppercase text-slate-500 tracking-wider">Bill Details</label>
                    <div className="bg-slate-950 border border-slate-850 p-4 rounded-xl space-y-2">
                      <div className="flex justify-between text-xs text-slate-400">
                        <span>Items Subtotal</span>
                        <span>₹{cart.totalPrice.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-xs text-slate-400">
                        <span>Delivery Fee (Indian Local)</span>
                        <span>₹39.00</span>
                      </div>
                      <div className="flex justify-between text-xs text-slate-450 border-b border-slate-850 pb-2">
                        <span>GST & Taxes (18%)</span>
                        <span>₹{(cart.totalPrice * 0.18).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-sm font-black text-white pt-1">
                        <span>Grand Total</span>
                        <span className="text-orange-400 text-base">₹{(cart.totalPrice * 1.18 + 39).toFixed(2)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Step 5: Pay & Place Order Button */}
                  <div className="pt-2">
                    <button
                      onClick={handlePlaceOrder}
                      disabled={cart.items.length === 0 || !deliveryAddress.trim() || !paymentMethod || placingOrder || orderSuccess}
                      className="w-full bg-gradient-to-r from-orange-500 to-rose-500 text-sm font-bold text-white py-3.5 rounded-xl hover:shadow-lg hover:shadow-orange-500/10 transition active:scale-[0.99] disabled:opacity-30 disabled:cursor-not-allowed disabled:pointer-events-none"
                    >
                      {placingOrder ? 'Processing Payment...' : orderSuccess ? 'Order Confirmed! ✓' : 'Pay & Place Order'}
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Simulated Live Tracking Map Drawer */}
      <AnimatePresence>
        {trackingOrder && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setTrackingOrder(null)}
              className="fixed inset-0 z-50 bg-black"
            ></motion.div>

            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              className="fixed bottom-0 left-0 right-0 z-50 bg-slate-900 border-t border-slate-800 p-6 rounded-t-3xl shadow-2xl flex flex-col md:flex-row gap-6 max-w-5xl mx-auto text-left"
            >
              <div className="flex-1 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xl font-black text-white">Live Order Tracking</h3>
                    <p className="text-xs text-slate-450 mt-1">Order #{trackingOrder.id} • {trackingOrder.restaurantName}</p>
                  </div>
                  <button onClick={() => setTrackingOrder(null)} className="p-1 hover:bg-slate-800 rounded text-slate-400">
                    <FiX className="h-5 w-5" />
                  </button>
                </div>

                <div className="border border-slate-850 p-4 rounded-xl flex items-center gap-4 bg-slate-950">
                  <div className="h-10 w-10 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-400 flex items-center justify-center shrink-0">
                    <FiMapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-500 uppercase">Estimated Delivery Time</p>
                    <p className="text-base font-black text-slate-200">25 - 30 Mins (Arriving Hot)</p>
                  </div>
                </div>

                {/* Status Timeline */}
                <div className="space-y-4 pt-2">
                  <div className="flex items-center gap-3">
                    <div className="h-6 w-6 rounded-full bg-emerald-500 text-white flex items-center justify-center font-bold text-xs shrink-0">✓</div>
                    <span className="text-xs text-slate-350">Order Placed & Confirmed</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="h-6 w-6 rounded-full bg-emerald-500 text-white flex items-center justify-center font-bold text-xs shrink-0">✓</div>
                    <span className="text-xs text-slate-350">Prepared & Picked up by Partner</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="h-6 w-6 rounded-full bg-orange-500 text-white flex items-center justify-center font-bold text-xs shrink-0 animate-pulse">!</div>
                    <span className="text-xs text-orange-400 font-bold">Ramesh Patel (Driver) is on his way to your home</span>
                  </div>
                </div>
              </div>

              {/* Visual simulated map */}
              <div className="w-full md:w-[480px] h-64 bg-slate-950 rounded-2xl relative border border-slate-800 overflow-hidden shrink-0 flex items-center justify-center">
                {/* SVG Route */}
                <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
                  {/* Road Grid Lines */}
                  <line x1="50" y1="50" x2="430" y2="50" stroke="#1e293b" strokeWidth="6" strokeDasharray="5,5" />
                  <line x1="120" y1="20" x2="120" y2="240" stroke="#1e293b" strokeWidth="6" strokeDasharray="5,5" />
                  <line x1="50" y1="180" x2="430" y2="180" stroke="#1e293b" strokeWidth="6" strokeDasharray="5,5" />
                  
                  {/* Delivery Route line */}
                  <path d="M 120 70 L 120 180 L 320 180" fill="none" stroke="#f97316" strokeWidth="4" strokeLinecap="round" />
                  
                  {/* Driver Vehicle Dot */}
                  <circle cx="210" cy="180" r="8" fill="#f97316" className="animate-ping" />
                  <circle cx="210" cy="180" r="5" fill="#f97316" />
                </svg>

                {/* Icons overlay */}
                <div className="absolute top-[50px] left-[95px] flex flex-col items-center">
                  <div className="p-2 rounded bg-slate-900 border border-slate-800 text-[10px] font-extrabold text-orange-400 uppercase">Restaurant</div>
                  <div className="h-4 w-0.5 bg-orange-500"></div>
                </div>

                <div className="absolute top-[140px] left-[305px] flex flex-col items-center">
                  <div className="p-2 rounded bg-slate-900 border border-slate-800 text-[10px] font-extrabold text-rose-500 uppercase">Home</div>
                  <div className="h-4 w-0.5 bg-rose-500"></div>
                </div>

                <div className="absolute bottom-4 right-4 bg-slate-900/90 px-3 py-1.5 rounded-lg border border-slate-800 text-[10px] font-bold text-slate-400 uppercase tracking-wide">
                  GPS Active (Live Simulation)
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
