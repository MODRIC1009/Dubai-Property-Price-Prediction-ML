"use client";
import Link from "next/link";
import { useState } from "react";
import { findGuideAnswers, type GuideAnswer } from "@/lib/guide";
import { PageHeading } from "./ui";

export function EvidenceGuide() {
  const [question, setQuestion] = useState("");
  const [answers, setAnswers] = useState<GuideAnswer[] | null>(null);
  const [submitted, setSubmitted] = useState("");
  function ask(value: string) {
    setQuestion(value); setSubmitted(value.trim()); setAnswers(findGuideAnswers(value));
  }
  return <div className="page">
    <PageHeading eyebrow="ANSWERS WITH CONTEXT" title="Ask the evidence guide."
      description="Find explanations, community guides and the sources behind Atlas. This guide searches authored information locally; it is not a generative AI adviser." />
    <form className="panel guide-form" onSubmit={event => { event.preventDefault(); ask(question); }}>
      <label htmlFor="guide-question">Your question</label>
      <input id="guide-question" value={question} maxLength={500} required placeholder="Does Sharjah have market data?" aria-describedby="guide-help"
        onChange={event => setQuestion(event.target.value)} />
      <p id="guide-help">Search in English, or use an exact community name in English or Arabic. Questions stay in this pageâ€™s memory and are cleared when you leave or reload.</p>
      <div className="guide-actions"><button className="button primary" type="submit">Find answers</button>
        <button className="button" type="button" onClick={() => { setQuestion(""); setSubmitted(""); setAnswers(null); }}>Clear question</button></div>
    </form>
    <section className="section" aria-label="Example questions"><h2>Start with a question</h2><div className="guide-actions">
      {["Which emirates have data?", "Can I get a property valuation?", "How do I compare communities?"].map(example =>
        <button className="button" key={example} onClick={() => ask(example)}>{example}</button>)}
    </div></section>
    <p role="status" aria-live="polite">{answers === null ? "" : answers.length ? `${answers.length} relevant explanations found.` : "No supported answer found. Try a topic such as rental, mortgage, coverage or a community name."}</p>
    {answers !== null && <section className="section guide-results" aria-label="Guide answers"><h2>Results for: {submitted || "empty question"}</h2>
      {answers.map(answer => <article className="panel section" key={answer.id}><h3>{answer.title}</h3><p>{answer.text}</p><Link className="button" href={answer.href}>Read more: {answer.title}</Link></article>)}
      {!answers.length && <Link className="button" href="/methodology">Review data and limitations</Link>}
    </section>}
  </div>;
}

