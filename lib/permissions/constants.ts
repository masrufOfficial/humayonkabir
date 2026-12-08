export const PERMISSION_DEFINITIONS = [
  // Dashboard
  { module: 'dashboard', action: 'view', description: 'View dashboard overview and analytics' },

  // Candidate Profile
  { module: 'profile', action: 'view', description: 'View candidate profile settings' },
  { module: 'profile', action: 'edit', description: 'Edit candidate profile drafts' },
  { module: 'profile', action: 'publish', description: 'Publish candidate profile changes' },

  // Page Content
  { module: 'content', action: 'view', description: 'View pages and content sections' },
  { module: 'content', action: 'edit', description: 'Edit page content drafts' },
  { module: 'content', action: 'publish', description: 'Publish page content changes' },

  // Development Priorities
  { module: 'priorities', action: 'view', description: 'View development priorities' },
  { module: 'priorities', action: 'create', description: 'Create development priorities' },
  { module: 'priorities', action: 'edit', description: 'Edit and reorder development priorities' },
  { module: 'priorities', action: 'delete', description: 'Delete development priorities' },
  { module: 'priorities', action: 'publish', description: 'Publish or unpublish development priorities' },

  // Activities
  { module: 'activities', action: 'view', description: 'View campaign activities' },
  { module: 'activities', action: 'create', description: 'Create campaign activities' },
  { module: 'activities', action: 'edit', description: 'Edit campaign activities' },
  { module: 'activities', action: 'delete', description: 'Delete campaign activities' },
  { module: 'activities', action: 'publish', description: 'Publish or unpublish campaign activities' },

  // Gallery
  { module: 'gallery', action: 'view', description: 'View gallery items and categories' },
  { module: 'gallery', action: 'create', description: 'Create gallery items and categories' },
  { module: 'gallery', action: 'edit', description: 'Edit and reorder gallery items' },
  { module: 'gallery', action: 'delete', description: 'Delete gallery items and categories' },
  { module: 'gallery', action: 'publish', description: 'Publish or unpublish gallery items' },

  // Civic Feedback
  { module: 'feedback', action: 'view', description: 'View civic feedback submissions' },
  { module: 'feedback', action: 'edit', description: 'Update status and add internal notes to feedback' },
  { module: 'feedback', action: 'delete', description: 'Delete feedback records for data retention compliance' },
  { module: 'feedback', action: 'export', description: 'Export authorized civic feedback records' },

  // Wards
  { module: 'wards', action: 'view', description: 'View ward information (Wards 01-09)' },
  { module: 'wards', action: 'edit', description: 'Edit ward descriptions and services' },
  { module: 'wards', action: 'publish', description: 'Publish or unpublish ward information' },

  // Contact & Emergency
  { module: 'contact', action: 'view', description: 'View contact and emergency information' },
  { module: 'contact', action: 'edit', description: 'Edit contact and emergency information' },

  // Media Library
  { module: 'media', action: 'view', description: 'Browse centralized media library' },
  { module: 'media', action: 'create', description: 'Upload new media files' },
  { module: 'media', action: 'edit', description: 'Update media metadata or replace files' },
  { module: 'media', action: 'delete', description: 'Delete unused media files' },

  // Users
  { module: 'users', action: 'view', description: 'View admin user accounts' },
  { module: 'users', action: 'create', description: 'Create admin user accounts' },
  { module: 'users', action: 'edit', description: 'Update admin users and role assignments' },
  { module: 'users', action: 'delete', description: 'Deactivate or delete admin users' },

  // Roles & Permissions
  { module: 'roles', action: 'view', description: 'View roles and permission matrix' },
  { module: 'roles', action: 'create', description: 'Create custom roles' },
  { module: 'roles', action: 'edit', description: 'Modify role permissions' },
  { module: 'roles', action: 'delete', description: 'Delete non-system roles' },

  // Notifications
  { module: 'notifications', action: 'view', description: 'View admin notifications' },
  { module: 'notifications', action: 'edit', description: 'Mark notifications as read' },

  // Audit Logs
  { module: 'audit', action: 'view', description: 'View immutable audit logs' },

  // System Settings
  { module: 'settings', action: 'view', description: 'View system settings' },
  { module: 'settings', action: 'edit', description: 'Modify system settings' },
] as const;

export type PermissionCode =
  `${(typeof PERMISSION_DEFINITIONS)[number]['module']}:${(typeof PERMISSION_DEFINITIONS)[number]['action']}`;

export const ALL_PERMISSION_CODES: PermissionCode[] = PERMISSION_DEFINITIONS.map(
  (p) => `${p.module}:${p.action}` as PermissionCode
);

export const INITIAL_ROLES: {
  name: string;
  displayName: string;
  description: string;
  isSystem: boolean;
  permissions: PermissionCode[];
}[] = [
  {
    name: 'SUPER_ADMIN',
    displayName: 'Super Administrator',
    description: 'Full unrestricted system access including user, role, and system configuration.',
    isSystem: true,
    permissions: ALL_PERMISSION_CODES,
  },
  {
    name: 'ADMIN',
    displayName: 'Administrator',
    description: 'Manage website content, candidate profile, priorities, gallery, feedback, wards, and contact info.',
    isSystem: true,
    permissions: ALL_PERMISSION_CODES.filter(
      (code) =>
        !code.startsWith('users:') &&
        !code.startsWith('roles:') &&
        !code.startsWith('settings:')
    ),
  },
  {
    name: 'CONTENT_MANAGER',
    displayName: 'Content Manager',
    description: 'Manage pages, candidate profile, priorities, activities, gallery, contact info, and media.',
    isSystem: true,
    permissions: [
      'dashboard:view',
      'profile:view',
      'profile:edit',
      'profile:publish',
      'content:view',
      'content:edit',
      'content:publish',
      'priorities:view',
      'priorities:create',
      'priorities:edit',
      'priorities:delete',
      'priorities:publish',
      'activities:view',
      'activities:create',
      'activities:edit',
      'activities:delete',
      'activities:publish',
      'gallery:view',
      'gallery:create',
      'gallery:edit',
      'gallery:delete',
      'gallery:publish',
      'contact:view',
      'contact:edit',
      'media:view',
      'media:create',
      'media:edit',
      'notifications:view',
      'notifications:edit',
    ],
  },
  {
    name: 'FEEDBACK_MANAGER',
    displayName: 'Feedback Manager',
    description: 'Review, triage, note, and export civic feedback submissions without unrelated system access.',
    isSystem: true,
    permissions: [
      'dashboard:view',
      'feedback:view',
      'feedback:edit',
      'feedback:export',
      'wards:view',
      'notifications:view',
      'notifications:edit',
    ],
  },
];
