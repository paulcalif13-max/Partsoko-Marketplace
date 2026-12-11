import RoleGuard from '../../../components/RoleGuard';

export default function AdminPortalLayout({ children }: { children: React.ReactNode }) {
  return <RoleGuard allowedRoles={['ADMIN']}>{children}</RoleGuard>;
}
