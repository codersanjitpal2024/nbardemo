import React, { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { Check, Package } from 'lucide-react';
import { api } from '../lib/api';
import type { Order } from '../types';
import { formatDate, formatINR } from '../lib/utils';

export const OrderConfirmationPage: React.FC = () => {
  const { orderNumber } = useParams();
  const location = useLocation();
  const [order, setOrder] = useState<Order | null>((location.state as any)?.order || null);

  useEffect(() => {
    if (!order && orderNumber) {
      api
        .get<{ order: Order }>(`/orders/track/${orderNumber}`)
        .then((r) => setOrder(r.order))
        .catch(() => {});
    }
  }, [order, orderNumber]);

  return (
    <main className="pt-32 pb-24 min-h-screen bg-[#FAF6F0] px-6">
      <div className="max-w-2xl mx-auto rounded-[2.25rem] bg-white p-8 sm:p-12 border border-[#2C2621]/10 shadow-xl text-center space-y-6">
        <div className="w-16 h-16 rounded-full bg-[#C3DCD0] flex items-center justify-center mx-auto">
          <Check className="w-8 h-8 text-[#2C2621]" />
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-[0.26em] text-[#B0915D]">Thank You</p>
          <h1 className="font-editorial text-4xl sm:text-5xl font-light text-[#2C2621] mt-1">
            Order Confirmed
          </h1>
          <p className="text-sm text-[#6C6258] mt-3">
            Order Reference: <span className="font-semibold text-[#2C2621]">{orderNumber}</span>
          </p>
        </div>

        {order && (
          <div className="text-left rounded-2xl bg-[#F4EEE5] p-6 space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-[#6C6258]">Date</span>
              <span>{formatDate(order.createdAt)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6C6258]">Payment</span>
              <span className="uppercase">{order.paymentMethod} ({order.paymentStatus})</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6C6258]">Order Status</span>
              <span className="capitalize font-medium">{order.orderStatus}</span>
            </div>
            <div className="flex justify-between border-t border-[#2C2621]/10 pt-3 font-semibold text-[#2C2621]">
              <span>Total Amount</span>
              <span>{formatINR(order.pricing.total)}</span>
            </div>
          </div>
        )}

        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link to="/account?tab=orders" className="inline-flex items-center gap-2 rounded-full bg-[#2C2621] text-[#FAF6F0] px-7 py-3.5 text-xs uppercase tracking-[0.16em]">
            <Package className="w-4 h-4" /> Track Order
          </Link>
          <Link to="/shop" className="rounded-full border border-[#2C2621]/25 px-7 py-3.5 text-xs uppercase tracking-[0.16em]">
            Continue Shopping
          </Link>
        </div>
      </div>
    </main>
  );
};
