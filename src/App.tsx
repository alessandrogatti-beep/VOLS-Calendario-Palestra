/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { BookingCalendar } from './components/BookingCalendar';
import { PaymentSuccess } from './components/PaymentSuccess';
import { PaymentFail } from './components/PaymentFail';
import { AdminDashboard } from './components/AdminDashboard';
import { Toaster } from 'sonner';
import { ErrorBoundary } from './components/ErrorBoundary';

export default function App() {
  return (
    <ErrorBoundary>
      <Router>
        <div className="min-h-screen bg-[#f8f9fa] text-[#1a1a1a] font-sans selection:bg-orange-500/30">
          <Routes>
            <Route path="/" element={<BookingCalendar />} />
            <Route path="/payment-success" element={<PaymentSuccess />} />
            <Route path="/payment-fail" element={<PaymentFail />} />
            <Route path="/admin" element={<AdminDashboard />} />
          </Routes>
          <Toaster position="top-center" richColors />
        </div>
      </Router>
    </ErrorBoundary>
  );
}
