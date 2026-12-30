import React, { useState } from 'react';
import axios from 'axios';
import { CheckCircle2, Info, Loader2 } from 'lucide-react';

interface BillOption {
  label: string;
  numericValue: number;
  capacity: string;
}

const BILL_OPTIONS: BillOption[] = [
  { label: 'Less than ₹1500', numericValue: 1200, capacity: '1 kW - 2 kW System' },
  { label: '₹1500 – ₹2500', numericValue: 2000, capacity: '2 kW - 3 kW System' },
  { label: '₹2500 – ₹4000', numericValue: 3250, capacity: '3 kW - 5 kW System' },
  { label: '₹4000 – ₹8000', numericValue: 6000, capacity: '5 kW - 8 kW System' },
  { label: 'More than ₹8000', numericValue: 10000, capacity: '10+ kW High-Capacity Home Setup' },
];

export function HeroConsultationForm() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedBill, setSelectedBill] = useState<BillOption | null>(BILL_OPTIONS[2]);
  const [pincode, setPincode] = useState('');
  const [agreed, setAgreed] = useState(true);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!name.trim()) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!/^[0-9]{10}$/.test(phone)) {
      setErrorMsg('Please enter a valid 10-digit WhatsApp / mobile number.');
      return;
    }
    if (!selectedBill) {
      setErrorMsg('Please select your monthly electricity bill range.');
      return;
    }
    if (!/^[0-9]{6}$/.test(pincode)) {
      setErrorMsg('Please enter a valid 6-digit PIN code.');
      return;
    }
    if (!agreed) {
      setErrorMsg('Please agree to the consultation terms to continue.');
      return;
    }

    setLoading(true);
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';

    try {
      const response = await axios.post(`${apiUrl}/api/queries`, {
        type: 'enquiry',
        name: name.trim(),
        email: '',
        phone,
        address: `PIN Code: ${pincode}`,
        city: `PIN ${pincode}`,
        monthlyElectricityBill: selectedBill.numericValue,
        solarCapacityInterested: selectedBill.capacity,
        message: `[QUICK HERO CONSULTATION] Monthly Bill Range: ${selectedBill.label} | PIN Code: ${pincode}`,
      });

      if (response.data.success) {
        setSuccess(true);
      }
    } catch (err: any) {
      setErrorMsg(
        err.response?.data?.message || 'Something went wrong. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setSuccess(false);
    setName('');
    setPhone('');
    setSelectedBill(BILL_OPTIONS[2]);
    setPincode('');
    setAgreed(true);
    setErrorMsg('');
  };

  return (
    <div className="hero-lead-card w-full max-w-[430px] mx-auto lg:ml-auto lg:mr-0 bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 shadow-2xl border border-slate-200/80 text-left">
      {success ? (
        <div className="py-6 text-center space-y-4">
          <div className="mx-auto flex items-center justify-center h-14 w-14 rounded-full bg-emerald-100 text-emerald-600">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <div className="space-y-1.5">
            <h3 className="text-xl font-black text-slate-900">
              Consultation Booked!
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed max-w-xs mx-auto">
              Thank you, <strong>{name}</strong>! Our solar expert will contact you shortly on{' '}
              <strong>+91 {phone}</strong> with your free rooftop quote and subsidy details.
            </p>
          </div>
          <button
            type="button"
            onClick={resetForm}
            className="hero-lead-submit w-full py-3 rounded-xl font-bold text-xs cursor-pointer transition"
          >
            Submit Another Request
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
          <div className="space-y-1">
            <h2 className="text-xl sm:text-[22px] font-black text-slate-900 tracking-tight leading-snug">
              Book a FREE Consultation Today!
            </h2>
            <p className="text-xs text-slate-600">
              Get up to ₹78,000 PM Surya Ghar subsidy for your home.
            </p>
          </div>

          {errorMsg && (
            <div className="px-3 py-2 text-[11px] font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg">
              {errorMsg}
            </div>
          )}

          {/* Full Name */}
          <div>
            <input
              type="text"
              name="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Full Name"
              autoComplete="name"
              className="hero-lead-input w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-yellow-500/40 focus:border-yellow-500 transition"
            />
          </div>

          {/* WhatsApp / Mobile Number */}
          <div className="relative">
            <input
              type="tel"
              name="phone"
              value={phone}
              maxLength={10}
              inputMode="numeric"
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
              placeholder="WhatsApp Number"
              autoComplete="tel"
              className="hero-lead-input w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-yellow-500/40 focus:border-yellow-500 transition"
            />
          </div>

          {/* Monthly Electricity Bill Pills */}
          <div className="space-y-2 pt-0.5">
            <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
              <span>Monthly Electricity Bill</span>
              <Info className="h-3.5 w-3.5 text-slate-400" />
            </label>
            <div className="flex flex-wrap gap-2">
              {BILL_OPTIONS.map((option) => {
                const isActive = selectedBill?.label === option.label;
                return (
                  <button
                    key={option.label}
                    type="button"
                    onClick={() => setSelectedBill(option)}
                    className={`hero-bill-pill px-3 py-1.5 text-[11px] font-bold rounded-lg border transition cursor-pointer ${
                      isActive ? 'hero-bill-pill-active' : ''
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* PIN Code */}
          <div>
            <input
              type="text"
              name="pincode"
              value={pincode}
              maxLength={6}
              inputMode="numeric"
              onChange={(e) => setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="PIN Code"
              autoComplete="postal-code"
              className="hero-lead-input w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-yellow-500/40 focus:border-yellow-500 transition"
            />
          </div>

          {/* Consent Checkbox */}
          <label className="flex items-start gap-2 cursor-pointer select-none pt-0.5">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-slate-900 shrink-0 cursor-pointer"
            />
            <span className="text-[11px] text-slate-600 leading-snug">
              I agree to be contacted by <strong className="text-slate-800">TNS Solar Energy</strong> regarding my solar consultation.
            </span>
          </label>

          {/* Submit CTA */}
          <button
            type="submit"
            disabled={loading}
            className="hero-lead-submit w-full py-3 rounded-xl font-extrabold text-sm flex items-center justify-center gap-2 transition cursor-pointer shadow-lg shadow-slate-900/20 disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Submitting...</span>
              </>
            ) : (
              <span>Book a FREE Consultation</span>
            )}
          </button>
        </form>
      )}
    </div>
  );
}
