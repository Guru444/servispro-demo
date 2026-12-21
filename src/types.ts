export interface Customer {
  id: string;
  name: string;
  contactName: string;
  phone: string;
  email: string;
  address: string;
  district: string;
  city: string;
  taxNo?: string;
}

export interface FilterInfo {
  brandModel: string;
  lastChanged: string; // YYYY-MM-DD
  cycleMonths: number;
  nextDueDate: string; // YYYY-MM-DD
  waterHardness: string;
}

export type MachineStatus = 'active' | 'maintenance_due' | 'fault';

export interface Machine {
  id: string;
  qrCode: string;
  customerId: string;
  brand: string;
  model: string;
  serialNumber: string;
  category: string;
  installDate: string; // YYYY-MM-DD
  warrantyEndDate: string; // YYYY-MM-DD
  status: MachineStatus;
  locationNote: string;
  filterInfo: FilterInfo;
}

export interface SparePart {
  id: string;
  code: string;
  name: string;
  category: string;
  stock: number;
  unitPrice: number;
  unit: string;
}

export interface UsedPart {
  partId: string;
  code: string;
  name: string;
  quantity: number;
  unitPrice: number;
}

export type ServiceType = 'ariza' | 'periyodik_bakim' | 'filtre_degisimi' | 'kurulum';

export interface ServiceRecord {
  id: string;
  recordNo: string;
  machineId: string;
  customerId: string;
  date: string; // ISO string
  type: ServiceType;
  faultCode: string;
  description: string;
  technicianName: string;
  usedParts: UsedPart[];
  beforePhotos: string[];
  afterPhotos: string[];
  nextMaintenanceDate?: string;
  nextMaintenanceNote?: string;
  customerSignature?: string;
  signerName?: string;
  laborCost: number;
}

export interface UserProfile {
  name: string;
  role: 'teknisyen' | 'yonetici';
  roleLabel: string;
  email: string;
  companyName: string;
  phone: string;
}
