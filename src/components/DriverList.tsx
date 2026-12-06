import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Driver } from '../types';
import { 
  Shield, Search, Plus, Phone, MessageSquare, Edit3, Trash2, Calendar, DollarSign, XCircle, Award 
} from 'lucide-react';

export const DriverList: React.FC = () => {
  const { drivers, bookings, addDriver, updateDriver, deleteDriver, settings } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingDriver, setEditingDriver] = useState<Driver | null>(null);
  const [historyModalDriver, setHistoryModalDriver] = useState<Driver | null>(null);

  const [formData, setFormData] = useState({
    driverName: '',
    mobileNumber: '',
    whatsappNumber: '',
    address: '',
    drivingLicenceNumber: '',
    licenceExpiry: '',
    salaryOrDailyPayment: 850,
    joiningDate: new Date().toISOString().split('T')[0],
    availabilityStatus: 'Available' as 'Available' | 'On Trip' | 'Off Duty',
    notes: ''
  });

  const handleOpenCreate = () => {
    setEditingDriver(null);
    setFormData({
      driverName: '',
      mobileNumber: '',
      whatsappNumber: '',
      address: '',
      drivingLicenceNumber: '',
      licenceExpiry: '2029-12-31',
      salaryOrDailyPayment: 850,
      joiningDate: new Date().toISOString().split('T')[0],
      availabilityStatus: 'Available',
      notes: ''
    });
    setShowModal(true);
  };

  const handleOpenEdit = (d: Driver) => {
    setEditingDriver(d);
    setFormData({
      driverName: d.driverName,
      mobileNumber: d.mobileNumber,
      whatsappNumber: d.whatsappNumber,
      address: d.address,
      drivingLicenceNumber: d.drivingLicenceNumber,
      licenceExpiry: d.licenceExpiry,
      salaryOrDailyPayment: d.salaryOrDailyPayment,
      joiningDate: d.joiningDate,
      availabilityStatus: d.availabilityStatus,
      notes: d.notes || ''
    });
    setShowModal(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingDriver) {
      updateDriver(editingDriver.id, formData);
    } else {
      addDriver(formData);
    }
    setShowModal(false);
  };

  const filteredDrivers = drivers.filter(d => 
    d.driverName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.mobileNumber.includes(searchTerm) ||
    d.drivingLicenceNumber.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50 dark:bg-slate-950 p-4 md:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-xs border border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">Driver Management</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Manage driver licenses, availability status, salary and trip assignments</p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl shadow-md shadow-blue-600/25 transition-all text-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Add Driver</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-center gap-4">
        <div className="relative w-full">
          <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search driver by name, mobile, or licence number..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Driver Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredDrivers.map(driver => {
          const drvBookings = bookings.filter(b => b.driverId === driver.id);

          return (
            <div key={driver.id} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs p-6 space-y-4 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-purple-50 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 font-bold flex items-center justify-center text-lg">
                      {driver.driverName.charAt(0)}
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base">{driver.driverName}</h3>
                      <p className="text-xs text-slate-400 font-mono">{driver.id}</p>
                    </div>
                  </div>

                  <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                    driver.availabilityStatus === 'Available' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400' :
                    driver.availabilityStatus === 'On Trip' ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400' :
                    'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}>
                    {driver.availabilityStatus}
                  </span>
                </div>

                <div className="space-y-2 text-xs text-slate-600 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    <span>{driver.mobileNumber}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Award className="w-3.5 h-3.5 text-slate-400" />
                    <span>Licence: {driver.drivingLicenceNumber} (Exp: {driver.licenceExpiry})</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-3.5 h-3.5 text-slate-400" />
                    <span>Daily Wage / Salary: {settings.currency}{driver.salaryOrDailyPayment}</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <a
                    href={`tel:${driver.mobileNumber}`}
                    className="p-2 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 hover:bg-blue-100 rounded-xl transition-colors"
                  >
                    <Phone className="w-4 h-4" />
                  </a>
                  <a
                    href={`https://wa.me/${driver.whatsappNumber.replace(/[^0-9+]/g, '')}`}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100 rounded-xl transition-colors"
                  >
                    <MessageSquare className="w-4 h-4" />
                  </a>
                  <button
                    onClick={() => setHistoryModalDriver(driver)}
                    className="p-2 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 rounded-xl transition-colors text-xs font-medium px-3"
                  >
                    Trips ({drvBookings.length})
                  </button>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleOpenEdit(driver)}
                    className="p-2 text-slate-500 hover:text-blue-600 transition-colors"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      if (confirm(`Delete driver ${driver.driverName}?`)) deleteDriver(driver.id);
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
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="bg-blue-600 text-white px-6 py-4 flex items-center justify-between">
              <h3 className="font-bold text-lg">{editingDriver ? 'Edit Driver' : 'Add New Driver'}</h3>
              <button onClick={() => setShowModal(false)} className="p-1 hover:bg-white/20 rounded-lg">
                <XCircle className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Driver Name</label>
                <input
                  type="text"
                  required
                  value={formData.driverName}
                  onChange={e => setFormData({...formData, driverName: e.target.value})}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Mobile Number</label>
                  <input
                    type="text"
                    required
                    value={formData.mobileNumber}
                    onChange={e => setFormData({...formData, mobileNumber: e.target.value})}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">WhatsApp Number</label>
                  <input
                    type="text"
                    required
                    value={formData.whatsappNumber}
                    onChange={e => setFormData({...formData, whatsappNumber: e.target.value})}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Address</label>
                <input
                  type="text"
                  required
                  value={formData.address}
                  onChange={e => setFormData({...formData, address: e.target.value})}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Licence Number</label>
                  <input
                    type="text"
                    required
                    value={formData.drivingLicenceNumber}
                    onChange={e => setFormData({...formData, drivingLicenceNumber: e.target.value})}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Licence Expiry</label>
                  <input
                    type="date"
                    required
                    value={formData.licenceExpiry}
                    onChange={e => setFormData({...formData, licenceExpiry: e.target.value})}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Daily Wage / Salary (₹)</label>
                  <input
                    type="number"
                    required
                    value={formData.salaryOrDailyPayment}
                    onChange={e => setFormData({...formData, salaryOrDailyPayment: Number(e.target.value)})}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Availability Status</label>
                  <select
                    value={formData.availabilityStatus}
                    onChange={e => setFormData({...formData, availabilityStatus: e.target.value as any})}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100"
                  >
                    <option value="Available">Available</option>
                    <option value="On Trip">On Trip</option>
                    <option value="Off Duty">Off Duty</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Notes</label>
                <textarea
                  rows={2}
                  value={formData.notes}
                  onChange={e => setFormData({...formData, notes: e.target.value})}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100"
                />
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
                  {editingDriver ? 'Update Driver' : 'Save Driver'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Driver History Modal */}
      {historyModalDriver && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col">
            <div className="bg-purple-600 text-white px-6 py-4 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-lg">Trip History: {historyModalDriver.driverName}</h3>
                <p className="text-xs text-purple-100">Licence: {historyModalDriver.drivingLicenceNumber}</p>
              </div>
              <button onClick={() => setHistoryModalDriver(null)} className="p-1 hover:bg-white/20 rounded-lg">
                <XCircle className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
              {bookings.filter(b => b.driverId === historyModalDriver.id).length === 0 ? (
                <div className="text-center py-8 text-slate-500">No trips assigned to this driver yet.</div>
              ) : (
                bookings.filter(b => b.driverId === historyModalDriver.id).map(b => (
                  <div key={b.id} className="p-4 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-purple-600">{b.id}</span>
                        <span className="text-xs text-slate-500">{b.travelDate}</span>
                      </div>
                      <div className="text-xs text-slate-700 dark:text-slate-300 mt-1">
                        {b.pickupAddress} ➔ {b.dropAddress} ({b.tripType})
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-slate-900 dark:text-slate-100">{settings.currency}{b.bookingAmount}</div>
                      <div className="text-xs text-emerald-600 font-medium">{b.bookingStatus}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
