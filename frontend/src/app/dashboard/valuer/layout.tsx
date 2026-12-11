import RoleGuard from '../../../components/RoleGuard';

export default function ValuerPortalLayout({ children }: { children: React.ReactNode }) {
  return <RoleGuard allowedRoles={['VALUER', 'ADMIN']}>{children}</RoleGuard>;
}
