import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Test, Clinician } from '../types/database';
import { FileText, Save } from 'lucide-react';

const NewReferral: React.FC = () => {
  const [tests, setTests] = useState<Test[]>([]);
  const [clinicians, setClinicians] = useState<Clinician[]>([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    clinician_id: '',
    test_id: '',
    patient_id_or_name: '',
    date_of_referral: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [testsResult, cliniciansResult] = await Promise.all([
        supabase.from('tests').select('*').order('name'),
        supabase.from('clinicians').select('*').order('full_name')
      ]);

      if (testsResult.error) throw testsResult.error;
      if (cliniciansResult.error) throw cliniciansResult.error;

      setTests(testsResult.data || []);
      setClinicians(cliniciansResult.data || []);
    } catch (error) {
      console.error('Error fetching data:', error);
      alert('Error fetching data');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.clinician_id || !formData.test_id || !formData.patient_id_or_name) {
      alert('Please fill in all required fields');
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase
        .from('referrals')
        .insert([formData]);

      if (error) throw error;
      
      setFormData({
        clinician_id: '',
        test_id: '',
        patient_id_or_name: '',
        date_of_referral: new Date().toISOString().split('T')[0]
      });
      
      alert('Referral saved successfully!');
    } catch (error) {
      console.error('Error saving referral:', error);
      alert('Error saving referral');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-3">
        <FileText className="h-6 w-6 text-blue-600" />
        <h2 className="text-2xl font-bold text-gray-900">Record New Referral</h2>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Clinician *
              </label>
              <select
                value={formData.clinician_id}
                onChange={(e) => setFormData({ ...formData, clinician_id: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                <option value="">Choose a clinician...</option>
                {clinicians.map((clinician) => (
                  <option key={clinician.id} value={clinician.id}>
                    {clinician.full_name} - {clinician.location}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Test *
              </label>
              <select
                value={formData.test_id}
                onChange={(e) => setFormData({ ...formData, test_id: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                <option value="">Choose a test...</option>
                {tests.map((test) => (
                  <option key={test.id} value={test.id}>
                    {test.name} - ₵{test.price.toFixed(2)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Patient ID or Name *
              </label>
              <input
                type="text"
                value={formData.patient_id_or_name}
                onChange={(e) => setFormData({ ...formData, patient_id_or_name: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter patient identifier or name"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Date of Referral *
              </label>
              <input
                type="date"
                value={formData.date_of_referral}
                onChange={(e) => setFormData({ ...formData, date_of_referral: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="flex items-center space-x-2 bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              <span>Save Referral</span>
            </button>
          </div>
        </form>

        {(clinicians.length === 0 || tests.length === 0) && (
          <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-md">
            <p className="text-sm text-yellow-800">
              {clinicians.length === 0 && tests.length === 0
                ? 'Please add clinicians and tests before creating referrals.'
                : clinicians.length === 0
                ? 'Please add clinicians before creating referrals.'
                : 'Please add tests before creating referrals.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default NewReferral;