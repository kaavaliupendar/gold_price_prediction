import React, { useState, useEffect } from 'react';
import { Plus, Bell, Trash2, ToggleLeft as Toggle } from 'lucide-react';
import { createAlert, getUserAlerts, updateAlert, deleteAlert } from '../lib/api';
import { Alert } from '../types';
import toast from 'react-hot-toast';

interface AlertsPanelProps {
  currentPrice: number;
}

const AlertsPanel: React.FC<AlertsPanelProps> = ({ currentPrice }) => {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [newAlert, setNewAlert] = useState({
    targetPrice: '',
    condition: 'above' as 'above' | 'below'
  });

  useEffect(() => {
    loadAlerts();
  }, []);

  const loadAlerts = async () => {
    try {
      const data = await getUserAlerts();
      setAlerts(data);
    } catch (error) {
      console.error('Error loading alerts:', error);
    }
  };

  const handleCreateAlert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAlert.targetPrice) return;

    setLoading(true);
    try {
      await createAlert(parseFloat(newAlert.targetPrice), newAlert.condition);
      setNewAlert({ targetPrice: '', condition: 'above' });
      setShowCreateForm(false);
      loadAlerts();
      toast.success('Alert created successfully!');
    } catch {
      toast.error('Failed to create alert');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleAlert = async (id: string, isActive: boolean) => {
    try {
      await updateAlert(id, { is_active: !isActive });
      loadAlerts();
      toast.success(`Alert ${!isActive ? 'activated' : 'deactivated'}`);
    } catch {
      toast.error('Failed to update alert');
    }
  };

  const handleDeleteAlert = async (id: string) => {
    try {
      await deleteAlert(id);
      loadAlerts();
      toast.success('Alert deleted successfully');
    } catch {
      toast.error('Failed to delete alert');
    }
  };

  const formatPrice = (price: number) => {
    if (price === undefined || price === null || isNaN(price)) {
      return '₹0';
    }
    return `₹${price.toLocaleString('en-IN')}`;
  };

  const getAlertStatus = (alert: Alert) => {
    const { target_price, condition } = alert;
    const isTriggered = 
      (condition === 'above' && currentPrice >= target_price) ||
      (condition === 'below' && currentPrice <= target_price);
    
    return {
      isTriggered,
      message: isTriggered 
        ? `Alert triggered! Price is ${condition} ${formatPrice(target_price)}`
        : `Waiting for price to go ${condition} ${formatPrice(target_price)}`
    };
  };

  return (
    <div className="space-y-6">
      <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-white">Price Alerts</h3>
          <button
            onClick={() => setShowCreateForm(true)}
            className="flex items-center space-x-2 bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Create Alert</span>
          </button>
        </div>

        {showCreateForm && (
          <div className="bg-slate-700 rounded-lg p-4 mb-6 border border-slate-600">
            <h4 className="text-white font-medium mb-4">Create New Alert</h4>
            <form onSubmit={handleCreateAlert} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-300 mb-2">Target Price</label>
                  <input
                    type="number"
                    value={newAlert.targetPrice}
                    onChange={(e) => setNewAlert({ ...newAlert, targetPrice: e.target.value })}
                    placeholder="Enter target price"
                    className="w-full bg-slate-600 border border-slate-500 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-yellow-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-300 mb-2">Condition</label>
                  <select
                    value={newAlert.condition}
                    onChange={(e) => setNewAlert({ ...newAlert, condition: e.target.value as 'above' | 'below' })}
                    className="w-full bg-slate-600 border border-slate-500 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  >
                    <option value="above">Above</option>
                    <option value="below">Below</option>
                  </select>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors disabled:opacity-50"
                >
                  {loading ? 'Creating...' : 'Create Alert'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="space-y-4">
          {alerts.length === 0 ? (
            <div className="text-center py-8">
              <Bell className="w-12 h-12 text-gray-500 mx-auto mb-4" />
              <p className="text-gray-400">No alerts created yet</p>
              <p className="text-sm text-gray-500">Create your first alert to get notified when gold reaches your target price</p>
            </div>
          ) : (
            alerts.map((alert) => {
              const status = getAlertStatus(alert);
              return (
                <div
                  key={alert.id}
                  className={`bg-slate-700 rounded-lg p-4 border ${
                    status.isTriggered 
                      ? 'border-yellow-500 bg-yellow-500/10' 
                      : 'border-slate-600'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <div className={`p-2 rounded-full ${
                          status.isTriggered ? 'bg-yellow-500/20' : 'bg-slate-600'
                        }`}>
                          <Bell className={`w-4 h-4 ${
                            status.isTriggered ? 'text-yellow-400' : 'text-gray-400'
                          }`} />
                        </div>
                        <div>
                          <div className="text-white font-medium">
                            {formatPrice(alert.target_price)} - {alert.condition}
                          </div>
                          <div className={`text-sm ${
                            status.isTriggered ? 'text-yellow-400' : 'text-gray-400'
                          }`}>
                            {status.message}
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-4 text-xs text-gray-400">
                        <div className="flex items-center space-x-1">
                          <span>Created: {new Date(alert.created_at).toLocaleDateString()}</span>
                        </div>
                        {alert.email_sent && (
                          <div className="flex items-center space-x-1">
                            <span>Email sent</span>
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleToggleAlert(alert.id, alert.is_active)}
                        className={`p-2 rounded-lg transition-colors ${
                          alert.is_active 
                            ? 'bg-green-600 hover:bg-green-700 text-white' 
                            : 'bg-gray-600 hover:bg-gray-700 text-gray-300'
                        }`}
                      >
                        <Toggle className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteAlert(alert.id)}
                        className="p-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
        <h3 className="text-lg font-semibold text-white mb-4">Alert Statistics</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-slate-700 rounded-lg p-4 text-center">
            <div className="text-2xl font-bold text-white">
              {alerts.length}
            </div>
            <div className="text-sm text-gray-400">Total Alerts</div>
          </div>
          
          <div className="bg-slate-700 rounded-lg p-4 text-center">
            <div className="text-2xl font-bold text-green-400">
              {alerts.filter(a => a.is_active).length}
            </div>
            <div className="text-sm text-gray-400">Active Alerts</div>
          </div>
          
          <div className="bg-slate-700 rounded-lg p-4 text-center">
            <div className="text-2xl font-bold text-yellow-400">
              {alerts.filter(a => getAlertStatus(a).isTriggered).length}
            </div>
            <div className="text-sm text-gray-400">Triggered</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AlertsPanel;