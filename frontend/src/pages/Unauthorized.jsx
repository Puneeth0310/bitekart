import React from 'react';
import { Link } from 'react-router-dom';

export default function Unauthorized() {
  return (
    <div className="flex h-screen flex-col items-center justify-center bg-slate-50 px-4 text-center">
      <div className="mb-4 text-6xl font-extrabold text-red-500">403</div>
      <h1 className="mb-2 text-2xl font-bold text-slate-800">Access Denied</h1>
      <p className="mb-6 max-w-md text-slate-600">
        You do not have permission to view this page. If you believe this is an error, please contact support or switch accounts.
      </p>
      <Link
        to="/"
        className="rounded-lg bg-orange-500 px-6 py-2.5 font-semibold text-white shadow-md transition duration-300 hover:bg-orange-600 hover:shadow-lg"
      >
        Go to Home
      </Link>
    </div>
  );
}
