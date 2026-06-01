export const API_BASE_URL = "http://127.0.0.1:5000";

async function request<T = any>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });
  const text = await res.text();
  let data: any = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  if (!res.ok) {
    const msg = (data && (data.error || data.message)) || `Request failed (${res.status})`;
    throw new Error(msg);
  }
  return data as T;
}

export const api = {
  // Auth
  signup: (payload: { card_number: string; password: string }) =>
    request("/signup", { method: "POST", body: JSON.stringify(payload) }),
  login: (payload: { username: string; password: string }) =>
    request<{ role: "patient" | "doctor" | "admin"; patient_id?: number; doctor_id?: number }>(
      "/login",
      { method: "POST", body: JSON.stringify(payload) },
    ),

  // Patients
  registerPatient: (payload: any) =>
    request("/register_patient", { method: "POST", body: JSON.stringify(payload) }),
  getPatients: () => request<any[]>("/patients"),
  getPatient: (id: number | string) => request<any>(`/patient/${id}`),
  updatePatient: (id: number | string, payload: any) =>
    request(`/patient/${id}`, { method: "PUT", body: JSON.stringify(payload) }),

  // Doctors
  getDoctors: () => request<any[]>("/doctors"),
  createDoctor: (payload: any) =>
    request("/doctor", { method: "POST", body: JSON.stringify(payload) }),

  // Appointments
  createAppointment: (payload: any) =>
    request("/appointment", { method: "POST", body: JSON.stringify(payload) }),
  getAppointments: () => request<any[]>("/appointments"),
  updateAppointment: (id: number | string, payload: any) =>
    request(`/appointment/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  getPatientAppointments: (id: number | string) =>
    request<any[]>(`/patient_appointments/${id}`),

  // Records
  createRecord: (payload: any) =>
    request("/record", { method: "POST", body: JSON.stringify(payload) }),
  getRecords: () => request<any[]>("/records"),
  getPatientRecords: (id: number | string) => request<any[]>(`/records/${id}`),

  // Prescriptions
  createPrescription: (payload: any) =>
    request("/prescription", { method: "POST", body: JSON.stringify(payload) }),
  getPrescriptions: () => request<any[]>("/prescriptions"),
  getPatientPrescriptions: (id: number | string) =>
    request<any[]>(`/prescriptions/${id}`),
};
