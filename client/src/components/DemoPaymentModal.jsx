import React, { useState } from 'react';
import { X, ShieldCheck, Lock, Sparkles, AlertCircle, CreditCard } from 'lucide-react';
import { api } from '../api';
import { formatPrice } from '../i18n';
import { BkashIcon, NagadIcon } from './PaymentIcons';

export default function DemoPaymentModal({
  isOpen,
  onClose,
  method,
  amount,
  customerName = '',
  customerPhone = '',
  lang = 'en',
  onSuccess,
}) {
  const isBn = lang === 'bn';
  const [provider, setProvider] = useState('bkash');
  const [walletPhone, setWalletPhone] = useState(customerPhone || '01700000000');
  const [otp, setOtp] = useState('');
  const [pin, setPin] = useState('');

  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [cardHolder, setCardHolder] = useState(customerName || '');

  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  function fillDemoCredentials() {
    setError('');
    if (method === 'bkash') {
      if (!walletPhone || walletPhone.length < 10) setWalletPhone('01700000000');
      setOtp('1234');
      setPin('1234');
    } else {
      setCardNumber('4242 4242 4242 4242');
      setExpiry('12/28');
      setCvv('123');
      if (!cardHolder) setCardHolder(customerName || 'Ali Shopper');
    }
  }

  async function processPayment(simulate = 'success') {
    setError('');
    setProcessing(true);
    try {
      const result = await api.verifyDemoPayment({
        method,
        amount,
        provider: method === 'bkash' ? provider : 'card',
        simulate,
        details:
          method === 'bkash'
            ? { phone: walletPhone, otp, pin }
            : { cardNumber, expiry, cvv, cardHolder },
      });
      onSuccess?.(result);
    } catch (err) {
      setError(err.message || 'Payment failed');
    } finally {
      setProcessing(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/75 backdrop-blur-sm" onClick={onClose} />

      <div className="relative w-full max-w-md rounded-3xl bg-white dark:bg-[#13131a] border border-zinc-200 dark:border-zinc-800 shadow-2xl overflow-hidden">
        {/* Sandbox Banner */}
        <div className="bg-gradient-to-r from-amber-500/20 via-red-500/15 to-amber-500/20 border-b border-amber-500/30 px-5 py-2.5 flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-amber-700 dark:text-amber-300 uppercase tracking-wider">
            <ShieldCheck className="w-4 h-4 text-amber-500" />
            <span>{isBn ? 'ডেমো / স্যান্ডবক্স গেটওয়ে (টাকা কাটবে না)' : 'Sandbox Demo Gateway • No Real Charge'}</span>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-black/10 text-zinc-500 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Merchant & Amount */}
          <div className="p-3.5 rounded-2xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
            <div>
              <div className="text-[11px] font-bold text-zinc-500">AliGroceries Sandbox</div>
              <div className="text-xs font-extrabold text-zinc-900 dark:text-white">
                {method === 'bkash'
                  ? provider === 'bkash'
                    ? 'bKash Merchant Pay'
                    : 'Nagad Merchant Pay'
                  : isBn
                    ? 'ভিসা / মাস্টারকার্ড পেমেন্ট'
                    : 'Visa / Mastercard Payment'}
              </div>
            </div>
            <div className="text-xl font-black text-red-600 dark:text-red-400">
              {formatPrice(amount, lang)}
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-xs font-bold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {method === 'bkash' ? (
            <div className="space-y-3">
              {/* Wallet Selector */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setProvider('bkash')}
                  className={`p-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-all ${
                    provider === 'bkash'
                      ? 'border-[#E2136E] bg-[#E2136E]/10 text-[#E2136E]'
                      : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-zinc-500'
                  }`}
                >
                  <BkashIcon className="w-5 h-5" />
                  <span>bKash</span>
                </button>
                <button
                  type="button"
                  onClick={() => setProvider('nagad')}
                  className={`p-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-all ${
                    provider === 'nagad'
                      ? 'border-[#F7941D] bg-[#F7941D]/10 text-[#F7941D]'
                      : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-zinc-500'
                  }`}
                >
                  <NagadIcon className="w-5 h-5" />
                  <span>Nagad</span>
                </button>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-600 dark:text-zinc-400 mb-1">
                  {isBn ? 'ওয়ালেট নম্বর' : 'Wallet Number'}
                </label>
                <input
                  value={walletPhone}
                  onChange={(e) => setWalletPhone(e.target.value)}
                  placeholder="017XXXXXXXX"
                  className="w-full px-3.5 py-2 rounded-xl text-sm bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-zinc-600 dark:text-zinc-400 mb-1">
                    {isBn ? 'ডেমো OTP (1234)' : 'Demo OTP (1234)'}
                  </label>
                  <input
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="1234"
                    maxLength={6}
                    className="w-full px-3.5 py-2 rounded-xl text-sm bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-600 dark:text-zinc-400 mb-1">
                    {isBn ? 'ডেমো PIN (1234)' : 'Demo PIN (1234)'}
                  </label>
                  <input
                    type="password"
                    value={pin}
                    onChange={(e) => setPin(e.target.value)}
                    placeholder="••••"
                    maxLength={6}
                    className="w-full px-3.5 py-2 rounded-xl text-sm bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-zinc-600 dark:text-zinc-400 mb-1">
                  {isBn ? 'কার্ড নম্বর' : 'Card Number'}
                </label>
                <div className="relative">
                  <CreditCard className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    placeholder="4242 4242 4242 4242"
                    className="w-full pl-10 pr-3.5 py-2 rounded-xl text-sm bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-zinc-600 dark:text-zinc-400 mb-1">
                    {isBn ? 'মেয়াদ (MM/YY)' : 'Expiry (MM/YY)'}
                  </label>
                  <input
                    value={expiry}
                    onChange={(e) => setExpiry(e.target.value)}
                    placeholder="12/28"
                    className="w-full px-3.5 py-2 rounded-xl text-sm bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-600 dark:text-zinc-400 mb-1">
                    CVV
                  </label>
                  <input
                    type="password"
                    value={cvv}
                    onChange={(e) => setCvv(e.target.value)}
                    placeholder="123"
                    maxLength={4}
                    className="w-full px-3.5 py-2 rounded-xl text-sm bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-600 dark:text-zinc-400 mb-1">
                  {isBn ? 'কার্ডহোল্ডারের নাম' : 'Cardholder Name'}
                </label>
                <input
                  value={cardHolder}
                  onChange={(e) => setCardHolder(e.target.value)}
                  placeholder="Ali Shopper"
                  className="w-full px-3.5 py-2 rounded-xl text-sm bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white"
                />
              </div>
            </div>
          )}

          {/* Quick Demo Fill */}
          <button
            type="button"
            onClick={fillDemoCredentials}
            className="w-full py-2 rounded-xl border border-dashed border-red-500/40 bg-red-500/5 hover:bg-red-500/10 text-red-600 dark:text-red-400 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{isBn ? '১ ক্লিকে ডেমো তথ্য পূরণ করুন' : '1-Click Fill Demo Credentials'}</span>
          </button>

          {/* Pay & Simulate Fail */}
          <div className="flex gap-2 pt-1">
            <button
              type="button"
              disabled={processing}
              onClick={() => processPayment('fail')}
              className="px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 text-xs font-bold hover:border-red-500 cursor-pointer disabled:opacity-50"
            >
              {isBn ? 'ফেইল টেস্ট' : 'Simulate Fail'}
            </button>
            <button
              type="button"
              disabled={processing}
              onClick={() => processPayment('success')}
              className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white text-sm font-bold flex items-center justify-center gap-2 shadow-lg shadow-red-600/25 cursor-pointer disabled:opacity-50"
            >
              <Lock className="w-4 h-4" />
              <span>
                {processing
                  ? isBn
                    ? 'যাচাই হচ্ছে...'
                    : 'Processing...'
                  : `${isBn ? 'পেমেন্ট করুন' : 'Pay'} ${formatPrice(amount, lang)}`}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
