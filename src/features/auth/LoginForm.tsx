import { useActionState, useId } from "react";
import { useLang } from "@/shared/i18n";
import { supabase } from "@/shared/lib/supabase";
import { Button } from "@/shared/ui/Button";
import { Field, inputClass } from "@/shared/ui/Field";

type State = { failed: boolean; email: string };

export function LoginForm() {
  const { t } = useLang();
  const uid = useId();
  // React 19 form action: pending state comes for free. Fields reset after an action, so keep the email.
  const [state, action, pending] = useActionState(async (_prev: State, form: FormData): Promise<State> => {
    const email = String(form.get("email") ?? "");
    if (!supabase) return { failed: false, email };
    const { error } = await supabase.auth.signInWithPassword({ email, password: String(form.get("password") ?? "") });
    return { failed: error !== null, email };
  }, { failed: false, email: "" });

  return (
    <form action={action} className="grid gap-4">
      <h2 className="text-xl font-bold">{t.signIn}</h2>
      <Field id={`${uid}-email`} label={t.email} error={state.failed ? t.loginFail : undefined}>
        <input id={`${uid}-email`} className={inputClass} name="email" type="email" autoComplete="username" spellCheck={false}
          defaultValue={state.email} required aria-invalid={state.failed || undefined} />
      </Field>
      <Field id={`${uid}-pw`} label={t.password}>
        <input id={`${uid}-pw`} className={inputClass} name="password" type="password" autoComplete="current-password" required />
      </Field>
      <Button type="submit" disabled={pending}>{pending ? t.signingIn : t.signIn}</Button>
    </form>
  );
}
