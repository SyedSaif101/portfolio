import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { certificates, projects, tracks } from "./content.js";
import { COUNT, FLUX_TOP, STACKED, peakNear, spectrumFrame, startParticles, waveToUnit } from "./particles.js";

const EMAIL = "saifgillani3@gmail.com";
const FILES = import.meta.env.VITE_FILES_BASE || import.meta.env.BASE_URL;
const newTab = { target: "_blank", rel: "noopener noreferrer" };
const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (v) => Math.min(1, Math.max(0, v));
const smoothstep = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

/* What the particles should be doing, updated by scrolling and by hovering a track name. */
const stage = { scene: "quasar", dim: 1, smooth: 0, preview: false, shown: "ai" };

function Canvas() {
  const ref = useRef(null);
  useEffect(() => startParticles(ref.current, () => (stage.preview ? { ...stage, scene: stage.shown } : stage)), []);
  return <canvas ref={ref} className="space" aria-hidden="true" />;
}

/* One scroll loop for the whole page. */
function useScroll(callback) {
  const saved = useRef(callback);
  saved.current = callback;
  useLayoutEffect(() => {
    let queued = 0;
    const run = () => { queued = 0; saved.current(); };
    const ask = () => { queued ||= requestAnimationFrame(run); };
    run();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => { cancelAnimationFrame(queued); window.removeEventListener("scroll", ask); window.removeEventListener("resize", ask); };
  }, []);
}

/* Adds .seen once, when the element first comes into view. */
function useSeen(margin = "0px 0px -18% 0px") {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { setSeen(true); observer.disconnect(); } }, { rootMargin: margin });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return [ref, seen];
}

function Rise({ as: Tag = "div", className = "", children, ...rest }) {
  const [ref, seen] = useSeen();
  return <Tag ref={ref} className={`rise ${seen ? "seen" : ""} ${className}`} {...rest}>{children}</Tag>;
}

