import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight, Globe, Mail, Phone, UserRound } from "lucide-react";
import { InfoPageShell } from "@/components/info/InfoPageShell";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact us | EthioCivil Prep" },
      {
        name: "description",
        content:
          "Contact Yibeltal Tegene about EthioCivil Prep by email, phone, or through the NovaSpark website.",
      },
      { property: "og:title", content: "Contact us | EthioCivil Prep" },
      {
        property: "og:description",
        content:
          "Questions, corrections, or feedback about EthioCivil Prep? Get in touch directly.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ContactPage,
});

const contactDetails = [
  {
    label: "Name",
    value: "Yibeltal Tegene",
    note: "Developer and support",
    icon: UserRound,
  },
  {
    label: "Website",
    value: "novaspark-eight.vercel.app",
    href: "https://novaspark-eight.vercel.app/",
    note: "Visit NovaSpark",
    icon: Globe,
    external: true,
  },
  {
    label: "Email",
    value: "Yibeltaltegene30@gmail.com",
    href: "mailto:Yibeltaltegene30@gmail.com",
    note: "Best for questions and corrections",
    icon: Mail,
  },
  {
    label: "Phone",
    value: "+251 912 973 146",
    href: "tel:+251912973146",
    note: "Call from Ethiopia or abroad",
    icon: Phone,
  },
];

function ContactPage() {
  return (
    <InfoPageShell
      title="Contact us"
      description="Questions, corrections, or feedback about EthioCivil Prep? Reach out directly using any of the details below."
    >
      <div className="space-y-3">
        {contactDetails.map((item) => {
          const Icon = item.icon;
          const content = (
            <>
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
                <Icon className="h-5 w-5" strokeWidth={1.9} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-xs font-semibold text-muted-foreground">
                  {item.label}
                </span>
                <span className="mt-0.5 block break-words text-sm font-bold">{item.value}</span>
                <span className="mt-0.5 block text-xs text-muted-foreground">{item.note}</span>
              </span>
              {item.href && (
                <ArrowUpRight
                  className="h-4 w-4 shrink-0 text-muted-foreground"
                  aria-hidden="true"
                />
              )}
            </>
          );

          return item.href ? (
            <a
              key={item.label}
              href={item.href}
              target={item.external ? "_blank" : undefined}
              rel={item.external ? "noreferrer" : undefined}
              className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4 transition hover:border-primary/40 hover:bg-accent/40"
            >
              {content}
            </a>
          ) : (
            <div
              key={item.label}
              className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4"
            >
              {content}
            </div>
          );
        })}
      </div>

      <section className="mt-5 rounded-2xl border border-border bg-card p-4">
        <h2 className="text-sm font-bold">Reporting a study question</h2>
        <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
          Include the unit number and the question or paragraph you noticed. A screenshot is helpful
          when something does not display correctly.
        </p>
        <a
          href="mailto:Yibeltaltegene30@gmail.com?subject=EthioCivil%20Prep%20feedback"
          className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-95"
        >
          <Mail className="h-4 w-4" /> Write an email
        </a>
      </section>
    </InfoPageShell>
  );
}
