export interface Test {
  id: string;
  name: string;
  price: number;
  commission_percentage: number;
  created_at: string;
}

export interface Clinician {
  id: string;
  full_name: string;
  location: string;
  phone_number: string;
  created_at: string;
}

export interface Referral {
  id: string;
  clinician_id: string;
  test_id: string;
  patient_id_or_name: string;
  date_of_referral: string;
  created_at: string;
  clinicians?: Clinician;
  tests?: Test;
}

export interface CommissionReport {
  referral: Referral;
  commission: number;
}