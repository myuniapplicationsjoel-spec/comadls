import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Clinician, CommissionReport } from '../types/database';
import { Calculator, DollarSign } from 'lucide-react';

const CommissionCalculator: React.FC = () => {
  const [clinicians, setClinicians] = useState<Clinician[]>([]);
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<CommissionReport[]>([]);
  const [formData, setFormData] = useState({
    clinician_id: '',
    from_date: '',
    to_date: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    fetchClinicians();
    // Set from_date to 30 days ago
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    setFormData(prev => ({
      ...prev,
      from_date: thirtyDaysAgo.toISOString().split('T')[0]
    }));
  }, []);

  const fetchClinicians = async () => {
    try {
      const { data, error } = await supabase
        .from('clinicians')
        .select('*')
        .order('full_name');

      if (error) throw error;
      setClinicians(data || []);
    } catch (error) {
      console.error('Error fetching clinicians:', error);
      alert('Error fetching clinicians');
    }
  };

  const calculateCommission = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.clinician_id || !formData.from_date || !formData.to_date) {
      alert('Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('referrals')
        .select(`
          *,
          clinicians!inner(full_name, location),
          tests!inner(name, price, commission_percentage)
        `)
        .eq('clinician_id', formData.clinician_id)
        .gte('date_of_referral', formData.from_date)
        .lte('date_of_referral', formData.to_date)
        .order('date_of_referral', { ascending: false });

      if (error) throw error;

      const commissionReport: CommissionReport[] = (data || []).map((referral) => {
        const commission = (referral.tests.price * referral.tests.commission_percentage) / 100;
        return { referral, commission };
      });

      setReport(commissionReport);
    } catch (error) {
      console.error('Error calculating commission:', error);
      alert('Error calculating commission');
    } finally {
      setLoading(false);
    }
  };

  const totalCommission = report.reduce((sum, item) => sum + item.commission, 0);
  const selectedClinicianName = clinicians.find(c => c.id === formData.clinician_id)?.full_name;

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-3">
        <Calculator className="h-6 w-6 text-blue-600" />
        <h2 className="text-2xl font-bold text-gray-900">Calculate Commission</h2>
      </div>

      {/* Filter Form */}
      <div className="bg-white rounded-lg shadow p-6">
        <form onSubmit={calculateCommission} className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Choose Clinician
            </label>
            <select
              value={formData.clinician_id}
              onChange={(e) => setFormData({ ...formData, clinician_id: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            >
              <option value="">Select clinician...</option>
              {clinicians.map((clinician) => (
                <option key={clinician.id} value={clinician.id}>
                  {clinician.full_name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              From Date
            </label>
            <input
              type="date"
              value={formData.from_date}
              onChange={(e) => setFormData({ ...formData, from_date: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              To Date
            </label>
            <input
              type="date"
              value={formData.to_date}
              onChange={(e) => setFormData({ ...formData, to_date: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:opacity-50"
            >
              <Calculator className="h-4 w-4" />
              <span>Calculate</span>
            </button>
          </div>
        </form>
      </div>

      {/* Commission Report */}
      {report.length > 0 && (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 bg-green-50 border-b border-green-200">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  Commission Report - {selectedClinicianName}
                </h3>
                <p className="text-sm text-gray-600">
                  {formData.from_date} to {formData.to_date}
                </p>
              </div>
              <div className="text-right">
                <div className="flex items-center space-x-2 text-2xl font-bold text-green-600">
                  <DollarSign className="h-6 w-6" />
                  <span>₵{totalCommission.toFixed(2)}</span>
                </div>
                <p className="text-sm text-gray-600">Total Commission</p>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Patient
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Test
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Price
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Commission %
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Commission
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {report.map((item, index) => (
                  <tr key={item.referral.id} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {new Date(item.referral.date_of_referral).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {item.referral.patient_id_or_name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {item.referral.tests?.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      ₵{item.referral.tests?.price.toFixed(2)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {item.referral.tests?.commission_percentage}%
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-green-600">
                      ₵{item.commission.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {report.length === 0 && formData.clinician_id && !loading && (
        <div className="bg-white rounded-lg shadow p-6 text-center text-gray-500">
          No referrals found for the selected period.
        </div>
      )}
    </div>
  );
};

export default CommissionCalculator;