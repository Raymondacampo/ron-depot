"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";

import { textLinkPrimaryClass } from "@/components/shop/shop-styles";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link } from "@/lib/i18n/navigation";
import {
  forgotPasswordAction,
  resetPasswordAction,
  signInAction,
  signUpAction,
  type FormState,
} from "@/server/actions";

const initialState: FormState = {};

function Errors({ state }: { state: FormState }) {
  if (!state.error && !state.ok) {
    return null;
  }
  return (
    <p role={state.error ? "alert" : "status"} className="rounded-md border border-border px-3 py-2 text-sm">
      {state.error ?? state.ok}
    </p>
  );
}

export function SignInForm({ nextPath }: { nextPath: string }) {
  const t = useTranslations("Auth");
  const [state, action, pending] = useActionState(signInAction, initialState);

  return (
    <form action={action} className="grid gap-4">
      <input type="hidden" name="next" value={nextPath} />
      <Errors state={state} />
      <div className="grid gap-2">
        <Label htmlFor="email">{t("email")}</Label>
        <Input id="email" name="email" type="email" autoComplete="email" required />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="password">{t("password")}</Label>
        <Input id="password" name="password" type="password" autoComplete="current-password" required />
      </div>
      <Button type="submit" variant="commit" disabled={pending}>
        {t("submitSignIn")}
      </Button>
      <Link href="/forgot-password" className={textLinkPrimaryClass}>
        {t("forgot")}
      </Link>
      <p className="text-sm">
        {t("noAccount")}{" "}
        <Link href={`/sign-up?next=${encodeURIComponent(nextPath)}`} className="font-medium text-primary">
          {t("create")}
        </Link>
      </p>
    </form>
  );
}

export function SignUpForm({ nextPath }: { nextPath: string }) {
  const t = useTranslations("Auth");
  const [state, action, pending] = useActionState(signUpAction, initialState);

  return (
    <form action={action} className="grid gap-4">
      <input type="hidden" name="next" value={nextPath} />
      <Errors state={state} />
      <div className="grid gap-2">
        <Label htmlFor="name">{t("name")}</Label>
        <Input id="name" name="name" autoComplete="name" required />
        {state.fieldErrors?.name ? <p className="text-sm">{state.fieldErrors.name[0]}</p> : null}
      </div>
      <div className="grid gap-2">
        <Label htmlFor="email">{t("email")}</Label>
        <Input id="email" name="email" type="email" autoComplete="email" required />
        {state.fieldErrors?.email ? <p className="text-sm">{state.fieldErrors.email[0]}</p> : null}
      </div>
      <div className="grid gap-2">
        <Label htmlFor="password">{t("password")}</Label>
        <Input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required aria-describedby="password-hint" />
        <p id="password-hint" className="text-sm text-muted-foreground">{t("passwordHint")}</p>
        {state.fieldErrors?.password ? <p className="text-sm">{state.fieldErrors.password[0]}</p> : null}
      </div>
      <Button type="submit" variant="commit" disabled={pending}>
        {t("submitSignUp")}
      </Button>
      <p className="text-sm">
        {t("hasAccount")}{" "}
        <Link href={`/sign-in?next=${encodeURIComponent(nextPath)}`} className="font-medium text-primary">
          {t("submitSignIn")}
        </Link>
      </p>
    </form>
  );
}

export function ForgotPasswordForm() {
  const t = useTranslations("Auth");
  const [state, action, pending] = useActionState(forgotPasswordAction, initialState);

  return (
    <form action={action} className="grid gap-4">
      <Errors state={state} />
      <div className="grid gap-2">
        <Label htmlFor="email">{t("email")}</Label>
        <Input id="email" name="email" type="email" autoComplete="email" required />
        {state.fieldErrors?.email ? <p className="text-sm">{state.fieldErrors.email[0]}</p> : null}
      </div>
      <Button type="submit" variant="commit" disabled={pending}>
        {t("submitForgot")}
      </Button>
    </form>
  );
}

export function ResetPasswordForm({ token }: { token: string }) {
  const t = useTranslations("Auth");
  const [state, action, pending] = useActionState(resetPasswordAction, initialState);

  return (
    <form action={action} className="grid gap-4">
      <input type="hidden" name="token" value={token} />
      <Errors state={state} />
      <div className="grid gap-2">
        <Label htmlFor="password">{t("password")}</Label>
        <Input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required />
        {state.fieldErrors?.password ? <p className="text-sm">{state.fieldErrors.password[0]}</p> : null}
      </div>
      <Button type="submit" variant="commit" disabled={pending}>
        {t("submitReset")}
      </Button>
      {state.ok ? (
        <Link href="/sign-in" className={textLinkPrimaryClass}>
          {t("submitSignIn")}
        </Link>
      ) : null}
    </form>
  );
}
