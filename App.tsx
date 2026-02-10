
import React, { useState, useMemo } from 'react';
import { Booking, User, BookingSource } from './types';
import { getInitialBookings, calculateFinancials, formatCurrency, formatDate, PROPERTIES } from './utils';
import { BookingForm } from './components/BookingForm';
import { BookingList } from './components/BookingList';
import { CalendarView } from './components/CalendarView';
import { StatCard } from './components/StatCard';
import { LoginForm } from './components/LoginForm';
import { PropertySelector } from './components/PropertySelector';
import { LayoutDashboard, Wallet, Building2, TrendingUp, Key, LogOut, ChevronLeft, MapPin, Filter, Download, Loader2 } from 'lucide-react';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';

const App: React.FC = () => {
  // Authentication State
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  
  // Selection State
  const [selectedProperty, setSelectedProperty] = useState<string | null>(null);
  const [selectedSource, setSelectedSource] = useState<string>('ALL');
  const [isExporting, setIsExporting] = useState(false);

  // Dashboard State
  const [bookings, setBookings] = useState<Booking[]>(getInitialBookings());

  // Filter Bookings based on Selected Property AND Source
  const filteredBookings = useMemo(() => {
    if (!selectedProperty) return [];
    
    let result = bookings.filter(b => b.propertyName === selectedProperty);

    if (selectedSource !== 'ALL') {
      result = result.filter(b => b.source === selectedSource);
    }
    
    return result;
  }, [bookings, selectedProperty, selectedSource]);

  // Determine allowed properties for current user
  const userProperties = useMemo(() => {
    if (!currentUser) return [];
    if (currentUser.allowedProperties) {
      return PROPERTIES.filter(p => currentUser.allowedProperties?.includes(p.name));
    }
    return PROPERTIES;
  }, [currentUser]);

  // Check if user can manage bookings (add/delete)
  const canManageBookings = currentUser?.canManageBookings !== false;

  const handleAddBooking = (newBooking: Booking) => {
    setBookings(prev => [newBooking, ...prev]);
    // Reset filter to ensure the new booking is visible if it doesn't match current filter
    setSelectedSource('ALL');
  };

  const handleDeleteBooking = (id: string) => {
    setBookings(prev => prev.filter(b => b.id !== id));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setSelectedProperty(null);
    setSelectedSource('ALL');
  };

  // Calculate Aggregates for the SELECTED property (and filtered source)
  const stats = useMemo(() => {
    return filteredBookings.reduce((acc, curr) => {
      const fin = calculateFinancials(curr);
      return {
        totalRevenue: acc.totalRevenue + fin.bookingTotal,
        netIncome: acc.netIncome + fin.netRevenue,
        totalTourismFee: acc.totalTourismFee + fin.tourismFee,
        bookingsCount: acc.bookingsCount + 1
      };
    }, { totalRevenue: 0, netIncome: 0, totalTourismFee: 0, bookingsCount: 0 });
  }, [filteredBookings]);

  const handleExportDashboardPDF = async () => {
    setIsExporting(true);
    const dateStr = new Date().toLocaleDateString('en-GB');

    try {
        // Create Container
        const container = document.createElement('div');
        container.style.position = 'absolute';
        container.style.top = '0';
        container.style.left = '0';
        container.style.width = '210mm'; // A4
        container.style.minHeight = '297mm'; 
        container.style.backgroundColor = '#ffffff';
        container.style.zIndex = '-100';
        container.style.padding = '40px';
        container.style.color = '#0f172a';
        container.style.fontFamily = "ui-sans-serif, system-ui, -apple-system, sans-serif";
        document.body.appendChild(container);

        // Build Rows for Table
        const rows = filteredBookings.map(b => {
            const f = calculateFinancials(b);
            return `
                <tr style="border-bottom: 1px solid #f1f5f9;">
                    <td style="padding: 12px 4px;">
                        <div style="font-weight: 700; font-size: 12px;">${b.guestName}</div>
                        <div style="font-size: 10px; color: #64748b;">${formatDate(b.checkIn)} - ${formatDate(b.checkOut)}</div>
                    </td>
                    <td style="padding: 12px 4px; font-size: 11px;">${b.source}</td>
                    <td style="padding: 12px 4px; text-align: right; font-size: 11px;">${formatCurrency(f.bookingTotal)}</td>
                    <td style="padding: 12px 4px; text-align: right; font-size: 11px;">${formatCurrency(f.tourismFee)}</td>
                    <td style="padding: 12px 4px; text-align: right; font-weight: 700; color: #b45309; font-size: 11px;">${formatCurrency(f.netRevenue)}</td>
                </tr>
            `;
        }).join('');

        // HTML Content (Logo Removed)
        container.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 4px solid #D4AF37; padding-bottom: 24px; margin-bottom: 32px;">
                 <div style="display: flex; flex-direction: column;">
                    <div style="font-size: 24px; font-weight: 800; color: #0f172a;">MAPSTONE</div>
                    <div style="font-size: 10px; color: #B8860B; letter-spacing: 0.1em; font-weight: 700; text-transform: uppercase;">Holiday Homes Rental L.L.C</div>
                 </div>
                 <div style="text-align: right;">
                    <div style="font-size: 20px; font-weight: 800; color: #cbd5e1; text-transform: uppercase;">Summary Report</div>
                    <div style="font-size: 12px; color: #64748b; margin-top: 4px;">Property: <strong>${selectedProperty}</strong></div>
                    <div style="font-size: 12px; color: #64748b;">Date: ${dateStr}</div>
                 </div>
            </div>

            <!-- Stats Grid -->
            <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 32px;">
                <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px;">
                    <div style="font-size: 10px; color: #64748b; text-transform: uppercase; font-weight: 700;">Active Bookings</div>
                    <div style="font-size: 18px; font-weight: 800; color: #0f172a; margin-top: 4px;">${stats.bookingsCount}</div>
                </div>
                <div style="background-color: #fffbeb; border: 1px solid #fcd34d; border-radius: 8px; padding: 16px;">
                    <div style="font-size: 10px; color: #92400e; text-transform: uppercase; font-weight: 700;">Net Payout</div>
                    <div style="font-size: 18px; font-weight: 800; color: #b45309; margin-top: 4px;">${formatCurrency(stats.netIncome)}</div>
                </div>
                 <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px;">
                    <div style="font-size: 10px; color: #64748b; text-transform: uppercase; font-weight: 700;">Total Tourism Fees</div>
                    <div style="font-size: 18px; font-weight: 800; color: #0f172a; margin-top: 4px;">${formatCurrency(stats.totalTourismFee)}</div>
                </div>
                 <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px;">
                    <div style="font-size: 10px; color: #64748b; text-transform: uppercase; font-weight: 700;">Gross Volume</div>
                    <div style="font-size: 18px; font-weight: 800; color: #0f172a; margin-top: 4px;">${formatCurrency(stats.totalRevenue)}</div>
                </div>
            </div>

            <!-- Table -->
            <h3 style="font-size: 14px; font-weight: 700; color: #334155; margin-bottom: 12px; text-transform: uppercase; letter-spacing: 0.05em;">Detailed Bookings</h3>
            <table style="width: 100%; border-collapse: collapse; font-size: 12px;">
                <thead>
                    <tr style="border-bottom: 2px solid #cbd5e1; text-align: left;">
                        <th style="padding: 8px 4px; font-size: 10px; text-transform: uppercase; color: #64748b;">Guest / Dates</th>
                        <th style="padding: 8px 4px; font-size: 10px; text-transform: uppercase; color: #64748b;">Source</th>
                        <th style="padding: 8px 4px; text-align: right; font-size: 10px; text-transform: uppercase; color: #64748b;">Total Amount</th>
                        <th style="padding: 8px 4px; text-align: right; font-size: 10px; text-transform: uppercase; color: #64748b;">Tourism Fee</th>
                        <th style="padding: 8px 4px; text-align: right; font-size: 10px; text-transform: uppercase; color: #b45309;">Net Payout</th>
                    </tr>
                </thead>
                <tbody>
                    ${rows}
                </tbody>
            </table>

            <div style="margin-top: 40px; text-align: center; border-top: 1px solid #e2e8f0; padding-top: 16px;">
                <div style="font-size: 10px; color: #94a3b8;">Generated by Mapstone Dashboard • ${dateStr}</div>
            </div>
        `;

        await new Promise(resolve => setTimeout(resolve, 200));

        const canvas = await html2canvas(container, {
            scale: 2, 
            useCORS: true, 
            backgroundColor: '#ffffff'
        });

        const pdf = new jsPDF('p', 'mm', 'a4');
        const imgWidth = 210;
        const imgHeight = (canvas.height * imgWidth) / canvas.width;
        
        pdf.addImage(canvas.toDataURL('image/jpeg', 0.95), 'JPEG', 0, 0, imgWidth, imgHeight);
        pdf.save(`Mapstone_Summary_${selectedProperty?.replace(/\s+/g, '_')}_${dateStr.replace(/\//g, '-')}.pdf`);

        document.body.removeChild(container);

    } catch (e) {
        console.error("Export failed", e);
        alert("Export failed. Please try again.");
    } finally {
        setIsExporting(false);
    }
  };

  // If not logged in, show Login Screen
  if (!currentUser) {
    return <LoginForm onLogin={setCurrentUser} />;
  }

  // If logged in but no property selected, show Property Selector
  if (!selectedProperty) {
    return <PropertySelector user={currentUser} onSelect={setSelectedProperty} />;
  }

  // Protected Dashboard Content (Filtered by Property)
  return (
    <div className="min-h-screen font-sans bg-slate-50 text-slate-900 pb-20 print:bg-white print:pb-0 print:text-black">
      
      {/* Header - Optimized for Mobile */}
      <header className="bg-slate-900 text-white shadow-lg sticky top-0 z-50 print:static print:bg-white print:text-slate-900 print:shadow-none print:border-b-2 print:border-gold-500">
        <div className="max-w-7xl mx-auto px-2 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16 md:h-20">
            {/* Left Section */}
            <div className="flex items-center space-x-1.5 md:space-x-3">
              <button 
                onClick={() => setSelectedProperty(null)}
                className="p-1 md:p-2 rounded-full hover:bg-slate-800 transition-colors text-slate-400 hover:text-white print:hidden"
                title="Back to Properties"
              >
                <ChevronLeft className="w-5 h-5 md:w-6 md:h-6" />
              </button>
              <div className="bg-gold-500 p-1 md:p-2 rounded-lg print:border print:border-white print:p-0">
                <Building2 className="h-5 w-5 md:h-6 md:w-6 text-slate-900 print:text-gold-500 print:w-8 print:h-8" />
              </div>
              <div className="flex flex-col justify-center">
                <div className="flex items-center">
                    <h1 className="text-base md:text-2xl font-bold text-white tracking-tight print:text-slate-900 leading-none">MAPSTONE</h1>
                    {/* Mobile Property Name moved here for better space usage */}
                     <span className="md:hidden text-[10px] font-bold text-gold-500 uppercase tracking-wider max-w-[100px] truncate ml-2 pt-0.5 border-l border-slate-700 pl-2">
                        {selectedProperty}
                    </span>
                </div>
                <p className="hidden md:block text-xs text-gold-500 tracking-widest uppercase font-semibold print:text-gold-600">Holiday Homes Rental L.L.C</p>
              </div>
            </div>
            
            {/* Right Section */}
            <div className="flex items-center space-x-1.5 md:space-x-6">
                 {/* Desktop Property Indicator */}
                <div className="hidden md:flex items-center bg-slate-800 px-4 py-2 rounded-full border border-slate-700 print:bg-slate-100 print:border-slate-200">
                    <MapPin className="w-4 h-4 text-gold-500 mr-2" />
                    <span className="text-sm font-bold text-white print:text-slate-900">{selectedProperty}</span>
                </div>

              <button 
                onClick={handleExportDashboardPDF}
                disabled={isExporting}
                className={`flex items-center justify-center bg-slate-800 hover:bg-slate-700 text-gold-500 w-8 h-8 md:w-auto md:h-auto md:px-4 md:py-2 rounded-lg transition-colors border border-slate-700 print:hidden ${isExporting ? 'text-slate-400 cursor-wait' : ''}`}
                title="Download PDF Summary"
              >
                {isExporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                <span className="hidden md:inline text-sm font-bold ml-2">Export</span>
              </button>

              <div className="flex items-center space-x-3 print:hidden">
                {currentUser.isVip ? (
                  <div className="flex items-center justify-center bg-slate-800 border-2 border-gold-500 rounded-full px-2 py-1 md:px-4 md:py-1.5 shadow-[0_0_15px_rgba(212,175,55,0.3)] min-h-[32px] md:min-h-[40px]">
                     <span className="text-lg md:text-xl mr-1.5 md:mr-2 filter drop-shadow-md leading-none">👑</span>
                     <span className="text-[8px] md:text-[10px] font-bold text-gold-500 tracking-widest uppercase leading-tight text-shadow-sm text-center">MAPSTONE<br className="md:hidden" /> VIP CLIENT</span>
                  </div>
                ) : (
                  <div className="h-8 w-8 md:h-10 md:w-10 rounded-full border-2 border-gold-500 overflow-hidden bg-slate-800">
                    <img src={currentUser.avatarUrl} alt={currentUser.name} className="h-full w-full object-cover" />
                  </div>
                )}
              </div>
              <button 
                onClick={handleLogout}
                className="p-1 md:p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors print:hidden"
                title="Logout"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 md:py-8 space-y-6 md:space-y-8 print:py-4 print:space-y-4">
        
        {/* KPI Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 break-inside-avoid">
          <StatCard 
            title="Active Bookings" 
            value={stats.bookingsCount.toString()} 
            icon={<Key className="w-6 h-6" />} 
            subValue={`${selectedProperty} • ${selectedSource === 'ALL' ? 'All Sources' : selectedSource}`}
          />
          <StatCard 
            title="Net Payout" 
            value={formatCurrency(stats.netIncome)} 
            icon={<Wallet className="w-6 h-6" />} 
            trend={selectedSource === 'ALL' ? "+12.5% this month" : undefined}
          />
          <StatCard 
            title="Tourism Fees" 
            value={formatCurrency(stats.totalTourismFee)} 
            icon={<Building2 className="w-6 h-6" />} 
            subValue="Due to DET (Not in Payout)"
          />
          <StatCard 
            title="Total Booking Vol" 
            value={formatCurrency(stats.totalRevenue)} 
            icon={<TrendingUp className="w-6 h-6" />} 
            subValue="Gross Transaction Value"
          />
        </div>

        {/* 
           Print Layout Change: 
           In Browser: 2 Columns (Form + List) 
           In Print: Stacked. Form is hidden. Calendar is visible. List is full width.
        */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8 print:block print:space-y-8">
          
          {/* Left Column: Input Form (Hidden in Print) & Calendar (Visible in Print) */}
          <div className="space-y-6 md:space-y-8 print:space-y-0">
            {canManageBookings && (
              <div className="bg-blue-50 border border-blue-100 p-4 rounded-xl text-sm text-blue-800 flex items-center print:hidden">
                  <span className="font-bold mr-1">Note:</span> Adding a booking here automatically assigns it to <span className="font-bold mx-1 underline">{selectedProperty}</span>.
              </div>
            )}
            
            {/* Form is strictly hidden during print to save space */}
            <div className="print:hidden">
                {canManageBookings && (
                  <BookingForm 
                      key={selectedProperty} 
                      onAddBooking={handleAddBooking} 
                      initialProperty={selectedProperty} 
                      availableProperties={userProperties}
                  />
                )}
            </div>
            
            {/* Calendar should print, but maybe we want it full width in print or kept as is. 
                Since print:block is on parent, this div is just a block. 
                We might want to add a page break after calendar if it gets too long. 
            */}
            <div className="break-inside-avoid">
                 <CalendarView bookings={filteredBookings} />
            </div>
          </div>

          {/* Right Column: Booking List */}
          <div className="lg:col-span-2 print:w-full">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 md:mb-6 gap-4 print:mb-4">
              <h2 className="text-lg md:text-xl font-bold text-slate-800 flex items-center">
                <LayoutDashboard className="w-5 h-5 mr-2 text-gold-600" />
                Bookings: {selectedProperty}
              </h2>

              <div className="flex items-center bg-white border border-slate-200 rounded-lg px-3 py-2 md:py-1.5 shadow-sm focus-within:ring-2 focus-within:ring-gold-500/50 print:hidden">
                  <Filter className="w-4 h-4 text-slate-400 mr-2" />
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mr-2 hidden sm:inline">Source:</span>
                  <select 
                    value={selectedSource}
                    onChange={(e) => setSelectedSource(e.target.value)}
                    className="bg-transparent text-sm font-semibold text-slate-700 outline-none cursor-pointer min-w-[120px]"
                  >
                    <option value="ALL">All Sources</option>
                    {Object.values(BookingSource).map(source => (
                        <option key={source} value={source}>{source}</option>
                    ))}
                  </select>
              </div>
            </div>
            <BookingList bookings={filteredBookings} onDelete={handleDeleteBooking} readOnly={!canManageBookings} />
          </div>
        </div>

      </main>
      
      {/* Print Footer */}
      <div className="hidden print:block fixed bottom-0 left-0 w-full text-center p-4 text-xs text-slate-400 border-t border-slate-200 bg-white">
        Mapstone Holiday Homes Rental L.L.C • Confidential Financial Report • {selectedProperty} • {new Date().toLocaleDateString()}
      </div>
    </div>
  );
};

export default App;
