import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Vehicle } from '../types';
import { VehicleVisual } from './VehicleVisual';
import { 
  Car, Search, Plus, Edit3, Trash2, Navigation, Fuel, Users, Calendar, XCircle, Eye 
} from 'lucide-react';

export const VehicleList: React.FC = () => {
  const { vehicles, bookings, drivers, addVehicle, updateVehicle, deleteVehicle, openMapModal, settings } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);
  const [selectedCar, setSelectedCar] = useState<Vehicle | null>(null);

  const [formData, setFormData] = useState({
    vehicleName: '',
    registrationNumber: '',
    model: '',
    category: 'SUV' as 'SUV' | 'Sedan' | 'Hatchback' | 'Luxury' | 'Tempo Traveller',
    vehicleImage: '',
    seatingCapacity: 7,
    fuelType: 'Diesel' as 'Diesel' | 'Petrol' | 'CNG' | 'EV',
    insuranceExpiry: '2026-12-31',
    fitnessExpiry: '2027-06-30',
    permitExpiry: '2028-01-15',
    availabilityStatus: 'Available' as 'Available' | 'On Trip' | 'In Maintenance'
  });

  const handleOpenCreate = () => {
    setEditingVehicle(null);
    setFormData({
      vehicleName: '',
      registrationNumber: '',
      model: '',
      category: 'SUV',
      vehicleImage: '',
      seatingCapacity: 7,
      fuelType: 'Diesel',
      insuranceExpiry: '2026-12-31',
      fitnessExpiry: '2027-06-30',
      permitExpiry: '2028-01-15',
      availabilityStatus: 'Available'
    });
    setShowModal(true);
  };

  const handleOpenEdit = (v: Vehicle) => {
    setEditingVehicle(v);
    setFormData({
      vehicleName: v.vehicleName,
      registrationNumber: v.registrationNumber,
      model: v.model,
      category: v.category,
      vehicleImage: v.vehicleImage,
      seatingCapacity: v.seatingCapacity,
      fuelType: v.fuelType,
      insuranceExpiry: v.insuranceExpiry,
      fitnessExpiry: v.fitnessExpiry,
      permitExpiry: v.permitExpiry,
      availabilityStatus: v.availabilityStatus
    });
    setShowModal(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingVehicle) {
      updateVehicle(editingVehicle.id, formData);
    } else {
      addVehicle(formData);
    }
    setShowModal(false);
  };

  const filteredVehicles = vehicles.filter(v =>
    v.vehicleName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    v.registrationNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    v.model.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50 dark:bg-slate-950 p-4 md:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-xs border border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">Car Details &amp; Fleet Management</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Manage car specifications, document expiry reminders, trip history, and live GPS tracking</p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl shadow-md shadow-blue-600/25 transition-all text-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Add Car</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-center gap-4">
        <div className="relative w-full">
          <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search vehicle by name, model or registration number..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Vehicle Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
        {filteredVehicles.map(vehicle => {
          const vehBookings = bookings.filter(b => b.vehicleId === vehicle.id);

          return (
            <div key={vehicle.id} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden flex flex-col justify-between">
              <div>
                {/* Vehicle Image header */}
                <div className="relative h-48 w-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <VehicleVisual
                    imageUrl={vehicle.vehicleImage}
                    category={vehicle.category}
                    name={vehicle.vehicleName}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent"></div>
                  
                  <div className="absolute top-4 right-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      vehicle.availabilityStatus === 'Available' ? 'bg-emerald-500 text-white' :
                      vehicle.availabilityStatus === 'On Trip' ? 'bg-blue-500 text-white' :
                      'bg-amber-500 text-white'
                    }`}>
                      {vehicle.availabilityStatus}
                    </span>
                  </div>

                  <div className="absolute bottom-4 left-4 right-4 text-white">
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold text-lg">{vehicle.vehicleName}</h3>
                      <span className="font-mono text-xs px-2 py-1 bg-white/20 backdrop-blur-sm rounded-lg">
                        {vehicle.registrationNumber}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 mt-0.5">{vehicle.model} • {vehicle.category}</p>
                  </div>
                </div>

                {/* Details Body */}
                <div className="p-6 space-y-4">
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="p-2.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl">
                      <div className="text-[10px] text-slate-400">Seating</div>
                      <div className="font-bold text-sm text-slate-800 dark:text-slate-100 flex items-center justify-center gap-1 mt-0.5">
                        <Users className="w-3.5 h-3.5 text-blue-600" />
                        <span>{vehicle.seatingCapacity} Seater</span>
                      </div>
                    </div>
                    <div className="p-2.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl">
                      <div className="text-[10px] text-slate-400">Fuel</div>
                      <div className="font-bold text-sm text-slate-800 dark:text-slate-100 flex items-center justify-center gap-1 mt-0.5">
                        <Fuel className="w-3.5 h-3.5 text-emerald-600" />
                        <span>{vehicle.fuelType}</span>
                      </div>
                    </div>
                    <div className="p-2.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl">
                      <div className="text-[10px] text-slate-400">Total Trips</div>
                      <div className="font-bold text-sm text-slate-800 dark:text-slate-100 flex items-center justify-center gap-1 mt-0.5">
                        <Calendar className="w-3.5 h-3.5 text-purple-600" />
                        <span>{vehBookings.length}</span>
                      </div>
                    </div>
                  </div>

                  {/* Document Expiry Warnings */}
                  <div className="text-xs space-y-1.5 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
                    <div className="flex justify-between text-slate-600 dark:text-slate-400">
                      <span>Insurance Expiry:</span>
                      <span className="font-mono font-medium text-slate-800 dark:text-slate-200">{vehicle.insuranceExpiry}</span>
                    </div>
                    <div className="flex justify-between text-slate-600 dark:text-slate-400">
                      <span>Fitness Expiry:</span>
                      <span className="font-mono font-medium text-slate-800 dark:text-slate-200">{vehicle.fitnessExpiry}</span>
                    </div>
                    <div className="flex justify-between text-slate-600 dark:text-slate-400">
                      <span>Permit Expiry:</span>
                      <span className="font-mono font-medium text-slate-800 dark:text-slate-200">{vehicle.permitExpiry}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer Actions */}
              <div className="px-6 py-4 bg-slate-50 dark:bg-slate-900/60 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => openMapModal(vehicle)}
                    className="flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-medium shadow-xs transition-all"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    <span>Live GPS</span>
                  </button>
                  <button
                    onClick={() => setSelectedCar(vehicle)}
                    className="flex items-center gap-1.5 px-3.5 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-medium transition-all"
                  >
                    <Eye className="w-3.5 h-3.5 text-blue-600" />
                    <span>Car Details</span>
                  </button>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleOpenEdit(vehicle)}
                    className="p-2 text-slate-500 hover:text-blue-600 transition-colors"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      if (confirm(`Delete vehicle ${vehicle.vehicleName}?`)) deleteVehicle(vehicle.id);
                    }}
                    className="p-2 text-slate-500 hover:text-rose-600 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Create / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="bg-blue-600 text-white px-6 py-4 flex items-center justify-between">
              <h3 className="font-bold text-lg">{editingVehicle ? 'Edit Vehicle' : 'Add New Vehicle'}</h3>
              <button onClick={() => setShowModal(false)} className="p-1 hover:bg-white/20 rounded-lg">
                <XCircle className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Vehicle Name</label>
                  <input
                    type="text"
                    required
                    value={formData.vehicleName}
                    onChange={e => setFormData({...formData, vehicleName: e.target.value})}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Registration Number</label>
                  <input
                    type="text"
                    required
                    value={formData.registrationNumber}
                    onChange={e => setFormData({...formData, registrationNumber: e.target.value})}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Model</label>
                  <input
                    type="text"
                    required
                    value={formData.model}
                    onChange={e => setFormData({...formData, model: e.target.value})}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Category</label>
                  <select
                    value={formData.category}
                    onChange={e => setFormData({...formData, category: e.target.value as any})}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100"
                  >
                    <option value="SUV">SUV</option>
                    <option value="Sedan">Sedan</option>
                    <option value="Hatchback">Hatchback</option>
                    <option value="Luxury">Luxury</option>
                    <option value="Tempo Traveller">Tempo Traveller</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Fuel Type</label>
                  <select
                    value={formData.fuelType}
                    onChange={e => setFormData({...formData, fuelType: e.target.value as any})}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100"
                  >
                    <option value="Diesel">Diesel</option>
                    <option value="Petrol">Petrol</option>
                    <option value="CNG">CNG</option>
                    <option value="EV">EV</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Seating Capacity</label>
                  <input
                    type="number"
                    required
                    value={formData.seatingCapacity}
                    onChange={e => setFormData({...formData, seatingCapacity: Number(e.target.value)})}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Availability</label>
                  <select
                    value={formData.availabilityStatus}
                    onChange={e => setFormData({...formData, availabilityStatus: e.target.value as any})}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100"
                  >
                    <option value="Available">Available</option>
                    <option value="On Trip">On Trip</option>
                    <option value="In Maintenance">In Maintenance</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Car Photo (URL or Upload)</label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="/assets/cars/innova_crysta.jpg or image URL"
                    value={formData.vehicleImage}
                    onChange={e => setFormData({...formData, vehicleImage: e.target.value})}
                    className="flex-1 p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100"
                  />
                  <label className="px-3 py-2.5 bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800 rounded-xl text-xs font-semibold cursor-pointer hover:bg-blue-100 shrink-0">
                    Upload
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={e => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onload = () => {
                          if (typeof reader.result === 'string') {
                            setFormData(prev => ({ ...prev, vehicleImage: reader.result as string }));
                          }
                        };
                        reader.readAsDataURL(file);
                      }}
                    />
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Insurance Expiry</label>
                  <input
                    type="date"
                    required
                    value={formData.insuranceExpiry}
                    onChange={e => setFormData({...formData, insuranceExpiry: e.target.value})}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Fitness Expiry</label>
                  <input
                    type="date"
                    required
                    value={formData.fitnessExpiry}
                    onChange={e => setFormData({...formData, fitnessExpiry: e.target.value})}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Permit Expiry</label>
                  <input
                    type="date"
                    required
                    value={formData.permitExpiry}
                    onChange={e => setFormData({...formData, permitExpiry: e.target.value})}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-sm text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium text-sm shadow-md"
                >
                  {editingVehicle ? 'Update Vehicle' : 'Save Vehicle'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Car Details & Trip History Modal */}
      {selectedCar && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="bg-blue-600 text-white px-6 py-4 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-lg">{selectedCar.vehicleName}</h3>
                <p className="text-xs text-blue-100 font-mono">
                  {selectedCar.registrationNumber} · {selectedCar.model} · {selectedCar.category}
                </p>
              </div>
              <button onClick={() => setSelectedCar(null)} className="p-1 hover:bg-white/20 rounded-lg">
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
              <div className="h-44 w-full rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800">
                <VehicleVisual
                  imageUrl={selectedCar.vehicleImage}
                  category={selectedCar.category}
                  name={selectedCar.vehicleName}
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                  <div className="text-slate-400">Seating</div>
                  <div className="font-bold text-slate-900 dark:text-slate-100 mt-0.5">{selectedCar.seatingCapacity} Seater</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                  <div className="text-slate-400">Fuel Type</div>
                  <div className="font-bold text-slate-900 dark:text-slate-100 mt-0.5">{selectedCar.fuelType}</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                  <div className="text-slate-400">Status</div>
                  <div className="font-bold text-blue-600 dark:text-blue-400 mt-0.5">{selectedCar.availabilityStatus}</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                  <div className="text-slate-400">Insurance Exp.</div>
                  <div className="font-mono font-bold text-slate-900 dark:text-slate-100 mt-0.5">{selectedCar.insuranceExpiry}</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 flex justify-between">
                  <span className="text-slate-500">Fitness Expiry</span>
                  <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">{selectedCar.fitnessExpiry}</span>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 flex justify-between">
                  <span className="text-slate-500">Permit Expiry</span>
                  <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">{selectedCar.permitExpiry}</span>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
                  Booking &amp; Trip History ({bookings.filter(b => b.vehicleId === selectedCar.id).length})
                </h4>
                <div className="space-y-2 max-h-56 overflow-y-auto">
                  {bookings.filter(b => b.vehicleId === selectedCar.id).length === 0 ? (
                    <div className="p-4 text-center text-xs text-slate-500 bg-slate-50 dark:bg-slate-800/40 rounded-xl">
                      No trips recorded for this car yet.
                    </div>
                  ) : (
                    bookings
                      .filter(b => b.vehicleId === selectedCar.id)
                      .map(b => {
                        const drv = drivers.find(d => d.id === b.driverId);
                        return (
                          <div
                            key={b.id}
                            className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3 text-xs"
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="font-mono font-bold text-blue-600">{b.id}</span>
                                <span className="text-slate-400">· {b.travelDate}</span>
                                <span className="px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 text-[10px] font-semibold">
                                  {b.bookingStatus}
                                </span>
                              </div>
                              <div className="text-slate-700 dark:text-slate-300 truncate mt-0.5">
                                {b.pickupAddress} → {b.dropAddress}
                              </div>
                              <div className="text-slate-400 mt-0.5">
                                Driver: {drv?.driverName || 'Unassigned'} · {b.totalKilometres} km
                              </div>
                            </div>
                            <div className="text-right shrink-0">
                              <div className="font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                                {settings.currency}{b.bookingAmount.toLocaleString('en-IN')}
                              </div>
                              <div className="text-[11px] text-slate-400">{b.tripType}</div>
                            </div>
                          </div>
                        );
                      })
                  )}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  onClick={() => {
                    const car = selectedCar;
                    setSelectedCar(null);
                    openMapModal(car);
                  }}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>Open Live GPS</span>
                </button>
                <button
                  onClick={() => setSelectedCar(null)}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-semibold"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
