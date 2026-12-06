import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { MapPin, Navigation, X, Shield, Phone, Car, RefreshCw } from 'lucide-react';

export const LiveMapModal: React.FC = () => {
  const { mapPayload, closeMapModal } = useApp();
  const { isOpen, vehicle, driver } = mapPayload;
  const [isSimulatingMove, setIsSimulatingMove] = useState(true);
  const [lat, setLat] = useState(vehicle?.currentLat || 19.0760);
  const [lng, setLng] = useState(vehicle?.currentLng || 72.8777);

  useEffect(() => {
    if (vehicle?.currentLat && vehicle?.currentLng) {
      setLat(vehicle.currentLat);
      setLng(vehicle.currentLng);
    }
  }, [vehicle]);

  useEffect(() => {
    if (!isOpen || !isSimulatingMove) return;
    const interval = setInterval(() => {
      setLat(prev => prev + (Math.random() - 0.5) * 0.002);
      setLng(prev => prev + (Math.random() - 0.5) * 0.002);
    }, 3000);
    return () => clearInterval(interval);
  }, [isOpen, isSimulatingMove]);

  if (!isOpen || !vehicle) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col">
        {/* Header */}
        <div className="bg-blue-600 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/10 rounded-lg">
              <Navigation className="w-5 h-5 text-white animate-pulse" />
            </div>
            <div>
              <h3 className="font-semibold text-lg">Live Fleet GPS Tracking</h3>
              <p className="text-xs text-blue-100">
                {vehicle.vehicleName} ({vehicle.registrationNumber})
              </p>
            </div>
          </div>
          <button onClick={closeMapModal} className="p-1 hover:bg-white/20 rounded-lg transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Interactive Map Simulation Screen */}
        <div className="relative h-80 bg-slate-100 dark:bg-slate-950 flex items-center justify-center overflow-hidden border-b border-slate-200 dark:border-slate-800">
          {/* Grid pattern background simulating map tiles */}
          <div className="absolute inset-0 opacity-15 dark:opacity-20 bg-[radial-gradient(#3b82f6_1px,transparent_1px)] [background-size:24px_24px]"></div>

          {/* Simulated Map Center marker */}
          <div className="absolute z-10 flex flex-col items-center animate-bounce">
            <div className="bg-blue-600 text-white px-3 py-1 rounded-full shadow-lg text-xs font-semibold flex items-center gap-1.5 mb-2">
              <Car className="w-3.5 h-3.5" />
              <span>{vehicle.registrationNumber}</span>
            </div>
            <div className="w-10 h-10 bg-blue-500/30 rounded-full flex items-center justify-center animate-ping absolute top-6"></div>
            <div className="w-6 h-6 bg-blue-600 rounded-full border-2 border-white shadow-md flex items-center justify-center">
              <MapPin className="w-3.5 h-3.5 text-white" />
            </div>
          </div>

          {/* Map Overlay Badge */}
          <div className="absolute bottom-4 left-4 bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm px-4 py-2 rounded-xl shadow-md border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="font-medium">GPS Live Signal Active</span>
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              Lat: {lat.toFixed(4)}, Lng: {lng.toFixed(4)}
            </div>
          </div>

          {/* Map Controls */}
          <div className="absolute top-4 right-4 flex items-center gap-2">
            <button
              onClick={() => setIsSimulatingMove(!isSimulatingMove)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium flex items-center gap-1.5 shadow-md transition-all ${
                isSimulatingMove 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700'
              }`}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSimulatingMove ? 'animate-spin' : ''}`} />
              {isSimulatingMove ? 'Live Tracking On' : 'Paused'}
            </button>
          </div>
        </div>

        {/* Driver & Vehicle Info Footer */}
        <div className="p-6 bg-white dark:bg-slate-900 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
            <div className="p-2.5 bg-blue-50 dark:bg-blue-900/30 rounded-lg text-blue-600 dark:text-blue-400">
              <Car className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Assigned Vehicle</div>
              <div className="font-semibold text-slate-800 dark:text-slate-100 text-sm">{vehicle.vehicleName}</div>
              <div className="text-xs text-slate-600 dark:text-slate-400">{vehicle.model} • {vehicle.fuelType}</div>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
            <div className="p-2.5 bg-emerald-50 dark:bg-emerald-900/30 rounded-lg text-emerald-600 dark:text-emerald-400">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Assigned Driver</div>
              <div className="font-semibold text-slate-800 dark:text-slate-100 text-sm">
                {driver?.driverName || 'Ramesh Kumar (Default)'}
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                <Phone className="w-3 h-3" />
                <span>{driver?.mobileNumber || '+91 98111 22334'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
