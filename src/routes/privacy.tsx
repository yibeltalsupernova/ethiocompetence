import { createFileRoute } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { InfoPageShell } from "@/components/info/InfoPageShell";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy policy | EthioCivil Prep" },
      {
        name: "description",
        content:
          "Learn how EthioCivil Prep handles accounts, study progress, notes, support messages, device storage, and visitor analytics.",
      },
      { property: "og:title", content: "Privacy policy | EthioCivil Prep" },
      {
        property: "og:description",
        content:
          "How EthioCivil Prep stores and uses your account, study, and support information.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PrivacyPage,
});

function PolicySection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-border bg-card p-4 sm:p-5">
      <h2 className="text-base font-bold">{title}</h2>
      <div className="mt-2.5 space-y-3 text-sm leading-6 text-muted-foreground">{children}</div>
    </section>
  );
}

function PrivacyPage() {
  return (
    <InfoPageShell
      title="Privacy policy"
      description="This policy explains what EthioCivil Prep stores, why it is used, and the choices you have. Last updated December 5, 2026."
    >
      <div className="space-y-4">
        <PolicySection title="Who we are">
          <p>
            EthioCivil Prep is an independent exam preparation guide operated by Yibeltal Tegene. It
            is not affiliated with the Ethiopian Civil Service Commission. For privacy questions,
            email{" "}
            <a
              className="font-medium text-primary hover:underline"
              href="mailto:Yibeltaltegene30@gmail.com"
            >
              Yibeltaltegene30@gmail.com
            </a>{" "}
            or call{" "}
            <a className="font-medium text-primary hover:underline" href="tel:+251912973146">
              +251 912 973 146
            </a>
            .
          </p>
        </PolicySection>

        <PolicySection title="Information the app handles">
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <strong className="font-semibold text-foreground">Account details:</strong> your email
              address and sign-in method. Email and password sign-in is handled by our
              authentication provider; your password is not stored in the app’s study data.
            </li>
            <li>
              <strong className="font-semibold text-foreground">Profile details:</strong> the names,
              phone number, and institution you choose to enter.
            </li>
            <li>
              <strong className="font-semibold text-foreground">Study activity:</strong> completed
              units, reading preferences, highlights, bookmarks, notes, exam settings, scores, and
              exam history.
            </li>
            <li>
              <strong className="font-semibold text-foreground">Support messages:</strong> feedback
              you send through the app and the time it was sent.
            </li>
            <li>
              <strong className="font-semibold text-foreground">Test payment records:</strong> the
              Telebirr test transfer reference you submit, amount, submission time, review status,
              and reviewer account. Only you and authorized approvers can see your transfer request.
              Chapa demo upgrades also record an amount, status, and reference. No real payment is
              charged, and the app does not collect card, bank, or wallet credentials.
            </li>
          </ul>
        </PolicySection>

        <PolicySection title="How information is used">
          <p>Information is used to:</p>
          <ul className="list-disc space-y-2 pl-5">
            <li>provide the study guide, unit checks, saved library, and practice exams;</li>
            <li>keep your progress and settings available across devices when you sign in;</li>
            <li>respond to questions, corrections, and support requests;</li>
            <li>review test transfer requests, record demo exam-bank upgrades, and keep the service secure; and</li>
            <li>understand overall site use, reliability, and performance.</li>
          </ul>
        </PolicySection>

        <PolicySection title="Accounts and device storage">
          <p>
            You can study without an account. Guest progress, preferences, notes, and other app
            state are saved in your browser’s local storage on that device. Signed-in users also
            have a local copy, while their profile and study data sync to our backend so it can be
            restored on another device.
          </p>
          <p>
            Signing in stores an authentication session in your browser. The app also saves its
            files in a browser cache so previously loaded parts can open offline. Signing out
            removes the app’s current local study state and authentication session; you can clear
            remaining site data and cached files through your browser settings.
          </p>
        </PolicySection>

        <PolicySection title="Services that process data">
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <strong className="font-semibold text-foreground">Lovable Cloud</strong> provides
              hosting, authentication, and the database used for signed-in accounts and synced app
              data. Account and study records are associated with your user account.
            </li>
            <li>
              <strong className="font-semibold text-foreground">Google sign-in</strong> is used only
              when you choose it. Google handles that sign-in under its own privacy terms and shares
              the account details needed to authenticate you.
            </li>
            <li>
              <strong className="font-semibold text-foreground">Google Fonts</strong> serves the
              fonts used by the app. Your browser connects to Google to download those font files.
            </li>
            <li>
              <strong className="font-semibold text-foreground">Lovable analytics</strong> provides
              the visit statistics described below.
            </li>
          </ul>
          <p>
            We do not sell your personal information. Because Telebirr and Chapa checkout is a demo,
            no payment information is currently sent to either payment provider.
          </p>
        </PolicySection>

        <PolicySection title="Visitor analytics">
          <p>
            Lovable’s analytics uses no cookies, stores nothing on the visitor’s device, doesn’t
            keep IP addresses and doesn’t identify visitors. Lovable collects this data for us.{" "}
            <a
              className="font-medium text-primary hover:underline"
              href="https://lovable.dev/privacy"
              target="_blank"
              rel="noreferrer"
            >
              Lovable’s privacy policy
            </a>{" "}
            explains how it handles it.
          </p>
          <p>
            It records the pages visited, where visitors came from, their country, browser,
            operating system and device type, how long they stay, how fast pages load, errors, and
            which buttons and links they click.
          </p>
          <p>
            We record clicks and other actions for every visitor, unless your browser sends a Global
            Privacy Control signal.
          </p>
          <p>
            We count basic visit statistics for every visitor: pages visited, time on page, page
            speed and errors. This uses no cookies and doesn’t identify you.
          </p>
          <p>Detailed data is kept for 90 days and daily summaries for a year.</p>
        </PolicySection>

        <PolicySection title="Cookies">
          <p>
            Our hosting provider sets one strictly necessary cookie. It makes sure every page you
            load comes from the same version of the site. It holds no information about you and
            expires within 7 days.
          </p>
          <p>
            The app’s local storage and offline cache are separate from this hosting cookie. The app
            does not use advertising cookies or advertising pixels.
          </p>
        </PolicySection>

        <PolicySection title="Retention and your choices">
          <p>
            Account and synced study information is kept while your account is active and as needed
            to provide support, maintain security, and meet legal obligations. You can edit your
            profile, remove highlights and bookmarks, and delete notes in the app.
          </p>
          <p>
            You may use the app as a guest, clear this site’s data in your browser, or email us to
            request access to, correction of, or deletion of your account and synced information.
            Some records may need to be kept where required for security or legal reasons.
          </p>
        </PolicySection>

        <PolicySection title="Security, location, and changes">
          <p>
            We use access controls designed to keep each signed-in user’s records separate. No
            online service can guarantee absolute security, so please use a unique password and keep
            your sign-in details private.
          </p>
          <p>
            Our service providers may process information in countries other than Ethiopia. Their
            own terms and safeguards apply to that processing.
          </p>
          <p>
            This policy may change as the app develops. The latest version will always be posted
            here with an updated date.
          </p>
        </PolicySection>
      </div>
    </InfoPageShell>
  );
}
