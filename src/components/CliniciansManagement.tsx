import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Clinician } from '../types/database';
import { Plus, Trash2, Users } from 'lucide-react';

const CliniciansManagement: React.FC = () => {
  const [clinicians, setClinicians] = useState<Clinician[]>([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    full_name: '',
    location: '',
    phone_number: ''
  });

  useEffect(() => {
    fetchClinicians();
  }, []);

  const fetchClinicians = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('clinicians')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      setClinicians(data || []);
    } catch (error) {
      console.error('Error fetching clinicians:', error);
      alert('Error fetching clinicians');
    } finally {
      setLoading(false);
    }
  };

  const handleAddClinician = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.full_name || !formData.location || !formData.phone_number) {
      alert('Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase
        .from('clinicians')
        .insert([formData]);

      if (error) throw error;
      
      setFormData({ full_name: '', location: '', phone_number: '' });
      fetchClinicians();
    } catch (error) {
      console.error('Error adding clinician:', error);
      alert('Error adding clinician');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClinician = async (id: string) => {
    if (!confirm('Are you sure you want to delete this clinician?')) return;

    setLoading(true);
    try {
      const { error } = await supabase
        .from('clinicians')
        .delete()
        .eq('id', id);

      if (error) throw error;
      fetchClinicians();
    } catch (error) {
      console.error('Error deleting clinician:', error);
      alert('Error deleting clinician');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-3">
        <Users className="h-6 w-6 text-blue-600" />
        <h2 className="text-2xl font-bold text-gray-900">Clinicians Management</h2>
      </div>

      {/* Add Clinician Form */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Add New Clinician</h3>
        <form onSubmit={handleAddClinician} className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Full Name
            </label>
            <input
              type="text"
              value={formData.full_name}
              onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Dr. John Smith"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Location
            </label>
            <input
              type="text"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Accra, Ghana"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Phone Number
            </label>
            <input
              type="tel"
              value={formData.phone_number}
              onChange={(e) => setFormData({ ...formData, phone_number: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="+233 XX XXX XXXX"
              required
            />
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
            >
              <Plus className="h-4 w-4" />
              <span>Add Clinician</span>
            </button>
          </div>
        </form>
      </div>

      {/* Clinicians List */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">All Clinicians</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Full Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Location
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Phone Number
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {clinicians.map((clinician) => (
                <tr key={clinician.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {clinician.full_name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {clinician.location}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {clinician.phone_number}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <button
                      onClick={() => handleDeleteClinician(clinician.id)}
                      disabled={loading}
                      className="text-red-600 hover:text-red-900 disabled:opacity-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {clinicians.length === 0 && !loading && (
            <div className="text-center py-12 text-gray-500">
              No clinicians found. Add your first clinician above.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CliniciansManagement;