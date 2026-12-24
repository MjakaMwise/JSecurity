import { Link } from "react-router-dom";
import LegalPage from "@/components/LegalPage";
import { site } from "@/content/site";
import { usePageMeta } from "@/hooks/usePageMeta";

const Terms = () => {
  usePageMeta({
    title: `Terms of Use | ${site.name}`,
    description: `Terms for using the website of ${site.name}.`,
  });

  return (
    <LegalPage title="Terms of Use" updated="24 December 2026">
      <p>These terms are for this website. They do not cover our security services.</p>

      <h2>Not for emergencies</h2>
      <p>
        Do not use this website to report an emergency. In Kenya, call the police on <a href="tel:999">999</a>,{" "}
        <a href="tel:112">112</a> or <a href="tel:911">911</a>.
      </p>

      <h2>Information, not a contract</h2>
      <p>
        This website describes our services in general. What we do for you, when and at what price is agreed in a
        separate written contract.
      </p>

      <h2>Articles</h2>
      <p>
        The articles in our blog are general information, not legal or professional advice. We check them, but rules and
        facts can change after the date shown.
      </p>

      <h2>Links</h2>
      <p>We link to other websites as sources. Their owners are responsible for what is on them.</p>

      <h2>Using our texts</h2>
      <p>You are welcome to link to our pages and to quote from them with the source. Please ask before you copy more.</p>

      <h2>Your data</h2>
      <p>Our <Link to="/privacy">privacy policy</Link> explains what happens with your data.</p>
    </LegalPage>
  );
};

export default Terms;
