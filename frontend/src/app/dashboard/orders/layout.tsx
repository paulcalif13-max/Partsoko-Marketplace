import RoleGuard from '../../../components/RoleGuard';

export default function SellerOrdersLayout({ children }: { children: React.ReactNode }) {
  return <RoleGuard allowedRoles={['SELLER', 'ADMIN']}>{children}</RoleGuard>;
}
