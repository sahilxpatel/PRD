export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex min-h-[calc(100vh-120px)] w-full max-w-5xl items-center justify-center px-6 py-16">
      {children}
    </div>
  );
}