/* Counts up from zero, keeping commas, decimals and a trailing plus. */
function CountUp({ value }) {
  const [ref, seen] = useSeen("0px 0px -8% 0px");
  const text = String(value);
  const target = parseFloat(text.replace(/,/g, ""));
  const decimals = (text.split(".")[1] || "").replace(/\D/g, "").length;
  const tail = text.replace(/^[\d.,]+/, "");
  const show = (n) => n.toLocaleString("en", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + tail;
  const [now, setNow] = useState(0);
  useEffect(() => {
    if (!seen) return undefined;
    if (still()) { setNow(target); return undefined; }
    let frame; const start = performance.now();
    const step = (time) => {
      const t = clamp((time - start) / 1500);
      setNow(target * (1 - (1 - t) ** 4));
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [seen]);
  return <span ref={ref}><span aria-hidden="true">{show(now)}</span><span className="sr">{text}</span></span>;
}

function Nav() {
  const [open, setOpen] = useState(false);
  const bar = useRef(null);
  useScroll(() => {
    const room = document.documentElement.scrollHeight - window.innerHeight;
    bar.current.style.transform = `scaleX(${room > 0 ? window.scrollY / room : 0})`;
  });
  return (
    <nav className={open ? "nav open" : "nav"} aria-label="Main" onKeyDown={(event) => event.key === "Escape" && setOpen(false)}>
      <a className="name" href="#top" onClick={() => setOpen(false)}>Syed Saif Gillani</a>
      <button type="button" aria-expanded={open} aria-controls="links" onClick={() => setOpen(!open)}>{open ? "Close" : "Menu"}</button>
      <div id="links">
        {[["about", "About"], ["work", "Work"], ["credentials", "Credentials"], ["contact", "Contact"]].map(([id, label]) => (
          <a key={id} href={`#${id}`} onClick={() => setOpen(false)}>{label}</a>
        ))}
      </div>
      <i ref={bar} className="progress" />
    </nav>
  );
}

/* "noise" is made of unsettled letters: each one keeps changing width and weight. */
function Noise() {
  const ref = useRef(null);
  useEffect(() => {
    if (still()) return undefined;
    const letters = [...ref.current.children];
    const timer = setInterval(() => {
      if (window.scrollY > window.innerHeight) return;
      letters.forEach((letter) => {
        letter.style.fontVariationSettings = `"wdth" ${62 + Math.random() * 63}, "wght" ${200 + Math.random() * 700}`;
        letter.style.transform = `translateY(${(Math.random() - 0.5) * 0.09}em)`;
      });
    }, 170);
    return () => clearInterval(timer);
  }, []);
  return <><span className="sr">noise</span><span className="noise" ref={ref} aria-hidden="true">{[..."noise"].map((letter, i) => <b key={i}>{letter}</b>)}</span></>;
}

const LINES = [["O IV", 1400], ["C IV", 1550], ["C III", 1900]];

/* Pinned while you scroll: the raw spectrum settles into the smoothed one. */
function SpectrumStory() {
  const section = useRef(null), pin = useRef(null);
  useScroll(() => {
    const box = section.current.getBoundingClientRect();
    const p = clamp(-box.top / Math.max(1, box.height - window.innerHeight));
    const smooth = smoothstep(0.3, 0.68, p);
    stage.smooth = smooth;
    pin.current.dataset.step = p < 0.32 ? 0 : p < 0.68 ? 1 : 2;
    const { base, top } = spectrumFrame(!window.matchMedia(STACKED).matches);
    pin.current.querySelectorAll(".line").forEach((label, i) => {
      const wave = LINES[i][1];
      label.style.left = `${waveToUnit(wave) * 100}%`;
      label.style.top = `${(1 - (base + (peakNear(wave) / FLUX_TOP) * (top - base))) * 50}%`;
    });
  });
  return (
    <section className="story" ref={section} data-scene="spectrum" aria-label="A quasar spectrum, before and after smoothing">
      <div className="pin" ref={pin} data-step="0">
        <div className="captions">
          <div><h2>A quasar, as the telescope recorded it</h2><p>One real spectrum from SDSS, spec-0533-51994-0119, traced from my internship report.</p></div>
          <div><h2>Smooth out the noise</h2><p>A Savitzky–Golay filter removes the random jitter and keeps the shape. Scroll back and forth to run it.</p></div>
          <div><h2>The signal was there all along</h2><p>These emission lines, from oxygen and carbon, mark it as a quasar. They are what a model learns to look for.</p></div>
        </div>
        {LINES.map(([name]) => <span className="line" key={name}>{name}</span>)}
      </div>
    </section>
  );
}

/* A paragraph that lights up word by word as it is scrolled through. */
function Lit({ children }) {
  const ref = useRef(null);
  const words = useMemo(() => children.split(" "), [children]);
  useScroll(() => {
    const box = ref.current.getBoundingClientRect(), h = window.innerHeight;
    const p = still() ? 1 : clamp((h * 0.88 - box.top) / (box.height + h * 0.36));
    [...ref.current.children].forEach((word, i) => { word.className = i / words.length < p ? "on" : ""; });
  });
  return <p className="lit" ref={ref}>{words.map((word, i) => <span key={i}>{word}{" "}</span>)}</p>;
}

function Flow({ steps }) {
  const [ref, seen] = useSeen();
  return (
    <ol ref={ref} className={seen ? "flow run" : "flow"} style={{ "--n": steps.length }} aria-label="Steps">
      {steps.map((step, i) => <li key={step} style={{ "--i": i }}>{step}</li>)}
    </ol>
  );
}

function Bars({ title, rows }) {
  const [ref, seen] = useSeen();
  return (
    <figure ref={ref} className={seen ? "bars seen" : "bars"}>
      <figcaption>{title}</figcaption>
      {rows.map(([label, value], i) => (
        <div key={label} style={{ "--i": i }}><span>{label}</span><b>{value.toFixed(1)}%</b><i style={{ "--to": value / 100 }} /></div>
      ))}
    </figure>
  );
}

function Project({ project }) {
  return (
    <Rise as="article" className="project">
      <p className="kind">{project.kind}</p>
      <h4>{project.title}</h4>
      <p>{project.description}</p>
      {project.figures && <dl className="figures">{project.figures.map(([value, label]) => <div key={label}><dt>{label}</dt><dd><CountUp value={value} /></dd></div>)}</dl>}
      {project.chart && <Bars {...project.chart} />}
      {project.flow && <Flow steps={project.flow} />}
      <p className="tools">{project.tools.join(", ")}</p>
      {project.href && <a className="link" href={`${FILES}${project.href}`} {...newTab}>{project.linkLabel}</a>}
    </Rise>
  );
}

function Work() {
  // The index shows one track's shape after another, until a name is pointed at.
  const [shown, setShown] = useState("ai");
  const held = useRef(false);
  stage.shown = shown;
  useEffect(() => {
    if (still()) return undefined;
    const timer = setInterval(() => {
      if (!stage.preview || held.current) return;
      setShown((id) => tracks[(tracks.findIndex((track) => track.id === id) + 1) % tracks.length].id);
    }, 3200);
    return () => clearInterval(timer);
  }, []);
  const hold = (id) => ({
    onPointerEnter: (event) => { if (event.pointerType === "mouse") { held.current = true; setShown(id); } },
    onPointerLeave: () => { held.current = false; },
    onFocus: () => { held.current = true; setShown(id); },
    onBlur: () => { held.current = false; },
  });
  return (
    <section id="work">
      <div className="index" data-scene="index">
        <Rise as="h2">Sixteen projects, four tracks</Rise>
        <ul>
          {tracks.map(({ id, label }) => (
            <li key={id}><a href={`#work-${id}`} className={shown === id ? "shown" : ""} {...hold(id)}><span>{label}</span><small>{projects[id].length}</small></a></li>
          ))}
        </ul>
      </div>
      {tracks.map(({ id, label }) => (
        <section className="track" id={`work-${id}`} key={id} aria-labelledby={`name-${id}`}>
          <div className="track-name" data-scene={id}><h3 id={`name-${id}`}>{label}</h3></div>
          <div className="track-list" data-scene={id} data-dim-small="0.13">{projects[id].map((project) => <Project key={project.title} project={project} />)}</div>
        </section>
      ))}
    </section>
  );
}

/* Every certificate is one block, stacked in the month it was completed. */
const MONTHS = ["Dec 2024", "Jan 2025", "Feb 2025", "Mar 2025", "Apr 2025", "May 2025", "Jun 2025", "Jul 2025", "Aug 2025", "Sep 2025"];
const all = certificates.flatMap((group) => group.items.map(([name, focus, date]) => ({ name, focus, date, field: group.field })));
const inOrder = MONTHS.flatMap((month) => all.filter(({ date }) => date === month));

function Certificates() {
  const [picked, setPicked] = useState(inOrder.findIndex(({ name }) => name.startsWith("Google Cybersecurity")));
  const [field, setField] = useState(null);
  const [ref, seen] = useSeen();
  const blocks = useRef([]);
  const current = inOrder[picked];
  const step = (event) => {
    const to = { ArrowRight: picked + 1, ArrowUp: picked + 1, ArrowLeft: picked - 1, ArrowDown: picked - 1 }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    const next = (to + inOrder.length) % inOrder.length;
    setPicked(next); blocks.current[next].focus();
  };
  const chooseField = (name) => {
    const next = field === name ? null : name;
    setField(next);
    if (next && current.field !== next) setPicked(inOrder.findIndex((item) => item.field === next));
  };
  return (
    <section id="credentials" data-scene="stars" data-dim="0.4">
      <Rise as="h2"><CountUp value={all.length} /> certificates in ten months</Rise>
      <div className="fields" role="group" aria-label="Highlight a field">
        {certificates.map((group) => <button key={group.field} type="button" aria-pressed={field === group.field} onClick={() => chooseField(group.field)}>{group.field} <small>{group.items.length}</small></button>)}
      </div>
      <div className="picked" aria-live="polite"><div key={picked}><strong>{current.name}</strong><span>{current.focus}, {current.date}</span></div></div>
      <div ref={ref} className={seen ? "months seen" : "months"} onKeyDown={step}>
        {MONTHS.map((month, m) => (
          <div key={month}>
            <div className="stack">
              {inOrder.map((item, i) => item.date === month && (
                <button
                  key={item.name} type="button" aria-label={`${item.name}, ${item.date}`} aria-pressed={i === picked}
                  ref={(node) => { blocks.current[i] = node; }} tabIndex={i === picked ? 0 : -1}
                  className={field && item.field !== field ? "off" : ""} style={{ "--i": i }}
                  onClick={() => setPicked(i)} onPointerEnter={(event) => event.pointerType === "mouse" && setPicked(i)}
                />
              ))}
            </div>
            <span>{month.slice(0, 3)}{(m === 0 || m === 1) && <small>{month.slice(4)}</small>}</span>
          </div>
        ))}
      </div>
      <details>
        <summary>Show all {all.length} as a list</summary>
        <div className="list">
          {certificates.map((group) => (
            <div key={group.field}><h3>{group.field}</h3><ul>{group.items.map(([name, focus, date]) => <li key={name}><span>{name}<small>{focus}</small></span><time>{date}</time></li>)}</ul></div>
          ))}
        </div>
      </details>
    </section>
  );
}

/* The address leans towards the pointer. */
function Email() {
  const ref = useRef(null);
  const lean = (event) => {
    if (event.pointerType !== "mouse" || still()) return;
    const box = ref.current.getBoundingClientRect();
    ref.current.style.transform = `translate(${(event.clientX - box.left - box.width / 2) * 0.12}px, ${(event.clientY - box.top - box.height / 2) * 0.35}px)`;
  };
  return <a ref={ref} className="email" href={`mailto:${EMAIL}`} onPointerMove={lean} onPointerLeave={() => { ref.current.style.transform = ""; }}>{EMAIL}</a>;
}

export default function App() {
  // The scene is whichever marked block sits across the middle of the screen.
  useScroll(() => {
    const middle = window.innerHeight * 0.55, small = window.matchMedia(STACKED).matches;
    let best = null;
    document.querySelectorAll("[data-scene]").forEach((element) => {
      const { top, bottom } = element.getBoundingClientRect();
      if (top <= middle && bottom > middle) best = element;
    });
    if (!best) return;
    stage.preview = best.dataset.scene === "index";
    if (!stage.preview) stage.scene = best.dataset.scene;
    stage.dim = Number((small && best.dataset.dimSmall) || best.dataset.dim || 1);
  });

  useEffect(() => {
    // A link straight to a section jumps there once the lettering has its final size.
    const id = window.location.hash.slice(1);
    if (id) document.fonts.ready.then(() => document.getElementById(id)?.scrollIntoView({ behavior: "instant" }));
  }, []);

  return (
    <>
      <Canvas />
      <a className="skip" href="#about">Skip to content</a>
      <Nav />
      <main id="top">
        <header className="hero" data-scene="quasar">
          <h1><span>Reading signal</span> <span>out of <Noise /></span></h1>
          <div>
            <p>I’m a final-year space science student in Islamabad. I build AI applications in Python and apply machine learning to astronomical spectra.</p>
            <p className="hint">{COUNT.toLocaleString("en")} particles, one for every quasar spectrum I downloaded for my research. Touch them.</p>
          </div>
        </header>

        <SpectrumStory />

        <section id="about" data-scene="stars" data-dim="0.75">
          <Rise as="h2">Science first. Systems thinking always.</Rise>
          <Lit>I’m a Space Science student at the Institute of Space Technology and a Research Intern at the Space and Astrophysics Research Lab, where I use SDSS spectra to classify AGN and other celestial objects with machine learning.</Lit>
          <div className="more">
            <Rise as="p">I also lead the Quantum AI team at Google Developer Group on Campus. I hold Google’s Cybersecurity Professional Certificate, and I build AI tools that take repetitive work out of research and everyday tasks.</Rise>
            <Rise as="p">I’m building up freelance work with international clients, and I tutor mathematics and physics. I’m open to remote collaboration.</Rise>
          </div>
          <dl className="facts">
            <div><dt>CGPA, B.S. Space Science</dt><dd><CountUp value="3.31" /></dd></div>
            <div><dt>year or more of AGN research, SARL–NCGSA</dt><dd><CountUp value="1+" /></dd></div>
            <div><dt>certificates completed</dt><dd><CountUp value={all.length} /></dd></div>
          </dl>
        </section>

        <Work />
        <Certificates />

        <section id="contact" data-scene="wave">
          <Rise as="h2">Have a problem worth solving? Let’s talk.</Rise>
          <Email />
          <p>
            <a className="link" href="https://www.linkedin.com/in/syed-saif-gillani-309078296/" {...newTab}>LinkedIn</a>
            <a className="link" href="https://github.com/SyedSaif101" {...newTab}>GitHub</a>
            <a className="link" href="#top">Back to top</a>
          </p>
        </section>
      </main>
    </>
  );
}
