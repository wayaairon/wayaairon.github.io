import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6">
      <h1 className="font-serif text-4xl font-bold text-primary">Page not found</h1>
      <Link href="/" className="mt-5 inline-block text-sm font-medium text-accent underline-offset-4 hover:text-accent-hover hover:underline">
        Return to the homepage
      </Link>
    </section>
  );
}
