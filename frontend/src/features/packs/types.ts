export interface PackageBreakdown {
  id?: string;
  size: string;
  quantity: number;
}

export interface PackageTemplate {
  id: string;
  name: string;
  packageType: 'PURCHASE' | 'SALES';
  description?: string;
  tags?: string;
  isActive: boolean;
  totalPairs: number;
  breakdowns: PackageBreakdown[];
  createdAt: string;
}

export interface CreatePackageTemplateInput {
  name: string;
  packageType: 'PURCHASE' | 'SALES';
  description?: string;
  tags?: string;
  isActive?: boolean;
  breakdowns: PackageBreakdown[];
}
