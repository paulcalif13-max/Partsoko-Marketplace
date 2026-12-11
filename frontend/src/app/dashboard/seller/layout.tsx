import RoleGuard from '../../../components/RoleGuard';

export default function SellerPortalLayout({ children }: { children: React.ReactNode }) {
  return <RoleGuard allowedRoles={['SELLER', 'ADMIN']}>{children}</RoleGuard>;
}
