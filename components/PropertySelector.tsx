
import React from 'react';
import { PROPERTIES } from '../utils';
import { Building2, MapPin, ChevronRight } from 'lucide-react';

interface PropertySelectorProps {
  onSelect: (propertyName: string) => void;
  user: { name: string; allowedProperties?: string[] };
}

export const PropertySelector: React.FC<PropertySelectorProps> = ({ onSelect, user }) => {
  // Filter properties if the user has specific allowed properties
  const visibleProperties = user.allowedProperties 
    ? PROPERTIES.filter(p => user.allowedProperties?.includes(p.name))
    : PROPERTIES;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <div className="bg-slate-900 text-white py-12 px-4 text-center">
        <div className="flex justify-center mb-6">
          <div className="bg-gold-500 p-3 rounded-xl shadow-lg shadow-gold-500/20">
            <Building2 className="h-10 w-10 text-slate-900" />
          </div>
        </div>
        <h1 className="text-3xl font-bold mb-2">Welcome, {user.name}</h1>
        <p className="text-slate-400 text-lg">Select a property to manage</p>
      </div>

      {/* Grid */}
      <div className="flex-grow max-w-5xl mx-auto w-full px-4 -mt-8 pb-12">
        <div className={`grid grid-cols-1 ${visibleProperties.length === 1 ? 'max-w-md mx-auto' : 'md:grid-cols-2'} gap-6`}>
          {visibleProperties.map((property) => (
            <button
              key={property.name}
              onClick={() => onSelect(property.name)}
              className="group bg-white rounded-2xl shadow-xl shadow-slate-200/50 overflow-hidden border border-slate-100 hover:border-gold-400 transition-all duration-300 hover:translate-y-[-4px] text-left flex flex-col h-full"
            >
              <div className="h-48 md:h-56 w-full overflow-hidden relative">
                <div className="absolute inset-0 bg-slate-900/10 group-hover:bg-transparent transition-colors z-10"></div>
                <img 
                  src={property.imageUrl} 
                  alt={property.name} 
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute top-4 left-4 z-20 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-slate-900 uppercase tracking-wider shadow-sm">
                  Premium
                </div>
              </div>
              <div className="p-6 flex-grow flex flex-col justify-between">
                <div>
                  <h3 className="text-xl md:text-2xl font-bold text-slate-900 mb-2 group-hover:text-gold-600 transition-colors">
                    {property.name}
                  </h3>
                  <div className="flex items-center text-slate-500 text-sm md:text-base mb-6">
                    <MapPin className="w-4 h-4 mr-1.5 text-gold-500 flex-shrink-0" />
                    {property.location}
                  </div>
                </div>
                <div className="flex items-center text-gold-600 font-bold text-sm md:text-base group-hover:translate-x-2 transition-transform">
                  Manage Dashboard <ChevronRight className="w-5 h-5 ml-1" />
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="text-center py-8 px-6 text-sm text-slate-500 font-medium border-t border-slate-200 bg-white">
        Mapstone Holiday Homes Rental L.L.C • Secure Property Management System
      </div>
    </div>
  );
};
