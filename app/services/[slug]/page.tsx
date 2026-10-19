const services: Record<string, { title: string; text: string }> = {
  mechanical: { title: "Mechanical", text: "Advanced mechanical systems designed for efficiency, durability, and seamless integration across diverse engineering applications." },
  electrical: { title: "Electrical", text: "Reliable electrical installations and systems tailored to power modern infrastructure with safety and energy efficiency." },
  plumbing: { title: "Plumbing", text: "Comprehensive plumbing solutions for water supply, drainage, and sanitation, ensuring reliability and compliance with industry standards." },
  hvac: { title: "HVAC", text: "Cutting-edge HVAC solutions for optimal climate control, energy efficiency, and indoor air quality in residential and commercial spaces." },
  "green-environment-solutions": { title: "Green Environment Solutions", text: "Eco-friendly solutions promoting sustainability through renewable energy, resource conservation, waste reduction, and energy-efficient technologies." },
};

export default async function ServiceDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const service = services[slug] ?? services.mechanical;
  return <main className="detail-page"><div className="detail-shell"><a className="back-link" href="/#services">← Back to services</a><p className="eyebrow amber">02 / What we do</p><div className="service-detail-card"><span className="detail-kicker">Aeromax capability</span><h1>{service.title}</h1><p>{service.text}</p><a className="button button-amber" href="/#contact">Discuss your project <span>↗</span></a></div></div></main>;
}
