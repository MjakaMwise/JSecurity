import { Link } from "react-router-dom";
import LegalPage from "@/components/LegalPage";
import { site } from "@/content/site";
import { usePageMeta } from "@/hooks/usePageMeta";
import { getServerAddress } from "@/lib/server";
import { canBeReached, getFormMode, usesOwnServer } from "@/lib/contact";

const Privacy = () => {
  usePageMeta({
    title: `Privacy Policy | ${site.name}`,
    description: `What the website of ${site.name} does with your data, and which rights you have.`,
  });
  const mode = getFormMode();

  return (
    <LegalPage title="Privacy Policy" updated="24 December 2026">
      <p>
        This page explains what happens with your data when you use the website of {site.name}, {site.location}.
      </p>

      <h2>When you look at the website</h2>
      <p>
        We do not use advertising, visitor statistics or cookies on these pages. Your browser remembers, until you
        close the tab, that you have seen the opening animation and how far you have scrolled. This is not sent to us.
      </p>
      <p>
        The company that hosts this website and Google Fonts, which delivers the lettering, receive your internet
        address, because your browser asks them for the files. Links to other websites lead to pages with their own
        privacy rules.
      </p>

      {getServerAddress() && (
        <p>
          Our own server delivers articles, reviews, services and team members, so it receives your internet address
          too. When our staff sign in, their browser keeps a sign-in key until they sign out.
        </p>
      )}

      <h2>When you contact us</h2>
      {mode === "service" && (
        <p>
          The contact form sends us your name, email address and message, and your phone number and company if you enter
          them. {usesOwnServer()
            ? "We store this data on our own server, where only signed-in staff of ours can read it. Against misuse, the server also keeps a scrambled form of your internet address for about a day."
            : "A form service receives this data and passes it on to us."}
        </p>
      )}
      {mode === "whatsapp" && (
        <p>
          The contact form writes a message and opens it in WhatsApp. Nothing leaves this page until you press the
          button, and we receive the message only when you press send in WhatsApp. WhatsApp has its own privacy rules.
        </p>
      )}
      {mode === "email" && (
        <p>
          The contact form writes a message and opens it in your email app. We receive it only when you send it there.
        </p>
      )}
      {!canBeReached() && <p>This website has no contact form at the moment and collects no messages.</p>}
      <p>
        We use what you send us only to answer you and to prepare the service you ask for, and we keep it only as long
        as we need it for that or as the law requires.
      </p>

      <h2>Your rights</h2>
      <p>Under Kenya's Data Protection Act of 2019 you can:</p>
      <ul>
        <li>ask what we use your data for</li>
        <li>see the data we hold about you</li>
        <li>object to its use</li>
        <li>have false or misleading data corrected or deleted</li>
      </ul>
      {canBeReached() && <p>To do so, use the details in our <Link to="/#contact">contact section</Link>.</p>}
      <p>
        You can also complain to the Office of the Data Protection Commissioner
        at <a href="https://www.odpc.go.ke" target="_blank" rel="noopener noreferrer">www.odpc.go.ke</a>.
      </p>
    </LegalPage>
  );
};

export default Privacy;
