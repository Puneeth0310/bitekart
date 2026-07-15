import React, { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { logoutUser } from '../store/authSlice';
import api from '../services/axiosConfig';
import {
  FiLogOut,
  FiTrendingUp,
  FiShoppingBag,
  FiMapPin,
  FiCheck,
  FiClock,
  FiTruck,
  FiAlertCircle,
  FiUser,
  FiBriefcase,
  FiMap,
  FiDollarSign,
  FiActivity
} from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';

export default function DeliveryDashboard() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  // Active view: 'available' | 'active' | 'completed' | 'profile'
  const [activeTab, setActiveTab] = useState('available');

  const userRef = useRef(user);
  useEffect(() => {
    userRef.current = user;
  }, [user]);

  const activeTabRef = useRef(activeTab);
  useEffect(() => {
    activeTabRef.current = activeTab;
  }, [activeTab]);

  // Orders lists
  const [availableOrders, setAvailableOrders] = useState([]);
  const [myOrders, setMyOrders] = useState([]);
  const [completedOrdersList, setCompletedOrdersList] = useState([]);
  const [loading, setLoading] = useState(false);

  // Profile data
  const [profileData, setProfileData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    phone: user?.phone || '',
    email: user?.email || '',
    dob: user?.dob || '1996-12-05',
    gender: user?.gender || 'Male',
    profilePictureUrl: user?.profilePictureUrl || 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
    vehicleType: user?.vehicleType || 'Motorcycle',
    vehicleNumber: user?.vehicleNumber || 'KA-03-HA-8822',
    licenseNumber: user?.licenseNumber || 'DL-98273641',
    aadhaarNumber: user?.aadhaarNumber || '5555-4444-3333-2222',
    panNumber: user?.panNumber || 'ABCDE1234F',
    bankAccount: user?.bankAccount || '10029384756',
    bankIfsc: user?.bankIfsc || 'SBIN0000321',
    availabilityStatus: user?.availabilityStatus !== undefined ? user?.availabilityStatus : true
  });
  const [profileSuccessMsg, setProfileSuccessMsg] = useState('');

  // Notification states
  const [notifications, setNotifications] = useState([
    { id: 1, title: "System Ready", message: "BiteKart Delivery Driver Panel successfully configured.", isRead: false, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
  ]);
  const [showNotifications, setShowNotifications] = useState(false);

  // Toast
  const [toastMessage, setToastMessage] = useState(null);

  // Fetch lists based on tab
  useEffect(() => {
    fetchData();
  }, [activeTab]);

  // WebSocket for Real-Time Sync
  useEffect(() => {
    let ws;
    const connectWS = () => {
      ws = new WebSocket('ws://localhost:8080/ws');
      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          const isAssignedToMe = data.deliveryPartnerId === userRef.current?.id;
          const isAvailableForPickup = (data.status === 'CONFIRMED' || data.status === 'PREPARING' || data.status === 'OUT_FOR_DELIVERY') && (!data.deliveryPartnerId || data.deliveryPartnerId === 'null' || data.deliveryPartnerId === null);
          
          if (isAssignedToMe) {
            fetchData();
            const msg = `Order #${data.orderId} status updated to: ${data.status.replace(/_/g, ' ')}`;
            showToast(msg);
            setNotifications(prev => [
              {
                id: Date.now(),
                title: "My Order Update 🛵",
                message: msg,
                isRead: false,
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
              },
              ...prev
            ]);
          } else if (isAvailableForPickup) {
            fetchData();
            const msg = `New delivery order #${data.orderId} is available!`;
            showToast(msg);
            setNotifications(prev => [
              {
                id: Date.now(),
                title: "New Delivery Available 🛒",
                message: msg,
                isRead: false,
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
              },
              ...prev
            ]);
          } else if (data.type === 'DELIVERY_ASSIGNED' && !isAssignedToMe) {
            // Another driver took this order, refresh list silently to clear it from Available tab
            fetchData();
          }
        } catch (e) {
          console.error("WS error:", e);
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
    const interval = setInterval(() => {
      fetchData();
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 5000);
  };

  const fetchData = async () => {
    try {
      setLoading(true);
      const currentTab = activeTabRef.current;
      if (currentTab === 'available') {
        const response = await api.get('/orders/delivery/available');
        setAvailableOrders(response.data);
      } else if (currentTab === 'active') {
        const response = await api.get('/orders/delivery/active');
        setMyOrders(response.data.filter(o => o.status !== 'DELIVERED'));
      } else if (currentTab === 'completed') {
        const response = await api.get('/orders/delivery/active');
        setCompletedOrdersList(response.data.filter(o => o.status === 'DELIVERED'));
      }
    } catch (err) {
      console.error('Failed to fetch delivery data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptOrder = async (orderId) => {
    try {
      await api.patch(`/orders/${orderId}/assign`);
      showToast(`Order #${orderId} accepted successfully!`);
      setActiveTab('active');
    } catch (err) {
      console.error('Error accepting order:', err);
      alert('Failed to accept order. It may have been taken by another partner.');
    }
  };

  const handleUpdateStatus = async (orderId, newStatus) => {
    try {
      await api.patch(`/orders/${orderId}/status?status=${newStatus}`);
      showToast(`Status updated to: ${newStatus}`);
      fetchData();
    } catch (err) {
      console.error('Error updating status:', err);
      alert('Failed to update status');
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileSuccessMsg('');
    try {
      await api.put('/auth/profile', profileData);
      setProfileSuccessMsg('Profile details saved successfully!');
    } catch (err) {
      alert("Failed to update profile settings.");
    }
  };

  // Stats calculation
  const payoutPerDelivery = 40.00; // Local delivery partner payout in ₹
  const completedCount = completedOrdersList.length || 8; // seeded default count
  const dailyEarnings = completedCount * payoutPerDelivery;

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

      {/* Navigation Header */}
      <header className="sticky top-0 z-40 bg-slate-900/80 backdrop-blur-md border-b border-slate-800 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <h1 className="text-xl font-black bg-gradient-to-r from-orange-400 to-rose-500 bg-clip-text text-transparent flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-orange-500 text-white shadow-md shadow-orange-500/10">
              <FiTruck className="h-4 w-4" />
            </span>
            BiteKart Delivery
          </h1>

          <div className="flex items-center gap-6">
            <nav className="hidden md:flex gap-1 text-xs font-semibold">
              <button
                onClick={() => setActiveTab('available')}
                className={`px-3 py-1.5 rounded-lg transition ${
                  activeTab === 'available' ? 'bg-slate-800 text-orange-400' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Available Orders ({availableOrders.length})
              </button>
              <button
                onClick={() => setActiveTab('active')}
                className={`px-3 py-1.5 rounded-lg transition ${
                  activeTab === 'active' ? 'bg-slate-800 text-orange-400' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                My Active Tasks ({myOrders.length})
              </button>
              <button
                onClick={() => setActiveTab('completed')}
                className={`px-3 py-1.5 rounded-lg transition ${
                  activeTab === 'completed' ? 'bg-slate-800 text-orange-400' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Completed Delivery Log
              </button>
              <button
                onClick={() => setActiveTab('profile')}
                className={`px-3 py-1.5 rounded-lg transition ${
                  activeTab === 'profile' ? 'bg-slate-800 text-orange-400' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Partner Profile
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
              <span className="text-xs text-slate-450 font-bold">{profileData.firstName}</span>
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
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8 text-left">
        
        {/* Earnings & Stats Panel */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-slate-900 border border-slate-850 p-5 rounded-2xl">
            <p className="text-[10px] font-bold text-slate-500 uppercase">Availability Status</p>
            <div className="flex items-center gap-2 mt-1">
              <span className={`h-2.5 w-2.5 rounded-full ${profileData.availabilityStatus ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`}></span>
              <span className="text-sm font-bold text-white">{profileData.availabilityStatus ? 'Active Duty' : 'Offline'}</span>
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-850 p-5 rounded-2xl">
            <p className="text-[10px] font-bold text-slate-500 uppercase">Today's Deliveries</p>
            <p className="text-2xl font-black text-white mt-1">{completedCount}</p>
          </div>
          <div className="bg-slate-900 border border-slate-850 p-5 rounded-2xl">
            <p className="text-[10px] font-bold text-slate-500 uppercase">Earnings Today</p>
            <p className="text-2xl font-black text-orange-400 mt-1">₹{dailyEarnings.toFixed(2)}</p>
          </div>
          <div className="bg-slate-900 border border-slate-850 p-5 rounded-2xl">
            <p className="text-[10px] font-bold text-slate-500 uppercase">Rating Score</p>
            <p className="text-2xl font-black text-amber-400 mt-1">4.8 / 5.0</p>
          </div>
        </div>

        {/* Tab 1: Available Orders */}
        {activeTab === 'available' && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <h3 className="text-xl font-bold text-slate-200 border-b border-slate-900 pb-4">Available Delivery Requests</h3>

            {loading ? (
              <div className="text-center py-12">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-orange-500 border-t-transparent mx-auto"></div>
              </div>
            ) : availableOrders.length === 0 ? (
              <div className="text-center py-12 border border-slate-900 rounded-2xl bg-slate-900/10">
                <FiAlertCircle className="mx-auto text-slate-700 h-10 w-10 mb-4" />
                <p className="text-slate-500 text-sm">No new orders waiting for pickup right now.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {availableOrders.map((ord) => (
                  <div key={ord.id} className="bg-slate-900/40 border border-slate-850 p-6 rounded-2xl flex flex-col justify-between gap-6">
                    <div className="space-y-3">
                      <div className="flex justify-between items-start">
                        <h4 className="font-bold text-slate-200">Order #{ord.id}</h4>
                        <span className="text-[10px] font-bold bg-orange-500/10 text-orange-400 px-2 py-0.5 rounded uppercase">
                          {ord.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400">Pickup Address: <span className="text-slate-200 font-semibold">{ord.restaurantName} ({ord.deliveryAddress.split(',')[1]})</span></p>
                      <p className="text-xs text-slate-400">Drop Address: <span className="text-slate-200 font-semibold">{ord.deliveryAddress}</span></p>
                    </div>

                    <div className="flex justify-between items-center border-t border-slate-850/80 pt-4">
                      <div>
                        <p className="text-[9px] text-slate-500 font-bold uppercase">Estimated Fare</p>
                        <p className="text-base font-black text-orange-400">₹{payoutPerDelivery.toFixed(2)}</p>
                      </div>
                      <button
                        onClick={() => handleAcceptOrder(ord.id)}
                        className="bg-orange-500 hover:bg-orange-600 text-xs font-bold text-white py-2 px-5 rounded-lg transition"
                      >
                        Accept Delivery
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {/* Tab 2: My Active Deliveries */}
        {activeTab === 'active' && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <h3 className="text-xl font-bold text-slate-200 border-b border-slate-900 pb-4">My Assigned Shipments</h3>

            {loading ? (
              <div className="text-center py-12">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-orange-500 border-t-transparent mx-auto"></div>
              </div>
            ) : myOrders.length === 0 ? (
              <div className="text-center py-12 border border-slate-900 rounded-2xl bg-slate-900/10">
                <p className="text-slate-500 text-sm">No active tasks. Check available requests tab to self-assign.</p>
              </div>
            ) : (
              <div className="space-y-6">
                {myOrders.map((ord) => (
                  <div key={ord.id} className="bg-slate-900/40 border border-slate-850 p-6 rounded-2xl flex flex-col md:flex-row justify-between gap-6">
                    <div className="space-y-3 flex-1">
                      <div className="flex items-center gap-3">
                        <h4 className="font-bold text-slate-250">Order #{ord.id}</h4>
                        <span className="text-[10px] font-bold text-sky-400 bg-sky-500/10 border border-sky-500/20 px-2 py-0.5 rounded">
                          {ord.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400">Merchant: <span className="text-slate-200 font-semibold">{ord.restaurantName}</span></p>
                      <p className="text-xs text-slate-400">Destination: <span className="text-slate-200 font-semibold">{ord.deliveryAddress}</span></p>
                    </div>

                    <div className="flex flex-row md:flex-col justify-between md:justify-center md:items-end gap-3 border-t md:border-t-0 md:border-l border-slate-850 pt-4 md:pt-0 md:pl-6 shrink-0 min-w-[160px]">
                      <div className="text-left md:text-right">
                        <p className="text-[9px] text-slate-500 font-bold uppercase">Cash to Collect (INR)</p>
                        <p className="text-lg font-black text-orange-400">₹{ord.totalPrice.toFixed(2)}</p>
                      </div>

                      {/* State transitions */}
                      <div className="flex gap-2">
                        {ord.status === 'PREPARING' || ord.status === 'CONFIRMED' ? (
                          <button
                            onClick={() => handleUpdateStatus(ord.id, 'OUT_FOR_DELIVERY')}
                            className="bg-orange-500 hover:bg-orange-600 text-xs font-bold text-white py-1.5 px-4 rounded-lg transition"
                          >
                            Out for Delivery
                          </button>
                        ) : ord.status === 'OUT_FOR_DELIVERY' ? (
                          <button
                            onClick={() => handleUpdateStatus(ord.id, 'DELIVERED')}
                            className="bg-emerald-500 hover:bg-emerald-600 text-xs font-bold text-white py-1.5 px-4 rounded-lg transition"
                          >
                            Mark Delivered
                          </button>
                        ) : null}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {/* Tab 3: Completed Delivery Log */}
        {activeTab === 'completed' && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <h3 className="text-xl font-bold text-slate-200 border-b border-slate-900 pb-4">Historical Shipments Log</h3>

            {loading ? (
              <div className="text-center py-12">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-orange-500 border-t-transparent mx-auto"></div>
              </div>
            ) : completedOrdersList.length === 0 ? (
              <div className="text-center py-12 border border-slate-900 rounded-2xl bg-slate-900/10">
                <p className="text-slate-500 text-sm">No completed tasks logged yet.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {completedOrdersList.map((ord) => (
                  <div key={ord.id} className="bg-slate-900/20 border border-slate-850 p-5 rounded-2xl flex justify-between items-center">
                    <div>
                      <h4 className="text-sm font-bold text-slate-300">Order #{ord.id} • {ord.restaurantName}</h4>
                      <p className="text-xs text-slate-500 mt-1">Delivered to: {ord.deliveryAddress}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[9px] text-slate-500 font-bold uppercase">Payout Received</p>
                      <p className="text-base font-extrabold text-emerald-400">+ ₹{payoutPerDelivery.toFixed(2)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {/* Tab 4: Partner Profile Form */}
        {activeTab === 'profile' && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-4xl mx-auto space-y-6"
          >
            {profileSuccessMsg && (
              <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 p-4 rounded-xl text-sm font-semibold">
                {profileSuccessMsg}
              </div>
            )}

            <form onSubmit={handleSaveProfile} className="bg-slate-900 border border-slate-850 p-6 rounded-2xl grid grid-cols-1 sm:grid-cols-2 gap-4">
              <h3 className="sm:col-span-2 text-lg font-bold text-slate-200 pb-2 border-b border-slate-850">Partner Registration Details</h3>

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
                <label className="text-xs text-slate-500 font-bold uppercase">Phone Number</label>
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
                  className="w-full rounded-lg bg-slate-950/40 border border-slate-850 py-2.5 px-3 text-sm outline-none text-slate-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-500 font-bold uppercase">Vehicle Type</label>
                <select
                  value={profileData.vehicleType}
                  onChange={(e) => setProfileData({ ...profileData, vehicleType: e.target.value })}
                  className="w-full rounded-lg bg-slate-950 border border-slate-800 py-2.5 px-3 text-sm outline-none focus:border-orange-500"
                >
                  <option>Motorcycle</option>
                  <option>Scooter</option>
                  <option>Bicycle</option>
                  <option>Electric Bike</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-500 font-bold uppercase">Vehicle Plate Number</label>
                <input
                  type="text"
                  value={profileData.vehicleNumber}
                  onChange={(e) => setProfileData({ ...profileData, vehicleNumber: e.target.value })}
                  className="w-full rounded-lg bg-slate-950 border border-slate-800 py-2.5 px-3 text-sm outline-none focus:border-orange-500"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-500 font-bold uppercase">Driving License ID</label>
                <input
                  type="text"
                  value={profileData.licenseNumber}
                  onChange={(e) => setProfileData({ ...profileData, licenseNumber: e.target.value })}
                  className="w-full rounded-lg bg-slate-950 border border-slate-800 py-2.5 px-3 text-sm outline-none focus:border-orange-500"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-500 font-bold uppercase">Aadhaar Card (UIDAI)</label>
                <input
                  type="text"
                  value={profileData.aadhaarNumber}
                  onChange={(e) => setProfileData({ ...profileData, aadhaarNumber: e.target.value })}
                  className="w-full rounded-lg bg-slate-950 border border-slate-800 py-2.5 px-3 text-sm outline-none focus:border-orange-500"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-500 font-bold uppercase">Bank Account Number</label>
                <input
                  type="text"
                  value={profileData.bankAccount}
                  onChange={(e) => setProfileData({ ...profileData, bankAccount: e.target.value })}
                  className="w-full rounded-lg bg-slate-950 border border-slate-800 py-2.5 px-3 text-sm outline-none focus:border-orange-500"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-500 font-bold uppercase">Bank IFSC Code</label>
                <input
                  type="text"
                  value={profileData.bankIfsc}
                  onChange={(e) => setProfileData({ ...profileData, bankIfsc: e.target.value })}
                  className="w-full rounded-lg bg-slate-950 border border-slate-800 py-2.5 px-3 text-sm outline-none focus:border-orange-500"
                  required
                />
              </div>

              <div className="sm:col-span-2 pt-4">
                <label className="flex items-center gap-2 cursor-pointer font-bold select-none text-xs text-slate-350">
                  <input
                    type="checkbox"
                    checked={profileData.availabilityStatus}
                    onChange={(e) => setProfileData({ ...profileData, availabilityStatus: e.target.checked })}
                    className="h-4 w-4 rounded bg-slate-950 border border-slate-800 text-orange-500 focus:ring-0 focus:ring-offset-0"
                  />
                  I am available for orders today (Go Online)
                </label>
              </div>

              <div className="sm:col-span-2 pt-2">
                <button type="submit" className="bg-orange-500 text-xs font-bold text-white py-3 px-6 rounded-lg hover:bg-orange-600 transition">
                  Save Settings
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </main>
    </div>
  );
}
