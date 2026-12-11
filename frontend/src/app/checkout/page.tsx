'use client';

import { useState } from 'react';
import { useCart } from '../../context/CartContext';

export default function CheckoutPage() {
  const { cart, subtotal, commissionFee, taxFee, deliveryFee, totalAmount, clearCart } = useCart();

  const [paymentMethod, setPaymentMethod] = useState<'mpesa'>('mpesa');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [town, setTown] = useState('Nairobi');

  const [isProcessing, setIsProcessing] = useState(false);
  const [orderComplete, setOrderComplete] = useState(false);
  const [orderRef, setOrderRef] = useState('');
  const [checkoutError, setCheckoutError] = useState('');
  const [completedOrder, setCompletedOrder] = useState<{
    totalAmount: number;
    paymentMessage: string;
    simulated: boolean;
    emailStatus: 'sent' | 'preview' | 'failed' | 'not_requested';
  } | null>(null);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setCheckoutError('');

    if (!cart.length || totalAmount <= 0) {
      setCheckoutError('Your cart is empty or has an invalid total. Add a product before checking out.');
      return;
    }

    setIsProcessing(true);

    const ref = `PSK-${Math.floor(100000 + Math.random() * 900000)}`;

    try {
      // 1. Initiate and verify the M-Pesa STK push.
      const paymentResponse = await fetch('/api/payments/mpesa/stkpush', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phoneNumber: phoneNumber.replace('+', ''),
          amount: totalAmount,
          orderId: ref
        })
      });
      const paymentData = await paymentResponse.json();

      if (!paymentResponse.ok || !paymentData.success) {
        throw new Error(paymentData.message || 'Could not initiate M-Pesa payment.');
      }

      let emailStatus: 'sent' | 'preview' | 'failed' | 'not_requested' = 'not_requested';

      // 2. Dispatch Official Order Invoice Email to Customer
      if (customerEmail && customerEmail.includes('@')) {
        const emailResponse = await fetch('/api/orders/email', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            orderRef: ref,
            customerName,
            customerEmail,
            customerPhone: phoneNumber,
            deliveryAddress,
            town,
            paymentMethod,
            items: cart,
            subtotal,
            deliveryFee,
            totalAmount,
          }),
        });
        const emailData = await emailResponse.json();
        emailStatus = emailData.emailSent ? 'sent' : emailData.previewMode ? 'preview' : 'failed';
      }

      setOrderRef(ref);
      setCompletedOrder({
        totalAmount,
        paymentMessage: paymentData.CustomerMessage || `M-Pesa request accepted for ${phoneNumber}.`,
        simulated: Boolean(paymentData.simulated),
        emailStatus,
      });
      setOrderComplete(true);
      clearCart();
    } catch (err) {
      setCheckoutError(err instanceof Error ? err.message : 'Checkout could not be completed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  if (orderComplete) {
    return (
      <div className="bg-surface min-h-[80vh] flex items-center justify-center py-16 px-4">
        <div className="bg-white rounded-3xl p-8 md:p-12 max-w-lg w-full shadow-soft border border-gray-100 text-center animate-fade-in-up">
          <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-4xl mx-auto mb-6">
            ✓
          </div>
          <span className="bg-green-50 text-green-700 text-xs font-extrabold px-3 py-1 rounded-full uppercase tracking-wider mb-3 inline-block">
            Order Confirmed
          </span>
          <h1 className="text-2xl md:text-3xl font-extrabold text-brandDark mb-2">Thank you for your order!</h1>
          <p className="text-sm text-gray-500 mb-2">
            Order Reference: <span className="font-bold text-brandDark">{orderRef}</span>
          </p>
          {completedOrder?.emailStatus === 'sent' && customerEmail && (
            <p className="text-xs text-primary font-semibold mb-6">
              📧 An official invoice and receipt has been dispatched to <strong>{customerEmail}</strong>
            </p>
          )}
          {completedOrder?.emailStatus === 'preview' && customerEmail && (
            <p className="text-xs text-amber-700 font-semibold mb-6">
              ⚠️ The invoice was prepared, but SMTP email delivery is not configured on this local server.
            </p>
          )}
          {completedOrder?.emailStatus === 'failed' && customerEmail && (
            <p className="text-xs text-red-700 font-semibold mb-6">
              ⚠️ The order completed, but the invoice email could not be delivered. Please contact support.
            </p>
          )}

          <div className="bg-gray-50 rounded-xl p-4 text-left text-xs space-y-2 mb-6 border border-gray-100">
            <div className="flex justify-between"><span className="text-gray-500">Total Paid:</span> <span className="font-bold text-brandDark">KES {completedOrder?.totalAmount.toLocaleString()}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Payment Channel:</span> <span className="font-bold text-brandDark">M-Pesa STK Push</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Deliver To:</span> <span className="font-bold text-brandDark">{deliveryAddress || town}</span></div>
          </div>

          {completedOrder && (
            <div className="bg-green-50 text-green-800 text-xs p-3.5 rounded-xl mb-6 text-left border border-green-200">
              <p className="font-bold mb-1">{completedOrder.simulated ? 'M-Pesa simulation response' : 'M-Pesa STK Push Sent!'}</p>
              <p className="text-green-700">{completedOrder.paymentMessage}{completedOrder.simulated ? ' No real phone prompt was sent because Daraja credentials are not configured.' : ` Check your phone (${phoneNumber}) and enter your M-Pesa PIN when prompted.`}</p>
            </div>
          )}

          <div className="flex space-x-3">
            <a href="/" className="w-full bg-brandDark text-white py-3 rounded-xl font-bold text-xs hover:bg-gray-800 transition">
              Back to Home
            </a>
            <a href="/search" className="w-full border border-gray-300 text-brandDark py-3 rounded-xl font-bold text-xs hover:bg-gray-50 transition">
              Continue Shopping
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-surface min-h-[80vh] py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-extrabold text-brandDark mb-8">Checkout & Payment</h1>
        
        <form onSubmit={handleCheckout} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Form: Delivery & Payment */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Delivery Info */}
            <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-soft border border-gray-100 space-y-4">
              <h2 className="text-lg font-bold text-brandDark flex items-center">
                <span className="w-6 h-6 rounded-full bg-brandDark text-white text-xs flex items-center justify-center mr-2">1</span>
                Delivery Details
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Full Name *</label>
                  <input 
                    required 
                    type="text" 
                    placeholder="e.g. John Kamau" 
                    value={customerName}
                    onChange={e => setCustomerName(e.target.value)}
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg text-sm outline-none focus:border-primary" 
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Email Address (For Invoices) *</label>
                  <input 
                    required 
                    type="email" 
                    placeholder="e.g. customer@example.com" 
                    value={customerEmail}
                    onChange={e => setCustomerEmail(e.target.value)}
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg text-sm outline-none focus:border-primary" 
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Phone Number (M-Pesa) *</label>
                  <input 
                    required 
                    type="text" 
                    placeholder="254702420404" 
                    value={phoneNumber}
                    onChange={e => setPhoneNumber(e.target.value)}
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg text-sm outline-none focus:border-primary" 
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-gray-700 mb-1">Street / Building / House *</label>
                  <input 
                    required 
                    type="text" 
                    placeholder="e.g. Ruaka, near Tech Driving, Ridgeview Apts" 
                    value={deliveryAddress}
                    onChange={e => setDeliveryAddress(e.target.value)}
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg text-sm outline-none focus:border-primary" 
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">City / Town *</label>
                  <select 
                    value={town}
                    onChange={e => setTown(e.target.value)}
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg text-sm outline-none focus:border-primary"
                  >
                    <option value="Nairobi">Nairobi</option>
                    <option value="Ruaka">Ruaka</option>
                    <option value="Kiambu">Kiambu</option>
                    <option value="Mombasa">Mombasa</option>
                    <option value="Nakuru">Nakuru</option>
                    <option value="Kisumu">Kisumu</option>
                    <option value="Eldoret">Eldoret</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Payment Method */}
            <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-soft border border-gray-100 space-y-4">
              <h2 className="text-lg font-bold text-brandDark flex items-center">
                <span className="w-6 h-6 rounded-full bg-brandDark text-white text-xs flex items-center justify-center mr-2">2</span>
                Payment Method
              </h2>

              <div className="space-y-3">
                {/* M-Pesa */}
                <label className={`block p-4 border rounded-xl cursor-pointer transition ${paymentMethod === 'mpesa' ? 'border-[#25D366] bg-green-50/50 shadow-sm' : 'border-gray-200 hover:bg-gray-50'}`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <input 
                        type="radio" 
                        name="payment" 
                        value="mpesa" 
                        checked={paymentMethod === 'mpesa'} 
                        onChange={() => setPaymentMethod('mpesa')}
                        className="h-4 w-4 text-[#25D366] focus:ring-[#25D366]"
                      />
                      <div className="ml-3">
                        <span className="font-bold text-sm text-gray-900 block">Lipa na M-Pesa (Safaricom STK Push)</span>
                        <span className="text-xs text-gray-500">Instant push notification sent directly to your phone.</span>
                      </div>
                    </div>
                    <span className="font-extrabold text-xs text-green-700 bg-green-100 px-2 py-1 rounded">FASTEST</span>
                  </div>
                </label>

                <div className="p-4 border border-gray-200 rounded-xl bg-gray-50/70">
                  <p className="font-bold text-sm text-gray-500">Card payments coming soon</p>
                  <p className="text-xs text-gray-500 mt-1">M-Pesa is currently the available payment method.</p>
                </div>
              </div>
            </div>

          </div>

          {/* Right Summary */}
          <div className="bg-white p-6 rounded-2xl shadow-soft border border-gray-100 h-fit space-y-6">
            <h2 className="text-lg font-bold text-brandDark border-b border-gray-100 pb-3">Final Order Review</h2>

            <div className="space-y-3 text-xs text-gray-600">
              {cart.map((item) => (
                <div key={item.id} className="flex justify-between items-center py-1">
                  <span className="truncate w-44 font-medium text-gray-800">{item.quantity}x {item.name}</span>
                  <span className="font-bold text-brandDark">KES {(item.price * item.quantity).toLocaleString()}</span>
                </div>
              ))}
            </div>

            <div className="border-t border-gray-100 pt-3 space-y-2 text-xs text-gray-600">
              <div className="flex justify-between"><span>Subtotal:</span> <span className="font-bold text-gray-800">KES {subtotal.toLocaleString()}</span></div>
              <div className="flex justify-between"><span>Marketplace Commission:</span> <span>KES {commissionFee.toLocaleString()}</span></div>
              <div className="flex justify-between"><span>Local VAT (16%):</span> <span>KES {taxFee.toLocaleString()}</span></div>
              <div className="flex justify-between"><span>Delivery:</span> <span>KES {deliveryFee.toLocaleString()}</span></div>
              <div className="border-t border-gray-100 pt-2 flex justify-between font-extrabold text-base text-brandDark">
                <span>Total Amount:</span>
                <span className="text-brandRed text-lg">KES {totalAmount.toLocaleString()}</span>
              </div>
            </div>

            {checkoutError && (
              <p className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 text-xs font-semibold">
                {checkoutError}
              </p>
            )}

            <button
              type="submit"
              disabled={isProcessing || cart.length === 0}
              className="w-full bg-brandRed text-white py-3.5 rounded-xl font-bold text-sm hover:bg-red-700 transition shadow-soft disabled:opacity-50"
            >
              {isProcessing ? 'Sending M-Pesa Prompt...' : `Pay KES ${totalAmount.toLocaleString()}`}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
