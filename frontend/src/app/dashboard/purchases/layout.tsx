import RoleGuard from '../../../components/RoleGuard';

export default function PurchasesLayout({ children }: { children: React.ReactNode }) {
  return <RoleGuard allowedRoles={['BUYER', 'SELLER', 'MECHANIC', 'VALUER', 'ADMIN']}>{children}</RoleGuard>;
}
