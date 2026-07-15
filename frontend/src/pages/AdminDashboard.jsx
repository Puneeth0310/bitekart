import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { logoutUser } from '../store/authSlice';
import api from '../services/axiosConfig';
import {
  FiLogOut,
  FiTrendingUp,
  FiUsers,
  FiCoffee,
  FiCheck,
  FiX,
  FiActivity,
  FiAlertCircle,
  FiShield,
  FiBriefcase,
  FiDollarSign,
  FiPercent,
  FiUser
} from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';

export default function AdminDashboard() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  // Active view: 'restaurants' | 'users' | 'commissions' | 'profile'
  const [activeTab, setActiveTab] = useState('restaurants');

  // Admin Data
  const [restaurants, setRestaurants] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalRestaurants: 0,
    totalOrders: 0,
    completedOrders: 0,
    totalSales: 0,
  });
  const [loading, setLoading] = useState(true);

  // Profile data
  const [profileData, setProfileData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    phone: user?.phone || '',
    email: user?.email || '',
    dob: user?.dob || '1985-01-30',
    gender: user?.gender || 'Female',
    profilePictureUrl: user?.profilePictureUrl || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80'
  });
  const [profileSuccessMsg, setProfileSuccessMsg] = useState('');
  const [passwordForm, setPasswordForm] = useState({ oldPassword: '', newPassword: '' });

  // Notification states
  const [notifications, setNotifications] = useState([
    { id: 1, title: "Platform Active", message: "BiteKart administrative supervision panel is online.", isRead: false, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) },
    { id: 2, title: "New Restaurant Registration ☕", message: "A new kitchen 'Burger Bistro' has requested verification.", isRead: false, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
  ]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  // WebSockets for Live Updates
  useEffect(() => {
    let ws;
    const connectWS = () => {
      ws = new WebSocket('ws://localhost:8080/ws');
      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === 'ORDER_PLACED' || data.type === 'ORDER_STATUS_UPDATED') {
            fetchAdminData();
            
            let title = "Order Event 🛒";
            let msg = `Order #${data.orderId} status updated to: ${data.status.replace(/_/g, ' ')}`;
            if (data.type === 'ORDER_PLACED') {
              title = "New Order Placed 🧾";
              msg = `A new order #${data.orderId} has been placed on the platform!`;
            }

            setToastMessage(msg);
            setTimeout(() => setToastMessage(null), 5000);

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
      fetchAdminData();
    }, 5000);
    return () => clearInterval(interval);
  }, [activeTab]);

  useEffect(() => {
    fetchAdminData();
  }, [activeTab]);

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      // Fetch stats
      const statsRes = await api.get('/admin/stats');
      setStats(statsRes.data);

      if (activeTab === 'restaurants') {
        const res = await api.get('/admin/restaurants');
        setRestaurants(res.data);
      } else if (activeTab === 'users') {
        const res = await api.get('/admin/users');
        setUsersList(res.data);
      }
    } catch (err) {
      console.error('Failed to fetch admin dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleRestaurantStatus = async (restaurantId, currentStatus) => {
    try {
      await api.patch(`/admin/restaurants/${restaurantId}/status?active=${!currentStatus}`);
      fetchAdminData();
    } catch (err) {
      console.error('Error toggling restaurant status:', err);
      alert('Failed to update status');
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileSuccessMsg('');
    try {
      await api.put('/auth/profile', profileData);
      setProfileSuccessMsg('Profile saved successfully!');
    } catch (err) {
      alert("Failed to update profile details.");
    }
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    setProfileSuccessMsg('');
    try {
      await api.put(`/auth/password?oldPassword=${passwordForm.oldPassword}&newPassword=${passwordForm.newPassword}`);
      setProfileSuccessMsg('Password updated successfully!');
      setPasswordForm({ oldPassword: '', newPassword: '' });
    } catch (err) {
      alert("Failed to update password.");
    }
  };

  // 10% commission rate
  const commissionEarned = stats.totalSales * 0.10;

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
              <FiShield className="h-4 w-4" />
            </span>
            BiteKart Admin
          </h1>

          <div className="flex items-center gap-6">
            <nav className="hidden md:flex gap-1 text-xs font-semibold">
              <button
                onClick={() => setActiveTab('restaurants')}
                className={`px-3 py-1.5 rounded-lg transition ${
                  activeTab === 'restaurants' ? 'bg-slate-800 text-orange-400' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Restaurants
              </button>
              <button
                onClick={() => setActiveTab('users')}
                className={`px-3 py-1.5 rounded-lg transition ${
                  activeTab === 'users' ? 'bg-slate-800 text-orange-400' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Users Listing
              </button>
              <button
                onClick={() => setActiveTab('commissions')}
                className={`px-3 py-1.5 rounded-lg transition ${
                  activeTab === 'commissions' ? 'bg-slate-800 text-orange-400' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Commissions (10%)
              </button>
              <button
                onClick={() => setActiveTab('profile')}
                className={`px-3 py-1.5 rounded-lg transition ${
                  activeTab === 'profile' ? 'bg-slate-800 text-orange-400' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Admin Profile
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
              <span className="text-xs text-slate-450 font-bold">Admin Portal</span>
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
        
        {/* Global Statistics Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-slate-900 border border-slate-850 p-5 rounded-2xl">
            <p className="text-[10px] font-bold text-slate-500 uppercase">Gross Platform Sales</p>
            <p className="text-2xl font-black text-white mt-1">₹{stats.totalSales.toFixed(2)}</p>
          </div>
          <div className="bg-slate-900 border border-slate-850 p-5 rounded-2xl">
            <p className="text-[10px] font-bold text-slate-500 uppercase">Total Orders</p>
            <p className="text-2xl font-black text-amber-400 mt-1">{stats.totalOrders}</p>
          </div>
          <div className="bg-slate-900 border border-slate-850 p-5 rounded-2xl">
            <p className="text-[10px] font-bold text-slate-500 uppercase">Total Users</p>
            <p className="text-2xl font-black text-sky-400 mt-1">{stats.totalUsers}</p>
          </div>
          <div className="bg-slate-900 border border-slate-850 p-5 rounded-2xl">
            <p className="text-[10px] font-bold text-slate-500 uppercase">Partner Commission (10%)</p>
            <p className="text-2xl font-black text-emerald-400 mt-1">₹{commissionEarned.toFixed(2)}</p>
          </div>
        </div>

        {/* Tab 1: Restaurant Approvals & List */}
        {activeTab === 'restaurants' && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <h3 className="text-xl font-bold text-slate-200 border-b border-slate-900 pb-4">Manage Food Establishments</h3>

            {loading ? (
              <div className="text-center py-12">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-orange-500 border-t-transparent mx-auto"></div>
              </div>
            ) : restaurants.length === 0 ? (
              <div className="text-center py-12 border border-slate-900 rounded-2xl bg-slate-900/10">
                <p className="text-slate-500 text-sm">No restaurants registered on the platform.</p>
              </div>
            ) : (
              <div className="overflow-x-auto bg-slate-900/40 border border-slate-850 rounded-2xl">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-500 text-[10px] uppercase font-bold tracking-wider">
                      <th className="p-4">Name</th>
                      <th className="p-4">Cuisine</th>
                      <th className="p-4">Contact</th>
                      <th className="p-4">GST Verification</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {restaurants.map((res) => (
                      <tr key={res.id} className="border-b border-slate-850/60 hover:bg-slate-900/20 text-xs">
                        <td className="p-4 font-bold text-slate-200">{res.name}</td>
                        <td className="p-4 text-slate-400">{res.cuisineType}</td>
                        <td className="p-4 text-slate-400">{res.phone}</td>
                        <td className="p-4">
                          <span className="text-[10px] bg-slate-800 border border-slate-750 px-2 py-0.5 rounded text-orange-400 font-bold">
                            {res.gstNumber || 'VERIFIED_PARTNER'}
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          <button
                            onClick={() => handleToggleRestaurantStatus(res.id, res.active)}
                            className={`px-3 py-1.5 rounded-lg font-bold transition text-[10px] uppercase ${
                              res.active
                                ? 'bg-rose-500/10 border border-rose-500/25 text-rose-450 hover:bg-rose-500 hover:text-white'
                                : 'bg-emerald-500/10 border border-emerald-500/25 text-emerald-450 hover:bg-emerald-500 hover:text-white'
                            }`}
                          >
                            {res.active ? 'Suspend Partner' : 'Approve Partner'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </motion.div>
        )}

        {/* Tab 2: Users List */}
        {activeTab === 'users' && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <h3 className="text-xl font-bold text-slate-200 border-b border-slate-900 pb-4">Manage Platform Accounts</h3>

            {loading ? (
              <div className="text-center py-12">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-orange-500 border-t-transparent mx-auto"></div>
              </div>
            ) : usersList.length === 0 ? (
              <div className="text-center py-12 border border-slate-900 rounded-2xl bg-slate-900/10">
                <p className="text-slate-500 text-sm">No accounts found.</p>
              </div>
            ) : (
              <div className="overflow-x-auto bg-slate-900/40 border border-slate-850 rounded-2xl">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-500 text-[10px] uppercase font-bold tracking-wider">
                      <th className="p-4">Name</th>
                      <th className="p-4">Email</th>
                      <th className="p-4">Phone</th>
                      <th className="p-4">Role</th>
                      <th className="p-4 text-right">Account State</th>
                    </tr>
                  </thead>
                  <tbody>
                    {usersList.map((usr) => (
                      <tr key={usr.id} className="border-b border-slate-850/60 hover:bg-slate-900/20 text-xs">
                        <td className="p-4 font-bold text-slate-200">{usr.firstName} {usr.lastName}</td>
                        <td className="p-4 text-slate-400">{usr.email}</td>
                        <td className="p-4 text-slate-400">{usr.phone}</td>
                        <td className="p-4">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                            usr.role === 'ADMIN' ? 'text-rose-400 bg-rose-500/10' :
                            usr.role === 'RESTAURANT_OWNER' ? 'text-amber-400 bg-amber-500/10' :
                            usr.role === 'DELIVERY_PARTNER' ? 'text-sky-400 bg-sky-500/10' :
                            'text-slate-400 bg-slate-550/10'
                          }`}>
                            {usr.role}
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          <span className="text-[10px] bg-emerald-500/15 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/20 font-bold">
                            {usr.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </motion.div>
        )}

        {/* Tab 3: Commissions Summary */}
        {activeTab === 'commissions' && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <h3 className="text-xl font-bold text-slate-200 border-b border-slate-900 pb-4">Commission Reports</h3>
            
            <div className="bg-slate-900 border border-slate-850 p-6 rounded-2xl space-y-4">
              <p className="text-xs text-slate-400 leading-relaxed">
                BiteKart charges a standard flat **10% commission fee** on all gross sales transacted by our restaurant partners. 
                This supports platform maintenance, marketing, and the real-time notification engine.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-850">
                <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl">
                  <p className="text-[9px] text-slate-500 font-bold uppercase">Total Platform Sales</p>
                  <p className="text-xl font-black text-slate-200 mt-1">₹{stats.totalSales.toFixed(2)}</p>
                </div>
                <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl">
                  <p className="text-[9px] text-slate-500 font-bold uppercase">Commission Rate</p>
                  <p className="text-xl font-black text-orange-400 mt-1">10.0%</p>
                </div>
                <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl">
                  <p className="text-[9px] text-slate-500 font-bold uppercase">Net Platform Earnings</p>
                  <p className="text-xl font-black text-emerald-400 mt-1">₹{commissionEarned.toFixed(2)}</p>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Tab 4: Admin Profile Form */}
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

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="md:col-span-1 bg-slate-900 border border-slate-850 p-6 rounded-2xl text-center space-y-4">
                <img src={profileData.profilePictureUrl} alt="Admin Avatar" className="h-28 w-28 rounded-full mx-auto object-cover border border-slate-700" />
                <div>
                  <h4 className="font-bold text-slate-200">{profileData.firstName} {profileData.lastName}</h4>
                  <span className="text-[10px] bg-rose-500/10 text-rose-400 border border-rose-500/20 px-2 py-0.5 rounded uppercase mt-2 inline-block font-bold">
                    Super Admin
                  </span>
                </div>
              </div>

              <div className="md:col-span-2 space-y-6">
                <form onSubmit={handleSaveProfile} className="bg-slate-900 border border-slate-850 p-6 rounded-2xl grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <h3 className="sm:col-span-2 text-sm font-bold text-slate-200 pb-2 border-b border-slate-850">Admin Credentials</h3>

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

                  <div className="space-y-1 col-span-2">
                    <label className="text-xs text-slate-500 font-bold uppercase">Email Address</label>
                    <input type="email" value={profileData.email} disabled className="w-full rounded-lg bg-slate-950/40 border border-slate-850 py-2.5 px-3 text-sm text-slate-500 outline-none" />
                  </div>

                  <div className="sm:col-span-2 pt-2">
                    <button type="submit" className="bg-orange-500 text-xs font-bold text-white py-2.5 px-5 rounded-lg hover:bg-orange-600 transition">
                      Save Profile Changes
                    </button>
                  </div>
                </form>

                <form onSubmit={handleUpdatePassword} className="bg-slate-900 border border-slate-850 p-6 rounded-2xl grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <h3 className="sm:col-span-2 text-sm font-bold text-slate-200 pb-2 border-b border-slate-850">Update Password</h3>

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

                  <div className="sm:col-span-2 pt-2">
                    <button type="submit" className="bg-slate-850 text-xs font-bold text-slate-200 py-2.5 px-5 rounded-lg border border-slate-750 hover:bg-slate-700 transition">
                      Change Admin Password
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </motion.div>
        )}
      </main>
    </div>
  );
}
