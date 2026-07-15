import React, { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { logoutUser } from '../store/authSlice';
import api from '../services/axiosConfig';
import {
  FiLogOut,
  FiTrendingUp,
  FiShoppingBag,
  FiCoffee,
  FiPlus,
  FiEdit,
  FiTrash2,
  FiCheck,
  FiX,
  FiAlertCircle,
  FiLayers,
  FiActivity,
  FiUser,
  FiBriefcase,
  FiPieChart,
  FiMapPin,
  FiDollarSign,
  FiClock,
  FiPercent
} from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';

export default function OwnerDashboard() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  // Restaurants owned by owner
  const [restaurants, setRestaurants] = useState([]);
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  const [loadingRestaurants, setLoadingRestaurants] = useState(true);

  const selectedRestaurantRef = useRef(selectedRestaurant);
  useEffect(() => {
    selectedRestaurantRef.current = selectedRestaurant;
  }, [selectedRestaurant]);

  // Active view: 'orders' | 'menu' | 'analytics' | 'profile'
  const [activeTab, setActiveTab] = useState('orders');

  // Orders
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [orderFilter, setOrderFilter] = useState('ALL'); 

  // Menu items
  const [menuItems, setMenuItems] = useState([]);
  const [loadingMenu, setLoadingMenu] = useState(false);
  const [selectedMenuCategory, setSelectedMenuCategory] = useState('All');

  // Menu Modals state
  const [showItemModal, setShowItemModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null); 
  const [modalError, setModalError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form fields
  const [formName, setFormName] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formPrice, setFormPrice] = useState('');
  const [formImageUrl, setFormImageUrl] = useState('');
  const [formCategory, setFormCategory] = useState('Mains');
  const [formIsVeg, setFormIsVeg] = useState(true);
  const [formIsAvailable, setFormIsAvailable] = useState(true);

  // Toast message
  const [toastMessage, setToastMessage] = useState(null);

  // Profile forms
  const [profileForm, setProfileForm] = useState({
    name: '',
    description: '',
    cuisineType: '',
    address: '',
    phone: '',
    imageUrl: '',
    coverImageUrl: '',
    gstNumber: '',
    fssaiLicense: '',
    openingHours: '',
    deliveryRadius: 5.0,
    bankAccount: '',
    bankIfsc: ''
  });
  const [profileSuccessMsg, setProfileSuccessMsg] = useState('');

  // Notification states
  const [notifications, setNotifications] = useState([
    { id: 1, title: "System Ready", message: "BiteKart Merchant Panel successfully configured.", isRead: false, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
  ]);
  const [showNotifications, setShowNotifications] = useState(false);

  // WebSocket for real-time sync
  useEffect(() => {
    let ws;
    const connectWS = () => {
      ws = new WebSocket('ws://localhost:8080/ws');
      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          // If this is related to our restaurant or orders, refresh!
          if (selectedRestaurantRef.current && data.restaurantId === selectedRestaurantRef.current.id && (data.type === 'ORDER_PLACED' || data.type === 'ORDER_STATUS_UPDATED' || data.type === 'DELIVERY_ASSIGNED')) {
            fetchOrders(selectedRestaurantRef.current.id);
            
            let msg = `Order #${data.orderId} status updated to: ${data.status.replace(/_/g, ' ')}`;
            let title = "Order Alert";
            if (data.type === 'ORDER_PLACED') {
              title = "New Order Received 🛒";
              msg = `New order #${data.orderId} has been placed at your restaurant!`;
            } else if (data.type === 'DELIVERY_ASSIGNED') {
              title = "Delivery Hero Assigned 🛵";
              msg = `A delivery partner has accepted order #${data.orderId}`;
            }

            showToast(msg);

            setNotifications(prev => [
              {
                id: Date.now(),
                title: title,
                message: msg,
                isRead: false,
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
              },
              ...prev
            ]);
          }
        } catch (e) {
          console.error("WS error: ", e);
        }
      };
      ws.onclose = () => {
        setTimeout(connectWS, 4000);
      };
    };
    connectWS();
    return () => {
      if (ws) ws.close();
    };
  }, []);

  // 5-second Auto-Polling Fallback
  useEffect(() => {
    if (!selectedRestaurant) return;
    const interval = setInterval(() => {
      fetchOrders(selectedRestaurant.id);
    }, 5000);
    return () => clearInterval(interval);
  }, [selectedRestaurant]);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 5000);
  };

  // Fetch restaurants owned by this owner
  useEffect(() => {
    const fetchRestaurants = async () => {
      try {
        setLoadingRestaurants(true);
        const res = await api.get('/restaurants/owner');
        setRestaurants(res.data);
        if (res.data.length > 0) {
          setSelectedRestaurant(res.data[0]);
          populateProfileForm(res.data[0]);
        }
      } catch (err) {
        console.error('Error fetching owner restaurants', err);
      } finally {
        setLoadingRestaurants(false);
      }
    };
    fetchRestaurants();
  }, []);

  const populateProfileForm = (res) => {
    setProfileForm({
      name: res.name || '',
      description: res.description || '',
      cuisineType: res.cuisineType || '',
      address: res.address || '',
      phone: res.phone || '',
      imageUrl: res.imageUrl || '',
      coverImageUrl: res.coverImageUrl || '',
      gstNumber: res.gstNumber || '',
      fssaiLicense: res.fssaiLicense || '',
      openingHours: res.openingHours || '11:00 AM - 11:00 PM',
      deliveryRadius: res.deliveryRadius || 5.0,
      bankAccount: res.bankAccount || '',
      bankIfsc: res.bankIfsc || ''
    });
  };

  // Fetch orders when restaurant changes
  useEffect(() => {
    if (selectedRestaurant) {
      fetchOrders(selectedRestaurant.id);
      fetchMenuItems(selectedRestaurant.id);
      populateProfileForm(selectedRestaurant);
    }
  }, [selectedRestaurant]);

  const fetchOrders = async (restaurantId) => {
    try {
      setLoadingOrders(true);
      const res = await api.get(`/orders/restaurant/${restaurantId}`);
      setOrders(res.data);
    } catch (err) {
      console.error('Error fetching restaurant orders', err);
    } finally {
      setLoadingOrders(false);
    }
  };

  const fetchMenuItems = async (restaurantId) => {
    try {
      setLoadingMenu(true);
      const res = await api.get(`/restaurants/${restaurantId}/menu`);
      setMenuItems(res.data);
    } catch (err) {
      console.error('Error fetching menu items', err);
    } finally {
      setLoadingMenu(false);
    }
  };

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      await api.patch(`/orders/${orderId}/status?status=${newStatus}`);
      fetchOrders(selectedRestaurant.id);
      showToast(`Order #${orderId} marked as ${newStatus}`);
    } catch (err) {
      console.error('Error updating order status', err);
      alert('Failed to update order status');
    }
  };

  const openAddModal = () => {
    setEditingItem(null);
    setFormName('');
    setFormDescription('');
    setFormPrice('');
    setFormImageUrl('');
    setFormCategory('Mains');
    setFormIsVeg(true);
    setFormIsAvailable(true);
    setModalError('');
    setShowItemModal(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setFormName(item.name);
    setFormDescription(item.description);
    setFormPrice(item.price.toString());
    setFormImageUrl(item.imageUrl || '');
    setFormCategory(item.category);
    setFormIsVeg(item.isVeg);
    setFormIsAvailable(item.isAvailable);
    setModalError('');
    setShowItemModal(true);
  };

  const handleSaveMenuItem = async (e) => {
    e.preventDefault();
    setModalError('');
    setIsSubmitting(true);

    if (!formName.trim() || !formPrice.trim()) {
      setModalError('Name and Price are required');
      setIsSubmitting(false);
      return;
    }

    const priceNum = parseFloat(formPrice);
    if (isNaN(priceNum) || priceNum <= 0) {
      setModalError('Price must be a positive number');
      setIsSubmitting(false);
      return;
    }

    const itemData = {
      name: formName,
      description: formDescription,
      price: priceNum,
      imageUrl: formImageUrl,
      category: formCategory,
      isVeg: formIsVeg,
      isAvailable: formIsAvailable,
    };

    try {
      if (editingItem) {
        await api.put(`/restaurants/menu/${editingItem.id}`, itemData);
        showToast(`Menu item updated!`);
      } else {
        await api.post(`/restaurants/${selectedRestaurant.id}/menu`, itemData);
        showToast(`New menu item added!`);
      }
      setShowItemModal(false);
      fetchMenuItems(selectedRestaurant.id);
    } catch (err) {
      console.error('Error saving menu item', err);
      setModalError('Failed to save menu item. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteMenuItem = async (itemId) => {
    if (window.confirm('Are you sure you want to delete this menu item?')) {
      try {
        await api.delete(`/restaurants/menu/${itemId}`);
        fetchMenuItems(selectedRestaurant.id);
        showToast(`Menu item deleted successfully`);
      } catch (err) {
        console.error('Error deleting menu item', err);
        alert('Failed to delete menu item');
      }
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setProfileSuccessMsg('');
    try {
      const res = await api.put(`/restaurants/${selectedRestaurant.id}/profile`, profileForm);
      setProfileSuccessMsg('Restaurant details updated successfully!');
      // Update local state list
      setRestaurants(restaurants.map(r => r.id === selectedRestaurant.id ? res.data : r));
      setSelectedRestaurant(res.data);
    } catch (err) {
      alert("Failed to update restaurant profile.");
    }
  };

  // Calculations for dashboard
  const activeOrders = orders.filter(o => o.status !== 'DELIVERED' && o.status !== 'CANCELLED');
  const completedOrders = orders.filter(o => o.status === 'DELIVERED');
  const totalSales = completedOrders.reduce((sum, o) => sum + o.totalPrice, 0);
  const avgOrderVal = completedOrders.length > 0 ? totalSales / completedOrders.length : 0;

  const menuCategories = ['All', ...new Set(menuItems.map(item => item.category))];
  const filteredMenuItems = menuItems.filter(item => 
    selectedMenuCategory === 'All' || item.category === selectedMenuCategory
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-orange-500">
      {/* Toast Alert */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -40, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            className="fixed top-24 left-1/2 -translate-x-1/2 z-50 bg-orange-600 border border-orange-500 px-6 py-3 rounded-full flex items-center gap-3 shadow-xl text-xs font-bold"
          >
            <span className="h-2 w-2 rounded-full bg-white animate-ping"></span>
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header bar */}
      <header className="sticky top-0 z-40 bg-slate-900/80 backdrop-blur-md border-b border-slate-800 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-8">
            <h1 className="text-xl font-black bg-gradient-to-r from-orange-400 to-rose-500 bg-clip-text text-transparent flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-orange-500 text-white shadow-md shadow-orange-500/10">
                <FiCoffee className="h-4 w-4" />
              </span>
              BiteKart Owner
            </h1>

            {/* Restaurant Picker Dropdown */}
            {restaurants.length > 0 && (
              <div className="relative">
                <select
                  value={selectedRestaurant?.id || ''}
                  onChange={(e) => {
                    const r = restaurants.find(res => res.id === parseInt(e.target.value));
                    if (r) setSelectedRestaurant(r);
                  }}
                  className="rounded-lg border border-slate-800 bg-slate-950 py-1.5 px-3 text-xs font-bold text-slate-200 outline-none cursor-pointer focus:border-orange-500"
                >
                  {restaurants.map(res => (
                    <option key={res.id} value={res.id}>{res.name}</option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div className="flex items-center gap-6">
            <nav className="hidden md:flex gap-1 text-xs font-semibold">
              <button
                onClick={() => setActiveTab('orders')}
                className={`px-3 py-1.5 rounded-lg transition ${
                  activeTab === 'orders' ? 'bg-slate-800 text-orange-400' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Orders
              </button>
              <button
                onClick={() => setActiveTab('menu')}
                className={`px-3 py-1.5 rounded-lg transition ${
                  activeTab === 'menu' ? 'bg-slate-800 text-orange-400' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Menu CRUD
              </button>
              <button
                onClick={() => setActiveTab('analytics')}
                className={`px-3 py-1.5 rounded-lg transition ${
                  activeTab === 'analytics' ? 'bg-slate-800 text-orange-400' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Sales Stats
              </button>
              <button
                onClick={() => setActiveTab('profile')}
                className={`px-3 py-1.5 rounded-lg transition ${
                  activeTab === 'profile' ? 'bg-slate-800 text-orange-400' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Business Profile
              </button>
            </nav>

            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative rounded-xl border border-slate-800 bg-slate-900 p-2.5 hover:bg-slate-850 transition shadow-inner"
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
              <span className="text-xs text-slate-450 font-bold">{user?.firstName} (Owner)</span>
              <button
                onClick={() => dispatch(logoutUser())}
                className="rounded-lg p-2 text-slate-500 hover:text-rose-400 transition"
              >
                <FiLogOut className="h-4.5 w-4.5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main content Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8">
        
        {/* Statistics Panels Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-slate-900 border border-slate-850 p-5 rounded-2xl text-left">
            <p className="text-[10px] font-bold text-slate-500 uppercase">Gross Sales</p>
            <p className="text-2xl font-black text-white mt-1">₹{totalSales.toFixed(2)}</p>
          </div>
          <div className="bg-slate-900 border border-slate-850 p-5 rounded-2xl text-left">
            <p className="text-[10px] font-bold text-slate-500 uppercase">Active Orders</p>
            <p className="text-2xl font-black text-amber-400 mt-1">{activeOrders.length}</p>
          </div>
          <div className="bg-slate-900 border border-slate-850 p-5 rounded-2xl text-left">
            <p className="text-[10px] font-bold text-slate-500 uppercase">Completed Orders</p>
            <p className="text-2xl font-black text-emerald-400 mt-1">{completedOrders.length}</p>
          </div>
          <div className="bg-slate-900 border border-slate-850 p-5 rounded-2xl text-left">
            <p className="text-[10px] font-bold text-slate-500 uppercase">Avg Order Value</p>
            <p className="text-2xl font-black text-orange-400 mt-1">₹{avgOrderVal.toFixed(2)}</p>
          </div>
        </div>

        {/* Tab 1: Orders Dashboard */}
        {activeTab === 'orders' && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6 text-left"
          >
            <div className="flex items-center justify-between border-b border-slate-900 pb-4">
              <h3 className="text-xl font-bold text-slate-200">Customer Orders Listing</h3>
              <div className="flex gap-2">
                {['ALL', 'PLACED', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED'].map((st) => (
                  <button
                    key={st}
                    onClick={() => setOrderFilter(st)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold uppercase transition ${
                      orderFilter === st ? 'bg-orange-500 text-white' : 'bg-slate-900 text-slate-450 hover:text-slate-250'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {loadingOrders ? (
              <div className="text-center py-12">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-orange-500 border-t-transparent mx-auto"></div>
                <p className="mt-4 text-slate-500 text-xs">Syncing incoming orders...</p>
              </div>
            ) : orders.length === 0 ? (
              <div className="text-center py-12 border border-slate-900 rounded-2xl bg-slate-900/10">
                <p className="text-slate-500 text-sm">No orders recorded yet.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {orders
                  .filter(o => orderFilter === 'ALL' || o.status === orderFilter)
                  .map((ord) => (
                    <div
                      key={ord.id}
                      className="bg-slate-900/40 border border-slate-850 p-6 rounded-2xl flex flex-col md:flex-row justify-between gap-6"
                    >
                      <div className="space-y-3 flex-1">
                        <div className="flex items-center gap-3">
                          <h4 className="font-bold text-slate-200">Order #{ord.id}</h4>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                            ord.status === 'PLACED' ? 'text-blue-400 bg-blue-500/10 border-blue-500/20' :
                            ord.status === 'PREPARING' ? 'text-amber-400 bg-amber-500/10 border-amber-500/20' :
                            ord.status === 'DELIVERED' ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' :
                            'text-slate-400 bg-slate-500/10 border-slate-500/20'
                          }`}>
                            {ord.status}
                          </span>
                        </div>
                        <div className="text-xs text-slate-400 space-y-1">
                          {ord.orderItems?.map(item => (
                            <div key={item.id}>
                              {item.menuItemName} <span className="font-bold text-slate-500">x{item.quantity}</span>
                            </div>
                          ))}
                        </div>
                        <p className="text-xs text-slate-500">Delivery Address: <span className="text-slate-400">{ord.deliveryAddress}</span></p>
                      </div>

                      <div className="flex flex-row md:flex-col justify-between md:justify-center md:items-end gap-3 border-t md:border-t-0 md:border-l border-slate-850 pt-4 md:pt-0 md:pl-6 shrink-0 min-w-[150px]">
                        <div className="text-left md:text-right">
                          <p className="text-[10px] text-slate-500 font-bold uppercase">Grand Total</p>
                          <p className="text-lg font-black text-orange-400">₹{ord.totalPrice.toFixed(2)}</p>
                        </div>

                        {/* Order timeline action buttons */}
                        <div className="flex gap-2">
                          {ord.status === 'PLACED' && (
                            <button
                              onClick={() => handleUpdateOrderStatus(ord.id, 'PREPARING')}
                              className="text-xs font-bold bg-orange-500 hover:bg-orange-600 text-white px-3 py-1.5 rounded-lg transition"
                            >
                              Accept & Prepare
                            </button>
                          )}
                          {ord.status === 'PREPARING' && (
                            <button
                              onClick={() => handleUpdateOrderStatus(ord.id, 'OUT_FOR_DELIVERY')}
                              className="text-xs font-bold bg-amber-500 hover:bg-amber-600 text-slate-900 px-3 py-1.5 rounded-lg transition"
                            >
                              Dispatch Order
                            </button>
                          )}
                          {ord.status === 'OUT_FOR_DELIVERY' && (
                            <span className="text-xs font-semibold text-slate-500 italic bg-slate-850 px-3 py-1.5 rounded">
                              Driver Delivering...
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </motion.div>
        )}

        {/* Tab 2: Menu CRUD Section */}
        {activeTab === 'menu' && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6 text-left"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-900 pb-4">
              <div>
                <h3 className="text-xl font-bold text-slate-200">Manage Restaurant Menu</h3>
                <p className="text-xs text-slate-500 mt-1">Configure categories, items, and pricing in Rupee</p>
              </div>

              <div className="flex gap-3">
                <select
                  value={selectedMenuCategory}
                  onChange={(e) => setSelectedMenuCategory(e.target.value)}
                  className="rounded-lg border border-slate-800 bg-slate-950 py-1.5 px-3 text-xs text-slate-200 outline-none"
                >
                  {menuCategories.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                <button
                  onClick={openAddModal}
                  className="flex items-center gap-1 bg-orange-500 hover:bg-orange-600 text-xs font-bold py-2 px-4 rounded-xl text-white shadow transition"
                >
                  <FiPlus className="h-4 w-4" /> Add Item
                </button>
              </div>
            </div>

            {loadingMenu ? (
              <div className="text-center py-12">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-orange-500 border-t-transparent mx-auto"></div>
              </div>
            ) : filteredMenuItems.length === 0 ? (
              <div className="text-center py-12 border border-slate-900 rounded-2xl bg-slate-900/10">
                <p className="text-slate-500 text-sm">No menu items found in this category.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredMenuItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex border border-slate-800 bg-slate-900/10 p-4 rounded-xl items-center justify-between gap-4"
                  >
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center gap-2">
                        <span className={`h-2 w-2 rounded-full shrink-0 ${item.isVeg ? 'bg-emerald-500' : 'bg-red-500'}`}></span>
                        <h4 className="font-bold text-slate-100">{item.name}</h4>
                      </div>
                      <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">{item.description}</p>
                      <p className="text-sm font-black text-orange-400 pt-1">₹{item.price.toFixed(2)}</p>
                    </div>

                    <div className="flex gap-2 shrink-0">
                      <button
                        onClick={() => openEditModal(item)}
                        className="rounded-lg bg-slate-800 p-2 hover:bg-slate-750 text-slate-400 hover:text-white transition"
                        title="Edit Item"
                      >
                        <FiEdit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteMenuItem(item.id)}
                        className="rounded-lg bg-rose-500/10 border border-rose-500/20 p-2 hover:bg-rose-500 hover:text-white text-rose-400 transition"
                        title="Delete Item"
                      >
                        <FiTrash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {/* Tab 3: Sales Statistics / Charts */}
        {activeTab === 'analytics' && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6 text-left"
          >
            <h3 className="text-xl font-bold text-slate-200">Revenue & Sales Performance</h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Sales Chart visualization */}
              <div className="bg-slate-900 border border-slate-850 p-6 rounded-2xl md:col-span-2 space-y-4">
                <h4 className="font-bold text-slate-350 text-xs uppercase">Weekly Sales Breakdown</h4>
                
                <div className="h-48 flex items-end gap-3 pt-6">
                  {[
                    { day: 'Mon', val: 1200 },
                    { day: 'Tue', val: 2400 },
                    { day: 'Wed', val: 1800 },
                    { day: 'Thu', val: 3200 },
                    { day: 'Fri', val: 4500 },
                    { day: 'Sat', val: 5600 },
                    { day: 'Sun', val: 4900 }
                  ].map((data, idx) => (
                    <div key={idx} className="flex-1 flex flex-col items-center gap-2">
                      <div className="w-full bg-slate-950 rounded-t overflow-hidden h-36 flex items-end justify-center">
                        <motion.div
                          initial={{ height: 0 }}
                          animate={{ height: `${(data.val / 6000) * 100}%` }}
                          className="w-8 bg-orange-500 rounded-t"
                        ></motion.div>
                      </div>
                      <span className="text-[10px] text-slate-500 font-semibold">{data.day}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Menu Statistics Panel */}
              <div className="bg-slate-900 border border-slate-850 p-6 rounded-2xl space-y-4">
                <h4 className="font-bold text-slate-350 text-xs uppercase">Popular Foods</h4>
                <div className="space-y-3 pt-2">
                  {[
                    { name: 'Classic Cheeseburger', count: 18, share: '38%' },
                    { name: 'Spicy Chicken Burger', count: 12, share: '25%' },
                    { name: 'Loaded Cheese Fries', count: 9, share: '19%' },
                    { name: 'Garlic Baguette', count: 5, share: '10%' }
                  ].map((pop, i) => (
                    <div key={i} className="flex justify-between items-center text-xs border-b border-slate-850/60 pb-2.5">
                      <div>
                        <p className="font-bold text-slate-200">{pop.name}</p>
                        <p className="text-[10px] text-slate-500 mt-0.5">{pop.count} sold</p>
                      </div>
                      <span className="text-[10px] font-bold text-orange-400 bg-orange-500/10 px-2 py-0.5 rounded">{pop.share}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Tab 4: Business Profile Form */}
        {activeTab === 'profile' && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-4xl mx-auto space-y-6 text-left"
          >
            {profileSuccessMsg && (
              <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 p-4 rounded-xl text-sm font-semibold">
                {profileSuccessMsg}
              </div>
            )}

            <form onSubmit={handleUpdateProfile} className="bg-slate-900 border border-slate-850 p-6 rounded-2xl grid grid-cols-1 sm:grid-cols-2 gap-4">
              <h3 className="sm:col-span-2 text-lg font-bold text-slate-200 pb-2 border-b border-slate-850">Edit Restaurant Profile</h3>

              <div className="space-y-1">
                <label className="text-xs text-slate-500 font-bold uppercase">Restaurant Name</label>
                <input
                  type="text"
                  value={profileForm.name}
                  onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                  className="w-full rounded-lg bg-slate-950 border border-slate-800 py-2.5 px-3 text-sm outline-none focus:border-orange-500"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-500 font-bold uppercase">Cuisine Type</label>
                <input
                  type="text"
                  value={profileForm.cuisineType}
                  onChange={(e) => setProfileForm({ ...profileForm, cuisineType: e.target.value })}
                  className="w-full rounded-lg bg-slate-950 border border-slate-800 py-2.5 px-3 text-sm outline-none focus:border-orange-500"
                  required
                />
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label className="text-xs text-slate-500 font-bold uppercase">Description</label>
                <textarea
                  value={profileForm.description}
                  onChange={(e) => setProfileForm({ ...profileForm, description: e.target.value })}
                  className="w-full rounded-lg bg-slate-950 border border-slate-800 py-2.5 px-3 text-sm outline-none focus:border-orange-500 h-20"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-500 font-bold uppercase">Store Phone</label>
                <input
                  type="text"
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                  className="w-full rounded-lg bg-slate-950 border border-slate-800 py-2.5 px-3 text-sm outline-none focus:border-orange-500"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-500 font-bold uppercase">Opening Hours</label>
                <input
                  type="text"
                  value={profileForm.openingHours}
                  onChange={(e) => setProfileForm({ ...profileForm, openingHours: e.target.value })}
                  className="w-full rounded-lg bg-slate-950 border border-slate-800 py-2.5 px-3 text-sm outline-none focus:border-orange-500"
                  required
                />
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label className="text-xs text-slate-500 font-bold uppercase">Store Address</label>
                <input
                  type="text"
                  value={profileForm.address}
                  onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
                  className="w-full rounded-lg bg-slate-950 border border-slate-800 py-2.5 px-3 text-sm outline-none focus:border-orange-500"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-500 font-bold uppercase">FSSAI License Number</label>
                <input
                  type="text"
                  value={profileForm.fssaiLicense}
                  onChange={(e) => setProfileForm({ ...profileForm, fssaiLicense: e.target.value })}
                  className="w-full rounded-lg bg-slate-950 border border-slate-800 py-2.5 px-3 text-sm outline-none focus:border-orange-500"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-500 font-bold uppercase">GST Number</label>
                <input
                  type="text"
                  value={profileForm.gstNumber}
                  onChange={(e) => setProfileForm({ ...profileForm, gstNumber: e.target.value })}
                  className="w-full rounded-lg bg-slate-950 border border-slate-800 py-2.5 px-3 text-sm outline-none focus:border-orange-500"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-500 font-bold uppercase">Bank Account Number</label>
                <input
                  type="text"
                  value={profileForm.bankAccount}
                  onChange={(e) => setProfileForm({ ...profileForm, bankAccount: e.target.value })}
                  className="w-full rounded-lg bg-slate-950 border border-slate-800 py-2.5 px-3 text-sm outline-none focus:border-orange-500"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-500 font-bold uppercase">Bank IFSC Code</label>
                <input
                  type="text"
                  value={profileForm.bankIfsc}
                  onChange={(e) => setProfileForm({ ...profileForm, bankIfsc: e.target.value })}
                  className="w-full rounded-lg bg-slate-950 border border-slate-800 py-2.5 px-3 text-sm outline-none focus:border-orange-500"
                  required
                />
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label className="text-xs text-slate-500 font-bold uppercase">Cover Image URL</label>
                <input
                  type="text"
                  value={profileForm.coverImageUrl}
                  onChange={(e) => setProfileForm({ ...profileForm, coverImageUrl: e.target.value })}
                  className="w-full rounded-lg bg-slate-950 border border-slate-800 py-2.5 px-3 text-sm outline-none focus:border-orange-500"
                />
              </div>

              <div className="sm:col-span-2 pt-2">
                <button type="submit" className="bg-orange-500 text-xs font-bold text-white py-3 px-6 rounded-lg hover:bg-orange-600 transition">
                  Save Business Changes
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </main>

      {/* Menu Item Dialog modal */}
      <AnimatePresence>
        {showItemModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowItemModal(false)}
              className="absolute inset-0 bg-black"
            ></motion.div>

            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative z-10 w-full max-w-md bg-slate-900 border border-slate-800 p-6 rounded-2xl text-left"
            >
              <h3 className="text-lg font-bold text-slate-200 mb-4">
                {editingItem ? 'Edit Menu Item' : 'Add Menu Item'}
              </h3>
              
              {modalError && (
                <div className="mb-4 bg-rose-500/10 border border-rose-500/20 text-rose-400 p-3 rounded-lg text-xs font-semibold">
                  {modalError}
                </div>
              )}

              <form onSubmit={handleSaveMenuItem} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Item Name</label>
                  <input
                    type="text"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="w-full rounded-lg bg-slate-950 border border-slate-800 py-2.5 px-3 text-xs outline-none focus:border-orange-500"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Description</label>
                  <textarea
                    value={formDescription}
                    onChange={(e) => setFormDescription(e.target.value)}
                    className="w-full rounded-lg bg-slate-950 border border-slate-800 py-2.5 px-3 text-xs outline-none focus:border-orange-500 h-16"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Price (₹)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={formPrice}
                      onChange={(e) => setFormPrice(e.target.value)}
                      className="w-full rounded-lg bg-slate-950 border border-slate-800 py-2.5 px-3 text-xs outline-none focus:border-orange-500"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Category</label>
                    <select
                      value={formCategory}
                      onChange={(e) => setFormCategory(e.target.value)}
                      className="w-full rounded-lg bg-slate-950 border border-slate-800 py-2.5 px-3 text-xs outline-none focus:border-orange-500"
                    >
                      <option>Mains</option>
                      <option>Pizza</option>
                      <option>Sides</option>
                      <option>Curries</option>
                      <option>Starters</option>
                      <option>Drinks</option>
                      <option>Desserts</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Image URL</label>
                  <input
                    type="text"
                    value={formImageUrl}
                    onChange={(e) => setFormImageUrl(e.target.value)}
                    className="w-full rounded-lg bg-slate-950 border border-slate-800 py-2.5 px-3 text-xs outline-none focus:border-orange-500"
                  />
                </div>

                <div className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold select-none">
                    <input
                      type="checkbox"
                      checked={formIsVeg}
                      onChange={(e) => setFormIsVeg(e.target.checked)}
                      className="h-4 w-4 bg-slate-950 border border-slate-800 rounded focus:ring-0 text-orange-500"
                    />
                    Vegetarian
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold select-none">
                    <input
                      type="checkbox"
                      checked={formIsAvailable}
                      onChange={(e) => setFormIsAvailable(e.target.checked)}
                      className="h-4 w-4 bg-slate-950 border border-slate-800 rounded focus:ring-0 text-orange-500"
                    />
                    In Stock
                  </label>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowItemModal(false)}
                    className="bg-slate-800 text-xs text-slate-350 font-bold px-4 py-2.5 rounded-lg transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="bg-orange-500 text-xs text-white font-bold px-5 py-2.5 rounded-lg hover:bg-orange-600 transition"
                  >
                    {isSubmitting ? 'Saving...' : 'Save Item'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
