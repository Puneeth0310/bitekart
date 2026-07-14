import React from 'react';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { registerUser, clearError } from '../store/authSlice';
import { Link, useNavigate } from 'react-router-dom';
import { FiMail, FiLock, FiUser, FiPhone, FiAlertCircle } from 'react-icons/fi';
import { motion } from 'framer-motion';

export default function Register() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state) => state.auth);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      role: 'CUSTOMER',
    },
  });

  const selectedRole = watch('role');

  const onSubmit = async (data) => {
    dispatch(clearError());
    const result = await dispatch(registerUser(data));
    if (registerUser.fulfilled.match(result)) {
      navigate('/login');
    }
  };

  const rolesList = [
    { value: 'CUSTOMER', label: 'Customer', desc: 'Order delicious meals' },
    { value: 'RESTAURANT_OWNER', label: 'Owner', desc: 'List your restaurant & menu' },
    { value: 'DELIVERY_PARTNER', label: 'Delivery', desc: 'Deliver foods & earn' },
  ];

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-900 px-4 py-12">
      {/* Background decorations */}
      <div className="absolute -top-40 -left-40 h-80 w-80 rounded-full bg-orange-500 opacity-20 blur-3xl"></div>
      <div className="absolute -bottom-40 -right-40 h-96 w-96 rounded-full bg-rose-500 opacity-20 blur-3xl"></div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-xl"
      >
        <div className="glass-effect-dark rounded-2xl p-8 shadow-2xl backdrop-blur-md">
          <div className="mb-8 text-center">
            <span className="text-4xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-rose-400">
              BiteKart
            </span>
            <p className="mt-2 text-sm text-slate-400">
              Create an account to get started
            </p>
          </div>

          {error && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mb-6 flex items-center gap-3 rounded-lg bg-rose-500/10 border border-rose-500/20 p-4 text-sm text-rose-400"
            >
              <FiAlertCircle className="h-5 w-5 shrink-0" />
              <span>{error}</span>
            </motion.div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Role Selection Cards */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
                Join As
              </label>
              <div className="grid grid-cols-3 gap-3">
                {rolesList.map((r) => (
                  <label
                    key={r.value}
                    className={`relative flex cursor-pointer flex-col rounded-xl border p-3 text-center outline-none transition-all duration-150 ${
                      selectedRole === r.value
                        ? 'border-orange-500 bg-orange-500/10 text-slate-100 shadow-md shadow-orange-500/10'
                        : 'border-slate-800 bg-slate-800/30 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <input
                      type="radio"
                      value={r.value}
                      {...register('role')}
                      className="sr-only"
                    />
                    <span className="text-sm font-semibold">{r.label}</span>
                    <span className="mt-1 text-[10px] leading-tight opacity-75">{r.desc}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Name Fields */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  First Name
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                    <FiUser className="h-5 w-5" />
                  </div>
                  <input
                    type="text"
                    placeholder="John"
                    {...register('firstName', { required: 'First name is required' })}
                    className="w-full rounded-xl border border-slate-700 bg-slate-800/50 py-3 pl-10 pr-4 text-slate-100 placeholder-slate-500 outline-none transition-all duration-200 focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
                  />
                </div>
                {errors.firstName && (
                  <p className="mt-1 text-xs text-rose-400">{errors.firstName.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  Last Name
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                    <FiUser className="h-5 w-5" />
                  </div>
                  <input
                    type="text"
                    placeholder="Doe"
                    {...register('lastName', { required: 'Last name is required' })}
                    className="w-full rounded-xl border border-slate-700 bg-slate-800/50 py-3 pl-10 pr-4 text-slate-100 placeholder-slate-500 outline-none transition-all duration-200 focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
                  />
                </div>
                {errors.lastName && (
                  <p className="mt-1 text-xs text-rose-400">{errors.lastName.message}</p>
                )}
              </div>
            </div>

            {/* Email and Phone */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  Email
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                    <FiMail className="h-5 w-5" />
                  </div>
                  <input
                    type="email"
                    placeholder="john@example.com"
                    {...register('email', {
                      required: 'Email is required',
                      pattern: {
                        value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                        message: 'Invalid email address',
                      },
                    })}
                    className="w-full rounded-xl border border-slate-700 bg-slate-800/50 py-3 pl-10 pr-4 text-slate-100 placeholder-slate-500 outline-none transition-all duration-200 focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
                  />
                </div>
                {errors.email && (
                  <p className="mt-1 text-xs text-rose-400">{errors.email.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  Phone Number
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                    <FiPhone className="h-5 w-5" />
                  </div>
                  <input
                    type="tel"
                    placeholder="1234567890"
                    {...register('phone', {
                      required: 'Phone is required',
                      pattern: {
                        value: /^[0-9]{10}$/,
                        message: 'Must be a 10-digit number',
                      },
                    })}
                    className="w-full rounded-xl border border-slate-700 bg-slate-800/50 py-3 pl-10 pr-4 text-slate-100 placeholder-slate-500 outline-none transition-all duration-200 focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
                  />
                </div>
                {errors.phone && (
                  <p className="mt-1 text-xs text-rose-400">{errors.phone.message}</p>
                )}
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                  <FiLock className="h-5 w-5" />
                </div>
                <input
                  type="password"
                  placeholder="••••••••"
                  {...register('password', {
                    required: 'Password is required',
                    minLength: {
                      value: 6,
                      message: 'Password must be at least 6 characters',
                    },
                  })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-800/50 py-3 pl-10 pr-4 text-slate-100 placeholder-slate-500 outline-none transition-all duration-200 focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
                />
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-rose-400">{errors.password.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 py-3 font-semibold text-white shadow-lg shadow-orange-500/20 transition-all duration-200 hover:brightness-110 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50"
            >
              {loading ? (
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
              ) : (
                'Create Account'
              )}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-slate-400">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-medium text-orange-400 hover:text-orange-300 transition duration-150"
            >
              Sign In
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
