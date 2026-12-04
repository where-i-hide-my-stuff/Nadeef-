import { useLang } from "@/shared/i18n";
import { hasBackend } from "@/shared/lib/supabase";
import { LoginForm, useSession } from "@/features/auth";
import { Main } from "./Main";
import { StaffViews } from "./StaffViews";

/** Shows the sign-in form when a backend is configured and nobody is signed in. */
export function StaffArea() {
  const { t } = useLang();
  const session = useSession();
  if (hasBackend && session === undefined) return <Main><p>{t.loading}</p></Main>;
  if (hasBackend && !session) return <Main><LoginForm /></Main>;
  return <StaffViews userId={session?.user.id} />;
}
