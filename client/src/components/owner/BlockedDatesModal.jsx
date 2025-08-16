import React, { useState, useEffect } from 'react';
import { assets } from '../../assets/assets';
import { useAppContext } from '../../context/AppContext';
import toast from 'react-hot-toast';

const BlockedDatesModal = ({ isOpen, onClose, car, onUpdate }) => {
  const { axios } = useAppContext();
  const [blockedDates, setBlockedDates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    startDate: '',
    endDate: '',
    reason: ''
  });

  // Fetch blocked dates when modal opens
  useEffect(() => {
    if (isOpen && car) {
      fetchBlockedDates();
    }
  }, [isOpen, car]);

  const fetchBlockedDates = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get(`/api/owner/blocked-dates/${car._id}`);
      
      if (data.success) {
        setBlockedDates(data.blockedDates);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await axios.post('/api/owner/add-blocked-dates', {
        carId: car._id,
        ...formData
      });
      
      if (data.success) {
        toast.success(data.message);
        setFormData({ startDate: '', endDate: '', reason: '' });
        fetchBlockedDates();
        onUpdate(); // Refresh the parent component
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    }
  };

  const removeBlockedDate = async (blockedDateId) => {
    try {
      const { data } = await axios.post('/api/owner/remove-blocked-dates', {
        carId: car._id,
        blockedDateId
      });
      
      if (data.success) {
        toast.success(data.message);
        fetchBlockedDates();
        onUpdate(); // Refresh the parent component
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-primary bg-opacity-20 flex items-center justify-center z-50 backdrop-blur-sm">
      <div className="bg-white rounded-lg max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto shadow-2xl transform transition-all duration-300 scale-100">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-borderColor">
          <h2 className="text-xl font-semibold">
            Manage Blocked Dates - {car?.brand} {car?.model}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full"
          >
            <img src={assets.close_icon} alt="Close" className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Add New Blocked Date Form */}
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <h3 className="text-lg font-medium mb-4">Add New Blocked Period</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="startDate" className="block text-sm font-medium text-gray-700 mb-1">
                    Start Date
                  </label>
                  <input
                    type="date"
                    id="startDate"
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full border border-borderColor px-3 py-2 rounded-lg"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="endDate" className="block text-sm font-medium text-gray-700 mb-1">
                    End Date
                  </label>
                  <input
                    type="date"
                    id="endDate"
                    value={formData.endDate}
                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                    min={formData.startDate || new Date().toISOString().split('T')[0]}
                    className="w-full border border-borderColor px-3 py-2 rounded-lg"
                    required
                  />
                </div>
              </div>
              <div>
                <label htmlFor="reason" className="block text-sm font-medium text-gray-700 mb-1">
                  Reason (Optional)
                </label>
                <input
                  type="text"
                  id="reason"
                  value={formData.reason}
                  onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                  placeholder="e.g., Maintenance, Personal use"
                  className="w-full border border-borderColor px-3 py-2 rounded-lg"
                />
              </div>
              <button
                type="submit"
                className="bg-primary hover:bg-primary-dull text-white px-4 py-2 rounded-lg font-medium"
              >
                Add Blocked Period
              </button>
            </form>
          </div>

          {/* Existing Blocked Dates */}
          <div>
            <h3 className="text-lg font-medium mb-4">Current Blocked Periods</h3>
            {loading ? (
              <div className="text-center py-4">Loading...</div>
            ) : blockedDates.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                No blocked dates set for this car
              </div>
            ) : (
              <div className="space-y-3">
                {blockedDates.map((blocked) => (
                  <div
                    key={blocked._id}
                    className="flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 rounded-lg border border-gray-200 transition-colors duration-200"
                  >
                    <div className="flex-1">
                      <div className="font-semibold text-gray-800">
                        {formatDate(blocked.startDate)} - {formatDate(blocked.endDate)}
                      </div>
                      {blocked.reason && (
                        <div className="text-sm text-gray-600 mt-1">{blocked.reason}</div>
                      )}
                    </div>
                    <button
                      onClick={() => removeBlockedDate(blocked._id)}
                      className="p-3 hover:bg-red-50 rounded-full transition-colors duration-200 group"
                      title="Remove blocked period"
                    >
                      <img 
                        src={assets.delete_icon} 
                        alt="Delete" 
                        className="w-10 h-10 text-red-500 group-hover:text-red-700" 
                      />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end p-6 border-t border-borderColor">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-600 hover:text-gray-800"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default BlockedDatesModal;
