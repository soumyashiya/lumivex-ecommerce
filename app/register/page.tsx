'use client';

import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/components/providers/AuthProvider';
import { AuthField, AuthShell, FieldGroup, FormError } from '@/components/account/AuthForm';

export default function RegisterPage() {
  return (
    <Suspense fallback={null}>
      <RegisterForm />
    </Suspense>
  );
}

function RegisterForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get('next') || '/';
  const { register, user } = useAuth();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    date_of_birth: '',
    nationality: '',
    country_of_residence: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) router.replace(next);
  }, [user, next, router]);

  const onChange = (field: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await register(form);
      router.replace(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      active="register"
      next={next}
      title="Create account"
      alternative={
        <p className="mt-6 text-center text-[13px] text-grey-500">
          Already have an account?{' '}
          <Link
            href={`/login?next=${encodeURIComponent(next)}`}
            data-tap
            className="underline-offset-4 hover:underline font-medium text-black"
          >
            Sign in
          </Link>
        </p>
      }
    >
      <form onSubmit={onSubmit} className="mt-md space-y-5 tablet:mt-8">
        <FieldGroup title="Sign-in details">
          <AuthField label="Full name" value={form.name} onChange={onChange('name')} required autoComplete="name" />
          <AuthField label="Email address" type="email" value={form.email} onChange={onChange('email')} required autoComplete="email" />
          <AuthField label="Password" type="password" value={form.password} onChange={onChange('password')} required autoComplete="new-password" />
        </FieldGroup>
        <FieldGroup title="About you">
          <AuthField label="Date of birth" type="date" value={form.date_of_birth} onChange={onChange('date_of_birth')} required autoComplete="bday" />
          <AuthField label="Nationality" value={form.nationality} onChange={onChange('nationality')} required placeholder="British" />
          <AuthField label="Country of residence" value={form.country_of_residence} onChange={onChange('country_of_residence')} required placeholder="United Kingdom" autoComplete="country-name" />
        </FieldGroup>

        {error && <FormError>{error}</FormError>}

        <button
          type="submit"
          disabled={loading}
          className="btn btn-primary btn-lg w-full"
        >
          {loading ? 'Creating account…' : 'Create account'}
        </button>
      </form>
    </AuthShell>
  );
}
