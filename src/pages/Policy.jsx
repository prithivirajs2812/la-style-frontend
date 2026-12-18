// src/pages/Policy.jsx
// One template for every policy page; the wording lives in src/content/policies.js.
import { Link, useParams } from 'react-router-dom';
import PageHeading from '../components/common/PageHeading';
import NotFound from './NotFound';
import useDocumentTitle from '../hooks/useDocumentTitle';
import usePageMeta from '../hooks/usePageMeta';
import { POLICIES } from '../content/policies';

export default function Policy() {
  const { slug } = useParams();
  const policy = POLICIES[slug];

  useDocumentTitle(policy?.title);
  usePageMeta({
    title: policy ? `${policy.title} – LA Style` : undefined,
    description: policy?.intro,
  });

  if (!policy) return <NotFound />;

  return (
    <div className="page-pop">
      <PageHeading eyebrow={policy.eyebrow} title={policy.title} subtitle={policy.intro} width="max-w-3xl" />
      <div className="mx-auto max-w-3xl px-6 pb-16">
        <div className="pop-card divide-y divide-line/60 p-0">
          {policy.sections.map((s) => (
            <section key={s.heading} className="p-6 md:p-8">
              <h2 className="font-display text-xl font-medium text-ink">{s.heading}</h2>
              {s.body.map((p) => (
                <p key={p} className="mt-3 text-base leading-relaxed text-ink-soft">
                  {p}
                </p>
              ))}
            </section>
          ))}
        </div>
        <p className="mt-8 text-base text-ink-soft">
          Still have a question?{' '}
          <Link to="/contact" className="font-semibold text-link underline underline-offset-4">
            Contact us
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
