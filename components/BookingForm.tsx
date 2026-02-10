
import React, { useState, useEffect } from 'react';
import { BookingSource, Booking } from '../types';
import { generateId, PROPERTIES } from '../utils';
import { Plus, Calendar, Home, User, Percent, Layers, ChevronDown } from 'lucide-react';

interface BookingFormProps {
  onAddBooking: (booking: Booking) => void;
  initialProperty?: string;
  availableProperties?: typeof PROPERTIES;
}

export const BookingForm: React.FC<BookingFormProps> = ({ onAddBooking, initialProperty, availableProperties = PROPERTIES }) => {
  const [formData, setFormData] = useState<Omit<Booking, 'id'>>({
    propertyName: initialProperty || availableProperties[0].name,
    guestName: '',
    checkIn: '',
    checkOut: '',
    source: BookingSource.BOOKING_COM,
    basePrice: 0,
    taxRate: 5,
    commissionRate: 0,
    commissionValue: 0,
    rooms: 1
  });

  const [useManualCommission, setUseManualCommission] = useState(false);

  useEffect(() => {
    if (initialProperty) {
      setFormData(prev => ({ ...prev, propertyName: initialProperty }));
    }
  }, [initialProperty]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'basePrice' || name === 'taxRate' || name === 'commissionRate' || name === 'rooms' || name === 'commissionValue'
        ? parseFloat(value) || 0
        : value
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.propertyName || !formData.guestName || !formData.checkIn || !formData.checkOut) {
      alert("Please fill in all required fields.");
      return;
    }
    
    if (new Date(formData.checkIn) >= new Date(formData.checkOut)) {
      alert("Check-out date must be after check-in date.");
      return;
    }

    const newBooking: Booking = {
      id: generateId(),
      ...formData,
    };

    // Clean up: if manual commission is used, maybe clear rate, or vice versa
    if (useManualCommission) {
        newBooking.commissionRate = 0;
    } else {
        delete newBooking.commissionValue;
    }

    onAddBooking(newBooking);

    // Reset form
    setFormData({
      propertyName: initialProperty || availableProperties[0].name,
      guestName: '',
      checkIn: '',
      checkOut: '',
      source: BookingSource.BOOKING_COM,
      basePrice: 0,
      taxRate: 5,
      commissionRate: 0,
      commissionValue: 0,
      rooms: 1
    });
    setUseManualCommission(false);
  };

  // Base styles for all inputs
  const baseInputClass = "w-full pl-9 pr-3 py-3 md:py-2 rounded-lg focus:ring-2 focus:ring-gold-400 focus:border-transparent outline-none text-base md:text-sm transition-colors";
  
  // Light style for Dropdowns (Property, Source)
  const lightInputClass = `${baseInputClass} border border-slate-200 bg-white text-slate-700 placeholder-slate-400`;

  // Dark style for Data Entry (Guest, Dates, Financials) - Yellow text as requested
  // [color-scheme:dark] ensures the date picker icon is light
  const darkInputClass = `${baseInputClass} border border-slate-600 bg-slate-800 text-gold-400 placeholder-slate-500 [color-scheme:dark]`;
  
  // Icon color for dark inputs
  const darkIconClass = "text-slate-400";
  
  // Label style - Increased visibility for mobile
  const labelClass = "block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1.5";

  return (
    <div className="bg-white rounded-xl shadow-md border-t-4 border-gold-500 overflow-hidden print:hidden">
      <div className="p-4 md:p-6 bg-slate-50 border-b border-slate-100">
        <h2 className="text-lg font-bold text-slate-800 flex items-center">
          <Plus className="w-5 h-5 mr-2 text-gold-600" />
          Add New Booking
        </h2>
      </div>
      
      <form onSubmit={handleSubmit} className="p-4 md:p-6 space-y-5 md:space-y-4">
        {/* Property & Guest */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-4">
          <div>
            <label className={labelClass}>Property Name / Unit</label>
            <div className="relative">
              <Home className="absolute left-3 top-3.5 md:top-2.5 w-4 h-4 text-slate-400 z-10" />
              {initialProperty ? (
                  <input 
                    type="text" 
                    value={initialProperty} 
                    readOnly 
                    className={`${lightInputClass} bg-slate-100 text-slate-500 font-medium`}
                  />
              ) : (
                <>
                  <ChevronDown className="absolute right-3 top-3.5 md:top-2.5 w-4 h-4 text-slate-400 pointer-events-none" />
                  <select
                    name="propertyName"
                    value={formData.propertyName}
                    onChange={handleChange}
                    className={`${lightInputClass} appearance-none pr-8`}
                    required
                  >
                    {availableProperties.map(p => (
                        <option key={p.name} value={p.name}>{p.name}</option>
                    ))}
                  </select>
                </>
              )}
            </div>
          </div>
          <div>
            <label className={labelClass}>Guest Name</label>
            <div className="relative">
              <User className={`absolute left-3 top-3.5 md:top-2.5 w-4 h-4 ${darkIconClass}`} />
              <input
                type="text"
                name="guestName"
                value={formData.guestName}
                onChange={handleChange}
                className={darkInputClass}
                placeholder="e.g. John Doe"
                required
              />
            </div>
          </div>
        </div>

        {/* Dates */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-4">
          <div>
            <label className={labelClass}>Check-in</label>
            <div className="relative">
              <Calendar className={`absolute left-3 top-3.5 md:top-2.5 w-4 h-4 ${darkIconClass}`} />
              <input
                type="date"
                name="checkIn"
                value={formData.checkIn}
                onChange={handleChange}
                className={darkInputClass}
                required
              />
            </div>
          </div>
          <div>
            <label className={labelClass}>Check-out</label>
            <div className="relative">
              <Calendar className={`absolute left-3 top-3.5 md:top-2.5 w-4 h-4 ${darkIconClass}`} />
              <input
                type="date"
                name="checkOut"
                value={formData.checkOut}
                onChange={handleChange}
                className={darkInputClass}
                required
              />
            </div>
          </div>
        </div>

        {/* Source & Rooms */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-4">
          <div>
            <label className={labelClass}>Source</label>
            <div className="relative">
              <ChevronDown className="absolute right-3 top-3.5 md:top-2.5 w-4 h-4 text-slate-400 pointer-events-none" />
              <select
                name="source"
                value={formData.source}
                onChange={handleChange}
                className={`${lightInputClass} appearance-none pr-8`}
              >
                {Object.values(BookingSource).map((src) => (
                  <option key={src} value={src}>{src}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className={labelClass}>Number of Rooms</label>
            <div className="relative">
              <Layers className={`absolute left-3 top-3.5 md:top-2.5 w-4 h-4 ${darkIconClass}`} />
              <input
                type="number"
                name="rooms"
                min="1"
                value={formData.rooms}
                onChange={handleChange}
                className={darkInputClass}
                required
              />
            </div>
          </div>
        </div>

        {/* Financials */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-4 bg-slate-50 p-4 rounded-lg border border-slate-100">
          <div>
            <label className={labelClass}>Base Price (AED)</label>
            <div className="relative">
              <div className={`absolute left-3 top-3.5 md:top-2.5 text-xs font-bold ${darkIconClass} z-10 pointer-events-none`}>AED</div>
              <input
                type="number"
                name="basePrice"
                min="0"
                value={formData.basePrice}
                onChange={handleChange}
                className={`${darkInputClass} pl-11`}
                placeholder="0.00"
                required
              />
            </div>
          </div>
          <div>
            <label className={labelClass}>Tax / VAT (%)</label>
            <div className="relative">
              <Percent className={`absolute left-3 top-3.5 md:top-2.5 w-4 h-4 ${darkIconClass}`} />
              <input
                type="number"
                name="taxRate"
                min="0"
                step="0.1"
                value={formData.taxRate}
                onChange={handleChange}
                className={darkInputClass}
              />
            </div>
          </div>
          <div>
            <div className="flex justify-between items-center mb-1.5">
                 <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide">Commission</label>
                 <button 
                    type="button" 
                    onClick={() => setUseManualCommission(!useManualCommission)}
                    className="text-[10px] text-blue-600 hover:underline cursor-pointer font-bold p-1"
                 >
                    {useManualCommission ? 'Switch to %' : 'Switch to Amount'}
                 </button>
            </div>
            
            <div className="relative">
              {useManualCommission ? (
                  <>
                     <div className={`absolute left-3 top-3.5 md:top-2.5 text-xs font-bold ${darkIconClass} z-10 pointer-events-none`}>AED</div>
                     <input
                        type="number"
                        name="commissionValue"
                        min="0"
                        value={formData.commissionValue}
                        onChange={handleChange}
                        className={`${darkInputClass} pl-11`}
                        placeholder="Exact Amount"
                    />
                  </>
              ) : (
                  <>
                    <Percent className={`absolute left-3 top-3.5 md:top-2.5 w-4 h-4 ${darkIconClass}`} />
                    <input
                        type="number"
                        name="commissionRate"
                        min="0"
                        step="0.1"
                        value={formData.commissionRate}
                        onChange={handleChange}
                        className={darkInputClass}
                        placeholder="%"
                    />
                  </>
              )}
            </div>
          </div>
        </div>

        <button
          type="submit"
          className="w-full bg-slate-900 hover:bg-slate-800 text-gold-500 font-bold py-3.5 px-4 rounded-lg transition-colors shadow-lg mt-4 flex justify-center items-center active:bg-slate-950 active:scale-[0.98] transform duration-100"
        >
          <Plus className="w-5 h-5 mr-2" />
          Add Booking
        </button>
      </form>
    </div>
  );
};
