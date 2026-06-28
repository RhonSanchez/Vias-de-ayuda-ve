export interface Resource {
  id: number;
  name: string;
  url: string;
  category: string;
  description: string;
  trust: 'Oficial' | 'ONG' | 'Ciudadana' | 'Internacional';
  active: boolean;
  screenshot?: string;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  order: number;
}

export interface TrustLevel {
  id: string;
  name: string;
  description: string;
  class: string;
}
