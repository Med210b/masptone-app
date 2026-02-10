
import React, { useState } from 'react';
import { Booking } from '../types';
import { calculateFinancials, formatCurrency, formatDate, PROPERTIES } from '../utils';
import { Trash2, Building, Calendar, FileText, Loader2, Download } from 'lucide-react';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';

interface BookingListProps {
  bookings: Booking[];
  onDelete: (id: string) => void;
  readOnly?: boolean;
}

export const BookingList: React.FC<BookingListProps> = ({ bookings, onDelete, readOnly = false }) => {
  const [generatingId, setGeneratingId] = useState<string | null>(null);

  const handleDownloadPDF = async (booking: Booking) => {
    setGeneratingId(booking.id);
    const financials = calculateFinancials(booking);

    try {
      // Create a container that is visible but z-indexed behind everything
      const container = document.createElement('div');
      container.style.position = 'absolute';
      container.style.top = '0';
      container.style.left = '0';
      container.style.width = '210mm'; // A4 Width
      container.style.minHeight = '297mm'; // A4 Height
      container.style.backgroundColor = '#ffffff';
      container.style.zIndex = '-50'; // Behind everything
      container.style.pointerEvents = 'none'; // Non-interactive
      document.body.appendChild(container);

      // PDF Content Template - Logo Removed
      container.innerHTML = `
        <div style="padding: 40px; font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; color: #0f172a;">
            <!-- Header -->
            <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 40px; border-bottom: 3px solid #D4AF37; padding-bottom: 20px;">
                <div style="display: flex; flex-direction: column;">
                    <h1 style="font-size: 20px; font-weight: 800; color: #0f172a; margin: 0; letter-spacing: -0.02em;">MAPSTONE</h1>
                    <p style="font-size: 9px; color: #B8860B; letter-spacing: 0.15em; text-transform: uppercase; font-weight: 700; margin: 2px 0 0 0;">Holiday Homes Rental L.L.C</p>
                </div>
                <div style="text-align: right;">
                    <h2 style="font-size: 28px; font-weight: 800; color: #cbd5e1; text-transform: uppercase; margin: 0; letter-spacing: 0.05em;">Statement</h2>
                    <p style="font-size: 12px; color: #64748b; margin: 8px 0 0 0; font-weight: 500;">Date: ${new Date().toLocaleDateString('en-GB')}</p>
                    <p style="font-size: 12px; color: #64748b; margin: 4px 0 0 0; font-weight: 500;">Ref: ${booking.id.toUpperCase()}</p>
                </div>
            </div>

            <!-- Content Grid -->
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 40px; margin-bottom: 40px;">
                <div>
                    <h3 style="font-size: 10px; font-weight: 700; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 12px;">Guest Details</h3>
                    <div style="background-color: #f8fafc; padding: 20px; border-radius: 6px; border: 1px solid #e2e8f0;">
                        <p style="font-size: 16px; font-weight: 700; color: #0f172a; margin: 0;">${booking.guestName}</p>
                        <p style="font-size: 13px; color: #64748b; margin: 4px 0 0 0;">Source: ${booking.source}</p>
                    </div>
                </div>
                <div>
                    <h3 style="font-size: 10px; font-weight: 700; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 12px;">Property Details</h3>
                    <div style="background-color: #f8fafc; padding: 20px; border-radius: 6px; border: 1px solid #e2e8f0;">
                        <p style="font-size: 16px; font-weight: 700; color: #0f172a; margin: 0;">${booking.propertyName}</p>
                        <p style="font-size: 13px; color: #64748b; margin: 4px 0 0 0;">${booking.rooms} Bedroom Unit</p>
                    </div>
                </div>
            </div>

            <!-- Dates Strip -->
            <div style="display: flex; align-items: center; justify-content: space-between; background-color: #0f172a; color: white; padding: 24px 32px; border-radius: 8px; margin-bottom: 40px;">
                <div style="text-align: center;">
                    <p style="font-size: 10px; color: #94a3b8; text-transform: uppercase; margin: 0; font-weight: 600; letter-spacing: 0.05em;">Check-In</p>
                    <p style="font-size: 18px; font-weight: 700; margin: 6px 0 0 0;">${formatDate(booking.checkIn)}</p>
                </div>
                <div style="height: 1px; background-color: #334155; flex-grow: 1; margin: 0 32px;"></div>
                 <div style="text-align: center;">
                    <p style="font-size: 11px; color: #D4AF37; text-transform: uppercase; margin: 0; font-weight: 700;">${financials.nights} Nights</p>
                </div>
                <div style="height: 1px; background-color: #334155; flex-grow: 1; margin: 0 32px;"></div>
                <div style="text-align: center;">
                    <p style="font-size: 10px; color: #94a3b8; text-transform: uppercase; margin: 0; font-weight: 600; letter-spacing: 0.05em;">Check-Out</p>
                    <p style="font-size: 18px; font-weight: 700; margin: 6px 0 0 0;">${formatDate(booking.checkOut)}</p>
                </div>
            </div>

            <!-- Financial Table -->
            <table style="width: 100%; border-collapse: collapse; margin-bottom: 40px;">
                <thead>
                    <tr style="border-bottom: 2px solid #e2e8f0;">
                        <th style="text-align: left; padding: 12px 0; font-size: 10px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em;">Description</th>
                        <th style="text-align: right; padding: 12px 0; font-size: 10px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em;">Amount</th>
                    </tr>
                </thead>
                <tbody style="font-size: 14px; color: #334155;">
                    <tr style="border-bottom: 1px solid #f1f5f9;">
                        <td style="padding: 16px 0;">Base Rental Amount</td>
                        <td style="padding: 16px 0; text-align: right; font-weight: 500;">${formatCurrency(booking.basePrice)}</td>
                    </tr>
                    <tr style="border-bottom: 1px solid #f1f5f9;">
                        <td style="padding: 16px 0;">VAT / Tax (${booking.taxRate}%)</td>
                        <td style="padding: 16px 0; text-align: right; font-weight: 500;">${formatCurrency(financials.taxAmount)}</td>
                    </tr>
                    <tr style="background-color: #f8fafc;">
                        <td style="padding: 16px 12px; font-weight: 700; color: #0f172a;">Booking Total Amount</td>
                        <td style="padding: 16px 12px; text-align: right; font-weight: 700; color: #0f172a;">${formatCurrency(financials.bookingTotal)}</td>
                    </tr>
                     <tr style="border-bottom: 1px solid #f1f5f9;">
                        <td style="padding: 16px 0; color: #64748b; font-style: italic;">
                            Tourism Dirham Fee (Separate)
                            <span style="font-size: 11px; color: #94a3b8; display: block; margin-top: 4px;">(10 AED x ${financials.nights} nights x ${booking.rooms} rooms)</span>
                        </td>
                        <td style="padding: 16px 0; text-align: right; font-weight: 500; color: #64748b;">${formatCurrency(financials.tourismFee)}</td>
                    </tr>
                </tbody>
            </table>

            <!-- Net Revenue Section -->
            <div style="background-color: #fffbeb; border: 1px solid #fcd34d; border-radius: 8px; padding: 24px; display: flex; justify-content: space-between; align-items: center; margin-bottom: 60px;">
                <div>
                    <p style="color: #92400e; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; font-size: 12px; margin: 0;">Net Revenue to Mapstone</p>
                    <p style="font-size: 11px; color: #b45309; margin: 4px 0 0 0;">Base - Commission (${formatCurrency(financials.commissionAmount)})</p>
                </div>
                <p style="font-size: 24px; font-weight: 800; color: #b45309; margin: 0;">${formatCurrency(financials.netRevenue)}</p>
            </div>

            <!-- Footer -->
            <div style="text-align: center; margin-top: auto; padding-top: 20px;">
                <div style="height: 1px; width: 100%; background-color: #e2e8f0; margin-bottom: 16px;"></div>
                <p style="font-size: 10px; color: #94a3b8; margin: 0;">Mapstone Holiday Homes Rental L.L.C • Dubai, UAE • Generated via Dashboard</p>
            </div>
        </div>
      `;

      // Wait a moment for the DOM to settle (helps with image loading)
      await new Promise(resolve => setTimeout(resolve, 100));

      const canvas = await html2canvas(container, {
        scale: 3, // Higher scale for better quality
        useCORS: true,
        backgroundColor: '#ffffff',
        logging: false,
        allowTaint: true
      });

      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgWidth = 210; 
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      const imgData = canvas.toDataURL('image/jpeg', 1.0);
      
      pdf.addImage(imgData, 'JPEG', 0, 0, imgWidth, imgHeight);
      pdf.save(`Mapstone_Statement_${booking.guestName.replace(/\s+/g, '_')}.pdf`);
      
      document.body.removeChild(container);
    } catch (error) {
      console.error("Error generating PDF:", error);
      alert("Could not generate PDF. Please try again.");
    } finally {
      setGeneratingId(null);
    }
  };

  if (bookings.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-12 text-center print:hidden">
        <Building className="w-12 h-12 text-slate-300 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-slate-900">No bookings yet</h3>
        <p className="text-slate-500">Add a booking to see the financial breakdown here.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {bookings.map((booking) => {
        const financials = calculateFinancials(booking);
        const property = PROPERTIES.find(p => p.name === booking.propertyName);
        const imageUrl = property ? property.imageUrl : null;
        const isGenerating = generatingId === booking.id;
        
        return (
          // break-inside-avoid ensures the card doesn't get split across pages
          <div key={booking.id} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-shadow break-inside-avoid print:shadow-none print:border print:border-slate-300">
            {/* Header Section */}
            <div className="bg-slate-50 px-4 md:px-6 py-4 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4 print:bg-slate-50 print:py-2">
              <div className="flex items-start gap-4">
                <div className="h-16 w-24 flex-shrink-0 overflow-hidden rounded-lg border border-slate-200 hidden sm:block print:hidden">
                  {imageUrl ? (
                    <img src={imageUrl} alt={booking.propertyName} className="h-full w-full object-cover" />
                  ) : (
                    <div className="h-full w-full bg-white flex items-center justify-center text-gold-600">
                         <Building className="w-6 h-6" />
                    </div>
                  )}
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 text-lg leading-tight">{booking.propertyName}</h3>
                  <div className="flex flex-wrap items-center text-sm text-slate-500 gap-x-3 gap-y-1 mt-1">
                    <span className="flex items-center whitespace-nowrap"><Calendar className="w-3 h-3 mr-1" /> {formatDate(booking.checkIn)} - {formatDate(booking.checkOut)}</span>
                    <span className="hidden md:inline w-1 h-1 bg-slate-300 rounded-full"></span>
                    <span className="whitespace-nowrap">{financials.nights} Nights</span>
                    <span className="hidden md:inline w-1 h-1 bg-slate-300 rounded-full"></span>
                    <span className="text-slate-600 font-medium block w-full md:w-auto mt-1 md:mt-0">{booking.guestName}</span>
                  </div>
                </div>
              </div>
              
              {/* Action Buttons: Stacked/Row on mobile */}
              <div className="flex items-center justify-between md:justify-end gap-3 print:hidden border-t md:border-t-0 pt-3 md:pt-0 border-slate-200 mt-1 md:mt-0">
                 <span className="px-3 py-1 bg-slate-200 text-slate-700 text-xs font-bold rounded-full uppercase tracking-wide">
                  {booking.source}
                </span>
                
                <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleDownloadPDF(booking)}
                      disabled={isGenerating || !!generatingId}
                      className={`flex items-center justify-center p-2.5 md:px-3 md:py-2 rounded-lg transition-colors text-xs font-bold ${isGenerating ? 'bg-blue-50 text-blue-400 cursor-wait' : 'text-blue-600 bg-blue-50 hover:bg-blue-100'}`}
                      title="Download Statement as PDF"
                    >
                      {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4 md:mr-1" />}
                      <span className="hidden md:inline">PDF Report</span>
                    </button>

                    {!readOnly && (
                      <button
                        onClick={() => onDelete(booking.id)}
                        className="p-2.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete Booking"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                </div>
              </div>
            </div>

            {/* Financial Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-slate-100 print:divide-slate-200">
              <div className="p-4 text-center print:py-2">
                <p className="text-xs text-slate-400 uppercase tracking-wider font-medium print:text-slate-500">Booking Amount</p>
                <p className="text-lg font-semibold text-slate-700 print:text-slate-900">{formatCurrency(financials.bookingTotal)}</p>
                <p className="text-[10px] text-slate-400 mt-1">Matched with Platform</p>
              </div>
              <div className="p-4 text-center bg-slate-50/50 print:bg-transparent print:py-2">
                <p className="text-xs text-slate-500 uppercase tracking-wider font-bold">Tourism Fee (Due)</p>
                <p className="text-lg font-semibold text-slate-600 print:text-slate-900">{formatCurrency(financials.tourismFee)}</p>
                <p className="text-[10px] text-slate-400 mt-1">10 AED/night (Not incl. in Total)</p>
              </div>
              <div className="p-4 text-center print:py-2">
                 <p className="text-xs text-slate-400 uppercase tracking-wider font-medium print:text-slate-500">Commission</p>
                 <p className="text-lg font-semibold text-red-400">-{formatCurrency(financials.commissionAmount)}</p>
                 <p className="text-[10px] text-slate-400 mt-1">Platform Charges</p>
              </div>
              <div className="p-4 text-center bg-gold-50/30 print:bg-transparent print:py-2">
                <p className="text-xs text-gold-700 uppercase tracking-wider font-bold print:text-black">Net Payout</p>
                <p className="text-xl font-bold text-gold-600 print:text-black">{formatCurrency(financials.netRevenue)}</p>
                <p className="text-[10px] text-slate-400 mt-1">To Mapstone</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
