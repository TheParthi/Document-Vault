// The demo accounts that springapp creates on first start (see DataInitializer.java).
export const ROLES = {
  ADMIN: { name: 'Admin', email: 'admin@docvault.com', password: 'admin123', icon: 'fa-crown', path: '/home', about: 'Upload, manage and delete every document, and manage users.' },
  USER: { name: 'User', email: 'user@docvault.com', password: 'user123', icon: 'fa-user', path: '/home', about: 'Upload, browse and download documents.' },
  SYSTEM_ADMINISTRATOR: { name: 'System administrator', email: 'sysadmin@docvault.com', password: 'sysadmin123', icon: 'fa-gears', path: '/system-admin', about: 'Look after users and documents across the system.' },
  VAULT_OWNER: { name: 'Vault owner', email: 'vaultowner@docvault.com', password: 'vaultowner123', icon: 'fa-key', path: '/vault-owner', about: 'Control what is stored in the vault.' },
  DOCUMENT_ADMINISTRATOR: { name: 'Document administrator', email: 'docadmin@docvault.com', password: 'docadmin123', icon: 'fa-folder-tree', path: '/doc-admin', about: 'Oversee every stored document.' },
  SECURITY_MANAGER: { name: 'Security manager', email: 'securitymgr@docvault.com', password: 'securitymgr123', icon: 'fa-shield-halved', path: '/security-manager', about: 'Follow who did what with which document.' },
  COMPLIANCE_OFFICER: { name: 'Compliance officer', email: 'compliance@docvault.com', password: 'compliance123', icon: 'fa-scale-balanced', path: '/compliance', about: 'Review stored documents and the activity record.' },
  BUSINESS_MANAGER: { name: 'Business manager', email: 'businessmgr@docvault.com', password: 'businessmgr123', icon: 'fa-chart-line', path: '/business-manager', about: 'See how the vault is being used.' },
  COLLABORATOR: { name: 'Collaborator', email: 'collaborator@docvault.com', password: 'collaborator123', icon: 'fa-users', path: '/collaborator', about: 'Share files with the team.' },
  VIEWER: { name: 'Viewer', email: 'viewer@docvault.com', password: 'viewer123', icon: 'fa-eye', path: '/viewer', about: 'Read and download documents.' },
  EXTERNAL_AUDITOR: { name: 'External auditor', email: 'auditor@docvault.com', password: 'auditor123', icon: 'fa-magnifying-glass', path: '/auditor', about: 'Inspect documents during an audit.' },
  GUEST_USER: { name: 'Guest', email: 'guest@docvault.com', password: 'guest123', icon: 'fa-user-clock', path: '/guest', about: 'Download shared documents.' },
};
