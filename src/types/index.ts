export interface Project {
  _id: string
  projectId: string
  projectName: string
  industryType: string
  plantType: string
  baseCurrency: string
  creationDate: string
  customerReference?: string
  version: string
  createdAt: string
  updatedAt: string
  additionalCurrencies?: AdditionalCurrency[]
  // Backend fields
  caseNumber?: string
  displayUnit?: string
  currencyConversions?: CurrencyConversion[]
  tags?: string[]
  description?: string
  location?: string
  clientName?: string
  isActive?: boolean
  createdBy?: string
  updatedBy?: string
  createdOn?: string
  updatedOn?: string
  versions?: ProjectVersion[]
}

export interface ProjectVersion {
  versionId: string
  versionNumber: number
  status: 'Draft' | 'In Progress' | 'Pending Approval' | 'Approved' | 'Rejected'
  createdOn: string
  createdBy?: string
  notes?: string
  inputStatus: {
    equipmentCost: { isEntered: boolean; isCompleted: boolean }
    plantCost: { isEntered: boolean; isCompleted: boolean }
    utilityConsumption: { isEntered: boolean; isCompleted: boolean }
    rawMaterial: { isEntered: boolean; isCompleted: boolean }
    manpower: { isEntered: boolean; isCompleted: boolean }
    overhead: { isEntered: boolean; isCompleted: boolean }
  }
}

export interface CurrencyConversion {
  currencyCode: string
  conversionFactor: number
}

export interface IndustryType {
  id: string
  code: string
  name: string
  description: string
}

export interface PlantType {
  id: string
  code: string
  name: string
  description: string
  industryTypeId: string
}

export interface Currency {
  id: string
  code: string
  name: string
  symbol: string
}

export interface AdditionalCurrency {
  currency: string;
  factor: number;
}

export interface EquipmentCost {
  _id: string
  projectId: string
  versionId: string // Added to match backend
  equipmentCategory: string
  equipmentName: string // Added to match backend
  numberQuantity: number // Changed from 'quantity' to match backend
  rate: number
  baseCostBeforeTax: number // Changed from 'amount' to match backend
  taxAmount?: number // Added backend field
  totalCost?: number // Added backend field
  currency?: string
  status?: 'Draft' | 'Submitted' | 'Approved' | 'Rejected'
  specifications?: string
  vendor?: string
  leadTime?: number
  warrantyPeriod?: number
  notes?: string
  createdBy?: string
  createdOn?: string
  updatedBy?: string
  updatedOn?: string
  approvedBy?: string
  approvedOn?: string
  isActive?: boolean
  
  // Legacy fields for backward compatibility
  id?: string // For components that still use 'id'
  quantity?: number // For components that still use 'quantity'
  amount?: number // For components that still use 'amount'
  version?: string // For components that still use 'version'
}

export interface ApiResponse<T> {
  data: T
  message: string
  success: boolean
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

export interface FormErrors {
  [key: string]: string | undefined
}

export interface LoadingState {
  [key: string]: boolean
}