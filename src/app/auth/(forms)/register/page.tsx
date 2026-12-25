"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Field } from "@/app/ui/field";
import { registerUser } from "../../api/auth";
import { errorText } from "../../api/axios";
import { registerSchema, type RegisterInput } from "../../schema";

export default function RegisterPage() {
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");

  const { register, handleSubmit,  formState } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
  });
  const { errors, isSubmitting } = formState;

  async function onSubmit(data: RegisterInput) {
    try {
      setError("");
      await registerUser(data);
      location.replace("/workspaces");
    } catch (error) {
      setError(errorText(error, "CONFLICT", "Этот email уже зарегистрирован"));
    }
  }

  return (
    <>
      <h1 className="mb-7 text-4xl font-semibold">Регистрация</h1>

      <form onSubmit={handleSubmit(onSubmit)} method="post" noValidate className="space-y-5">
        <Field label="Имя" error={errors.display_name?.message}>
          <input className="input" {...register("display_name")} />
        </Field>

        <Field label="Email" error={errors.email?.message}>
          <input type="email" className="input" {...register("email")} />
        </Field>

        <Field label="Пароль, от 8 символов" error={errors.password?.message}>
          <input type={show ? "text" : "password"} className="input" {...register("password")} />
        </Field>

        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" onChange={() => setShow(!show)} />
          Показать пароль
        </label>

        {error && <p className="error">{error}</p>}

        <button className="button w-full" disabled={isSubmitting}>Создать аккаунт</button>
      </form>

      <p className="mt-6 text-muted">
        Уже есть аккаунт?{" "}
        <Link href="/auth/login" className="link text-ink">
          Войти
        </Link>
      </p>
    </>
  );
}
