import RoleGuard from '../../../components/RoleGuard';

export default function MechanicPortalLayout({ children }: { children: React.ReactNode }) {
  return <RoleGuard allowedRoles={['MECHANIC']}>{children}</RoleGuard>;
}
