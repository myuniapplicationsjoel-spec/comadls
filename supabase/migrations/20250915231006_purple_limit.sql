/*
  # Medical Laboratory Management Schema

  1. New Tables
    - `tests`
      - `id` (uuid, primary key)
      - `name` (text, test name)
      - `price` (decimal, price in GHS)
      - `commission_percentage` (decimal, commission percentage)
      - `created_at` (timestamp)
    
    - `clinicians`
      - `id` (uuid, primary key)
      - `full_name` (text, clinician full name)
      - `location` (text, clinician location)
      - `phone_number` (text, contact number)
      - `created_at` (timestamp)
    
    - `referrals`
      - `id` (uuid, primary key)
      - `clinician_id` (uuid, foreign key to clinicians)
      - `test_id` (uuid, foreign key to tests)
      - `patient_id_or_name` (text, patient identifier)
      - `date_of_referral` (date, referral date)
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on all tables
    - Add policies for public access (since this is an internal lab system)
*/

-- Create tests table
CREATE TABLE IF NOT EXISTS tests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  price decimal(10,2) NOT NULL DEFAULT 0,
  commission_percentage decimal(5,2) NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Create clinicians table
CREATE TABLE IF NOT EXISTS clinicians (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  location text NOT NULL DEFAULT '',
  phone_number text NOT NULL DEFAULT '',
  created_at timestamptz DEFAULT now()
);

-- Create referrals table
CREATE TABLE IF NOT EXISTS referrals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  clinician_id uuid REFERENCES clinicians(id) ON DELETE CASCADE,
  test_id uuid REFERENCES tests(id) ON DELETE CASCADE,
  patient_id_or_name text NOT NULL,
  date_of_referral date NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE tests ENABLE ROW LEVEL SECURITY;
ALTER TABLE clinicians ENABLE ROW LEVEL SECURITY;
ALTER TABLE referrals ENABLE ROW LEVEL SECURITY;

-- Create policies for public access (internal lab system)
CREATE POLICY "Allow all operations on tests"
  ON tests
  FOR ALL
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow all operations on clinicians"
  ON clinicians
  FOR ALL
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow all operations on referrals"
  ON referrals
  FOR ALL
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_referrals_clinician_id ON referrals(clinician_id);
CREATE INDEX IF NOT EXISTS idx_referrals_test_id ON referrals(test_id);
CREATE INDEX IF NOT EXISTS idx_referrals_date ON referrals(date_of_referral);