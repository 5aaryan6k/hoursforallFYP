import { GuestOnlyRoute } from "@/components/auth/GuestOnlyRoute";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <GuestOnlyRoute>{children}</GuestOnlyRoute>;
}
