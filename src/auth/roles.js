const HOME_BY_ROLE = {
  job_seeker: '/job-seeker/dashboard',
  company: '/company/dashboard',
  admin: '/admin/dashboard',
}

const PREFIX_BY_ROLE = {
  job_seeker: '/job-seeker',
  company: '/company',
  admin: '/admin',
}

export function roleHome(role) {
  return HOME_BY_ROLE[role] ?? '/'
}

export function roleRedirect(role, from) {
  const prefix = PREFIX_BY_ROLE[role]
  if (prefix && typeof from === 'string' && (from === prefix || from.startsWith(`${prefix}/`))) {
    return from
  }
  return roleHome(role)
}

export const ROLE_LABELS = {
  job_seeker: 'Pencari Kerja',
  company: 'Perusahaan',
  admin: 'Admin',
}
