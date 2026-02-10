import React, { useState } from 'react';
import { Booking } from '../types';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface CalendarViewProps {
  bookings: Booking[];
}

export const CalendarView: React.FC<CalendarViewProps> = ({ bookings }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  
  const currentMonth = currentDate.getMonth();
  const currentYear = currentDate.getFullYear();
  
  // Get days in month
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const daysArray = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  
  // Calculate the starting day of the week (0 = Sunday, 1 = Monday, etc.)
  const startDayOfWeek = new Date(currentYear, currentMonth, 1).getDay();

  // Helper to check if a day is occupied
  const getBookingForDay = (day: number) => {
    const currentDayDate = new Date(currentYear, currentMonth, day);
    
    return bookings.find(b => {
      const start = new Date(b.checkIn);
      const end = new Date(b.checkOut);
      // Strip time for accurate comparison
      start.setHours(0,0,0,0);
      end.setHours(0,0,0,0);
      currentDayDate.setHours(0,0,0,0);
      
      return currentDayDate >= start && currentDayDate < end;
    });
  };

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth + 1, 1));
  };

  const handleResetToToday = () => {
    setCurrentDate(new Date());
  };

  const monthName = currentDate.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });

  return (
    <div className="bg-white rounded-xl shadow-md border-t-4 border-slate-900 p-4 md:p-6 print:shadow-none print:border print:border-slate-300">
      <div className="flex justify-between items-center mb-6 print:mb-4">
        <h3 className="text-lg font-bold text-slate-800">Occupancy Map</h3>
        <div className="flex items-center space-x-2 bg-slate-100 rounded-lg p-1 print:bg-transparent">
          <button 
            onClick={handlePrevMonth}
            className="p-2 md:p-1 hover:bg-white rounded-md transition-colors text-slate-600 print:hidden"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <span className="text-sm font-semibold text-slate-800 w-28 md:w-32 text-center select-none print:text-base print:font-bold">
            {monthName}
          </span>
          <button 
            onClick={handleNextMonth}
            className="p-2 md:p-1 hover:bg-white rounded-md transition-colors text-slate-600 print:hidden"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
      
      <div className="grid grid-cols-7 gap-1 md:gap-2 print:gap-1">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
          <div key={day} className="text-center text-xs font-semibold text-slate-400 uppercase py-2 print:text-black">
            {day}
          </div>
        ))}
        
        {/* Padding for start of month */}
        {Array.from({ length: startDayOfWeek }).map((_, i) => (
           <div key={`empty-${i}`} className="h-10 md:h-14 print:h-12 bg-transparent"></div>
        ))}

        {daysArray.map(day => {
          const booking = getBookingForDay(day);
          const isOccupied = !!booking;
          const isToday = 
            new Date().getDate() === day && 
            new Date().getMonth() === currentMonth && 
            new Date().getFullYear() === currentYear;
          
          return (
            <div 
              key={day} 
              className={`
                h-10 md:h-14 print:h-10 rounded-lg border flex flex-col items-center justify-center text-xs relative overflow-hidden transition-all group cursor-default
                ${isOccupied 
                  ? 'bg-slate-800 border-slate-900 text-gold-500 shadow-sm print:bg-slate-200 print:border-slate-400 print:text-black' 
                  : isToday 
                    ? 'bg-blue-50 border-blue-200 text-blue-600 print:bg-transparent print:border-black'
                    : 'bg-white border-slate-100 text-slate-400 hover:bg-slate-50 print:border-slate-200 print:text-black'
                }
              `}
            >
              <span className={`z-10 font-bold ${isToday ? 'bg-blue-100 px-1.5 rounded-full print:bg-transparent' : ''}`}>{day}</span>
              
              {isOccupied && (
                <>
                  <div className="absolute bottom-0 w-full h-1 bg-gold-500 print:bg-black print:h-2"></div>
                  {/* Tooltip hidden in print, maybe show guest name in cell if space allows? */}
                  <div className="hidden group-hover:block absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-max max-w-[150px] bg-slate-900 text-white text-[10px] p-2 rounded shadow-lg z-50 text-center pointer-events-none print:hidden">
                    <p className="font-bold text-gold-500">{booking.guestName}</p>
                    <p>{booking.source}</p>
                    <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-slate-900"></div>
                  </div>
                  {/* Show Guest Initial in Print if needed, but it might clutter. Keeping clean for now. */}
                </>
              )}
            </div>
          );
        })}
      </div>
      <div className="mt-4 flex justify-between items-center text-xs print:mt-2">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
             <div className="w-3 h-3 bg-slate-800 rounded print:bg-slate-300 print:border print:border-black"></div>
             <span className="text-slate-600 print:text-black">Occupied</span>
          </div>
          <div className="flex items-center gap-2">
             <div className="w-3 h-3 bg-white border border-slate-200 rounded print:border-slate-400"></div>
             <span className="text-slate-600 print:text-black">Available</span>
          </div>
        </div>
        <button onClick={handleResetToToday} className="text-blue-600 hover:text-blue-800 font-medium print:hidden p-2 -mr-2">
          Jump to Today
        </button>
      </div>
    </div>
  );
};