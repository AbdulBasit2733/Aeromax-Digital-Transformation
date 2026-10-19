import Image from "next/image";

const projects = [
  { slug: "abs-airtech", title: "ABS Airtech", type: "88 HP Midea VRF System", location: "Chikaltha MIDC, Aurangabad", duration: "1 week", scope: "Installation and commissioning of an advanced VRF HVAC system to ensure efficient climate control for the facility.", outcome: "The project was completed within the stipulated time frame, ensuring seamless operation and optimal performance of the system." },
  { slug: "nathfoil-project", title: "Nathfoil Project", type: "76 HP Bluestar VRF System", location: "Shendra DMIC, Auric City, Aurangabad", duration: "3 weeks", scope: "Supply, installation, and testing commissioning of an advanced VRF HVAC system to ensure efficient climate control for the facility.", outcome: "The project was completed within the stipulated time frame, ensuring seamless operation and optimal performance of the system." },
  { slug: "warren-remedies-pvt-ltd", title: "Warren Remedies Pvt. Ltd.", type: "66 HP Carrier VRF System", location: "Shendra DMIC, Auric City, Aurangabad", duration: "2 weeks", scope: "Execution, testing, and commissioning of an advanced VRF HVAC system to ensure efficient climate control for the facility.", outcome: "The project was completed within the stipulated time frame, ensuring seamless operation and optimal performance of the system." },
];

export default function ProjectsPage() {
  return <main className="detail-page"><div className="detail-shell"><a className="back-link" href="/">← Back to Aeromax</a><p className="eyebrow amber">03 / Selected work</p><h1>Projects that<br /><em>perform.</em></h1><div className="detail-project-list">{projects.map((project, index) => <a className="detail-project-card" href={`/projects/${project.slug}`} key={project.slug}><div className="detail-project-image"><Image src="/aeromax-hero.png" alt="Aeromax engineering project" fill className="cover-image" /></div><div><span className="detail-kicker">0{index + 1} / {project.type}</span><h2>{project.title}</h2><p>{project.location}</p><span className="detail-arrow">View project ↗</span></div></a>)}</div></div></main>;
}
