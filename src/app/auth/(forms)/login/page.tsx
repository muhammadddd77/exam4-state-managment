"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Field } from "@/app/ui/field";
import { login } from "../../api/auth";
import { errorText } from "../../api/axios";
import { loginSchema, type LoginInput } from "../../schema";

export default function LoginPage() {
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");

  const { register, handleSubmit, formState } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  })
  const { errors, isSubmitting } = formState;

  async function onSubmit(data: LoginInput) {
    try {
      setError("");
      await login(data);
      window.location.replace("/workspaces");
    } catch (error) {
      setError(errorText(error, "UNAUTHORIZED", "Неверный email или пароль"));
    }
  }

  return (
    <>
      <h1 className="mb-7 text-4xl font-semibold">Вход</h1>

      <form onSubmit={handleSubmit(onSubmit)} method="post" noValidate className="space-y-5">
        <Field label="Email" error={errors.email?.message}>
          <input type="email" className="input" {...register("email")} />
        </Field>

        <Field label="Пароль" error={errors.password?.message}>
          <input type={show ? "text" : "password"} className="input" {...register("password")} />
        </Field>

        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" onChange={() => setShow(!show)} />
          Показать пароль
        </label>

        {error && <p className="error">{error}</p>}

        <button className="button w-full" disabled={isSubmitting}>
          Войти
        </button>
      </form>

      <p className="mt-6 text-muted">Нет аккаунта?{" "}<Link href="/auth/register" className="link text-ink">Зарегистрироваться</Link></p>
    </>
  );
}
