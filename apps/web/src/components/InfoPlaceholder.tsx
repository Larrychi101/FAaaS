import React from 'react';
import { ArrowLeft, Leaf } from 'lucide-react';

export default function InfoPlaceholder({ title, body }: { title: string; body: string }) {
  return <main className="info-page"><a href="/" className="info-brand"><Leaf size={19} /> FAaaS</a><section><p className="info-kicker">FIELD ASSURANCE · IKWUANO PILOT</p><h1>{title}</h1><p>{body}</p><a href="/" className="info-back"><ArrowLeft size={15} /> Back to FAaaS</a></section></main>;
}
