import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Role, Tenant } from '../types/index.ts';

export interface PersonaOption {
  id: string;
  name: string;
  role: Role;
  email: string;
  tenantId: string;
  tenantName: string;
  description: string;
}

export const DEMO_PERSONAS: PersonaOption[] = [
  {
    id: 'user-owner',
    name: 'JEKTIER Founder',
    role: 'owner_superadmin',
    email: 'founder@jektier.ai',
    tenantId: 'tenant-root',
    tenantName: 'JEKTIER AI HQ (Owner Operations)',
    description: 'Ultimate administrative authority. Manages all tenants, Telegram Bot, global security, and zero-billing guarantees.',
  },
  {
    id: 'user-aero-admin',
    name: 'Tarek Mansour',
    role: 'company_admin',
    email: 'tarek@aerofleet.com',
    tenantId: 'tenant-aerofleet',
    tenantName: 'AeroFleet Mobility Global',
    description: 'AeroFleet Company Administrator. Manages roadside agents, fleet channels, and internal users only. Strictly isolated.',
  },
  {
    id: 'user-nile-mgr',
    name: 'Lukas Weber',
    role: 'manager',
    email: 'lukas@niletech.de',
    tenantId: 'tenant-niletech',
    tenantName: 'NileTech Freight & Supply Chain',
    description: 'NileTech Logistics Dispatch Manager. Manages European-Egyptian customs agents. Isolated tenant view.',
  },
  {
    id: 'user-aero-support',
    name: 'Mona Kassem',
    role: 'support_agent',
    email: 'mona@aerofleet.com',
    tenantId: 'tenant-aerofleet',
    tenantName: 'AeroFleet Mobility Global',
    description: 'Support Agent for AeroFleet emergency roadside assistance. Frontline agent execution permissions.',
  },
  {
    id: 'user-readonly',
    name: 'Audit Inspector',
    role: 'readonly',
    email: 'auditor@external.eu',
    tenantId: 'tenant-aerofleet',
    tenantName: 'AeroFleet Mobility Global',
    description: 'External compliance auditor. View-only access with all mutation operations disabled.',
  },
];

interface AuthContextType {
  currentUser: User;
  currentTenantId: string;
  activePersona: PersonaOption;
  switchPersona: (personaId: string) => void;
  isOwnerSuperAdmin: boolean;
  canManageTenants: boolean;
  canManageIntegrations: boolean;
  canManageAgents: boolean;
  canManageChannels: boolean;
  isReadOnly: boolean;
  getAuthHeaders: () => Record<string, string>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activePersona, setActivePersona] = useState<PersonaOption>(DEMO_PERSONAS[0]);

  const switchPersona = (personaId: string) => {
    const found = DEMO_PERSONAS.find(p => p.id === personaId);
    if (found) {
      setActivePersona(found);
      localStorage.setItem('jektier_persona_id', personaId);
    }
  };

  useEffect(() => {
    const saved = localStorage.getItem('jektier_persona_id');
    if (saved) {
      const found = DEMO_PERSONAS.find(p => p.id === saved);
      if (found) setActivePersona(found);
    }
  }, []);

  const isOwnerSuperAdmin = activePersona.role === 'owner_superadmin';
  const isReadOnly = activePersona.role === 'readonly';
  const canManageTenants = isOwnerSuperAdmin;
  const canManageIntegrations = isOwnerSuperAdmin;
  const canManageAgents = isOwnerSuperAdmin || activePersona.role === 'company_admin';
  const canManageChannels = isOwnerSuperAdmin || activePersona.role === 'company_admin';

  const currentUser: User = {
    id: activePersona.id,
    name: activePersona.name,
    email: activePersona.email,
    role: activePersona.role,
    tenantId: activePersona.tenantId,
    status: 'active',
    lastActive: new Date().toISOString(),
  };

  const getAuthHeaders = (): Record<string, string> => ({
    'x-jektier-role': activePersona.role,
    'x-jektier-tenant': activePersona.tenantId,
    'x-jektier-email': activePersona.email,
  });

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        currentTenantId: activePersona.tenantId,
        activePersona,
        switchPersona,
        isOwnerSuperAdmin,
        canManageTenants,
        canManageIntegrations,
        canManageAgents,
        canManageChannels,
        isReadOnly,
        getAuthHeaders,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
