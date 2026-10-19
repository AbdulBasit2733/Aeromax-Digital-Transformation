"use client";

import Image from "next/image";
import { useState } from "react";

const services = [
  { number: "01", title: "Mechanical", text: "Advanced mechanical systems designed for efficiency, durability, and seamless integration across diverse engineering applications." },
  { number: "02", title: "Electrical", text: "Reliable electrical installations and systems tailored to power modern infrastructure with safety and energy efficiency." },
  { number: "03", title: "Plumbing", text: "Comprehensive plumbing solutions for water supply, drainage, and sanitation, ensuring reliability and compliance with industry standards." },
  { number: "04", title: "HVAC", text: "Cutting-edge HVAC solutions for optimal climate control, energy efficiency, and indoor air quality in residential and commercial spaces." },
  { number: "05", title: "Green Environment Solutions", text: "Eco-friendly solutions promoting sustainability through renewable energy, resource conservation, waste reduction, and energy-efficient technologies." },
];

const projects = [
  {
    title: "ABS Airtech",
    type: "88 HP Midea VRF System",
    location: "Chikaltha MIDC, Aurangabad",
    image: "/aeromax-hero.png",
  },
  {
    title: "Nathfoil Project",
    type: "76 HP Bluestar VRF System",
    location: "Shendra DMIC, Auric City, Aurangabad",
    image: "/aeromax-hero.png",
  },
  {
    title: "Warren Remedies Pvt. Ltd.",
    type: "66 HP Carrier VRF System",
    location: "Shendra DMIC, Auric City, Aurangabad",
    image: "/aeromax-hero.png",
  },
];

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  return (
    <main>
      <header className="site-header">
        <a href="#home" className="brand" aria-label="Aeromax Engineering home" onClick={closeMenu}>
          <span className="brand-mark">A</span><span>AEROMAX<span className="brand-light"> ENGINEERING</span></span>
        </a>
        <button className="menu-toggle" aria-label="Toggle navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}><span /><span /></button>
        <nav className={menuOpen ? "nav-links open" : "nav-links"}>
          <a href="#about" onClick={closeMenu}>About</a><a href="#services" onClick={closeMenu}>Services</a><a href="#projects" onClick={closeMenu}>Projects</a><a href="#approach" onClick={closeMenu}>Our approach</a>
          <a className="nav-cta" href="#contact" onClick={closeMenu}>Start a conversation <span>↗</span></a>
        </nav>
      </header>

      <section id="home" className="hero section-dark">
        <div className="hero-grid" />
        <div className="hero-copy">
          <p className="eyebrow amber">Engineering what comes next</p>
          <h1>Built for the<br /><em>future.</em> Designed<br />to endure.</h1>
          <p className="hero-intro">Aeromax Engineering delivers considered structural, civil, and project solutions for the places that shape how we live and work.</p>
          <div className="hero-actions"><a className="button button-amber" href="#projects">Explore our projects <span>↗</span></a><a className="text-link" href="#services">What we do <span>↓</span></a></div>
        </div>
        <div className="hero-image-wrap"><Image src="/aeromax-hero.png" alt="Modern structural engineering project at dusk" fill priority className="hero-image" /></div>
        <div className="hero-caption">01 <span>Precision in every detail</span></div>
      </section>

      <section id="about" className="about section-light section-pad"><div className="section-label">01 / Who we are</div><div className="about-content"><div><h2>Engineering with<br /><span>intention.</span></h2></div><div className="about-text"><p className="lead">We believe the best engineering is felt before it is seen. It is the confidence in a structure, the ease of a journey, and the quiet assurance that every detail has been considered.</p><p>From complex infrastructure to purposeful commercial spaces, Aeromax brings technical rigour and human insight together to create work that stands apart — and stands the test of time.</p><a className="inline-link" href="#approach">Discover our approach <span>↗</span></a></div></div></section>

      <section id="services" className="services section-mist section-pad"><div className="section-heading"><div className="section-label">02 / What we do</div><h2>Expertise that<br /><span>moves you forward.</span></h2></div><div className="service-grid">{services.map((service) => <a href={`/services/${service.title.toLowerCase().replaceAll(" ", "-")}`} className="service-card" key={service.number}><span className="service-number">{service.number}</span><h3>{service.title}</h3><p>{service.text}</p><span className="card-arrow">↗</span></a>)}</div></section>

      <section id="projects" className="projects section-dark section-pad"><div className="section-heading projects-heading"><div className="section-label amber">03 / Selected work</div><h2>Made to matter.</h2><a className="text-link" href="/projects">View all projects <span>↗</span></a></div><div className="project-grid">{projects.map((project, index) => <a href={`/projects/${project.title.toLowerCase().replaceAll(" ", "-")}`} className={`project-card project-${index + 1}`} key={project.title}><div className="project-image"><Image src={project.image} alt={project.title} fill className="cover-image" /></div><div className="project-meta"><div><p>{project.type}</p><h3>{project.title}</h3><span>{project.location}</span></div><span className="project-arrow">↗</span></div></a>)}</div></section>

      <section id="approach" className="approach section-light section-pad"><div className="section-label">04 / How we work</div><div className="approach-layout"><h2>Clear thinking.<br /><span>Strong outcomes.</span></h2><div className="principles"><div><b>01</b><h3>Listen closely</h3><p>Every successful project starts with understanding the ambition behind it.</p></div><div><b>02</b><h3>Think rigorously</h3><p>We turn complexity into clear, buildable solutions through disciplined expertise.</p></div><div><b>03</b><h3>Deliver together</h3><p>We stay close from first sketch to final detail, making progress visible.</p></div></div></div></section>

      <section id="contact" className="contact section-amber section-pad"><div className="contact-inner"><div><div className="section-label">05 / Start a project</div><h2>Let&apos;s build<br />something <em>lasting.</em></h2></div><div><p>Have a project in mind, or simply want to explore what is possible? We would love to hear from you.</p><a className="button button-dark" href="mailto:hello@aeromaxengineering.com">hello@aeromaxengineering.com <span>↗</span></a></div></div></section>

      <footer className="footer section-dark"><a href="#home" className="brand"><span className="brand-mark">A</span><span>AEROMAX<span className="brand-light"> ENGINEERING</span></span></a><div className="footer-links"><a href="#about">About</a><a href="#services">Services</a><a href="#projects">Projects</a><a href="#contact">Contact</a></div><p>© 2025 Aeromax Engineering. Built to endure.</p></footer>
    </main>
  );
}
