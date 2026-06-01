import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useEffect } from "react";
import {
  Activity,
  Heart,
  Stethoscope,
  CalendarDays,
  ShieldCheck,
  FileText,
  Phone,
  MapPin,
  Mail,
  ArrowRight,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Logo } from "@/components/Logo";
import { useAuth, dashboardPathFor } from "@/lib/auth";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Riverside General Hospital — Modern Healthcare Management" },
      {
        name: "description",
        content:
          "Riverside General Hospital connects patients, doctors and administrators in one secure healthcare platform.",
      },
      { property: "og:title", content: "Riverside General Hospital" },
      {
        property: "og:description",
        content: "Modern hospital management for patients, doctors and administrators.",
      },
    ],
  }),
  component: LandingPage,
});

const services = [
  { icon: Stethoscope, title: "General Medicine", desc: "Expert consultations across specialties." },
  { icon: Heart, title: "Cardiology", desc: "Advanced heart care and diagnostics." },
  { icon: Activity, title: "Emergency Care", desc: "24/7 emergency response and trauma." },
  { icon: FileText, title: "Diagnostics & Labs", desc: "Modern imaging and laboratory services." },
];

const features = [
  { icon: CalendarDays, title: "Online Appointments", desc: "Book and track visits in seconds." },
  { icon: FileText, title: "Digital Records", desc: "Secure access to your medical history." },
  { icon: ShieldCheck, title: "Privacy First", desc: "Role-based access keeps data safe." },
];

function LandingPage() {
  const { session, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && session) router.navigate({ to: dashboardPathFor(session.role) });
  }, [loading, session, router]);

  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <header className="sticky top-0 z-20 border-b bg-card/80 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Logo />
          <nav className="hidden items-center gap-6 text-sm font-medium text-muted-foreground md:flex">
            <a href="#services" className="hover:text-foreground">Services</a>
            <a href="#features" className="hover:text-foreground">Features</a>
            <a href="#doctors" className="hover:text-foreground">Doctors</a>
            <a href="#contact" className="hover:text-foreground">Contact</a>
          </nav>
          <div className="flex items-center gap-2">
            <Button asChild variant="ghost" size="sm">
              <Link to="/login">Login</Link>
            </Button>
            <Button asChild size="sm">
              <Link to="/signup">Create Patient Account</Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-secondary/10" aria-hidden />
        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
                <span className="h-2 w-2 rounded-full bg-secondary" />
                Trusted healthcare since 1972
              </div>
              <h1 className="mt-5 text-4xl font-bold leading-tight tracking-tight text-foreground sm:text-5xl lg:text-6xl">
                Healthcare, simplified for everyone.
              </h1>
              <p className="mt-5 max-w-xl text-lg text-muted-foreground">
                Riverside General Hospital brings patients, doctors, and administrators
                together in one secure digital platform — appointments, records, and
                prescriptions in one place.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild size="lg">
                  <Link to="/signup">
                    Create Patient Account <ArrowRight className="ml-1 h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link to="/login">Login to your portal</Link>
                </Button>
              </div>
            </div>
            <div className="relative">
              <div className="rounded-2xl border bg-card p-6 shadow-xl">
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { label: "Specialists", value: "120+" },
                    { label: "Patients Served", value: "85k" },
                    { label: "Beds Available", value: "450" },
                    { label: "Years of Care", value: "50+" },
                  ].map((s) => (
                    <div key={s.label} className="rounded-lg bg-muted p-4">
                      <div className="text-2xl font-bold text-primary">{s.value}</div>
                      <div className="text-xs uppercase tracking-wider text-muted-foreground">
                        {s.label}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-5 flex items-center gap-3 rounded-lg border bg-background p-4">
                  <ShieldCheck className="h-5 w-5 text-secondary" />
                  <div className="text-sm text-foreground">
                    HIPAA-aligned, role-based access for patients, doctors & admins.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-foreground">About Riverside General</h2>
          <p className="mt-4 text-muted-foreground">
            For over five decades we've delivered compassionate, evidence-based care to our
            community. Our digital management system extends the same standard of care online —
            making healthcare faster, clearer, and more connected.
          </p>
        </div>
      </section>

      {/* Services */}
      <section id="services" className="bg-muted/40 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Our Services
          </h2>
          <p className="mt-2 text-muted-foreground">Comprehensive care across departments.</p>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {services.map((s) => (
              <Card key={s.title}>
                <CardContent className="p-6">
                  <div className="grid h-11 w-11 place-items-center rounded-lg bg-primary/10 text-primary">
                    <s.icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-foreground">{s.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{s.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Built for modern healthcare
        </h2>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {features.map((f) => (
            <Card key={f.title}>
              <CardContent className="p-6">
                <div className="grid h-11 w-11 place-items-center rounded-lg bg-secondary/10 text-secondary">
                  <f.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-foreground">{f.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{f.desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Doctors highlight */}
      <section id="doctors" className="bg-muted/40 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Meet our specialists
              </h2>
              <p className="mt-2 text-muted-foreground">
                A multidisciplinary team committed to your wellbeing.
              </p>
            </div>
          </div>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { name: "Dr. Amara Johnson", spec: "Cardiology" },
              { name: "Dr. Liam Park", spec: "Pediatrics" },
              { name: "Dr. Sofia Martínez", spec: "Neurology" },
            ].map((d) => (
              <Card key={d.name}>
                <CardContent className="flex items-center gap-4 p-6">
                  <div className="grid h-14 w-14 place-items-center rounded-full bg-primary/10 text-primary">
                    <Stethoscope className="h-6 w-6" />
                  </div>
                  <div>
                    <div className="font-semibold text-foreground">{d.name}</div>
                    <div className="text-sm text-muted-foreground">{d.spec}</div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-3">
          <Card>
            <CardContent className="p-6">
              <Phone className="h-5 w-5 text-primary" />
              <div className="mt-3 text-sm font-semibold text-foreground">Phone</div>
              <div className="text-sm text-muted-foreground">+1 (555) 123-4567</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <Mail className="h-5 w-5 text-primary" />
              <div className="mt-3 text-sm font-semibold text-foreground">Email</div>
              <div className="text-sm text-muted-foreground">care@riversidegeneral.org</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <MapPin className="h-5 w-5 text-primary" />
              <div className="mt-3 text-sm font-semibold text-foreground">Address</div>
              <div className="text-sm text-muted-foreground">
                1240 Riverside Blvd, Springfield
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-card">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row sm:px-6 lg:px-8">
          <Logo />
          <div className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} Riverside General Hospital. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
